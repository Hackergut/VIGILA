"use client";
import { useEffect, useRef } from "react";

const GLYPHS = "01<>/\\|{}[]#$%&*+=:;·VIGILA";
export default function GlyphBackground({ className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, running = false, last = 0;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.floor(w); canvas.height = Math.floor(h);
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      ctx.font = '10px "OpenMono", ui-monospace, monospace';
      ctx.textBaseline = "top";
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      const cell = 14, time = t * 0.001;
      for (let y = 0, row = 0; y < h; y += cell, row++) {
        for (let x = 0, col = 0; x < w; x += cell, col++) {
          const wave = Math.sin(col * 0.35 + time * 1.4) * Math.cos(row * 0.3 - time);
          const dx = x - mouse.x, dy = y - mouse.y;
          const dist = Math.hypot(dx, dy);
          const glow = Math.max(0, 1 - dist / 180);
          const alpha = 0.05 + Math.max(0, wave) * 0.08 + glow * 0.75;
          if (alpha < 0.07) continue;
          const idx = Math.abs(Math.floor(col * 7 + row * 13 + time * (1 + glow * 8))) % GLYPHS.length;
          ctx.fillStyle = glow > 0.25 ? `rgba(255,158,69,${alpha})` : `rgba(255,107,0,${alpha})`;
          ctx.fillText(GLYPHS[idx], x + (glow ? dx / Math.max(dist, 1) * glow * 4 : 0), y);
        }
      }
    }
    function loop(t) {
      if (!running) return;
      if (t - last >= 33) { draw(t); last = t; }
      raf = requestAnimationFrame(loop);
    }
    function onMove(e) {
      const r = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top;
      if (mouse.x < -1000) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    }
    resize(); draw(0);
    const parent = canvas.parentElement;
    parent.addEventListener("pointermove", onMove);
    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(parent);
    let io;
    if (!reduced) {
      io = new IntersectionObserver(([e]) => {
        running = e.isIntersecting && !document.hidden;
        cancelAnimationFrame(raf);
        if (running) raf = requestAnimationFrame(loop);
      }, { threshold: 0.05 });
      io.observe(canvas);
    }
    return () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); io?.disconnect(); parent.removeEventListener("pointermove", onMove); };
  }, []);
  return <canvas ref={ref} className={"glyph-bg " + className} aria-hidden="true" />;
}
