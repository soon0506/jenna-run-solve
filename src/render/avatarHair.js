// 3D Clay Hair Engine (v11 — Real 3D Clay Hair Sprites × 24-Color Offscreen Pixel Tinting + 2.5D Parallax & Secondary Motion)
// - Maps all 28 WIGS styles onto 8 sculpted ivory 3D clay hair sprites (front/back) matching assets/icon-512.png
// - Real-time offscreen pixel tinting preserves 100% of 3D clay strand shadows & glossy highlights across all 24 HAIR_COLORS
//   (solid, 2-tone gradient, ombre, rainbow, gold/galaxy sparkle)
// - Supports 2.5D spherical head parallax (headYaw) and runner vertical velocity secondary motion (vy, landSquash)
// - Keeps smooth vector fallback before sprites finish loading on first paint.

import { getCatalogItem } from '../data/catalog.js';
import { getSprite, preloadCoreSprites } from './spriteAtlas.js';

preloadCoreSprites([
  'hair_bob_front', 'hair_bob_back',
  'hair_short_front', 'hair_short_back',
  'hair_long_back', 'hair_pigtails_back',
  'hair_ponytail_back', 'hair_buns_back'
]);

const tintedHairCache = new Map();

function hexToRgb(hex) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return [140, 82, 48];
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16)
  ];
}

function lerpRgb(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k
  ];
}

function mixHex(hex, amt) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return hex;
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amt));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amt));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amt));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

const RAINBOW_STOPS = [
  [255, 136, 176],
  [255, 215, 114],
  [116, 220, 180],
  [110, 185, 240],
  [179, 148, 240]
];

function sampleMultiStop(stops, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  return lerpRgb(stops[idx], stops[idx + 1], scaled - idx);
}

