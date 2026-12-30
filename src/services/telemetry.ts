import { District } from "../data/upDistricts";
import { DISTRICT_LIVE_SNAPSHOT, SNAPSHOT_CAPTURED_AT } from "../data/liveSnapshot";
import { DailyPoint, HourlyPoint, computeFao56Et0 } from "../engine/agronomy";

export interface DistrictTelemetry {
  districtId: string;
  fetchedAt: string;
  weatherProvider: "Open-Meteo Forecast" | "MET Norway Locationforecast 2.0" | "Cached Live Snapshot";
  current: {
    tempC: number;
    humidityPct: number;
    windKmh: number;
    cloudPct: number;
    precip24hMm: number;
    pressureHpa: number;
  };
  aqi: {
    pm25: number;
    pm10: number;
    usAqi: number;
    ozone: number;
  };
  flood: {
    riverDischargeM3s: number;
    riverMeanM3s: number;
    ratio: number;
    dailyDischarge: { date: string; discharge: number; mean: number }[];
  };
  nasaPower?: {
    avgSolarMjM2: number;
    surfaceSoilWetness: number; // 0-1 GWETTOP
    lastValidDate: string;
  };
  hourly: HourlyPoint[];
  daily: DailyPoint[];
}

const CACHE_PREFIX = "kisanpulse_telemetry_v1_";
const CACHE_TTL_MS = 30 * 60 * 1000;

