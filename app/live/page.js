"use client";
/* VIGILA LIVE — interactive scan experience.
 * Real scan: POST /api/scan {domain} -> teaser45 (45 passive checks,
 * real score/counts, 2 example findings, rest locked server-side).
 * Motion: GSAP (vendored) + custom WebGL fragment backdrop (mouse +
 * scan-intensity reactive, 2D fallback). Sound: WebAudio synth engine
 * (master compressor + generated-impulse reverb + feedback delay),
 * starts only on user gesture, toggle in header. */
import { useEffect, useRef, useState, useCallback } from "react";
import "./live.css";

const CATEGORIES = [
  "Encryption", "Headers", "Exposure", "Cookies & sessions",
  "Trackers & consent", "Forms", "DNS & email", "Legal pages",
  "Delivery", "GDPR specialist",
];
const CHECK_LABELS = [
  "HTTPS enforced", "HTTP→HTTPS redirect", "Canonical host", "HSTS",
  "Content-Security-Policy", "Clickjacking guard", "MIME sniffing guard",
  "Referrer-Policy", "Permissions-Policy", "Cross-origin isolation",
  "CORS policy", "Cache-Control", "Compression / protocol", "HTTP methods",
  "Cookie flags", "Cookie lifetime", "Version disclosure", "Outdated JS libs",
  "Third-party footprint", "Iframe sandbox", "Script integrity (SRI)",
  "Directory listing", "Source maps", "Admin paths", "Backup files",
  "Security.txt", "Robots exposure", "Mixed content", "TLS posture",
  "Certificate chain", "SPF record", "DKIM record", "DMARC policy",
  "MX posture", "DNSSEC", "CAA record", "Privacy policy", "Cookie policy",
  "Terms page", "Consent banner", "Tracker inventory", "Form transport",
  "Autocomplete hygiene", "GDPR Art. 32 mapping", "Fine exposure model",
];
const SEV = {
  critical: { label: "Critical", color: "#ff2d2d" },
  high: { label: "High", color: "#ff6b00" },
  medium: { label: "Medium", color: "#ffb020" },
  low: { label: "Low", color: "#ffd60a" },
  ok: { label: "Passing", color: "#2ee66b" },
};

