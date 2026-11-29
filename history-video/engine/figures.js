'use strict';
/* 人物與軍隊的剪影。人物一律用背影、側影或遠景表現，不畫臉部特寫。 */

/* 披風立像（背影）。(x,y) 腳底中心，h 身高。
 * o: t, wind(-1..1 披風飄向), hat('guan' 束髮冠 | 'helmet' 頭盔 | 'jin' 綸巾), body, rim, rimDir, sword, fan, spear, alpha, lean, detail */
function drawFigure(ctx, x, y, h, o = {}) {
  const t = o.t || 0, wind = o.wind ?? 0.5, dir = wind >= 0 ? 1 : -1, w = Math.abs(wind), seed = o.seed || 0;
  const body = o.body || '#05070b', rim = o.rim || '#3a5278';
  const sway = Math.sin(t * 1.3 + seed) * 0.004 * h;
  const up = -dir, dn = dir;                                             // 上風側、下風側
  const A = [up * 0.21 * h, -0.02 * h], B = [dn * (0.21 + 0.5 * w) * h, (-0.02 - 0.08 * w) * h];
  const hem = (k) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k) + Math.sin(k * 6.5 - t * (3 + 4 * w) + seed) * 0.024 * h * (0.4 + w) * k - Math.abs(Math.sin(k * Math.PI * 3)) * 0.01 * h];
  const path = () => {
    const g = ctx;
    g.beginPath();
    // 披風：自雙肩垂下，下襬被風吹向下風側
    g.moveTo(up * 0.05 * h, -0.85 * h);
    g.quadraticCurveTo(up * 0.17 * h, -0.845 * h, up * 0.205 * h, -0.765 * h);
    g.quadraticCurveTo(up * 0.25 * h, -0.45 * h, A[0], A[1]);
    for (let i = 1; i <= 12; i++) { const p = hem(i / 12); g.lineTo(p[0], p[1]); }
    g.quadraticCurveTo(dn * (0.25 + 0.3 * w) * h, -0.42 * h, dn * 0.205 * h, -0.765 * h);
    g.quadraticCurveTo(dn * 0.17 * h, -0.845 * h, dn * 0.05 * h, -0.85 * h);
    g.closePath();
    // 高領，包住後頸
    g.moveTo(-0.082 * h, -0.8 * h); g.quadraticCurveTo(-0.066 * h, -0.87 * h, -0.032 * h, -0.892 * h);
    g.lineTo(0.032 * h, -0.892 * h); g.quadraticCurveTo(0.066 * h, -0.87 * h, 0.082 * h, -0.8 * h); g.closePath();
    // 頭
    g.moveTo(0.049 * h, -0.918 * h); g.ellipse(0, -0.918 * h, 0.049 * h, 0.058 * h, 0, 0, TAU);
    if (o.hat === 'helmet') {
      g.moveTo(-0.058 * h, -0.908 * h);
      g.quadraticCurveTo(-0.063 * h, -0.99 * h, 0, -0.997 * h); g.quadraticCurveTo(0.063 * h, -0.99 * h, 0.058 * h, -0.908 * h);
      g.lineTo(0.073 * h, -0.85 * h); g.lineTo(-0.073 * h, -0.85 * h); g.closePath();          // 護頸
      g.moveTo(-0.014 * h, -0.992 * h); g.lineTo(0, -1.04 * h); g.lineTo(0.014 * h, -0.992 * h); g.closePath();   // 盔尖
      g.moveTo(0.222 * h, -0.772 * h); g.ellipse(0.182 * h, -0.772 * h, 0.04 * h, 0.024 * h, 0.3, 0, TAU);        // 肩甲
      g.moveTo(-0.142 * h, -0.772 * h); g.ellipse(-0.182 * h, -0.772 * h, 0.04 * h, 0.024 * h, -0.3, 0, TAU);
    } else if (o.hat === 'jin') {
      g.moveTo(-0.055 * h, -0.932 * h); g.quadraticCurveTo(-0.062 * h, -1.0 * h, 0, -1.004 * h);
      g.quadraticCurveTo(0.062 * h, -1.0 * h, 0.055 * h, -0.932 * h); g.closePath();               // 綸巾
      g.moveTo(0.024 * h, -1.004 * h); g.ellipse(0, -1.004 * h, 0.024 * h, 0.015 * h, 0, 0, TAU);    // 巾頂的結
    } else {
      g.moveTo(0.025 * h, -0.988 * h); g.ellipse(0, -0.988 * h, 0.025 * h, 0.022 * h, 0, 0, TAU);                                   // 髮髻
      g.moveTo(-0.017 * h, -1.0 * h); g.lineTo(-0.011 * h, -1.046 * h); g.lineTo(0.011 * h, -1.046 * h); g.lineTo(0.017 * h, -1.0 * h); g.closePath();   // 小冠
      g.rect(-0.031 * h, -0.992 * h, 0.062 * h, 0.0045 * h);                                        // 簪
    }
  };
  ctx.save(); ctx.translate(x + sway, y); if (o.lean) ctx.rotate(o.lean); ctx.globalAlpha *= o.alpha ?? 1;
  const e = Math.max(1.2, h / 240);
  ctx.save(); ctx.translate(-e * (o.rimDir ?? 1), -e * 0.8); ctx.fillStyle = rim; path(); ctx.fill(); ctx.restore();
  ctx.fillStyle = body; path(); ctx.fill();
  if (o.detail !== false && h > 200) { // 披風的摺痕
    ctx.strokeStyle = rgba(rim, 0.3); ctx.lineWidth = Math.max(1, h / 420); ctx.lineCap = 'round';
    [0.2, 0.4, 0.6, 0.8].forEach((k, i) => {
      const p = hem(k), xs = lerp(up * 0.13, dn * 0.13, k) * h;
      ctx.beginPath(); ctx.moveTo(xs, -0.72 * h); ctx.quadraticCurveTo(lerp(xs, p[0], 0.55) + dn * 0.03 * h * w, -0.38 * h, p[0], p[1] - 0.05 * h); ctx.stroke();
    });
    ctx.strokeStyle = rgba(rim, 0.38); ctx.beginPath(); ctx.moveTo(-0.06 * h, -0.845 * h); ctx.quadraticCurveTo(0, -0.8 * h, 0.06 * h, -0.845 * h); ctx.stroke();
  }
  if (o.hat === 'helmet') drawFlag(ctx, 0, -1.04 * h, 0.11 * h, 0.034 * h, t, wind, o.plume || '#8f1f18', seed + 9);
  if (o.hat === 'jin') { drawFlag(ctx, 0.01 * h, -0.955 * h, 0.2 * h, 0.009 * h, t, wind, body, seed + 5); drawFlag(ctx, -0.01 * h, -0.945 * h, 0.16 * h, 0.008 * h, t + 0.4, wind, body, seed + 8); }
  if (o.hat !== 'helmet' && o.hat !== 'jin') { ctx.fillStyle = body; ctx.fillRect(-0.045 * h, -0.965 * h, 0.006 * h, 0.1 * h); ctx.fillRect(0.039 * h, -0.965 * h, 0.006 * h, 0.1 * h); }   // 冠纓
  if (o.sword) { // 腰間佩劍
    ctx.strokeStyle = body; ctx.lineWidth = 0.02 * h; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(up * 0.12 * h, -0.5 * h); ctx.lineTo(up * 0.36 * h, -0.3 * h); ctx.stroke();
    ctx.strokeStyle = rim; ctx.lineWidth = 0.005 * h; ctx.beginPath(); ctx.moveTo(up * 0.12 * h, -0.512 * h); ctx.lineTo(up * 0.36 * h, -0.312 * h); ctx.stroke();
  }
  if (o.spear) { // 手持長矛
    ctx.strokeStyle = body; ctx.lineWidth = 0.016 * h; ctx.lineCap = 'butt';
    const sx = up * 0.25 * h; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + 0.02 * h, -1.32 * h); ctx.stroke();
    ctx.fillStyle = rim; ctx.beginPath(); ctx.moveTo(sx + 0.02 * h, -1.42 * h); ctx.lineTo(sx + 0.04 * h, -1.31 * h); ctx.lineTo(sx, -1.31 * h); ctx.closePath(); ctx.fill();
  }
  if (o.fan) { // 羽扇：從身側露出的扇面
    ctx.save(); ctx.translate(up * 0.24 * h, -0.56 * h); ctx.rotate(up * 0.45);
    ctx.fillStyle = rim; ctx.beginPath(); ctx.ellipse(-0.004 * h, -0.004 * h, 0.066 * h, 0.105 * h, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 0.066 * h, 0.105 * h, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = rgba(rim, 0.5); ctx.lineWidth = Math.max(1, h / 500);
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 0.1 * h); ctx.lineTo(i * 0.024 * h, -0.09 * h); ctx.stroke(); }
    ctx.fillStyle = body; ctx.fillRect(-0.006 * h, 0.09 * h, 0.012 * h, 0.09 * h);
    ctx.restore();
  }
  ctx.restore();
}

