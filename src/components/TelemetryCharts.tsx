import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from "recharts";
import { DailyPoint, HourlyPoint } from "../engine/agronomy";

export function HourlyForecastChart({ hourly }: { hourly: HourlyPoint[] }) {
  const data = hourly.slice(0, 48).filter((_, idx) => idx % 2 === 0).map((h) => ({
    label: h.time.slice(11, 16) || h.time.slice(5, 10),
    tempC: h.tempC,
    humidityPct: h.humidityPct,
    windKmh: h.windKmh,
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} interval={3} />
          <YAxis yAxisId="temp" stroke="#38bdf8" fontSize={11} unit="°C" />
          <YAxis yAxisId="rh" orientation="right" stroke="#10b981" fontSize={11} unit="%" domain={[0, 100]} />
          <Tooltip
            contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: 8, fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine yAxisId="rh" y={80} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "Blight RH 80%", fill: "#f59e0b", fontSize: 10, position: "insideTopRight" }} />
          <Area isAnimationActive={false} yAxisId="rh" type="monotone" dataKey="humidityPct" name="Humidity (%)" fill="#10b98128" stroke="#10b981" strokeWidth={2} />
          <Line isAnimationActive={false} yAxisId="temp" type="monotone" dataKey="tempC" name="Temp (°C)" stroke="#38bdf8" strokeWidth={2.5} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WaterBalanceChart({ daily }: { daily: DailyPoint[] }) {
  const data = daily.slice(0, 7).map((d) => ({
    date: d.date.slice(5),
    et0: d.et0Mm ?? 2.0,
    rain: d.precipSumMm,
  }));

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
          <YAxis stroke="#94a3b8" fontSize={11} unit="mm" />
          <Tooltip
            contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: 8, fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar isAnimationActive={false} dataKey="rain" name="Forecast Rain (mm)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
          <Line isAnimationActive={false} type="monotone" dataKey="et0" name="FAO-56 ET0 (mm/day)" stroke="#f59e0b" strokeWidth={2.5} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RiverDischargeChart({
  data,
}: {
  data: { date: string; discharge: number; mean: number }[];
}) {
  const formatted = data.map((d) => ({
    date: d.date.slice(5),
    discharge: d.discharge,
    mean: d.mean,
  }));

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={formatted} margin={{ top: 8, right: 12, left: -6, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
          <YAxis stroke="#94a3b8" fontSize={11} />
          <Tooltip
            contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: 8, fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area isAnimationActive={false} type="monotone" dataKey="discharge" name="River Discharge (m³/s)" fill="#06b6d433" stroke="#06b6d4" strokeWidth={2.5} />
          <Line isAnimationActive={false} type="monotone" dataKey="mean" name="Baseline Mean (m³/s)" stroke="#94a3b8" strokeDasharray="4 4" dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
