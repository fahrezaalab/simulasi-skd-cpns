"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface TrendPoint {
  label: string;
  total: number;
}

/** Grafik perkembangan total nilai dari simulasi ke simulasi. */
export function ScoreTrendChart({ data, domain = [0, 550], unit }: { data: TrendPoint[]; domain?: [number, number]; unit?: string }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <YAxis domain={domain} unit={unit} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
            formatter={(v) => [unit ? `${v}${unit}` : v, unit ? "Capaian" : "Total nilai"]}
          />
          <Line
            type="monotone"
            dataKey="total"
            stroke="#1d4189"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#1d4189", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#e6b12a", strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
