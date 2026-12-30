import { CROP_PROFILES, CropId } from "../data/upDistricts";
import { DistrictSnapshot } from "../data/liveSnapshot";

export interface HourlyPoint {
  time: string;
  tempC: number;
  humidityPct: number;
  windKmh: number;
  precipMm: number;
  cloudPct: number;
}

export interface DailyPoint {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  humidityMeanPct: number;
  windMeanKmh: number;
  precipSumMm: number;
  solarMjM2?: number;
  et0Mm?: number;
  riverDischargeM3s?: number;
}

export interface IrrigationPlan {
  et0DailyMm: number;
  etc7DayMm: number;
  effectiveRain7DayMm: number;
  netIrrigationMm: number;
  litersPerAcre: number;
  vpdKpa: number;
  urgency: "optimal" | "schedule" | "urgent";
  summaryEn: string;
  summaryHi: string;
}

export interface DiseaseRisk {
  cropId: CropId;
  diseaseName: string;
  diseaseNameHi: string;
  score: number; // 0-100
  level: "low" | "moderate" | "high" | "critical";
  favorableHours: number;
  dewPointC: number;
  advisoryEn: string;
  advisoryHi: string;
}

export interface ColdChainAdvisory {
  perishable: boolean;
  safeAmbientHours: number;
  urgency: "low" | "moderate" | "high";
  recommendedTempC: string;
  advisoryEn: string;
  advisoryHi: string;
}

export interface OperationalWindow {
  time: string;
  sprayStatus: "optimal" | "caution" | "avoid";
  harvestStatus: "optimal" | "caution" | "avoid";
  reason: string;
}

/**
 * Magnus-Tetens saturation vapor pressure (kPa) at temperature T (deg C).
 */
export function saturationVaporPressure(tempC: number): number {
  return 0.6108 * Math.exp((17.27 * tempC) / (tempC + 237.3));
}

/**
 * Dew point temperature (deg C) from air temperature and relative humidity (%).
 */
export function computeDewPoint(tempC: number, humidityPct: number): number {
  const rh = Math.max(1, Math.min(100, humidityPct));
  const gamma = Math.log(rh / 100) + (17.27 * tempC) / (237.3 + tempC);
  return Number(((237.3 * gamma) / (17.27 - gamma)).toFixed(1));
}

/**
 * FAO-56 Penman-Monteith reference evapotranspiration ET0 (mm/day).
 * Reference: Allen et al. (1998), FAO Irrigation and Drainage Paper 56.
 */
