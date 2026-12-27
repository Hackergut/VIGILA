import { useEffect, useRef } from "react";

/**
 * LiquidAscii — original canvas recreation of the React Bits Pro component
 * (https://pro.reactbits.dev/docs/components/liquid-ascii).
 * The original is distributed via the shadcn registry with license-key
 * authentication, so it cannot be installed here without credentials.
 * This recreation implements the documented prop semantics with Sergut's
 * exact configuration: a liquid body of ASCII glyphs filling the bottom
 * `fillHeight` of its container, a simulated wave surface the cursor /
 * touch pushes around (`cursorForce`), curl-noise drift in the flow
 * (`curl`), and a share of glyphs mirrored (`flipRatio`).
 * Colours stay VIGILA: greys with sparse orange accents near the surface
 * and around cursor disturbance. Pointer-events none — it listens on the
 * window, so it never blocks CTAs or scrolling. Reduced motion renders a
 * single static frame; animation pauses offscreen / when the tab hides.
 */

export interface LiquidAsciiProps {
  cellSize?: number;
  fillHeight?: number;
  cursorForce?: number;
  curl?: number;
  flipRatio?: number;
  className?: string;
}

/* Glyph ramp, sparse (surface) -> dense (deep). Asymmetric glyphs included
   so the mirrored share (flipRatio) actually reads. */
const RAMP = [".", ":", ";", "/", "\\", "<", ">", "+", "*", "#", "%", "@"];
const SURFACE = ["~", "^", "-", "=", "~"];