/* 一排持矛士兵（遠景）。從 x0 到 x1，腳底在 y，身高約 h。o: t, seed, body, rim, flags(旗色), density, march(步伐擺動) */
function drawSoldiers(ctx, x0, x1, y, h, o = {}) {
  const t = o.t || 0, seed = o.seed || 0, body = o.body || '#05070b', rim = o.rim || null;
  const gap = h * (o.density ?? 0.42), n = Math.max(1, Math.floor((x1 - x0) / gap));
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  for (let pass = 0; pass < (rim ? 2 : 1); pass++) {
    ctx.fillStyle = pass === 0 && rim ? rim : body; ctx.strokeStyle = ctx.fillStyle;
    const off = pass === 0 && rim ? -1.2 : 0;
    for (let i = 0; i < n; i++) {
      const r1 = hash2(i, 71, seed), r2 = hash2(i, 72, seed), r3 = hash2(i, 73, seed);
      const hh = h * (0.88 + 0.22 * r1), x = x0 + (i + 0.5 + (r2 - 0.5) * 0.5) * gap + off;
      const bobY = (o.march ? Math.abs(Math.sin(t * 5 + r3 * TAU)) * h * 0.03 : 0), yy = y - bobY + off;
      ctx.beginPath();
      ctx.ellipse(x, yy - hh * 0.9, hh * 0.085, hh * 0.1, 0, 0, TAU);
      ctx.moveTo(x - hh * 0.17, yy - hh * 0.78); ctx.lineTo(x + hh * 0.17, yy - hh * 0.78); ctx.lineTo(x + hh * 0.2, yy); ctx.lineTo(x - hh * 0.2, yy); ctx.closePath();
      ctx.fill();
      if (r3 > (o.spearRatio ?? 0.25)) { ctx.lineWidth = Math.max(1, hh * 0.028); ctx.beginPath(); ctx.moveTo(x + hh * 0.2, yy - hh * 0.15); ctx.lineTo(x + hh * 0.26 + (r1 - 0.5) * hh * 0.1, yy - hh * 1.55); ctx.stroke(); }
    }
  }
  if (o.flags) for (let i = 0; i < n; i += 5 + (hash1(i + seed) * 4 | 0)) {
    const x = x0 + (i + 0.5) * gap, hh = h * 2.1;
    ctx.fillStyle = body; ctx.fillRect(x, y - hh, Math.max(1.5, h * 0.03), hh);
    drawFlag(ctx, x, y - hh, h * 0.75, h * 0.4, t, o.wind ?? 0.5, o.flags, seed + i);
  }
  ctx.restore();
}