export function computeFao56Et0(params: {
  tempMaxC: number;
  tempMinC: number;
  humidityMeanPct: number;
  windKmh: number;
  latDeg: number;
  dayOfYear: number;
  solarMjM2?: number;
  cloudPct?: number;
  elevationM?: number;
}): { et0Mm: number; vpdKpa: number } {
  const {
    tempMaxC,
    tempMinC,
    humidityMeanPct,
    windKmh,
    latDeg,
    dayOfYear,
    elevationM = 120,
  } = params;

  const tMean = (tempMaxC + tempMinC) / 2;
  const u2 = Math.max(0.5, (windKmh / 3.6) * 0.748); // 10m wind converted to 2m height

  // Saturation and actual vapor pressure (kPa)
  const eTmax = saturationVaporPressure(tempMaxC);
  const eTmin = saturationVaporPressure(tempMinC);
  const es = (eTmax + eTmin) / 2;
  const ea = es * (Math.max(5, Math.min(100, humidityMeanPct)) / 100);
  const vpd = Math.max(0, es - ea);

  // Slope of saturation vapor pressure curve (kPa/deg C)
  const delta = (4098 * saturationVaporPressure(tMean)) / Math.pow(tMean + 237.3, 2);

  // Atmospheric pressure (kPa) and psychrometric constant gamma (kPa/deg C)
  const pressure = 101.3 * Math.pow((293 - 0.0065 * elevationM) / 293, 5.26);
  const gamma = 0.000665 * pressure;

  // Extraterrestrial radiation Ra (MJ/m2/day)
  const phi = (Math.PI / 180) * latDeg;
  const dr = 1 + 0.033 * Math.cos(((2 * Math.PI) / 365) * dayOfYear);
  const dec = 0.409 * Math.sin(((2 * Math.PI) / 365) * dayOfYear - 1.39);
  const ws = Math.acos(Math.max(-1, Math.min(1, -Math.tan(phi) * Math.tan(dec))));
  const ra =
    ((24 * 60) / Math.PI) *
    0.082 *
    dr *
    (ws * Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.sin(ws));

  // Solar radiation Rs (MJ/m2/day): prefer measured NASA POWER, else cloud-fraction Angstrom estimate
  const cloudFrac = (params.cloudPct ?? 30) / 100;
  const rs = params.solarMjM2 ?? ra * (0.25 + 0.5 * (1 - cloudFrac * 0.75));
  const rso = (0.75 + 2e-5 * elevationM) * ra;

  // Net shortwave & longwave radiation (MJ/m2/day)
  const rns = (1 - 0.23) * rs;
  const sigma = 4.903e-9;
  const tMaxK4 = Math.pow(tempMaxC + 273.16, 4);
  const tMinK4 = Math.pow(tempMinC + 273.16, 4);
  const rsRatio = Math.max(0.3, Math.min(1.0, rs / Math.max(0.1, rso)));
  const rnl =
    sigma *
    ((tMaxK4 + tMinK4) / 2) *
    (0.34 - 0.14 * Math.sqrt(Math.max(0.01, ea))) *
    (1.35 * rsRatio - 0.35);
  const rn = Math.max(0, rns - rnl);

  const num = 0.408 * delta * rn + gamma * (900 / (tMean + 273)) * u2 * vpd;
  const den = delta + gamma * (1 + 0.34 * u2);
  const et0 = Math.max(0.4, num / den);

  return {
    et0Mm: Number(et0.toFixed(2)),
    vpdKpa: Number(vpd.toFixed(2)),
  };
}

/**
 * 7-day crop water balance and irrigation scheduling based on FAO-56 ETc = Kc * ET0.
 */
export function computeIrrigationPlan(
  cropId: CropId,
  daily: DailyPoint[],
  latDeg: number,
  soilWetness01?: number
): IrrigationPlan {
  const crop = CROP_PROFILES[cropId];
  const days = daily.slice(0, 7);
  let totalEt0 = 0;
  let totalPrecip = 0;
  let totalVpd = 0;

  days.forEach((d) => {
    const dt = new Date(d.date);
    const start = new Date(dt.getFullYear(), 0, 0);
    const doy = Math.max(1, Math.floor((dt.getTime() - start.getTime()) / 86400000));
    const calc = computeFao56Et0({
      tempMaxC: d.tempMaxC,
      tempMinC: d.tempMinC,
      humidityMeanPct: d.humidityMeanPct,
      windKmh: d.windMeanKmh,
      latDeg,
      dayOfYear: doy,
      solarMjM2: d.solarMjM2,
    });
    totalEt0 += d.et0Mm ?? calc.et0Mm;
    totalPrecip += d.precipSumMm;
    totalVpd += calc.vpdKpa;
  });

  const count = Math.max(1, days.length);
  const et0DailyMm = Number((totalEt0 / count).toFixed(2));
  const etc7DayMm = Number((totalEt0 * crop.kcMid).toFixed(1));
  const effectiveRain7DayMm = Number((totalPrecip * 0.8).toFixed(1));

  // Adjust deficit if NASA POWER soil wetness is high (>0.65)
  const moistureCreditMm =
    typeof soilWetness01 === "number" ? Math.max(0, (soilWetness01 - 0.5) * 20) : 0;
  const netIrrigationMm = Number(
    Math.max(0, etc7DayMm - effectiveRain7DayMm - moistureCreditMm).toFixed(1)
  );
  // 1 mm depth over 1 acre (4046.86 m2) = 4046.86 liters
  const litersPerAcre = Math.round(netIrrigationMm * 4046.86);
  const vpdKpa = Number((totalVpd / count).toFixed(2));

  let urgency: IrrigationPlan["urgency"] = "optimal";
  if (netIrrigationMm >= 22) urgency = "urgent";
  else if (netIrrigationMm >= 10) urgency = "schedule";

  const summaryEn =
    urgency === "urgent"
      ? `High 7-day crop water demand (${etc7DayMm} mm). Apply ~${netIrrigationMm} mm (${litersPerAcre.toLocaleString()} L/acre) within 48 hrs during early morning.`
      : urgency === "schedule"
      ? `Moderate water deficit (${netIrrigationMm} mm over 7 days). Plan light irrigation of ~${litersPerAcre.toLocaleString()} L/acre if topsoil dries.`
      : `Soil moisture and forecasted rainfall cover ${crop.name} water demand (${etc7DayMm} mm). Hold irrigation to prevent root logging.`;

  const summaryHi =
    urgency === "urgent"
      ? `7 दिनों में फसल को अधिक पानी (${etc7DayMm} मिमी) चाहिए। अगले 48 घंटों में सुबह लगभग ${netIrrigationMm} मिमी (${litersPerAcre.toLocaleString()} लीटर/एकड़) सिंचाई करें।`
      : urgency === "schedule"
      ? `मध्यम पानी की कमी (${netIrrigationMm} मिमी)। मिट्टी सूखने पर लगभग ${litersPerAcre.toLocaleString()} लीटर/एकड़ हल्की सिंचाई की योजना बनाएं।`
      : `वर्तमान नमी और संभावित वर्षा ${crop.nameHi} की जरूरत (${etc7DayMm} मिमी) पूरी करती है। जलभराव से बचने के लिए सिंचाई रोकें।`;

  return {
    et0DailyMm,
    etc7DayMm,
    effectiveRain7DayMm,
    netIrrigationMm,
    litersPerAcre,
    vpdKpa,
    urgency,
    summaryEn,
    summaryHi,
  };
}

