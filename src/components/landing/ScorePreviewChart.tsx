"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

/** Data contoh untuk ilustrasi grafik perkembangan nilai di hero. */
const sample = [
  { sesi: "Sim 1", nilai: 342 },
  { sesi: "Sim 2", nilai: 368 },
  { sesi: "Sim 3", nilai: 359 },
  { sesi: "Sim 4", nilai: 391 },
  { sesi: "Sim 5", nilai: 412 },
  { sesi: "Sim 6", nilai: 436 },
];

export function ScorePreviewChart() {
  return (
    <div className="h-36 w-full" role="img" aria-label="Contoh grafik kenaikan nilai simulasi dari 342 ke 436">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={sample} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="nilaiFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2a55a8" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#2a55a8" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="sesi" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis domain={[300, 460]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} />
          <Tooltip
            cursor={{ stroke: "#aec3ea" }}
            contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0", fontSize: 12 }}
            formatter={(v) => [v, "Nilai"]}
          />
          <Area type="monotone" dataKey="nilai" stroke="#1d4189" strokeWidth={2.5} fill="url(#nilaiFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
