'use strict';
/* 環境與質感：宣紙、底片顆粒、暗角、光暈貼圖、水墨山巒、夜空、江面、霧。
 * 重的運算都只做一次並快取成離屏圖層，逐幀只做平移、縮放與疊加。 */

/* ── 宣紙底紋 ── */
function paperTexture(tone = 'light') {
  return cached('paper-' + tone, W, H, (g) => {
    const img = g.createImageData(W, H), d = img.data;
    const base = hex(tone === 'light' ? C.paper : '#1a1612');
    const k = tone === 'light' ? 1 : 1.6;
    for (let y = 0, i = 0; y < H; y++) {
      for (let x = 0; x < W; x++, i += 4) {
        const big = fbm2(x / 520, y / 520, 3, 11) - 0.5;          // 大片色差
        const mid = fbm2(x / 46, y / 46, 2, 23) - 0.5;            // 斑駁
        const fib = (noise2(x / 2.6, y / 110, 31) + noise2(x / 140, y / 2.3, 37)) * 0.5 - 0.5; // 紙纖維
        const gr = hash2(x, y, 5) - 0.5;                          // 細顆粒
        const v = (big * 0.13 + mid * 0.06 + fib * 0.05 + gr * 0.035) * k;
        d[i] = clamp(base[0] * (1 + v), 0, 255);
        d[i + 1] = clamp(base[1] * (1 + v * 1.05), 0, 255);
        d[i + 2] = clamp(base[2] * (1 + v * 1.25), 0, 255);
        d[i + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    // 邊緣略深，像舊紙
    const rg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
    rg.addColorStop(0, 'rgba(60,40,10,0)'); rg.addColorStop(1, tone === 'light' ? 'rgba(70,45,12,0.38)' : 'rgba(0,0,0,0.6)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
  });
}

/* ── 底片顆粒（8 張輪播）與暗角 ── */
const GRAIN_N = 8;
function grainFrame(k) {
  return cached('grain' + k, W / 2, H / 2, (g, w, h) => {
    const img = g.createImageData(w, h), d = img.data;
    const r = mulberry32(900 + k * 7919);
    for (let i = 0; i < d.length; i += 4) {
      const v = r();
      const c = v < 0.5 ? 0 : 255;
      d[i] = d[i + 1] = d[i + 2] = c;
      d[i + 3] = Math.abs(v - 0.5) * 2 * 255 * r();
    }
    g.putImageData(img, 0, 0);
  });
}
function drawGrain(ctx, frame, amount = 0.07) {
  ctx.save(); ctx.globalAlpha = amount; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(grainFrame(frame % GRAIN_N), 0, 0, W, H);
  ctx.restore();
}
function drawVignette(ctx, strength = 0.6) {
  const v = cached('vignette', W / 4, H / 4, (g, w, h) => {
    const rg = g.createRadialGradient(w / 2, h / 2, h * 0.38, w / 2, h / 2, h * 1.08);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.6, 'rgba(0,0,0,0.35)'); rg.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  });
  ctx.save(); ctx.globalAlpha = strength; ctx.drawImage(v, 0, 0, W, H); ctx.restore();
}
/* 電影黑邊：amount 0..1 */
function drawLetterbox(ctx, amount, maxH = 96) {
  if (amount <= 0) return;
  const h = maxH * amount;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h);
}

/* ── 光暈與煙的貼圖 ── */
function glowSprite(color, size = 128, power = 2) {
  const key = 'glow-' + color + size + power;
  return cached(key, size, size, (g) => {
    const c = hex(color), img = g.createImageData(size, size), d = img.data, r = size / 2;
    for (let y = 0, i = 0; y < size; y++) for (let x = 0; x < size; x++, i += 4) {
      const dist = Math.hypot(x - r + 0.5, y - r + 0.5) / r;
      const a = dist >= 1 ? 0 : Math.pow(1 - dist, power);
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a * 255;
    }
    g.putImageData(img, 0, 0);
  });
}
function smokeSprite(k, color = '#0c0a0a') {
  return cached('smoke-' + color + k, 160, 160, (g, w) => {
    const c = hex(color), img = g.createImageData(w, w), d = img.data, r = w / 2;
    for (let y = 0, i = 0; y < w; y++) for (let x = 0; x < w; x++, i += 4) {
      const dist = Math.hypot(x - r, y - r) / r;
      const n = fbm2(x / 34, y / 34, 4, 300 + k * 13);
      const a = clamp((1 - dist) * 1.5) * clamp((n - 0.28) * 2.2) * clamp(1 - Math.pow(dist, 3));
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a * 255;
    }
    g.putImageData(img, 0, 0);
  });
}

/* ── 水墨山巒：回傳一張寬 w 高 h 的透明圖層 ──
 * o: seed, base(山腳 y), amp(起伏高度), freq, color, alpha, mist(下方化入霧的程度 0..1), jag(尖銳度 0..1) */
function inkMountain(key, w, h, o) {
  return cached('mtn-' + key, w, h, (g) => {
    const { seed = 1, base = h * 0.8, amp = h * 0.5, freq = 1 / 420, color = C.ink, alpha = 1, mist = 0.8, jag = 0.5 } = o;
    const ridge = new Float32Array(w);
    for (let x = 0; x < w; x++) {
      const a = fbm1(x * freq, 5, seed);
      const b = 1 - Math.abs(2 * fbm1(x * freq * 1.9 + 31, 4, seed + 7) - 1);   // 稜線型雜訊，做出尖峰
      const fine = (fbm1(x * freq * 9, 3, seed + 3) - 0.5) * 0.06;
      ridge[x] = base - amp * clamp(lerp(a, a * 0.55 + b * 0.5, jag) + fine);
    }
    const img = g.createImageData(w, h), d = img.data, c = hex(color);
    for (let x = 0; x < w; x++) {
      const top = ridge[x];
      for (let y = Math.max(0, Math.floor(top)); y < h; y++) {
        const depth = (y - top) / Math.max(1, h - top);                 // 0 在稜線，1 在底
        const edge = clamp(y - top);                                    // 稜線抗鋸齒
        const wash = 0.72 + 0.5 * (fbm2(x / 90, y / 60, 3, seed + 50) - 0.5) + 0.35 * (noise2(x / 9, y / 5, seed + 60) - 0.5) * (1 - depth);
        const crest = 1 + 0.55 * Math.exp(-(y - top) / 14);             // 稜線處墨最濃（上實）
        const fog = 1 - mist * smooth(clamp((depth - 0.12) / 0.8));     // 往下化開（下虛）
        const i = (y * w + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
        d[i + 3] = clamp(alpha * wash * crest * fog * edge) * 255;
      }
    }
    g.putImageData(img, 0, 0);
  });
}

/* ── 夜空（含星與可選的月） ── */
function nightSky(key, o = {}) {
  return cached('sky-' + key, W, H, (g) => {
    const { top = '#04060c', mid = '#0c1626', low = '#1b2c44', horizon = 0.62, stars = 260, seed = 7, glow = null } = o;
    const lg = g.createLinearGradient(0, 0, 0, H * horizon);
    lg.addColorStop(0, top); lg.addColorStop(0.6, mid); lg.addColorStop(1, low);
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    if (glow) { // 地平線的遠方微光（月色或火光）
      const rg = g.createRadialGradient(glow.x, H * horizon, 0, glow.x, H * horizon, glow.r);
      rg.addColorStop(0, rgba(glow.color, glow.a)); rg.addColorStop(1, rgba(glow.color, 0));
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
    }
    const r = mulberry32(seed);
    for (let i = 0; i < stars; i++) {
      const x = r() * W, y = Math.pow(r(), 1.6) * H * horizon * 0.92, s = 0.5 + r() * r() * 1.8, a = 0.25 + r() * 0.65;
      g.fillStyle = `rgba(${220 + r() * 35 | 0},${225 + r() * 30 | 0},255,${a})`;
      g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
    }
    // 薄雲
    const img = g.getImageData(0, 0, W, Math.floor(H * horizon)), d = img.data;
    for (let y = 0, i = 0; y < img.height; y++) for (let x = 0; x < W; x++, i += 4) {
      const n = fbm2(x / 520, y / 150, 5, seed + 40);
      const a = clamp((n - 0.5) * 2.4) * 0.34 * (0.35 + 0.65 * y / img.height);
      d[i] = lerp(d[i], 96, a); d[i + 1] = lerp(d[i + 1], 112, a); d[i + 2] = lerp(d[i + 2], 142, a);
    }
    g.putImageData(img, 0, 0);
  });
}
function drawMoon(ctx, x, y, r, a = 1) {
  const m = cached('moon', 512, 512, (g) => {
    const cx = 256, cy = 256, R = 92;
    const halo = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, 256);
    halo.addColorStop(0, 'rgba(190,210,255,0.42)'); halo.addColorStop(0.25, 'rgba(150,180,240,0.14)'); halo.addColorStop(1, 'rgba(120,150,220,0)');
    g.fillStyle = halo; g.fillRect(0, 0, 512, 512);
    const img = g.getImageData(cx - R - 2, cy - R - 2, R * 2 + 4, R * 2 + 4), d = img.data, w = img.width;
    for (let yy = 0, i = 0; yy < img.height; yy++) for (let xx = 0; xx < w; xx++, i += 4) {
      const dx = xx - R - 2, dy = yy - R - 2, dist = Math.hypot(dx, dy);
      if (dist > R + 1) continue;
      const n = fbm2(xx / 30, yy / 30, 4, 77);
      const shade = 0.82 + 0.26 * (n - 0.5) - 0.1 * (dist / R) * (dist / R);
      const al = clamp(R + 0.5 - dist);
      d[i] = lerp(d[i], 236 * shade, al); d[i + 1] = lerp(d[i + 1], 240 * shade, al); d[i + 2] = lerp(d[i + 2], 250 * shade, al); d[i + 3] = Math.max(d[i + 3], al * 255);
    }
    g.putImageData(img, cx - R - 2, cy - R - 2);
  });
  const s = r / 92;
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(m, x - 256 * s, y - 256 * s, 512 * s, 512 * s); ctx.restore();
}

/* ── 霧帶：可水平循環捲動的長條貼圖 ── */
function fogBand(k, color = '#aab6c8') {
  return cached('fog-' + color + k, 2048, 384, (g, w, h) => {
    const img = g.createImageData(w, h), d = img.data, c = hex(color);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      // 以圓周取樣讓左右無縫銜接
      const ang = (x / w) * TAU, R = w / TAU / 260;
      const nx = Math.cos(ang) * R, nz = Math.sin(ang) * R;
      const n = (fbm2(nx + 50 + k * 9, y / 120 + nz * 0.9, 5, 500 + k) + fbm2(nz + 20, y / 70 + nx * 0.7, 4, 600 + k)) * 0.5;
      const env = Math.sin(Math.PI * y / h);
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = clamp((n - 0.36) * 2.6) * env * env * 255;
    }
    g.putImageData(img, 0, 0);
  });
}
function drawFog(ctx, k, y, h, offset, alpha, color) {
  const f = fogBand(k, color), sw = f.width * (h / f.height);
  let x = -(((offset % sw) + sw) % sw);
  ctx.save(); ctx.globalAlpha = alpha;
  for (; x < W; x += sw) ctx.drawImage(f, x, y, sw + 1, h);
  ctx.restore();
}

/* ── 江面：horizonY 以下。回傳前先畫好基底，再由呼叫者加倒影與船 ── */
function drawWater(ctx, horizonY, t, o = {}) {
  const { top = '#132238', bottom = '#04070d', light = null, wind = 1 } = o;
  const lg = ctx.createLinearGradient(0, horizonY, 0, H);
  lg.addColorStop(0, top); lg.addColorStop(1, bottom);
  ctx.fillStyle = lg; ctx.fillRect(0, horizonY, W, H - horizonY);
  // 波紋：越近越長越疏，隨時間明滅漂移
  ctx.save(); ctx.lineCap = 'round';
  const N = 420;
  for (let i = 0; i < N; i++) {
    const u = hash1(i * 3 + 1), v = Math.pow(hash1(i * 3 + 2), 1.8);      // v: 0 遠 → 1 近
    const y = horizonY + 3 + v * (H - horizonY);
    const len = (10 + 150 * v) * (0.5 + hash1(i * 3 + 3));
    const speed = (14 + 50 * v) * wind;
    const x = ((u * (W + 400) + t * speed) % (W + 400)) - 200;
    const tw = 0.5 + 0.5 * Math.sin(t * (0.7 + hash1(i * 7) * 1.4) + i);
    ctx.strokeStyle = `rgba(150,180,220,${(0.03 + 0.09 * v) * tw})`;
    ctx.lineWidth = 0.8 + 1.8 * v;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
  }
  ctx.restore();
  if (light) drawWaterGlint(ctx, horizonY, t, light);
}
/* 水面上的碎光帶（月光或火光的倒影）：light = {x, w, color, a} */
function drawWaterGlint(ctx, horizonY, t, light) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const N = light.n || 170, c = hex(light.color);
  for (let i = 0; i < N; i++) {
    const v = Math.pow(hash1(i * 5 + 11), 1.4);
    const y = horizonY + 4 + v * (H - horizonY - 8);
    const spread = light.w * (0.25 + 1.1 * v);
    const x = light.x + (hash1(i * 5 + 12) - 0.5) * 2 * spread + Math.sin(t * 0.9 + i) * 6 * v;
    const len = (8 + 70 * v) * (0.4 + hash1(i * 5 + 13));
    const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (1.6 + hash1(i * 5 + 14) * 2.6) + i * 1.7), 2);
    const fall = 1 - Math.abs(x - light.x) / (spread + 1);
    ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${light.a * tw * clamp(fall) * (0.35 + 0.65 * (1 - v * 0.5))})`;
    ctx.lineWidth = 1 + 2.4 * v;
    ctx.beginPath(); ctx.moveTo(x - len / 2, y); ctx.lineTo(x + len / 2, y); ctx.stroke();
  }
  ctx.restore();
}
/* 把畫面上方 [srcY0, horizonY] 的內容倒映到水面（帶水平擾動），用於船與火的倒影 */
function drawReflection(ctx, src, horizonY, t, o = {}) {
  const { alpha = 0.45, squash = 0.7, wobble = 7, step = 3 } = o;
  ctx.save(); ctx.globalAlpha = alpha;
  const maxD = Math.min(H - horizonY, horizonY * squash);
  for (let dy = 0; dy < maxD; dy += step) {
    const sy = horizonY - dy / squash - step / squash;
    if (sy < 0) break;
    const k = dy / maxD;
    const dx = Math.sin(dy * 0.11 + t * 2.1) * wobble * (0.3 + k) + Math.sin(dy * 0.031 - t * 1.3) * wobble * 1.4 * k;
    ctx.globalAlpha = alpha * (1 - k * 0.75);
    ctx.drawImage(src, 0, sy, W, step / squash + 1, dx, horizonY + dy, W, step + 0.6);
  }
  ctx.restore();
}
