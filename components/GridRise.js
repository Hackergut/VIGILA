"use client";
import { useEffect, useRef } from "react";

/* Grid Rise — original canvas recreation (React Bits Pro original is
   distributed via shadcn registry with license-key authentication; no Pro
   code/assets used, `npx shadcn add @reactbits-starter/grid-rise-tw` not run).
   Isometric field of rising blocks: seeded relief heights, pointer lift
   within liftRadius, press depth on pointer down, eased motion, accent to
   peak colour ramp, soft shadow. Exact configuration supplied by Sergut. */
export default function GridRise({
  className = "",
  cellSize = 0.094,
  gap = 0.11,
  rounding = 0,
  lift = 0.18,
  liftRadius = 1.2,
  amplitude = 0.055,
  speed = 0,
  drift = 0.11,
  ease = 0.16,
  pressDepth = 0.075,
  accentStrength = 1,
  shadow = 1.95,
  relief = 0.65,
  zoom = 6,
  orbit = 31,
  distance = 2.42,
  altitude = 1.66,
  dpr = 1.05,
  maxFps = 92,
  accent = "#3a1a00",
  peakColor = "#ff6b00",
  background = "#000000",
  color = "#000000",
}) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const cAccent = hex(accent), cPeak = hex(peakColor), cBase = hex(color);
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

    let W = 0, H = 0, raf = 0, visible = true, last = 0, cells = [];
    let pointer = null, pressed = false, pressCur = 0;
    const t0 = performance.now();

    // seeded value noise for relief
    let s = 987654321;
    const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    const gw = 18, gh = 18, grid = Array.from({ length: (gw + 1) * (gh + 1) }, () => rand());
    const noise = (u, v) => {
      const x = Math.min(gw - 0.001, Math.max(0, u * gw)), y = Math.min(gh - 0.001, Math.max(0, v * gh));
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const sm = (t) => t * t * (3 - 2 * t);
      const a = grid[yi * (gw + 1) + xi], b = grid[yi * (gw + 1) + xi + 1];
      const c = grid[(yi + 1) * (gw + 1) + xi], d = grid[(yi + 1) * (gw + 1) + xi + 1];
      return a + (b - a) * sm(xf) + (c - a) * sm(yf) + (a - b - c + d) * sm(xf) * sm(yf);
    };

    function build() {
      const rect = canvas.parentElement.getBoundingClientRect();
      W = Math.max(320, rect.width); H = Math.max(320, rect.height);
      const ratio = Math.min(window.devicePixelRatio || 1, dpr);
      canvas.width = W * ratio; canvas.height = H * ratio;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // zoom/cellSize/distance -> tile footprint; orbit/altitude -> iso squash
      const tile = Math.max(18, (W / (zoom * 4.6)) * (cellSize / 0.094) / (distance / 2.42));
      const squash = Math.min(0.72, Math.max(0.34, altitude / 3.1));
      const cols = Math.ceil(W / tile) + 4, rows = Math.ceil(H / (tile * squash)) + 6;
      cells = [];
      for (let gy = -3; gy < rows; gy++) {
        for (let gx = -2; gx < cols; gx++) {
          const u = gx / cols, v = gy / rows;
          const h = Math.pow(noise(u, v) * 0.72 + noise((u * 2.3) % 1, (v * 2.3) % 1) * 0.28, 1.6);
          cells.push({ gx, gy, tile, squash, base: h, cur: h, phase: rand() * Math.PI * 2 });
        }
      }
      cells.sort((a, b) => (a.gy - b.gy) || (a.gx - b.gx));
    }

    function draw(now) {
      const t = (now - t0) / 1000;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, W, H);
      pressCur += ((pressed ? 1 : 0) - pressCur) * Math.min(1, ease * 2.4);
      const orbitRad = (orbit * Math.PI) / 180;
      const skew = Math.tan(orbitRad) * 0.14;

      for (const c of cells) {
        const { tile, squash } = c;
        const cx = c.gx * tile + c.gy * tile * skew * 0.32;
        const cy = c.gy * tile * squash;
        if (cx < -tile * 2 || cx > W + tile * 2 || cy < -tile * 2 || cy > H + tile * 2) continue;

        let target = c.base * relief;
        // slow drift wave (speed 0 keeps it near-static, drift adds life)
        target += Math.sin(t * (0.25 + speed) + c.phase + c.gx * 0.22 + c.gy * 0.18) * amplitude * (0.4 + drift * 3);
        if (pointer) {
          const dx = (cx - pointer[0]) / tile, dy = (cy - pointer[1]) / (tile * squash);
          const dist = Math.hypot(dx, dy);
          const fall = Math.max(0, 1 - dist / (liftRadius * 4.2));
          target += fall * fall * lift * 2.6;
          target -= pressCur * fall * pressDepth * 3.2;
        }
        c.cur += (target - c.cur) * Math.min(1, ease * 1.9);
        const hgt = Math.max(0.015, c.cur) * tile * 1.55;
        const inset = tile * gap * 0.5;
        const x = cx + inset, w = tile - inset * 2;
        const yTop = cy - hgt, d = tile * squash - inset;

        const heat = Math.min(1, Math.max(0, c.cur * 1.25)) * accentStrength;
        const top = mix(mix(cBase, cAccent, 0.55), cPeak, heat * heat);
        const left = mix(cBase, cAccent, 0.28 + heat * 0.3);
        const right = mix(cBase, cAccent, 0.45 + heat * 0.42);

        // soft ground shadow
        ctx.fillStyle = `rgba(0,0,0,${0.16 * shadow})`;
        ctx.beginPath();
        ctx.ellipse(cx + tile / 2, cy + d * 0.72, w * 0.58, d * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();

        // left face
        ctx.fillStyle = rgba(left);
        ctx.beginPath();
        ctx.moveTo(x, yTop + d * 0.5); ctx.lineTo(x + w / 2, yTop + d);
        ctx.lineTo(x + w / 2, cy + d); ctx.lineTo(x, cy + d * 0.5);
        ctx.closePath(); ctx.fill();
        // right face
        ctx.fillStyle = rgba(right);
        ctx.beginPath();
        ctx.moveTo(x + w, yTop + d * 0.5); ctx.lineTo(x + w / 2, yTop + d);
        ctx.lineTo(x + w / 2, cy + d); ctx.lineTo(x + w, cy + d * 0.5);
        ctx.closePath(); ctx.fill();
        // top face (rounding 0 = sharp diamond)
        ctx.fillStyle = rgba(top);
        ctx.beginPath();
        ctx.moveTo(x + w / 2, yTop); ctx.lineTo(x + w, yTop + d * 0.5);
        ctx.lineTo(x + w / 2, yTop + d); ctx.lineTo(x, yTop + d * 0.5);
        ctx.closePath(); ctx.fill();
        if (heat > 0.62) {
          ctx.fillStyle = rgba(cPeak, (heat - 0.62) * 0.55);
          ctx.beginPath();
          ctx.moveTo(x + w / 2, yTop); ctx.lineTo(x + w, yTop + d * 0.5);
          ctx.lineTo(x + w / 2, yTop + d); ctx.lineTo(x, yTop + d * 0.5);
          ctx.closePath(); ctx.fill();
        }
      }
      // vignette into section background
      const vg = ctx.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.24, W / 2, H * 0.5, Math.max(W, H) * 0.78);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,0,0,0.62)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) return;
      if (now - last < 1000 / Math.min(maxFps, 60)) return;
      last = now;
      draw(now);
    }

    build();
    if (reduced) { draw(t0 + 4000); }
    else raf = requestAnimationFrame(loop);

    const parent = canvas.parentElement;
    const onMove = (e) => {
      const r = parent.getBoundingClientRect();
      pointer = [e.clientX - r.left, e.clientY - r.top];
    };
    const onDown = (e) => { pressed = true; onMove(e); };
    const onUp = () => { pressed = false; };
    const onLeave = () => { pointer = null; pressed = false; };
    parent.addEventListener("pointermove", onMove, { passive: true });
    parent.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    parent.addEventListener("pointerleave", onLeave, { passive: true });

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.02 });
    io.observe(canvas);
    const ro = new ResizeObserver(() => { build(); if (reduced) draw(t0 + 4000); });
    ro.observe(parent);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      parent.removeEventListener("pointermove", onMove);
      parent.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      parent.removeEventListener("pointerleave", onLeave);
    };
  }, [cellSize, gap, rounding, lift, liftRadius, amplitude, speed, drift, ease, pressDepth,
      accentStrength, shadow, relief, zoom, orbit, distance, altitude, dpr, maxFps,
      accent, peakColor, background, color]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
