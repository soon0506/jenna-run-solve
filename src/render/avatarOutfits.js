// 3D Clay Chibi Doll Bodies (v11 — 3D Clay Torso Core + Independent Articulated Limbs & 3/4 Depth Shading)
// - Preserves 100% of all 9 body_*.webp 3D clay fabric folds, 34-color tinting & custom_tee multiply chest art
// - Extracts a clean feathered 3D Clay Torso Core per outfit (cached) and pairs it with independently rigged
//   3D clay arms, hands (open / fist / peace V-sign), legs & chunky shoes for running, sliding, jump poses & victory!
// - Idle front closet/hub preview uses full studio-grade body_*.webp; active motion & poses use articulated rig.

import { getSprite, preloadCoreSprites } from './spriteAtlas.js';

preloadCoreSprites([
  'body_red_dress', 'body_villager_tee', 'body_tee_white',
  'body_hoodie_white', 'body_sweater_white', 'body_tank_white',
  'body_overalls', 'body_dress_white', 'body_astronaut',
  'acc_flower_crown', 'acc_gold_crown', 'acc_bunny_ears',
  'acc_cat_ears', 'acc_headband_ribbon', 'acc_angel_wings',
  'acc_butterfly_wings', 'acc_backpack_blue', 'acc_detective_hat',
  'acc_party_hat', 'acc_frog_hat', 'acc_bear_ears', 'acc_magic_wand'
]);

const tintedBodyCache = new Map();
const torsoCoreCache = new Map();

function hexToRgb(hex) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return null;
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16)
  ];
}

// Tints ONLY bright neutral white/ivory fabric pixels of a 3D clay body sprite,
// preserving peach skin, hands, neck stub, denim jeans, brown pants & shoes 100% untouched!
function getTintedBodySprite(baseKey, tintHex) {
  const sp = getSprite(baseKey);
  if (!sp) return null;
  if (!tintHex) return sp;
  const upper = tintHex.toUpperCase();
  if (['#FFFFFF', '#FFFDF7', '#FFF7DF', '#F5F7FC'].includes(upper)) return sp;

  const cacheKey = `${baseKey}::${upper}`;
  if (tintedBodyCache.has(cacheKey)) return tintedBodyCache.get(cacheKey);

  const rgb = hexToRgb(upper);
  if (!rgb || typeof document === 'undefined') return sp;
  const [tr, tg, tb] = rgb;
  const iw = sp.naturalWidth || 1;
  const ih = sp.naturalHeight || 1;
  const cv = document.createElement('canvas');
  cv.width = iw;
  cv.height = ih;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(sp, 0, 0);

  try {
    const imgData = c.getImageData(0, 0, iw, ih);
    const d = imgData.data;
    const isHoodie = baseKey === 'body_hoodie_white';
    const isDress = baseKey === 'body_dress_white';
    const maxFabricY = isDress ? 0.78 : 0.62;

    for (let y = 0; y < ih; y++) {
      const ny = y / ih;
      if (ny > maxFabricY) continue;
      for (let x = 0; x < iw; x++) {
        const nx = x / iw;
        if (isHoodie) {
          if (ny < 0.16 && nx > 0.37 && nx < 0.63) continue;
        } else {
          if (ny < 0.125) continue;
        }
        const o = (y * iw + x) * 4;
        if (d[o + 3] < 12) continue;
        const r = d[o], g = d[o + 1], b = d[o + 2];
        const lo = Math.min(r, g, b);
        const hi = Math.max(r, g, b);
        const sat = hi - lo;
        if (lo >= 144 && sat <= 30) {
          const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
          const shade = Math.pow(Math.min(1, lum * 1.04), 1.15);
          const hiLift = lum > 0.93 ? (lum - 0.93) * 140 : 0;
          d[o] = Math.min(255, Math.round(tr * shade + hiLift));
          d[o + 1] = Math.min(255, Math.round(tg * shade + hiLift));
          d[o + 2] = Math.min(255, Math.round(tb * shade + hiLift));
        }
      }
    }
    c.putImageData(imgData, 0, 0);
    tintedBodyCache.set(cacheKey, cv);
    return cv;
  } catch {
    return sp;
  }
}