/* 奔馬與騎士（側影，朝右）。(x,y) 為馬蹄著地的基準點，s 為馬身長。phase 由時間決定四蹄相位 */
function drawRider(ctx, x, y, s, o = {}) {
  const t = o.t || 0, ph = (t * (o.gait ?? 2.6) + (o.seed || 0) * 0.37) % 1, a = o.stand ? Math.sin(t * 1.4) * 0.25 : ph * TAU;
  const body = o.body || '#05070b', dir = o.dir || 1;
  const bob = o.stand ? 0 : Math.sin(a * 2) * s * 0.025, pitch = o.stand ? 0 : Math.sin(a) * 0.05;
  ctx.save(); ctx.translate(x, y - s * 0.42 + bob); ctx.scale(dir, 1); ctx.rotate(pitch); ctx.globalAlpha *= o.alpha ?? 1;
  ctx.fillStyle = body; ctx.strokeStyle = body; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // 四肢：前後腿各兩條，以相位擺動；每條腿兩節
  const leg = (hx, hy, swing, lift, len) => {
    const th = Math.sin(swing) * 0.95, k = Math.max(0, Math.sin(swing + 1.2)) * lift;
    const kx = hx + Math.sin(th) * len * 0.52, ky = hy + Math.cos(th) * len * 0.52;
    const fx = kx + Math.sin(th - 0.5 - k * 1.5) * len * 0.56, fy = ky + Math.cos(th - 0.5 - k * 1.5) * len * 0.56;
    ctx.lineWidth = s * 0.055; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.lineWidth = s * 0.034; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
  };
  if (o.stand) { leg(-0.3 * s, 0.03 * s, -0.16, 0, 0.44 * s); leg(-0.25 * s, 0.03 * s, 0.1, 0, 0.44 * s); leg(0.28 * s, 0.05 * s, -0.06, 0, 0.42 * s); leg(0.23 * s, 0.05 * s, 0.2, 0, 0.42 * s); }
  else { leg(-0.3 * s, 0.03 * s, a, 0.9, 0.44 * s); leg(-0.26 * s, 0.03 * s, a + 0.7, 0.9, 0.44 * s); leg(0.28 * s, 0.05 * s, a + Math.PI, 0.9, 0.42 * s); leg(0.24 * s, 0.05 * s, a + Math.PI + 0.7, 0.9, 0.42 * s); }
  // 軀幹
  ctx.beginPath();
  ctx.moveTo(-0.4 * s, -0.06 * s);
  ctx.quadraticCurveTo(-0.38 * s, -0.2 * s, -0.2 * s, -0.19 * s);
  ctx.quadraticCurveTo(0.05 * s, -0.15 * s, 0.24 * s, -0.2 * s);
  ctx.quadraticCurveTo(0.34 * s, -0.24 * s, 0.4 * s, -0.42 * s);      // 頸背
  ctx.lineTo(0.5 * s, -0.5 * s);                                        // 耳
  ctx.lineTo(0.5 * s, -0.44 * s);
  ctx.quadraticCurveTo(0.62 * s, -0.36 * s, 0.66 * s, -0.25 * s);     // 鼻樑
  ctx.lineTo(0.6 * s, -0.22 * s);
  ctx.quadraticCurveTo(0.52 * s, -0.3 * s, 0.47 * s, -0.27 * s);      // 下顎
  ctx.quadraticCurveTo(0.42 * s, -0.12 * s, 0.34 * s, 0.02 * s);      // 胸
  ctx.quadraticCurveTo(0.2 * s, 0.13 * s, 0.0 * s, 0.1 * s);          // 腹
  ctx.quadraticCurveTo(-0.25 * s, 0.1 * s, -0.36 * s, 0.07 * s);
  ctx.closePath(); ctx.fill();
  // 尾與鬃
  ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(-0.39 * s, -0.12 * s);
  ctx.quadraticCurveTo(-0.56 * s, -0.2 * s + Math.sin(a) * s * 0.04, -0.68 * s, -0.04 * s + Math.sin(a + 1) * s * 0.07); ctx.stroke();
  ctx.lineWidth = s * 0.03; for (let i = 0; i < 4; i++) { const k = i / 3; ctx.beginPath(); ctx.moveTo(lerp(0.26, 0.4, k) * s, lerp(-0.21, -0.42, k) * s); ctx.lineTo(lerp(0.17, 0.3, k) * s, lerp(-0.27, -0.47, k) * s + Math.sin(a + i) * s * 0.02); ctx.stroke(); }
  // 騎士：前傾的身體、頭盔、披風
  ctx.beginPath();
  ctx.moveTo(-0.1 * s, -0.17 * s); ctx.lineTo(0.02 * s, -0.48 * s); ctx.lineTo(0.14 * s, -0.5 * s); ctx.lineTo(0.12 * s, -0.17 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.1 * s, -0.56 * s, 0.05 * s, 0.058 * s, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.06 * s, -0.6 * s); ctx.lineTo(0.1 * s, -0.66 * s); ctx.lineTo(0.15 * s, -0.6 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.02 * s, -0.47 * s);                    // 披風向後飄
  ctx.quadraticCurveTo(-0.2 * s, -0.5 * s + Math.sin(a * 2) * s * 0.03, -0.42 * s, -0.36 * s + Math.sin(a * 2 + 1) * s * 0.05);
  ctx.quadraticCurveTo(-0.2 * s, -0.3 * s, -0.08 * s, -0.2 * s); ctx.closePath(); ctx.fill();
  if (o.spear === 'level') { ctx.lineWidth = s * 0.022; ctx.beginPath(); ctx.moveTo(-0.62 * s, -0.4 * s); ctx.lineTo(0.86 * s, -0.44 * s); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0.86 * s, -0.47 * s); ctx.lineTo(1.0 * s, -0.445 * s); ctx.lineTo(0.86 * s, -0.41 * s); ctx.closePath(); ctx.fill(); }
  else if (o.spear !== false) { ctx.lineWidth = s * 0.018; ctx.beginPath(); ctx.moveTo(-0.16 * s, -0.24 * s); ctx.lineTo(0.62 * s, -0.62 * s); ctx.stroke(); }
  if (o.flag) drawFlag(ctx, -0.02 * s, -0.86 * s, 0.3 * s, 0.13 * s, t, -0.9, o.flag, o.seed || 0);
  if (o.flag) { ctx.lineWidth = s * 0.016; ctx.beginPath(); ctx.moveTo(-0.02 * s, -0.4 * s); ctx.lineTo(-0.02 * s, -0.86 * s); ctx.stroke(); }
  ctx.restore();
}