function readCache(districtId: string): DistrictTelemetry | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + districtId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; data: DistrictTelemetry };
    if (Date.now() - parsed.ts < CACHE_TTL_MS) return parsed.data;
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCache(districtId: string, data: DistrictTelemetry) {
  try {
    localStorage.setItem(CACHE_PREFIX + districtId, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore quota errors
  }
}

async function fetchOpenMeteoForecast(lat: number, lon: number): Promise<{
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  current: DistrictTelemetry["current"];
} | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,cloud_cover,surface_pressure&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,cloud_cover&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration,wind_speed_10m_max&timezone=Asia%2FKolkata&forecast_days=7`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const j = await res.json();
    if (!j?.hourly?.time || !j?.daily?.time) return null;

    const hourly: HourlyPoint[] = j.hourly.time.slice(0, 72).map((t: string, idx: number) => ({
      time: t,
      tempC: Number((j.hourly.temperature_2m[idx] ?? 16).toFixed(1)),
      humidityPct: Math.round(j.hourly.relative_humidity_2m[idx] ?? 65),
      windKmh: Number((j.hourly.wind_speed_10m[idx] ?? 8).toFixed(1)),
      precipMm: Number((j.hourly.precipitation[idx] ?? 0).toFixed(2)),
      cloudPct: Math.round(j.hourly.cloud_cover[idx] ?? 20),
    }));

    const daily: DailyPoint[] = j.daily.time.map((date: string, idx: number) => {
      const rhSlice = j.hourly.relative_humidity_2m.slice(idx * 24, (idx + 1) * 24) as number[];
      const rhMean = rhSlice.length ? rhSlice.reduce((a, b) => a + b, 0) / rhSlice.length : 65;
      return {
        date,
        tempMaxC: Number((j.daily.temperature_2m_max[idx] ?? 22).toFixed(1)),
        tempMinC: Number((j.daily.temperature_2m_min[idx] ?? 10).toFixed(1)),
        humidityMeanPct: Math.round(rhMean),
        windMeanKmh: Number(((j.daily.wind_speed_10m_max[idx] ?? 10) * 0.7).toFixed(1)),
        precipSumMm: Number((j.daily.precipitation_sum[idx] ?? 0).toFixed(1)),
        et0Mm: Number((j.daily.et0_fao_evapotranspiration[idx] ?? 2.2).toFixed(2)),
      };
    });

    const precip24 = hourly.slice(0, 24).reduce((s, h) => s + h.precipMm, 0);
    return {
      hourly,
      daily,
      current: {
        tempC: Number((j.current?.temperature_2m ?? hourly[0].tempC).toFixed(1)),
        humidityPct: Math.round(j.current?.relative_humidity_2m ?? hourly[0].humidityPct),
        windKmh: Number((j.current?.wind_speed_10m ?? hourly[0].windKmh).toFixed(1)),
        cloudPct: Math.round(j.current?.cloud_cover ?? hourly[0].cloudPct),
        precip24hMm: Number(precip24.toFixed(1)),
        pressureHpa: Number((j.current?.surface_pressure ?? 1015).toFixed(1)),
      },
    };
  } catch {
    return null;
  }
}

async function fetchMetNorwayForecast(lat: number, lon: number): Promise<{
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  current: DistrictTelemetry["current"];
} | null> {
  try {
    const url = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const j = await res.json();
    const ts: any[] = j?.properties?.timeseries || [];
    if (!ts.length) return null;

    const hourly: HourlyPoint[] = ts.slice(0, 60).map((item: any) => {
      const det = item.data?.instant?.details || {};
      const p1 =
        item.data?.next_1_hours?.details?.precipitation_amount ??
        (item.data?.next_6_hours?.details?.precipitation_amount ?? 0) / 6;
      return {
        time: item.time,
        tempC: Number((det.air_temperature ?? 16).toFixed(1)),
        humidityPct: Math.round(det.relative_humidity ?? 65),
        windKmh: Number(((det.wind_speed ?? 2) * 3.6).toFixed(1)),
        precipMm: Number((p1 || 0).toFixed(2)),
        cloudPct: Math.round(det.cloud_area_fraction ?? 20),
      };
    });

    // Aggregate into daily buckets
    const byDate = new Map<string, HourlyPoint[]>();
    for (const item of ts) {
      const dStr = String(item.time).slice(0, 10);
      const det = item.data?.instant?.details || {};
      const p =
        item.data?.next_1_hours?.details?.precipitation_amount ??
        item.data?.next_6_hours?.details?.precipitation_amount ??
        0;
      const pt: HourlyPoint = {
        time: item.time,
        tempC: det.air_temperature ?? 16,
        humidityPct: det.relative_humidity ?? 65,
        windKmh: (det.wind_speed ?? 2) * 3.6,
        precipMm: p,
        cloudPct: det.cloud_area_fraction ?? 20,
      };
      const arr = byDate.get(dStr) ?? [];
      arr.push(pt);
      byDate.set(dStr, arr);
    }

    const daily: DailyPoint[] = Array.from(byDate.entries())
      .slice(0, 7)
      .map(([date, pts]) => {
        const tMax = Math.max(...pts.map((p) => p.tempC));
        const tMin = Math.min(...pts.map((p) => p.tempC));
        const rhMean = pts.reduce((a, p) => a + p.humidityPct, 0) / pts.length;
        const wMean = pts.reduce((a, p) => a + p.windKmh, 0) / pts.length;
        const cMean = pts.reduce((a, p) => a + p.cloudPct, 0) / pts.length;
        const pSum = pts.reduce((a, p) => a + p.precipMm, 0);
        const dt = new Date(date);
        const doy = Math.max(
          1,
          Math.floor((dt.getTime() - new Date(dt.getFullYear(), 0, 0).getTime()) / 86400000)
        );
        const { et0Mm } = computeFao56Et0({
          tempMaxC: tMax,
          tempMinC: tMin,
          humidityMeanPct: rhMean,
          windKmh: wMean,
          latDeg: lat,
          dayOfYear: doy,
          cloudPct: cMean,
        });
        return {
          date,
          tempMaxC: Number(tMax.toFixed(1)),
          tempMinC: Number(tMin.toFixed(1)),
          humidityMeanPct: Math.round(rhMean),
          windMeanKmh: Number(wMean.toFixed(1)),
          precipSumMm: Number(pSum.toFixed(1)),
          et0Mm,
        };
      });

    const curDet = ts[0]?.data?.instant?.details || {};
    const precip24 = hourly.slice(0, 24).reduce((s, h) => s + h.precipMm, 0);
    return {
      hourly,
      daily,
      current: {
        tempC: Number((curDet.air_temperature ?? hourly[0].tempC).toFixed(1)),
        humidityPct: Math.round(curDet.relative_humidity ?? hourly[0].humidityPct),
        windKmh: Number(((curDet.wind_speed ?? 2) * 3.6).toFixed(1)),
        cloudPct: Math.round(curDet.cloud_area_fraction ?? hourly[0].cloudPct),
        precip24hMm: Number(precip24.toFixed(1)),
        pressureHpa: Number((curDet.air_pressure_at_sea_level ?? 1015).toFixed(1)),
      },
    };
  } catch {
    return null;
  }
}

async function fetchNasaPowerAgro(lat: number, lon: number): Promise<DistrictTelemetry["nasaPower"]> {
  try {
    const end = new Date();
    const start = new Date(end.getTime() - 12 * 86400000);
    const fmt = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");
    const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=ALLSKY_SFC_SW_DWN,GWETTOP&community=AG&longitude=${lon.toFixed(4)}&latitude=${lat.toFixed(4)}&start=${fmt(start)}&end=${fmt(end)}&format=JSON`;
    const res = await fetch(url);
    if (!res.ok) return undefined;
    const j = await res.json();
    const solarObj: Record<string, number> = j?.properties?.parameter?.ALLSKY_SFC_SW_DWN || {};
    const soilObj: Record<string, number> = j?.properties?.parameter?.GWETTOP || {};

    const validSolar = Object.entries(solarObj).filter(([, v]) => v > 0);
    const validSoil = Object.entries(soilObj).filter(([, v]) => v >= 0);
    if (!validSolar.length && !validSoil.length) return undefined;

    const avgSolar = validSolar.length
      ? validSolar.reduce((s, [, v]) => s + v, 0) / validSolar.length
      : 14.0;
    const lastSoil = validSoil.length ? validSoil[validSoil.length - 1][1] : 0.45;
    const lastDateRaw = (validSoil[validSoil.length - 1]?.[0] ?? validSolar[validSolar.length - 1]?.[0]) || "";
    const lastValidDate = lastDateRaw
      ? `${lastDateRaw.slice(0, 4)}-${lastDateRaw.slice(4, 6)}-${lastDateRaw.slice(6, 8)}`
      : "";

    return {
      avgSolarMjM2: Number(avgSolar.toFixed(2)),
      surfaceSoilWetness: Number(lastSoil.toFixed(2)),
      lastValidDate,
    };
  } catch {
    return undefined;
  }
}

