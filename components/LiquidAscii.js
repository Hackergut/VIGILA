"use client";
import { useEffect, useRef } from "react";

/* Liquid Ascii — original canvas recreation (React Bits Pro component
   requires a licence; no Pro code/assets used). Same props/semantics as
   the configuration supplied by Sergut: a liquid field of ASCII glyphs
   filling the bottom fillHeight of its container, displaced by the
   cursor with curl, glyphs flipping as the wave passes. */
export default function LiquidAscii({
  cellSize = 8,
  fillHeight = 0.25,
  cursorForce = 110,
  curl = 0.49,
  flipRatio = 0.43,
  className = "",
  style,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const GLYPHS = " .·:;~=+*x%#@";
    let W = 0, H = 0, raf = 0, visible = true, t0 = performance.now(), last = 0, lastPointer = 0;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    function build() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = Math.max(320, rect.width); H = Math.max(120, rect.height);
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(now) {
      const t = reduced ? 0 : (now - t0) / 1000;
      // idle swell on touch devices: a travelling bump keeps the surface
      // visibly alive without a cursor
      if (!reduced && performance.now() - lastPointer > 2600) {
        mouse.tx = W * (0.5 + 0.38 * Math.sin(t * 0.7));
        mouse.ty = H * (1 - fillHeight) + Math.sin(t * 1.3) * 18;
        if (mouse.x < -1000) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
      }
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      ctx.clearRect(0, 0, W, H);
      const cell = Math.max(5, cellSize);
      const cols = Math.ceil(W / cell);
      const surfaceY = H * (1 - fillHeight);
      ctx.font = `${cell + 2}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "top";
      for (let cx = 0; cx < cols; cx++) {
        const x = cx * cell;
        // liquid surface: layered sine waves + curl swirl
        let wave = Math.sin(x * 0.012 + t * 1.1) * 10
                 + Math.sin(x * 0.004 - t * 0.6) * 16
                 + Math.sin((x + t * 40) * 0.03 * (0.5 + curl)) * 5 * curl;
        // cursor pushes the surface down/up with falloff
        const dx = x - mouse.x;
        const dist = Math.abs(dx);
        const reach = cursorForce * 2.2;
        if (dist < reach) {
          const f = Math.cos((dist / reach) * Math.PI * 0.5);
          const dy = Math.max(-60, Math.min(60, (mouse.y - surfaceY) * 0.35));
          wave += f * f * (cursorForce * 0.22 + dy);
        }
        const top = surfaceY + wave;
        for (let y = top; y < H; y += cell) {
          const depth = (y - top) / Math.max(1, H - top); // 0 surface → 1 bottom
          const shimmer = Math.sin(x * 0.05 + y * 0.08 - t * 2.2) * 0.5 + 0.5;
          let level = Math.min(1, (1 - depth) * 0.85 + shimmer * 0.35);
          // flipRatio: share of cells that flip glyph with the wave phase
          const flip = Math.sin(x * 0.02 + y * 0.05 + t * 1.6) > (1 - flipRatio * 2);
          let gi = Math.floor(level * (GLYPHS.length - 1));
          if (flip) gi = Math.max(1, GLYPHS.length - 1 - gi);
          const ch = GLYPHS[gi];
          if (ch === " ") continue;
          const orange = depth < 0.22 && shimmer > 0.45;
          ctx.fillStyle = orange
            ? `rgba(255,132,0,${0.55 + level * 0.45})`
            : `rgba(237,237,237,${0.14 + level * 0.5})`;
          ctx.fillText(ch, x, y);
        }
      }
    }

    function loop(now) { if (visible && !document.hidden && now - last >= 33) { draw(now); last = now; } raf = requestAnimationFrame(loop); }
    build();
    if (reduced) draw(performance.now()); else raf = requestAnimationFrame(loop);

    const parent = canvas.closest(".hero, footer") || canvas.parentElement;
    const onMove = (e) => {
      lastPointer = performance.now();
      const r = parent.getBoundingClientRect();
      mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top;
      if (mouse.x < -1000) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    };
    const onLeave = () => { lastPointer = 0; };
    parent.addEventListener("pointermove", onMove, { passive: true });
    parent.addEventListener("pointerdown", onMove, { passive: true });
    parent.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 });
    io.observe(canvas);
    let rz; const onResize = () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (reduced) draw(performance.now()); }, 180); };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", onResize);
      parent.removeEventListener("pointermove", onMove); parent.removeEventListener("pointerdown", onMove); parent.removeEventListener("pointerleave", onLeave);
    };
  }, [cellSize, fillHeight, cursorForce, curl, flipRatio]);

  return <canvas ref={ref} className={className} style={style} aria-hidden="true" />;
}
