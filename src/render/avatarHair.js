// Soft 3D Clay / Storybook Hair Renderer (ACNH-inspired, 21 styles × 19 colors)
// Uses multi-stop gradients, silky sunlit crown halos, feathered bangs notches & soft rim strokes.

import { getCatalogItem } from '../data/catalog.js';

function mixHex(hex, amt) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return hex;
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amt));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amt));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amt));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function resolveHairFill(ctx, hairColorMeta, boundsY = -50, boundsH = 98) {
  if (!hairColorMeta) return '#8C5230';
  if (hairColorMeta.rainbow) {
    const g = ctx.createLinearGradient(-44, boundsY, 44, boundsY + boundsH);
    g.addColorStop(0, '#FF88B0');
    g.addColorStop(0.26, '#FFD772');
    g.addColorStop(0.52, '#70D9B0');
    g.addColorStop(0.76, '#6EB9F0');
    g.addColorStop(1, '#B394F0');
    return g;
  }
  if (hairColorMeta.gradient) {
    const g = ctx.createLinearGradient(0, boundsY, 0, boundsY + boundsH);
    g.addColorStop(0, hairColorMeta.gradient[0]);
    g.addColorStop(0.58, mixHex(hairColorMeta.gradient[0], 18));
    g.addColorStop(1, hairColorMeta.gradient[1]);
    return g;
  }
  if (hairColorMeta.sparkly) {
    const g = ctx.createLinearGradient(-38, boundsY, 38, boundsY + boundsH);
    g.addColorStop(0, '#5A56C4');
    g.addColorStop(0.55, '#332E82');
    g.addColorStop(1, '#845EC9');
    return g;
  }
  // Subtle dark-to-crimson ombré nod to Ref 3 for cherry_red
  if (hairColorMeta.id === 'cherry_red') {
    const g = ctx.createLinearGradient(0, boundsY, 0, boundsY + boundsH);
    g.addColorStop(0, '#3C2729');
    g.addColorStop(0.42, '#5A252B');
    g.addColorStop(0.78, '#C83B40');
    g.addColorStop(1, '#E05752');
    return g;
  }
  const g = ctx.createLinearGradient(0, boundsY, 0, boundsY + boundsH);
  g.addColorStop(0, mixHex(hairColorMeta.color, 26));
  g.addColorStop(0.48, hairColorMeta.color);
  g.addColorStop(1, hairColorMeta.shade);
  return g;
}

