import { useEffect, useRef } from "react";

/* VIGILA GridRise — original canvas recreation of the React Bits Pro
 * "Grid Rise" motion component (the @reactbits-starter registry is
 * license-key gated, so nothing was installed or copied): an isometric
 * field of sharp pillars whose heights drift like a slow signal, rise
 * toward the pointer, press down on click/tap, and heat from black
 * through the accent to the peak colour at the top. Configured with
 * Sergut's exact values at the call site; colours stay in the VIGILA
 * family (black field, orange peak). Pauses offscreen and when the tab
 * is hidden; reduced motion renders one static frame. Decorative only:
 * aria-hidden, pointer-events none. */

export type GridRiseProps = {
  className?: string;
  cellSize: number;
  gap: number;
  rounding: number;
  lift: number;
  liftRadius: number;
  amplitude: number;
  speed: number;
  drift: number;
  ease: number;
  pressDepth: number;
  accentStrength: number;
  shadow: number;
  relief: number;
  zoom: number;
  orbit: number;
  distance: number;
  altitude: number;
  dpr: number;
  maxFps: number;
  accent: string;
  peakColor: string;
  background: string;
  color: string;
};

type RGB = [number, number, number];

function parseHex(hex: string): RGB {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m || !m[1]) return [0, 0, 0];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: RGB, b: RGB, t: number): RGB {
  const k = Math.min(1, Math.max(0, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

function css(c: RGB, alpha = 1): string {
  return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${alpha})`;
}

const COLS = 42;
const ROWS = 28;

export default function GridRise(props: GridRiseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let raf = 0;
    let inView = false;
    let lastFrame = 0;
    let pointer: { x: number; y: number } | null = null;
    let pressed = false;
    const heights = new Float32Array(COLS * ROWS);

    const draw = (now: number) => {
      const p = propsRef.current;
      const bg = parseHex(p.background);
      const base = parseHex(p.color);
      const accent = parseHex(p.accent);
      const peak = parseHex(p.peakColor);

      ctx.fillStyle = css(bg);
      ctx.fillRect(0, 0, width, height);
      if (width === 0 || height === 0) return;

      const pitch = p.cellSize * (1 + p.gap);
      const half = p.cellSize / 2;
      const extentX = COLS * pitch;
      const extentY = ROWS * pitch;
      const az = (p.orbit * Math.PI) / 180;
      const el = Math.min(1.25, Math.max(0.35, p.altitude * 0.5));
      const cosAz = Math.cos(az);
      const sinAz = Math.sin(az);
      const sinEl = Math.sin(el);
      const cosEl = Math.cos(el);
      // Exact props (zoom 6, distance 2.42) give the designed fit.
      const fit = Math.min(width / (extentX * 1.45), height / (extentY * 0.98));
      const scale = fit * (p.zoom / 6) * (2.42 / Math.max(0.1, p.distance));
      const cx = width / 2;
      const cy = height * 0.56;

      const project = (gx: number, gy: number, h: number): [number, number] => {
        const u = gx * cosAz - gy * sinAz;
        const v = gx * sinAz + gy * cosAz;
        return [cx + u * scale, cy + (v * sinEl - h * 2.7 * cosEl) * scale];
      };

      // Pointer in grid space (inverse projection at ground level).
      let pg: { x: number; y: number } | null = null;
      if (pointer) {
        const u = (pointer.x - cx) / scale;
        const v = (pointer.y - cy) / scale / sinEl;
        pg = { x: u * cosAz + v * sinAz, y: -u * sinAz + v * cosAz };
      }

      const t = now / 1000;
      const phase = t * (p.speed + p.drift * 0.45);
      const maxH = Math.max(0.001, (0.1 + p.amplitude * 5.3 + p.lift) * p.relief);

      // Painter order: far rows first.
      for (let s = 0; s <= COLS + ROWS - 2; s++) {
        for (let c = 0; c < COLS; c++) {
          const r = s - c;
          if (r < 0 || r >= ROWS) continue;
          const gx = (c - (COLS - 1) / 2) * pitch;
          const gy = (r - (ROWS - 1) / 2) * pitch;

          const wave =
            Math.sin(gx * 2.1 + phase) * 0.55 +
            Math.cos(gy * 2.6 - phase * 0.8) * 0.3 +
            Math.sin((gx + gy) * 1.4 + phase * 0.55) * 0.35;
          let target = 0.1 + p.amplitude * (wave + 1.2) * 2.2;
          if (pg) {
            const d = Math.hypot(gx - pg.x, gy - pg.y);
            const fall = Math.max(0, 1 - d / Math.max(0.01, p.liftRadius));
            const smooth = fall * fall * (3 - 2 * fall);
            target += p.lift * smooth;
            if (pressed) target -= p.pressDepth * smooth;
          }
          target = Math.max(0.015, target) * p.relief;

          const idx = r * COLS + c;
          const prev = heights[idx] ?? target;
          const k = reduce ? 1 : 1 - Math.pow(1 - Math.min(0.9, Math.max(0.01, p.ease)), 1);
          const h = prev + (target - prev) * k;
          heights[idx] = h;

          const heat = Math.min(1, Math.max(0, (h / maxH - 0.34) / 0.66) * p.accentStrength);
          const rest: RGB = [48, 48, 48];
          const top = heat < 0.6 ? mix(rest, accent, heat / 0.6) : mix(accent, peak, (heat - 0.6) / 0.4);
          // Sides stay near-black, lifted only by the accent wash.
          const sideA = mix(base, accent, heat * 0.38);
          const sideB = mix(base, accent, heat * 0.2);

          const corners: Array<[number, number]> = [
            [gx - half, gy - half],
            [gx + half, gy - half],
            [gx + half, gy + half],
            [gx - half, gy + half],
          ];
          const topPts = corners.map(([x, y]) => project(x, y, h));
          const groundPts = corners.map(([x, y]) => project(x, y, 0));

          // Ground shadow, offset and softened by the shadow strength.
          const sh = p.shadow;
          if (sh > 0.01) {
            ctx.beginPath();
            groundPts.forEach(([x, y], i) => {
              const sx = x + h * 2.7 * scale * 0.35 * sh;
              const sy = y + h * 2.7 * scale * 0.12 * sh;
              if (i === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            });
            ctx.closePath();
            ctx.fillStyle = `rgba(0,0,0,${Math.min(0.55, 0.16 * sh + heat * 0.12)})`;
            ctx.fill();
          }

          const face = (a: number, b: number, fill: RGB) => {
            const tA = topPts[a];
            const tB = topPts[b];
            const gB = groundPts[b];
            const gA = groundPts[a];
            if (!tA || !tB || !gB || !gA) return;
            ctx.beginPath();
            ctx.moveTo(tA[0], tA[1]);
            ctx.lineTo(tB[0], tB[1]);
            ctx.lineTo(gB[0], gB[1]);
            ctx.lineTo(gA[0], gA[1]);
            ctx.closePath();
            ctx.fillStyle = css(fill);
            ctx.fill();
          };
          // Two visible sides (front-right and front-left in this orbit).
          face(1, 2, sideA);
          face(2, 3, sideB);

          // Top face — sharp at rounding 0, softly rounded above it.
          ctx.beginPath();
          if (p.rounding > 0.01) {
            const rad = Math.min(0.45, p.rounding) * half * scale;
            topPts.forEach(([x, y], i) => {
              const next = topPts[(i + 1) % 4] ?? [x, y];
              const prevPt = topPts[(i + 3) % 4] ?? [x, y];
              const dNext = Math.hypot(next[0] - x, next[1] - y) || 1;
              const dPrev = Math.hypot(prevPt[0] - x, prevPt[1] - y) || 1;
              const p1: [number, number] = [x + ((prevPt[0] - x) / dPrev) * rad, y + ((prevPt[1] - y) / dPrev) * rad];
              const p2: [number, number] = [x + ((next[0] - x) / dNext) * rad, y + ((next[1] - y) / dNext) * rad];
              if (i === 0) ctx.moveTo(p1[0], p1[1]);
              else ctx.lineTo(p1[0], p1[1]);
              ctx.quadraticCurveTo(x, y, p2[0], p2[1]);
            });
          } else {
            topPts.forEach(([x, y], i) => {
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            });
          }
          ctx.closePath();
          ctx.fillStyle = css(top);
          ctx.fill();
          if (heat > 0.72) {
            ctx.strokeStyle = css(peak, (heat - 0.72) * 1.6);
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    };

    const loop = (now: number) => {
      raf = 0;
      if (!inView || document.hidden) return;
      const minGap = 1000 / Math.max(1, propsRef.current.maxFps);
      if (now - lastFrame >= minGap) {
        lastFrame = now;
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && inView && !document.hidden && !reduce) raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, Math.max(0.5, propsRef.current.dpr));
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          inView = e.isIntersecting;
          if (inView) {
            draw(performance.now());
            kick();
          } else if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
          }
        }),
      { threshold: 0.02 },
    );
    io.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointer = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height ? { x, y } : null;
      kick();
    };
    const onDown = (e: PointerEvent) => {
      onPointer(e);
      if (pointer) pressed = true;
      kick();
    };
    const onUp = () => {
      pressed = false;
      kick();
    };
    const onLeave = () => {
      pointer = null;
      pressed = false;
      kick();
    };
    const onVisibility = () => {
      if (document.hidden && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else kick();
    };
    if (!reduce) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${props.className ?? ""}`}
      style={{ background: props.background }}
    />
  );
}
