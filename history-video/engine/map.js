'use strict';
/* 水墨風戰術地圖：宣紙底、河湖海、山形符號、勢力暈染、城池、行軍筆觸。
 * 地理座標用實際經緯度（約略手繪），以等距圓柱投影換到「世界座標」再經鏡頭換到畫面。 */

const MAP_LON0 = 102.5, MAP_LAT0 = 42.5, MAP_SX = 100, MAP_SY = 117;       // 1 度經度 = 100 世界單位
const mapXY = (lon, lat) => [(lon - MAP_LON0) * MAP_SX, (MAP_LAT0 - lat) * MAP_SY];
/* 鏡頭 cam = {lon, lat, zoom}：畫面中心對準的經緯度與放大倍率 */
function mapScreen(cam, lon, lat) {
  const [x, y] = mapXY(lon, lat), [cx, cy] = mapXY(cam.lon, cam.lat);
  return [W / 2 + (x - cx) * cam.zoom, H / 2 + (y - cy) * cam.zoom + (cam.dy || 0)];
}
/* 鏡頭關鍵幀內插。keys: [[t, lon, lat, zoom], ...] */
function camAt(keys, t) {
  if (t <= keys[0][0]) return { lon: keys[0][1], lat: keys[0][2], zoom: keys[0][3], dy: -46 };
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const a = keys[i - 1], b = keys[i], k = ease.io3(inv(a[0], b[0], t));
      return { lon: lerp(a[1], b[1], k), lat: lerp(a[2], b[2], k), zoom: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), k)), dy: -46 };
    }
  }
  const z = keys[keys.length - 1];
  return { lon: z[1], lat: z[2], zoom: z[3], dy: -46 };
}