/**
 * Epidemiological crop disease-pressure scoring from live hourly forecast.
 */
export function computeDiseaseRisk(cropId: CropId, hourly: HourlyPoint[]): DiseaseRisk {
  const crop = CROP_PROFILES[cropId];
  const windowHours = hourly.slice(0, 72);
  let favorableHours = 0;

  for (const h of windowHours) {
    const dp = computeDewPoint(h.tempC, h.humidityPct);
    const dewSpread = h.tempC - dp;

    if (cropId === "potato") {
      // Smith Period / Late Blight: 10-24 C and RH >= 80% (high leaf wetness)
      if (h.tempC >= 10 && h.tempC <= 24 && (h.humidityPct >= 80 || dewSpread <= 2.5)) {
        favorableHours++;
      }
    } else if (cropId === "wheat") {
      // Yellow/Brown Rust: 8-22 C and RH >= 75%
      if (h.tempC >= 8 && h.tempC <= 22 && h.humidityPct >= 75) {
        favorableHours++;
      }
    } else if (cropId === "mustard") {
      // Alternaria Blight & Aphids: cool humid/cloudy 10-24 C, RH >= 75%
      if (h.tempC >= 10 && h.tempC <= 24 && h.humidityPct >= 75) {
        favorableHours++;
      }
    } else if (cropId === "sugarcane") {
      // Red Rot: warm humid >20 C, RH >= 80% or rain
      if ((h.tempC >= 18 && h.humidityPct >= 80) || h.precipMm > 0.5) {
        favorableHours++;
      }
    } else if (cropId === "paddy") {
      // Rice Blast: 18-28 C and RH >= 85%
      if (h.tempC >= 18 && h.tempC <= 28 && h.humidityPct >= 85) {
        favorableHours++;
      }
    } else if (cropId === "mango") {
      // Powdery Mildew: 15-30 C and RH 65-90%
      if (h.tempC >= 15 && h.tempC <= 30 && h.humidityPct >= 65 && h.humidityPct <= 92) {
        favorableHours++;
      }
    } else {
      // Pulses wilt / Ascochyta
      if (h.tempC >= 12 && h.tempC <= 25 && h.humidityPct >= 78) {
        favorableHours++;
      }
    }
  }

  const ratio = windowHours.length > 0 ? favorableHours / windowHours.length : 0;
  const score = Math.min(100, Math.round(ratio * 115));
  const level: DiseaseRisk["level"] =
    score >= 75 ? "critical" : score >= 50 ? "high" : score >= 25 ? "moderate" : "low";

  const cur = windowHours[0] ?? { tempC: 16, humidityPct: 70 };
  const dewPointC = computeDewPoint(cur.tempC, cur.humidityPct);

  const advisoryEn =
    level === "critical" || level === "high"
      ? `${favorableHours} of next ${windowHours.length} hrs match ${crop.primaryDisease} infection thresholds (dew point ${dewPointC}°C). Scout lower canopy immediately and prepare prophylactic fungicide spray during a low-wind window.`
      : level === "moderate"
      ? `Moderate infection window (${favorableHours} hrs). Monitor morning leaf wetness and avoid evening overhead irrigation.`
      : `Low disease pressure (${favorableHours} favorable hrs in 72h). Standard field scouting is sufficient.`;

  const advisoryHi =
    level === "critical" || level === "high"
      ? `अगले ${windowHours.length} घंटों में से ${favorableHours} घंटे ${crop.primaryDiseaseHi} के अनुकूल हैं (ओस बिंदु ${dewPointC}°C)। निचली पत्तियों की तुरंत जांच करें और शांत हवा में सुरक्षात्मक छिड़काव की तैयारी रखें।`
      : level === "moderate"
      ? `मध्यम रोग जोखिम (${favorableHours} अनुकूल घंटे)। सुबह पत्तियों की नमी देखें और शाम की सिंचाई से बचें।`
      : `रोग का दबाव कम है (72 घंटों में ${favorableHours} अनुकूल घंटे)। सामान्य खेत निगरानी पर्याप्त है।`;

  return {
    cropId,
    diseaseName: crop.primaryDisease,
    diseaseNameHi: crop.primaryDiseaseHi,
    score,
    level,
    favorableHours,
    dewPointC,
    advisoryEn,
    advisoryHi,
  };
}

