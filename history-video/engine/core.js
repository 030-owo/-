'use strict';
/* 核心工具：數學、緩動、可重現的亂數與雜訊、色彩、畫布輔助。
 * 整支動畫是「時間的純函數」——同一個 t 永遠畫出同一幀，因此不使用 Math.random / Date。 */

const W = 1920, H = 1080, FPS = 30;

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => (a === b ? (x >= b ? 1 : 0) : clamp((x - a) / (b - a)));   // x 在 [a,b] 的進度 0..1
const remap = (x, a, b, c, d) => lerp(c, d, inv(a, b, x));
const smooth = (t) => t * t * (3 - 2 * t);
const TAU = Math.PI * 2;

const ease = {
  lin: (t) => t,
  in2: (t) => t * t,
  out2: (t) => 1 - (1 - t) * (1 - t),
  io2: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  in3: (t) => t * t * t,
  out3: (t) => 1 - Math.pow(1 - t, 3),
  io3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out4: (t) => 1 - Math.pow(1 - t, 4),
  out5: (t) => 1 - Math.pow(1 - t, 5),
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  ioSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  outBack: (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1),
};

/* 進場/出場的不透明度包絡：在 [a,b] 之間可見，前後各用 fi / fo 秒淡入淡出 */
const fade = (t, a, b, fi = 0.4, fo = 0.4) => clamp(Math.min((t - a) / Math.max(fi, 1e-6), (b - t) / Math.max(fo, 1e-6)));
/* 卡點衝擊：節拍命中後迅速衰減的脈衝（dt = 距離命中的秒數） */
const punch = (dt, decay = 9) => (dt < 0 ? 0 : Math.exp(-dt * decay));

/* ── 可重現亂數 ── */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash1(n) { // 整數 → [0,1)
  let x = (n | 0) * 374761393;
  x = (x ^ (x >>> 13)) * 1274126177;
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
function hash2(x, y, s = 0) { return hash1((x | 0) * 73856093 ^ (y | 0) * 19349663 ^ (s | 0) * 83492791); }

/* ── 平滑雜訊（value noise）與分形疊加 ── */
function noise1(x, s = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash2(i, 0, s), hash2(i + 1, 0, s), u);
}
function noise2(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), u), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), u), v);
}
function fbm1(x, oct = 4, s = 0, gain = 0.5, lac = 2) {
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) { sum += a * noise1(x * f, s + i * 17); norm += a; a *= gain; f *= lac; }
  return sum / norm;
}
function fbm2(x, y, oct = 4, s = 0, gain = 0.5, lac = 2) {
  let a = 0.5, f = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) { sum += a * noise2(x * f, y * f, s + i * 17); norm += a; a *= gain; f *= lac; }
  return sum / norm;
}

/* ── 色彩 ── */
function hex(h) { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgba(c, a = 1) { const v = typeof c === 'string' ? hex(c) : c; return `rgba(${v[0] | 0},${v[1] | 0},${v[2] | 0},${a})`; }
function mix(c1, c2, t) { const a = typeof c1 === 'string' ? hex(c1) : c1, b = typeof c2 === 'string' ? hex(c2) : c2; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function ramp(stops, t) { // stops: [[pos, '#hex'], ...] 依位置內插
  t = clamp(t);
  for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], inv(stops[i - 1][0], stops[i][0], t));
  return hex(stops[stops.length - 1][1]);
}

/* 全片色票 */
const C = {
  ink: '#14110f', ink2: '#2a2521', paper: '#ece2cb', paperDk: '#d9cba9', cream: '#f3e9d2',
  gold: '#d9b25f', goldHi: '#f6dfa0', goldDk: '#8c6a2b',
  red: '#b3261e', redHi: '#e0452c', seal: '#a8261c',
  wei: '#2f4a6b', weiHi: '#5f86b5', wu: '#a8322a', wuHi: '#e06a4f', shu: '#3f7150', shuHi: '#79b089',
  tWei: '#8fb0d6', tWu: '#ea957e', tShu: '#9bcba8', tJing: '#e6c877', tYi: '#c6badf', tGray: '#cbc4b6', tYuan: '#c9b99a',
  night: '#070a12', night2: '#0e1626', river: '#16263c',
  fire1: '#fff3c4', fire2: '#ffc04a', fire3: '#ff7a1e', fire4: '#c9321a', fire5: '#5a1410',
};

/* ── 畫布輔助 ── */
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctxOf(c) { return c.getContext('2d'); }

/* 快取：同一個 key 只生成一次離屏圖層 */
const _cache = new Map();
function cached(key, w, h, draw) {
  let c = _cache.get(key);
  if (!c) { c = makeCanvas(w, h); draw(ctxOf(c), w, h); _cache.set(key, c); }
  return c;
}

/* 以鏡頭參數包住繪製：cam = {x, y, zoom, rot}，(x,y) 是鏡頭中心在世界座標的位置 */
function withCam(ctx, cam, fn) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  if (cam.rot) ctx.rotate(cam.rot);
  ctx.scale(cam.zoom || 1, cam.zoom || 1);
  ctx.translate(-(cam.x ?? W / 2), -(cam.y ?? H / 2));
  fn();
  ctx.restore();
}

/* 畫面震動位移（卡點衝擊時用），回傳 [dx, dy] */
function shake(t, amp, seed = 0, freq = 38) {
  return [(noise1(t * freq, seed) - 0.5) * 2 * amp, (noise1(t * freq + 99, seed + 5) - 0.5) * 2 * amp];
}

/* Catmull-Rom 樣條取點（讓手繪折線變成平滑曲線） */
function catmull(pts, seg = 12) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < seg; j++) {
      const t = j / seg, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
/* 折線的累積長度與依比例取點 */
function polyLen(pts) { const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return acc; }
function polyAt(pts, acc, u) {
  const d = clamp(u) * acc[acc.length - 1];
  let i = 1; while (i < acc.length - 1 && acc[i] < d) i++;
  const f = inv(acc[i - 1], acc[i], d);
  const a = pts[i - 1], b = pts[i];
  return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0])];
}

/* 場景表：id → { draw(ctx, t, sc) }，由 scenes/*.js 填入，main.js 依時間軸調度 */
const SCENES = {};
/* 共用的離屏畫布（倒影、合成用） */
const BUF = [makeCanvas(W, H), makeCanvas(W, H)];
