"use client";
import { useEffect, useRef } from "react";

/* Logo tile hover: pill tile with animated canvas glyphs (VIGILA orange/grey).
   Canvas runs only while its tile is hovered/focused; reduced-motion = static pill. */
function TileCanvas({ active }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!active) return;
    const cv = ref.current; if (!cv) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.scale(dpr, dpr);
    const glyphs = "01<>[]{}#/*+=V";
    const cols = Math.max(6, Math.floor(w / 14));
    const drops = Array.from({ length: cols }, () => Math.random() * h);
    let raf, last = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 50) return; last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.font = "10px monospace"; ctx.textAlign = "center";
      drops.forEach((y, i) => {
        const x = 8 + i * 14;
        ctx.fillStyle = i % 4 === 0 ? "rgba(255,107,0,.85)" : "rgba(161,161,161,.5)";
        ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], x, y);
        drops[i] = y > h + 10 ? -6 : y + 7;
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return <canvas ref={ref} className="logo-tile-canvas" aria-hidden="true" />;
}

import { useState } from "react";
function LogoTile({ logo, href, hidden }) {
  const [active, setActive] = useState(false);
  return (
    <a className={"logo-marquee-item" + (active ? " is-active" : "")} href={href}
      aria-label={hidden ? undefined : `${logo.alt} — scan your site`}
      aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : 0}
      onMouseEnter={() => setActive(true)} onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)} onBlur={() => setActive(false)}>
      <TileCanvas active={active} />
      {logo.kind === "img" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="logo-marquee-img" src={logo.src} alt="" aria-hidden="true" loading="lazy" />
      ) : logo.kind === "icon" ? (
        <svg className="logo-marquee-icon" viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d={logo.path} /></svg>
      ) : (
        <span className="logo-marquee-text" aria-hidden="true">{logo.node}</span>
      )}
      <span className="logo-marquee-name">{logo.alt}</span>
    </a>
  );
}

export default function LogoMarquee({ logos = [], speed = 30, href = "#scanner", label = "Stacks and technologies checked, not clients" }) {
  return (
    <div className="logo-marquee" role="region" aria-label={label} style={{ "--logo-marquee-duration": `${speed}s` }}>
      <div className="logo-marquee-track">
        <div className="logo-marquee-group">{logos.map((logo, i) => <LogoTile key={logo.alt + i} logo={logo} href={href} />)}</div>
        <div className="logo-marquee-group" aria-hidden="true">{logos.map((logo, i) => <LogoTile key={logo.alt + i} logo={logo} href={href} hidden />)}</div>
      </div>
    </div>
  );
}
