// 10-Year Character Designer Hair Renderer (v8 — Plush Sculpted 3D Clay Hair matching icon-512.png!)
// Zero boxy cutouts or flat polygons: every style uses layered organic curved locks,
// plush inward-curled cheek framing, soft multi-stop clay lighting, silky curved highlights,
// and warm ambient forehead shadow. Supports all 28 WIGS × 24 HAIR_COLORS.

import { getCatalogItem } from '../data/catalog.js';

function mixHex(hex, amt) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return hex;
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amt));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amt));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amt));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function resolveHairFill(ctx, hairColorMeta, boundsY = -52, boundsH = 104) {
  if (!hairColorMeta) return '#8C5230';
  if (hairColorMeta.rainbow) {
    const g = ctx.createLinearGradient(-44, boundsY, 44, boundsY + boundsH);
    g.addColorStop(0, '#FF88B0');
    g.addColorStop(0.24, '#FFD772');
    g.addColorStop(0.5, '#74DCB4');
    g.addColorStop(0.76, '#6EB9F0');
    g.addColorStop(1, '#B394F0');
    return g;
  }
  if (hairColorMeta.gradient) {
    const g = ctx.createLinearGradient(0, boundsY, 0, boundsY + boundsH);
    g.addColorStop(0, hairColorMeta.gradient[0]);
    g.addColorStop(0.55, mixHex(hairColorMeta.gradient[0], 10));
    g.addColorStop(1, hairColorMeta.gradient[1]);
    return g;
  }
  if (hairColorMeta.id === 'cherry_red') {
    const g = ctx.createLinearGradient(0, boundsY, 0, boundsY + boundsH);
    g.addColorStop(0, '#362326');
    g.addColorStop(0.45, '#592329');
    g.addColorStop(0.8, '#C83B40');
    g.addColorStop(1, '#E65C55');
    return g;
  }
  if (hairColorMeta.id === 'galaxy_sparkle') {
    const g = ctx.createLinearGradient(-38, boundsY, 38, boundsY + boundsH);
    g.addColorStop(0, '#5A56C4');
    g.addColorStop(0.52, '#2F297A');
    g.addColorStop(1, '#8A5AD4');
    return g;
  }
  if (hairColorMeta.id === 'gold_sparkle') {
    const g = ctx.createLinearGradient(-34, boundsY, 34, boundsY + boundsH);
    g.addColorStop(0, '#FFE47D');
    g.addColorStop(0.55, '#EAB132');
    g.addColorStop(1, '#C98A16');
    return g;
  }
  const g = ctx.createLinearGradient(0, boundsY, 0, boundsY + boundsH);
  g.addColorStop(0, mixHex(hairColorMeta.color, 34));
  g.addColorStop(0.44, hairColorMeta.color);
  g.addColorStop(1, hairColorMeta.shade);
  return g;
}

function softHairStroke(ctx, hc) {
  ctx.strokeStyle = hc?.shade ? `${hc.shade}48` : 'rgba(84, 52, 32, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function drawCrownHaloSheen(ctx, hc, yCenter = -28, rx = 26) {
  ctx.save();
  const shineCol = hc?.shine || '#FFF9E8';
  const g = ctx.createRadialGradient(-7, yCenter - 2, 2, 0, yCenter + 1, rx + 8);
  g.addColorStop(0, shineCol);
  g.addColorStop(0.55, shineCol);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(-2, yCenter, rx, 7.8, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Silky twin sunlit hair-shine arcs (icon-512.png signature!)
  ctx.strokeStyle = shineCol;
  ctx.globalAlpha = 0.44;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -10, 29.5, Math.PI * 1.18, Math.PI * 1.46);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -10, 29.5, Math.PI * 1.56, Math.PI * 1.78);
  ctx.stroke();
  ctx.restore();
}

