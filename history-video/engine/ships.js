'use strict';
/* 戰船與旗幟的剪影繪製。
 *  louchuan 樓船：曹軍的多層大艦     mengchong 蒙衝鬥艦：東吳的突擊戰船（可載柴草成火船）
 * 船身先畫成帶邊緣光的貼圖快取，旗、槳、燈火每幀另外畫，數十艘同場也很快。 */

function _hullLouchuan(g, s) {
  g.beginPath();
  g.moveTo(-0.52 * s, -0.135 * s);
  g.quadraticCurveTo(-0.5 * s, -0.02 * s, -0.4 * s, 0.035 * s);
  g.lineTo(0.36 * s, 0.035 * s);
  g.quadraticCurveTo(0.5 * s, 0.01 * s, 0.57 * s, -0.175 * s);
  g.lineTo(0.52 * s, -0.128 * s);
  g.quadraticCurveTo(0.47 * s, -0.085 * s, 0.42 * s, -0.085 * s);
  g.lineTo(-0.44 * s, -0.085 * s);
  g.quadraticCurveTo(-0.485 * s, -0.09 * s, -0.52 * s, -0.135 * s);
  g.closePath(); g.fill();
}
function _tier(g, s, x0, x1, yb, hgt, eave = 0.022) {
  const yt = yb - hgt;
  g.fillRect(x0 * s, yt * s, (x1 - x0) * s, hgt * s + 1);
  // 飛簷：兩端上翹的薄屋簷
  g.beginPath();
  g.moveTo((x0 - eave) * s, (yt - 0.016) * s);
  g.quadraticCurveTo((x0 + 0.012) * s, (yt + 0.004) * s, (x0 + 0.05) * s, (yt + 0.002) * s);
  g.lineTo((x1 - 0.05) * s, (yt + 0.002) * s);
  g.quadraticCurveTo((x1 - 0.012) * s, (yt + 0.004) * s, (x1 + eave) * s, (yt - 0.016) * s);
  g.lineTo((x1 + eave * 0.6) * s, (yt + 0.016) * s);
  g.lineTo((x0 - eave * 0.6) * s, (yt + 0.016) * s);
  g.closePath(); g.fill();
  // 垛口
  const n = Math.max(3, Math.round((x1 - x0) / 0.026));
  for (let i = 0; i < n; i++) {
    const x = lerp(x0 + 0.01, x1 - 0.022, i / (n - 1));
    g.fillRect(x * s, (yt - 0.014) * s, 0.012 * s, 0.016 * s);
  }
}
function _shapeLouchuan(g, s, o) {
  _hullLouchuan(g, s);
  // 舷牆與垛口
  g.fillRect(-0.44 * s, -0.108 * s, 0.86 * s, 0.026 * s);
  for (let i = 0; i < 30; i++) g.fillRect((-0.43 + i * 0.0285) * s, -0.122 * s, 0.014 * s, 0.016 * s);
  _tier(g, s, -0.31, 0.27, -0.105, 0.105);
  _tier(g, s, -0.21, 0.17, -0.215, 0.095);
  _tier(g, s, -0.1, 0.07, -0.315, 0.08);
  // 頂層小屋頂
  g.beginPath();
  g.moveTo(-0.135 * s, -0.4 * s); g.quadraticCurveTo(-0.07 * s, -0.412 * s, -0.045 * s, -0.445 * s);
  g.lineTo(0.015 * s, -0.445 * s); g.quadraticCurveTo(0.04 * s, -0.412 * s, 0.105 * s, -0.4 * s);
  g.lineTo(0.08 * s, -0.388 * s); g.lineTo(-0.11 * s, -0.388 * s); g.closePath(); g.fill();
  // 桅杆
  g.fillRect(-0.02 * s, -0.7 * s, 0.009 * s, 0.3 * s);
  g.fillRect(0.3 * s, -0.42 * s, 0.007 * s, 0.33 * s);
  g.fillRect(-0.36 * s, -0.38 * s, 0.007 * s, 0.29 * s);
  // 船首尾的斜撐
  g.beginPath(); g.moveTo(0.3 * s, -0.42 * s); g.lineTo(0.5 * s, -0.13 * s); g.lineTo(0.495 * s, -0.126 * s); g.lineTo(0.3 * s, -0.41 * s); g.fill();
}
function _shapeMengchong(g, s, o) {
  // 船體
  g.beginPath();
  g.moveTo(-0.5 * s, -0.105 * s);
  g.quadraticCurveTo(-0.47 * s, 0.03 * s, -0.36 * s, 0.035 * s);
  g.lineTo(0.3 * s, 0.035 * s);
  g.quadraticCurveTo(0.46 * s, 0.02 * s, 0.58 * s, -0.165 * s);
  g.lineTo(0.52 * s, -0.112 * s);
  g.quadraticCurveTo(0.45 * s, -0.07 * s, 0.38 * s, -0.07 * s);
  g.lineTo(-0.44 * s, -0.07 * s);
  g.quadraticCurveTo(-0.48 * s, -0.075 * s, -0.5 * s, -0.105 * s);
  g.closePath(); g.fill();
  // 蒙背船艙
  g.beginPath();
  g.moveTo(-0.31 * s, -0.068 * s); g.lineTo(-0.285 * s, -0.135 * s);
  g.quadraticCurveTo(-0.05 * s, -0.168 * s, 0.19 * s, -0.135 * s);
  g.lineTo(0.225 * s, -0.068 * s); g.closePath(); g.fill();
  if (o.cargo) { // 火船：堆滿柴草、覆上帷幕
    g.beginPath(); g.moveTo(-0.3 * s, -0.13 * s);
    const r = mulberry32(o.seed || 3);
    for (let i = 0; i <= 12; i++) {
      const x = lerp(-0.3, 0.21, i / 12);
      const bump = 0.05 + 0.045 * Math.sin((i / 12) * Math.PI) + r() * 0.022;
      g.lineTo(x * s, (-0.13 - bump) * s);
    }
    g.lineTo(0.21 * s, -0.13 * s); g.closePath(); g.fill();
  }
  // 桅杆
  g.fillRect(-0.012 * s, -0.74 * s, 0.01 * s, 0.62 * s);
}
/* 蓆帆（硬帆）：sail 0..1 張開程度，belly 風鼓起的方向與幅度 */
function _sail(g, s, sail, belly, colTop, colBot, rib) {
  if (sail <= 0.02) return;
  const top = -0.7 * s, bot = lerp(-0.66, -0.2, sail) * s, wt = 0.13 * s, wb = lerp(0.14, 0.2, sail) * s, cx = -0.007 * s;
  const b = belly * 0.07 * s;
  const lg = g.createLinearGradient(0, top, 0, bot); lg.addColorStop(0, colTop); lg.addColorStop(1, colBot);
  g.fillStyle = lg;
  g.beginPath();
  g.moveTo(cx - wt, top);
  g.lineTo(cx + wt, top);
  g.quadraticCurveTo(cx + (wt + wb) / 2 + b, (top + bot) / 2, cx + wb, bot);
  g.lineTo(cx - wb, bot);
  g.quadraticCurveTo(cx - (wt + wb) / 2 + b, (top + bot) / 2, cx - wt, top);
  g.closePath(); g.fill();
  g.strokeStyle = rib; g.lineWidth = Math.max(1, 0.004 * s);
  const n = 6;
  for (let i = 0; i <= n; i++) {
    const k = i / n, y = lerp(top, bot, k), w = lerp(wt, wb, k), off = b * 4 * k * (1 - k) * 0.5;
    g.beginPath(); g.moveTo(cx - w + off, y); g.lineTo(cx + w + off, y); g.stroke();
  }
}

