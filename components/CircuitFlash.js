"use client";
import { useEffect, useRef } from "react";

/* Circuit Flash — original canvas recreation matching the Muse preview
   render (React Bits Pro original is distributed via shadcn registry with
   license-key authentication; no Pro code/assets used). Dense field of
   vertical orange bars in organic patches, horizontal signal traces with
   glow, dashed sector boxes, tracked points with coordinate labels, rays
   to a circular TARGET reticle, background grid and film grain.
   Same props/config as supplied by Sergut for VIGILA. */
export default function CircuitFlash({
  colors = ["#ff8400", "#eb7700"],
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
  style,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let s = (seed * 2654435761) >>> 0 || 1;
    const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    const resetRng = () => { s = (seed * 2654435761) >>> 0 || 1; };

    let W = 0, H = 0, raf = 0, visible = true, last = 0, lastPointer = 0;
    let targetGoal = [target[0], target[1]], targetCur = [target[0], target[1]];
    const t0 = performance.now();
    let cells = [], traces = [], points = [], cellW = 9, cellH = 12;

    // seeded value-noise for organic density patches
    function makeNoise() {
      const gw = 24, gh = 16, grid = [];
      for (let i = 0; i < (gw + 1) * (gh + 1); i++) grid.push(rand());
      const at = (x, y) => grid[y * (gw + 1) + x];
      return (u, v) => {
        const x = Math.min(gw - 0.001, Math.max(0, u * gw)), y = Math.min(gh - 0.001, Math.max(0, v * gh));
        const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        const sm = (t) => t * t * (3 - 2 * t);
        const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
        return a + (b - a) * sm(xf) + (c - a) * sm(yf) + (a - b - c + d) * sm(xf) * sm(yf);
      };
    }

    function build() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = Math.max(320, rect.width); H = Math.max(320, rect.height);
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      resetRng();
      const mobile = W < 640;
      // preview cells: 9x12 desktop, 13x17.3 mobile at scale 1.85
      cellW = (mobile ? 24.05 : 16.65) / scale;
      cellH = (mobile ? 32 : 22.2) / scale;
      const noise = makeNoise(), noise2 = makeNoise();
      cells = [];
      const cols = Math.ceil(W / cellW), rows = Math.ceil(H / cellH);
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const u = gx / cols, v = gy / rows;
          const density = noise(u, v) * 0.72 + noise2(u * 1.7 % 1, v * 1.7 % 1) * 0.38;
          // denser toward edges/bottom like preview, sparser behind headline centre
          const centreFade = 0.45 + 0.55 * Math.min(1, Math.hypot(u - 0.5, (v - 0.34) * 1.25) * 2.1);
          if (rand() > density * centreFade * 1.25) continue;
          cells.push({
            x: gx * cellW + cellW / 2, y: gy * cellH + cellH / 2,
            a: 0.16 + rand() * 0.62, ph: rand() * Math.PI * 2,
            c: colors[rand() < 0.72 ? 0 : 1], h: 0.42 + rand() * 0.3,
          });
        }
      }
      // horizontal signal traces
      const traceCount = Math.max(3, Math.round(signals * 2));
      traces = Array.from({ length: traceCount }, (_, i) => ({
        y: (0.08 + rand() * 0.84) * H,
        x0: rand() * W * 0.55,
        len: (traceLength / 21) * (0.22 + rand() * 0.4) * W,
        off: rand(), sp: 0.55 + rand() * 0.9,
        c: colors[i % colors.length],
      }));
      // tracked points with coordinate labels
      points = Array.from({ length: Math.round(labels) }, () => {
        const x = (0.05 + rand() * 0.9) * W, y = (0.06 + rand() * 0.86) * H;
        return { x, y, txt: `${Math.round(x)}:${Math.round(y)}`, ph: rand() * Math.PI * 2 };
      });
    }

    function draw(now) {
      const t = reduced ? 1.7 : (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      const dx = Math.sin(t * 0.16) * drift * 1.6, dy = Math.cos(t * 0.13) * drift * 1.1;
      // idle drift: without a recent pointer (typical on mobile) the
      // TARGET keeps scanning on its own so the animation is visible
      if (followPointer && !reduced && performance.now() - lastPointer > 2600) {
        targetGoal = [0.5 + 0.3 * Math.sin(t * 0.45), 0.52 + 0.26 * Math.sin(t * 0.68 + 1.1)];
      }
      targetCur[0] += (targetGoal[0] - targetCur[0]) * 0.14;
      targetCur[1] += (targetGoal[1] - targetCur[1]) * 0.14;
      const tx = targetCur[0] * W, ty = targetCur[1] * H;

      // background grid, white 3.5%, every 6 cells
      ctx.strokeStyle = "rgba(255,255,255,0.035)"; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = (cellW * 6) / 2; x < W; x += cellW * 6) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let y = (cellH * 6) / 2; y < H; y += cellH * 6) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();

      ctx.save(); ctx.translate(dx, dy);

      // focus glow at target
      const R = Math.max(W, H) * 0.13 * focus;
      const g = ctx.createRadialGradient(tx, ty, 0, tx, ty, R);
      g.addColorStop(0, hexA(colors[0], 0.16 * brightness * Math.min(1.4, glow / 2)));
      g.addColorStop(1, hexA(colors[0], 0));
      ctx.fillStyle = g; ctx.fillRect(tx - R, ty - R, R * 2, R * 2);

      // dense vertical bars
      const barW = Math.max(2, cellW / 3);
      for (const c of cells) {
        const tw = 0.55 + 0.45 * Math.sin(t * twinkle * 0.9 + c.ph);
        const flash = Math.sin(t * twinkle * 2.1 + c.ph * 3.7) > 0.965 ? 1.7 : 1;
        ctx.fillStyle = hexA(c.c, Math.min(1, c.a * tw * flash * brightness));
        const bh = cellH * c.h;
        ctx.fillRect(c.x - barW / 2, c.y - bh / 2, barW, bh);
      }

      // horizontal signal traces with travelling head + glow
      for (const tr of traces) {
        const headX = tr.x0 + ((tr.off + t * speed * 0.028 * tr.sp) % 1) * (W * 0.75);
        const tailX = headX - tr.len;
        const grad = ctx.createLinearGradient(tailX, 0, headX, 0);
        grad.addColorStop(0, hexA(tr.c, 0));
        grad.addColorStop(0.75, hexA(tr.c, 0.34 * brightness));
        grad.addColorStop(1, hexA(tr.c, 0.95 * brightness));
        ctx.strokeStyle = grad; ctx.lineWidth = 1.4;
        ctx.shadowColor = tr.c; ctx.shadowBlur = 7 * (glow / 2);
        ctx.beginPath(); ctx.moveTo(Math.max(0, tailX), tr.y); ctx.lineTo(Math.min(W, headX), tr.y); ctx.stroke();
        ctx.shadowBlur = 12 * (glow / 2);
        ctx.fillStyle = hexA(tr.c, 0.95 * brightness);
        ctx.beginPath(); ctx.arc(Math.min(W, headX), tr.y, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // orthogonal drop at trace end (circuit jog)
        ctx.strokeStyle = hexA(tr.c, 0.28 * brightness); ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(Math.max(0, tailX), tr.y);
        ctx.lineTo(Math.max(0, tailX), tr.y + cellH * 2);
        ctx.lineTo(Math.max(0, tailX) + cellW * 3, tr.y + cellH * 2);
        ctx.stroke();
      }

      // dashed sector boxes
      ctx.font = "9px ui-monospace, Menlo, monospace";
      const sector = (x, y, w, h, label) => {
        ctx.strokeStyle = hexA(colors[1], 0.34 * brightness);
        ctx.setLineDash([5, 5]); ctx.lineWidth = 1;
        ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
        ctx.fillStyle = hexA(colors[0], 0.62 * brightness);
        ctx.fillText(label, x + 8, y + 15);
      };
      const mob = W < 640;
      ctx.font = `${mob ? 10 : 9}px ui-monospace, Menlo, monospace`;
      sector(W * 0.035, H * 0.16, W * (mob ? 0.34 : 0.21), H * 0.34, "SECTOR A");
      sector(W * (mob ? 0.6 : 0.74), H * 0.52, W * (mob ? 0.36 : 0.22), H * 0.36, "SECTOR B");

      // rays from tracked points to target + corner brackets + coords
      for (const p of points) {
        ctx.strokeStyle = hexA(colors[1], 0.13 * brightness); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tx, ty); ctx.stroke();
        const a = (0.45 + 0.55 * Math.abs(Math.sin(t * twinkle * 0.7 + p.ph))) * brightness;
        ctx.strokeStyle = hexA(colors[0], 0.75 * a);
        const r = 7, l = 4;
        ctx.beginPath();
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          ctx.moveTo(p.x + sx * r, p.y + sy * r - sy * l);
          ctx.lineTo(p.x + sx * r, p.y + sy * r);
          ctx.lineTo(p.x + sx * r - sx * l, p.y + sy * r);
        }
        ctx.stroke();
        ctx.fillStyle = hexA(colors[0], 0.9 * a);
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = hexA(colors[0], 0.58 * brightness);
        ctx.fillText(p.txt, p.x + 11, p.y - 8);
      }

      // TARGET reticle: circle, cross, label
      const rr = 15 + focus * 4.5;
      ctx.strokeStyle = hexA(colors[0], 0.85 * brightness); ctx.lineWidth = 1.2;
      ctx.shadowColor = colors[0]; ctx.shadowBlur = 9 * (glow / 2);
      ctx.beginPath(); ctx.arc(tx, ty, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(tx, ty, rr * 0.45, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(tx - rr - 9, ty); ctx.lineTo(tx - rr * 0.45, ty);
      ctx.moveTo(tx + rr * 0.45, ty); ctx.lineTo(tx + rr + 9, ty);
      ctx.moveTo(tx, ty - rr - 9); ctx.lineTo(tx, ty - rr * 0.45);
      ctx.moveTo(tx, ty + rr * 0.45); ctx.lineTo(tx, ty + rr + 9);
      ctx.stroke();
      ctx.fillStyle = hexA(colors[0], 0.95 * brightness);
      ctx.beginPath(); ctx.arc(tx, ty, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hexA(colors[0], 0.8 * brightness);
      ctx.fillText("TARGET", tx + rr + 12, ty + 3);

      // tracking tag top-left
      ctx.fillStyle = hexA(colors[0], 0.66 * brightness);
      ctx.fillText(`TRACKING ${Math.round(labels * 2.2)} PTS`, W * 0.035, H * 0.075);

      // film grain
      if (grain > 0) {
        const n = Math.round(420 * grain);
        const frame = Math.floor(t * 9);
        for (let i = 0; i < n; i++) {
          const x = ((i * 7919 + frame * 104729) % 1000) / 1000 * W;
          const y = ((i * 104729 + frame * 7919) % 1000) / 1000 * H;
          ctx.fillStyle = `rgba(255,255,255,${0.055 * grain})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.restore();
    }

    function loop(now) {
      if (visible && now - last >= 33) { draw(now); last = now; }
      raf = requestAnimationFrame(loop);
    }
    build();
    if (reduced) draw(performance.now());
    else raf = requestAnimationFrame(loop);

    const host = canvas.closest(".ascii-panel") || canvas.parentElement;
    const onPointer = (e) => {
      lastPointer = performance.now();
      const r = host.getBoundingClientRect();
      targetGoal = [Math.min(0.97, Math.max(0.03, (e.clientX - r.left) / r.width)),
                    Math.min(0.95, Math.max(0.05, (e.clientY - r.top) / r.height))];
    };
    if (followPointer && !reduced) {
      host.addEventListener("pointermove", onPointer, { passive: true });
      host.addEventListener("pointerdown", onPointer, { passive: true });
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(canvas);
    let rz; const onResize = () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (reduced) draw(performance.now()); }, 180); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", onResize); host.removeEventListener("pointermove", onPointer); host.removeEventListener("pointerdown", onPointer); };
  }, [colors.join(","), scale, drift, brightness, twinkle, signals, traceLength, labels, target.join(","), followPointer, focus, glow, grain, speed, seed]);

  return <canvas ref={ref} className={className} style={style} aria-hidden="true" />;
}

function hexA(hex, a) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
}