// Extracts ONLY the 3D clay torso core (neck + chest + waist/skirt/pelvis) from any tinted body_*.webp
// by softly masking out the static A-pose arms and static standing legs/shoes so articulated limbs plug in seamlessly!
function getTorsoCoreSprite(baseKey, tintHex) {
  const tinted = getTintedBodySprite(baseKey, tintHex);
  if (!tinted || typeof document === 'undefined') return null;
  const cacheKey = `core::${baseKey}::${(tintHex || 'NONE').toUpperCase()}`;
  if (torsoCoreCache.has(cacheKey)) return torsoCoreCache.get(cacheKey);

  const iw = tinted.width || tinted.naturalWidth || 1;
  const ih = tinted.height || tinted.naturalHeight || 1;
  const cv = document.createElement('canvas');
  cv.width = iw;
  cv.height = ih;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(tinted, 0, 0);

  try {
    const imgData = c.getImageData(0, 0, iw, ih);
    const d = imgData.data;
    const isDress = baseKey === 'body_red_dress' || baseKey === 'body_dress_white';
    const isHoodie = baseKey === 'body_hoodie_white';
    const maxY = isDress ? 0.745 : 0.645;
    const fadeY = 0.045;

    for (let y = 0; y < ih; y++) {
      const ny = y / ih;
      // Vertical leg cutoff mask
      let alphaY = 1;
      if (ny > maxY) {
        alphaY = Math.max(0, 1 - (ny - maxY) / fadeY);
      }

      // Horizontal arm cutoff half-width from center (0.5)
      let halfW;
      if (isDress) {
        if (ny < 0.42) halfW = 0.215;
        else halfW = 0.215 + Math.min(1, (ny - 0.42) / 0.30) * 0.205;
      } else if (isHoodie) {
        halfW = ny < 0.22 ? 0.265 : 0.245;
      } else {
        halfW = ny < 0.20 ? 0.23 : 0.225 + Math.max(0, ny - 0.34) * 0.04;
      }
      const fadeX = 0.032;

      for (let x = 0; x < iw; x++) {
        const o = (y * iw + x) * 4;
        if (d[o + 3] === 0) continue;
        const dx = Math.abs(x / iw - 0.5);
        let alphaX = 1;
        if (dx > halfW) {
          alphaX = Math.max(0, 1 - (dx - halfW) / fadeX);
        }
        const m = alphaX * alphaY;
        if (m < 0.999) {
          d[o + 3] = Math.round(d[o + 3] * m);
        }
      }
    }
    c.putImageData(imgData, 0, 0);
    torsoCoreCache.set(cacheKey, cv);
    return cv;
  } catch {
    return tinted;
  }
}

function resolveBodySpriteSpec(outfit) {
  const st = outfit?.style || 'starter';
  if (st === 'red_dress') return { key: 'body_red_dress', tint: null };
  if (st === 'plaid_tee') return { key: 'body_villager_tee', tint: null };
  if (st === 'overalls') return { key: 'body_overalls', tint: null };
  if (st === 'space') return { key: 'body_astronaut', tint: null };
  if (st === 'custom_tee') return { key: 'body_tee_white', tint: null };
  if (st === 'starter') return { key: 'body_tank_white', tint: null };
  if (st === 'tank_color' || st === 'tank_stripe') return { key: 'body_tank_white', tint: outfit.primary };
  if (['tee_rainbow', 'tee_star', 'tee_cat', 'sporty', 'apron'].includes(st)) {
    return { key: 'body_tee_white', tint: outfit.primary };
  }
  if (['hoodie', 'hoodie_dino', 'puffer', 'coat', 'dino', 'pirate', 'royal'].includes(st)) {
    return { key: 'body_hoodie_white', tint: outfit.primary };
  }
  if (['sweater_stripe', 'sweater_argyle', 'sweater_bear'].includes(st)) {
    return { key: 'body_sweater_white', tint: outfit.primary };
  }
  if (st === 'robe') return { key: 'body_dress_white', tint: outfit.primary };
  return { key: 'body_tee_white', tint: outfit.primary };
}

const SKIN_LIGHT = '#FFF6EB';
const SKIN = '#FFE1C4';
const SKIN_SHADE = '#EEA97E';
const SKIN_RIM = 'rgba(155, 92, 48, 0.26)';
const SOFT_INK = 'rgba(128, 78, 46, 0.25)';

const imgCache = new Map();
export function getCachedImage(dataUrl) {
  if (!dataUrl) return null;
  let entry = imgCache.get(dataUrl);
  if (!entry) {
    const img = new Image();
    img.src = dataUrl;
    entry = { img, ready: false };
    img.onload = () => { entry.ready = true; };
    imgCache.set(dataUrl, entry);
  }
  return entry.ready || (entry.img.complete && entry.img.naturalWidth > 0) ? entry.img : null;
}