/* 取得船身貼圖。o: kind, L, body(主體色), rim(邊緣光色), sail, belly, cargo, seed, warm(被火光照亮 0..1) */
function shipSprite(o) {
  const L = Math.round(o.L / 4) * 4;
  const sailQ = Math.round((o.sail || 0) * 4) / 4, bellyQ = Math.round((o.belly || 0) * 2) / 2, warmQ = Math.round((o.warm || 0) * 4) / 4;
  const key = ['ship', o.kind, L, o.body || '', o.rim || '', sailQ, bellyQ, o.cargo ? 1 : 0, o.seed || 0, warmQ].join('|');
  const w = Math.ceil(L * 1.3), h = Math.ceil(L * 0.86), ox = Math.round(L * 0.62), oy = Math.round(L * 0.8);
  const spr = cached(key, w, h, (g) => {
    const mask = makeCanvas(w, h), m = ctxOf(mask);
    m.translate(ox, oy); m.fillStyle = '#fff';
    if (o.kind === 'louchuan') _shapeLouchuan(m, L, o); else _shapeMengchong(m, L, o);
    const body = o.body || '#05070b', rim = o.rim || '#33496b';
    // 邊緣光：亮色剪影往左上偏移墊底，再蓋上主體
    const tint = (color, dx, dy, a = 1) => {
      const c = makeCanvas(w, h), cg = ctxOf(c);
      cg.drawImage(mask, 0, 0); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = color; cg.fillRect(0, 0, w, h);
      g.globalAlpha = a; g.drawImage(c, dx, dy); g.globalAlpha = 1;
    };
    const e = Math.max(1, L / 300);
    tint(rim, -e, -e * 1.2);
    tint(body, 0, 0);
    // 船身由上而下略暗的漸層，增加體積感
    g.save(); g.globalCompositeOperation = 'source-atop';
    const lg = g.createLinearGradient(0, oy - L * 0.7, 0, oy + L * 0.04);
    lg.addColorStop(0, rgba(rim, 0.18)); lg.addColorStop(1, 'rgba(0,0,0,0.25)');
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    if (warmQ > 0) { // 火光從下方照上來
      const wg = g.createLinearGradient(0, oy, 0, oy - L * 0.5);
      wg.addColorStop(0, `rgba(255,120,30,${0.55 * warmQ})`); wg.addColorStop(1, 'rgba(255,120,30,0)');
      g.fillStyle = wg; g.fillRect(0, 0, w, h);
    }
    g.restore();
    if (o.kind === 'mengchong') {
      g.save(); g.translate(ox, oy);
      const sc1 = mix(mix('#3a2a1c', '#c26a2a', warmQ * 0.8), body, 0.35), sc2 = mix(mix('#20160e', '#7a3414', warmQ * 0.8), body, 0.35);
      _sail(g, L, sailQ, bellyQ, rgba(sc1), rgba(sc2), 'rgba(0,0,0,0.55)');
      g.restore();
    }
  });
  return { spr, ox, oy };
}

