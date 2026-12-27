import { useMemo, useState } from "react";
import {
  Area, AreaChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

/* VIGILA charts, sobrio: dark, hairline grid, orange = before / risk,
 * grey = after. Radar uses the real scan teaser category counts when
 * a scan has run (passing % per area); before that it shows a clearly
 * labelled example. The sparkline trend is always a labelled example. */

export type CategoryCount = { category: string; problems: number; total: number };

const RADAR_CATS: Array<{ label: string; keys: string[]; example: number; target: number }> = [
  { label: "Headers", keys: ["Headers"], example: 38, target: 96 },
  { label: "Cookies", keys: ["Cookies & sessions"], example: 55, target: 98 },
  { label: "Trackers", keys: ["Trackers & consent"], example: 30, target: 97 },
  { label: "Legal", keys: ["Legal pages"], example: 20, target: 95 },
  { label: "DNS", keys: ["DNS & email"], example: 64, target: 94 },
  { label: "Forms", keys: ["Forms"], example: 72, target: 98 },
];

const tooltipStyle = {
  background: "#0a0a0a",
  border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 6,
  color: "#ededed",
  fontFamily: '"OpenMono", ui-monospace, monospace',
  fontSize: 12,
} as const;

export function SecurityRadar({ categoryCounts }: { categoryCounts: CategoryCount[] | null }) {
  const data = RADAR_CATS.map((cat) => {
    let before = cat.example;
    if (categoryCounts) {
      const rows = categoryCounts.filter((c) => cat.keys.includes(c.category));
      const total = rows.reduce((n, c) => n + c.total, 0);
      const problems = rows.reduce((n, c) => n + c.problems, 0);
      if (total > 0) before = Math.round(((total - problems) / total) * 100);
    }
    return { area: cat.label, before, after: cat.target };
  });
  const real = categoryCounts !== null;
  return (
    <div className="border border-white/10 bg-black/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-mono2 text-[11px] tracking-[0.18em] text-[#a1a1a1]">
          COVERAGE BY AREA · % PASSING
        </h3>
        <span className="font-mono2 text-[10.5px] tracking-[0.12em] text-[#666666]">
          {real ? "BEFORE = YOUR SCAN" : "EXAMPLE — RUN A SCAN FOR YOURS"}
        </span>
      </div>
      <div
        role="img"
        aria-label={`Radar chart, percent of checks passing by area. ${data.map((d) => `${d.area}: before ${d.before} percent, after-fix example target ${d.after} percent`).join(". ")}`}
      >
        <ResponsiveContainer width="100%" height={360}>
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="rgba(255,255,255,0.12)" />
            <PolarAngleAxis
              dataKey="area"
              tick={{ fill: "#a1a1a1", fontSize: 11, fontFamily: '"OpenMono", ui-monospace, monospace' }}
            />
            <PolarRadiusAxis
              domain={[0, 100]}
              tickCount={5}
              tickFormatter={(v: number) => `${v}%`}
              tick={{ fill: "#555555", fontSize: 10 }}
              axisLine={false}
            />
            <Radar name="Before" dataKey="before" stroke="#ff6b00" fill="#ff6b00" fillOpacity={0.22} strokeWidth={1.5} />
            <Radar name="After fix (example target)" dataKey="after" stroke="#a1a1a1" fill="#ededed" fillOpacity={0.07} strokeWidth={1.5} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`]} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <p className="font-mono2 flex flex-wrap gap-x-5 gap-y-1 text-[11px] tracking-[0.12em] text-[#a1a1a1]">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-px w-5 bg-[#ff6b00]" /> BEFORE{real ? " · YOUR SCAN" : " · EXAMPLE"}
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-px w-5 bg-[#a1a1a1]" /> AFTER FIX · EXAMPLE TARGET
        </span>
      </p>
    </div>
  );
}

/* Example score trend: deterministic 90-day curve, 52 → 94 after fixes.
 * Labelled example everywhere it appears — never presented as real data. */
const TREND_90 = Array.from({ length: 90 }, (_, i) => {
  const t = i / 89;
  const curve = 52 + 42 * (1 - Math.pow(1 - t, 2.2));
  const noise = Math.sin(i * 1.7) * 1.6 + Math.sin(i * 0.43) * 1.1;
  return { day: i + 1, score: Math.round(Math.min(97, Math.max(40, curve + noise))) };
});

export function RiskSparkline() {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const data = useMemo(() => TREND_90.slice(-days), [days]);
  const first = data[0]?.score ?? 0;
  const last = data[data.length - 1]?.score ?? 0;
  return (
    <div className="flex flex-col border border-white/10 bg-black/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-mono2 text-[11px] tracking-[0.18em] text-[#a1a1a1]">
          SCORE TREND · EXAMPLE
        </h3>
        <div className="flex gap-1" role="group" aria-label="Trend range in days">
          {([7, 30, 90] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={days === d}
              onClick={() => setDays(d)}
              className={`font-mono2 rounded-[6px] border px-3 py-1.5 text-xs ${
                days === d
                  ? "border-[#ff6b00]/70 text-[#ededed]"
                  : "border-white/10 text-[#666666] hover:text-[#ededed]"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>
      <p className="font-mono2 mt-4 text-sm text-[#a1a1a1]">
        <span className="text-[#ededed]">{first}%</span> →{" "}
        <span className="text-[#ff6b00]">{last}%</span>{" "}
        <span className="text-[#666666]">over {days} days, fixes applied</span>
      </p>
      <div
        className="mt-2"
        role="img"
        aria-label={`Example score trend over ${days} days, rising from ${first} percent to ${last} percent after fixes. Example data, not a real client.`}
      >
        <ResponsiveContainer width="100%" height={150}>
          <AreaChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
            <defs>
              <linearGradient id="vigila-spark" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff6b00" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#ff6b00" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" hide />
            <YAxis domain={[0, 100]} hide />
            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(d) => `Day ${d}`}
              formatter={(v) => [`${v}%`, "Score"]}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#ff6b00"
              strokeWidth={1.5}
              fill="url(#vigila-spark)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="font-mono2 mt-auto pt-3 text-[10.5px] leading-relaxed tracking-[0.12em] text-[#666666]">
        EXAMPLE TREND — YOUR REAL SCORE HISTORY STARTS WITH THE FREE SCAN ABOVE
      </p>
    </div>
  );
}
