"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface ChartRow {
  name: string;
  kamu: number;
  ambang: number;
  skor: number;
  batas: number;
  max: number;
}

/** Perbandingan nilai dengan ambang batas, dalam persen dari nilai maksimum tiap subtes. */
export function ResultChart({ data }: { data: ChartRow[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`Grafik nilai per subtes: ${data.map((d) => `${d.name} ${d.skor} dari ${d.max}, ambang ${d.batas}`).join("; ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }} barGap={6}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <YAxis domain={[0, 100]} unit="%" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
            formatter={(value, name, item) => {
              const row = item.payload as ChartRow;
              return name === "Nilai kamu" ? [`${row.skor} dari ${row.max}`, name] : [`${row.batas} (${value}%)`, name];
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="kamu" name="Nilai kamu" fill="#1d4189" radius={[6, 6, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="ambang" name="Ambang batas" fill="#e6b12a" radius={[6, 6, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
