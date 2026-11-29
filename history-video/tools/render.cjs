#!/usr/bin/env node
/* 逐幀渲染器：用無頭 Chromium 開啟 engine/index.html，對每一幀呼叫 window.renderFrame(t)，
 * 把畫布內容送進 ffmpeg 編成影片。動畫是時間的純函數，所以可以任意分段、平行渲染。
 *
 * 用法:
 *   node tools/render.cjs shot  <url路徑> <輸出.png> [寬 高]            任意頁面截圖（字型樣張等）
 *   node tools/render.cjs still <episode> <輸出資料夾> t1,t2,...  [縮放]  指定時間的靜態幀（預覽用 JPEG）
 *   node tools/render.cjs video <episode> <輸出.mp4> <起秒> <迄秒>        渲染一段影片（無聲）
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
      if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      fs.readFile(p, (err, data) => {
        if (err) { res.writeHead(404); return res.end('not found'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

async function openPage(browser, url, w = 1920, h = 1080) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('console', (m) => { const t = m.text(); if (!/Failed to load resource/.test(t)) console.log('[page]', t); });
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  await page.goto(url, { waitUntil: 'load', timeout: 180000 });
  return page;
}

async function main() {
  const [mode, ...a] = process.argv.slice(2);
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--force-color-profile=srgb', '--disable-lcd-text'] });
  try {
    if (mode === 'shot') {
      const [urlPath, out, w = 1920, h = 1080] = a;
      const page = await openPage(browser, base + '/' + urlPath, +w, +h);
      await page.waitForFunction('window.__ready === true', null, { timeout: 180000 });
      await page.screenshot({ path: out, fullPage: true });
      console.log('wrote', out);
    } else if (mode === 'still') {
      const [ep, outDir, times, scale = '0.5'] = a;
      fs.mkdirSync(outDir, { recursive: true });
      const page = await openPage(browser, `${base}/engine/index.html?ep=${ep}`);
      await page.waitForFunction('window.__ready === true', null, { timeout: 300000 });
      for (const ts of times.split(',')) {
        const t = parseFloat(ts);
        const t0 = Date.now();
        const url = await page.evaluate(([t, s]) => window.renderStill(t, s), [t, parseFloat(scale)]);
        const file = path.join(outDir, `t${t.toFixed(2).padStart(7, '0')}.jpg`);
        fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
        console.log('wrote', file, (Date.now() - t0) + 'ms');
      }
    } else if (mode === 'video') {
      const [ep, out, from, to] = a;
      const page = await openPage(browser, `${base}/engine/index.html?ep=${ep}`);
      await page.waitForFunction('window.__ready === true', null, { timeout: 300000 });
      const fps = await page.evaluate('window.FPS');
      const f0 = Math.round(parseFloat(from) * fps), f1 = Math.round(parseFloat(to) * fps);
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
        '-vf', 'scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', String(fps * 2), '-bf', '2',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', out],
      { stdio: ['pipe', 'inherit', 'inherit'] });
      const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
      const t0 = Date.now();
      for (let f = f0; f < f1; f++) {
        const url = await page.evaluate((f) => window.renderJpeg(f), f);
        const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
        if ((f - f0) % 300 === 299) console.log(`[render ${from}-${to}] ${f - f0 + 1}/${f1 - f0} 幀  ${((Date.now() - t0) / (f - f0 + 1)).toFixed(0)}ms/幀`);
      }
      ff.stdin.end();
      await done;
      console.log(`[render ${from}-${to}] 完成 ${f1 - f0} 幀，用時 ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${out}`);
    } else {
      console.error('未知模式'); process.exitCode = 2;
    }
  } finally {
    await browser.close();
    srv.close();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
