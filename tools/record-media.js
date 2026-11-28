// Records the demo animations in docs/media. Needs ffmpeg in the PATH.
// Usage: npm run media
'use strict';

const { chromium } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'media');
const LIBRARY = fs.readFileSync(path.join(ROOT, 'src', 'christmas-lights.js'), 'utf8');
const FPS = 15;

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; }
  body { width: 100vw; height: 100vh; overflow: hidden; color: #e8ecf5;
         font-family: system-ui, sans-serif; background: linear-gradient(#16203a, #090e19); }
  .label { position: absolute; left: 0; right: 0; bottom: 10px; text-align: center;
           font: 13px ui-monospace, monospace; color: #9fb0d0; }
  .tile { position: relative; background: #0e1526; border-radius: 12px; overflow: hidden; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 12px; height: 100%; }
`;

const tile = (classes, label, attrs = '') =>
  `<div class="tile christmas-lights ${classes}" ${attrs}><span class="label">${label}</span></div>`;

const SCENES = [
  {
    name: 'hero', width: 960, height: 420, seconds: 4,
    html: `
      <div class="christmas-lights cl-garland cl-twinkle cl-wind cl-baubles-red-gold"
           data-thickness="46" data-droop="26" data-swags="3" data-bauble-spacing="52"
           data-length="118" data-margin="24" data-wind-strength="2.2"
           style="position:absolute; left:0; right:0; top:0; height:250px"></div>
      <div style="position:absolute; left:0; right:0; bottom:56px; text-align:center">
        <div style="font:700 62px Georgia, serif; letter-spacing:1px; text-shadow:0 0 24px #ffb34788">Christmas Lights</div>
        <div style="margin-top:12px; font-size:18px; color:#aebbd6">Icicle lights and garlands for any HTML element &middot; zero dependencies</div>
      </div>`,
  },
  {
    name: 'login-frame', width: 720, height: 640, seconds: 4,
    html: `
      <div class="christmas-lights cl-garland cl-frame cl-cascade cl-baubles-gold-silver"
           data-length="62" data-thickness="38"
           style="position:absolute; left:140px; top:50px; width:440px; height:540px;
                  border-radius:28px; background:#121a2c; padding:150px 52px 0">
        <h2 style="text-align:center; margin-bottom:28px; font-size:28px">Welcome back</h2>
        ${['Username', 'Password'].map((t) => `<div style="padding:16px; margin-bottom:16px; border-radius:12px; border:1px solid #ffffff2b; background:#ffffff12; color:#8e9cba">${t}</div>`).join('')}
        <div style="padding:16px; margin-top:26px; border-radius:12px; background:#41587a; text-align:center; font-weight:700">Sign in</div>
      </div>`,
  },
  {
    name: 'drop-in', width: 960, height: 260, seconds: 3.6, warmup: 0,
    html: `
      <div class="christmas-lights cl-drop-in cl-steady" data-length="170" data-spacing="26"
           style="position:absolute; inset:10px 0 0 0"></div>
      <span class="label">cl-drop-in</span>`,
  },
  {
    // steady lights, so the only movement is the wind
    name: 'wind', width: 960, height: 330, seconds: 4,
    html: `<div class="grid">${[
      ['', 'without wind', ''],
      ['cl-wind', 'cl-wind', ''],
      ['cl-wind', 'data-wind-strength="3"', 'data-wind-strength="3"'],
    ].map(([classes, label, attrs]) => tile(`cl-steady cl-warm ${classes}`, label,
      `data-length="220" data-spacing="30" data-margin="28" ${attrs}`)).join('')}</div>`,
  },
  {
    name: 'animations', width: 960, height: 440, seconds: 4,
    html: `<div class="grid">${['twinkle', 'cascade', 'sequence', 'wave', 'breathe', 'steady']
      .map((n) => tile(`cl-${n}`, `cl-${n}`, 'data-length="120"')).join('')}</div>`,
  },
  {
    name: 'palettes', width: 960, height: 440, seconds: 3,
    html: `<div class="grid">${['multicolor', 'warm', 'cool', 'red-green', 'blue-white', 'red-green-gold']
      .map((n) => tile(`cl-${n}`, `cl-${n}`, 'data-length="120"')).join('')}</div>`,
  },
  {
    // the same card on white, with and without data-style="light"
    name: 'light-style', width: 960, height: 500, seconds: 3,
    html: `<div style="position:absolute; inset:0; background:#f4f6fa"></div>${[
      [30, '', 'default (made for dark backgrounds)'],
      [270, 'data-style="light"', 'data-style="light"'],
    ].map(([top, attrs, label]) => `
      <div class="christmas-lights cl-garland cl-frame cl-cascade cl-snowy cl-green-wire"
           ${attrs} data-length="75" data-thickness="30"
           style="position:absolute; left:40px; top:${top}px; width:880px; height:200px;
                  border-radius:18px; background:#fff">
        <span class="label" style="bottom:42px; color:#4a5570; font-size:16px">${label}</span>
      </div>`).join('')}`,
  },
  {
    name: 'garlands', width: 960, height: 520, seconds: 3,
    html: [
      [10, 'cl-baubles-red', 'data-thickness="52" data-droop="56" data-swags="1"', 'cl-garland cl-baubles-red &middot; data-droop="56"'],
      [185, 'cl-snowy cl-baubles-gold-silver', 'data-thickness="42" data-droop="34" data-swags="3"', 'cl-snowy cl-baubles-gold-silver &middot; data-swags="3"'],
      [345, 'cl-thick-garland cl-baubles-multicolor', 'data-garland-colors="multicolor"', 'cl-thick-garland cl-baubles-multicolor'],
    ].map(([top, classes, attrs, label]) => `
      <div class="christmas-lights cl-garland cl-no-strands ${classes}" ${attrs}
           style="position:absolute; left:0; right:0; top:${top}px; height:165px"><span class="label">${label}</span></div>`).join(''),
  },
];

// A manual clock, so every frame is captured at an exact time.
function manualClock() {
  delete window.IntersectionObserver;
  let now = 0;
  let queue = [];
  performance.now = () => now;
  window.requestAnimationFrame = (cb) => queue.push(cb);
  window.__advance = (ms) => {
    now += ms;
    const callbacks = queue;
    queue = [];
    callbacks.forEach((cb) => cb(now));
  };
}

async function record(browser, scene, dir) {
  const page = await browser.newPage({ viewport: { width: scene.width, height: scene.height } });
  await page.setContent(`<style>${BASE_CSS}</style>${scene.html}`);
  await page.evaluate(manualClock);
  await page.addScriptTag({ content: LIBRARY });

  const warmup = scene.warmup ?? 2500;
  for (let t = 0; t < warmup; t += 100) await page.evaluate(() => window.__advance(100));

  const total = Math.round(scene.seconds * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((ms) => window.__advance(ms), 1000 / FPS);
    await page.screenshot({ path: path.join(dir, `${String(i).padStart(4, '0')}.png`) });
  }
  await page.close();
}

const ffmpeg = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'christmas-lights-'));
  const browser = await chromium.launch();
  const clips = [];

  for (const scene of SCENES) {
    const dir = path.join(work, scene.name);
    fs.mkdirSync(dir);
    await record(browser, scene, dir);
    const input = ['-framerate', String(FPS), '-i', path.join(dir, '%04d.png')];
    const webp = path.join(OUT, `${scene.name}.webp`);
    ffmpeg([...input, '-c:v', 'libwebp_anim', '-loop', '0', '-quality', '72', '-compression_level', '6', webp]);

    // same size for every clip, so they can be joined into one video
    const clip = path.join(work, `${scene.name}.mp4`);
    ffmpeg([...input, '-vf', 'scale=960:640:force_original_aspect_ratio=decrease,pad=960:640:(ow-iw)/2:(oh-ih)/2:color=0x090e19',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', clip]);
    clips.push(clip);
    console.log(`${scene.name}.webp  ${(fs.statSync(webp).size / 1024 / 1024).toFixed(2)} MB`);
  }

  const list = path.join(work, 'clips.txt');
  fs.writeFileSync(list, clips.map((c) => `file '${c}'`).join('\n'));
  const tour = path.join(OUT, 'tour.mp4');
  ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', tour]);
  console.log(`tour.mp4  ${(fs.statSync(tour).size / 1024 / 1024).toFixed(2)} MB`);

  await browser.close();
  fs.rmSync(work, { recursive: true, force: true });
})();