const MAPDATA = {
  rivers: {
    changjiang: { w: 5.2, pts: [[102.9, 27.9], [103.8, 28.5], [104.6, 28.75], [105.45, 28.9], [106.55, 29.56], [107.4, 29.7], [108.4, 30.8], [109.5, 31.03], [110.35, 31.05], [110.98, 30.83], [111.3, 30.7], [111.5, 30.3], [111.75, 30.42], [112.2, 30.32], [112.4, 29.73], [112.9, 29.8], [113.1, 29.45], [113.45, 29.75], [113.62, 29.9], [113.92, 30.0], [114.1, 30.3], [114.3, 30.57], [114.6, 30.65], [114.88, 30.4], [115.08, 30.22], [115.4, 29.85], [116.0, 29.73], [116.22, 29.75], [116.6, 30.1], [117.05, 30.51], [117.5, 30.75], [117.8, 30.94], [118.37, 31.35], [118.5, 31.7], [118.74, 32.08], [119.44, 32.22], [120.3, 31.95], [120.95, 31.8], [121.8, 31.4]] },
    han: { w: 3.3, pts: [[106.4, 33.1], [107.03, 33.07], [108.25, 32.7], [109.03, 32.68], [110.0, 32.8], [110.8, 32.82], [111.5, 32.55], [111.7, 32.3], [112.14, 32.03], [112.26, 31.72], [112.58, 31.17], [112.6, 30.71], [112.9, 30.42], [113.45, 30.37], [113.83, 30.65], [114.28, 30.57]] },
    huanghe: { w: 4.4, pts: [[103.8, 36.05], [104.6, 37.3], [106.0, 38.2], [106.8, 39.6], [108.0, 40.75], [110.0, 40.6], [111.2, 40.2], [111.1, 38.6], [110.6, 37.3], [110.5, 35.6], [110.25, 34.6], [111.2, 34.8], [112.4, 34.85], [113.5, 34.95], [114.3, 35.2], [114.9, 35.6], [115.6, 36.2], [116.4, 37.0], [117.5, 37.5], [118.5, 37.9]] },
    wei: { w: 2.3, pts: [[105.2, 34.6], [107.1, 34.36], [108.95, 34.4], [109.6, 34.5], [110.25, 34.6]] },
    huai: { w: 2.6, pts: [[113.3, 32.4], [114.1, 32.1], [115.4, 32.4], [116.8, 32.65], [117.4, 32.9], [118.3, 33.0], [119.0, 33.5], [119.9, 34.0]] },
    xiang: { w: 2.4, pts: [[111.6, 26.2], [112.6, 26.9], [112.9, 27.8], [112.97, 28.2], [112.9, 28.85], [113.0, 29.25]] },
    yuan: { w: 2.1, pts: [[109.9, 27.5], [110.4, 28.4], [111.7, 29.0], [112.3, 29.0]] },
    gan: { w: 2.3, pts: [[114.9, 25.85], [114.98, 27.1], [115.85, 28.68], [116.05, 29.2]] },
    min: { w: 2.1, pts: [[103.6, 32.3], [103.8, 31.0], [104.0, 30.0], [104.6, 28.75]] },
    jialing: { w: 2.0, pts: [[106.1, 33.6], [105.8, 32.4], [106.0, 31.0], [106.55, 29.56]] },
  },
  lakes: [
    [[112.3, 29.0], [112.6, 29.35], [113.0, 29.42], [113.12, 29.2], [112.95, 28.9], [112.6, 28.85]],
    [[116.0, 29.6], [116.3, 29.5], [116.6, 29.2], [116.65, 28.85], [116.3, 28.7], [116.05, 28.95], [116.1, 29.3]],
    [[119.95, 31.4], [120.3, 31.45], [120.5, 31.2], [120.3, 30.95], [120.0, 31.05]],
    [[117.3, 31.7], [117.75, 31.6], [117.6, 31.45], [117.3, 31.5]],
  ],
  // 海岸線（北→南），會和地圖東、南邊界圍成海的區域
  coast: [[121.6, 42.6], [121.5, 40.9], [120.3, 40.2], [119.5, 39.8], [118.9, 39.1], [117.8, 39.1], [117.6, 38.6], [118.1, 38.1], [118.9, 37.6], [119.2, 37.15], [119.9, 37.4], [120.7, 37.8], [121.4, 37.55], [122.5, 37.4], [122.55, 36.9], [121.5, 36.7], [120.7, 36.2], [120.3, 36.05], [119.6, 35.5], [119.25, 34.9], [119.9, 34.3], [120.4, 33.6], [120.85, 32.8], [121.4, 32.2], [121.9, 31.7], [121.9, 31.2], [121.3, 30.7], [120.9, 30.35], [120.2, 30.25], [121.0, 30.0], [121.85, 29.9], [121.9, 29.2], [121.6, 28.4], [120.9, 27.9], [120.4, 27.1], [119.8, 26.3], [119.5, 25.5], [118.8, 24.8], [118.1, 24.4], [117.4, 23.4]],
  islands: [[[121.0, 25.05], [121.6, 25.3], [122.0, 25.0], [121.85, 24.5], [121.6, 23.9], [121.4, 23.3], [120.2, 23.3], [120.2, 23.6], [120.6, 24.2], [120.9, 24.7]]],
  // 山脈帶：[名稱, 寬度(度), 中心線...]
  ranges: [
    ['秦嶺', 0.5, [104.5, 34.0], [107, 33.9], [109, 33.8], [111, 33.9]],
    ['大巴', 0.5, [106.5, 32.2], [108.5, 31.9], [110, 31.8], [111.3, 31.5]],
    ['巫山', 0.6, [110.2, 31.0], [110.0, 30.0], [109.8, 29.0], [110.3, 28.0], [110.8, 26.8]],
    ['大別', 0.45, [113.4, 32.1], [114.2, 31.6], [115.0, 31.2], [116.3, 30.9]],
    ['幕阜', 0.4, [113.6, 29.2], [114.6, 29.0], [115.3, 29.2]],
    ['太行', 0.5, [113.3, 35.3], [113.8, 36.8], [114.3, 38.5], [115.0, 40.0]],
    ['呂梁', 0.4, [111.2, 36.0], [111.5, 38.5]],
    ['伏牛', 0.45, [111.5, 33.8], [112.6, 33.9], [113.2, 34.4]],
    ['泰山', 0.4, [117.0, 36.2], [118.0, 35.6]],
    ['南嶺', 0.5, [110.5, 25.5], [112.5, 25.2], [114.5, 25.0], [116.0, 24.8]],
    ['武夷', 0.45, [117.0, 28.0], [117.8, 27.0], [118.2, 26.0]],
    ['黃山', 0.4, [117.8, 30.1], [119.0, 30.3], [119.6, 29.4]],
    ['岷山', 0.6, [103.2, 33.5], [103.1, 31.5], [102.9, 29.5]],
    ['燕山', 0.45, [115.5, 40.6], [117.5, 40.7], [119.5, 40.7], [120.3, 41.6]],
    ['羅霄', 0.4, [113.9, 28.0], [114.1, 26.5]],
    ['荊山', 0.35, [111.0, 31.6], [111.6, 31.1]],
  ],
  provinces: [['冀州', 115.3, 37.9], ['幽州', 116.9, 40.0], ['并州', 112.3, 37.9], ['青州', 118.7, 36.6], ['兗州', 116.3, 35.5], ['徐州', 118.2, 33.9], ['豫州', 114.7, 33.4], ['司隸', 111.2, 34.95], ['涼州', 104.6, 37.2], ['荊州', 111.6, 29.6], ['揚州', 118.4, 30.3], ['益州', 105.3, 29.3], ['交州', 110.6, 24.2]],
  cities: {
    鄴: [114.55, 36.33], 許: [113.85, 34.03], 洛陽: [112.45, 34.68], 長安: [108.95, 34.27], 官渡: [114.02, 34.72], 宛: [112.53, 33.0],
    新野: [112.36, 32.52], 樊城: [112.1, 32.1], 襄陽: [112.16, 31.96], 當陽長坂: [111.79, 30.82], 江陵: [112.19, 30.36], 漢津: [112.58, 30.95],
    夏口: [114.28, 30.55], 樊口: [114.87, 30.42], 柴桑: [115.95, 29.68], 鄱陽: [116.67, 29.0], 巴丘: [113.1, 29.38], 赤壁: [113.66, 29.84], 烏林: [113.55, 29.97],
    華容: [112.95, 30.12], 合肥: [117.28, 31.86], 吳: [120.6, 31.3], 京口: [119.45, 32.2], 壽春: [116.78, 32.57], 成都: [104.07, 30.66],
    武陵: [111.7, 29.03], 長沙: [112.97, 28.2], 零陵: [111.6, 26.22], 桂陽: [113.02, 25.78], 柳城: [119.9, 41.3], 濡須口: [118.1, 31.5], 漢中: [107.03, 33.07], 建業: [118.78, 32.05],
  },
};