function drawSparkleDots(ctx, hc, rear = false) {
  if (!hc?.sparkly) return;
  ctx.fillStyle = hc.id === 'gold_sparkle' ? '#FFFCE0' : '#FFE98A';
  const pts = rear
    ? [[-14, -18, 2.2], [12, -6, 1.9], [-2, 12, 2.1], [18, 10, 1.6]]
    : [[-18, -22, 2.1], [15, -28, 2.4], [3, -18, 1.7]];
  for (const [sx, sy, sr] of pts) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWigBack(ctx, wig, hairColorId, bobY = 0, isRearView = false) {
  if (!wig || wig.style === 'bald') return;
  const hc = getCatalogItem('hairColor', hairColorId || 'brown');
  const id = wig.id || '';
  const s = wig.style;
  ctx.save();
  ctx.translate(0, bobY);

  const fill = resolveHairFill(ctx, hc, -50, 102);
  ctx.fillStyle = fill;
  softHairStroke(ctx, hc);

  if (s === 'pigtails') {
    const isCurlyTwin = id === 'curly_twins';
    for (const sx of [-1, 1]) {
      ctx.fillStyle = fill;
      if (isCurlyTwin) {
        for (const [dx, dy, r] of [[42, -2, 12.5], [50, 12, 14.5], [46, 27, 12.5]]) {
          ctx.beginPath();
          ctx.arc(sx * dx, dy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(sx * 34, -8);
        ctx.bezierCurveTo(sx * 55, -10, sx * 62, 16, sx * 51, 36);
        ctx.quadraticCurveTo(sx * 40, 38, sx * 35, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#FF94AE';
      ctx.strokeStyle = 'rgba(170, 72, 102, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(sx * 39, -6, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      softHairStroke(ctx, hc);
    }
  } else if (s === 'braids') {
    const longPrincess = id === 'princess_braid';
    const links = longPrincess ? 5 : 4;
    for (const sx of [-1, 1]) {
      for (let i = 0; i < links; i++) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.ellipse(sx * (40 + i * 1.2), 6 + i * 9.5, 7.8 - i * 0.35, 6.8, sx * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = longPrincess ? '#FFE066' : '#FF8FA6';
      ctx.beginPath();
      ctx.arc(sx * (40 + links * 1.2), 5 + links * 9.5, 4.8, 0, Math.PI * 2);
      ctx.fill();
      softHairStroke(ctx, hc);
    }
  } else if (s === 'drill_twins') {
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.ellipse(sx * (44 + (i % 2) * 2), 4 + i * 10, 12.8 - i * 1.1, 7.8, sx * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (s === 'buns') {
    const isSpace = id === 'space_buns';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(sx * (isSpace ? 32 : 28), isSpace ? -39 : -35, isSpace ? 15 : 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isSpace) {
        ctx.strokeStyle = '#FFD666';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(sx * 32, -39, 17.5, 5, sx * 0.4, 0, Math.PI * 2);
        ctx.stroke();
        softHairStroke(ctx, hc);
      }
    }
  } else if (s === 'ponytail') {
    const side = id === 'side_ponytail';
    const longTail = id === 'galaxy_long';
    ctx.beginPath();
    if (side) {
      ctx.moveTo(isRearView ? -26 : 26, -12);
      ctx.bezierCurveTo(isRearView ? -52 : 52, -16, isRearView ? -58 : 58, 12, isRearView ? -48 : 48, 36);
      ctx.quadraticCurveTo(isRearView ? -38 : 38, 28, isRearView ? -34 : 34, 4);
    } else {
      ctx.moveTo(isRearView ? -8 : 2, -44);
      ctx.quadraticCurveTo(isRearView ? 16 : 24, -69, isRearView ? 32 : 42, -42);
      ctx.quadraticCurveTo(isRearView ? 28 : 42, longTail ? -6 : -22, isRearView ? 8 : 16, -32);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!side) {
      ctx.beginPath();
      ctx.moveTo(isRearView ? 26 : 31, -34);
      ctx.quadraticCurveTo(isRearView ? 48 : 50, -41, isRearView ? 51 : 53, -50);
      ctx.quadraticCurveTo(isRearView ? 44 : 46, -26, isRearView ? 28 : 32, -21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (longTail) {
      ctx.beginPath();
      ctx.moveTo(32, -28);
      ctx.bezierCurveTo(56, -8, 56, 30, 38, 54);
      ctx.quadraticCurveTo(28, 36, 26, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (s === 'half_up') {
    const layered = id === 'idol_layered';
    ctx.beginPath();
    ctx.moveTo(-42, -8);
    ctx.bezierCurveTo(-48, 18, -40, layered ? 42 : 38, -24, layered ? 46 : 40);
    ctx.quadraticCurveTo(0, layered ? 50 : 44, 24, layered ? 46 : 40);
    ctx.bezierCurveTo(40, layered ? 42 : 38, 48, 18, 42, -8);
    ctx.arc(0, -10, 41, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -43, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFA4BA';
    ctx.beginPath();
    ctx.ellipse(-6, -35, 6.5, 3.4, 0.2, 0, Math.PI * 2);
    ctx.ellipse(6, -35, 6.5, 3.4, -0.2, 0, Math.PI * 2);
    ctx.fill();
    softHairStroke(ctx, hc);
  } else if (s === 'long' || s === 'hime_cut') {
    const wavy = id === 'rainbow_wave';
    ctx.beginPath();
    ctx.moveTo(-42, -10);
    if (wavy) {
      ctx.bezierCurveTo(-50, 8, -40, 22, -48, 34);
      ctx.quadraticCurveTo(-40, 48, -22, 48);
      ctx.quadraticCurveTo(0, 52, 22, 48);
      ctx.quadraticCurveTo(40, 48, 48, 34);
      ctx.bezierCurveTo(40, 22, 50, 8, 42, -10);
    } else {
      ctx.bezierCurveTo(-49, 20, -42, 42, -24, 44);
      ctx.quadraticCurveTo(0, 48, 24, 44);
      ctx.bezierCurveTo(42, 42, 49, 20, 42, -10);
    }
    ctx.arc(0, -10, 41, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'wolf_cut') {
    ctx.beginPath();
    ctx.moveTo(-41, -10);
    ctx.bezierCurveTo(-48, 12, -42, 26, -50, 32);
    ctx.quadraticCurveTo(-39, 34, -36, 40);
    ctx.quadraticCurveTo(-24, 34, -18, 40);
    ctx.quadraticCurveTo(0, 33, 18, 40);
    ctx.quadraticCurveTo(24, 34, 36, 40);
    ctx.quadraticCurveTo(39, 34, 50, 32);
    ctx.bezierCurveTo(42, 26, 48, 12, 41, -10);
    ctx.arc(0, -10, 40, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'bob') {
    // Plush sculpted 3D clay A-line bob with curled inward tips (matches icon-512.png!)
    ctx.beginPath();
    ctx.moveTo(-41, -14);
    ctx.bezierCurveTo(-39, -43, -22, -49, 0, -49);
    ctx.bezierCurveTo(22, -49, 39, -43, 41, -14);
    ctx.bezierCurveTo(50, 7, 52, 26, 42, 35);
    ctx.quadraticCurveTo(31, 40, 19, 33);
    ctx.lineTo(-19, 33);
    ctx.quadraticCurveTo(-31, 40, -42, 35);
    ctx.bezierCurveTo(-52, 26, -50, 7, -41, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft sculpted 3D hair-strand highlight ribbons wrapping inward along bob sides
    ctx.save();
    ctx.strokeStyle = hc?.shine ? `${hc.shine}5A` : 'rgba(255, 248, 220, 0.38)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 36, -6);
      ctx.bezierCurveTo(sx * 46, 10, sx * 45, 23, sx * 36, 31);
      ctx.stroke();
    }
    ctx.restore();
  } else if (s === 'curly' || s === 'afro') {
    const isAfro = s === 'afro';
    const r = isAfro ? 19 : 13.5;
    const pts = isAfro
      ? [[-32, -20], [-18, -38], [2, -43], [22, -36], [35, -16], [35, 6], [-35, 6]]
      : [[-33, -12], [-25, -30], [0, -37], [25, -30], [33, -12]];
    for (const [px, py] of pts) {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  if (isRearView) {
    // Sculpted 3D layered back-of-head hair (NO bowling-ball oval! Soft tapered nape + strand texture!)
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, -47.5);
    ctx.bezierCurveTo(26, -47.5, 42, -32, 41.5, -2);
    ctx.bezierCurveTo(41, 18, 32, 31, 21, 35.5);
    // Soft feathered nape locks curving cleanly around the neck!
    ctx.quadraticCurveTo(13, 39, 7, 34.5);
    ctx.quadraticCurveTo(0, 38.5, -7, 34.5);
    ctx.quadraticCurveTo(-13, 39, -21, 35.5);
    ctx.bezierCurveTo(-32, 31, -41, 18, -41.5, -2);
    ctx.bezierCurveTo(-42, -32, -26, -47.5, 0, -47.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft curved clay hair-strand lines flowing from crown to nape!
    ctx.save();
    ctx.strokeStyle = hc?.shade ? `${hc.shade}3C` : 'rgba(60, 40, 22, 0.24)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (const sx of [-22, -9, 9, 22]) {
      ctx.beginPath();
      ctx.moveTo(sx * 0.45, -34);
      ctx.quadraticCurveTo(sx * 1.15, -2, sx * 0.9, 31);
      ctx.stroke();
    }
    ctx.restore();

    drawCrownHaloSheen(ctx, hc, -22, 24);
    drawSparkleDots(ctx, hc, true);
  }

  ctx.restore();
}

function drawPlushClayBangs(ctx, hc, isBob = false) {
  const fill = resolveHairFill(ctx, hc, -50, 64);
  ctx.fillStyle = fill;
  softHairStroke(ctx, hc);

  // Soft voluminous crown dome with gently swept curved bangs (matches icon-512.png!)
  ctx.beginPath();
  ctx.moveTo(-40.5, -1);
  ctx.bezierCurveTo(-43.5, -36, -24, -49.5, 0, -49.5);
  ctx.bezierCurveTo(24, -49.5, 43.5, -36, 40.5, -1);
  // Soft organic curved bang sweep (gentle tapered parting sweeps, NO robotic jagged zig-zags!)
  ctx.quadraticCurveTo(33, -11, 24, -8.5);
  ctx.quadraticCurveTo(21.5, -16, 18.5, -19);
  ctx.quadraticCurveTo(17.5, -11, 14.5, -8.5);
  ctx.quadraticCurveTo(6, -7.2, 1.5, -9.2);
  ctx.quadraticCurveTo(-1, -18, -3.5, -21);
  ctx.quadraticCurveTo(-5, -12, -8, -8.5);
  ctx.quadraticCurveTo(-17, -7.5, -24, -9.5);
  ctx.quadraticCurveTo(-32, -12, -40.5, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered 3D clay curved center & side lock highlights (gives plush toy volume!)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = hc?.shade ? `${hc.shade}3A` : 'rgba(84, 52, 32, 0.22)';
  ctx.lineWidth = 1.3;
  for (const [x0, x1] of [[-21, -24], [-3, -4], [17, 19]]) {
    ctx.beginPath();
    ctx.moveTo(x0, -37);
    ctx.quadraticCurveTo((x0 + x1) * 0.5, -24, x1, -16);
    ctx.stroke();
  }
  ctx.strokeStyle = hc?.shine ? `${hc.shine}5A` : 'rgba(255, 248, 214, 0.38)';
  ctx.lineWidth = 3.0;
  for (const hx of [-13, 8]) {
    ctx.beginPath();
    ctx.moveTo(hx * 0.78, -40);
    ctx.quadraticCurveTo(hx * 1.08, -26, hx * 1.02, -12.5);
    ctx.stroke();
  }
  ctx.restore();

  // Plush inward-curled cheek-framing side curtains (tucks warmly around cheeks like icon-512.png!)
  for (const sx of [-1, 1]) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(sx * 31.5, -19);
    ctx.bezierCurveTo(sx * 44, -14, sx * (isBob ? 46 : 42), isBob ? 15 : 6, sx * (isBob ? 35 : 35), isBob ? 28 : 13);
    ctx.quadraticCurveTo(sx * 29.5, isBob ? 16 : 4, sx * 30, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

export function drawWigFront(ctx, wig, hairColorId) {
  if (!wig || wig.style === 'bald') {
    ctx.save();
    const g = ctx.createRadialGradient(-12, -26, 2, -10, -24, 14);
    g.addColorStop(0, 'rgba(255, 253, 246, 0.76)');
    g.addColorStop(1, 'rgba(255, 253, 246, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-10, -25, 13, 6.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const hc = getCatalogItem('hairColor', hairColorId || 'brown');
  const fill = resolveHairFill(ctx, hc, -50, 56);
  const s = wig.style;
  const id = wig.id || '';

  ctx.save();

  // Warm curved forehead cast shadow right underneath bangs
  ctx.save();
  const fg = ctx.createLinearGradient(0, -16, 0, 3);
  fg.addColorStop(0, 'rgba(155, 88, 52, 0.25)');
  fg.addColorStop(0.65, 'rgba(176, 108, 72, 0.11)');
  fg.addColorStop(1, 'rgba(176, 108, 72, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.ellipse(0, -6.5, 36.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = fill;
  softHairStroke(ctx, hc);

  if (s === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-40, -1);
    ctx.quadraticCurveTo(-45, -20, -36, -32);
    ctx.quadraticCurveTo(-24, -49, -15, -45);
    ctx.quadraticCurveTo(-12, -52, -4, -39);
    ctx.quadraticCurveTo(8, -56, 17, -38);
    ctx.quadraticCurveTo(32, -48, 37, -26);
    ctx.quadraticCurveTo(44, -14, 40, -1);
    ctx.quadraticCurveTo(22, -12, 10, -6);
    ctx.quadraticCurveTo(2, -15, -10, -6);
    ctx.quadraticCurveTo(-24, -12, -40, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'mohawk_sport') {
    ctx.beginPath();
    ctx.moveTo(-39, -1);
    ctx.bezierCurveTo(-39, -28, -22, -37, -12, -39);
    ctx.quadraticCurveTo(-9, -56, 3, -44);
    ctx.quadraticCurveTo(11, -58, 18, -39);
    ctx.bezierCurveTo(31, -33, 39, -20, 39, -1);
    ctx.quadraticCurveTo(19, -12, 0, -9);
    ctx.quadraticCurveTo(-19, -12, -39, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (s === 'curly' || s === 'afro') {
    const isAfro = s === 'afro';
    const puffs = isAfro
      ? [[-31, -16, 15.5], [-18, -35, 17.5], [0, -42, 18.5], [18, -35, 17.5], [31, -16, 15.5], [-13, -19, 12], [13, -19, 12]]
      : [[-31, -14, 13], [-16, -29, 14.5], [0, -36, 15.5], [16, -29, 14.5], [31, -14, 13], [-7, -20, 12], [9, -20, 11.5]];
    for (const [x, y, r] of puffs) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (s === 'dandy_part' || s === 'comma_perm') {
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.bezierCurveTo(-43, -36, -24, -48, 2, -47);
    ctx.bezierCurveTo(26, -47, 42, -35, 40, 0);
    ctx.quadraticCurveTo(26, -12, 10, -4);
    ctx.quadraticCurveTo(0, -14, -5, -20);
    if (s === 'comma_perm') {
      ctx.bezierCurveTo(-12, -4, -22, -2, -27, -6);
      ctx.quadraticCurveTo(-34, -10, -40, 0);
    } else {
      ctx.quadraticCurveTo(-22, -10, -40, 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * 33, -12);
      ctx.quadraticCurveTo(sx * 42, 0, sx * 36, 11);
      ctx.quadraticCurveTo(sx * 32, 3, sx * 32, -8);
      ctx.closePath();
      ctx.fill();
    }
  } else if (s === 'hime_cut') {
    drawPlushClayBangs(ctx, hc, false);
    for (const sx of [-1, 1]) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(sx === -1 ? -40.5 : 29.5, -14, 11, 36, [0, 0, 5, 5]);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    const isBobLike = ['bob', 'wolf_cut', 'long', 'half_up', 'braids', 'pigtails'].includes(s);
    drawPlushClayBangs(ctx, hc, isBobLike);
    if (id === 'silver_star') {
      ctx.fillStyle = '#FFE47D';
      ctx.beginPath();
      ctx.arc(17, -18, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawCrownHaloSheen(ctx, hc, -29, 26);
  drawSparkleDots(ctx, hc, false);
  ctx.restore();
}
