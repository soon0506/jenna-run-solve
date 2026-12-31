// Soft 3D Clay Storybook World Renderer (v6 — matches icon-512.png art direction!)
// All 10 Biome Clusters with warm sunlit gradients, soft ambient occlusion, glossy specular pops & NO harsh dark outlines.

import { CAR_COLORS, BOX_RIBBONS } from '../engine/coopCodes.js';
import { getSprite, preloadCoreSprites } from './spriteAtlas.js';

preloadCoreSprites([
  'prop_quiz_box_gold', 'prop_quiz_box_bluff', 'prop_coin_star',
  'prop_gift_box', 'prop_car_toy', 'prop_hurdle_low',
  'prop_barrier_high', 'prop_tree_apple', 'prop_tree_pine'
]);

function mixHex(hex, amt) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return hex;
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amt));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amt));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amt));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function drawFourPointStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  ctx.closePath();
  ctx.fill();
}

export function drawSkyAndBackdrop(ctx, width, height, horizonY, level, scrollZ, time) {
  const pal = level.palette;

  // Warm sunlit sky gradient fading into soft golden haze near horizon (matches icon-512.png!)
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 14);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.72, pal.skyBottom);
  sky.addColorStop(1, level.propTheme === 'space' ? pal.skyBottom : '#FFF3D4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY + 14);

  if (level.propTheme === 'space') {
    ctx.fillStyle = 'rgba(255, 252, 224, 0.9)';
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 79 + scrollZ * 0.1) % width + width) % width;
      const sy = ((i * 43) % Math.max(40, horizonY - 20)) + 8;
      const r = (i % 3 === 0) ? 2.4 : 1.4;
      ctx.globalAlpha = 0.55 + Math.sin(time * 3 + i) * 0.35;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Plush clay ringed planet
    ctx.save();
    ctx.translate(width * 0.78, horizonY * 0.42);
    const pg = ctx.createRadialGradient(-8, -8, 3, 0, 0, 28);
    pg.addColorStop(0, '#FFF0B8');
    pg.addColorStop(0.55, '#F5C478');
    pg.addColorStop(1, '#BA7C3E');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 236, 188, 0.76)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 2, 46, 10, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    // Glowing golden sun orb with soft layered bloom
    const sunX = width * 0.78;
    const sunY = horizonY * 0.38;
    const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 68);
    sg.addColorStop(0, 'rgba(255, 252, 224, 0.92)');
    sg.addColorStop(0.35, 'rgba(255, 240, 168, 0.46)');
    sg.addColorStop(1, 'rgba(255, 240, 168, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF5B8';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Plush shaded storybook clouds
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 150 + time * (7 + i * 2)) % (width + 130)) - 65;
      const cy = 50 + (i % 2) * 32;
      ctx.save();
      ctx.fillStyle = 'rgba(186, 218, 240, 0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      const cg = ctx.createLinearGradient(0, cy - 22, 0, cy + 14);
      cg.addColorStop(0, '#FFFFFF');
      cg.addColorStop(1, '#EBF5FF');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 35, 13, 0, 0, Math.PI * 2);
      ctx.arc(cx - 12, cy - 8, 16, 0, Math.PI * 2);
      ctx.arc(cx + 12, cy - 10, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Distant soft-shaded biome silhouettes on horizon
  const hg = ctx.createLinearGradient(0, horizonY - 56, 0, horizonY + 10);
  hg.addColorStop(0, mixHex(pal.horizon, 24));
  hg.addColorStop(1, pal.horizon);
  ctx.fillStyle = hg;
  if (level.propTheme === 'city') {
    const bWidths = [34, 24, 40, 28, 36, 22, 44, 30];
    let bx = -10;
    let idx = 0;
    while (bx < width + 40) {
      const bw = bWidths[idx % bWidths.length];
      const bh = 36 + ((idx * 23 + level.id * 7) % 58);
      ctx.beginPath();
      ctx.roundRect(bx, horizonY - bh, bw - 3, bh + 8, [6, 6, 0, 0]);
      ctx.fill();
      bx += bw;
      idx++;
    }
  } else if (level.propTheme === 'desert') {
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    ctx.quadraticCurveTo(width * 0.25, horizonY - 38, width * 0.55, horizonY - 6);
    ctx.quadraticCurveTo(width * 0.85, horizonY - 34, width, horizonY - 4);
    ctx.lineTo(width, horizonY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(182, 128, 62, 0.45)';
    ctx.beginPath();
    ctx.moveTo(width * 0.14, horizonY + 2);
    ctx.lineTo(width * 0.26, horizonY - 48);
    ctx.lineTo(width * 0.38, horizonY + 2);
    ctx.closePath();
    ctx.fill();
  } else if (level.propTheme === 'snow' || level.propTheme === 'time') {
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    for (let i = 0; i <= 6; i++) {
      const mx = (width / 6) * i;
      const my = horizonY - (i % 2 === 0 ? 52 : 16);
      ctx.lineTo(mx, my);
    }
    ctx.lineTo(width, horizonY + 8);
    ctx.closePath();
    ctx.fill();
  } else if (level.propTheme === 'candy') {
    for (let i = 0; i < 6; i++) {
      const cx = (width / 5) * i;
      ctx.beginPath();
      ctx.arc(cx, horizonY + 6, 46 + (i % 2) * 18, Math.PI, 0);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    ctx.quadraticCurveTo(width * 0.18, horizonY - 36, width * 0.42, horizonY - 8);
    ctx.quadraticCurveTo(width * 0.68, horizonY - 44, width, horizonY - 10);
    ctx.lineTo(width, horizonY + 8);
    ctx.closePath();
    ctx.fill();
  }

  // Alternating perspective ground stripes with crisp speed depth
  const stripes = 14;
  for (let i = 0; i < stripes; i++) {
    const zNear = ((i - (scrollZ * 0.18) % 1) + stripes) % stripes;
    const t0 = Math.pow(zNear / stripes, 2.2);
    const t1 = Math.pow((zNear + 1) / stripes, 2.2);
    const y0 = horizonY + t0 * (height - horizonY);
    const y1 = horizonY + t1 * (height - horizonY);
    ctx.fillStyle = i % 2 === 0 ? pal.ground : pal.groundAlt;
    ctx.fillRect(0, y0, width, y1 - y0 + 2);
  }
}

export function drawRoad(ctx, width, height, horizonY, project, level, scrollZ) {
  const pal = level.palette;
  const nearZ = -2;
  const farZ = 200;

  const pFL = project(-1.56, 0, farZ);
  const pFR = project(1.56, 0, farZ);
  const pNL = project(-1.56, 0, nearZ);
  const pNR = project(1.56, 0, nearZ);

  // Soft beveled road curbs
  const edgeG = ctx.createLinearGradient(0, horizonY, 0, height);
  edgeG.addColorStop(0, mixHex(pal.roadEdge, 16));
  edgeG.addColorStop(1, pal.roadEdge);
  ctx.fillStyle = edgeG;
  ctx.beginPath();
  ctx.moveTo(pFL.x - 4, pFL.y);
  ctx.lineTo(pFR.x + 4, pFR.y);
  ctx.lineTo(pNR.x + 28, pNR.y);
  ctx.lineTo(pNL.x - 28, pNL.y);
  ctx.closePath();
  ctx.fill();

  // Main warm path / asphalt surface with soft horizon warmth
  const roadG = ctx.createLinearGradient(0, horizonY, 0, height);
  roadG.addColorStop(0, mixHex(pal.road, 18));
  roadG.addColorStop(1, pal.road);
  ctx.fillStyle = roadG;
  ctx.beginPath();
  ctx.moveTo(pFL.x, pFL.y);
  ctx.lineTo(pFR.x, pFR.y);
  ctx.lineTo(pNR.x, pNR.y);
  ctx.lineTo(pNL.x, pNL.y);
  ctx.closePath();
  ctx.fill();

  // Soft cream dashed lane dividers
  ctx.strokeStyle = pal.laneLine;
  ctx.lineCap = 'round';
  const dashStep = 7;
  const offset = scrollZ % dashStep;
  for (let z = 110 - offset; z > -1; z -= dashStep) {
    const z1 = Math.max(-1.8, z - 3.6);
    for (const divX of [-0.50, 0.50]) {
      const a = project(divX, 0, z);
      const b = project(divX, 0, z1);
      ctx.lineWidth = Math.max(1.2, a.scale * 4.2);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
}

export function drawSideProp(ctx, p, theme, side, accent) {
  const s = p.scale;
  if (s < 0.08) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);

  // Soft ground contact shadow under every roadside prop
  ctx.fillStyle = 'rgba(42, 62, 24, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  if (theme === 'city') {
    ctx.fillStyle = '#566278';
    ctx.beginPath();
    ctx.roundRect(-4.5, -94, 9, 94, 4);
    ctx.fill();
    const lg = ctx.createRadialGradient(side * -8, -94, 2, side * -8, -92, 16);
    lg.addColorStop(0, '#FFFDF0');
    lg.addColorStop(0.55, '#FFE88A');
    lg.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(side * -8, -92, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme === 'beach') {
    ctx.strokeStyle = '#A87846';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * 12, -55, side * -6, -98);
    ctx.stroke();
    for (const ang of [-0.9, -0.3, 0.35, 0.95]) {
      ctx.save();
      ctx.translate(side * -6, -98);
      ctx.rotate(ang);
      const fg = ctx.createLinearGradient(0, -8, 44, 8);
      fg.addColorStop(0, '#7CE068');
      fg.addColorStop(1, '#3B9E44');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(22, 0, 26, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (theme === 'desert') {
    const cg = ctx.createLinearGradient(-16, -76, 16, 0);
    cg.addColorStop(0, '#7CE078');
    cg.addColorStop(1, '#3D8A46');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.roundRect(-9.5, -76, 19, 76, 9.5);
    ctx.roundRect(-24, -52, 16, 10, 5);
    ctx.roundRect(-24, -68, 10, 22, 5);
    ctx.fill();
  } else if (theme === 'candy') {
    ctx.fillStyle = '#FFF7EA';
    ctx.fillRect(-4.5, -62, 9, 62);
    const lg = ctx.createRadialGradient(-8, -86, 4, 0, -76, 28);
    lg.addColorStop(0, '#FFFFFF');
    lg.addColorStop(0.25, accent);
    lg.addColorStop(1, mixHex(accent, -34));
    ctx.fillStyle = lg;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -76, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (theme === 'space') {
    ctx.fillStyle = '#5362A3';
    ctx.beginPath();
    ctx.roundRect(-6, -86, 12, 86, 5);
    ctx.fill();
    const bg = ctx.createRadialGradient(0, -86, 2, 0, -86, 20);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.45, '#75F4E8');
    bg.addColorStop(1, 'rgba(117, 244, 232, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, -86, 20, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme === 'snow') {
    const pineSp = getSprite('prop_tree_pine');
    if (pineSp) {
      const sc = 104 / Math.max(pineSp.naturalWidth, pineSp.naturalHeight);
      const dw = pineSp.naturalWidth * sc;
      const dh = pineSp.naturalHeight * sc;
      ctx.drawImage(pineSp, -dw / 2, 4 - dh, dw, dh);
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#8C6242';
    ctx.beginPath();
    ctx.roundRect(-6, -24, 12, 24, 3);
    ctx.fill();
    const tg = ctx.createLinearGradient(-28, -96, 28, -24);
    tg.addColorStop(0, '#72B8A0');
    tg.addColorStop(1, '#3E7360');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(0, -96); ctx.lineTo(30, -24); ctx.lineTo(-30, -24); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, -96); ctx.lineTo(14, -62); ctx.lineTo(-14, -62); ctx.closePath();
    ctx.fill();
  } else {
    if (theme === 'park' || theme === 'forest' || theme === 'time') {
      const treeSp = getSprite('prop_tree_apple');
      if (treeSp) {
        const sc = 108 / Math.max(treeSp.naturalWidth, treeSp.naturalHeight);
        const dw = treeSp.naturalWidth * sc;
        const dh = treeSp.naturalHeight * sc;
        ctx.drawImage(treeSp, -dw / 2, 4 - dh, dw, dh);
        ctx.restore();
        return;
      }
    }
    // Plush 3D clay storybook tree (sunlit upper-left canopy + rich shaded underside!)
    const trG = ctx.createLinearGradient(-7, 0, 7, 0);
    trG.addColorStop(0, '#B58052');
    trG.addColorStop(1, '#784A28');
    ctx.fillStyle = trG;
    ctx.beginPath();
    ctx.roundRect(-7, -38, 14, 38, 4);
    ctx.fill();

    const baseCol = theme === 'sky' ? '#FFC4E0' : theme === 'forest' ? '#3B8A4E' : '#66C24E';
    const hiCol = theme === 'sky' ? '#FFF0F7' : theme === 'forest' ? '#68C276' : '#A4E86E';
    const loCol = theme === 'sky' ? '#E088B0' : theme === 'forest' ? '#245C32' : '#3E8C34';

    const drawPuff = (px, py, pr) => {
      const pg = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.32, pr * 0.1, px, py, pr * 1.1);
      pg.addColorStop(0, hiCol);
      pg.addColorStop(0.55, baseCol);
      pg.addColorStop(1, loCol);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    };
    drawPuff(-19, -50, 21);
    drawPuff(19, -50, 21);
    drawPuff(0, -66, 31);

    // Glossy little apples / blossoms
    const berry = theme === 'park' ? '#FF7878' : '#FFE066';
    for (const [bx, by] of [[-11, -70], [12, -57], [-2, -46]]) {
      ctx.fillStyle = berry;
      ctx.beginPath();
      ctx.arc(bx, by, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      ctx.arc(bx - 1.4, by - 1.4, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCoin(ctx, p, time) {
  const s = p.scale;
  const r = Math.max(2.2, 16.5 * s);
  const spinX = 0.72 + Math.abs(Math.sin(time * 4.5 + p.phase)) * 0.28;

  ctx.save();
  ctx.translate(p.x, p.y - r * 0.75);
  ctx.scale(spinX, 1);

  const coinSp = getSprite('prop_coin_star');
  if (coinSp) {
    const d = r * 2.35;
    ctx.drawImage(coinSp, -d / 2, -d / 2, d, d);
    ctx.restore();
    return;
  }

  // Plush 3D beveled golden coin fallback
  const cg = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r * 1.15);
  cg.addColorStop(0, '#FFF8B8');
  cg.addColorStop(0.45, '#FFD642');
  cg.addColorStop(1, '#DC880A');
  ctx.fillStyle = cg;
  ctx.strokeStyle = 'rgba(155, 92, 14, 0.55)';
  ctx.lineWidth = Math.max(1, 2.0 * s);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (r > 6.5) {
    ctx.strokeStyle = 'rgba(255, 248, 200, 0.72)';
    ctx.lineWidth = Math.max(1, 1.8 * s);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    drawFourPointStar(ctx, 0, 0, r * 0.42, '#FFFCE6');
  }
  ctx.restore();
}

export function drawClimbableCar(ctx, p, entity, level) {
  const s = p.scale;
  const w = 78 * s;
  const h = 42 * s;
  const roofH = 22 * s;

  const coopMeta = entity.coopColor ? CAR_COLORS[entity.coopColor] : null;
  const baseBody = coopMeta ? coopMeta.body : (level.carTheme === 'cloud' ? '#9EC0FF' : level.carTheme === 'rover' ? '#E2ECFF' : level.palette.accent);
  const baseRoof = coopMeta ? coopMeta.roof : '#FFF9EE';
  const rimCol = 'rgba(92, 56, 36, 0.36)';

  ctx.save();
  ctx.translate(p.x, p.y);

  // Soft contact shadow
  ctx.fillStyle = 'rgba(42, 28, 16, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 3 * s, w * 0.6, 8.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const carSp = !coopMeta && entity.hasRamp ? getSprite('prop_car_toy') : null;
  if (carSp) {
    const targetW = 104 * s;
    const sc = targetW / (carSp.naturalWidth || 1);
    const dw = carSp.naturalWidth * sc;
    const dh = carSp.naturalHeight * sc;
    ctx.drawImage(carSp, -dw / 2, 14 * s - dh, dw, dh);
    ctx.restore();
    return;
  }

  // Plush rounded tires
  ctx.fillStyle = '#3B3438';
  ctx.beginPath();
  ctx.roundRect(-w * 0.46, -12 * s, 14.5 * s, 14.5 * s, 6 * s);
  ctx.roundRect(w * 0.46 - 14.5 * s, -12 * s, 14.5 * s, 14.5 * s, 6 * s);
  ctx.fill();

  // Soft 3D clay car body
  const bg = ctx.createLinearGradient(-w * 0.4, -h, w * 0.4, 0);
  bg.addColorStop(0, mixHex(baseBody, 30));
  bg.addColorStop(0.55, baseBody);
  bg.addColorStop(1, mixHex(baseBody, -32));
  ctx.fillStyle = bg;
  ctx.strokeStyle = rimCol;
  ctx.lineWidth = Math.max(1.1, 2.0 * s);
  ctx.beginPath();
  ctx.roundRect(-w * 0.5, -h - 2 * s, w, h, 12 * s);
  ctx.fill();
  ctx.stroke();

  // Bright plush flat climbable roof deck
  const rg = ctx.createLinearGradient(0, -h - roofH, 0, -h + 4 * s);
  rg.addColorStop(0, '#FFFFFF');
  rg.addColorStop(1, baseRoof);
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.roundRect(-w * 0.44, -h - roofH, w * 0.88, roofH + 2 * s, 10 * s);
  ctx.fill();
  ctx.stroke();

  // Glossy sky-blue windshield with diagonal glass glare!
  const wg = ctx.createLinearGradient(0, -h - roofH + 4 * s, 0, -h - 2 * s);
  wg.addColorStop(0, '#B5F0FF');
  wg.addColorStop(1, '#4EB5E6');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.roundRect(-w * 0.36, -h - roofH + 4 * s, w * 0.72, roofH * 0.58, 6 * s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.24, -h - roofH + 4 * s);
  ctx.lineTo(-w * 0.1, -h - roofH + 4 * s);
  ctx.lineTo(-w * 0.2, -h - roofH * 0.42);
  ctx.lineTo(-w * 0.3, -h - roofH * 0.42);
  ctx.closePath();
  ctx.fill();

  // Warm glowing headlights with soft bloom
  for (const hx of [-w * 0.32, w * 0.32]) {
    const hg = ctx.createRadialGradient(hx, -h * 0.4, 1, hx, -h * 0.4, 9 * s);
    hg.addColorStop(0, '#FFFFFF');
    hg.addColorStop(0.55, '#FFF1A6');
    hg.addColorStop(1, 'rgba(255, 232, 128, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(hx, -h * 0.4, 9 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit glossy golden ramp slope!
  if (entity.hasRamp) {
    const rmg = ctx.createLinearGradient(0, -h * 0.72, 0, 14 * s);
    rmg.addColorStop(0, '#FFF29C');
    rmg.addColorStop(0.55, '#FFD64D');
    rmg.addColorStop(1, '#E59B1A');
    ctx.fillStyle = rmg;
    ctx.strokeStyle = 'rgba(166, 102, 10, 0.55)';
    ctx.lineWidth = Math.max(1.2, 2.0 * s);
    ctx.beginPath();
    ctx.roundRect(-w * 0.46, -h * 0.72, w * 0.92, h * 0.72 + 14 * s, 9 * s);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#9E6206';
    ctx.lineWidth = Math.max(1.4, 3.0 * s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const cy of [4 * s, -11 * s]) {
      ctx.beginPath();
      ctx.moveTo(-w * 0.16, cy);
      ctx.lineTo(0, cy - 11 * s);
      ctx.lineTo(w * 0.16, cy);
      ctx.stroke();
    }
  }

  if (entity.hasRamp && s > 0.28) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${Math.max(8, Math.round(13 * s))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('▲', 0, -h - roofH - 4 * s);
  }
  ctx.restore();
}

export function drawLowObstacle(ctx, p, level) {
  const s = p.scale;
  const w = 52 * s;
  const h = 30 * s;

  ctx.save();
  ctx.translate(p.x, p.y);

  ctx.fillStyle = 'rgba(42, 28, 16, 0.20)';
  ctx.beginPath();
  ctx.ellipse(0, 2 * s, w * 0.55, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const hurdleSp = getSprite('prop_hurdle_low');
  if (hurdleSp) {
    const targetW = 68 * s;
    const sc = targetW / (hurdleSp.naturalWidth || 1);
    const dw = hurdleSp.naturalWidth * sc;
    const dh = hurdleSp.naturalHeight * sc;
    ctx.drawImage(hurdleSp, -dw / 2, 4 * s - dh, dw, dh);
    ctx.restore();
    return;
  }

  ctx.fillStyle = '#755844';
  ctx.beginPath();
  ctx.roundRect(-w * 0.42, -h, 7 * s, h, 3 * s);
  ctx.roundRect(w * 0.42 - 7 * s, -h, 7 * s, h, 3 * s);
  ctx.fill();

  // Tactile 3D coral hurdle bar
  const bg = ctx.createLinearGradient(0, -h, 0, -h * 0.42);
  bg.addColorStop(0, '#FFA485');
  bg.addColorStop(0.5, '#F26E55');
  bg.addColorStop(1, '#C9442E');
  ctx.fillStyle = bg;
  ctx.strokeStyle = 'rgba(130, 42, 26, 0.42)';
  ctx.lineWidth = Math.max(1, 1.8 * s);
  ctx.beginPath();
  ctx.roundRect(-w * 0.5, -h, w, h * 0.58, 7 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 252, 240, 0.92)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.28, -h + 2 * s);
  ctx.lineTo(-w * 0.1, -h + 2 * s);
  ctx.lineTo(-w * 0.22, -h * 0.42 - 1 * s);
  ctx.lineTo(-w * 0.4, -h * 0.42 - 1 * s);
  ctx.closePath();
  ctx.moveTo(w * 0.08, -h + 2 * s);
  ctx.lineTo(w * 0.26, -h + 2 * s);
  ctx.lineTo(w * 0.14, -h * 0.42 - 1 * s);
  ctx.lineTo(-w * 0.04, -h * 0.42 - 1 * s);
  ctx.closePath();
  ctx.fill();

  if (s > 0.35 && level.propTheme !== 'space') {
    ctx.fillStyle = '#FFFDF5';
    ctx.font = `bold ${Math.round(10 * s)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('점프!', 0, -h - 4 * s);
  }
  ctx.restore();
}

export function drawHighBarrier(ctx, p) {
  const s = p.scale;
  const w = 68 * s;
  const clearH = 38 * s;
  const boardH = 38 * s;

  ctx.save();
  ctx.translate(p.x, p.y);

  const barSp = getSprite('prop_barrier_high');
  if (barSp) {
    const targetW = 84 * s;
    const sc = targetW / (barSp.naturalWidth || 1);
    const dw = barSp.naturalWidth * sc;
    const dh = barSp.naturalHeight * sc;
    ctx.drawImage(barSp, -dw / 2, 4 * s - dh, dw, dh);
    ctx.restore();
    return;
  }

  ctx.fillStyle = '#8C6B52';
  ctx.beginPath();
  ctx.roundRect(-w * 0.48, -clearH - boardH, 7.5 * s, clearH + boardH, 3 * s);
  ctx.roundRect(w * 0.48 - 7.5 * s, -clearH - boardH, 7.5 * s, clearH + boardH, 3 * s);
  ctx.fill();

  const bg = ctx.createLinearGradient(0, -clearH - boardH, 0, -clearH);
  bg.addColorStop(0, '#78AAFF');
  bg.addColorStop(0.55, '#4A7CE0');
  bg.addColorStop(1, '#2B4E9C');
  ctx.fillStyle = bg;
  ctx.strokeStyle = 'rgba(32, 58, 120, 0.45)';
  ctx.lineWidth = Math.max(1.2, 2.0 * s);
  ctx.beginPath();
  ctx.roundRect(-w * 0.52, -clearH - boardH, w * 1.04, boardH, 10 * s);
  ctx.fill();
  ctx.stroke();

  if (s > 0.25) {
    ctx.fillStyle = '#FFE875';
    ctx.font = `bold ${Math.max(8, Math.round(17 * s))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('▼', 0, -clearH - boardH * 0.34);
  }
  ctx.restore();
}

export function drawQuizBox(ctx, p, entity, time) {
  const s = p.scale;
  const size = Math.max(7, 42 * s);
  const floatY = Math.sin(time * 4.8 + entity.phase) * 7 * s;
  const ribbon = entity.coopRibbon ? BOX_RIBBONS[entity.coopRibbon] : null;
  const isBluff = Boolean(entity.bluffSlot);

  ctx.save();
  ctx.translate(p.x, p.y - size * 0.72 + floatY);

  // Luminous sunlit halo matching icon-512.png!
  const halo = ctx.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 0.92);
  halo.addColorStop(0, isBluff ? 'rgba(255, 168, 184, 0.55)' : 'rgba(255, 240, 148, 0.65)');
  halo.addColorStop(1, 'rgba(255, 224, 102, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.92, 0, Math.PI * 2);
  ctx.fill();

  const boxSp = getSprite(isBluff ? 'prop_quiz_box_bluff' : 'prop_quiz_box_gold');
  if (boxSp) {
    const d = size * 1.24;
    ctx.drawImage(boxSp, -d / 2, -d / 2, d, d);
    if (ribbon) {
      ctx.fillStyle = ribbon.color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1.2, 2 * s);
      ctx.beginPath();
      ctx.arc(size * 0.42, -size * 0.42, size * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (size > 14) {
      const spCols = ['#FFFCE0', '#8CE8FF', '#FF9AC8'];
      for (let i = 0; i < 3; i++) {
        const ang = time * 2.4 + (i * Math.PI * 2) / 3;
        drawFourPointStar(ctx, Math.cos(ang) * size * 0.72, Math.sin(ang) * size * 0.52, 4.8 * s, spCols[i]);
      }
    }
    ctx.restore();
    return;
  }

  const rad = 10 * s;
  // Gleaming 3D glossy golden rounded cube (matches icon-512.png!)
  const fg = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  if (ribbon) {
    fg.addColorStop(0, mixHex(ribbon.bg, 22));
    fg.addColorStop(1, ribbon.bg);
  } else if (isBluff) {
    fg.addColorStop(0, '#FFD4DC');
    fg.addColorStop(0.55, '#FF9CB0');
    fg.addColorStop(1, '#E05C7A');
  } else {
    fg.addColorStop(0, '#FFF5A8');
    fg.addColorStop(0.45, '#FFD84D');
    fg.addColorStop(1, '#E59819');
  }
  ctx.fillStyle = fg;
  ctx.strokeStyle = ribbon ? ribbon.dark : isBluff ? 'rgba(155, 42, 68, 0.5)' : 'rgba(176, 108, 10, 0.55)';
  ctx.lineWidth = Math.max(1.2, 2.2 * s);
  ctx.beginPath();
  ctx.roundRect(-size / 2, -size / 2, size, size, rad);
  ctx.fill();
  ctx.stroke();

  // Bright top glossy bevel band
  ctx.fillStyle = 'rgba(255, 255, 232, 0.52)';
  ctx.beginPath();
  ctx.roundRect(-size * 0.44, -size * 0.45, size * 0.88, size * 0.24, rad * 0.6);
  ctx.fill();

  // Inner subtle cream bevel frame
  ctx.strokeStyle = 'rgba(255, 250, 212, 0.62)';
  ctx.lineWidth = Math.max(0.9, 1.5 * s);
  ctx.beginPath();
  ctx.roundRect(-size * 0.41, -size * 0.41, size * 0.82, size * 0.82, rad * 0.7);
  ctx.stroke();

  // Co-op ribbon bar accent (kept clearly readable!)
  if (ribbon) {
    ctx.fillStyle = ribbon.color;
    ctx.fillRect(-size * 0.12, -size / 2, size * 0.24, size * 0.22);
    ctx.fillRect(-size * 0.12, size * 0.28, size * 0.24, size * 0.22);
  }

  // Bold dimensional warm-brown `?` emblem!
  if (size > 11) {
    const sym = ribbon ? ribbon.symbol : '?';
    ctx.font = `900 ${Math.round(size * 0.62)}px system-ui, "Jua", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255, 248, 216, 0.65)';
    ctx.fillText(sym, 1 * s, 3 * s);
    ctx.fillStyle = isBluff ? '#7D1932' : '#7A3E04';
    ctx.fillText(sym, 0, 1.5 * s);
  }

  // Tiny orbiting pastel sparkles around gleaming `?` block!
  if (size > 14) {
    const spCols = ['#FFFCE0', '#8CE8FF', '#FF9AC8'];
    for (let i = 0; i < 3; i++) {
      const ang = time * 2.4 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * size * 0.72;
      const sy = Math.sin(ang) * size * 0.52;
      drawFourPointStar(ctx, sx, sy, 4.8 * s, spCols[i]);
    }
  }

  ctx.restore();
}

export function drawFinishArch(ctx, project, z) {
  const left = project(-1.62, 0, z);
  const right = project(1.62, 0, z);
  const span = right.x - left.x;
  if (span < 12) return;
  const poleH = 115 * left.scale;
  const bannerH = 26 * left.scale;

  ctx.save();
  const pg = ctx.createLinearGradient(0, left.y - poleH, 0, left.y);
  pg.addColorStop(0, '#C99864');
  pg.addColorStop(1, '#855832');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.roundRect(left.x - 5 * left.scale, left.y - poleH, 10 * left.scale, poleH, 4 * left.scale);
  ctx.roundRect(right.x - 5 * right.scale, right.y - poleH, 10 * right.scale, poleH, 4 * right.scale);
  ctx.fill();

  const cols = 8;
  const cellW = span / cols;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFDF8' : '#4A3122';
      ctx.fillRect(left.x + c * cellW, left.y - poleH + r * (bannerH / 2), cellW + 0.5, bannerH / 2 + 0.5);
    }
  }
  ctx.strokeStyle = '#E59F22';
  ctx.lineWidth = Math.max(1.5, 3 * left.scale);
  ctx.strokeRect(left.x, left.y - poleH, span, bannerH);

  if (span > 68) {
    ctx.fillStyle = '#FFE475';
    ctx.strokeStyle = '#6E3E08';
    ctx.lineWidth = Math.max(2, 4 * left.scale);
    ctx.font = `900 ${Math.round(22 * left.scale)}px "Jua", sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeText('결승선!', (left.x + right.x) / 2, left.y - poleH - 8 * left.scale);
    ctx.fillText('결승선!', (left.x + right.x) / 2, left.y - poleH - 8 * left.scale);
  }
  ctx.restore();
}