function softHairStroke(ctx, hc) {
  ctx.strokeStyle = hc?.shade ? `${hc.shade}58` : 'rgba(92, 58, 36, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function drawCrownHaloSheen(ctx, hc, yCenter = -30, rx = 28) {
  ctx.save();
  const shineCol = hc?.shine || '#FFF9E8';
  const g = ctx.createRadialGradient(-8, yCenter, 2, 0, yCenter + 2, rx + 8);
  g.addColorStop(0, shineCol);
  g.addColorStop(0.55, shineCol);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(-3, yCenter, rx, 9.5, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWigBack(ctx, wig, hairColorId, bobY = 0, isRearView = false) {
  if (!wig || wig.style === 'bald') return;
  const hc = getCatalogItem('hairColor', hairColorId || 'brown');
  ctx.save();
  ctx.translate(0, bobY);

  const fill = resolveHairFill(ctx, hc, -50, 96);
  ctx.fillStyle = fill;
  softHairStroke(ctx, hc);

  const s = wig.style;
  if (s === 'pigtails') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(sx * 48, 12, 16.5, 24, sx * -0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cute pastel hair tie
      ctx.fillStyle = '#FFD966';
      ctx.strokeStyle = 'rgba(170, 118, 22, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx * 41, -6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      softHairStroke(ctx, hc);
    }
  } else if (s === 'braids') {
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.ellipse(sx * (43 + i * 1.4), 7 + i * 10.5, 8.2, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#FF8FA6';
      ctx.beginPath();
      ctx.arc(sx * 47, 45, 5, 0, Math.PI * 2);
      ctx.fill();
      softHairStroke(ctx, hc);
    }
  } else if (s === 'drill_twins') {
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.ellipse(sx * (46 + (i % 2) * 2.5), 3 + i * 10.5, 13.5 - i * 1.1, 8.2, sx * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (s === 'buns') {
    ctx.beginPath();
    ctx.arc(-31, -38, 14.5, 0, Math.PI * 2);
    ctx.arc(31, -38, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (s === 'ponytail') {
    // High bouncy ponytail silhouette matching Ref 2 (arcing high above crown + cute side flick!)
    ctx.beginPath();
    ctx.moveTo(isRearView ? -10 : 2, -46);
    ctx.quadraticCurveTo(isRearView ? 18 : 26, -70, isRearView ? 34 : 44, -44);
    ctx.quadraticCurveTo(isRearView ? 28 : 42, -24, isRearView ? 6 : 16, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(isRearView ? 28 : 34, -36);
    ctx.quadraticCurveTo(isRearView ? 50 : 54, -44, isRearView ? 52 : 56, -54);
    ctx.quadraticCurveTo(isRearView ? 46 : 48, -28, isRearView ? 30 : 34, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'half_up') {
    ctx.beginPath();
    ctx.moveTo(-47, -6);
    ctx.bezierCurveTo(-53, 24, -44, 42, -26, 44);
    ctx.lineTo(26, 44);
    ctx.bezierCurveTo(44, 42, 53, 24, 47, -6);
    ctx.arc(0, -10, 44, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -44, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFA8BA';
    ctx.beginPath();
    ctx.ellipse(0, -37, 8, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    softHairStroke(ctx, hc);
  } else if (s === 'long' || s === 'hime_cut') {
    ctx.beginPath();
    ctx.moveTo(-46, -10);
    ctx.bezierCurveTo(-54, 24, -44, 46, -26, 46);
    ctx.lineTo(26, 46);
    ctx.bezierCurveTo(44, 46, 54, 24, 46, -10);
    ctx.arc(0, -10, 44, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'wolf_cut') {
    // Wispy flared bob tips (Ref 3 vibe!)
    ctx.beginPath();
    ctx.moveTo(-45, -8);
    ctx.bezierCurveTo(-52, 16, -46, 30, -54, 34);
    ctx.quadraticCurveTo(-40, 36, -38, 41);
    ctx.quadraticCurveTo(-24, 36, -18, 40);
    ctx.quadraticCurveTo(0, 32, 18, 40);
    ctx.quadraticCurveTo(24, 36, 38, 41);
    ctx.quadraticCurveTo(40, 36, 54, 34);
    ctx.bezierCurveTo(46, 30, 52, 16, 45, -8);
    ctx.arc(0, -10, 44, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'bob') {
    // Classic flared soft A-line ACNH bob (matching Ref 1!)
    ctx.beginPath();
    ctx.moveTo(-44, -14);
    ctx.bezierCurveTo(-42, -45, -24, -52, 0, -52);
    ctx.bezierCurveTo(24, -52, 42, -45, 44, -14);
    ctx.bezierCurveTo(51, 8, 56, 26, 49, 34);
    ctx.quadraticCurveTo(38, 40, 26, 36);
    ctx.lineTo(-26, 36);
    ctx.quadraticCurveTo(-38, 40, -49, 34);
    ctx.bezierCurveTo(-56, 26, -51, 8, -44, -14);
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
    ctx.ellipse(0, -3, 44.5, 41.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawCrownHaloSheen(ctx, hc, -20, 26);
    if (hc.sparkly) {
      ctx.fillStyle = '#FFE98A';
      for (const [sx, sy, sr] of [[-16, -16, 2.4], [14, -4, 2], [-4, 14, 2.2]]) {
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
    // Gentle soft clay highlight on adorable bald head
    ctx.save();
    const g = ctx.createRadialGradient(-13, -29, 2, -11, -27, 15);
    g.addColorStop(0, 'rgba(255, 253, 246, 0.78)');
    g.addColorStop(1, 'rgba(255, 253, 246, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-11, -28, 15, 7.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const hc = getCatalogItem('hairColor', hairColorId || 'brown');
  const fill = resolveHairFill(ctx, hc, -52, 56);

  ctx.save();

  // Soft warm forehead shadow cast onto skin directly under bangs!
  ctx.save();
  ctx.fillStyle = 'rgba(176, 108, 72, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, -10, 39, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = fill;
  softHairStroke(ctx, hc);

  const s = wig.style;
  if (s === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-43, -4);
    ctx.lineTo(-47, -27);
    ctx.lineTo(-29, -30);
    ctx.lineTo(-23, -52);
    ctx.lineTo(-5, -39);
    ctx.lineTo(10, -56);
    ctx.lineTo(20, -37);
    ctx.lineTo(41, -46);
    ctx.lineTo(39, -20);
    ctx.lineTo(43, -4);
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
    ctx.lineTo(-10, -59);
    ctx.lineTo(4, -46);
    ctx.lineTo(12, -61);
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
    ctx.beginPath();
    ctx.moveTo(-43, -2);
    ctx.bezierCurveTo(-46, -38, -26, -50, 2, -49);
    ctx.bezierCurveTo(28, -49, 45, -37, 43, -2);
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
    ctx.beginPath();
    ctx.moveTo(-43, -6);
    ctx.bezierCurveTo(-45, -40, -26, -50, 0, -50);
    ctx.bezierCurveTo(26, -50, 45, -40, 43, -6);
    ctx.lineTo(43, 28);
    ctx.lineTo(31, 28);
    ctx.lineTo(30, -11);
    ctx.lineTo(-30, -11);
    ctx.lineTo(-31, 28);
    ctx.lineTo(-43, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Soft ACNH blunt bangs with gentle tapered parting notches (matching Ref 1 & Ref 2!)
    ctx.beginPath();
    ctx.moveTo(-44, -6);
    ctx.bezierCurveTo(-45, -42, -25, -51, 0, -51);
    ctx.bezierCurveTo(25, -51, 45, -42, 44, -6);
    ctx.quadraticCurveTo(36, -11, 28, -10);
    // Right parting notch
    ctx.lineTo(22, -18);
    ctx.lineTo(18, -10);
    // Center bang sweep
    ctx.quadraticCurveTo(8, -11, 2, -10);
    ctx.lineTo(0, -19);
    ctx.lineTo(-3, -10);
    // Left bang sweep
    ctx.quadraticCurveTo(-12, -11, -18, -10);
    ctx.lineTo(-22, -18);
    ctx.lineTo(-28, -10);
    ctx.quadraticCurveTo(-36, -11, -44, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Silky crown halo sheen across top of bangs
  drawCrownHaloSheen(ctx, hc, -32, 30);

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