/* 把經緯度折線平滑後轉成世界座標（快取） */
const _mapPaths = new Map();
function mapPath(key, pts, seg = 10) {
  let p = _mapPaths.get(key);
  if (!p) { p = catmull(pts.map((q) => mapXY(q[0], q[1])), seg); _mapPaths.set(key, p); }
  return p;
}
function _trace(ctx, cam, world, close) {
  const [cx, cy] = mapXY(cam.lon, cam.lat), z = cam.zoom, oy = cam.dy || 0;
  ctx.beginPath();
  for (let i = 0; i < world.length; i++) { const x = W / 2 + (world[i][0] - cx) * z, y = H / 2 + (world[i][1] - cy) * z + oy; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  if (close) ctx.closePath();
}

/* 山形符號（數種筆觸），與散佈位置 */
function _mtnGlyph(k) {
  return cached('mglyph' + k, 80, 56, (g) => {
    const r = mulberry32(700 + k * 31), peaks = 2 + (k % 2);
    g.lineJoin = 'round'; g.lineCap = 'round';
    for (let i = 0; i < peaks; i++) {
      const cx = 20 + i * 19 + r() * 6, hh = 24 + r() * 17 - i * 4, w = 17 + r() * 8, base = 48;
      g.fillStyle = 'rgba(70,60,48,0.17)';
      g.beginPath(); g.moveTo(cx - w, base); g.quadraticCurveTo(cx - w * 0.3, base - hh * 0.9, cx, base - hh); g.quadraticCurveTo(cx + w * 0.45, base - hh * 0.7, cx + w, base); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(38,31,25,0.78)'; g.lineWidth = 2.3;
      g.beginPath(); g.moveTo(cx - w, base); g.quadraticCurveTo(cx - w * 0.3, base - hh * 0.9, cx, base - hh); g.stroke();
      g.strokeStyle = 'rgba(38,31,25,0.4)'; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(cx, base - hh); g.quadraticCurveTo(cx + w * 0.45, base - hh * 0.7, cx + w, base); g.stroke();
      g.strokeStyle = 'rgba(38,31,25,0.26)'; g.lineWidth = 1;
      for (let j = 0; j < 3; j++) { const u = 0.25 + j * 0.22; g.beginPath(); g.moveTo(cx + w * 0.1 * j, base - hh * (1 - u)); g.lineTo(cx + w * (0.25 + 0.2 * j), base - hh * (0.62 - u * 0.5)); g.stroke(); }
    }
  });
}
let _mtnPts = null;
function _mountainPoints() {
  if (_mtnPts) return _mtnPts;
  const r = mulberry32(31337), pts = [];
  for (const rg of MAPDATA.ranges) {
    const width = rg[1], line = rg.slice(2);
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(len / 0.17));
      for (let k = 0; k < n; k++) for (let m = 0; m < 2; m++) {
        const u = (k + r()) / n, off = (r() - 0.5) * width * 2;
        const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
        pts.push({ lon: lerp(a[0], b[0], u) + nx * off, lat: lerp(a[1], b[1], u) + ny * off, g: (r() * 6) | 0, s: 0.75 + r() * 0.6, k: r() });
      }
    }
  }
  pts.sort((p, q) => q.lat - p.lat);
  return (_mtnPts = pts);
}