/* 營寨：柵欄、帳篷、望樓、旗（側影）。從 x0 到 x1，地面在 y。o: seed, body, rim, flag, t, wind, scale */
function drawCamp(ctx, x0, x1, y, o = {}) {
  const seed = o.seed || 0, s = o.scale || 1, body = o.body || '#05070b', t = o.t || 0;
  ctx.save(); ctx.fillStyle = body; ctx.strokeStyle = body; ctx.globalAlpha *= o.alpha ?? 1;
  // 木柵
  for (let x = x0; x < x1; x += 9 * s) { const hh = (26 + hash1((x | 0) + seed) * 10) * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - hh); ctx.lineTo(x + 3.5 * s, y - hh - 6 * s); ctx.lineTo(x + 7 * s, y - hh); ctx.lineTo(x + 7 * s, y); ctx.fill(); }
  // 帳篷與望樓
  const n = Math.floor((x1 - x0) / (120 * s));
  for (let i = 0; i < n; i++) {
    const cx = x0 + (i + 0.5 + (hash2(i, 81, seed) - 0.5) * 0.5) * ((x1 - x0) / n), r = hash2(i, 82, seed);
    if (r < 0.28) { // 望樓
      const hh = (130 + r * 160) * s, w = 34 * s;
      ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(cx - w * 0.5, y); ctx.lineTo(cx - w * 0.36, y - hh); ctx.moveTo(cx + w * 0.5, y); ctx.lineTo(cx + w * 0.36, y - hh);
      ctx.moveTo(cx - w * 0.5, y - hh * 0.3); ctx.lineTo(cx + w * 0.44, y - hh * 0.62); ctx.moveTo(cx + w * 0.5, y - hh * 0.3); ctx.lineTo(cx - w * 0.44, y - hh * 0.62); ctx.stroke();
      ctx.fillRect(cx - w * 0.6, y - hh - 26 * s, w * 1.2, 26 * s);
      ctx.beginPath(); ctx.moveTo(cx - w * 0.85, y - hh - 24 * s); ctx.lineTo(cx, y - hh - 52 * s); ctx.lineTo(cx + w * 0.85, y - hh - 24 * s); ctx.closePath(); ctx.fill();
      if (o.flag) { ctx.fillRect(cx - 1.5 * s, y - hh - 96 * s, 3 * s, 46 * s); drawFlag(ctx, cx, y - hh - 96 * s, 46 * s, 20 * s, t, o.wind ?? 0.5, o.flag, seed + i); }
    } else { // 帳篷
      const w = (70 + r * 60) * s, hh = (46 + r * 30) * s;
      ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx - w * 0.3, y - hh * 0.75, cx, y - hh); ctx.quadraticCurveTo(cx + w * 0.3, y - hh * 0.75, cx + w / 2, y); ctx.closePath(); ctx.fill();
      ctx.fillRect(cx - 1.2 * s, y - hh - 14 * s, 2.4 * s, 16 * s);
    }
  }
  ctx.restore();
}