/**
 * Post-harvest cold-chain spoilage estimation using Q10 respiration kinetics.
 */
export function computeColdChainAdvisory(
  cropId: CropId,
  ambientTempC: number,
  humidityPct: number,
  majorMandi: string
): ColdChainAdvisory {
  const crop = CROP_PROFILES[cropId];
  // Q10 respiration acceleration relative to 15 deg C baseline
  const tempFactor = Math.pow(crop.q10Respiration, (ambientTempC - 15) / 10);
  const humidityPenalty = humidityPct > 85 ? 1.2 : 1.0;
  const safeAmbientHours = Math.max(
    8,
    Math.round(crop.baseShelfHoursAt15C / (tempFactor * humidityPenalty))
  );

  const urgency: ColdChainAdvisory["urgency"] =
    !crop.coldChainPerishable
      ? "low"
      : safeAmbientHours <= 48
      ? "high"
      : safeAmbientHours <= 108
      ? "moderate"
      : "low";

  const recommendedTempC =
    cropId === "potato"
      ? "2–4°C (Seed) / 8–10°C (Table)"
      : cropId === "mango"
      ? "10–13°C (85–90% RH)"
      : cropId === "sugarcane"
      ? "Crush within 24–36 hrs"
      : "Cool dry storage (<12% grain moisture)";

  const advisoryEn = crop.coldChainPerishable
    ? `At ${ambientTempC}°C / ${humidityPct}% RH, safe unrefrigerated transit is ~${safeAmbientHours} hrs. Dispatch harvested lots to ${majorMandi} or cold chamber (${recommendedTempC}) within ${Math.max(6, Math.round(safeAmbientHours * 0.6))} hrs to avoid Q10 respiration weight loss.`
    : `Non-perishable grain/oilseed lot: dry to <12% moisture before bagging for ${majorMandi}. Estimated safe ambient holding: ~${safeAmbientHours} hrs.`;

  const advisoryHi = crop.coldChainPerishable
    ? `${ambientTempC}°C तापमान और ${humidityPct}% नमी पर बिना कोल्ड स्टोरेज सुरक्षित परिवहन समय ~${safeAmbientHours} घंटे है। नुकसान से बचने के लिए कटाई के ${Math.max(6, Math.round(safeAmbientHours * 0.6))} घंटों के भीतर ${majorMandi} या कोल्ड स्टोर (${recommendedTempC}) भेजें।`
    : `अनाज/तिलहन फसल: ${majorMandi} भेजने से पहले नमी 12% से कम रखें। सुरक्षित भंडारण अवधि ~${safeAmbientHours} घंटे।`;

  return {
    perishable: crop.coldChainPerishable,
    safeAmbientHours,
    urgency,
    recommendedTempC,
    advisoryEn,
    advisoryHi,
  };
}

