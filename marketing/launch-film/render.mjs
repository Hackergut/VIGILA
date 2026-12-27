#!/usr/bin/env node
/* Frame-exact capture: seek(f/60) -> screenshot -> ffmpeg 60fps.
   Usage: node render.mjs [frames]   (default 900 = 15s) */
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import os from 'node:os'; import path from 'node:path'; import url from 'node:url';

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const FRAMES = parseInt(process.argv[2] || '900', 10);
const candidates = [1260, 1259].map(v =>
  path.join(os.homedir(), `.cache/ms-playwright/chromium-${v}/chrome-linux64/chrome`));
const exe = process.env.CHROME || candidates.find(existsSync);
if (!exe) { console.error('Chromium not found; set CHROME=/path/to/chrome'); process.exit(1); }

const out = path.join(HERE, 'vigila-launch-film-15s.mp4');
const wav = path.join(HERE, '..', 'vigila-saas-animation', 'vigila-v2-sound.wav');
const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', '60', '-i', '-',
  ...(existsSync(wav) ? ['-i', wav] : []),
  '-filter_complex', existsSync(wav)
    ? '[1:a]atrim=0:15,afade=t=out:st=14.4:d=0.6,loudnorm=I=-14:TP=-1:LRA=9[a]' : 'anullsrc=r=48000:cl=stereo[a]',
  '-map', '0:v', '-map', '[a]', '-t', String(FRAMES / 60),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', '60', '-profile:v', 'high',
  '-crf', '18', '-preset', 'veryfast', '-threads', '1',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', out],
  { stdio: ['pipe', 'inherit', 'inherit'] });

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
page.on('pageerror', e => console.error('PAGE ERROR', e.message));
await page.goto('file://' + path.join(HERE, 'index.html') + '?t=0');
await page.waitForTimeout(600);
const t0 = Date.now();
for (let f = 0; f < FRAMES; f++) {
  await page.evaluate(t => window.seek(t), f / 60);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 120 === 0) console.log(`frame ${f}/${FRAMES} ${((Date.now()-t0)/1000).toFixed(0)}s`);
}
ff.stdin.end();
await browser.close();
await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
console.log(out);
