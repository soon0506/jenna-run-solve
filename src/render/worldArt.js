// Perspective 3D-feel Canvas World Renderer for all 10 Biome Clusters

import { CAR_COLORS, BOX_RIBBONS } from '../engine/coopCodes.js';

export function drawSkyAndBackdrop(ctx, width, height, horizonY, level, scrollZ, time) {
  const pal = level.palette;

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY + 12);

  // Sun / Moon / Stars per theme
  if (level.propTheme === 'space') {
    ctx.fillStyle = 'rgba(255, 252, 224, 0.85)';
    for (let i = 0; i < 28; i++) {
      const sx = ((i * 79 + scrollZ * 0.1) % width + width) % width;
      const sy = ((i * 43) % Math.max(40, horizonY - 20)) + 8;
      const r = (i % 3 === 0) ? 2.2 : 1.3;
      const tw = 0.55 + Math.sin(time * 3 + i) * 0.35;
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Giant ringed planet
    ctx.save();
    ctx.translate(width * 0.78, horizonY * 0.42);
    ctx.fillStyle = '#F5C478';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 180, 0.72)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 2, 46, 10, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    // Soft smiling sun orb
    const sunX = width * 0.78;
    const sunY = horizonY * 0.38;
    ctx.fillStyle = 'rgba(255, 250, 210, 0.38)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3A8';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
    ctx.fill();

    // Gentle clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 150 + time * (8 + i * 2)) % (width + 120)) - 60;
      const cy = 48 + (i % 2) * 32;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 34, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 12, cy - 8, 17, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 12, cy - 10, 19, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Distant biome silhouettes on horizon
  ctx.fillStyle = pal.horizon;
  if (level.propTheme === 'city') {
    const bWidths = [34, 24, 40, 28, 36, 22, 44, 30];
    let bx = -10;
    let idx = 0;
    while (bx < width + 40) {
      const bw = bWidths[idx % bWidths.length];
      const bh = 36 + ((idx * 23 + level.id * 7) % 58);
      ctx.fillRect(bx, horizonY - bh, bw - 3, bh + 6);
      bx += bw;
      idx++;
    }
  } else if (level.propTheme === 'desert') {
    // Dunes + tiny pyramid silhouettes
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    ctx.quadraticCurveTo(width * 0.25, horizonY - 38, width * 0.55, horizonY - 6);
    ctx.quadraticCurveTo(width * 0.85, horizonY - 34, width, horizonY - 4);
    ctx.lineTo(width, horizonY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(182, 128, 62, 0.5)';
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
    // Rolling soft hills
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    ctx.quadraticCurveTo(width * 0.18, horizonY - 34, width * 0.4, horizonY - 8);
    ctx.quadraticCurveTo(width * 0.68, horizonY - 42, width, horizonY - 10);
    ctx.lineTo(width, horizonY + 8);
    ctx.closePath();
    ctx.fill();
  }

  // Alternating perspective ground stripes for crisp speed feel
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

  // Road curbs
  ctx.fillStyle = pal.roadEdge;
  ctx.beginPath();
  ctx.moveTo(pFL.x - 4, pFL.y);
  ctx.lineTo(pFR.x + 4, pFR.y);
  ctx.lineTo(pNR.x + 26, pNR.y);
  ctx.lineTo(pNL.x - 26, pNL.y);
  ctx.closePath();
  ctx.fill();

  // Main asphalt / dirt track surface
  ctx.fillStyle = pal.road;
  ctx.beginPath();
  ctx.moveTo(pFL.x, pFL.y);
  ctx.lineTo(pFR.x, pFR.y);
  ctx.lineTo(pNR.x, pNR.y);
  ctx.lineTo(pNL.x, pNL.y);
  ctx.closePath();
  ctx.fill();

  // Crisp dashed lane dividers at x = -0.50 and +0.50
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

  if (theme === 'city') {
    // Cozy shop lamp + tiny potted awning
    ctx.fillStyle = '#4A5568';
    ctx.fillRect(-4, -95, 8, 95);
    ctx.fillStyle = '#FFE88A';
    ctx.beginPath();
    ctx.arc(side * -8, -92, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme === 'beach') {
    // Palm tree
    ctx.strokeStyle = '#9C6F3E';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * 12, -55, side * -6, -98);
    ctx.stroke();
    ctx.fillStyle = '#4AB856';
    for (const ang of [-0.9, -0.3, 0.35, 0.95]) {
      ctx.save();
      ctx.translate(side * -6, -98);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(22, 0, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (theme === 'desert') {
    // Friendly cactus
    ctx.fillStyle = '#4E9E56';
    ctx.strokeStyle = '#2B6330';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-9, -76, 18, 76, 9);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-24, -52, 16, 10, 5);
    ctx.roundRect(-24, -68, 10, 22, 5);
    ctx.fill();
    ctx.stroke();
  } else if (theme === 'candy') {
    // Giant lollipop tree
    ctx.fillStyle = '#FFF5E8';
    ctx.fillRect(-4, -62, 8, 62);
    ctx.fillStyle = accent;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -76, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (theme === 'space') {
    // Glowing beacon pillar
    ctx.fillStyle = '#5362A3';
    ctx.fillRect(-6, -86, 12, 86);
    ctx.fillStyle = '#75F4E8';
    ctx.beginPath();
    ctx.arc(0, -86, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (theme === 'snow') {
    // Frosted pine
    ctx.fillStyle = '#7A5438';
    ctx.fillRect(-6, -24, 12, 24);
    ctx.fillStyle = '#4D8E78';
    ctx.beginPath();
    ctx.moveTo(0, -96); ctx.lineTo(30, -24); ctx.lineTo(-30, -24); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, -96); ctx.lineTo(14, -62); ctx.lineTo(-14, -62); ctx.closePath();
    ctx.fill();
  } else {
    // Storybook fluffy tree (park / forest / sky / time)
    ctx.fillStyle = '#8C5B36';
    ctx.fillRect(-7, -36, 14, 36);
    ctx.fillStyle = theme === 'sky' ? '#FFD4E8' : theme === 'forest' ? '#3B8A4E' : '#5EB84C';
    ctx.beginPath();
    ctx.arc(0, -64, 30, 0, Math.PI * 2);
    ctx.arc(-18, -50, 20, 0, Math.PI * 2);
    ctx.arc(18, -50, 20, 0, Math.PI * 2);
    ctx.fill();
    // Little highlight apples/blossoms
    ctx.fillStyle = theme === 'park' ? '#FF8080' : '#FFE066';
    ctx.beginPath();
    ctx.arc(-10, -68, 4.5, 0, Math.PI * 2);
    ctx.arc(12, -56, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCoin(ctx, p, time) {
  const s = p.scale;
  const r = Math.max(2, 16 * s);
  const spinX = 0.65 + Math.abs(Math.sin(time * 4.5 + p.phase)) * 0.35;

  ctx.save();
  ctx.translate(p.x, p.y - r * 0.6);
  ctx.scale(spinX, 1);
  ctx.fillStyle = '#FFD13B';
  ctx.strokeStyle = '#B87406';
  ctx.lineWidth = Math.max(1, 2.5 * s);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (r > 6) {
    ctx.fillStyle = '#FFF3A8';
    ctx.beginPath();
    ctx.arc(-r * 0.25, -r * 0.25, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawClimbableCar(ctx, p, entity, level) {
  const s = p.scale;
  const w = 78 * s;
  const h = 42 * s;
  const roofH = 22 * s;

  const coopMeta = entity.coopColor ? CAR_COLORS[entity.coopColor] : null;
  const body = coopMeta ? coopMeta.body : (level.carTheme === 'cloud' ? '#A3C4FF' : level.carTheme === 'rover' ? '#E4ECFF' : level.palette.accent);
  const roof = coopMeta ? coopMeta.roof : '#FFF6E8';
  const dark = coopMeta ? coopMeta.dark : '#3C2A1E';

  ctx.save();
  ctx.translate(p.x, p.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 2 * s, w * 0.6, 8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wheels
  ctx.fillStyle = '#2A2524';
  ctx.beginPath();
  ctx.roundRect(-w * 0.46, -12 * s, 14 * s, 14 * s, 4 * s);
  ctx.roundRect(w * 0.46 - 14 * s, -12 * s, 14 * s, 14 * s, 4 * s);
  ctx.fill();

  // Car body
  ctx.fillStyle = body;
  ctx.strokeStyle = dark;
  ctx.lineWidth = Math.max(1.2, 2.6 * s);
  ctx.beginPath();
  ctx.roundRect(-w * 0.5, -h - 2 * s, w, h, 10 * s);
  ctx.fill();
  ctx.stroke();

  // Bright flat climbable roof deck
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.roundRect(-w * 0.44, -h - roofH, w * 0.88, roofH + 2 * s, 8 * s);
  ctx.fill();
  ctx.stroke();

  // Windshield
  ctx.fillStyle = '#8FE0FF';
  ctx.beginPath();
  ctx.roundRect(-w * 0.36, -h - roofH + 4 * s, w * 0.72, roofH * 0.58, 5 * s);
  ctx.fill();

  // Headlights
  ctx.fillStyle = '#FFF5B8';
  ctx.beginPath();
  ctx.arc(-w * 0.32, -h * 0.4, 5.5 * s, 0, Math.PI * 2);
  ctx.arc(w * 0.32, -h * 0.4, 5.5 * s, 0, Math.PI * 2);
  ctx.fill();

  // Yellow ramp slope drawn AFTER body so it slopes visibly forward in front of bumper!
  if (entity.hasRamp) {
    ctx.fillStyle = '#FFE066';
    ctx.strokeStyle = '#A67200';
    ctx.lineWidth = Math.max(1.2, 2.4 * s);
    ctx.beginPath();
    ctx.moveTo(-w * 0.48, 14 * s);
    ctx.lineTo(w * 0.48, 14 * s);
    ctx.lineTo(w * 0.42, -h * 0.72);
    ctx.lineTo(-w * 0.42, -h * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upward chevrons on ramp
    ctx.strokeStyle = '#8F5800';
    ctx.lineWidth = Math.max(1.4, 3 * s);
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

  // Subtle upward arrow badge on flat roof when ramp is present
  if (entity.hasRamp && s > 0.28) {
    ctx.fillStyle = dark;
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

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 2 * s, w * 0.55, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Traffic barrier / wooden hurdle
  ctx.fillStyle = '#524034';
  ctx.fillRect(-w * 0.42, -h, 7 * s, h);
  ctx.fillRect(w * 0.42 - 7 * s, -h, 7 * s, h);

  ctx.fillStyle = '#FF7E5F';
  ctx.strokeStyle = '#9E321B';
  ctx.lineWidth = Math.max(1, 2.2 * s);
  ctx.beginPath();
  ctx.roundRect(-w * 0.5, -h, w, h * 0.58, 6 * s);
  ctx.fill();
  ctx.stroke();

  // Diagonal warning stripe
  ctx.fillStyle = '#FFF9E8';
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
    ctx.fillStyle = '#FFF';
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

  // Two side posts leaving clear space underneath to slide!
  ctx.fillStyle = '#6A5344';
  ctx.fillRect(-w * 0.48, -clearH - boardH, 7 * s, clearH + boardH);
  ctx.fillRect(w * 0.48 - 7 * s, -clearH - boardH, 7 * s, clearH + boardH);

  // Overhead board
  ctx.fillStyle = '#4B7BD6';
  ctx.strokeStyle = '#204282';
  ctx.lineWidth = Math.max(1.2, 2.5 * s);
  ctx.beginPath();
  ctx.roundRect(-w * 0.52, -clearH - boardH, w * 1.04, boardH, 8 * s);
  ctx.fill();
  ctx.stroke();

  if (s > 0.25) {
    ctx.fillStyle = '#FFE46B';
    ctx.font = `bold ${Math.max(8, Math.round(17 * s))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('▼', 0, -clearH - boardH * 0.34);
  }
  ctx.restore();
}

export function drawQuizBox(ctx, p, entity, time) {
  const s = p.scale;
  const size = Math.max(6, 40 * s);
  const floatY = Math.sin(time * 5 + entity.phase) * 7 * s;
  const ribbon = entity.coopRibbon ? BOX_RIBBONS[entity.coopRibbon] : null;
  const isBluff = Boolean(entity.bluffSlot);

  ctx.save();
  ctx.translate(p.x, p.y - size * 0.65 + floatY);

  // Glow halo
  ctx.fillStyle = isBluff ? 'rgba(255, 132, 146, 0.35)' : 'rgba(255, 224, 102, 0.38)';
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.78, 0, Math.PI * 2);
  ctx.fill();

  // Box base
  ctx.fillStyle = ribbon ? ribbon.bg : isBluff ? '#FFE5EA' : '#FFD447';
  ctx.strokeStyle = ribbon ? ribbon.dark : isBluff ? '#B83952' : '#A66C00';
  ctx.lineWidth = Math.max(1.2, 3 * s);
  ctx.beginPath();
  ctx.roundRect(-size / 2, -size / 2, size, size, 9 * s);
  ctx.fill();
  ctx.stroke();

  // Ribbon cross
  ctx.fillStyle = ribbon ? ribbon.color : isBluff ? '#EE5E78' : '#FF8247';
  ctx.fillRect(-size * 0.14, -size / 2, size * 0.28, size);
  ctx.fillRect(-size / 2, -size * 0.14, size, size * 0.28);

  if (size > 12) {
    ctx.fillStyle = '#3C2A1E';
    ctx.font = `900 ${Math.round(size * 0.56)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ribbon ? ribbon.symbol : '?', 0, 2 * s);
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
  // Poles
  ctx.fillStyle = '#8F6338';
  ctx.fillRect(left.x - 5 * left.scale, left.y - poleH, 10 * left.scale, poleH);
  ctx.fillRect(right.x - 5 * right.scale, right.y - poleH, 10 * right.scale, poleH);

  // Checkered banner
  const cols = 8;
  const cellW = span / cols;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFFFF' : '#3C2A1E';
      ctx.fillRect(left.x + c * cellW, left.y - poleH + r * (bannerH / 2), cellW + 0.5, bannerH / 2 + 0.5);
    }
  }
  ctx.strokeStyle = '#E59F22';
  ctx.lineWidth = Math.max(1.5, 3 * left.scale);
  ctx.strokeRect(left.x, left.y - poleH, span, bannerH);

  if (span > 68) {
    ctx.fillStyle = '#FFE066';
    ctx.strokeStyle = '#5C3A00';
    ctx.lineWidth = Math.max(2, 4 * left.scale);
    ctx.font = `900 ${Math.round(22 * left.scale)}px "Jua", sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeText('결승선!', (left.x + right.x) / 2, left.y - poleH - 8 * left.scale);
    ctx.fillText('결승선!', (left.x + right.x) / 2, left.y - poleH - 8 * left.scale);
  }
  ctx.restore();
}