/**
 * Scores hourly windows for safe pesticide spraying and field harvesting.
 */
export function scoreOperationalWindows(hourly: HourlyPoint[]): OperationalWindow[] {
  return hourly.slice(0, 24).map((h) => {
    let sprayStatus: OperationalWindow["sprayStatus"] = "optimal";
    let reason = "Calm wind, dry foliage";

    if (h.precipMm > 0.2) {
      sprayStatus = "avoid";
      reason = "Rain wash-off risk";
    } else if (h.windKmh > 18) {
      sprayStatus = "avoid";
      reason = `High spray drift (${h.windKmh} km/h)`;
    } else if (h.windKmh > 12 || h.humidityPct > 92 || h.tempC > 33) {
      sprayStatus = "caution";
      reason = h.humidityPct > 92 ? "Dense fog / high RH" : `Moderate wind (${h.windKmh} km/h)`;
    }

    let harvestStatus: OperationalWindow["harvestStatus"] = "optimal";
    if (h.precipMm > 0.5) harvestStatus = "avoid";
    else if (h.humidityPct > 88 || h.precipMm > 0) harvestStatus = "caution";

    return { time: h.time, sprayStatus, harvestStatus, reason };
  });
}

/**
 * Computes composite 0-100 agri-climate stress index for map coloring across all 75 UP districts.
 */
export function computeDistrictStressIndex(snap: DistrictSnapshot): {
  score: number;
  band: "low" | "moderate" | "high";
  dominantFactor: string;
} {
  // Thermal stress (frost < 5C or heat > 36C)
  const thermalStress =
    snap.tempC < 6 ? (6 - snap.tempC) * 14 : snap.tempC > 34 ? (snap.tempC - 34) * 10 : 0;
  // Disease humidity pressure (RH > 75% in 10-25C band)
  const diseaseStress =
    snap.tempC >= 10 && snap.tempC <= 25 && snap.humidityPct >= 75
      ? (snap.humidityPct - 65) * 2.2
      : 0;
  // Air quality / smog stress (US AQI > 120 reduces PAR solar radiation & field worker safety)
  const aqiStress = snap.usAqi > 100 ? Math.min(45, (snap.usAqi - 100) * 0.45) : 0;
  // Flood anomaly from GloFAS river discharge
  const floodRatio = snap.riverMeanM3s > 1 ? snap.riverDischargeM3s / snap.riverMeanM3s : 1;
  const floodStress = floodRatio > 1.4 ? Math.min(50, (floodRatio - 1.2) * 40) : 0;

  const raw = Math.min(100, Math.round(thermalStress + diseaseStress * 0.6 + aqiStress * 0.7 + floodStress));
  const factors = [
    { name: "Disease Humidity", val: diseaseStress },
    { name: "Smog / AQI", val: aqiStress },
    { name: "River Flood Risk", val: floodStress },
    { name: "Thermal Stress", val: thermalStress },
  ].sort((a, b) => b.val - a.val);

  const band = raw >= 60 ? "high" : raw >= 35 ? "moderate" : "low";
  return {
    score: raw,
    band,
    dominantFactor: factors[0].val > 5 ? factors[0].name : "Stable Conditions",
  };
}
