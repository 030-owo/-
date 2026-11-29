'use strict';
/* 第四章〈隔江對峙〉：初戰、曹營疾疫、隔江對峙、連環船、黃蓋獻計、詐降書、備火船、等風。
 * 鏡頭：A 示意圖（初戰）→ B 病營 → C 示意圖（對峙）→ D 連環船 → E 黃蓋與原話 → F 示意圖（火攻、詐降書）→ G 火船圖解 → H 靜夜待風 */
(() => {
  let K = null, FLT = null;
  const keys = (sc) => {
    if (K) return K;
    K = { c0: sc.start + sc.card, tB: LS('d2') - 0.2, tC: LS('d3') - 0.2, tD: LS('d4') - 0.2, tE: LS('d5') - 0.2, tF: LS('d7') - 0.2, tG: LS('d9') - 0.2, tH: LS('d10') - 0.3 };
    FLT = makeFleet(404, [{ y: 8, L: 150, n: 12, jy: 6, kind: 'mengchong' }, { y: 62, L: 270, n: 6, jy: 10, kind: 'mengchong' }], -100, W + 200);
    return K;
  };

  function shotA(ctx, t, sc, k) {
    const tC = wordTime('d1', '相遇') - 0.4, c = inv(tC, tC + 3.4, t) * 1.25;
    withCam(ctx, { x: 960, y: 540, zoom: lerp(1.14, 1.0, ease.out3(inv(k.c0 - 0.6, k.c0 + 2.2, t))) }, () => drawField(ctx, t, { labels: 1, clash: c, noFireFleet: true }));
    drawTag(ctx, W / 2, FIELD.yc(960) - 150, '初一交戰　曹軍敗退', { t: t - (wordTime('d1', '吃了虧') - 0.5), size: 46, fam: 'kai', bg: '#4a1410' });
    drawSubBand(ctx, 0.42);
  }

  function shotB(ctx, t, k) {
    const tl = t - k.tB;
    withCam(ctx, { x: 960 + tl * 6.5, y: 540, zoom: 1.05 }, () => {
      drawStage(ctx, t, { pal: 'rain', horizon: 800, seed: 14, sun: false, camX: tl * 10 });
      drawCamp(ctx, -80, W + 140, 806, { seed: 3, scale: 1.7, body: '#0a0d0f', flag: '#161c20', wind: 0.04, t });
      for (const x of [420, 1050, 1560]) drawSmoke(ctx, x, 790, t, { w: 14, rate: 4, life: 5, wind: 14, rise: 300, seed: x, t0: -99, size: 60, lit: 0, power: 0.5 });
      ctx.fillStyle = '#07090b';
      const sit = (x, y, s) => { ctx.beginPath(); ctx.arc(x, y - 44 * s, 11 * s, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 20 * s, y); ctx.quadraticCurveTo(x - 16 * s, y - 38 * s, x + 2 * s, y - 36 * s); ctx.lineTo(x + 30 * s, y); ctx.closePath(); ctx.fill(); };
      const lie = (x, y, s) => { ctx.beginPath(); ctx.ellipse(x, y - 9 * s, 44 * s, 10 * s, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x - 50 * s, y - 12 * s, 10 * s, 0, TAU); ctx.fill(); };
      sit(300, 814, 1.6); lie(520, 818, 1.6); sit(760, 814, 1.5); lie(1180, 820, 1.7); sit(1380, 814, 1.6); lie(1700, 818, 1.6); sit(980, 814, 1.4);
      drawGrass(ctx, 1060, t, { seed: 4, h: 70, color: '#050708' });
    });
    drawRain(ctx, t, { power: 0.55, slant: -16 });
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(150,172,120,0.4)'; ctx.fillRect(0, 0, W, H); ctx.restore();
    const tw = wordTime('d2', '瘟疫') - 0.25;
    drawTextStagger(ctx, { text: '疾疫', fam: 'brush', size: 250, weight: 400, fill: '#cfdcae', fat: 6, stroke: '#0a0f08', strokeW: 20, spacing: 0.2, shadow: 0.9, rough: 2, pop: 1.8 }, W / 2, 320, t - tw, 0.16, 0.5);
    drawTag(ctx, W / 2, 520, '「時曹公軍眾已有疾病」　《三國志・周瑜傳》', { t: t - tw - 0.9, size: 40, fam: 'kai', bg: '#10160c' });
  }

  function shotC(ctx, t, k) {
    const tl = t - k.tC, tw = wordTime('d3', '隔江對峙') - 0.25;
    withCam(ctx, { x: 960, y: 540, zoom: 1 + tl * 0.006 }, () => drawField(ctx, t, { labels: 1, noFireFleet: true }));
    drawTextStagger(ctx, { text: '隔江對峙', fam: 'brush', size: 170, weight: 400, fill: '#f3ead0', fat: 4, stroke: '#17232e', strokeW: 18, spacing: 0.3, shadow: 0.7, pop: 1.8 }, W / 2 + 60, FIELD.yc(1020), t - tw, 0.1, 0.4);
    drawSubBand(ctx, 0.42);
  }

  function shotD(ctx, t, k) {
    const tl = t - k.tD, hor = 640, L = 500, y = hor + 176, xs = [-260, 340, 940, 1540, 2140], tCh = wordTime('d4', '首尾相連') - 0.35;
    const pan = tl * 16;
    withCam(ctx, { x: 960, y: 540, zoom: 1.0 }, () => {
      drawNightRiver(ctx, t, { horizon: hor, moon: { x: 420, y: 190, r: 48 }, camX: tl * 6 });
      ctx.save(); ctx.translate(-pan, 0);
      xs.forEach((x, i) => drawShip(ctx, x, y, { kind: 'louchuan', L, dir: 1, t, seed: 10 + i, body: '#060a12', rim: '#415c88', flag: '#0a0f18', wind: 0.2, lights: 0.95, reflect: 0.3, bob: 1 - clamp((t - tCh - i * 0.15) / 0.6) * 0.85 }));
      xs.slice(0, -1).forEach((x, i) => {
        const p = clamp((t - tCh - i * 0.26) / 0.4), x1 = x + L * 0.55, x2 = xs[i + 1] - L * 0.5;
        drawChain(ctx, x1, y - L * 0.15, x2, y - L * 0.115, p, '#c3cee0'); drawChain(ctx, x1 - 10, y - L * 0.05, x2 + 6, y - L * 0.04, p, '#8f9bb0');
        if (p >= 1) { ctx.fillStyle = '#05080e'; ctx.fillRect(x1 - 30, y - L * 0.098, x2 - x1 + 60, 7); }
      });
      ctx.restore();
      drawFog(ctx, 2, hor + 70, 300, t * 20, 0.2, '#9fb0c9');
    });
    drawTextStagger(ctx, { text: '首尾相接', fam: 'brush', size: 160, weight: 400, fill: 'gold', spacing: 0.22, glow: 'rgba(255,190,90,0.35)', glowR: 40, shadow: 0.9, rough: 1, pop: 2 }, W / 2, 250, t - tCh, 0.12, 0.35);
    drawTag(ctx, W / 2, 392, '戰船相連　成了一片水上營寨', { t: t - tCh - 1.0, size: 42, fam: 'kai', bg: '#1d2c44' });
  }

  function shotE(ctx, t, k) {
    const tl = t - k.tE;
    drawDarkBase(ctx, W * 0.2, H * 0.45, C.wu, 0.5);
    drawFigure(ctx, 330 - (1 - ease.outExpo(clamp(tl / 0.6))) * 220, 1370, 1050, { t, wind: 0.42, hat: 'helmet', sword: true, rim: C.wuHi, body: '#030304', rimDir: -1, plume: '#c9c2b4', seed: 8 });
    drawEmbers(ctx, W / 2, H + 20, t, { w: W, rate: 16, life: 3.6, wind: 40, rise: 900, seed: 3, t0: -99, power: 0.6, spread: 300 });
    drawTextStagger(ctx, { text: '黃蓋', fam: 'brush', size: 190, weight: 400, fill: 'gold', spacing: 0.1, glow: 'rgba(255,190,90,0.4)', glowR: 40, shadow: 0.9, rough: 1, pop: 1.9 }, 730, 190, tl - 0.15, 0.09, 0.3);
    drawText(ctx, { text: '東吳老將', fam: 'kai', size: 52, weight: 700, fill: '#f6ead2', spacing: 0.2, shadow: 0.9 }, 730, 322, clamp((tl - 0.7) / 0.4));
    drawQuote(ctx, { cols: ['今寇眾我寡', '難與持久', '然觀操軍船艦', '首尾相接', '可燒而走也'], source: '《三國志・周瑜傳》', t, t0: LS('d6') - 0.3, t1: k.tF + 0.3,
      times: charTimes('d6', '今寇眾我寡難與持久然觀操軍船艦首尾相接可燒而走也'), cx: 1290, cy: H * 0.5, size: 86, hi: ['可燒而走也'] });
  }

  function shotF(ctx, t, k) {
    const tFire = wordTime('d7', '用火燒') - 0.35, tLet = wordTime('d8', '一封信') - 0.3, z = ease.io3(inv(LS('d8') - 0.7, LS('d8') + 0.7, t));
    const hi = fade(t, LS('d7') + 0.3, LS('d8') + 0.2, 0.5, 0.5);
    withCam(ctx, { x: lerp(900, 960, z), y: lerp(440, 540, z), zoom: lerp(1.3, 1.0, z) }, () => drawField(ctx, t, { labels: 1, chain: 1, names: z, hiNorth: hi, letter: clamp(inv(tLet, tLet + 2.4, t) * 1.05, 0, 1.2), noFireFleet: true }));
    const fa = fade(t, tFire, LS('d8') + 0.1, 0.01, 0.4);
    if (fa > 0) { ctx.save(); ctx.globalAlpha = fa; drawTextStagger(ctx, { text: '火攻', fam: 'brush', size: 260, weight: 400, fill: 'fire', fat: 10, stroke: '#240602', strokeW: 26, glow: 'rgba(255,90,20,0.5)', glowR: 50, shadow: 0.9, rough: 2, pop: 2.4, spacing: 0.15 }, W / 2 + 320, 640, t - tFire, 0.12, 0.3); ctx.restore(); drawFlash(ctx, 0.4 * punch(t - tFire, 10), '#ffd9a0'); }
    drawTag(ctx, 1090, FIELD.yc(1090) + 6, '黃蓋致書曹操　詐稱願降', { t: t - tLet - 0.5, size: 42, fam: 'kai', bg: '#4a1410' });
    drawSubBand(ctx, 0.42);
  }

  function shotG(ctx, t, k) {
    const wy = 800, L = 900, sx = 1010, sy = wy + 8;
    const t1 = wordTime('d9', '乾柴') - 0.5, t2 = wordTime('d9', '油脂') - 0.5, t3 = wordTime('d9', '布幔') - 0.5, t4 = wordTime('d9', '旗幟') - 0.5, t5 = t4 + 1.0;
    ctx.drawImage(paperTexture('light'), 0, 0);
    ctx.fillStyle = 'rgba(56,98,118,0.5)'; ctx.fillRect(0, wy, W, H - wy);
    ctx.strokeStyle = 'rgba(236,244,246,0.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 46; i++) { const x = ((hash1(i * 3) * (W + 200) + t * (20 + 30 * hash1(i * 3 + 1))) % (W + 200)) - 100, y = wy + 14 + hash1(i * 3 + 2) * 240; ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.quadraticCurveTo(x, y - 4, x + 26, y); ctx.stroke(); }
    const base = { kind: 'mengchong', L, dir: 1, t, seed: 3, sail: 0, bob: 0.2 };
    const k5 = clamp((t - t5) / 0.5);
    if (k5 > 0) { ctx.strokeStyle = '#1a1512'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - L * 0.5, sy - L * 0.09); ctx.quadraticCurveTo(sx - L * 0.62, sy - L * 0.02, sx - L * 0.7, sy - 22); ctx.globalAlpha = k5; ctx.stroke(); ctx.globalAlpha = 1; drawShip(ctx, sx - L * 0.82, sy + 2, { kind: 'mengchong', L: 230, dir: 1, t, seed: 9, body: '#2a221b', rim: '#2a221b', sail: 0, bob: 0.4, alpha: k5 }); }
    drawShip(ctx, sx, sy, { ...base, body: '#201a15', rim: '#201a15' });
    const k1 = ease.out3(inv(t1, t1 + 0.9, t));
    if (k1 > 0) { // 柴草：由下往上堆起
      ctx.save(); ctx.beginPath(); ctx.rect(sx - L * 0.36, sy - L * 0.136 - L * 0.14 * k1, L * 0.64, L * 0.14 * k1 + 2); ctx.clip();
      const oil = clamp((t - t2 - 0.6) / 1.0);
      drawShip(ctx, sx, sy, { ...base, cargo: true, body: oil > 0.5 ? '#5e4420' : '#8a6a34', rim: oil > 0.5 ? '#5e4420' : '#8a6a34' });
      ctx.strokeStyle = 'rgba(40,26,10,0.55)'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 60; i++) { const x = sx - L * 0.3 + hash1(i * 2 + 7) * L * 0.52, y = sy - L * 0.14 - hash1(i * 2 + 8) * L * 0.13, a = (hash1(i + 90) - 0.5) * 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 12); ctx.stroke(); }
      ctx.restore();
    }
    if (t > t2 && t < t2 + 2.0) { ctx.fillStyle = '#2a1608'; for (let i = 0; i < 9; i++) { const u = ((t - t2) * 1.3 + i * 0.23) % 1, x = sx - L * 0.24 + i * L * 0.052, y = lerp(sy - L * 0.5, sy - L * 0.2, u * u); ctx.beginPath(); ctx.ellipse(x, y, 6, 11, 0, 0, TAU); ctx.fill(); } }
    const k3 = ease.out3(inv(t3, t3 + 0.9, t));
    if (k3 > 0) { // 帷幕：自上而下蓋住柴草
      ctx.save(); ctx.beginPath(); ctx.rect(sx - L * 0.36, sy - L * 0.3, L * 0.64, L * 0.19 * k3); ctx.clip();
      ctx.fillStyle = '#8a3622'; ctx.beginPath(); ctx.moveTo(sx - L * 0.315, sy - L * 0.118);
      const r = mulberry32(3); for (let i = 0; i <= 12; i++) { const x = lerp(-0.305, 0.215, i / 12), bump = 0.05 + 0.045 * Math.sin((i / 12) * Math.PI) + r() * 0.022; ctx.lineTo(sx + x * L, sy + (-0.13 - bump - 0.012) * L); }
      ctx.lineTo(sx + L * 0.228, sy - L * 0.118);
      for (let i = 12; i >= 0; i--) ctx.lineTo(sx + lerp(-0.315, 0.228, i / 12) * L, sy - L * 0.118 + (i % 2 ? 9 : 0));
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(40,10,6,0.6)'; ctx.lineWidth = 2;
      for (let i = 1; i < 8; i++) { const x = sx + lerp(-0.3, 0.21, i / 8) * L; ctx.beginPath(); ctx.moveTo(x, sy - L * 0.27); ctx.lineTo(x + 8, sy - L * 0.12); ctx.stroke(); }
      ctx.restore();
    }
    const k4 = clamp((t - t4) / 0.5);
    if (k4 > 0) drawFlag(ctx, sx - 0.002 * L, sy - 0.735 * L + Math.sin(t) * 2, 0.15 * L * k4, 0.06 * L, t, 0.5, '#a8322a', 2);
    // 標題與標註
    drawText(ctx, { text: '火船', fam: 'brush', size: 170, weight: 400, fill: '#1a1512', spacing: 0.14 }, 150, 190, clamp((t - k.tG) / 0.4), 1, 'l');
    drawText(ctx, { text: '蒙衝鬥艦　數十艘', fam: 'kai', size: 48, weight: 700, fill: '#5a4a34', spacing: 0.1 }, 160, 318, clamp((t - k.tG - 0.4) / 0.4), 1, 'l');
    drawCallout(ctx, sx - L * 0.12, sy - L * 0.2, sx - L * 0.3, 470, '薪草', '裝滿乾柴枯草', t - t1 - 0.3);
    drawCallout(ctx, sx + L * 0.02, sy - L * 0.22, sx + L * 0.12, 330, '膏油', '灌入油脂助燃', t - t2 - 0.3);
    drawCallout(ctx, sx + L * 0.18, sy - L * 0.17, sx + L * 0.36, 520, '帷幕', '外面用布幔遮蓋', t - t3 - 0.3);
    drawCallout(ctx, sx + L * 0.1, sy - L * 0.71, sx + L * 0.26, 170, '牙旗', '將領的大旗', t - t4 - 0.3);
    drawCallout(ctx, sx - L * 0.82, sy - 60, sx - L * 0.92, 640, '走舸', '繫在船後　放火後換乘', t - t5 - 0.3);
    drawText(ctx, { text: '《三國志・周瑜傳》', fam: 'song', size: 32, weight: 700, fill: '#5a4a34' }, 160, 388, clamp((t - k.tG - 1) / 0.4), 1, 'l');
    drawSubBand(ctx, 0.36);
  }

  function shotH(ctx, t, k, sc) {
    const tl = t - k.tH, hor = 650, stir = ease.in2(inv(sc.end - 1.5, sc.end, t));
    withCam(ctx, { x: 960, y: 540, zoom: 1 + tl * 0.012 }, () => {
      drawNightRiver(ctx, t, { horizon: hor, moon: { x: 1480, y: 190, r: 50 }, wind: 0.2, fog: 1.5 });
      drawFleet(ctx, FLT, { hor, t, dir: -1, wind: -(0.02 + stir * 0.3), flag: '#5a1612', lights: 0.5, body: '#060a12', rim: '#3a5275', reflect: 0.3, cargo: true, sail: 0, bob: 0.4 });
      ctx.fillStyle = '#020305'; ctx.fillRect(420, 150, 13, 960); ctx.fillStyle = '#3f5a86'; ctx.fillRect(418, 150, 2, 960);
      drawFlag(ctx, 433, 166, 380, 200, t, -(0.012 + stir * 0.34), '#4a120e', 4);
      drawFog(ctx, 2, hor + 20, 300, t * 8, 0.3, '#9fb0c9');
    });
  }

  SCENES.ch4 = {
    vignette: 0.45,
    draw(ctx, t, sc) {
      const k = keys(sc);
      if (t < k.tB) shotA(ctx, t, sc, k);
      else if (t < k.tC) shotB(ctx, t, k);
      else if (t < k.tD) shotC(ctx, t, k);
      else if (t < k.tE) shotD(ctx, t, k);
      else if (t < k.tF) shotE(ctx, t, k);
      else if (t < k.tG) shotF(ctx, t, k);
      else if (t < k.tH) shotG(ctx, t, k);
      else shotH(ctx, t, k, sc);
      cutDip(ctx, t, [k.tB, k.tC, k.tD, k.tE, k.tF, k.tG, k.tH]);
      drawChapterCard(ctx, t - sc.start, sc.card, '第四章', '隔江對峙', { tint: '#16283a' });
    },
  };
})();
