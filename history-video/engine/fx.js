'use strict';
/* 粒子特效：火、火星、煙、風線、雨、塵。
 * 粒子全部「無狀態」——每顆粒子的位置只由它的編號與目前時間算出，所以任何一幀都能獨立渲染。 */

const FIRE_RAMP = [[0, C.fire1], [0.16, C.fire2], [0.42, C.fire3], [0.72, C.fire4], [1, C.fire5]];
const _fireSprites = [];
function fireSprite(u) {
  if (!_fireSprites.length) for (let i = 0; i < 12; i++) { const c = ramp(FIRE_RAMP, i / 11); _fireSprites.push(glowSprite('#' + c.map((v) => (v | 0).toString(16).padStart(2, '0')).join(''), 96, 1.7)); }
  return _fireSprites[clamp(Math.round(u * 11), 0, 11)];
}

/* 一處火源。o: w 火源寬, h 火焰高度, rate 每秒粒子數, life, wind(px/s，正值往右), seed, power 0..1, t0 點燃時間, size */
function drawFire(ctx, x, y, t, o = {}) {
  const { w = 60, h = 180, rate = 70, life = 1.1, wind = 0, seed = 0, t0 = -1e9, size = 46 } = o;
  const grow = clamp((t - t0) / (o.growTime ?? 1.2));               // 點燃後逐漸燒旺
  const power = (o.power ?? 1) * grow;
  if (power <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // 底部的強光
  const fl = 0.75 + 0.25 * noise1(t * 9, seed + 3);
  const gl = glowSprite('#ff7a1e', 128, 1.6), gr = (w * 1.6 + h * 0.9) * (0.8 + 0.2 * fl) * (0.5 + 0.5 * power);
  ctx.globalAlpha = 0.5 * power * fl;
  ctx.drawImage(gl, x - gr, y - gr * 0.85, gr * 2, gr * 1.5);
  const i1 = Math.floor(t * rate), i0 = Math.max(Math.ceil((t - life) * rate), Math.ceil(t0 * rate));
  for (let i = i0; i <= i1; i++) {
    const age = t - i / rate; if (age < 0 || age > life) continue;
    const u = age / life, h1 = hash2(i, 1, seed), h2 = hash2(i, 2, seed), h3 = hash2(i, 3, seed), h4 = hash2(i, 4, seed);
    const sx = x + (h1 - 0.5) * w * (1 - 0.3 * u);
    const rise = h * (0.55 + 0.75 * h2) * (u * (1.35 - 0.35 * u)) * (0.6 + 0.4 * power);
    const px = sx + wind * age * (0.35 + 0.9 * u) + Math.sin(age * 7 + h3 * TAU) * w * 0.13 * u;
    const py = y - rise;
    const s = size * (0.55 + 0.7 * h4) * (0.35 + 1.25 * Math.sin(Math.PI * Math.pow(u, 0.6))) * (0.6 + 0.4 * power);
    ctx.globalAlpha = clamp(Math.pow(1 - u, 1.15) * 0.62 * power);
    ctx.drawImage(fireSprite(u * 0.92 + h4 * 0.08), px - s, py - s * 1.25, s * 2, s * 2.5);
  }
  ctx.restore();
}

/* 火星：長壽命、隨風飄遠的亮點。o: w, rate, life, wind, rise, seed, t0, power, spread */
function drawEmbers(ctx, x, y, t, o = {}) {
  const { w = 120, rate = 30, life = 3.2, wind = 0, rise = 220, seed = 0, t0 = -1e9, power = 1, spread = 160 } = o;
  if (power <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const i1 = Math.floor(t * rate), i0 = Math.max(Math.ceil((t - life) * rate), Math.ceil(t0 * rate));
  for (let i = i0; i <= i1; i++) {
    const age = t - i / rate; if (age < 0 || age > life) continue;
    const u = age / life, h1 = hash2(i, 11, seed), h2 = hash2(i, 12, seed), h3 = hash2(i, 13, seed), h4 = hash2(i, 14, seed);
    const pos = (a) => {
      const v = a / life;
      return [x + (h1 - 0.5) * w + wind * a * (0.6 + 0.8 * h2) + Math.sin(a * (2 + h3 * 3) + h4 * TAU) * spread * 0.25 * v + (h3 - 0.5) * spread * v,
        y - rise * (0.4 + 1.1 * h2) * (v * (1.5 - 0.5 * v)) + Math.sin(a * 3.3 + h1 * 9) * 14 * v];
    };
    const p = pos(age), q = pos(Math.max(0, age - 0.045));
    const a = clamp(Math.sin(Math.PI * Math.pow(u, 0.45)) * (0.55 + 0.45 * Math.sin(age * 20 + h4 * 30))) * power;
    const hot = 1 - u;
    ctx.strokeStyle = `rgba(255,${(120 + 110 * hot) | 0},${(30 + 90 * hot * hot) | 0},${a})`;
    ctx.lineWidth = (0.9 + 2.2 * h4) * (0.5 + 0.5 * hot) * (o.scale || 1);
    ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
  }
  ctx.restore();
}

/* 濃煙。o: w, rate, life, wind, rise, seed, t0, power, size, lit(底部被火光染橙 0..1) */
function drawSmoke(ctx, x, y, t, o = {}) {
  const { w = 80, rate = 9, life = 5.5, wind = 0, rise = 380, seed = 0, t0 = -1e9, power = 1, size = 120, lit = 0.6 } = o;
  if (power <= 0) return;
  ctx.save();
  const i1 = Math.floor(t * rate), i0 = Math.max(Math.ceil((t - life) * rate), Math.ceil(t0 * rate));
  for (let i = i0; i <= i1; i++) {
    const age = t - i / rate; if (age < 0 || age > life) continue;
    const u = age / life, h1 = hash2(i, 21, seed), h2 = hash2(i, 22, seed), h3 = hash2(i, 23, seed);
    const px = x + (h1 - 0.5) * w + wind * age * (0.5 + 0.7 * u) + Math.sin(age * 1.3 + h3 * TAU) * 30 * u;
    const py = y - rise * (0.6 + 0.6 * h2) * (u * (1.6 - 0.6 * u));
    const s = size * (0.45 + 1.5 * u) * (0.7 + 0.6 * h3);
    const a = clamp(Math.sin(Math.PI * Math.pow(u, 0.5))) * 0.55 * power;
    ctx.save(); ctx.translate(px, py); ctx.rotate(h1 * TAU + age * (h2 - 0.5) * 0.6);
    ctx.globalAlpha = a;
    ctx.drawImage(smokeSprite(i % 4), -s, -s, s * 2, s * 2);
    if (lit > 0 && u < 0.45) { ctx.globalAlpha = a * lit * (1 - u / 0.45); ctx.drawImage(smokeSprite(i % 4, '#a8431a'), -s, -s, s * 2, s * 2); }
    ctx.restore();
  }
  ctx.restore();
}

/* 一整排火線（遠景的連環船或營寨）：在 [x0,x1] 上分佈火源，ignite(k) 回傳第 k 處的點燃時間 */
function drawFireLine(ctx, x0, x1, y, t, o = {}) {
  const { n = 14, h = 120, w = 50, wind = 0, seed = 0, ignite = () => -1e9, rate = 40, size = 34, jitterY = 6, smoke = true } = o;
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, (k + 0.5 + (hash1(k + seed * 31) - 0.5) * 0.6) / n), yy = y + (hash1(k * 7 + seed) - 0.5) * jitterY, t0 = ignite(k, x);
    if (t < t0) continue;
    if (smoke) drawSmoke(ctx, x, yy - h * 0.5, t, { w, wind: wind * 0.8, seed: seed + k * 3, t0, rise: h * 2.6, size: w * 1.5, rate: 5, power: clamp((t - t0) / 2.5) * (o.smokePower ?? 0.9) });
  }
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, (k + 0.5 + (hash1(k + seed * 31) - 0.5) * 0.6) / n), yy = y + (hash1(k * 7 + seed) - 0.5) * jitterY, t0 = ignite(k, x);
    if (t < t0) continue;
    drawFire(ctx, x, yy, t, { w, h: h * (0.7 + 0.6 * hash1(k * 13 + seed)), wind, seed: seed + k * 5, t0, rate, size, power: o.power ?? 1 });
  }
}