/* ---------------- Sound engine (WebAudio, synthesized) ---------------- */
class SoundEngine {
  constructor() { this.ctx = null; this.enabled = true; this.ambient = null; }
  ensure() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    const ctx = new AC(); this.ctx = ctx;
    this.master = ctx.createGain(); this.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 24; comp.ratio.value = 8;
    comp.attack.value = 0.003; comp.release.value = 0.24;
    this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 64;
    this.master.connect(comp); comp.connect(this.analyser); this.analyser.connect(ctx.destination);
    // generated impulse reverb
    const rate = ctx.sampleRate, len = rate * 1.8;
    const impulse = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    this.verb = ctx.createConvolver(); this.verb.buffer = impulse;
    this.verbGain = ctx.createGain(); this.verbGain.gain.value = 0.35;
    this.verb.connect(this.verbGain); this.verbGain.connect(this.master);
    // feedback delay for blips
    this.delay = ctx.createDelay(1); this.delay.delayTime.value = 0.16;
    const fb = ctx.createGain(); fb.gain.value = 0.32;
    const dFil = ctx.createBiquadFilter(); dFil.type = "lowpass"; dFil.frequency.value = 2400;
    this.delay.connect(dFil); dFil.connect(fb); fb.connect(this.delay);
    const dOut = ctx.createGain(); dOut.gain.value = 0.18;
    this.delay.connect(dOut); dOut.connect(this.master);
    // noise buffer
    const nLen = rate * 2, nBuf = ctx.createBuffer(1, nLen, rate);
    const nd = nBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;
    this.noiseBuf = nBuf;
    return true;
  }
  out(node, verb = 0.4, delay = 0) {
    node.connect(this.master);
    if (verb > 0) { const g = this.ctx.createGain(); g.gain.value = verb; node.connect(g); g.connect(this.verb); }
    if (delay > 0) { const g = this.ctx.createGain(); g.gain.value = delay; node.connect(g); g.connect(this.delay); }
  }
  tone({ f = 440, f2 = null, type = "sine", t = 0, dur = 0.15, gain = 0.2, verb = 0.4, delay = 0 }) {
    if (!this.enabled || !this.ensure()) return;
    const ctx = this.ctx, start = ctx.currentTime + t;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, start);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), start + dur);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); this.out(g, verb, delay); o.start(start); o.stop(start + dur + 0.05);
  }
  noise({ t = 0, dur = 0.2, gain = 0.15, f = 1200, f2 = null, q = 1, type = "bandpass", verb = 0.3 }) {
    if (!this.enabled || !this.ensure()) return;
    const ctx = this.ctx, start = ctx.currentTime + t;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const fil = ctx.createBiquadFilter(); fil.type = type; fil.Q.value = q;
    fil.frequency.setValueAtTime(f, start);
    if (f2) fil.frequency.exponentialRampToValueAtTime(f2, start + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + Math.min(0.03, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(fil); fil.connect(g); this.out(g, verb);
    src.start(start); src.stop(start + dur + 0.05);
  }
  hover() { this.tone({ f: 1900, type: "sine", dur: 0.05, gain: 0.035, verb: 0.2 }); }
  key() { this.noise({ dur: 0.035, gain: 0.05, f: 2600, q: 2, verb: 0.1 }); }
  click() {
    this.tone({ f: 240, f2: 68, type: "sine", dur: 0.16, gain: 0.5, verb: 0.25 });
    this.noise({ dur: 0.05, gain: 0.12, f: 3200, q: 1.2, verb: 0.15 });
  }
  scanStart() {
    this.tone({ f: 55, f2: 110, type: "sine", dur: 1.1, gain: 0.55, verb: 0.5 });
    this.noise({ dur: 1.0, gain: 0.14, f: 300, f2: 5200, q: 2.2, verb: 0.6 });
    this.tone({ f: 660, f2: 1320, type: "triangle", t: 0.08, dur: 0.7, gain: 0.08, verb: 0.7, delay: 0.4 });
  }
  checkBlip(i) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
    const f = scale[i % scale.length] * (i >= 32 ? 1.5 : i >= 16 ? 1.25 : 1);
    this.tone({ f, type: "triangle", dur: 0.11, gain: 0.07, verb: 0.5, delay: 0.5 });
  }
  category() { this.noise({ dur: 0.32, gain: 0.07, f: 900, f2: 3400, q: 3, verb: 0.6 }); }
  alert(sev) {
    if (sev === "critical" || sev === "high") {
      this.tone({ f: 392, type: "sawtooth", dur: 0.28, gain: 0.06, verb: 0.6 });
      this.tone({ f: 415.3, type: "sawtooth", dur: 0.28, gain: 0.06, verb: 0.6 });
    } else this.tone({ f: 740, type: "triangle", dur: 0.16, gain: 0.08, verb: 0.5, delay: 0.3 });
  }
  tick() { this.tone({ f: 1500, dur: 0.03, gain: 0.045, verb: 0.15 }); }
  slam(grade) {
    this.tone({ f: 90, f2: 38, type: "sine", dur: 0.7, gain: 0.85, verb: 0.7 });
    this.noise({ dur: 0.25, gain: 0.2, f: 500, f2: 120, q: 0.8, type: "lowpass", verb: 0.6 });
    const root = grade === "A" || grade === "B" ? 523.25 : 392;
    [1, 1.25, 1.5, 2].forEach((m, i) =>
      this.tone({ f: root * m, type: "triangle", t: 0.05 + i * 0.07, dur: 0.9, gain: 0.1, verb: 0.9, delay: 0.3 }));
  }
  startAmbient() {
    if (!this.enabled || !this.ensure() || this.ambient) return;
    const ctx = this.ctx;
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 2.5);
    const fil = ctx.createBiquadFilter(); fil.type = "lowpass"; fil.frequency.value = 420;
    const o1 = ctx.createOscillator(); o1.type = "sine"; o1.frequency.value = 55;
    const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = 82.4;
    const o3 = ctx.createOscillator(); o3.type = "triangle"; o3.frequency.value = 110;
    const g3 = ctx.createGain(); g3.gain.value = 0.35;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoG = ctx.createGain(); lfoG.gain.value = 180;
    lfo.connect(lfoG); lfoG.connect(fil.frequency);
    o1.connect(fil); o2.connect(fil); o3.connect(g3); g3.connect(fil);
    fil.connect(g); this.out(g, 0.8);
    [o1, o2, o3, lfo].forEach((o) => o.start());
    this.ambient = { g, oscs: [o1, o2, o3, lfo] };
  }
  stopAmbient() {
    if (!this.ambient) return;
    const { g, oscs } = this.ambient; this.ambient = null;
    g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.6);
    setTimeout(() => oscs.forEach((o) => { try { o.stop(); } catch {} }), 800);
  }
  setEnabled(on) {
    this.enabled = on;
    if (!on) this.stopAmbient();
    if (this.master) this.master.gain.value = on ? 0.9 : 0;
  }
}