/* Deterministic per-cell hash: stable flip / accent choice across frames. */
function hash(col: number, row: number): number {
  let n = (col * 374761393 + row * 668265263) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export default function LiquidAscii({
  cellSize = 8,
  fillHeight = 0.25,
  cursorForce = 110,
  curl = 0.49,
  flipRatio = 0.43,
  className = "",
}: LiquidAsciiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let width = 0;
    let height = 0;
    let cols = 0;
    /* 1D heightfield: surface offset (px, +down) and velocity per column. */
    let offset = new Float32Array(0);
    let velocity = new Float32Array(0);
    let raf = 0;
    let running = false;
    let visible = true;
    let last = 0;
    const pointer = { x: -9999, y: -9999, px: -9999, py: -9999, active: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nextCols = Math.max(1, Math.ceil(width / cellSize));
      if (nextCols !== cols) {
        const nextOffset = new Float32Array(nextCols);
        const nextVelocity = new Float32Array(nextCols);
        nextOffset.set(offset.subarray(0, Math.min(cols, nextCols)));
        nextVelocity.set(velocity.subarray(0, Math.min(cols, nextCols)));
        offset = nextOffset;
        velocity = nextVelocity;
        cols = nextCols;
      }
      if (reduce) draw(0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      if (cols === 0) return;
      const surfaceBase = height * (1 - fillHeight);
      const depthPx = Math.max(1, height * fillHeight);
      ctx.font = `${cellSize + 1}px "OpenMono", ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const rows = Math.ceil(height / cellSize);
      for (let col = 0; col < cols; col++) {
        const x = col * cellSize + cellSize / 2;
        /* Ambient waves + curl drift: layered sines whose phase swirls
           with depth, scaled by `curl`. */
        const ambient =
          Math.sin(col * 0.11 + t * 0.9) * 3.2 +
          Math.sin(col * 0.031 - t * 0.55) * 5.2 +
          Math.sin(col * 0.23 + t * 1.7) * 1.4;
        const surfaceY = surfaceBase + ambient + (offset[col] ?? 0);
        const startRow = Math.max(0, Math.floor(surfaceY / cellSize));

        for (let row = startRow; row < rows; row++) {
          const y = row * cellSize + cellSize / 2;
          const depth = (y - surfaceY) / depthPx; // 0 surface -> 1 bottom
          if (depth < -0.02) continue;
          const h1 = hash(col, row);
          /* Curl flow: glyph choice drifts with a swirling phase so the
             body appears to circulate instead of sitting still. */
          const swirl =
            Math.sin(col * 0.16 + row * 0.34 * (1 + curl) + t * (0.6 + curl * 1.6)) * 0.5 +
            Math.cos(row * 0.22 - col * 0.05 + t * 0.45) * 0.5;
          const disturbance = Math.min(1, Math.abs(offset[col] ?? 0) / 26);
          const density = Math.min(
            1,
            Math.max(0, depth * 0.92 + swirl * 0.16 * curl + disturbance * 0.25 + (h1 - 0.5) * 0.14),
          );
          const isSurface = row === startRow;
          const glyph = isSurface
            ? (SURFACE[Math.floor(h1 * SURFACE.length)] ?? "~")
            : (RAMP[Math.min(RAMP.length - 1, Math.floor(density * RAMP.length))] ?? ".");
          /* Fade in from the surface downward, stronger at the base. */
          const fade = Math.min(1, Math.max(0, depth * 3.2 + (isSurface ? 0.55 : 0)));
          const orange = (isSurface && h1 > 0.45) || (disturbance > 0.35 && h1 > 0.8);
          const grey = density > 0.72 ? "#ededed" : density > 0.42 ? "#a1a1a1" : "#666666";
          ctx.globalAlpha = (orange ? 0.85 : 0.22 + density * 0.46) * fade;
          ctx.fillStyle = orange ? "#ff6b00" : grey;
          if (h1 < flipRatio) {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(-1, 1);
            ctx.fillText(glyph, 0, 0);
            ctx.restore();
          } else {
            ctx.fillText(glyph, x, y);
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const step = (dt: number) => {
      /* Spring heightfield: neighbours pull each other, rest position 0. */
      const k = 42; // stiffness
      const spread = 90; // wave propagation
      const damp = Math.exp(-2.1 * dt);
      const next = new Float32Array(cols);
      for (let i = 0; i < cols; i++) {
        const left = offset[Math.max(0, i - 1)] ?? 0;
        const right = offset[Math.min(cols - 1, i + 1)] ?? 0;
        const cur = offset[i] ?? 0;
        const accel = -k * cur + spread * (left + right - 2 * cur);
        velocity[i] = ((velocity[i] ?? 0) + accel * dt) * damp;
        next[i] = cur + (velocity[i] ?? 0) * dt;
      }
      offset = next;

      /* Cursor / touch pushes the surface: impulse grows with pointer
         speed and `cursorForce`, radius ~9 cells. */
      if (pointer.active && pointer.px > -9000) {
        const rect = canvas.getBoundingClientRect();
        const lx = pointer.x - rect.left;
        const ly = pointer.y - rect.top;
        const dx = pointer.x - pointer.px;
        const dy = pointer.y - pointer.py;
        const speed = Math.hypot(dx, dy);
        const surfaceBase = height * (1 - fillHeight);
        if (speed > 0.5 && ly > surfaceBase - height * 0.22 && ly < height + 40 && lx > -40 && lx < width + 40) {
          const centre = Math.round(lx / cellSize);
          const radius = 9;
          const push = Math.min(2.6, speed / 26) * (cursorForce / 110) * 130;
          const dir = dy >= 0 ? 1 : -0.7;
          for (let i = Math.max(0, centre - radius); i <= Math.min(cols - 1, centre + radius); i++) {
            const fall = Math.cos(((i - centre) / radius) * (Math.PI / 2));
            velocity[i] = (velocity[i] ?? 0) + push * fall * fall * dir * dt * 8;
          }
        }
      }
      pointer.px = pointer.x;
      pointer.py = pointer.y;
    };

    const frame = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      /* ~30fps cap: plenty for liquid glyphs, kind to mobile GPUs. */
      if (now - last < 33) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.033);
      last = now;
      step(dt);
      draw(now / 1000);
    };

    const start = () => {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (pointer.px < -9000) {
        pointer.px = e.clientX;
        pointer.py = e.clientY;
      }
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      pointer.x = t.clientX;
      pointer.y = t.clientY;
      pointer.active = true;
      if (pointer.px < -9000) {
        pointer.px = t.clientX;
        pointer.py = t.clientY;
      }
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.px = -9999;
      pointer.py = -9999;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) start();
        else stop();
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    if (reduce) {
      draw(0);
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      start();
    }

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [cellSize, fillHeight, cursorForce, curl, flipRatio]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