/* 底圖：紙、海、湖、河、山。o.terr = [{poly, color, a}] 勢力暈染（畫在河流之下） */
let _terrBuf = null, _terrBuf2 = null;
function drawMapBase(ctx, cam, t, o = {}) {
  ctx.drawImage(paperTexture('light'), 0, 0);
  const z = cam.zoom;
  // 海與島
  const sea = [...MAPDATA.coast.map((p) => mapXY(p[0], p[1])), mapXY(117.4, 20), mapXY(128, 20), mapXY(128, 43)];
  ctx.save();
  _trace(ctx, cam, sea, true); ctx.fillStyle = 'rgba(58,98,116,0.62)'; ctx.fill();
  ctx.strokeStyle = 'rgba(40,62,76,0.55)'; ctx.lineWidth = 2.2; ctx.stroke();
  for (const isl of MAPDATA.islands) { _trace(ctx, cam, isl.map((p) => mapXY(p[0], p[1])), true); ctx.fillStyle = rgba(C.paper, 0.9); ctx.fill(); ctx.stroke(); }
  // 海面的水紋短線
  ctx.strokeStyle = 'rgba(226,238,240,0.34)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 260; i++) {
    const lon = 118 + hash1(i * 3) * 8, lat = 23.5 + hash1(i * 3 + 1) * 18;
    if (!_inSea(lon, lat)) continue;
    const [sx, sy] = mapScreen(cam, lon, lat); if (sx < -40 || sx > W + 40 || sy < -20 || sy > H + 20) continue;
    const l = (10 + hash1(i * 3 + 2) * 14) * Math.pow(z, 0.4);
    ctx.beginPath(); ctx.moveTo(sx - l, sy); ctx.quadraticCurveTo(sx, sy - 3, sx + l, sy); ctx.stroke();
  }
  ctx.restore();
  // 勢力暈染
  if (o.terr && o.terr.length) {
    if (!_terrBuf) { _terrBuf = makeCanvas(W / 4, H / 4); _terrBuf2 = makeCanvas(W / 4, H / 4); }
    const g = ctxOf(_terrBuf); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W / 4, H / 4); g.scale(0.25, 0.25);
    for (const tr of o.terr) { if (tr.a <= 0) continue; _trace(g, cam, mapPath('terr' + tr.key, tr.poly, 6), true); g.fillStyle = rgba(tr.color, tr.a); g.fill(); }
    const g2 = ctxOf(_terrBuf2); g2.clearRect(0, 0, W / 4, H / 4); g2.filter = 'blur(3.5px)'; g2.drawImage(_terrBuf, 0, 0); g2.filter = 'none';
    ctx.save(); ctx.imageSmoothingQuality = 'high';
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.92; ctx.drawImage(_terrBuf2, 0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.14; ctx.drawImage(_terrBuf2, 0, 0, W, H); ctx.restore();
    // 邊界的筆觸
    ctx.save(); ctx.lineJoin = 'round'; ctx.setLineDash([14, 9]);
    for (const tr of o.terr) { if (tr.a <= 0.05 || tr.noEdge) continue; _trace(ctx, cam, mapPath('terr' + tr.key, tr.poly, 6), true); ctx.strokeStyle = rgba(mix(tr.color, '#1a1410', 0.45), 0.5 * tr.a); ctx.lineWidth = 2.6; ctx.stroke(); }
    ctx.restore();
  }
  // 湖
  ctx.save();
  for (let i = 0; i < MAPDATA.lakes.length; i++) {
    _trace(ctx, cam, mapPath('lake' + i, [...MAPDATA.lakes[i], MAPDATA.lakes[i][0]], 6), true);
    ctx.fillStyle = 'rgba(86,122,138,0.42)'; ctx.fill(); ctx.strokeStyle = 'rgba(38,66,84,0.6)'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  // 雲夢澤：江漢之間的沼澤，以水草短線表示
  ctx.strokeStyle = 'rgba(38,66,84,0.4)'; ctx.lineWidth = 1.3;
  for (let i = 0; i < 90; i++) {
    const lon = 112.55 + hash1(i * 5 + 400) * 1.4, lat = 29.92 + hash1(i * 5 + 401) * 0.5;
    const [sx, sy] = mapScreen(cam, lon, lat); if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;
    const l = 5 * Math.pow(z, 0.5);
    ctx.beginPath(); ctx.moveTo(sx - l, sy); ctx.lineTo(sx + l, sy); ctx.moveTo(sx - l * 0.5, sy + l * 0.45); ctx.lineTo(sx + l * 0.5, sy + l * 0.45); ctx.stroke();
  }
  // 河
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [name, rv] of Object.entries(MAPDATA.rivers)) {
    const w = rv.w * Math.pow(z, 0.55) * 0.62;
    _trace(ctx, cam, mapPath('rv' + name, rv.pts, 12), false);
    ctx.strokeStyle = 'rgba(70,110,132,0.20)'; ctx.lineWidth = w * 2.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,74,96,0.88)'; ctx.lineWidth = w; ctx.stroke();
  }
  ctx.restore();
  // 山
  const gs = 0.66 * Math.pow(z, 0.5), keep = clamp(0.22 + (z - 0.9) * 0.3);
  ctx.save(); ctx.globalAlpha = (o.mtnAlpha ?? 0.9) * clamp(0.55 + z * 0.15);
  for (const p of _mountainPoints()) {
    if (p.k > keep) continue;
    const [sx, sy] = mapScreen(cam, p.lon, p.lat);
    if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) continue;
    const s = gs * p.s; ctx.drawImage(_mtnGlyph(p.g), sx - 40 * s, sy - 44 * s, 80 * s, 56 * s);
  }
  ctx.restore();
  if (o.provinces !== false) drawProvinces(ctx, cam, o.provAlpha ?? 1);
}
/* 州名：淡墨大字當作地圖底紋 */
function drawProvinces(ctx, cam, a = 1) {
  const sc = 0.5 * Math.pow(cam.zoom, 0.62);
  for (const [name, lon, lat] of MAPDATA.provinces) {
    const [sx, sy] = mapScreen(cam, lon, lat);
    if (sx < -200 || sx > W + 200 || sy < -100 || sy > H + 100) continue;
    drawText(ctx, { text: name, fam: 'kai', size: 110, weight: 700, fill: '#2a2018', spacing: 0.55 }, sx, sy, 0.15 * a, sc);
  }
}
function _inSea(lon, lat) { // 粗略判斷：比同緯度的海岸線更東就是海
  const c = MAPDATA.coast;
  for (let i = 0; i < c.length - 1; i++) { const a = c[i], b = c[i + 1]; if ((lat <= a[1] && lat >= b[1]) || (lat >= a[1] && lat <= b[1])) { const u = inv(a[1], b[1], lat); return lon > lerp(a[0], b[0], u) + 0.25; } }
  return lat < 23.4 && lon > 117.5;
}