/* 行人（側影）。ph 步伐相位；o: lean 前傾, staff 拄杖, pack 背包袱, pole 挑擔, hat 斗笠 */
function _walker(g, x, y, hh, ph, dir, o = {}) {
  const sw = Math.sin(ph) * 0.17 * hh, lean = dir * (o.lean ?? 0.06) * hh, bob = Math.abs(Math.cos(ph)) * hh * 0.025;
  y -= bob;
  g.lineWidth = hh * 0.085; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y - hh * 0.42); g.lineTo(x + sw, y + bob); g.moveTo(x, y - hh * 0.42); g.lineTo(x - sw, y + bob); g.stroke();
  g.beginPath(); g.moveTo(x - hh * 0.14, y - hh * 0.34); g.lineTo(x - hh * 0.1 + lean, y - hh * 0.8); g.lineTo(x + hh * 0.1 + lean, y - hh * 0.8); g.lineTo(x + hh * 0.15, y - hh * 0.34); g.closePath(); g.fill();
  g.beginPath(); g.arc(x + lean * 1.3, y - hh * 0.89, hh * 0.085, 0, TAU); g.fill();
  if (o.hat) { g.beginPath(); g.moveTo(x + lean * 1.3 - hh * 0.17, y - hh * 0.93); g.lineTo(x + lean * 1.3, y - hh * 1.04); g.lineTo(x + lean * 1.3 + hh * 0.17, y - hh * 0.93); g.closePath(); g.fill(); }
  if (o.pack) { g.beginPath(); g.ellipse(x - dir * hh * 0.13 + lean, y - hh * 0.66, hh * 0.11, hh * 0.15, 0, 0, TAU); g.fill(); }
  if (o.staff) { g.lineWidth = hh * 0.03; g.beginPath(); g.moveTo(x + dir * hh * 0.24 + sw * 0.5, y + bob); g.lineTo(x + dir * hh * 0.2 + lean, y - hh * 0.92); g.stroke(); }
  if (o.pole) { g.lineWidth = hh * 0.028; g.beginPath(); g.moveTo(x - hh * 0.42, y - hh * 0.76); g.lineTo(x + hh * 0.42, y - hh * 0.8); g.stroke();
    for (const s of [-1, 1]) { g.lineWidth = hh * 0.015; g.beginPath(); g.moveTo(x + s * hh * 0.4, y - hh * 0.78); g.lineTo(x + s * hh * 0.4, y - hh * 0.5); g.stroke(); g.beginPath(); g.ellipse(x + s * hh * 0.4, y - hh * 0.42, hh * 0.1, hh * 0.09, 0, 0, TAU); g.fill(); } }
}
/* 兩輪篷車，前面由牛拉。s 車長；dist 已行進距離（讓輪子轉動） */
function _cart(g, x, y, s, dist, dir, t) {
  const R = s * 0.2, rot = (-dir * dist) / R;
  g.lineWidth = s * 0.028;
  g.beginPath(); g.arc(x, y - R, R, 0, TAU); g.stroke();
  for (let i = 0; i < 4; i++) { const a = rot + (i * Math.PI) / 4; g.beginPath(); g.moveTo(x - Math.cos(a) * R, y - R - Math.sin(a) * R); g.lineTo(x + Math.cos(a) * R, y - R + Math.sin(a) * R); g.stroke(); }
  g.fillRect(x - s * 0.36, y - R * 2 - s * 0.05, s * 0.72, s * 0.16);
  g.beginPath(); g.moveTo(x - s * 0.34, y - R * 2 - s * 0.04); g.quadraticCurveTo(x - s * 0.3, y - R * 2 - s * 0.42, x, y - R * 2 - s * 0.44); g.quadraticCurveTo(x + s * 0.3, y - R * 2 - s * 0.42, x + s * 0.34, y - R * 2 - s * 0.04); g.closePath(); g.fill();
  g.lineWidth = s * 0.024; g.beginPath(); g.moveTo(x + dir * s * 0.34, y - R * 1.7); g.lineTo(x + dir * s * 0.95, y - R * 1.55); g.stroke();
  // 牛
  const ox = x + dir * s * 0.82, ph = dist / (s * 0.16);
  g.beginPath(); g.ellipse(ox, y - s * 0.24, s * 0.24, s * 0.125, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(ox + dir * s * 0.27, y - s * 0.27, s * 0.085, s * 0.07, dir * 0.4, 0, TAU); g.fill();
  g.lineWidth = s * 0.02; g.beginPath(); g.moveTo(ox + dir * s * 0.28, y - s * 0.33); g.quadraticCurveTo(ox + dir * s * 0.36, y - s * 0.42, ox + dir * s * 0.3, y - s * 0.45); g.stroke();
  g.lineWidth = s * 0.045; g.lineCap = 'round';
  for (const [lx, o] of [[-0.16, 0], [-0.1, 1.6], [0.12, 3.1], [0.18, 4.7]]) { const sw = Math.sin(ph + o) * s * 0.06; g.beginPath(); g.moveTo(ox + lx * s, y - s * 0.16); g.lineTo(ox + lx * s + sw, y); g.stroke(); }
}
/* 逃難的隊伍：行人、挑擔、拄杖的老人、小孩、牛車。從 x0 到 x1，地面 y，成人身高約 h。
 * o: t, dir(-1 往左), speed(px/s), seed, body, alpha, density */
function drawRefugees(ctx, x0, x1, y, h, o = {}) {
  const t = o.t || 0, dir = o.dir || -1, speed = o.speed ?? 18, seed = o.seed || 0, span = x1 - x0;
  const gap = h * (o.density ?? 0.62), n = Math.ceil(span / gap) + 2, dist = t * speed;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.fillStyle = o.body || '#0b0708'; ctx.strokeStyle = ctx.fillStyle;
  for (let i = 0; i < n; i++) {
    const slot = Math.floor((i * gap - dir * dist) / (n * gap));               // 讓隊伍循環不斷
    const id = i + slot * n, r1 = hash2(id, 91, seed), r2 = hash2(id, 92, seed), r3 = hash2(id, 93, seed);
    const x = x0 + ((((i * gap + dir * dist) % (n * gap)) + n * gap) % (n * gap)) - gap, yy = y + (r3 - 0.5) * h * 0.1;
    if (r1 < 0.14) _cart(ctx, x, yy, h * 1.5, dist + i * 37, dir, t);
    else if (r1 < 0.3) { _walker(ctx, x, yy, h * (0.9 + r2 * 0.2), dist / (h * 0.11) + r3 * 9, dir, { pack: true, lean: 0.1 }); _walker(ctx, x + dir * h * 0.3, yy, h * (0.45 + r2 * 0.15), dist / (h * 0.06) + r2 * 5, dir, {}); }
    else _walker(ctx, x, yy, h * (0.86 + r2 * 0.26), dist / (h * 0.11) + r3 * 9, dir, { staff: r2 < 0.22, pack: r2 > 0.55 && r2 < 0.8, pole: r2 > 0.86, hat: r3 < 0.3, lean: 0.05 + r3 * 0.08 });
  }
  ctx.restore();
}
/* 前景的草叢剪影 */
function drawGrass(ctx, y, t, o = {}) {
  const seed = o.seed || 0, n = o.n || 150, hgt = o.h || 60;
  ctx.save(); ctx.fillStyle = o.color || '#030303'; ctx.globalAlpha *= o.alpha ?? 1;
  for (let i = 0; i < n; i++) {
    const x = hash2(i, 95, seed) * (W + 80) - 40 - (((o.camX || 0) * 1.4) % 40), hh = hgt * (0.4 + hash2(i, 96, seed)), sw = Math.sin(t * 1.6 + i) * hh * 0.14 + (o.wind || 0) * hh * 0.3;
    ctx.beginPath(); ctx.moveTo(x - hh * 0.07, y); ctx.quadraticCurveTo(x + sw * 0.4, y - hh * 0.6, x + sw, y - hh); ctx.quadraticCurveTo(x + sw * 0.5, y - hh * 0.5, x + hh * 0.07, y); ctx.closePath(); ctx.fill();
  }
  ctx.fillRect(0, y - 2, W, H - y + 2);
  ctx.restore();
}
