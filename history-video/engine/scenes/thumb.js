'use strict';
/* YouTube 縮圖（1920×1080 繪製，輸出時縮成 1280×720）。由 tools/thumb.cjs 注入並呼叫 window.renderThumb()。 */
window.renderThumb = function () {
  const ctx = CTX, t = 100.3, hor = 770;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  // 火海
  drawNightRiver(ctx, t, { horizon: hor, camX: 300, red: 1, fog: 0.4 });
  const F = makeFleet(101, [{ y: 4, L: 105, n: 28, jy: 6, par: 0.35 }, { y: 22, L: 150, n: 19, jy: 10, par: 0.45 }, { y: 70, L: 300, n: 9, jy: 22, par: 0.65 }], -400, W + 1100), camX = 300;
  const far = F.filter((s) => s.row < 2), near = F.filter((s) => s.row >= 2), g = ctxOf(BUF[0]); g.clearRect(0, 0, W, H);
  drawFleet(g, far, { hor, camX, t, wind: -0.6, body: '#0a0705', rim: '#c8641f', warm: 1 });
  drawReflection(ctx, BUF[0], hor, t, { alpha: 0.5, squash: 0.6 }); ctx.drawImage(BUF[0], 0, 0);
  far.forEach((s) => { const x = s.x - camX * s.par; if (x < -120 || x > W + 120) return; drawFire(ctx, x, hor + s.y - s.L * 0.22, t, { w: s.L * 0.6, h: s.L * 1.5, rate: 22, life: 1.0, wind: -70, seed: s.seed, size: s.L * 0.27 }); });
  drawWaterGlint(ctx, hor, t, { x: W / 2, w: 1300, color: '#ff9a3c', a: 0.9, n: 340 });
  drawSmoke(ctx, W / 2, hor - 90, t, { w: W * 1.15, rate: 11, life: 6.5, wind: -70, rise: 520, seed: 5, t0: -99, size: 260, lit: 0.9, power: 0.8 });
  near.forEach((s) => { const x = s.x - camX * s.par, y = hor + s.y; if (x < -s.L || x > W + s.L) return; drawShip(ctx, x, y, { kind: s.kind, L: s.L, dir: s.dir, t, seed: s.seed, wind: -0.6, body: '#060403', rim: '#ff8a3c', warm: 1, reflect: 0.3 }); for (const [ox, sc] of [[-0.2, 0.9], [0.02, 1.3], [0.2, 0.8]]) drawFire(ctx, x + ox * s.L, y - s.L * (0.2 + 0.12 * sc), t, { w: s.L * 0.22, h: s.L * 0.7 * sc, rate: 30, life: 1.0, wind: -110, seed: s.seed + ox * 10, size: s.L * 0.1 * sc + 14 }); });
  drawEmbers(ctx, W / 2, hor - 30, t, { w: W * 1.1, rate: 130, life: 3.6, wind: -130, rise: 700, t0: -99, power: 1, spread: 320, scale: 1.6 });
  // 讓文字區更沉穩：上半部壓暗
  const lg = ctx.createLinearGradient(0, 0, 0, hor - 60); lg.addColorStop(0, 'rgba(8,2,1,0.82)'); lg.addColorStop(0.75, 'rgba(8,2,1,0.5)'); lg.addColorStop(1, 'rgba(8,2,1,0)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, hor);
  // 主帥背影
  const gl = glowSprite('#ff7a1e', 128, 1.5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(gl, -220, 250, 1300, 1000); ctx.restore();
  drawFigure(ctx, 400, 1300, 1020, { t, wind: -0.42, hat: 'guan', sword: true, rim: '#ffa04a', body: '#030202', rimDir: -1, seed: 2 });
  // 標題
  const title = { text: '赤壁之戰', fam: 'brush', size: 330, weight: 400, fill: 'fire', fat: 14, stroke: '#1c0401', strokeW: 38, glow: 'rgba(255,90,20,0.75)', glowR: 80, shadow: 0.95, rough: 2, spacing: 0.02 };
  drawText(ctx, title, 1225, 330, 1);
  drawRule(ctx, 1225, 548, 1180, 1, C.goldHi, 0.95, 5);
  drawText(ctx, { text: '一把火　燒出三分天下', fam: 'kai', size: 112, weight: 700, fill: '#fff6dc', stroke: '#1c0401', strokeW: 22, shadow: 0.95, spacing: 0.04 }, 1225, 652, 1);
  // 角標
  ctx.save(); ctx.translate(1650, 96); ctx.rotate(0.045);
  ctx.fillStyle = '#c0281a'; ctx.beginPath(); ctx.roundRect(-235, -52, 470, 104, 12); ctx.fill(); ctx.strokeStyle = '#fff1c4'; ctx.lineWidth = 5; ctx.stroke();
  drawText(ctx, { text: '正史 vs 演義', fam: 'hei', size: 64, weight: 900, fill: '#fffdf2', spacing: 0.02 }, 0, 2, 1);
  ctx.restore();
  drawVignette(ctx, 0.5);
  return canvas.toDataURL('image/png');
};
