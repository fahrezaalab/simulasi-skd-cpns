"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface LevelBarDatum { name: string; "Full SKD": number | null; "Full SKB": number | null; "Mini SKD": number | null; "Mini SKB": number | null }

export function LevelBarChart({ data }: { data: LevelBarDatum[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <YAxis domain={[0, 100]} unit="%" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
          <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }} formatter={(v) => [`${v}%`]} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Full SKD" fill="#1d4189" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Full SKB" fill="#4f7fd6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Mini SKD" fill="#e6b12a" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Mini SKB" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