/* ---------------- WebGL backdrop ---------------- */
function useShader(canvasRef, stateRef) {
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!gl) { canvas.style.background = "radial-gradient(60% 50% at 50% 35%, #1a0d02 0%, #000 70%)"; return; }
    const vs = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
    const fs = `
      precision highp float;
      uniform vec2 uRes; uniform vec2 uMouse; uniform float uTime; uniform float uScan; uniform float uScore;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
      void main(){
        vec2 uv = (gl_FragCoord.xy*2. - uRes) / min(uRes.x,uRes.y);
        vec2 m = (uMouse*2.-1.) * vec2(uRes.x/min(uRes.x,uRes.y), uRes.y/min(uRes.x,uRes.y));
        float t = uTime*0.05;
        vec2 warp = vec2(fbm(uv*1.6+t), fbm(uv*1.6-t+4.7));
        float n = fbm(uv*2.2 + warp*1.8 + vec2(0., -t*1.4));
        float dMouse = length(uv-m);
        float glow = exp(-dMouse*2.4) * (0.35 + uScan*0.9);
        // radar sweep while scanning
        float ang = atan(uv.y, uv.x);
        float sweep = pow(max(0., cos(ang - uTime*1.9)), 24.) * uScan * exp(-length(uv)*0.9);
        // grid
        vec2 g = abs(fract(uv*7.)-0.5);
        float grid = smoothstep(0.48,0.5,max(g.x,g.y)) * 0.05;
        vec3 base = vec3(0.004,0.004,0.006);
        vec3 orange = vec3(1.0,0.42,0.0);
        vec3 col = base + orange * pow(n, 4.5) * (0.28 + uScan*0.85);
        col += orange * glow * 0.5;
        col += orange * sweep * 0.8;
        col += vec3(1.) * grid;
        col += vec3(0.18,0.9,0.42) * uScore * pow(n,4.) * 0.35;
        float vig = smoothstep(1.9, 0.4, length(uv));
        col *= 0.35 + 0.65*vig;
        gl_FragColor = vec4(col, 1.);
      }`;
    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ["uRes", "uMouse", "uTime", "uScan", "uScore"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
    let mouse = [0.5, 0.62], target = [0.5, 0.62], raf = 0;
    const onMove = (e) => { target = [e.clientX / innerWidth, 1 - e.clientY / innerHeight]; };
    window.addEventListener("pointermove", onMove, { passive: true });
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = innerWidth * dpr * 0.75; canvas.height = innerHeight * dpr * 0.75;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize(); window.addEventListener("resize", resize);
    const start = performance.now();
    const frame = (now) => {
      mouse[0] += (target[0] - mouse[0]) * 0.06;
      mouse[1] += (target[1] - mouse[1]) * 0.06;
      const st = stateRef.current;
      st.scan += ((st.scanning ? 1 : 0) - st.scan) * 0.045;
      st.scoreGlow += ((st.done ? 1 : 0) - st.scoreGlow) * 0.03;
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
      gl.uniform1f(U.uTime, reduced ? 12 : (now - start) / 1000);
      gl.uniform1f(U.uScan, st.scan);
      gl.uniform1f(U.uScore, st.scoreGlow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); window.removeEventListener("resize", resize); };
  }, [canvasRef, stateRef]);
}

