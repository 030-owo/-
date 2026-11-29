#!/usr/bin/env node
/* 產生 YouTube 縮圖：node tools/thumb.cjs <episode> <輸出.jpg>（1280×720） */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff' };
(async () => {
  const [ep, out] = process.argv.slice(2);
  const srv = http.createServer((req, res) => { const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0]))); fs.readFile(p, (e, d) => { if (e || !p.startsWith(ROOT)) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--force-color-profile=srgb'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  await page.goto(`${base}/engine/index.html?ep=${ep}`);
  await page.waitForFunction('window.__ready === true', null, { timeout: 300000 });
  await page.addScriptTag({ url: `${base}/engine/scenes/thumb.js` });
  await page.evaluate(() => document.fonts.load('900 40px "Noto Sans TC"', '正史 vs 演義'));
  const url = await page.evaluate(() => window.renderThumb());
  const full = out.replace(/\.jpg$/, '_1080p.png');
  fs.writeFileSync(full, Buffer.from(url.split(',')[1], 'base64'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', full, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', out]);
  console.log('wrote', out, fs.statSync(out).size, 'bytes');
  await browser.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
