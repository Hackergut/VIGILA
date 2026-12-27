import { useEffect, useRef } from "react";

/* VIGILA GlyphBackground — animate-ui glyph field rebuilt sobrio:
 * 10px mono glyphs on #000000, faint grey at rest, orange glow
 * around the pointer (mouse + touch). Pauses offscreen and when the
 * tab is hidden; reduced motion renders one static frame. Decorative
 * only: aria-hidden, pointer-events none, content stays readable. */

const GLYPHS = "01<>{}[]#$/*+=\\|;:._-";
const FONT_SIZE = 10;
const CELL_W = 15;
const CELL_H = 17;
const GLOW_RADIUS = 120;

export default function GlyphBackground({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
    let pointer: { x: number; y: number } | null = null;
    let glow = 0; // eased 0..1 so the glow fades, never snaps
    let lastMove = 0;

    const hash = (x: number, y: number) => {
      let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
      h = (h ^ (h >> 13)) * 1274126177;
      return ((h ^ (h >> 16)) >>> 0) / 4294967295;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${FONT_SIZE}px "OpenMono", ui-monospace, monospace`;
      ctx.textBaseline = "top";
      const cols = Math.ceil(width / CELL_W);
      const rows = Math.ceil(height / CELL_H);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * CELL_W;
          const y = r * CELL_H;
          const seed = hash(c, r);
          // Grey glyphs only — no V shapes: the wings are the
          // logo, never a background pattern.
          const glyph = GLYPHS[Math.floor(seed * GLYPHS.length)] ?? "0";
          let alpha = 0.09 + seed * 0.11;
          let orange = false;
          if (pointer && glow > 0.01) {
            const dx = x + CELL_W / 2 - pointer.x;
            const dy = y + CELL_H / 2 - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < GLOW_RADIUS) {
              const t = (1 - dist / GLOW_RADIUS) * glow;
              alpha = Math.max(alpha, 0.12 + t * 0.68);
              if (t > 0.25) orange = true;
            }
          }
          ctx.fillStyle = orange
            ? `rgba(255,107,0,${alpha})`
            : `rgba(237,237,237,${alpha})`;
          ctx.fillText(glyph, x, y);
        }
      }
    };

    const loop = () => {
      glow += ((pointer ? 1 : 0) - glow) * 0.08;
      draw();
      // Keep animating only while the pointer is moving or the glow
      // is still easing — a stationary pointer costs zero frames.
      const active = performance.now() - lastMove < 250;
      const easing = pointer ? glow < 0.99 : glow > 0.01;
      if (inView && !document.hidden && (active || easing)) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };
    const kick = () => {
      if (!raf && inView && !document.hidden && !reduce) raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        inView = e.isIntersecting;
        if (inView) { draw(); kick(); }
        else if (raf) { cancelAnimationFrame(raf); raf = 0; }
      }),
      { threshold: 0.02 },
    );
    io.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointer = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height ? { x, y } : null;
      lastMove = performance.now();
      kick();
    };
    const onLeave = () => { pointer = null; kick(); };
    const onVisibility = () => {
      if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
      else kick();
    };
    if (!reduce) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      ro.disconnect();
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full bg-[#000000] ${className}`}
    />
  );
}
