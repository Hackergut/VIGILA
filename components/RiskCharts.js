"use client";
import { useEffect, useRef, useState } from "react";

const CATS = ["Headers", "Consent", "Cookies", "Legal", "Secrets", "Monitoring"];
const BEFORE = [82, 88, 64, 76, 70, 90];
const AFTER = [18, 12, 16, 14, 10, 20];
const TRENDS = {
  7: [72, 70, 68, 61, 55, 44, 36],
  30: [78, 76, 74, 72, 69, 66, 63, 58, 54, 50, 46, 42, 38, 34, 30],
  90: [84, 82, 80, 78, 75, 72, 68, 64, 60, 55, 50, 45, 40, 35, 30, 26, 22, 18],
};

function polar(cx, cy, r, i, n) {
  const a = (Math.PI * 2 * i) / n - Math.PI / 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function poly(values, cx, cy, R, scale) {
  return values.map((v, i) => polar(cx, cy, (R * v * scale) / 100, i, values.length).join(",")).join(" ");
}

export default function RiskCharts() {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const [days, setDays] = useState(30);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el); return () => io.disconnect();
  }, []);
  const trend = TRENDS[days];
  const spark = trend.map((v, i) => `${(i / (trend.length - 1)) * 300},${90 - v * 0.8}`).join(" ");
  const scale = on ? 1 : 0.05;

  return (
    <div className="grid g2" style={{ marginTop: 16 }} ref={ref}>
      <article className="card">
        <span className="tag orange">EXAMPLE</span>
        <h3>Risk by category.</h3>
        <svg viewBox="0 0 320 280" style={{ width: "100%", maxWidth: 360, display: "block", margin: "12px auto" }} role="img" aria-label="Example radar chart: risk before and after fixes across headers, consent, cookies, legal, secrets and monitoring">
          {[0.33, 0.66, 1].map(f => <polygon key={f} points={poly(CATS.map(() => 100 * f), 160, 140, 95, 1)} fill="none" stroke="rgba(255,255,255,.1)" />)}
          {CATS.map((c, i) => {
            const [x, y] = polar(160, 140, 95, i, CATS.length);
            const [lx, ly] = polar(160, 140, 118, i, CATS.length);
            return <g key={c}><line x1="160" y1="140" x2={x} y2={y} stroke="rgba(255,255,255,.08)" /><text x={lx} y={ly} fill="#a1a1a1" fontSize="11" fontFamily="monospace" textAnchor="middle">{c}</text></g>;
          })}
          <polygon points={poly(BEFORE, 160, 140, 95, scale)} fill="rgba(255,107,0,.22)" stroke="#ff6b00" strokeWidth="2" style={{ transition: "all 1s ease" }} />
          <polygon points={poly(AFTER, 160, 140, 95, scale)} fill="rgba(237,237,237,.14)" stroke="#ededed" strokeWidth="2" style={{ transition: "all 1s .2s ease" }} />
        </svg>
        <p className="mono dim" style={{ fontSize: 12 }}><span className="warn">■ Before</span> · <span>■ After fix</span> · example only</p>
      </article>
      <article className="card">
        <span className="tag orange">EXAMPLE</span>
        <h3>Risk trend.</h3>
        <div className="chips" style={{ margin: "14px 0" }} role="group" aria-label="Trend range">
          {[7, 30, 90].map(d => <button key={d} type="button" className={"chip" + (days === d ? " on" : "")} aria-pressed={days === d} onClick={() => setDays(d)}>{d}d</button>)}
        </div>
        <svg viewBox="0 0 320 120" style={{ width: "100%" }} role="img" aria-label={`Example risk trend over ${days} days, falling from ${trend[0]} to ${trend[trend.length - 1]}`}>
          {[30, 60, 90].map(y => <line key={y} x1="10" y1={y} x2="310" y2={y} stroke="rgba(255,255,255,.07)" />)}
          <polyline points={spark} transform="translate(10,10)" fill="none" stroke="#ff6b00" strokeWidth="2.5" strokeLinejoin="round"
            style={{ strokeDasharray: 500, strokeDashoffset: on ? 0 : 500, transition: "stroke-dashoffset 1.2s ease" }} />
          <circle cx={310} cy={100 - trend[trend.length - 1] * 0.8} r="4" fill="#ededed" />
        </svg>
        <p className="mono dim" style={{ fontSize: 12 }}>Risk {trend[0]} → {trend[trend.length - 1]} · {days} days · example only</p>
        <a className="btn ghost small" href="#scanner" style={{ marginTop: 14 }}>Scan mine</a>
      </article>
    </div>
  );
}
