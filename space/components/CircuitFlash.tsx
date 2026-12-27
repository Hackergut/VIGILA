import { useEffect, useRef } from "react";

/**
 * CircuitFlash — canvas recreation of the React Bits Pro component
 * (https://pro.reactbits.dev/docs/components/circuit-flash).
 * The original is distributed via the shadcn registry with license-key
 * authentication, so it cannot be installed here without credentials.
 * This recreation implements the documented prop semantics: a drifting
 * field of resting cells, twinkle flashes, signal traces running along
 * rows, tracked points with coordinate labels and rays to a gliding
 * target, periodic focus, glow and film grain.
 */

export interface CircuitFlashProps {
  colors?: [string, string];
  scale?: number;
  drift?: number;
  brightness?: number;
  twinkle?: number;
  signals?: number;
  traceLength?: number;
  labels?: number;
  target?: [number, number];
  focus?: number;
  glow?: number;
  grain?: number;
  speed?: number;
  seed?: number;
  /** Scanners track the cursor/touch: the target reticle glides to the
   *  pointer, traces run toward it, points read [SCAN]/[BLOCKED].
   *  Resting position stays the `target` prop when the pointer leaves. */
  followPointer?: boolean;
  className?: string;
}

/* Seeded RNG so `seed` fully determines the field shape. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m || !m[1]) return [255, 132, 0];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

interface Trace {
  row: number;
  x: number; // head position in cells
  dir: 1 | -1;
  speed: number; // cells per second
  len: number;
  born: number;
}

interface Flash {
  col: number;
  row: number;
  born: number;
  life: number;
}

interface TrackPoint {
  x: number; // fraction
  y: number;
  phase: number;
  driftR: number;
}

export default function CircuitFlash({
  colors = ["#ff6b00", "#ff9e45"],
  scale = 1.85,
  drift = 2.45,
  brightness = 0.9,
  twinkle = 2.4,
  signals = 3.25,
  traceLength = 21,
  labels = 11,
  target = [0.62, 0.65],
  focus = 2.65,
  glow = 2.65,
  grain = 0.75,
  speed = 2.55,
  seed = 8,
  followPointer = false,
  className = "",
}: CircuitFlashProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [signalHex, accentHex] = colors;
    const [sr, sg, sb] = hexToRgb(signalHex);
    const [ar, ag, ab] = hexToRgb(accentHex);
    const signal = (a: number) => `rgba(${sr},${sg},${sb},${a})`;
    const accent = (a: number) => `rgba(${ar},${ag},${ab},${a})`;

    const rng = mulberry32(seed * 2654435761);
    // Field phases (seeded): sum of sines reshaped by `drift`.
    const waves = Array.from({ length: 5 }, () => ({
      fx: 0.6 + rng() * 1.6,
      fy: 0.6 + rng() * 1.6,
      ph: rng() * Math.PI * 2,
      sp: 0.25 + rng() * 0.75,
    }));
    // Tracked points cluster around two sectors.
    const points: TrackPoint[] = Array.from({ length: 24 }, (_, i) => {
      const sector = i % 2;
      const cx = sector === 0 ? 0.24 : 0.78;
      const cy = sector === 0 ? 0.34 : 0.62;
      return {
        x: Math.min(0.97, Math.max(0.03, cx + (rng() - 0.5) * 0.42)),
        y: Math.min(0.94, Math.max(0.06, cy + (rng() - 0.5) * 0.5)),
        phase: rng() * Math.PI * 2,
        driftR: 0.006 + rng() * 0.014,
      };
    });

    // Film grain tile, pre-rendered once.
    const grainTile = document.createElement("canvas");
    grainTile.width = 140;
    grainTile.height = 140;
    const gtx = grainTile.getContext("2d");
    if (gtx) {
      const img = gtx.createImageData(140, 140);
      const grng = mulberry32(seed + 101);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(grng() * 255);
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      gtx.putImageData(img, 0, 0);
    }

    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let cellW = 9;
    let cellH = 12;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      // Cap density for mobile performance: bigger cells on small screens.
      cellW = w < 640 ? 13 : 9;
      cellH = cellW * 1.33;
      cols = Math.ceil(w / cellW);
      rows = Math.ceil(h / cellH);
      const dpr = Math.min(window.devicePixelRatio || 1, w < 640 ? 1.25 : 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Pointer tracking (followPointer): fractions of the canvas box.
    const pointer = { x: target[0], y: target[1], active: false };
    const glide = { x: target[0], y: target[1] };
    const onPointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const fx = (clientX - rect.left) / rect.width;
      const fy = (clientY - rect.top) / rect.height;
      if (fx >= -0.02 && fx <= 1.02 && fy >= -0.02 && fy <= 1.02) {
        pointer.x = Math.min(0.98, Math.max(0.02, fx));
        pointer.y = Math.min(0.96, Math.max(0.04, fy));
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };
    const onMouseMove = (e: MouseEvent) => onPointer(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) onPointer(t.clientX, t.clientY);
    };
    if (followPointer && !reduceMotion) {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
    }

    const traces: Trace[] = [];
    const flashes: Flash[] = [];
    let traceAcc = 0;
    let flashAcc = 0;
    let focusIdx = -1;
    let focusUntil = 0;
    let nextFocus = 0.8;

    const fieldAt = (x: number, y: number, t: number) => {
      // Broader regions with higher `scale`; slow reshape with `drift`.
      const fx = (x / Math.max(w, 1)) * (3.2 / scale);
      const fy = (y / Math.max(h, 1)) * (3.2 / scale);
      let v = 0;
      for (const wv of waves) {
        v += Math.sin(fx * wv.fx * Math.PI * 2 + wv.ph + t * drift * 0.14 * wv.sp) *
          Math.cos(fy * wv.fy * Math.PI * 2 - wv.ph * 0.7 + t * drift * 0.1 * wv.sp);
      }
      return v / waves.length; // -1..1
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // Faint background grid.
      ctx.strokeStyle = "rgba(255,255,255,0.035)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= cols; c += 6) {
        ctx.moveTo(c * cellW + 0.5, 0);
        ctx.lineTo(c * cellW + 0.5, h);
      }
      for (let r = 0; r <= rows; r += 6) {
        ctx.moveTo(0, r * cellH + 0.5);
        ctx.lineTo(w, r * cellH + 0.5);
      }
      ctx.stroke();

      // Target glides around its resting spot — or, with followPointer,
      // locks onto the cursor/touch like a scanner tracking malware.
      const restX = target[0] + Math.sin(t * 0.35) * 0.035;
      const restY = target[1] + Math.cos(t * 0.27) * 0.045;
      const wantX = followPointer && pointer.active ? pointer.x : restX;
      const wantY = followPointer && pointer.active ? pointer.y : restY;
      glide.x += (wantX - glide.x) * 0.16;
      glide.y += (wantY - glide.y) * 0.16;
      const tx = glide.x * w;
      const ty = glide.y * h;

      // Resting cells where the field is dense (coverage ~0.66).
      const barW = Math.max(2, cellW * 0.34);
      const barH = Math.max(4, cellH * 0.52);
      for (let r = 0; r < rows; r++) {
        const y = r * cellH + cellH / 2;
        for (let c = 0; c < cols; c++) {
          const x = c * cellW + cellW / 2;
          const v = fieldAt(x, y, t);
          if (v < -0.18) continue;
          const strength = Math.min(1, (v + 0.18) / 0.9);
          const alpha = (0.05 + strength * 0.3) * brightness;
          ctx.fillStyle = signal(alpha);
          ctx.fillRect(x - barW / 2, y - barH / 2, barW, barH);
        }
      }

      // Twinkle flashes: short narrow bars with glow.
      for (const f of flashes) {
        const age = (t - f.born) / f.life;
        if (age < 0 || age > 1) continue;
        const a = Math.sin(age * Math.PI);
        const x = f.col * cellW + cellW / 2;
        const y = f.row * cellH + cellH / 2;
        ctx.save();
        ctx.shadowColor = signal(0.9);
        ctx.shadowBlur = 6 * glow * a;
        ctx.fillStyle = signal(0.85 * a * brightness);
        ctx.fillRect(x - 1.2, y - cellH * 0.42, 2.4, cellH * 0.84);
        ctx.restore();
      }

      // Signal traces running along rows, traceLength cells long.
      for (const tr of traces) {
        const y = tr.row * cellH + cellH / 2;
        for (let i = 0; i < tr.len; i++) {
          const cx = tr.x - tr.dir * i;
          if (cx < 0 || cx >= cols) continue;
          const fade = 1 - i / tr.len;
          const x = cx * cellW + cellW / 2;
          ctx.save();
          if (i < 3) {
            ctx.shadowColor = signal(0.95);
            ctx.shadowBlur = 5 * glow * fade;
          }
          ctx.fillStyle = signal((0.12 + 0.75 * fade) * brightness);
          ctx.fillRect(x - 1.2, y - cellH * 0.42, 2.4, cellH * 0.84);
          ctx.restore();
        }
      }

      // Sector boxes around the two point clusters.
      ctx.strokeStyle = signal(0.16);
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      const sectors: Array<[number, number, number, number, string]> = [
        [0.03, 0.08, 0.45, 0.62, "SECTOR A"],
        [0.56, 0.36, 0.42, 0.56, "SECTOR B"],
      ];
      ctx.font = "9px OpenMono, ui-monospace, SFMono-Regular, Menlo, monospace";
      for (const [sx, sy, sw, sh, name] of sectors) {
        ctx.strokeRect(sx * w, sy * h, sw * w, sh * h);
        ctx.fillStyle = signal(0.5);
        ctx.fillText(name, sx * w + 6, sy * h + 13);
      }
      ctx.setLineDash([]);

      // Tracked points, rays to target, labels, periodic focus.
      const pointCount = Math.max(8, Math.min(24, Math.round(24 * ((w * h) / (1280 * 720)) * 2.2)));
      const labelCount = Math.min(labels, pointCount);
      for (let i = 0; i < pointCount; i++) {
        const p = points[i];
        if (!p) continue;
        const px = (p.x + Math.sin(t * 0.4 + p.phase) * p.driftR) * w;
        const py = (p.y + Math.cos(t * 0.33 + p.phase) * p.driftR) * h;
        const focused = i === focusIdx && t < focusUntil;

        ctx.strokeStyle = signal(focused ? 0.4 : 0.1);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        const box = focused ? 17 : 8.5;
        ctx.strokeStyle = focused ? accent(0.95) : signal(0.55);
        ctx.lineWidth = 1;
        const corners: Array<[number, number, number, number]> = [
          [-1, -1, 1, 0], [-1, -1, 0, 1],
          [1, -1, -1, 0], [1, -1, 0, 1],
          [-1, 1, 1, 0], [-1, 1, 0, -1],
          [1, 1, -1, 0], [1, 1, 0, -1],
        ];
        ctx.beginPath();
        for (const [cx, cy, dx, dy] of corners) {
          ctx.moveTo(px + cx * box, py + cy * box);
          ctx.lineTo(px + cx * box + dx * 5, py + cy * box + dy * 5);
        }
        ctx.stroke();
        ctx.fillStyle = focused ? accent(1) : signal(0.8);
        ctx.fillRect(px - 1.5, py - 1.5, 3, 3);

        if (i < labelCount) {
          ctx.fillStyle = focused ? accent(0.95) : "rgba(237,237,237,0.52)";
          ctx.fillText(
            followPointer
              ? focused
                ? "[SCAN]"
                : i % 3 === 0
                  ? "[BLOCKED]"
                  : `${String(Math.round(px)).padStart(3, "0")}:${String(Math.round(py)).padStart(3, "0")}`
              : `${String(Math.round(px)).padStart(3, "0")}:${String(Math.round(py)).padStart(3, "0")}`,
            px + box + 4,
            py - box + 3,
          );
        }
      }

      // Target reticle.
      ctx.strokeStyle = accent(0.9);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(tx, ty, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - 17, ty); ctx.lineTo(tx - 6, ty);
      ctx.moveTo(tx + 6, ty); ctx.lineTo(tx + 17, ty);
      ctx.moveTo(tx, ty - 17); ctx.lineTo(tx, ty - 6);
      ctx.moveTo(tx, ty + 6); ctx.lineTo(tx, ty + 17);
      ctx.stroke();
      ctx.fillStyle = accent(0.85);
      ctx.fillText(followPointer ? "[SCAN] TARGET" : "TARGET", tx + 15, ty + 22);

      // Status tag.
      ctx.fillStyle = signal(0.62);
      ctx.fillText(followPointer && pointer.active ? "[SCAN] TRACKING CURSOR" : `TRACKING ${pointCount} PTS`, 10, 16);

      // Film grain over the lit field.
      if (grain > 0) {
        ctx.save();
        ctx.globalAlpha = 0.05 * grain;
        const pat = ctx.createPattern(grainTile, "repeat");
        if (pat) {
          ctx.fillStyle = pat;
          const ox = Math.floor((t * 47) % 140);
          const oy = Math.floor((t * 31) % 140);
          ctx.translate(-ox, -oy);
          ctx.fillRect(0, 0, w + 140, h + 140);
        }
        ctx.restore();
      }
    };

    if (reduceMotion) {
      // Static frame: seed a few traces/flashes so the field still reads.
      const srng = mulberry32(seed + 7);
      for (let i = 0; i < 6; i++) {
        traces.push({
          row: Math.floor(srng() * Math.max(rows, 1)),
          x: srng() * Math.max(cols, 1),
          dir: srng() > 0.5 ? 1 : -1,
          speed: 0,
          len: Math.round(traceLength),
          born: 0,
        });
      }
      focusIdx = 3;
      focusUntil = Number.POSITIVE_INFINITY;
      draw(4.2);
      const ro = new ResizeObserver(() => { resize(); draw(4.2); });
      ro.observe(canvas);
      return () => ro.disconnect();
    }

    let raf = 0;
    let running = true;
    let visible = true;
    let last = performance.now();
    let elapsed = 0;
    let frameAcc = 0;

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dtMs = now - last;
      last = now;
      if (!visible || document.hidden) return;
      // ~30fps cap for battery/perf; motion stays smooth at this speed.
      frameAcc += dtMs;
      if (frameAcc < 33) return;
      const dt = Math.min(frameAcc / 1000, 0.1) * speed;
      frameAcc = 0;
      elapsed += dt;
      const t = elapsed;

      // Spawn twinkle flashes.
      flashAcc += dt * twinkle * 14;
      while (flashAcc >= 1) {
        flashAcc -= 1;
        flashes.push({
          col: Math.floor(Math.random() * Math.max(cols, 1)),
          row: Math.floor(Math.random() * Math.max(rows, 1)),
          born: t,
          life: 0.35 + Math.random() * 0.5,
        });
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        if (f && t - f.born > f.life) flashes.splice(i, 1);
      }

      // Spawn signal traces along rows.
      traceAcc += dt * signals * 1.6;
      while (traceAcc >= 1) {
        traceAcc -= 1;
        const hunting = followPointer && pointer.active && Math.random() < 0.6;
        const dir = hunting ? (pointer.x > 0.5 ? 1 : -1) : Math.random() > 0.5 ? 1 : -1;
        traces.push({
          row: hunting
            ? Math.min(Math.max(rows - 1, 0), Math.max(0, Math.round(pointer.y * rows) + Math.floor(Math.random() * 5) - 2))
            : Math.floor(Math.random() * Math.max(rows, 1)),
          x: dir === 1 ? -2 : cols + 2,
          dir: dir as 1 | -1,
          speed: 16 + Math.random() * 22,
          len: Math.max(4, Math.round(traceLength * (0.7 + Math.random() * 0.6))),
          born: t,
        });
      }
      for (let i = traces.length - 1; i >= 0; i--) {
        const tr = traces[i];
        if (!tr) continue;
        tr.x += tr.dir * tr.speed * dt;
        if (tr.x < -tr.len - 4 || tr.x > cols + tr.len + 4) traces.splice(i, 1);
      }

      // Periodic focus on one tracked point.
      if (t >= nextFocus) {
        focusIdx = Math.floor(Math.random() * 24);
        focusUntil = t + 1.6;
        nextFocus = t + Math.max(0.5, 3.2 / Math.max(focus, 0.1));
      }

      draw(t);
    };
    raf = requestAnimationFrame(step);

    const io = new IntersectionObserver(
      (entries) => { visible = entries[0]?.isIntersecting ?? true; },
      { threshold: 0.02 },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    return () => {
      running = false;
      void running;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
    };
    // Primitive deps: inline array props must not restart the field on re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colors[0], colors[1], scale, drift, brightness, twinkle, signals, traceLength, labels, target[0], target[1], focus, glow, grain, speed, seed, followPointer]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