// Offscreen 3D clay hair tinting engine: preserves sculpted strand valleys & specular sheen
function getTintedHairSprite(spriteKey, hairColorMeta) {
  const sp = getSprite(spriteKey);
  if (!sp) return null;
  const hc = hairColorMeta || { id: 'brown', color: '#8C5230', shade: '#5E3219', shine: '#C48A62' };
  const cacheKey = `${spriteKey}::${hc.id}`;
  if (tintedHairCache.has(cacheKey)) return tintedHairCache.get(cacheKey);
  if (typeof document === 'undefined') return sp;

  const iw = sp.naturalWidth || sp.width || 1;
  const ih = sp.naturalHeight || sp.height || 1;
  const cv = document.createElement('canvas');
  cv.width = iw;
  cv.height = ih;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(sp, 0, 0);

  try {
    const imgData = c.getImageData(0, 0, iw, ih);
    const d = imgData.data;

    const baseRgb = hexToRgb(hc.color || '#8C5230');
    const shadeRgb = hexToRgb(hc.shade || '#5E3219');
    const shineRgb = hexToRgb(hc.shine || '#FFF4D6');
    const grad0 = hc.gradient ? hexToRgb(hc.gradient[0]) : null;
    const grad1 = hc.gradient ? hexToRgb(hc.gradient[1]) : null;

    const isRainbow = Boolean(hc.rainbow);
    const isCherry = hc.id === 'cherry_red';
    const isGalaxy = hc.id === 'galaxy_sparkle';
    const isGold = hc.id === 'gold_sparkle';

    const cherryStops = [[58, 34, 38], [102, 34, 42], [204, 58, 64], [238, 98, 90]];
    const galaxyStops = [[94, 90, 202], [46, 40, 124], [142, 92, 218]];
    const goldStops = [[255, 232, 130], [234, 177, 50], [198, 134, 22]];

    for (let y = 0; y < ih; y++) {
      const ny = y / ih;
      for (let x = 0; x < iw; x++) {
        const o = (y * iw + x) * 4;
        if (d[o + 3] < 6) continue;

        const r = d[o], g = d[o + 1], b = d[o + 2];
        // Base ivory clay sprite luminance sits roughly in [0.48 .. 0.99]
        const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
        // Normalize clay shading curve into [0 .. 1] while keeping deep strand creases crisp
        const tShade = Math.max(0, Math.min(1, (lum - 0.48) / 0.48));

        let midRgb = baseRgb;
        let darkRgb = shadeRgb;
        if (isRainbow) {
          const nx = x / iw;
          midRgb = sampleMultiStop(RAINBOW_STOPS, nx * 0.72 + ny * 0.28);
          darkRgb = [midRgb[0] * 0.62, midRgb[1] * 0.62, midRgb[2] * 0.62];
        } else if (grad0 && grad1) {
          midRgb = lerpRgb(grad0, grad1, Math.pow(ny, 0.92));
          darkRgb = [midRgb[0] * 0.64, midRgb[1] * 0.64, midRgb[2] * 0.64];
        } else if (isCherry) {
          midRgb = sampleMultiStop(cherryStops, ny);
          darkRgb = [midRgb[0] * 0.58, midRgb[1] * 0.58, midRgb[2] * 0.58];
        } else if (isGalaxy) {
          const nx = x / iw;
          midRgb = sampleMultiStop(galaxyStops, nx * 0.45 + ny * 0.55);
          darkRgb = [midRgb[0] * 0.55, midRgb[1] * 0.55, midRgb[2] * 0.55];
        } else if (isGold) {
          midRgb = sampleMultiStop(goldStops, ny);
          darkRgb = [midRgb[0] * 0.66, midRgb[1] * 0.62, midRgb[2] * 0.52];
        }

        let outRgb;
        if (tShade < 0.55) {
          // Crease shadow -> midtone
          outRgb = lerpRgb(darkRgb, midRgb, tShade / 0.55);
        } else {
          // Midtone -> glossy clay specular highlight
          const hiT = Math.pow((tShade - 0.55) / 0.45, 1.35);
          outRgb = lerpRgb(midRgb, shineRgb, hiT * 0.58);
        }

        // Extra crisp specular pop on top-most bright ridges
        const specBoost = lum > 0.93 ? (lum - 0.93) * 280 : 0;
        d[o] = Math.min(255, Math.max(0, Math.round(outRgb[0] + specBoost)));
        d[o + 1] = Math.min(255, Math.max(0, Math.round(outRgb[1] + specBoost)));
        d[o + 2] = Math.min(255, Math.max(0, Math.round(outRgb[2] + specBoost)));
      }
    }

    c.putImageData(imgData, 0, 0);
    tintedHairCache.set(cacheKey, cv);
    return cv;
  } catch {
    return sp;
  }
}

