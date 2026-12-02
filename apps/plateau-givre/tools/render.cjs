// Rendu des vidéos animées : node tools/render.cjs <id-recette>…  (serveur lancé avant : python3 -m http.server 8790 dans apps/plateau-givre).
// Chaque image est calculée par window.seek(t) dans tools/studio.html, puis ffmpeg encode en H.264.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const FPS = 24;
const OUT = process.env.PG_OUT || require('path').join(__dirname, '..', 'videos');
(async () => {
  const ids = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 640, height: 640 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  for (const id of ids) {
    const t0 = Date.now();
    await p.goto(`http://127.0.0.1:8790/tools/studio.html?r=${id}`);
    await p.waitForFunction(() => window.ready === true);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    const total = await p.evaluate(() => window.total);
    const dir = require('path').join(require('os').tmpdir(), `pg-${id}`); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const n = Math.ceil(total * FPS);
    for (let f = 0; f < n; f++) {
      await p.evaluate((t) => window.seek(t), f / FPS);
      await p.screenshot({ path: `${dir}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 });
    }
    await p.evaluate((t) => window.seek(t), 2.6);
    await p.screenshot({ path: `${OUT}/${id}.jpg`, type: 'jpeg', quality: 82 });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${dir}/%05d.jpg`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-profile:v', 'high', '-level', '4.0', `${OUT}/${id}.mp4`]);
    fs.rmSync(dir, { recursive: true, force: true });
    const size = fs.statSync(`${OUT}/${id}.mp4`).size;
    console.log(`${id}: ${total.toFixed(1)} s, ${n} images, ${(size / 1e6).toFixed(2)} Mo, ${((Date.now() - t0) / 1000).toFixed(0)} s de rendu`);
  }
  if (errs.length) console.log('ERREURS', errs.join('\n'));
  await b.close();
})();