/* 飄動的旗。x,y 為旗杆頂；len 長、hgt 高；wind -1..1（負值往左飄），0 時下垂 */
function drawFlag(ctx, x, y, len, hgt, t, wind, color, seed = 0, alpha = 1) {
  const n = 10, top = [], bot = [];
  const dir = wind >= 0 ? 1 : -1, w = Math.abs(wind), droop = 1 - clamp(w * 1.4);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const wave = Math.sin(k * 8.5 - t * (5 + w * 6) + seed) * hgt * 0.26 * Math.pow(k, 0.8) * (0.35 + w) + Math.sin(k * 17 - t * 9 + seed * 2) * hgt * 0.07 * k * w;
    const px = x + dir * len * k * (1 - droop * 0.75), py = y + wave + droop * len * 0.75 * k * k;
    top.push([px, py]); bot.push([px - dir * droop * hgt * 0.3 * k, py + hgt * (1 - 0.35 * k)]);
  }
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
  for (const p of top) ctx.lineTo(p[0], p[1]);
  ctx.lineTo((top[n][0] + bot[n][0]) / 2 - dir * len * 0.14, (top[n][1] + bot[n][1]) / 2);   // 燕尾
  for (let i = n; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

/* 畫一艘船。x,y 是水線中心。o: kind, L, dir(1 朝右 / -1 朝左), t, wind, flag(旗色), lights(0..1 艙內燈火),
 * body, rim, sail, belly, cargo, warm, bob(隨波起伏幅度), seed, oars */
function drawShip(ctx, x, y, o) {
  const L = o.L, dir = o.dir || 1, t = o.t || 0, seed = o.seed || 0;
  const bob = (o.bob ?? 1) * (Math.sin(t * 1.1 + seed * 1.7) * L * 0.006);
  const tilt = (o.bob ?? 1) * Math.sin(t * 0.8 + seed * 2.3) * 0.012;
  const { spr, ox, oy } = shipSprite(o);
  ctx.save();
  ctx.translate(x, y + bob); ctx.rotate(tilt); ctx.scale(dir, 1);
  if (o.reflect) { ctx.save(); ctx.globalAlpha = (o.alpha ?? 1) * o.reflect; ctx.scale(1, -0.5); ctx.drawImage(spr, -ox, -oy + L * 0.035 / 0.5 * 0); ctx.restore(); }
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.drawImage(spr, -ox, -oy);
  const wind = (o.wind ?? 0.6) * dir;   // 已經鏡射過，所以把風向換到船的座標
  if (o.flag) {
    if (o.kind === 'louchuan') {
      drawFlag(ctx, -0.016 * L, -0.7 * L, 0.13 * L, 0.045 * L, t, wind, o.flag, seed);
      drawFlag(ctx, 0.303 * L, -0.42 * L, 0.075 * L, 0.03 * L, t, wind, o.flag, seed + 2);
      drawFlag(ctx, -0.357 * L, -0.38 * L, 0.075 * L, 0.03 * L, t, wind, o.flag, seed + 4);
    } else {
      drawFlag(ctx, -0.007 * L, -0.74 * L, 0.12 * L, 0.04 * L, t, wind, o.flag, seed);
    }
  }
  if (o.lights > 0) { // 艙內燈火
    ctx.globalCompositeOperation = 'lighter';
    const gl = glowSprite('#ffb45a', 64, 2);
    const pts = o.kind === 'louchuan'
      ? [[-0.22, -0.15], [-0.08, -0.15], [0.06, -0.15], [0.19, -0.15], [-0.13, -0.255], [0.0, -0.255], [0.1, -0.255], [-0.02, -0.35]]
      : [[-0.14, -0.1], [0.06, -0.1]];
    pts.forEach((p, i) => {
      const fl = 0.7 + 0.3 * Math.sin(t * (5 + i) + seed + i * 2.1);
      const r = L * 0.02 * (1 + 0.2 * fl);
      ctx.globalAlpha = o.lights * fl * (o.alpha ?? 1);
      ctx.drawImage(gl, p[0] * L - r * 1.6, p[1] * L - r * 1.6, r * 3.2, r * 3.2);
      ctx.globalAlpha = o.lights * (o.alpha ?? 1);
      ctx.fillStyle = '#ffd89a'; ctx.fillRect(p[0] * L - L * 0.004, p[1] * L - L * 0.006, L * 0.008, L * 0.012);
    });
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

/* 把兩艘船首尾用鐵索連起來（連環船）。progress 0..1 是鎖鏈畫出的進度 */
function drawChain(ctx, x1, y1, x2, y2, progress, color = '#8f8a80') {
  if (progress <= 0) return;
  const n = 14, sag = Math.abs(x2 - x1) * 0.12;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.setLineDash([7, 4]);
  ctx.beginPath();
  for (let i = 0; i <= n * progress; i++) {
    const k = i / n, x = lerp(x1, x2, k), y = lerp(y1, y2, k) + Math.sin(k * Math.PI) * sag;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke(); ctx.restore();
}