// Maps all 28 WIGS to our 8 3D clay hair sprites + per-style proportions & accents
function resolveWigClaySpec(wig) {
  if (!wig || wig.style === 'bald') return null;
  const s = wig.style;
  const id = wig.id || '';

  if (s === 'pigtails' || s === 'drill_twins') {
    return {
      frontKey: 'hair_bob_front',
      backKey: 'hair_pigtails_back',
      frontRect: { cx: 0, cy: -1, w: 94, h: 86 },
      backRectFrontView: { cx: 0, cy: 2, w: 124, h: 90 },
      backRectRearView: { cx: 0, cy: -2, w: 124, h: 94 },
      ribbonAccent: s === 'pigtails' ? '#FF94AE' : '#FFE066'
    };
  }
  if (s === 'buns') {
    const isSpace = id === 'space_buns';
    return {
      frontKey: 'hair_bob_front',
      backKey: 'hair_buns_back',
      frontRect: { cx: 0, cy: -2, w: 92, h: 84 },
      backRectFrontView: { cx: 0, cy: -10, w: 112, h: 94 },
      backRectRearView: { cx: 0, cy: -11, w: 110, h: 94 },
      spaceRings: isSpace
    };
  }
  if (s === 'ponytail') {
    const isLongTail = id === 'galaxy_long';
    const isSide = id === 'side_ponytail';
    return {
      frontKey: isLongTail ? 'hair_bob_front' : 'hair_short_front',
      backKey: 'hair_ponytail_back',
      frontRect: isLongTail ? { cx: 0, cy: -2, w: 94, h: 84 } : { cx: 0, cy: -12, w: 92, h: 66 },
      backRectFrontView: { cx: isSide ? 12 : 0, cy: isLongTail ? 2 : -4, w: 86, h: isLongTail ? 116 : 104 },
      backRectRearView: { cx: isSide ? -8 : 0, cy: isLongTail ? 4 : -2, w: 88, h: isLongTail ? 118 : 106 }
    };
  }
  if (s === 'long' || s === 'half_up' || s === 'braids' || s === 'hime_cut') {
    return {
      frontKey: 'hair_bob_front',
      backKey: 'hair_long_back',
      frontRect: { cx: 0, cy: -1, w: 96, h: 88 },
      backRectFrontView: { cx: 0, cy: 10, w: 106, h: 114 },
      backRectRearView: { cx: 0, cy: 8, w: 102, h: 114 },
      halfUpBow: s === 'half_up'
    };
  }
  if (s === 'bob' || s === 'wolf_cut') {
    return {
      frontKey: 'hair_bob_front',
      backKey: 'hair_bob_back',
      frontRect: { cx: 0, cy: -1, w: 96, h: 88 },
      backRectFrontView: { cx: 0, cy: -1, w: 102, h: 90 },
      backRectRearView: { cx: 0, cy: -2, w: 96, h: 90 }
    };
  }
  // short_boy, dandy_part, comma_perm, spiky, mohawk_sport, curly, afro
  const isPuffy = s === 'afro' || s === 'curly';
  return {
    frontKey: 'hair_short_front',
    backKey: 'hair_short_back',
    frontRect: { cx: 0, cy: -12, w: isPuffy ? 100 : 94, h: isPuffy ? 74 : 68 },
    backRectFrontView: { cx: 0, cy: -7, w: isPuffy ? 104 : 92, h: isPuffy ? 96 : 86 },
    backRectRearView: { cx: 0, cy: -6, w: isPuffy ? 102 : 92, h: isPuffy ? 96 : 88 },
    starPin: id === 'silver_star'
  };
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

function drawSparkleDots(ctx, hc, rear = false, time = 0) {
  if (!hc?.sparkly) return;
  const col = hc.id === 'gold_sparkle' ? '#FFFCE0' : '#FFE98A';
  const pts = rear
    ? [[-18, -22, 3.6], [16, -8, 3.0], [-4, 16, 3.4], [22, 14, 2.6]]
    : [[-20, -24, 3.4], [18, -30, 3.8], [2, -19, 2.8]];
  ctx.save();
  for (let i = 0; i < pts.length; i++) {
    const [sx, sy, sr] = pts[i];
    const pulse = 0.72 + 0.35 * Math.sin(time * 7 + i * 1.9);
    const r = sr * pulse;
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const rad = k % 2 === 0 ? r : r * 0.32;
      if (k === 0) ctx.moveTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
      else ctx.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function computeSecondaryHairMotion(anim = {}, isBack = true) {
  const vy = anim.vy || 0;
  const landSquash = anim.landSquash || 0;
  const time = anim.time || 0;
  const stride = anim.stride || 0;
  // Rising (vy > 0): hair drags downward slightly; falling (vy < 0): hair lifts & flares!
  const dragY = Math.max(-6, Math.min(8, vy * 0.85)) + landSquash * 4.5;
  const flareX = 1 + Math.max(0, -vy) * 0.012 + landSquash * 0.06;
  const stretchY = 1 + Math.max(0, vy) * 0.01 - landSquash * 0.05;
  const swayRot = isBack
    ? Math.sin(stride * 0.5 || time * 2.2) * (anim.jumping ? 0.04 : 0.025)
    : 0;
  return { dragY, flareX, stretchY, swayRot };
}

export function drawWigBack(ctx, wig, hairColorId, bobY = 0, isRearView = false, anim = {}) {
  if (!wig || wig.style === 'bald') return;
  const hc = getCatalogItem('hairColor', hairColorId || 'brown');
  const spec = resolveWigClaySpec(wig);
  const headYaw = anim.headYaw || 0;
  const motion = computeSecondaryHairMotion(anim, true);

  ctx.save();
  // 2.5D Live2D parallax: back hair shifts OPPOSITE to headYaw!
  const parallaxX = isRearView ? headYaw * 4.5 : -headYaw * 6.5;
  ctx.translate(parallaxX, bobY + motion.dragY);
  ctx.rotate(motion.swayRot - headYaw * 0.05);
  ctx.scale(motion.flareX, motion.stretchY);

  const clayImg = spec ? getTintedHairSprite(spec.backKey, hc) : null;
  if (clayImg && spec) {
    const r = isRearView ? spec.backRectRearView : spec.backRectFrontView;
    const iw = clayImg.width || clayImg.naturalWidth || 1;
    const ih = clayImg.height || clayImg.naturalHeight || 1;
    const sc = Math.min(r.w / iw, r.h / ih);
    const dw = iw * sc;
    const dh = ih * sc;
    ctx.drawImage(clayImg, r.cx - dw / 2, r.cy - dh / 2, dw, dh);

    if (spec.spaceRings) {
      ctx.save();
      ctx.strokeStyle = '#FFD666';
      ctx.lineWidth = 2.6;
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(sx * 36, -42, 16, 4.8, sx * 0.42, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (spec.halfUpBow && isRearView) {
      ctx.save();
      ctx.fillStyle = '#FF94AE';
      ctx.beginPath();
      ctx.ellipse(-7, -28, 7, 4, 0.2, 0, Math.PI * 2);
      ctx.ellipse(7, -28, 7, 4, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (isRearView) {
      drawSparkleDots(ctx, hc, true, anim.time || 0);
    }
    ctx.restore();
    return;
  }

  // Fallback simple vector back hair while WebP sprite is still loading
  const fill = resolveHairFill(ctx, hc, -50, 102);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, -4, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWigFront(ctx, wig, hairColorId, anim = {}) {
  if (!wig || wig.style === 'bald') {
    ctx.save();
    const g = ctx.createRadialGradient(-12, -26, 2, -10, -24, 14);
    g.addColorStop(0, 'rgba(255, 253, 246, 0.72)');
    g.addColorStop(1, 'rgba(255, 253, 246, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-10, -25, 13, 6.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const hc = getCatalogItem('hairColor', hairColorId || 'brown');
  const spec = resolveWigClaySpec(wig);
  const headYaw = anim.headYaw || 0;
  const motion = computeSecondaryHairMotion(anim, false);

  ctx.save();
  // 2.5D Live2D spherical parallax: front bangs shift WITH headYaw!
  ctx.translate(headYaw * 6.5, motion.dragY * 0.45);
  ctx.scale(1 - Math.abs(headYaw) * 0.06, 1 + Math.max(0, -(anim.vy || 0)) * 0.008);

  // Subtle warm forehead cast shadow underneath bangs
  ctx.save();
  const fg = ctx.createLinearGradient(0, -16, 0, 2);
  fg.addColorStop(0, 'rgba(155, 88, 52, 0.22)');
  fg.addColorStop(0.65, 'rgba(176, 108, 72, 0.09)');
  fg.addColorStop(1, 'rgba(176, 108, 72, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.ellipse(0, -7, 34, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const clayImg = spec ? getTintedHairSprite(spec.frontKey, hc) : null;
  if (clayImg && spec) {
    const r = spec.frontRect;
    const iw = clayImg.width || clayImg.naturalWidth || 1;
    const ih = clayImg.height || clayImg.naturalHeight || 1;
    const sc = Math.min(r.w / iw, r.h / ih);
    const dw = iw * sc;
    const dh = ih * sc;
    ctx.drawImage(clayImg, r.cx - dw / 2, r.cy - dh / 2, dw, dh);

    if (spec.starPin) {
      ctx.fillStyle = '#FFE47D';
      ctx.beginPath();
      ctx.arc(17, -18, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    drawSparkleDots(ctx, hc, false, anim.time || 0);
    ctx.restore();
    return;
  }

  // Vector fallback while loading
  const fill = resolveHairFill(ctx, hc, -50, 56);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, -12, 40, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
