"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface GroupChartRow {
  name: string;
  persen: number;
  benar: number;
  total: number;
}

/** Kemampuan per kelompok kompetensi (persentase soal benar). */
export function SkbGroupChart({ data }: { data: GroupChartRow[] }) {
  return (
    <div className="h-72 w-full" role="img" aria-label={`Grafik kemampuan per kelompok: ${data.map((d) => `${d.name} ${d.persen} persen`).join("; ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} interval={0} />
          <YAxis domain={[0, 100]} unit="%" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
            formatter={(value, _n, item) => {
              const r = item.payload as GroupChartRow;
              return [`${r.benar} dari ${r.total} benar (${value}%)`, "Capaian"];
            }}
          />
          <Bar dataKey="persen" radius={[6, 6, 0, 0]} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.persen >= 70 ? "#1d4189" : "#e6b12a"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