/* ---------------- Page ---------------- */
export default function LivePage() {
  const [domain, setDomain] = useState("");
  const [phase, setPhase] = useState("idle"); // idle | scanning | done | error
  const [checked, setChecked] = useState(0);
  const [lines, setLines] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [soundOn, setSoundOn] = useState(true);
  const [filter, setFilter] = useState("all");
  const [displayScore, setDisplayScore] = useState(0);
  const soundRef = useRef(null);
  const canvasRef = useRef(null);
  const vizRef = useRef(null);
  const termRef = useRef(null);
  const stateRef = useRef({ scanning: false, done: false, scan: 0, scoreGlow: 0 });
  const timersRef = useRef([]);
  useShader(canvasRef, stateRef);

  const sound = () => {
    if (!soundRef.current) soundRef.current = new SoundEngine();
    return soundRef.current;
  };

  /* GSAP entrance + audio visualizer */
  useEffect(() => {
    const s = document.createElement("script");
    s.src = "/vendor/gsap.min.js";
    s.onload = () => {
      const g = window.gsap; if (!g) return;
      g.fromTo(".lv-logo", { scale: 0.6, rotate: -6 }, { scale: 1, rotate: 0, duration: 1.1, ease: "elastic.out(1,0.55)" });
    };
    document.head.appendChild(s);
    let raf;
    const drawViz = () => {
      raf = requestAnimationFrame(drawViz);
      const c = vizRef.current; if (!c) return;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      const eng = soundRef.current;
      let data = null;
      if (eng && eng.analyser && eng.enabled) {
        data = new Uint8Array(eng.analyser.frequencyBinCount);
        eng.analyser.getByteFrequencyData(data);
      }
      const bars = 18, bw = c.width / bars;
      for (let i = 0; i < bars; i++) {
        const v = data ? data[Math.floor(i * 1.4)] / 255 : 0.06 + 0.03 * Math.sin(Date.now() / 600 + i);
        const h = Math.max(2, v * c.height);
        ctx.fillStyle = i % 5 === 0 ? "#ff6b00" : "rgba(255,255,255,.75)";
        ctx.fillRect(i * bw + 1, c.height - h, bw - 2, h);
      }
    };
    drawViz();
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
  }, [lines]);

  const pushLine = useCallback((text, kind = "") => {
    setLines((prev) => [...prev.slice(-60), { text, kind, id: Math.random() }]);
  }, []);

  const runScan = useCallback(async (raw) => {
    const target = (raw || domain).trim().toLowerCase()
      .replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!target || !target.includes(".")) {
      setError("Enter a real public domain — for example yourcompany.com");
      sound().alert("high"); return;
    }
    const eng = sound(); eng.setEnabled(soundOn); eng.ensure();
    eng.click(); eng.scanStart(); eng.startAmbient();
    setError(""); setResult(null); setDisplayScore(0); setFilter("all");
    setPhase("scanning"); setChecked(0); setLines([]);
    setTimeout(() => document.querySelector(".lv-stage")?.scrollIntoView({ behavior: "smooth", block: "start" }), 350);
    stateRef.current.scanning = true; stateRef.current.done = false;
    timersRef.current.forEach(clearTimeout); timersRef.current = [];

    pushLine(`$ vigila scan ${target} --passive --checks 45`, "cmd");
    pushLine(`resolving ${target} · validating public host…`, "dim");

    let fetchDone = false, payload = null, fetchErr = null;
    const fetchPromise = fetch("/api/scan", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain: target }),
    }).then(async (r) => { payload = await r.json(); })
      .catch((e) => { fetchErr = e; })
      .finally(() => { fetchDone = true; });

    // Stream the 45 checks; hold the last ones until the real
    // response lands, then fast-forward into the reveal.
    const total = 45;
    let i = 0;
    await new Promise((resolve) => {
      const step = () => {
        if (i >= total) return resolve();
        if (i >= total - 3 && !fetchDone) { timersRef.current.push(setTimeout(step, 220)); return; }
        const label = CHECK_LABELS[i];
        const cat = CATEGORIES[Math.min(CATEGORIES.length - 1, Math.floor(i / 5))];
        if (i % 5 === 0) { pushLine(`▸ ${cat}`, "cat"); eng.category(); }
        pushLine(`  [${String(i + 1).padStart(2, "0")}/45] ${label} …`, "");
        eng.checkBlip(i);
        i += 1; setChecked(i);
        const delay = fetchDone ? 26 : 300 + Math.random() * 190;
        timersRef.current.push(setTimeout(step, delay));
      };
      timersRef.current.push(setTimeout(step, 420));
    });
    await fetchPromise;
    stateRef.current.scanning = false;

    if (fetchErr || !payload || payload.ok === false) {
      const msg = (payload && payload.error) || "Scan failed. Check the domain and try again.";
      pushLine(`✕ ${msg}`, "err"); eng.alert("critical");
      setError(msg); setPhase("error"); return;
    }

    pushLine(`✓ 45/45 checks complete · ${payload.meta.responseMs}ms · HTTP ${payload.meta.statusCode}`, "ok");
    pushLine(`score ${payload.score}/100 · grade ${payload.grade} · ${payload.problems} problems · ${payload.lockedProblems} locked`, "cmd");
    setResult(payload); setPhase("done"); stateRef.current.done = true;

    // Score count-up with ticks, then grade slam.
    const g = window.gsap;
    const obj = { v: 0 };
    const finish = () => { eng.slam(payload.grade); };
    if (g) {
      g.to(obj, {
        v: payload.score, duration: 1.5, ease: "power2.out",
        onUpdate: () => { setDisplayScore(Math.round(obj.v)); if (Math.round(obj.v) % 4 === 0) eng.tick(); },
        onComplete: finish,
      });
      g.fromTo(".lv-card", { y: 26, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.07, ease: "back.out(1.6)", delay: 0.25 });
      g.fromTo(".lv-grade", { scale: 2.6, opacity: 0, rotate: -14 },
        { scale: 1, opacity: 1, rotate: -6, duration: 0.45, ease: "power4.in", delay: 1.45 });
    } else { setDisplayScore(payload.score); finish(); }
    payload.findings.slice(0, 4).forEach((f, idx) =>
      timersRef.current.push(setTimeout(() => eng.alert(f.severity), 700 + idx * 260)));
  }, [domain, pushLine, soundOn]);

  const toggleSound = () => {
    const next = !soundOn; setSoundOn(next);
    const eng = sound(); eng.ensure(); eng.setEnabled(next);
    if (next) { eng.click(); eng.startAmbient(); }
  };

  const findings = result
    ? result.findings.filter((f) => filter === "all" || f.severity === filter || f.category === filter)
    : [];
  const pct = Math.round((checked / 45) * 100);
  const ring = 2 * Math.PI * 84;

  return (
    <main className="lv">
      <canvas ref={canvasRef} className="lv-bg" aria-hidden="true" />
      <div className="lv-grain" aria-hidden="true" />

      <header className="lv-head lv-reveal">
        <a className="lv-brand" href="/" onMouseEnter={() => sound().hover()}>
          <img className="lv-logo" src="/vigila-logo.png" alt="VIGILA" width="44" height="38" />
          <span>VIGILA<em>LIVE</em></span>
        </a>
        <div className="lv-head-right">
          <canvas ref={vizRef} className="lv-viz" width="108" height="26" aria-hidden="true" />
          <button className={`lv-sound ${soundOn ? "on" : ""}`} onClick={toggleSound}
            aria-pressed={soundOn} title="Sound design on/off">
            {soundOn ? "SOUND ON" : "SOUND OFF"}
          </button>
          <a className="lv-navlink" href="/free-scan">Free scan</a>
          <a className="lv-navlink" href="/pricing">Pricing</a>
        </div>
      </header>

      <section className="lv-hero">
        <p className="lv-kicker lv-reveal">INTERACTIVE · REAL SCAN · 45 PASSIVE CHECKS</p>
        <h1 className="lv-title lv-reveal">See every flaw.<br /><span>Hear it happen.</span></h1>
        <p className="lv-sub lv-reveal">
          Type any public domain. VIGILA runs the real 45-check passive scan —
          headers, encryption, exposure, trackers, GDPR — live, with sound.
        </p>

        <form className="lv-form lv-reveal" onSubmit={(e) => { e.preventDefault(); runScan(); }}>
          <span className="lv-prompt">vigila://</span>
          <input
            value={domain}
            onChange={(e) => { setDomain(e.target.value); sound().key(); }}
            placeholder="yourcompany.com"
            inputMode="url" autoCapitalize="off" autoCorrect="off" spellCheck="false"
            aria-label="Domain to scan" disabled={phase === "scanning"}
          />
          <button type="submit" className="lv-cta" disabled={phase === "scanning"}
            onMouseEnter={() => sound().hover()}>
            {phase === "scanning" ? `SCANNING ${pct}%` : "RUN LIVE SCAN"}
          </button>
        </form>
        <div className="lv-chips lv-reveal">
          {["example.com", "vigila-tols-verc.vercel.app", "wikipedia.org"].map((d) => (
            <button key={d} onClick={() => { setDomain(d); runScan(d); }}
              onMouseEnter={() => sound().hover()} disabled={phase === "scanning"}>
              try {d}
            </button>
          ))}
        </div>
        {error && <p className="lv-error" role="alert">{error}</p>}
      </section>

      {(phase === "scanning" || phase === "done" || phase === "error") && (
        <section className="lv-stage">
          <div className="lv-panel lv-terminal-panel">
            <div className="lv-panel-head">
              <span className="lv-dot r" /><span className="lv-dot y" /><span className="lv-dot g" />
              <span className="lv-panel-title">vigila — live terminal</span>
              <span className="lv-panel-badge">{checked}/45</span>
            </div>
            <div className="lv-progress"><div style={{ width: `${pct}%` }} /></div>
            <div className="lv-terminal" ref={termRef} aria-live="polite">
              {lines.map((l) => <div key={l.id} className={`lv-line ${l.kind}`}>{l.text}</div>)}
              {phase === "scanning" && <div className="lv-line dim">▊ probing…</div>}
            </div>
            <div className="lv-tiles" aria-hidden="true">
              {CHECK_LABELS.map((label, i) => (
                <span key={label} title={label}
                  className={`lv-tile ${i < checked ? "done" : ""} ${i === checked && phase === "scanning" ? "active" : ""}`} />
              ))}
            </div>
          </div>

          <div className="lv-panel lv-score-panel">
            {phase !== "done" || !result ? (
              <div className="lv-waiting">
                <div className="lv-radar" aria-hidden="true"><span /></div>
                <p>{phase === "error" ? "Scan stopped." : "Probing the attack surface…"}</p>
                <small>Passive only. Nothing is exploited, nothing is stored from this page.</small>
              </div>
            ) : (
              <>
                <div className="lv-score-wrap">
                  <svg className="lv-ring" viewBox="0 0 200 200" aria-hidden="true">
                    <circle cx="100" cy="100" r="84" className="lv-ring-bg" />
                    <circle cx="100" cy="100" r="84" className="lv-ring-fg"
                      strokeDasharray={ring}
                      strokeDashoffset={ring - (ring * displayScore) / 100} />
                  </svg>
                  <div className="lv-score-num">{displayScore}<small>/100</small></div>
                  <div className="lv-grade">{result.grade}</div>
                </div>
                <p className="lv-score-domain">{result.domain} · {result.meta.https ? "HTTPS" : "HTTP"} · {result.meta.responseMs}ms</p>
                <div className="lv-sev-row">
                  {Object.keys(SEV).map((k) => (
                    <button key={k} className={`lv-sev ${filter === k ? "sel" : ""}`}
                      style={{ "--c": SEV[k].color }}
                      onClick={() => { setFilter(filter === k ? "all" : k); sound().click(); }}>
                      <b>{result.counts[k]}</b><span>{SEV[k].label}</span>
                    </button>
                  ))}
                </div>
                <div className="lv-cats">
                  {result.categoryCounts.map((c) => (
                    <button key={c.category} className={`lv-cat ${filter === c.category ? "sel" : ""}`}
                      onClick={() => { setFilter(filter === c.category ? "all" : c.category); sound().click(); }}>
                      <span>{c.category}</span>
                      <span className="lv-cat-bar"><i style={{ width: `${(c.problems / Math.max(1, c.total)) * 100}%` }} /></span>
                      <b>{c.problems}/{c.total}</b>
                    </button>
                  ))}
                </div>
                <p className="lv-meta">
                  {result.meta.cookies} cookies · {result.meta.trackers} trackers · {result.meta.thirdParties} third parties
                </p>
              </>
            )}
          </div>
        </section>
      )}

      {phase === "done" && result && (
        <section className="lv-findings">
          <div className="lv-findings-head">
            <h2>{result.problems} problems found</h2>
            <span>{result.lockedProblems} locked · full evidence + fixes with a specialist</span>
            {filter !== "all" && (
              <button className="lv-clear" onClick={() => setFilter("all")}>clear filter ✕</button>
            )}
          </div>
          <div className="lv-grid">
            {findings.map((f) => (
              <article key={f.id} className={`lv-card ${f.locked ? "locked" : ""}`}
                style={{ "--c": SEV[f.severity].color }}
                onMouseEnter={() => sound().hover()}
                onClick={() => { if (f.locked) { sound().alert(f.severity); window.location.href = "/contact"; } }}>
                <header>
                  <span className="lv-card-sev">{SEV[f.severity].label}</span>
                  <span className="lv-card-cat">{f.category}</span>
                </header>
                <h3>{f.locked ? "Locked finding" : f.title}</h3>
                <p>{f.locked
                  ? "Evidence, GDPR mapping and the senior fix are in the full report."
                  : "Real example from your scan — one of the least severe. The rest are locked."}</p>
                <footer>{f.locked ? "Unlock with Audit & Fix →" : "Example finding"}</footer>
              </article>
            ))}
            {findings.length === 0 && <p className="lv-none">No findings in this filter. Clean slice.</p>}
          </div>
          <div className="lv-final">
            <img src="/vigila-logo.png" alt="" width="54" height="46" aria-hidden="true" />
            <h2>Attacker sees it. Regulator sees it.<br />We fix it.</h2>
            <div className="lv-final-cta">
              <a href="/contact" className="lv-cta" onMouseEnter={() => sound().hover()}>Book Audit &amp; Fix</a>
              <button className="lv-ghost" onClick={() => { sound().click(); runScan(result.domain); }}>Rescan</button>
              <button className="lv-ghost" onClick={() => {
                sound().click();
                navigator.clipboard?.writeText(
                  `VIGILA live scan — ${result.domain}: ${result.score}/100 (grade ${result.grade}), ${result.problems} problems in 45 passive checks. https://vigila-tols-verc.vercel.app/live`);
              }}>Copy result</button>
            </div>
          </div>
        </section>
      )}

      <footer className="lv-foot">
        <span>VIGILA — passive scan, real score. Not a GDPR certification.</span>
        <a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/docs">Docs</a>
      </footer>
    </main>
  );
}
