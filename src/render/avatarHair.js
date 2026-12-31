// Animal Crossing-inspired Hair Renderer (21 styles × 19 separate hair colors!)

import { getCatalogItem } from '../data/catalog.js';

export function resolveHairFill(ctx, hairColorMeta, boundsY = -48, boundsH = 92) {
  if (!hairColorMeta) return '#8C5230';
  if (hairColorMeta.rainbow) {
    const g = ctx.createLinearGradient(-44, boundsY, 44, boundsY + boundsH);
    g.addColorStop(0, '#FF75A0');
    g.addColorStop(0.28, '#FFD166');
    g.addColorStop(0.55, '#62D4A7');
    g.addColorStop(0.8, '#5FAEE8');
    g.addColorStop(1, '#A683E8');
    return g;
  }
  if (hairColorMeta.gradient) {
    const g = ctx.createLinearGradient(0, boundsY, 0, boundsY + boundsH);
    g.addColorStop(0, hairColorMeta.gradient[0]);
    g.addColorStop(1, hairColorMeta.gradient[1]);
    return g;
  }
  if (hairColorMeta.sparkly) {
    const g = ctx.createLinearGradient(-42, boundsY, 42, boundsY + boundsH);
    g.addColorStop(0, '#4E4AB8');
    g.addColorStop(0.55, '#2E2B7A');
    g.addColorStop(1, '#7554B8');
    return g;
  }
  const g = ctx.createLinearGradient(0, boundsY, 0, boundsY + boundsH);
  g.addColorStop(0, hairColorMeta.color);
  g.addColorStop(1, hairColorMeta.shade);
  return g;
}