/* 城池。o: a(不透明度), kind('city' 方城 | 'capital' 都城 | 'dot' 小點 | 'battle' 戰場), label(顯示名稱), dx,dy(標籤位移), size, color */
function drawCity(ctx, cam, name, o = {}) {
  const a = o.a ?? 1; if (a <= 0.01) return;
  const p = MAPDATA.cities[name]; if (!p) { console.log('地圖沒有這個地點', name); return; }
  const [sx, sy] = mapScreen(cam, p[0], p[1]);
  if (sx < -200 || sx > W + 200 || sy < -100 || sy > H + 100) return;
  const kind = o.kind || 'city', size = o.size || 34, col = o.color || C.seal;
  const pop = o.t !== undefined ? lerp(1.5, 1, ease.outExpo(clamp(o.t / 0.4))) : 1;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(sx, sy); ctx.scale(pop, pop);
  if (kind === 'dot') { ctx.fillStyle = '#1a1512'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill(); }
  else if (kind === 'battle') {
    const r = size * 0.62 * (1 + 0.08 * Math.sin((o.time || 0) * 5));
    ctx.fillStyle = rgba(col, 0.9); ctx.beginPath();
    for (let i = 0; i < 16; i++) { const ang = (i / 16) * TAU - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 2; ctx.stroke();
  } else {
    const s = kind === 'capital' ? 13 : 9.5;
    ctx.fillStyle = '#1a1512'; ctx.fillRect(-s - 2.5, -s - 2.5, s * 2 + 5, s * 2 + 5);
    ctx.fillStyle = col; ctx.fillRect(-s, -s, s * 2, s * 2);
    ctx.fillStyle = '#f3e9d2'; ctx.fillRect(-s * 0.36, -s * 0.36, s * 0.72, s * 0.72);
    if (kind === 'capital') { ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 2; ctx.strokeRect(-s - 7, -s - 7, s * 2 + 14, s * 2 + 14); }
  }
  ctx.restore();
  if (o.label !== false) {
    const text = o.label || name, dx = o.dx ?? 22, dy = o.dy ?? -6;
    drawText(ctx, { text, fam: 'kai', size, weight: 700, fill: o.ink || '#17120e', stroke: 'rgba(240,231,208,0.92)', strokeW: 7 }, sx + dx, sy + dy, a, 1, dx >= 0 ? 'l' : 'r');
  }
}

/* 行軍筆觸：沿 pts（經緯度）畫一條由細到粗、前端帶箭頭的墨帶。p 0..1 是畫出的進度。
 * o: color, w(寬), dash(虛線表示撤退), head(是否箭頭), a */
function drawRoute(ctx, cam, key, pts, p, o = {}) {
  if (p <= 0) return null;
  const world = mapPath('route' + key, pts, 14), acc = polyLen(world), total = acc[acc.length - 1];
  const z = cam.zoom, [cx, cy] = mapXY(cam.lon, cam.lat), oy = cam.dy || 0;
  const toS = (q) => [W / 2 + (q[0] - cx) * z, H / 2 + (q[1] - cy) * z + oy];
  const w = (o.w || 16) * Math.pow(z / 4, 0.35), col = o.color || C.wei, a = o.a ?? 1;
  const n = Math.max(8, Math.round(60 * p)), L = [], R = [];
  const headLen = o.head === false ? 0 : Math.min(w * 2.6, total * z * p * 0.45);
  const endU = clamp(p), bodyEnd = endU - headLen / (total * z);
  for (let i = 0; i <= n; i++) {
    const u = lerp(0, Math.max(0.0001, bodyEnd), i / n), q = polyAt(world, acc, u), s = toS(q);
    const ww = w * 0.5 * (0.3 + 0.7 * Math.min(1, (u / Math.max(endU, 0.001)) * 2.2));
    const nx = -Math.sin(q[2]), ny = Math.cos(q[2]);
    L.push([s[0] + nx * ww, s[1] + ny * ww]); R.push([s[0] - nx * ww, s[1] - ny * ww]);
  }
  const tip = polyAt(world, acc, endU), tipS = toS(tip), base = polyAt(world, acc, Math.max(0, bodyEnd)), baseS = toS(base);
  const nx = -Math.sin(base[2]), ny = Math.cos(base[2]);
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  if (o.dash) { // 撤退：虛線
    ctx.setLineDash([w * 1.1, w * 0.8]); ctx.strokeStyle = rgba(col, 0.92); ctx.lineWidth = w * 0.5; ctx.lineCap = 'butt';
    ctx.beginPath(); for (let i = 0; i <= n; i++) { const s = toS(polyAt(world, acc, lerp(0, endU, i / n))); if (i) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); } ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    for (const q of L) ctx.lineTo(q[0], q[1]);
    if (headLen > 0) { ctx.lineTo(baseS[0] + nx * w * 1.15, baseS[1] + ny * w * 1.15); ctx.lineTo(tipS[0], tipS[1]); ctx.lineTo(baseS[0] - nx * w * 1.15, baseS[1] - ny * w * 1.15); }
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
    ctx.fillStyle = rgba(col, 0.9); ctx.fill();
    ctx.strokeStyle = rgba(mix(col, '#0e0b09', 0.55), 0.9); ctx.lineWidth = 2.2; ctx.stroke();
  }
  ctx.restore();
  return tipS;
}
/* 路線上某進度的畫面座標 */
function routePoint(cam, key, pts, u) {
  const world = mapPath('route' + key, pts, 14), acc = polyLen(world), q = polyAt(world, acc, u);
  const [cx, cy] = mapXY(cam.lon, cam.lat);
  return [W / 2 + (q[0] - cx) * cam.zoom, H / 2 + (q[1] - cy) * cam.zoom + (cam.dy || 0)];
}