/* 風線：掠過畫面的細長氣流。dir 1 往右 / -1 往左；power 0..1 */
function drawWind(ctx, t, o = {}) {
  const { dir = 1, power = 1, y0 = 80, y1 = H - 200, n = 26, speed = 1500, color = '#dfe8f5', seed = 0 } = o;
  if (power <= 0) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const h1 = hash2(i, 31, seed), h2 = hash2(i, 32, seed), h3 = hash2(i, 33, seed);
    const period = 1.4 + h1 * 2.2, ph = ((t + h2 * period) % period) / period;
    const len = 260 + 520 * h3, span = W + len * 2;
    const head = dir > 0 ? -len + ph * span : W + len - ph * span;
    const y = lerp(y0, y1, hash2(i, 34 + Math.floor((t + h2 * period) / period), seed));
    const a = Math.sin(Math.PI * ph) * (0.1 + 0.2 * h3) * power;
    ctx.strokeStyle = rgba(color, a); ctx.lineWidth = 1 + 2 * h1;
    ctx.beginPath();
    for (let k = 0; k <= 16; k++) {
      const u = k / 16, x = head - dir * len * u, yy = y + Math.sin(u * 5 + t * 2 + i) * 16 * (1 - u) + (u * u) * 24 * (h1 - 0.5);
      if (k === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/* 雨。power 0..1；slant 傾斜（px 每 100px 高） */
function drawRain(ctx, t, o = {}) {
  const { power = 1, n = 380, slant = -28, speed = 1900, color = '#b8c6d8', seed = 0 } = o;
  if (power <= 0) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const h1 = hash2(i, 41, seed), h2 = hash2(i, 42, seed), h3 = hash2(i, 43, seed);
    const depth = 0.35 + 0.65 * h3, len = 26 + 70 * depth;
    const y = ((h2 * (H + 300) + t * speed * depth) % (H + 300)) - 150;
    const x = h1 * (W + 500) - 250 + (y / 100) * slant;
    ctx.strokeStyle = rgba(color, (0.08 + 0.2 * depth) * power); ctx.lineWidth = 0.8 + 1.4 * depth;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (len / 100) * slant, y + len); ctx.stroke();
  }
  ctx.restore();
}

/* 飄落的灰燼／雪。power 0..1 */
function drawAsh(ctx, t, o = {}) {
  const { power = 1, n = 160, color = '#d8d2c8', wind = 40, fall = 60, seed = 0, glow = false } = o;
  if (power <= 0) return;
  ctx.save(); if (glow) ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const h1 = hash2(i, 51, seed), h2 = hash2(i, 52, seed), h3 = hash2(i, 53, seed);
    const depth = 0.3 + 0.7 * h3;
    const y = ((h2 * (H + 80) + t * fall * depth * (glow ? -1 : 1)) % (H + 80) + (H + 80)) % (H + 80) - 40;
    const x = (((h1 * (W + 200) + t * wind * depth + Math.sin(t * (0.6 + h3) + i) * 40) % (W + 200)) + (W + 200)) % (W + 200) - 100;
    ctx.fillStyle = rgba(color, (0.15 + 0.5 * depth) * power * (0.6 + 0.4 * Math.sin(t * 2 + i)));
    ctx.beginPath(); ctx.arc(x, y, 0.8 + 2.2 * depth, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/* 揚塵（騎兵奔馳、敗軍行進）。 */
function drawDust(ctx, x, y, t, o = {}) {
  const { w = 300, rate = 12, life = 2.4, drift = -120, rise = 70, seed = 0, power = 1, size = 70, color = '#8a7a62' } = o;
  if (power <= 0) return;
  ctx.save();
  const i1 = Math.floor(t * rate), i0 = Math.ceil((t - life) * rate);
  for (let i = i0; i <= i1; i++) {
    const age = t - i / rate; if (age < 0 || age > life) continue;
    const u = age / life, h1 = hash2(i, 61, seed), h2 = hash2(i, 62, seed);
    const px = x + (h1 - 0.5) * w + drift * age, py = y - rise * u * (0.5 + h2), s = size * (0.5 + 1.4 * u) * (0.7 + 0.6 * h2);
    ctx.globalAlpha = Math.sin(Math.PI * Math.pow(u, 0.5)) * 0.4 * power;
    ctx.drawImage(smokeSprite(i % 4, color), px - s, py - s * 0.7, s * 2, s * 1.4);
  }
  ctx.restore();
}

/* 全畫面閃光（卡點時的白閃／火光） */
function drawFlash(ctx, amount, color = '#fff6e0') {
  if (amount <= 0.003) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgba(color, clamp(amount)); ctx.fillRect(0, 0, W, H); ctx.restore();
}
