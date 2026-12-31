// 10-Year Character Designer Real 3D Clay Chibi Doll Bodies (9 Base + Tinted = 34 Outfits) & 13 3D Clay Accessories (v9)
// - Replaces blocky procedural 2D torsos/legs with real sliced 3D clay headless chibi doll sprites!
// - Skin-preserving offscreen fabric tinting lets all 34 outfits inherit real 3D clay folds, knit & denim texture!
// - Custom drawn tee ("내가 최고야") composites cleanly onto the white 3D clay cotton tee on FRONT ONLY!
// - Natural back-view silhouette with ZERO backward-bent arms and ZERO mirrored back text!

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
        // Protect peach neck stub at top center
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
        // Only tint neutral white/cream 3D clay fabric (skip warm peach skin r > b + 30 & dark jeans)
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

export function drawAccessoryFront(ctx, acc) {
  if (!acc || acc.style === 'none' || acc.style === 'custom_mask') return;
  const id = acc.id || '';
  ctx.save();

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

  // Soft 3D clay fallback / remaining accessories
  if (acc.style === 'crown' && id === 'party_hat') {
    // Plush 3D shaded pastel-pink birthday party cone hat (replaces flat triangle!)
    ctx.fillStyle = 'rgba(92, 48, 36, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, -37.5, 19, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const cg = ctx.createLinearGradient(-18, -54, 18, -42);
    cg.addColorStop(0, '#FFB5CD');
    cg.addColorStop(0.5, '#FF7EA5');
    cg.addColorStop(1, '#CC4A74');
    ctx.fillStyle = cg;
    ctx.strokeStyle = 'rgba(150, 46, 82, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-17.5, -39);
    ctx.quadraticCurveTo(0, -34, 17.5, -39);
    ctx.lineTo(1.5, -69);
    ctx.quadraticCurveTo(0, -71, -1.5, -69);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cute scalloped cream trim around rim
    ctx.fillStyle = '#FFF7DE';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(i * 4.8, -38.5 + Math.abs(i) * 0.3, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Warm polka dots
    ctx.fillStyle = '#FFE875';
    for (const [dx, dy, dr] of [[-5, -47, 2.7], [5.5, -45, 2.4], [0.5, -56, 2.5], [-4, -58, 1.8]]) {
      ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    }
    // Fluffy 3D yellow pom-pom on top
    const pg = ctx.createRadialGradient(-2, -72.5, 1, 0, -70.5, 7);
    pg.addColorStop(0, '#FFFCE0');
    pg.addColorStop(0.55, '#FFE066');
    pg.addColorStop(1, '#D99E1E');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(0, -70.5, 6.2, 0, Math.PI * 2); ctx.fill();
  } else if (acc.style === 'halo') {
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
  } else if (acc.style === 'cat_ears' && id === 'bear_ears') {
    for (const sx of [-1, 1]) {
      const bg = ctx.createRadialGradient(sx * 22, -43, 1, sx * 24, -40, 12);
      bg.addColorStop(0, '#C98F62');
      bg.addColorStop(0.6, '#9E683E');
      bg.addColorStop(1, '#6E4222');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(sx * 24, -40, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F2CBA8';
      ctx.beginPath(); ctx.arc(sx * 24, -40, 5.8, 0, Math.PI * 2); ctx.fill();
    }
  } else if (acc.style === 'detective_hat' && id === 'frog_hat') {
    const fg = ctx.createLinearGradient(0, -48, 0, -28);
    fg.addColorStop(0, '#8CE07A');
    fg.addColorStop(1, '#4C9E44');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(0, -33, 36, 13.5, 0, Math.PI, 0, false); ctx.closePath(); ctx.fill();
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#68C25D'; ctx.beginPath(); ctx.arc(sx * 15, -45, 7.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(sx * 15, -46, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B2B2B'; ctx.beginPath(); ctx.arc(sx * 15, -46, 2.3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawBackProps(ctx, acc, bounce = 0, isRear = false) {
  if (!acc) return;
  const id = acc.id || '';
  ctx.save();
  ctx.translate(0, bounce);
  if (acc.style === 'wings') {
    const key = id === 'butterfly_wings' ? 'acc_butterfly_wings' : 'acc_angel_wings';
    if (drawSpriteCentered(ctx, key, 0, 56, 126, 80)) { ctx.restore(); return; }
  } else if (acc.style === 'backpack' && isRear) {
    if (id === 'backpack_blue' && drawSpriteCentered(ctx, 'acc_backpack_blue', 0, 62, 46, 52)) { ctx.restore(); return; }
    ctx.fillStyle = acc.color || '#2965DB';
    ctx.beginPath(); ctx.roundRect(-17, 45, 34, 34, 11); ctx.fill();
  } else if (acc.style === 'cape') {
    const cg = ctx.createLinearGradient(0, 40, 0, 96);
    cg.addColorStop(0, '#F05A62');
    cg.addColorStop(1, '#BA2D36');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-18, 40); ctx.lineTo(18, 40);
    ctx.quadraticCurveTo(32, 74, 29, 94);
    ctx.quadraticCurveTo(0, 100, -29, 94);
    ctx.quadraticCurveTo(-32, 74, -18, 40);
    ctx.closePath();
    ctx.fill();
  } else if (acc.style === 'wand') {
    if (drawSpriteCentered(ctx, 'acc_magic_wand', 42, 62, 34, 62)) { ctx.restore(); return; }
    ctx.save();
    ctx.translate(39, 64);
    ctx.rotate(0.45);
    ctx.strokeStyle = '#E0A842';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, -14); ctx.stroke();
    const sg = ctx.createRadialGradient(-2, -20, 1, 0, -18, 9);
    sg.addColorStop(0, '#FFFCE0');
    sg.addColorStop(0.55, '#FFE066');
    sg.addColorStop(1, '#D99E1E');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(0, -18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Plump connected chibi doll hips + organic tapered legs + chunky 3D shoes (ZERO floating chopstick sticks!)
function drawSculptedHipsLegsAndShoes(ctx, stepL, stepR, outfit, isDress) {
  // 1) Connected rounded hip/pelvis base bridging both legs cleanly!
  if (!isDress) {
    const pCol = outfit.style === 'starter' ? '#FFFDF8' : (outfit.secondary || '#4B5568');
    const hipG = ctx.createLinearGradient(-20, 74, 20, 92);
    hipG.addColorStop(0, mixHex(pCol, 22));
    hipG.addColorStop(0.55, pCol);
    hipG.addColorStop(1, mixHex(pCol, -22));
    ctx.fillStyle = hipG;
    ctx.strokeStyle = outfit.style === 'starter' ? 'rgba(165, 145, 118, 0.35)' : SOFT_INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-18.5, 74);
    ctx.lineTo(18.5, 74);
    ctx.bezierCurveTo(21.5, 83, 20, 91, 15.5, 92.5);
    ctx.quadraticCurveTo(6.5, 94, 0, 88.5);
    ctx.quadraticCurveTo(-6.5, 94, -15.5, 92.5);
    ctx.bezierCurveTo(-20, 91, -21.5, 83, -18.5, 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 2) Plump softly tapered chibi legs (closer natural spacing ±8.8, subtle outward stance ±4.5°)
  for (const [side, step] of [[-1, stepL], [1, stepR]]) {
    ctx.save();
    ctx.translate(side * 8.8, 86 + step * 4.0);
    ctx.rotate(side * -0.055 + step * 0.08);

    // Organic tapered lower leg skin
    const legGrad = ctx.createLinearGradient(-6, 0, 6, 0);
    legGrad.addColorStop(0, SKIN_LIGHT);
    legGrad.addColorStop(0.55, SKIN);
    legGrad.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = legGrad;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-6.4, -3);
    ctx.bezierCurveTo(-6.8, 10, -5.6, 22, -4.5, 31.5);
    ctx.quadraticCurveTo(0, 34.5, 4.5, 31.5);
    ctx.bezierCurveTo(5.6, 22, 6.8, 10, 6.4, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft cast shadow on upper thigh
    const thighAO = ctx.createLinearGradient(0, -3, 0, 12);
    thighAO.addColorStop(0, 'rgba(135, 70, 40, 0.24)');
    thighAO.addColorStop(1, 'rgba(135, 70, 40, 0)');
    ctx.fillStyle = thighAO;
    ctx.fill();

    if (outfit.style === 'starter') {
      ctx.fillStyle = SKIN;
      ctx.beginPath();
      ctx.ellipse(side * 1.4, 34, 8.0, 5.0, side * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      if (isDress) {
        const sockG = ctx.createLinearGradient(-5.2, 0, 5.2, 0);
        sockG.addColorStop(0, '#FFFFFF');
        sockG.addColorStop(1, '#EDE0C2');
        ctx.fillStyle = sockG;
        ctx.strokeStyle = 'rgba(182, 152, 112, 0.34)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-5.3, 17);
        ctx.quadraticCurveTo(-4.8, 25, -4.6, 32.5);
        ctx.lineTo(4.6, 32.5);
        ctx.quadraticCurveTo(4.8, 25, 5.3, 17);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFDF5';
        for (const lx of [-3.4, 0, 3.4]) {
          ctx.beginPath(); ctx.arc(lx, 17, 1.9, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Plump softly tapered trouser leg seamlessly continuing from the connected hip!
        const pCol = outfit.secondary || '#4B5568';
        const pGrad = ctx.createLinearGradient(-7.2, 0, 7.2, 0);
        pGrad.addColorStop(0, mixHex(pCol, 22));
        pGrad.addColorStop(0.6, pCol);
        pGrad.addColorStop(1, mixHex(pCol, -24));
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.moveTo(-7.2, -5);
        ctx.bezierCurveTo(-7.4, 7, -6.6, 17, -5.8, 25.5);
        ctx.quadraticCurveTo(0, 27.6, 5.8, 25.5);
        ctx.bezierCurveTo(6.6, 17, 7.4, 7, 7.2, -5);
        ctx.closePath();
        ctx.fill();
        // Cute rolled ankle cuff
        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        ctx.beginPath(); ctx.roundRect(-6.1, 21.5, 12.2, 4.6, 2.3); ctx.fill();
      }

      // Sculpted chunky 3D clay doll shoe
      const shoeCol = outfit.shoe || '#D12F23';
      ctx.save();
      ctx.translate(side * 1.4, 34.4);
      ctx.rotate(side * 0.08);
      ctx.fillStyle = '#F7EFE0';
      ctx.strokeStyle = 'rgba(130, 96, 62, 0.28)';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(0, 2.4, 10.4, 5.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const sg = ctx.createRadialGradient(-2.4, -2.5, 1.2, 0, 0, 11.4);
      sg.addColorStop(0, '#FFFFFF');
      sg.addColorStop(0.22, mixHex(shoeCol, 28));
      sg.addColorStop(0.68, shoeCol);
      sg.addColorStop(1, mixHex(shoeCol, -34));
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(0, 0, 10.0, 5.9, 0, 0, Math.PI * 2); ctx.fill();
      if (outfit.style === 'red_dress') {
        ctx.strokeStyle = '#9E1F16';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-5.2, -3.4); ctx.quadraticCurveTo(0, -1.2, 5.2, -3.4); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.68)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-3, -2.6); ctx.lineTo(3, -2.6); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.56)';
      ctx.beginPath(); ctx.ellipse(-2.5, -2.2, 3.6, 1.7, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

// Natural organic curved arm & plush hand (fixed for BOTH front and back views — ZERO backward-bent arms!)
function drawOrganicArm(ctx, side, swing, celebrate, outfit, isRear, isBareArm, isShortSleeve) {
  ctx.save();
  ctx.translate(side * 13.5, 42.5);
  // In back view, arms hang gently downward at ~24° with subtle stride sway (NEVER bent awkwardly backward!)
  const restAngle = isRear ? side * -0.44 : side * -0.54;
  const clampedSwing = isRear ? Math.max(-0.22, Math.min(0.22, swing)) : swing;
  const baseAngle = celebrate ? side * -2.24 : restAngle + clampedSwing;
  ctx.rotate(baseAngle);

  if (isShortSleeve) {
    // Organic tapered warm forearm first, then plush sleeve overlapping smoothly at the shoulder!
    const fa = ctx.createLinearGradient(-4.8, 0, 4.8, 0);
    fa.addColorStop(0, SKIN_LIGHT);
    fa.addColorStop(0.55, SKIN);
    fa.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = fa;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-5.0, 8.5);
    ctx.bezierCurveTo(-5.2, 16, -4.5, 22.5, -3.7, 29.0);
    ctx.lineTo(3.7, 29.0);
    ctx.bezierCurveTo(4.5, 22.5, 5.2, 16, 5.0, 8.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft sculpted sleeve cap blending seamlessly into shoulder (NO harsh seam!)
    const sleeveCol = outfit.style === 'red_dress' ? outfit.secondary : outfit.primary;
    const slG = ctx.createRadialGradient(-2.4, 0, 1, 0, 5, 11.5);
    slG.addColorStop(0, outfit.style === 'red_dress' ? '#FF8072' : '#FFFFFF');
    slG.addColorStop(0.45, sleeveCol);
    slG.addColorStop(1, outfit.style === 'red_dress' ? '#B32117' : mixHex(sleeveCol, -18));
    ctx.fillStyle = slG;
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 0.75;
    if (outfit.style === 'red_dress') {
      ctx.beginPath(); ctx.ellipse(0, 4.5, 8.8, 9.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(110, 36, 24, 0.24)';
      ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(-6.2, 10.6); ctx.quadraticCurveTo(0, 13.0, 6.2, 10.6); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-7.2, -2);
      ctx.bezierCurveTo(-8.4, 4, -8.0, 10, -6.8, 13.2);
      ctx.quadraticCurveTo(0, 14.8, 6.8, 13.2);
      ctx.bezierCurveTo(8.0, 10, 8.4, 4, 7.2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    const baseCol = isBareArm ? SKIN : outfit.primary;
    const armGrad = ctx.createLinearGradient(-5.5, 0, 5.5, 0);
    if (isBareArm) {
      armGrad.addColorStop(0, SKIN_LIGHT);
      armGrad.addColorStop(0.55, SKIN);
      armGrad.addColorStop(1, SKIN_SHADE);
    } else {
      armGrad.addColorStop(0, mixHex(baseCol, 24));
      armGrad.addColorStop(0.55, baseCol);
      armGrad.addColorStop(1, mixHex(baseCol, -24));
    }
    ctx.fillStyle = armGrad;
    ctx.strokeStyle = isBareArm ? SKIN_RIM : SOFT_INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-6.0, -2);
    ctx.bezierCurveTo(-6.6, 9, -5.8, 20, -4.3, 29.0);
    ctx.quadraticCurveTo(0, 31.0, 4.3, 29.0);
    ctx.bezierCurveTo(5.8, 20, 6.6, 9, 6.0, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!isBareArm) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.roundRect(-4.6, 24.0, 9.2, 4.4, 2.2); ctx.fill();
    }
  }

  // Sculpted plush chibi doll hand (in back view, thumb sits softly tucked on the front-hidden side!)
  const hg = ctx.createRadialGradient(-1.8, 29.8, 1.0, 0, 32.5, 8.0);
  hg.addColorStop(0, '#FFF8EE');
  hg.addColorStop(0.54, SKIN);
  hg.addColorStop(1, '#F09D78');
  ctx.fillStyle = hg;
  ctx.strokeStyle = SKIN_RIM;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.ellipse(0, 32.4, 5.7, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (!isRear) {
    ctx.beginPath();
    ctx.ellipse(side * -4.5, 31.0, 2.5, 3.3, side * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawNaturalBodyAndOutfit(ctx, outfit, isRear = false, anim = {}, customTeeData = null) {
  const swingL = anim.armL || 0;
  const swingR = anim.armR || 0;
  const stepL = anim.legL || 0;
  const stepR = anim.legR || 0;
  const celebrate = Boolean(anim.celebrate);
  const showBackpackStraps = !isRear && anim.hasBackpack;

  // === PRIMARY 3D CLAY CHIBI DOLL BODY SPRITE PATH (v9) ===
  const spec = resolveBodySpriteSpec(outfit);
  const bodyImg = getTintedBodySprite(spec.key, spec.tint);
  if (bodyImg) {
    ctx.save();
    // Subtle lively stride tilt & squash/stretch when running or celebrating (stands calm & straight in closet!)
    const strideTilt = celebrate ? Math.sin((anim.time || 0) * 10) * 0.06 : (stepL - stepR) * 0.032;
    const bounceSq = Math.abs(stepL) * 0.028;
    ctx.translate(0, 82);
    ctx.rotate(strideTilt);
    ctx.scale(1 + bounceSq, 1 - bounceSq);
    ctx.translate(0, -82);

    const iw = bodyImg.width || bodyImg.naturalWidth || 1;
    const ih = bodyImg.height || bodyImg.naturalHeight || 1;
    const dh = 106;
    const dw = dh * (iw / ih);
    const dx = -dw / 2;
    const dy = 27; // Real 3D clay neck stub tucks seamlessly right under the chin (y=+34), shoes land at y=+133!
    ctx.drawImage(bodyImg, dx, dy, dw, dh);

    // Subtle outfit-specific chest overlays (FRONT ONLY) & clean back-view details (BACK ONLY)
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
      // BACK VIEW: clean, natural rear details (NO mirrored text, NO front buttons/bow showing on back!)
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
        // Clean red bolero back + cute cream waist sash bow (covers front bow/pockets naturally!)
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

    ctx.restore();
    return;
  }

  // === FALLBACK PROCEDURAL BODY (only while sprite is still loading on very first ms) ===
  ctx.fillStyle = SKIN_SHADE;
  ctx.fillRect(-5.5, 31, 11, 11);

  const isBareArm = ['starter', 'tank_color', 'tank_stripe'].includes(outfit.style);
  const isShortSleeve = ['tee_rainbow', 'tee_star', 'tee_cat', 'plaid_tee', 'custom_tee', 'sporty', 'red_dress'].includes(outfit.style);
  const isDress = ['red_dress', 'robe'].includes(outfit.style);

  // 1) Connected sculpted hips + plump tapered legs + chunky 3D shoes
  drawSculptedHipsLegsAndShoes(ctx, stepL, stepR, outfit, isDress);

  // 2) In BACK view, draw relaxed arms BEHIND the torso edge so shoulders read natural & never look bent backward!
  if (isRear) {
    drawOrganicArm(ctx, -1, swingL, celebrate, outfit, true, isBareArm, isShortSleeve);
    drawOrganicArm(ctx, 1, swingR, celebrate, outfit, true, isBareArm, isShortSleeve);
  }

  // 3) Soft compact pear/teardrop chibi torso (shorter & rounder y=+38..+82 so it NEVER looks like a tall white box!)
  ctx.save();
  const drawPlushTorso = (wMid = 19.5, wBot = 22.5, botY = 81) => {
    ctx.beginPath();
    ctx.moveTo(-13.5, 39.5);
    ctx.quadraticCurveTo(0, 35.8, 13.5, 39.5);
    ctx.bezierCurveTo(18.5, 43, wMid, 56, wBot, botY);
    ctx.quadraticCurveTo(0, botY + 6.5, -wBot, botY);
    ctx.bezierCurveTo(-wMid, 56, -18.5, 43, -13.5, 39.5);
    ctx.closePath();
  };

  if (outfit.style === 'starter') {
    const tg = ctx.createLinearGradient(-18, 39, 18, 79);
    tg.addColorStop(0, '#FFFFFF');
    tg.addColorStop(1, '#EFE7D8');
    ctx.fillStyle = tg;
    ctx.strokeStyle = 'rgba(165, 145, 118, 0.34)';
    ctx.lineWidth = 0.95;
    drawPlushTorso(17.5, 19.5, 77);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = SKIN;
    ctx.beginPath(); ctx.arc(0, 39.2, isRear ? 7.8 : 9.2, 0, Math.PI, false); ctx.fill();
  } else if (outfit.style === 'red_dress') {
    const dg = ctx.createLinearGradient(-34, 40, 34, 100);
    dg.addColorStop(0, '#F55A4C');
    dg.addColorStop(0.55, '#DC3428');
    dg.addColorStop(1, '#A81E15');
    ctx.fillStyle = dg;
    ctx.strokeStyle = 'rgba(130, 26, 20, 0.28)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-13.5, 39.5);
    ctx.quadraticCurveTo(0, 36.2, 13.5, 39.5);
    ctx.bezierCurveTo(17.5, 45, 17.5, 55, 20, 60);
    ctx.bezierCurveTo(28, 70, 34, 84, 36, 95.5);
    ctx.quadraticCurveTo(0, 103.5, -36, 95.5);
    ctx.bezierCurveTo(-34, 84, -28, 70, -20, 60);
    ctx.bezierCurveTo(-17.5, 55, -17.5, 45, -13.5, 39.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isRear) {
      const ag = ctx.createLinearGradient(-30, 42, 30, 92);
      ag.addColorStop(0, '#FFFDF5');
      ag.addColorStop(0.65, '#FAF0D4');
      ag.addColorStop(1, '#EADAB0');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(-10, 40); ctx.lineTo(10, 40);
      ctx.bezierCurveTo(14, 52, 17, 58, 19, 61);
      ctx.bezierCurveTo(26, 72, 30.5, 81, 32, 86.5);
      ctx.quadraticCurveTo(26.5, 92.5, 20.5, 88.5);
      ctx.quadraticCurveTo(13.5, 94.5, 6.8, 89.5);
      ctx.quadraticCurveTo(0, 95, -6.8, 89.5);
      ctx.quadraticCurveTo(-13.5, 94.5, -20.5, 88.5);
      ctx.quadraticCurveTo(-26.5, 92.5, -32, 86.5);
      ctx.bezierCurveTo(-30.5, 81, -26, 72, -19, 61);
      ctx.bezierCurveTo(-17, 58, -14, 52, -10, 40);
      ctx.closePath();
      ctx.fill();

      for (const px of [-15, -5.5, 5.5, 15]) {
        ctx.strokeStyle = 'rgba(196, 166, 114, 0.36)';
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(px * 0.62, 62); ctx.quadraticCurveTo(px * 0.92, 76, px * 1.18, 88); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(px * 0.62 - 2.0, 62); ctx.quadraticCurveTo(px * 0.92 - 2.0, 76, px * 1.18 - 2.0, 88); ctx.stroke();
      }
      const boleroSh = ctx.createLinearGradient(0, 52, 0, 64);
      boleroSh.addColorStop(0, 'rgba(130, 52, 34, 0.22)');
      boleroSh.addColorStop(1, 'rgba(130, 52, 34, 0)');
      ctx.fillStyle = boleroSh;
      ctx.beginPath(); ctx.ellipse(0, 58.5, 21, 5.5, 0, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#F2746B';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-30, 82.5); ctx.quadraticCurveTo(0, 90, 30, 82.5); ctx.stroke();

      ctx.fillStyle = '#F4E8C6';
      ctx.beginPath();
      ctx.moveTo(-17.5, 58.5); ctx.quadraticCurveTo(0, 61.5, 17.5, 58.5);
      ctx.lineTo(19, 63); ctx.quadraticCurveTo(0, 66, -19, 63); ctx.closePath();
      ctx.fill();

      for (const sx of [-1, 1]) {
        ctx.save();
        ctx.translate(sx * 13.5, 70);
        ctx.rotate(sx * -0.1);
        ctx.fillStyle = '#FFFDF5';
        ctx.strokeStyle = 'rgba(196, 174, 126, 0.42)';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.roundRect(-6.2, -2.5, 12.4, 9.6, [1.5, 1.5, 6, 6]); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#F2746B';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, -2); ctx.stroke();
        ctx.restore();
      }

      const bg = ctx.createLinearGradient(0, 38, 0, 61);
      bg.addColorStop(0, '#F55A4C');
      bg.addColorStop(1, '#C4281E');
      ctx.fillStyle = bg;
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sx * 14.5, 39.5);
        ctx.quadraticCurveTo(sx * 4.5, 40.5, sx * 2.5, 48);
        ctx.bezierCurveTo(sx * 6, 54, sx * 12.5, 60, sx * 20.5, 58);
        ctx.bezierCurveTo(sx * 22, 51.5, sx * 19, 43.5, sx * 14.5, 39.5);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = '#B32117';
      ctx.beginPath();
      ctx.moveTo(-2, 46); ctx.quadraticCurveTo(-8.5, 52, -7.8, 59); ctx.quadraticCurveTo(-3, 56.5, -1.5, 48);
      ctx.moveTo(2, 46); ctx.quadraticCurveTo(8.5, 52, 7.8, 59); ctx.quadraticCurveTo(3, 56.5, 1.5, 48);
      ctx.fill();
      const bowG = ctx.createRadialGradient(-2, 43.5, 1, 0, 46, 11);
      bowG.addColorStop(0, '#FF8070');
      bowG.addColorStop(0.55, '#EE4B3E');
      bowG.addColorStop(1, '#BF261B');
      ctx.fillStyle = bowG;
      ctx.beginPath();
      ctx.ellipse(-7.5, 45.5, 7.4, 4.7, 0.25, 0, Math.PI * 2);
      ctx.ellipse(7.5, 45.5, 7.4, 4.7, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF9C90';
      ctx.beginPath(); ctx.arc(0, 45.5, 3.6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#FAF1D6';
      ctx.beginPath();
      ctx.moveTo(-20, 60); ctx.quadraticCurveTo(0, 64, 20, 60);
      ctx.lineTo(22, 66); ctx.quadraticCurveTo(0, 70, -22, 66); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-7, 63, 7, 4.2, 0.2, 0, Math.PI * 2);
      ctx.ellipse(7, 63, 7, 4.2, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const isRobe = outfit.style === 'robe';
    const isHoodie = outfit.style === 'hoodie' || outfit.style === 'hoodie_dino';
    const botY = isRobe ? 95 : isHoodie ? 83 : 80;
    const wMid = isRobe ? 21 : isHoodie ? 22 : 19;
    const wBot = isRobe ? 35 : isHoodie ? 23.5 : 21.5;

    const baseFill = ctx.createRadialGradient(-7, 50, 3, 0, 62, 34);
    baseFill.addColorStop(0, mixHex(outfit.primary, 24));
    baseFill.addColorStop(0.62, outfit.primary);
    baseFill.addColorStop(1, mixHex(outfit.primary, -18));
    ctx.fillStyle = baseFill;
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 0.95;
    drawPlushTorso(wMid, wBot, botY);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    drawPlushTorso(wMid, wBot, botY);
    ctx.clip();

    if (outfit.style === 'custom_tee') {
      // Render Jenna's hand-drawn art ONLY on the FRONT chest with multiply blending so 3D folds stay intact!
      if (!isRear) {
        const customImg = getCachedImage(customTeeData);
        if (customImg) {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.drawImage(customImg, -16, 46, 32, 30);
          ctx.restore();
        } else {
          ctx.fillStyle = '#F2E7D2';
          ctx.beginPath(); ctx.roundRect(-12, 51, 24, 18, 4); ctx.fill();
          ctx.fillStyle = '#9E7F5E';
          ctx.font = 'bold 9.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('MY', 0, 63);
        }
      } else {
        // Cute clean stitched neck tag on the back of custom tee!
        ctx.fillStyle = 'rgba(206, 188, 162, 0.45)';
        ctx.beginPath(); ctx.roundRect(-5, 42, 10, 4, 2); ctx.fill();
      }
    } else if (outfit.style === 'tank_stripe') {
      ctx.fillStyle = outfit.secondary;
      for (let sy = 47; sy < 86; sy += 8.5) ctx.fillRect(-30, sy, 60, 4.2);
    } else if (outfit.style === 'tank_color') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-30, 44, 60, 4.2);
      if (!isRear) {
        ctx.font = 'bold 17px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('7', 0, 68);
      }
    } else if (outfit.style === 'tee_rainbow') {
      ['#FF7DA0', '#FFD166', '#6BD26E', '#5FAEE8'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-30, 48 + i * 6, 60, 6);
      });
    } else if (outfit.style === 'tee_star' && !isRear) {
      ctx.fillStyle = outfit.accent;
      ctx.beginPath(); ctx.arc(0, 60, 9, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'tee_cat' && !isRear) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 61, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8.5, 55); ctx.lineTo(-9.5, 47); ctx.lineTo(-2, 53);
      ctx.moveTo(8.5, 55); ctx.lineTo(9.5, 47); ctx.lineTo(2, 53);
      ctx.fill();
      ctx.fillStyle = '#4A2F1E';
      ctx.beginPath(); ctx.arc(-3.6, 60, 1.5, 0, Math.PI * 2); ctx.arc(3.6, 60, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'sweater_stripe') {
      ctx.fillStyle = outfit.accent;
      for (let sy = 48; sy < 86; sy += 11) ctx.fillRect(-30, sy, 60, 4.8);
    } else if (outfit.style === 'sweater_argyle') {
      ctx.fillStyle = outfit.accent;
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(dx, 48); ctx.lineTo(dx + 6.5, 58); ctx.lineTo(dx, 68); ctx.lineTo(dx - 6.5, 58);
        ctx.closePath(); ctx.fill();
      }
    } else if (outfit.style === 'sweater_bear' && !isRear) {
      ctx.fillStyle = '#8C5E38';
      ctx.beginPath(); ctx.arc(-7.5, 53, 4.2, 0, Math.PI * 2); ctx.arc(7.5, 53, 4.2, 0, Math.PI * 2); ctx.arc(0, 60, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE8C8';
      ctx.beginPath(); ctx.ellipse(0, 63.5, 4.8, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    } else if (isHoodie) {
      if (!isRear) {
        ctx.fillStyle = 'rgba(0,0,0,0.09)';
        ctx.beginPath(); ctx.roundRect(-13, 63, 26, 11.5, 5); ctx.fill();
        ctx.strokeStyle = outfit.accent;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-4.2, 41); ctx.lineTo(-4.2, 55); ctx.moveTo(4.2, 41); ctx.lineTo(4.2, 55); ctx.stroke();
      } else {
        ctx.fillStyle = mixHex(outfit.primary, -12);
        ctx.beginPath(); ctx.ellipse(0, 47, 16.5, 10, 0, 0, Math.PI * 2); ctx.fill();
        if (outfit.style === 'hoodie_dino') {
          ctx.fillStyle = outfit.accent;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-4.5, 58 + i * 8); ctx.lineTo(4.5, 58 + i * 8); ctx.lineTo(0, 51 + i * 8);
            ctx.closePath(); ctx.fill();
          }
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.20)';
      ctx.fillRect(-30, botY - 4.5, 60, 10);
    } else if (outfit.style === 'plaid_tee') {
      if (!isRear) {
        ctx.strokeStyle = 'rgba(130, 108, 78, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-13, 49, 8.4, 9.2, [1, 1, 4, 4]); ctx.stroke();
      }
      ctx.fillStyle = outfit.accent;
      ctx.beginPath();
      ctx.moveTo(-21, 69); ctx.lineTo(21, 69);
      ctx.lineTo(26, 84); ctx.lineTo(12, 86); ctx.lineTo(0, 78);
      ctx.lineTo(-12, 86); ctx.lineTo(-26, 84); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFE07A';
      ctx.lineWidth = 1.3;
      for (const lx of [-17, -8, 8, 17]) { ctx.beginPath(); ctx.moveTo(lx, 69); ctx.lineTo(lx, 86); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-26, 75); ctx.lineTo(26, 75); ctx.stroke();
      ctx.fillStyle = '#FFF7DF';
      ctx.beginPath();
      ctx.moveTo(-13, 66); ctx.lineTo(13, 66); ctx.lineTo(11, 74); ctx.lineTo(0, 77); ctx.lineTo(-11, 74);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9ED85E';
      ctx.beginPath(); ctx.arc(0, 77.5, 2.6, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'overalls') {
      ctx.fillStyle = outfit.secondary;
      ctx.fillRect(-30, 59, 60, 28);
      ctx.fillRect(-13, 41, 6, 20);
      ctx.fillRect(7, 41, 6, 20);
      ctx.fillStyle = '#FFD65C';
      ctx.beginPath(); ctx.arc(-10, 61, 2.6, 0, Math.PI * 2); ctx.arc(10, 61, 2.6, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'dino') {
      ctx.fillStyle = outfit.secondary;
      ctx.beginPath(); ctx.ellipse(0, 64, 12.5, 13.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'space') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-10.5, 53, 21, 11);
      ctx.fillStyle = '#55C6F5';
      ctx.beginPath(); ctx.arc(-4.5, 58.5, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (['robe', 'royal', 'pirate', 'coat'].includes(outfit.style)) {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-36, 68, 72, 6);
    } else {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-30, 57, 60, 6);
    }

    // Soft 3D clay side/bottom fabric shading + subtle drape folds
    const shadeG = ctx.createLinearGradient(-wBot, 0, wBot, 0);
    shadeG.addColorStop(0, 'rgba(255,252,240,0.32)');
    shadeG.addColorStop(0.5, 'rgba(255,255,255,0)');
    shadeG.addColorStop(1, 'rgba(84, 48, 28, 0.16)');
    ctx.fillStyle = shadeG;
    ctx.fillRect(-38, 36, 76, 66);
    ctx.restore();

    if (!isRear && (outfit.style.startsWith('tee_') || outfit.style.startsWith('sweater_') || outfit.style === 'plaid_tee' || outfit.style === 'custom_tee')) {
      ctx.fillStyle = SKIN;
      ctx.beginPath(); ctx.arc(0, 39.2, 8.0, 0, Math.PI, false); ctx.fill();
    }
  }

  // Soft warm chin ambient shadow cast onto collar
  ctx.save();
  ctx.fillStyle = 'rgba(130, 72, 42, 0.16)';
  ctx.beginPath(); ctx.ellipse(0, 40.5, 13.5, 4.0, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  if (showBackpackStraps) {
    ctx.strokeStyle = 'rgba(38, 44, 58, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 40.5); ctx.quadraticCurveTo(-15, 54, -15.5, 67);
    ctx.moveTo(12, 40.5); ctx.quadraticCurveTo(15, 54, 15.5, 67);
    ctx.stroke();
  }
  ctx.restore();

  // 4) In FRONT view, draw arms OVER shoulder edges so plush hands & puff sleeves read clearly!
  if (!isRear) {
    drawOrganicArm(ctx, -1, swingL, celebrate, outfit, false, isBareArm, isShortSleeve);
    drawOrganicArm(ctx, 1, swingR, celebrate, outfit, false, isBareArm, isShortSleeve);
  }
}