/* 軍隊標記：勢力色的方印＋姓氏。t 為出現後秒數 */
function drawArmy(ctx, x, y, ch, color, o = {}) {
  const size = o.size || 58;
  drawSeal(ctx, x, y, size, ch, o.t ?? 9, { color, rot: o.rot ?? 0, alpha: o.a ?? 1 });
}

/* 地圖上的說明小籤：墨底金邊，白字。t 為出現後的秒數 */
function drawTag(ctx, x, y, text, o = {}) {
  const a = (o.a ?? 1) * clamp((o.t ?? 9) / 0.3); if (a <= 0.01) return;
  const size = o.size || 34, s = textSprite({ text, fam: o.fam || 'song', size, weight: 700, fill: o.fill || '#f6ead2' });
  const w = s.tw + size * 1.1, h = size * 1.62, k = ease.outBack(clamp((o.t ?? 9) / 0.35));
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(lerp(0.7, 1, k), lerp(0.7, 1, k));
  const ax = o.anchor === 'l' ? 0 : o.anchor === 'r' ? -w : -w / 2;
  ctx.fillStyle = rgba(o.bg || '#17120e', 0.9); ctx.beginPath(); ctx.roundRect(ax, -h / 2, w, h, 6); ctx.fill();
  ctx.strokeStyle = rgba(o.edge || C.gold, 0.9); ctx.lineWidth = 2; ctx.stroke();
  ctx.drawImage(s.c, ax + w / 2 - s.ax, -s.ay + size * 0.02);
  ctx.restore();
}