export async function fetchDistrictTelemetry(district: District, forceRefresh = false): Promise<DistrictTelemetry> {
  if (!forceRefresh) {
    const cached = readCache(district.id);
    if (cached) return cached;
  }

  const snap = DISTRICT_LIVE_SNAPSHOT[district.id];

  // Fetch AQI, GloFAS Flood, NASA POWER, and Weather in parallel
  const [openMeteoW, aqiRes, floodRes, nasaPower] = await Promise.all([
    fetchOpenMeteoForecast(district.lat, district.lon),
    fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${district.lat}&longitude=${district.lon}&current=pm2_5,pm10,us_aqi,ozone&timezone=Asia%2FKolkata`
    )
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetch(
      `https://flood-api.open-meteo.com/v1/flood?latitude=${district.lat}&longitude=${district.lon}&daily=river_discharge,river_discharge_mean&forecast_days=7`
    )
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetchNasaPowerAgro(district.lat, district.lon),
  ]);

  let weather = openMeteoW;
  let weatherProvider: DistrictTelemetry["weatherProvider"] = "Open-Meteo Forecast";

  if (!weather) {
    weather = await fetchMetNorwayForecast(district.lat, district.lon);
    weatherProvider = weather ? "MET Norway Locationforecast 2.0" : "Cached Live Snapshot";
  }

  // Fallback to verified live snapshot only if both live weather APIs are unreachable (e.g. offline mode)
  if (!weather) {
    const now = new Date();
    const hourly: HourlyPoint[] = Array.from({ length: 24 }, (_, h) => {
      const dt = new Date(now.getTime() + h * 3600 * 1000);
      return {
        time: dt.toISOString(),
        tempC: snap.tempC,
        humidityPct: snap.humidityPct,
        windKmh: snap.windKmh,
        precipMm: h === 0 ? snap.precip24hMm : 0,
        cloudPct: snap.cloudPct,
      };
    });
    const daily: DailyPoint[] = Array.from({ length: 7 }, (_, d) => {
      const dt = new Date(now.getTime() + d * 86400 * 1000);
      return {
        date: dt.toISOString().slice(0, 10),
        tempMaxC: Number((snap.tempC + 7).toFixed(1)),
        tempMinC: Number(Math.max(4, snap.tempC - 4).toFixed(1)),
        humidityMeanPct: snap.humidityPct,
        windMeanKmh: snap.windKmh,
        precipSumMm: d === 0 ? snap.precip24hMm : 0,
        solarMjM2: nasaPower?.avgSolarMjM2,
      };
    });
    weather = {
      hourly,
      daily,
      current: {
        tempC: snap.tempC,
        humidityPct: snap.humidityPct,
        windKmh: snap.windKmh,
        cloudPct: snap.cloudPct,
        precip24hMm: snap.precip24hMm,
        pressureHpa: snap.pressureHpa,
      },
    };
  } else if (nasaPower?.avgSolarMjM2) {
    weather.daily = weather.daily.map((d) => ({ ...d, solarMjM2: nasaPower.avgSolarMjM2 }));
  }

  const aqiCur = aqiRes?.current || {};
  const flDaily = floodRes?.daily || {};
  const flTimes: string[] = flDaily.time || [];
  const flDis: number[] = flDaily.river_discharge || [];
  const flMean: number[] = flDaily.river_discharge_mean || [];
  const dis0 = flDis[0] ?? snap.riverDischargeM3s;
  const mean0 = flMean[0] ?? snap.riverMeanM3s;

  const result: DistrictTelemetry = {
    districtId: district.id,
    fetchedAt: weatherProvider === "Cached Live Snapshot" ? SNAPSHOT_CAPTURED_AT : new Date().toISOString(),
    weatherProvider,
    current: weather.current,
    aqi: {
      pm25: Number((aqiCur.pm2_5 ?? snap.pm25).toFixed(1)),
      pm10: Number((aqiCur.pm10 ?? snap.pm10).toFixed(1)),
      usAqi: Math.round(aqiCur.us_aqi ?? snap.usAqi),
      ozone: Number((aqiCur.ozone ?? 42).toFixed(1)),
    },
    flood: {
      riverDischargeM3s: Number((dis0 || 0).toFixed(1)),
      riverMeanM3s: Number((mean0 || 0).toFixed(1)),
      ratio: mean0 > 0.5 ? Number((dis0 / mean0).toFixed(2)) : 1.0,
      dailyDischarge: flTimes.map((date, idx) => ({
        date,
        discharge: Number((flDis[idx] ?? dis0).toFixed(1)),
        mean: Number((flMean[idx] ?? mean0).toFixed(1)),
      })),
    },
    nasaPower,
    hourly: weather.hourly,
    daily: weather.daily,
  };

  writeCache(district.id, result);
  return result;
}