export function drawWigBack(ctx, wig, hairColorId, bobY = 0, isRearView = false) {
  if (!wig || wig.style === 'bald') return;
  const hc = getCatalogItem('hairColor', hairColorId || 'brown');
  ctx.save();
  ctx.translate(0, bobY);

  const fill = resolveHairFill(ctx, hc, -50, 96);
  ctx.fillStyle = fill;
  ctx.strokeStyle = hc.shade || '#3C2A1E';
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';

  const s = wig.style;
  if (s === 'pigtails') {
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(sx * 49, 10, 17, 25, sx * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      ctx.arc(sx * 41, -7, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = fill;
    }
  } else if (s === 'braids') {
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(sx * (43 + i * 1.5), 6 + i * 11, 8.5, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#FF7E95';
      ctx.beginPath();
      ctx.arc(sx * 48, 46, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = fill;
    }
  } else if (s === 'drill_twins') {
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(sx * (47 + (i % 2) * 3), 2 + i * 11, 14 - i * 1.2, 8.5, sx * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (s === 'buns') {
    ctx.beginPath();
    ctx.arc(-31, -39, 15, 0, Math.PI * 2);
    ctx.arc(31, -39, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (s === 'ponytail') {
    ctx.beginPath();
    ctx.moveTo(isRearView ? 0 : 12, -32);
    ctx.quadraticCurveTo(isRearView ? 28 : 56, -22, isRearView ? 10 : 45, 25);
    ctx.quadraticCurveTo(isRearView ? -2 : 28, 12, isRearView ? -10 : 8, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF7E6B';
    ctx.beginPath();
    ctx.arc(isRearView ? 0 : 16, -30, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fill;
  } else if (s === 'half_up') {
    // Flowing lower locks + high half bun
    ctx.beginPath();
    ctx.moveTo(-45, -10);
    ctx.bezierCurveTo(-51, 22, -43, 45, -24, 46);
    ctx.lineTo(24, 46);
    ctx.bezierCurveTo(43, 45, 51, 22, 45, -10);
    ctx.arc(0, -10, 44, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -45, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF9EB0';
    ctx.beginPath();
    ctx.ellipse(0, -37, 8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fill;
  } else if (s === 'long' || s === 'hime_cut') {
    ctx.beginPath();
    ctx.moveTo(-45, -12);
    ctx.bezierCurveTo(-52, 26, -42, 48, -26, 48);
    ctx.lineTo(26, 48);
    ctx.bezierCurveTo(42, 48, 52, 26, 45, -12);
    ctx.arc(0, -10, 44, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'wolf_cut') {
    ctx.beginPath();
    ctx.moveTo(-44, -6);
    ctx.lineTo(-50, 18);
    ctx.lineTo(-36, 26);
    ctx.lineTo(-42, 42);
    ctx.lineTo(-18, 34);
    ctx.lineTo(0, 43);
    ctx.lineTo(18, 34);
    ctx.lineTo(42, 42);
    ctx.lineTo(36, 26);
    ctx.lineTo(50, 18);
    ctx.lineTo(44, -6);
    ctx.arc(0, -10, 44, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'bob') {
    ctx.beginPath();
    ctx.moveTo(-46, 2);
    ctx.bezierCurveTo(-48, -42, -30, -50, 0, -50);
    ctx.bezierCurveTo(30, -50, 48, -42, 46, 2);
    ctx.bezierCurveTo(48, 22, 40, 32, 32, 34);
    ctx.lineTo(-32, 34);
    ctx.bezierCurveTo(-40, 32, -48, 22, -46, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'curly' || s === 'afro') {
    const r = s === 'afro' ? 20 : 15;
    const pts = s === 'afro'
      ? [[-34, -22], [-18, -42], [4, -46], [26, -38], [38, -16], [38, 6], [-38, 6]]
      : [[-36, -12], [-28, -32], [0, -40], [28, -32], [36, -12]];
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  if (isRearView) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(0, -4, 44.5, 41.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair shine band on rear head
    ctx.fillStyle = hc.shine || 'rgba(255,255,245,0.4)';
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(0, -18, 24, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (hc.sparkly) {
      ctx.fillStyle = '#FFE98A';
      for (const [sx, sy, sr] of [[-16, -16, 2.5], [14, -4, 2], [-4, 14, 2.2]]) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

export function drawWigFront(ctx, wig, hairColorId) {
  if (!wig || wig.style === 'bald') {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 252, 240, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-13, -29, 11, 5, -0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-2, -34, 3.4, 2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const hc = getCatalogItem('hairColor', hairColorId || 'brown');
  const fill = resolveHairFill(ctx, hc, -50, 56);

  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = hc.shade || '#3C2A1E';
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';

  const s = wig.style;
  if (s === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-43, -4);
    ctx.lineTo(-48, -28);
    ctx.lineTo(-29, -30);
    ctx.lineTo(-24, -52);
    ctx.lineTo(-5, -39);
    ctx.lineTo(10, -56);
    ctx.lineTo(20, -37);
    ctx.lineTo(42, -46);
    ctx.lineTo(39, -20);
    ctx.lineTo(44, -4);
    ctx.quadraticCurveTo(24, -14, 12, -8);
    ctx.lineTo(2, -18);
    ctx.lineTo(-12, -8);
    ctx.quadraticCurveTo(-28, -14, -43, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'mohawk_sport') {
    ctx.beginPath();
    ctx.moveTo(-42, -2);
    ctx.bezierCurveTo(-40, -30, -24, -38, -14, -40);
    ctx.lineTo(-10, -60);
    ctx.lineTo(4, -46);
    ctx.lineTo(12, -62);
    ctx.lineTo(20, -40);
    ctx.bezierCurveTo(34, -34, 42, -20, 42, -2);
    ctx.quadraticCurveTo(20, -14, 0, -10);
    ctx.quadraticCurveTo(-20, -14, -42, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'curly' || s === 'afro') {
    const puffs = s === 'afro'
      ? [[-34, -18, 17], [-20, -38, 19], [0, -45, 20], [20, -38, 19], [34, -18, 17], [-14, -22, 13], [14, -22, 13]]
      : [[-34, -16, 14], [-18, -32, 16], [0, -38, 17], [18, -32, 16], [34, -16, 14], [-6, -24, 13], [10, -24, 12]];
    for (const [x, y, r] of puffs) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (s === 'dandy_part' || s === 'comma_perm') {
    // Sleek side-swept / comma bangs
    ctx.beginPath();
    ctx.moveTo(-43, -2);
    ctx.bezierCurveTo(-46, -38, -26, -49, 2, -48);
    ctx.bezierCurveTo(28, -48, 45, -36, 43, -2);
    ctx.quadraticCurveTo(28, -16, 8, -4);
    ctx.quadraticCurveTo(-2, -16, -6, -22);
    if (s === 'comma_perm') {
      ctx.quadraticCurveTo(-16, -6, -28, -5);
      ctx.quadraticCurveTo(-36, -12, -43, -2);
    } else {
      ctx.quadraticCurveTo(-24, -10, -43, -2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'hime_cut') {
    // Straight bangs + signature cheek-length side blocks
    ctx.beginPath();
    ctx.moveTo(-43, -4);
    ctx.bezierCurveTo(-45, -38, -26, -48, 0, -48);
    ctx.bezierCurveTo(26, -48, 45, -38, 43, -4);
    ctx.lineTo(43, 28);
    ctx.lineTo(31, 28);
    ctx.lineTo(30, -10);
    ctx.lineTo(-30, -10);
    ctx.lineTo(-31, 28);
    ctx.lineTo(-43, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Classic villager / bob / bangs cap
    ctx.beginPath();
    ctx.moveTo(-43, -2);
    ctx.bezierCurveTo(-45, -37, -26, -48, 0, -48);
    ctx.bezierCurveTo(26, -48, 45, -37, 43, -2);
    if (s === 'short_boy' || s === 'wolf_cut') {
      ctx.lineTo(32, -10);
      ctx.lineTo(20, -4);
      ctx.lineTo(10, -18);
      ctx.lineTo(-2, -6);
      ctx.lineTo(-14, -19);
      ctx.lineTo(-26, -6);
      ctx.lineTo(-34, -12);
    } else {
      ctx.lineTo(32, -10);
      ctx.lineTo(18, -8);
      ctx.lineTo(11, -19);
      ctx.lineTo(4, -8);
      ctx.lineTo(-8, -8);
      ctx.lineTo(-15, -19);
      ctx.lineTo(-22, -8);
      ctx.lineTo(-34, -10);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Soft glossy hair band
  ctx.fillStyle = hc.shine || 'rgba(255,255,245,0.45)';
  ctx.globalAlpha = 0.42;
  ctx.beginPath();
  ctx.ellipse(-12, -31, 14, 4.5, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (hc.sparkly) {
    ctx.fillStyle = '#FFE98A';
    for (const [sx, sy, sr] of [[-20, -24, 2.2], [16, -30, 2.5], [4, -20, 1.8]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