function mixHex(hex, amt) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return hex;
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amt));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amt));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amt));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function drawSpriteCentered(ctx, key, cx, cy, maxW, maxH) {
  const sp = getSprite(key);
  if (!sp) return false;
  const iw = sp.naturalWidth || 1;
  const ih = sp.naturalHeight || 1;
  const sc = Math.min(maxW / iw, maxH / ih);
  const dw = iw * sc;
  const dh = ih * sc;
  ctx.drawImage(sp, cx - dw / 2, cy - dh / 2, dw, dh);
  return true;
}

export function drawAccessoryFront(ctx, acc, anim = {}) {
  if (!acc || acc.style === 'none' || acc.style === 'custom_mask') return;
  const id = acc.id || '';
  const headYaw = anim.headYaw || 0;
  const vy = anim.vy || 0;
  const landSquash = anim.landSquash || 0;
  const isGlasses = ['glasses', 'shades', 'heart_shades'].includes(acc.style);
  const accLagY = isGlasses ? 0 : Math.max(-4.5, Math.min(6, vy * 0.55)) + landSquash * 3.0;

  ctx.save();
  ctx.translate(headYaw * (isGlasses ? 9.5 : 5.5), accLagY);
  if (!isGlasses) ctx.rotate(headYaw * 0.04);

  if (acc.style === 'flower_crown') {
    if (drawSpriteCentered(ctx, 'acc_flower_crown', 0, -41, 86, 42)) { ctx.restore(); return; }
  } else if (acc.style === 'crown' && id === 'party_hat') {
    if (drawSpriteCentered(ctx, 'acc_party_hat', 0, -55, 52, 56)) { ctx.restore(); return; }
  } else if (acc.style === 'crown') {
    if (drawSpriteCentered(ctx, 'acc_gold_crown', 0, -50, 56, 44)) { ctx.restore(); return; }
  } else if (acc.style === 'bunny_ears') {
    if (drawSpriteCentered(ctx, 'acc_bunny_ears', 0, -52, 74, 58)) { ctx.restore(); return; }
  } else if (acc.style === 'cat_ears' && id === 'bear_ears') {
    if (drawSpriteCentered(ctx, 'acc_bear_ears', 0, -50, 78, 44)) { ctx.restore(); return; }
  } else if (acc.style === 'cat_ears') {
    if (drawSpriteCentered(ctx, 'acc_cat_ears', 0, -44, 78, 44)) { ctx.restore(); return; }
  } else if (acc.style === 'headband_ribbon') {
    if (drawSpriteCentered(ctx, 'acc_headband_ribbon', 0, -44, 80, 44)) { ctx.restore(); return; }
  } else if (acc.style === 'detective_hat' && id === 'frog_hat') {
    if (drawSpriteCentered(ctx, 'acc_frog_hat', 0, -38, 84, 52)) { ctx.restore(); return; }
  } else if (acc.style === 'detective_hat') {
    if (drawSpriteCentered(ctx, 'acc_detective_hat', 0, -44, 82, 46)) { ctx.restore(); return; }
  }

  // Remaining vector accessories (halo, ribbon pin, glasses, fallbacks)
  if (acc.style === 'halo') {
    ctx.save();
    ctx.shadowColor = '#FFE67A';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#FFD447';
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.ellipse(0, -56, 20, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  } else if (acc.style === 'ribbon_pin') {
    ctx.translate(21, -29);
    ctx.rotate(0.28);
    const rg = ctx.createRadialGradient(-2, -1, 1, 0, 0, 9);
    rg.addColorStop(0, '#FF8C94');
    rg.addColorStop(0.6, '#EC525E');
    rg.addColorStop(1, '#B32834');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(-6.5, 0, 7, 4.8, -0.3, 0, Math.PI * 2);
    ctx.ellipse(6.5, 0, 7, 4.8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFA8B0';
    ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
  } else if (acc.style === 'glasses' || acc.style === 'shades' || acc.style === 'heart_shades') {
    if (acc.style === 'heart_shades') {
      for (const sx of [-1, 1]) {
        ctx.save();
        ctx.translate(sx * 17.5, 7);
        ctx.fillStyle = '#F25E8A';
        ctx.strokeStyle = 'rgba(143, 30, 66, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 8.2);
        ctx.bezierCurveTo(-12, 2, -12, -9, -4.3, -9);
        ctx.bezierCurveTo(-1, -9, 0, -5, 0, -3);
        ctx.bezierCurveTo(0, -5, 1, -9, 4.3, -9);
        ctx.bezierCurveTo(12, -9, 12, 2, 0, 8.2);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(143, 30, 66, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-5.5, 4); ctx.lineTo(5.5, 4); ctx.stroke();
    } else {
      const isShades = acc.style === 'shades';
      ctx.strokeStyle = isShades ? '#2A2233' : '#7A4F2B';
      ctx.lineWidth = 2.2;
      ctx.fillStyle = isShades ? 'rgba(42, 34, 70, 0.86)' : 'rgba(220, 245, 255, 0.2)';
      ctx.beginPath(); ctx.ellipse(-17.5, 6.5, 11.2, 9.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(17.5, 6.5, 11.2, 9.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6, 6.5); ctx.lineTo(6, 6.5); ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawBackProps(ctx, acc, bounce = 0, isRear = false, anim = {}) {
  if (!acc) return;
  const id = acc.id || '';
  const vy = anim.vy || 0;
  const time = anim.time || 0;
  const flutter = acc.style === 'wings' ? Math.sin(time * 14) * (anim.jumping ? 0.14 : 0.05) : 0;

  ctx.save();
  ctx.translate(0, bounce + Math.max(-5, Math.min(6, vy * 0.6)));
  if (acc.style === 'wings') {
    ctx.scale(1 + flutter, 1 - flutter * 0.5);
    const key = id === 'butterfly_wings' ? 'acc_butterfly_wings' : 'acc_angel_wings';
    if (drawSpriteCentered(ctx, key, 0, 56, 126, 80)) { ctx.restore(); return; }
  } else if (acc.style === 'backpack' && isRear) {
    if (id === 'backpack_blue' && drawSpriteCentered(ctx, 'acc_backpack_blue', 0, 62, 46, 52)) { ctx.restore(); return; }
    ctx.fillStyle = acc.color || '#2965DB';
    ctx.beginPath(); ctx.roundRect(-17, 45, 34, 34, 11); ctx.fill();
  } else if (acc.style === 'cape') {
    const billow = Math.max(0, Math.abs(vy) * 1.4) + Math.sin(time * 9) * 2.5;
    const cg = ctx.createLinearGradient(0, 40, 0, 96);
    cg.addColorStop(0, '#F05A62');
    cg.addColorStop(1, '#BA2D36');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-18, 40); ctx.lineTo(18, 40);
    ctx.quadraticCurveTo(32 + billow, 74, 29 + billow, 94);
    ctx.quadraticCurveTo(0, 100, -29 - billow, 94);
    ctx.quadraticCurveTo(-32 - billow, 74, -18, 40);
    ctx.closePath();
    ctx.fill();
  } else if (acc.style === 'wand') {
    if (drawSpriteCentered(ctx, 'acc_magic_wand', 42, 62, 34, 62)) { ctx.restore(); return; }
  }
  ctx.restore();
}

// Articulated 3D Clay Leg + Knee Bend + Chunky Shoe with Depth Shading
function drawArticulatedLeg(ctx, side, joint, outfit, isDress, bodyYaw = 0, depthScale = 1, depthDarken = 0) {
  const hipAngle = joint?.hip || 0;
  const kneeBend = joint?.knee || 0;
  const hipX = side * 9.5 + bodyYaw * 3.5;
  const hipY = isDress ? 92 : 84;

  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(depthScale, depthScale);
  ctx.rotate(hipAngle);

  const isPants = !isDress && outfit.style !== 'starter';
  const pCol = outfit.style === 'overalls'
    ? '#4578C4'
    : outfit.style === 'space'
      ? '#E5ECF5'
      : (outfit.secondary || '#4B5568');

  // 1) Upper thigh segment (y: -4 .. +17)
  if (isPants) {
    const tg = ctx.createLinearGradient(-7.5, 0, 7.5, 0);
    tg.addColorStop(0, mixHex(pCol, 22));
    tg.addColorStop(0.55, pCol);
    tg.addColorStop(1, mixHex(pCol, -26));
    ctx.fillStyle = tg;
    ctx.strokeStyle = SOFT_INK;
  } else {
    const sg = ctx.createLinearGradient(-6.5, 0, 6.5, 0);
    sg.addColorStop(0, SKIN_LIGHT);
    sg.addColorStop(0.55, SKIN);
    sg.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = sg;
    ctx.strokeStyle = SKIN_RIM;
  }
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.roundRect(-7.0, -5, 14.0, 22.5, 6.5);
  ctx.fill();
  ctx.stroke();

  // 2) Lower shin + shoe articulated at knee (y = +15)
  ctx.save();
  ctx.translate(0, 15.5);
  ctx.rotate(kneeBend);

  if (isPants) {
    const sg = ctx.createLinearGradient(-6.8, 0, 6.8, 0);
    sg.addColorStop(0, mixHex(pCol, 20));
    sg.addColorStop(0.58, pCol);
    sg.addColorStop(1, mixHex(pCol, -26));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.roundRect(-6.4, -3, 12.8, 21.5, 5.5);
    ctx.fill();
    // Rolled denim cuff
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.roundRect(-6.8, 13.5, 13.6, 5.0, 2.5);
    ctx.fill();
  } else {
    const lg = ctx.createLinearGradient(-5.8, 0, 5.8, 0);
    lg.addColorStop(0, SKIN_LIGHT);
    lg.addColorStop(0.55, SKIN);
    lg.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = lg;
    ctx.strokeStyle = SKIN_RIM;
    ctx.beginPath();
    ctx.roundRect(-5.6, -3, 11.2, 22.0, 5.0);
    ctx.fill();
    ctx.stroke();

    if (isDress) {
      // Cute lace-trimmed white sock
      const sockG = ctx.createLinearGradient(-5.5, 0, 5.5, 0);
      sockG.addColorStop(0, '#FFFFFF');
      sockG.addColorStop(1, '#EBE0C8');
      ctx.fillStyle = sockG;
      ctx.beginPath();
      ctx.roundRect(-5.7, 7, 11.4, 13, 3.5);
      ctx.fill();
    }
  }

  // 3) Chunky 3D clay shoe / foot (y = +22)
  if (outfit.style === 'starter') {
    ctx.fillStyle = SKIN;
    ctx.strokeStyle = SKIN_RIM;
    ctx.beginPath();
    ctx.ellipse(side * 1.4, 21.5, 8.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    const shoeCol = outfit.shoe || '#D12F23';
    ctx.save();
    ctx.translate(side * 1.4, 22.0);
    ctx.fillStyle = '#F7EFE0';
    ctx.strokeStyle = 'rgba(130, 96, 62, 0.28)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 2.4, 10.6, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const shG = ctx.createRadialGradient(-2.4, -2.5, 1.2, 0, 0, 11.6);
    shG.addColorStop(0, '#FFFFFF');
    shG.addColorStop(0.24, mixHex(shoeCol, 28));
    shG.addColorStop(0.68, shoeCol);
    shG.addColorStop(1, mixHex(shoeCol, -34));
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10.2, 6.1, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glossy 3D clay shoe highlight
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.beginPath();
    ctx.ellipse(-2.6, -2.2, 3.6, 1.7, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Subtle 3/4 depth shading for far leg
  if (depthDarken > 0.01) {
    ctx.fillStyle = `rgba(68, 38, 22, ${depthDarken})`;
    ctx.beginPath();
    ctx.roundRect(-10, -6, 20, 34, 8);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

// Articulated 3D Clay Arm + Elbow Bend + Expressive Hand ('open' | 'fist' | 'peace') with Depth Shading
function drawArticulatedArm(ctx, side, joint, outfit, isRear, bodyYaw = 0, depthScale = 1, depthDarken = 0) {
  const isBareArm = ['starter', 'tank_color', 'tank_stripe'].includes(outfit.style);
  const isShortSleeve = ['tee_rainbow', 'tee_star', 'tee_cat', 'plaid_tee', 'custom_tee', 'sporty', 'red_dress', 'overalls'].includes(outfit.style);
  const shoulderAngle = joint?.shoulder ?? (side * -0.46);
  const elbowBend = joint?.elbow || 0;
  const handStyle = joint?.hand || 'open';

  const shX = side * 16.0 + bodyYaw * 4.2;
  const shY = 45.5;

  ctx.save();
  ctx.translate(shX, shY);
  ctx.scale(depthScale, depthScale);
  ctx.rotate(shoulderAngle);

  const sleeveCol = outfit.style === 'red_dress'
    ? outfit.secondary
    : outfit.style === 'overalls'
      ? '#FFCC4D'
      : (outfit.primary || '#FFFFFF');

  // 1) Upper arm / sleeve cap (y: -2 .. +15)
  if (isShortSleeve) {
    const slG = ctx.createRadialGradient(-2.2, 1, 1.2, 0, 5.5, 11.5);
    slG.addColorStop(0, mixHex(sleeveCol, 34));
    slG.addColorStop(0.55, sleeveCol);
    slG.addColorStop(1, mixHex(sleeveCol, -24));
    ctx.fillStyle = slG;
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 0.8;
    if (outfit.style === 'red_dress') {
      ctx.beginPath();
      ctx.ellipse(0, 5.2, 8.8, 9.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(-7.2, -3, 14.4, 16.5, 6.5);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    const upperCol = isBareArm ? SKIN : sleeveCol;
    const ug = ctx.createLinearGradient(-6, 0, 6, 0);
    if (isBareArm) {
      ug.addColorStop(0, SKIN_LIGHT);
      ug.addColorStop(0.55, SKIN);
      ug.addColorStop(1, SKIN_SHADE);
    } else {
      ug.addColorStop(0, mixHex(upperCol, 24));
      ug.addColorStop(0.55, upperCol);
      ug.addColorStop(1, mixHex(upperCol, -24));
    }
    ctx.fillStyle = ug;
    ctx.strokeStyle = isBareArm ? SKIN_RIM : SOFT_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.roundRect(-6.2, -3, 12.4, 18.0, 5.8);
    ctx.fill();
    ctx.stroke();
  }

  // 2) Forearm + expressive 3D clay hand articulated at elbow (y = +13)
  ctx.save();
  ctx.translate(0, 13.0);
  ctx.rotate(elbowBend);

  const isLongSleeve = !isBareArm && !isShortSleeve;
  const faG = ctx.createLinearGradient(-5, 0, 5, 0);
  if (isLongSleeve) {
    faG.addColorStop(0, mixHex(sleeveCol, 22));
    faG.addColorStop(0.55, sleeveCol);
    faG.addColorStop(1, mixHex(sleeveCol, -24));
  } else {
    faG.addColorStop(0, SKIN_LIGHT);
    faG.addColorStop(0.55, SKIN);
    faG.addColorStop(1, SKIN_SHADE);
  }
  ctx.fillStyle = faG;
  ctx.strokeStyle = isLongSleeve ? SOFT_INK : SKIN_RIM;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.roundRect(-5.0, -2, 10.0, 17.5, 4.8);
  ctx.fill();
  ctx.stroke();

  if (isLongSleeve) {
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    ctx.beginPath();
    ctx.roundRect(-5.3, 11.0, 10.6, 4.2, 2.1);
    ctx.fill();
  }

  // 3) Plush 3D clay hand (y = +18)
  const hg = ctx.createRadialGradient(-1.8, 15.8, 1.0, 0, 18.2, 7.8);
  hg.addColorStop(0, '#FFF8EE');
  hg.addColorStop(0.54, SKIN);
  hg.addColorStop(1, '#F09D78');
  ctx.fillStyle = hg;
  ctx.strokeStyle = SKIN_RIM;
  ctx.lineWidth = 0.85;

  if (handStyle === 'fist') {
    // Heroic clenched 3D clay fist!
    ctx.beginPath();
    ctx.ellipse(0, 18.5, 6.2, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 250, 240, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-2.0, 16.5, 2.4, 1.4, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (handStyle === 'peace') {
    // Cute Idol 2-finger V-sign peace hand!
    ctx.beginPath();
    ctx.ellipse(0, 17.5, 5.2, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // V fingers sticking cleanly outward!
    for (const ang of [-0.28, 0.28]) {
      ctx.save();
      ctx.translate(0, 19.5);
      ctx.rotate(ang);
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.roundRect(-1.8, 0, 3.6, 8.6, 1.8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Open cute chibi doll hand
    ctx.beginPath();
    ctx.ellipse(0, 18.6, 5.6, 6.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!isRear) {
      ctx.beginPath();
      ctx.ellipse(side * -4.3, 17.2, 2.4, 3.2, side * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  if (depthDarken > 0.01) {
    ctx.fillStyle = `rgba(68, 38, 22, ${depthDarken})`;
    ctx.beginPath();
    ctx.roundRect(-8, -3, 16, 28, 7);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

function drawTorsoOverlays(ctx, outfit, spec, isRear, showBackpackStraps, customTeeData) {
  if (!isRear) {
    if (outfit.style === 'custom_tee') {
      const customImg = getCachedImage(customTeeData);
      if (customImg) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.92;
        ctx.drawImage(customImg, -15, 45, 30, 30);
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(242, 231, 210, 0.8)';
        ctx.beginPath(); ctx.roundRect(-11, 51, 22, 16, 4); ctx.fill();
        ctx.fillStyle = '#9E7F5E';
        ctx.font = 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MY', 0, 62.5);
      }
    } else if (outfit.style === 'tee_rainbow') {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.78;
      ['#FF7DA0', '#FFD166', '#6BD26E', '#5FAEE8'].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(-15, 50 + i * 5.2, 30, 4.6);
      });
      ctx.restore();
    } else if (outfit.style === 'tee_star') {
      ctx.save();
      ctx.fillStyle = outfit.accent || '#FFE066';
      ctx.beginPath(); ctx.arc(0, 60, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (outfit.style === 'tee_cat') {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 60, 8.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-7, 55); ctx.lineTo(-7.8, 49); ctx.lineTo(-2, 53.5);
      ctx.moveTo(7, 55); ctx.lineTo(7.8, 49); ctx.lineTo(2, 53.5);
      ctx.fill();
      ctx.fillStyle = '#4A2F1E';
      ctx.beginPath(); ctx.arc(-3, 59.5, 1.3, 0, Math.PI * 2); ctx.arc(3, 59.5, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (outfit.style === 'sweater_bear') {
      ctx.save();
      ctx.fillStyle = '#8C5E38';
      ctx.beginPath(); ctx.arc(-6.5, 54, 3.6, 0, Math.PI * 2); ctx.arc(6.5, 54, 3.6, 0, Math.PI * 2); ctx.arc(0, 60, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE8C8';
      ctx.beginPath(); ctx.ellipse(0, 62.5, 4.2, 3.0, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (showBackpackStraps) {
      ctx.strokeStyle = '#33302E';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-13, 39); ctx.quadraticCurveTo(-18, 55, -16, 70);
      ctx.moveTo(13, 39); ctx.quadraticCurveTo(18, 55, 16, 70);
      ctx.stroke();
    }
  } else {
    if (spec.key === 'body_hoodie_white') {
      const hCol = outfit.primary || '#F2EFEA';
      const hg = ctx.createRadialGradient(-3, 44, 2, 0, 48, 22);
      hg.addColorStop(0, mixHex(hCol, 16));
      hg.addColorStop(0.65, hCol);
      hg.addColorStop(1, mixHex(hCol, -22));
      ctx.fillStyle = hg;
      ctx.strokeStyle = 'rgba(110, 78, 56, 0.22)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(0, 49, 17, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (spec.key === 'body_red_dress') {
      const bg = ctx.createLinearGradient(-16, 40, 16, 62);
      bg.addColorStop(0, '#E24A42');
      bg.addColorStop(1, '#BA2E26');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(-16, 40, 32, 22, [6, 6, 8, 8]);
      ctx.fill();
      ctx.fillStyle = '#F7EED6';
      ctx.beginPath();
      ctx.roundRect(-20, 59, 40, 6.5, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-6.5, 62.5, 6.5, 4.0, 0.2, 0, Math.PI * 2);
      ctx.ellipse(6.5, 62.5, 6.5, 4.0, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawNaturalBodyAndOutfit(ctx, outfit, isRear = false, anim = {}, customTeeData = null) {
  const stepL = anim.legL || 0;
  const stepR = anim.legR || 0;
  const swingL = anim.armL || 0;
  const swingR = anim.armR || 0;
  const celebrate = Boolean(anim.celebrate);
  const showBackpackStraps = !isRear && anim.hasBackpack;
  const rig = anim.rig || null;
  const bodyYaw = rig?.bodyYaw ?? (anim.bodyYaw || 0);
  const isDress = ['red_dress', 'robe'].includes(outfit?.style);

  const spec = resolveBodySpriteSpec(outfit);
  const isActiveArticulated = Boolean(
    rig || celebrate || Math.abs(stepL) > 0.02 || Math.abs(stepR) > 0.02 || Math.abs(swingL) > 0.02 || Math.abs(swingR) > 0.02
  );

  // === PATH A: ARTICULATED 3D CLAY TORSO CORE + INDEPENDENT RIGGED LIMBS (Running, Sliding, Jump Poses, Victory!) ===
  if (isActiveArticulated) {
    const torsoCore = getTorsoCoreSprite(spec.key, spec.tint);
    if (torsoCore) {
      // Build joint targets from explicit rig OR running stride
      const leftArmJoint = rig?.armL || {
        shoulder: celebrate ? 2.28 : (isRear ? 0.42 : 0.48) + swingL * 0.65,
        elbow: celebrate ? -0.18 : Math.max(-0.45, -swingL * 0.4),
        hand: 'open'
      };
      const rightArmJoint = rig?.armR || {
        shoulder: celebrate ? -2.28 : (isRear ? -0.42 : -0.48) - swingR * 0.65,
        elbow: celebrate ? 0.18 : Math.min(0.45, swingR * 0.4),
        hand: 'open'
      };
      const leftLegJoint = rig?.legL || {
        hip: stepL * 0.42,
        knee: Math.max(0, -stepL * 0.55)
      };
      const rightLegJoint = rig?.legR || {
        hip: stepR * 0.42,
        knee: Math.max(0, -stepR * 0.55)
      };

      const farSide = bodyYaw > 0.08 ? -1 : bodyYaw < -0.08 ? 1 : 0;
      const nearSide = farSide ? -farSide : 0;

      ctx.save();
      const torsoTilt = rig?.torsoTilt ?? ((stepL - stepR) * 0.032);
      ctx.translate(0, 72);
      ctx.rotate(torsoTilt);
      ctx.translate(0, -72);

      // 1) Far-side limbs BEHIND torso core (with 3/4 perspective scale & warm ambient depth shade)
      if (farSide !== 0) {
        drawArticulatedLeg(ctx, farSide, farSide === -1 ? leftLegJoint : rightLegJoint, outfit, isDress, bodyYaw, 0.91, 0.15);
        drawArticulatedArm(ctx, farSide, farSide === -1 ? leftArmJoint : rightArmJoint, outfit, isRear, bodyYaw, 0.91, 0.14);
      } else {
        drawArticulatedLeg(ctx, -1, leftLegJoint, outfit, isDress, bodyYaw, 1.0, 0);
        drawArticulatedLeg(ctx, 1, rightLegJoint, outfit, isDress, bodyYaw, 1.0, 0);
        if (isRear) {
          drawArticulatedArm(ctx, -1, leftArmJoint, outfit, true, bodyYaw, 0.97, 0.05);
          drawArticulatedArm(ctx, 1, rightArmJoint, outfit, true, bodyYaw, 0.97, 0.05);
        }
      }

      // 2) Near-side leg behind skirt/torso (unless tucked high forward)
      if (nearSide !== 0) {
        const nearLegJ = nearSide === -1 ? leftLegJoint : rightLegJoint;
        if (!nearLegJ.inFront) {
          drawArticulatedLeg(ctx, nearSide, nearLegJ, outfit, isDress, bodyYaw, 1.04, 0);
        }
      }

      // 3) Real 3D Clay Torso Core (100% original clay texture, 34-color tinting & custom_tee multiply!)
      ctx.save();
      const torsoScaleX = 1 - Math.abs(bodyYaw) * 0.10;
      ctx.translate(bodyYaw * 3.0, 0);
      ctx.scale(torsoScaleX, 1);
      const iw = torsoCore.width || 1;
      const ih = torsoCore.height || 1;
      const dh = 106;
      const dw = dh * (iw / ih);
      ctx.drawImage(torsoCore, -dw / 2, 27, dw, dh);
      drawTorsoOverlays(ctx, outfit, spec, isRear, showBackpackStraps, customTeeData);
      ctx.restore();

      // 4) Near-side tucked leg (if inFront) + front/near arms IN FRONT of torso core!
      if (nearSide !== 0) {
        const nearLegJ = nearSide === -1 ? leftLegJoint : rightLegJoint;
        if (nearLegJ.inFront) {
          drawArticulatedLeg(ctx, nearSide, nearLegJ, outfit, isDress, bodyYaw, 1.06, 0);
        }
        drawArticulatedArm(ctx, nearSide, nearSide === -1 ? leftArmJoint : rightArmJoint, outfit, isRear, bodyYaw, 1.05, 0);
      } else if (!isRear) {
        drawArticulatedArm(ctx, -1, leftArmJoint, outfit, false, bodyYaw, 1.0, 0);
        drawArticulatedArm(ctx, 1, rightArmJoint, outfit, false, bodyYaw, 1.0, 0);
      }

      ctx.restore();
      return;
    }
  }

  // === PATH B: IDLE FULL 3D CLAY BODY SPRITE (Closet / Hub / Room Preview) ===
  const bodyImg = getTintedBodySprite(spec.key, spec.tint);
  if (bodyImg) {
    ctx.save();
    const iw = bodyImg.width || bodyImg.naturalWidth || 1;
    const ih = bodyImg.height || bodyImg.naturalHeight || 1;
    const dh = 106;
    const dw = dh * (iw / ih);
    ctx.drawImage(bodyImg, -dw / 2, 27, dw, dh);
    drawTorsoOverlays(ctx, outfit, spec, isRear, showBackpackStraps, customTeeData);
    ctx.restore();
    return;
  }

  // === PATH C: SIMPLE FALLBACK WHILE SPRITE IS STILL LOADING ===
  ctx.save();
  ctx.fillStyle = SKIN_SHADE;
  ctx.fillRect(-5.5, 31, 11, 11);
  ctx.fillStyle = outfit?.primary || '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(-18, 40, 36, 44, 12);
  ctx.fill();
  drawArticulatedLeg(ctx, -1, { hip: 0, knee: 0 }, outfit, isDress, 0, 1, 0);
  drawArticulatedLeg(ctx, 1, { hip: 0, knee: 0 }, outfit, isDress, 0, 1, 0);
  ctx.restore();
}
