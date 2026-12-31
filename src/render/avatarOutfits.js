// 10-Year Character Designer Organic Chibi Doll Body, 34 Outfits & 22 Accessories (v8)
// ZERO blocky rectangles ("깍두기") or stick-and-ball limbs!
// - Organic Bézier-sculpted tapered arms with soft wrist pinch & plush thumb-silhouette hands (like icon-512.png!)
// - Organic Bézier-sculpted tapered legs in a lively slightly turned-out doll stance with chunky 3D shoes
// - True sculpted outfit silhouettes (bell-pleated dresses, drop-shoulder cozy hoodies, draped plaid waist knots, etc.)
// - Hybrid 3D Clay Sprite integration for hero accessories (flower crown, crowns, ears, wings, backpack, detective hat!)

import { getSprite, preloadCoreSprites } from './spriteAtlas.js';

preloadCoreSprites([
  'acc_flower_crown', 'acc_gold_crown', 'acc_bunny_ears',
  'acc_cat_ears', 'acc_headband_ribbon', 'acc_angel_wings',
  'acc_butterfly_wings', 'acc_backpack_blue', 'acc_detective_hat'
]);

const SKIN_LIGHT = '#FFF6EB';
const SKIN = '#FFE1C4';
const SKIN_SHADE = '#EEA97E';
const SKIN_RIM = 'rgba(155, 92, 48, 0.28)';
const SOFT_INK = 'rgba(128, 78, 46, 0.28)';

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

function drawLayeredFlower(ctx, x, y, petalTip, petalBase, coreColor, r = 8.4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(72, 48, 22, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 1.8, r * 0.92, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 6);
    const pg = ctx.createLinearGradient(0, -r * 1.1, 0, 0);
    pg.addColorStop(0, petalTip);
    pg.addColorStop(1, petalBase);
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.56, r * 0.46, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const cg = ctx.createRadialGradient(-r * 0.12, -r * 0.12, 0.5, 0, 0, r * 0.42);
  cg.addColorStop(0, '#FFFCE0');
  cg.addColorStop(0.55, coreColor);
  cg.addColorStop(1, '#8C5418');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawAccessoryFront(ctx, acc) {
  if (!acc || acc.style === 'none' || acc.style === 'custom_mask') return;
  const id = acc.id || '';
  ctx.save();

  // Real 3D clay hero accessory sprites (v8!) with instant graceful fallback
  if (acc.style === 'flower_crown') {
    if (drawSpriteCentered(ctx, 'acc_flower_crown', 0, -41, 86, 42)) { ctx.restore(); return; }
    ctx.strokeStyle = '#4B9B4E';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, -37);
    ctx.quadraticCurveTo(0, -47, 30, -37);
    ctx.stroke();
    drawLayeredFlower(ctx, -18, -42, '#FF8882', '#E04648', '#FFE066', 9.2);
    drawLayeredFlower(ctx, 0, -46.5, '#FFFFFF', '#ECE4D2', '#FFAD42', 8.8);
    drawLayeredFlower(ctx, 18, -42, '#FFD27A', '#E8802E', '#754422', 9.2);
  } else if (acc.style === 'crown' && id !== 'party_hat') {
    if (drawSpriteCentered(ctx, 'acc_gold_crown', 0, -50, 56, 44)) { ctx.restore(); return; }
    const cg = ctx.createLinearGradient(-19, -56, 19, -35);
    cg.addColorStop(0, '#FFE780');
    cg.addColorStop(1, '#E5A314');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-20, -36); ctx.lineTo(-24, -54); ctx.lineTo(-9, -43); ctx.lineTo(0, -58);
    ctx.lineTo(9, -43); ctx.lineTo(24, -54); ctx.lineTo(20, -36); ctx.closePath();
    ctx.fill();
  } else if (acc.style === 'bunny_ears') {
    if (drawSpriteCentered(ctx, 'acc_bunny_ears', 0, -52, 74, 58)) { ctx.restore(); return; }
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.ellipse(sx * 17, -53, 8.2, 18.5, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFB8C6';
      ctx.beginPath();
      ctx.ellipse(sx * 17, -53, 4.0, 11.2, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc.style === 'cat_ears' && id !== 'bear_ears') {
    if (drawSpriteCentered(ctx, 'acc_cat_ears', 0, -44, 78, 44)) { ctx.restore(); return; }
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#50423E';
      ctx.beginPath();
      ctx.moveTo(sx * 15, -36); ctx.lineTo(sx * 31, -55); ctx.lineTo(sx * 36, -27); ctx.closePath();
      ctx.fill();
    }
  } else if (acc.style === 'headband_ribbon') {
    if (drawSpriteCentered(ctx, 'acc_headband_ribbon', 0, -44, 80, 44)) { ctx.restore(); return; }
    ctx.strokeStyle = '#EC617A';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(0, -5, 38.5, Math.PI * 1.16, Math.PI * 1.84);
    ctx.stroke();
    ctx.fillStyle = '#FF7E95';
    ctx.beginPath();
    ctx.ellipse(-10.5, -45, 11.5, 7, -0.32, 0, Math.PI * 2);
    ctx.ellipse(10.5, -45, 11.5, 7, 0.32, 0, Math.PI * 2);
    ctx.fill();
  } else if (acc.style === 'detective_hat' && id !== 'frog_hat') {
    if (drawSpriteCentered(ctx, 'acc_detective_hat', 0, -44, 82, 46)) { ctx.restore(); return; }
    ctx.fillStyle = '#A87D4E';
    ctx.beginPath();
    ctx.ellipse(0, -33, 36, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -34, 24, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
  } else if (acc.style === 'halo') {
    ctx.save();
    ctx.shadowColor = '#FFE67A';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#FFD447';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(0, -56, 20, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (acc.style === 'ribbon_pin') {
    ctx.translate(21, -29);
    ctx.rotate(0.28);
    ctx.fillStyle = '#EC525E';
    ctx.beginPath();
    ctx.ellipse(-6.5, 0, 7, 4.8, -0.3, 0, Math.PI * 2);
    ctx.ellipse(6.5, 0, 7, 4.8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFA8B0';
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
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
        ctx.fill();
        ctx.stroke();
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
      ctx.fillStyle = '#9E683E';
      ctx.beginPath(); ctx.arc(sx * 24, -40, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E6B892';
      ctx.beginPath(); ctx.arc(sx * 24, -40, 5.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (acc.style === 'detective_hat' && id === 'frog_hat') {
    ctx.fillStyle = '#68C25D';
    ctx.beginPath(); ctx.ellipse(0, -33, 36, 13, 0, Math.PI, 0, false); ctx.closePath(); ctx.fill();
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#68C25D'; ctx.beginPath(); ctx.arc(sx * 15, -45, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(sx * 15, -46, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B2B2B'; ctx.beginPath(); ctx.arc(sx * 15, -46, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (acc.style === 'crown' && id === 'party_hat') {
    ctx.fillStyle = '#FF7EA5';
    ctx.beginPath(); ctx.moveTo(-16, -37); ctx.lineTo(0, -67); ctx.lineTo(16, -37); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, -68, 5, 0, Math.PI * 2); ctx.arc(-5, -48, 2.6, 0, Math.PI * 2); ctx.arc(5, -44, 2.6, 0, Math.PI * 2); ctx.fill();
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
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(sx * 31, 56, 18, 11, sx * -0.42, 0, Math.PI * 2); ctx.fill();
    }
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
    ctx.save();
    ctx.translate(39, 64);
    ctx.rotate(0.45);
    ctx.strokeStyle = '#E0A842';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(0, -14); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, -18, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Organic Bézier-sculpted plush chibi doll leg (soft thigh taper -> slender ankle -> chunky glossy doll shoe!)
function drawOrganicLegAndShoe(ctx, side, step, outfit, isDress) {
  ctx.save();
  // Lively natural chibi doll stance: subtle outward angle (±5.5°) instead of stiff parallel robot tubes!
  ctx.translate(side * 10.2, 86 + step * 4.2);
  ctx.rotate(side * -0.065 + step * 0.08);

  // Softly tapered organic leg silhouette (fuller upper thigh -> gentle calf -> slender ankle)
  const legGrad = ctx.createLinearGradient(-5.5, 0, 5.5, 0);
  legGrad.addColorStop(0, SKIN_LIGHT);
  legGrad.addColorStop(0.55, SKIN);
  legGrad.addColorStop(1, SKIN_SHADE);
  ctx.fillStyle = legGrad;
  ctx.strokeStyle = SKIN_RIM;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-5.8, -3);
  ctx.bezierCurveTo(-6.2, 10, -5.0, 22, -4.1, 31);
  ctx.quadraticCurveTo(0, 34, 4.1, 31);
  ctx.bezierCurveTo(5.0, 22, 6.2, 10, 5.8, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm ambient shadow cast by skirt/shorts onto upper thigh!
  const thighAO = ctx.createLinearGradient(0, -3, 0, 12);
  thighAO.addColorStop(0, 'rgba(140, 74, 42, 0.24)');
  thighAO.addColorStop(1, 'rgba(140, 74, 42, 0)');
  ctx.fillStyle = thighAO;
  ctx.fill();

  if (outfit.style === 'starter') {
    // Cute soft bare doll foot
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.ellipse(side * 1.4, 33.8, 7.8, 4.8, side * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    if (isDress) {
      // Soft cream ankle socks with cute scalloped lace cuff
      const sockG = ctx.createLinearGradient(-5, 0, 5, 0);
      sockG.addColorStop(0, '#FFFFFF');
      sockG.addColorStop(1, '#EDE0C2');
      ctx.fillStyle = sockG;
      ctx.strokeStyle = 'rgba(182, 152, 112, 0.34)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-4.9, 17);
      ctx.quadraticCurveTo(-4.5, 25, -4.3, 32);
      ctx.lineTo(4.3, 32);
      ctx.quadraticCurveTo(4.5, 25, 4.9, 17);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFDF5';
      for (const lx of [-3.2, 0, 3.2]) {
        ctx.beginPath(); ctx.arc(lx, 17, 1.9, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Softly tapered cozy trousers with subtle rolled ankle cuff (NOT a boxy rectangle!)
      const pCol = outfit.secondary || '#5D4037';
      const pGrad = ctx.createLinearGradient(-6.8, 0, 6.8, 0);
      pGrad.addColorStop(0, mixHex(pCol, 22));
      pGrad.addColorStop(0.6, pCol);
      pGrad.addColorStop(1, mixHex(pCol, -24));
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(-6.8, -5);
      ctx.bezierCurveTo(-7.0, 8, -6.2, 18, -5.5, 25.5);
      ctx.quadraticCurveTo(0, 27.5, 5.5, 25.5);
      ctx.bezierCurveTo(6.2, 18, 7.0, 8, 6.8, -5);
      ctx.closePath();
      ctx.fill();
      // Cozy rolled cuff band
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.roundRect(-5.8, 21.5, 11.6, 4.6, 2.3);
      ctx.fill();
    }

    // Sculpted chunky 3D clay doll shoe (cushioned cream sole + glossy rounded toe cap + strap/laces!)
    const shoeCol = outfit.shoe || '#D12F23';
    ctx.save();
    ctx.translate(side * 1.4, 34.4);
    ctx.rotate(side * 0.08);
    // Cushioned rubber sole
    ctx.fillStyle = '#F7EFE0';
    ctx.strokeStyle = 'rgba(130, 96, 62, 0.28)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 2.4, 10.2, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Plump 3D shoe upper
    const sg = ctx.createRadialGradient(-2.4, -2.5, 1.2, 0, 0, 11.2);
    sg.addColorStop(0, '#FFFFFF');
    sg.addColorStop(0.22, mixHex(shoeCol, 28));
    sg.addColorStop(0.68, shoeCol);
    sg.addColorStop(1, mixHex(shoeCol, -34));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.8, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Mary Jane strap or sneaker tongue highlight
    if (outfit.style === 'red_dress') {
      ctx.strokeStyle = '#9E1F16';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-5.2, -3.4);
      ctx.quadraticCurveTo(0, -1.2, 5.2, -3.4);
      ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-3, -2.6); ctx.lineTo(3, -2.6);
      ctx.stroke();
    }
    // Crisp glossy toe specular pop
    ctx.fillStyle = 'rgba(255,255,255,0.56)';
    ctx.beginPath();
    ctx.ellipse(-2.5, -2.2, 3.6, 1.7, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Organic Bézier-sculpted arm with soft wrist pinch & plush hand with cute thumb silhouette (like icon-512.png!)
function drawOrganicArmAndHand(ctx, side, swing, celebrate, outfit, isRear, isBareArm, isShortSleeve) {
  ctx.save();
  ctx.translate(side * 14.5, 42.5);
  // Canvas +angle is clockwise: left=-1 needs +0.58 to angle OUT-LEFT, right=+1 needs -0.58 to angle OUT-RIGHT
  const baseAngle = celebrate ? side * -2.24 : side * -0.58 + swing;
  ctx.rotate(baseAngle);

  if (isShortSleeve) {
    // Plush sculpted puff sleeve (or relaxed cotton tee sleeve)
    const sleeveCol = outfit.style === 'red_dress' ? outfit.secondary : outfit.primary;
    const slG = ctx.createRadialGradient(-2.2, 1, 1, 0, 5, 11);
    slG.addColorStop(0, outfit.style === 'red_dress' ? '#FF8072' : '#FFFFFF');
    slG.addColorStop(0.42, sleeveCol);
    slG.addColorStop(1, outfit.style === 'red_dress' ? '#B32117' : mixHex(sleeveCol, -20));
    ctx.fillStyle = slG;
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 0.85;
    if (outfit.style === 'red_dress') {
      // Sculpted rounded puff sleeve with scalloped elastic gather!
      ctx.beginPath();
      ctx.ellipse(0, 4.5, 8.8, 9.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(110, 36, 24, 0.24)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-6.2, 10.6);
      ctx.quadraticCurveTo(0, 13.0, 6.2, 10.6);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-6.8, -1);
      ctx.bezierCurveTo(-8.2, 5, -7.8, 10, -6.5, 13);
      ctx.quadraticCurveTo(0, 14.5, 6.5, 13);
      ctx.bezierCurveTo(7.8, 10, 8.2, 5, 6.8, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Organic tapered forearm (fuller near elbow -> delicate wrist pinch!)
    const fa = ctx.createLinearGradient(-4.8, 0, 4.8, 0);
    fa.addColorStop(0, SKIN_LIGHT);
    fa.addColorStop(0.55, SKIN);
    fa.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = fa;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-4.8, 9.5);
    ctx.bezierCurveTo(-5.0, 16, -4.4, 23, -3.5, 29.5);
    ctx.lineTo(3.5, 29.5);
    ctx.bezierCurveTo(4.4, 23, 5.0, 16, 4.8, 9.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Organic curved long sleeve or bare arm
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
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-5.8, -2);
    ctx.bezierCurveTo(-6.4, 9, -5.6, 20, -4.2, 29.5);
    ctx.quadraticCurveTo(0, 31.2, 4.2, 29.5);
    ctx.bezierCurveTo(5.6, 20, 6.4, 9, 5.8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cozy ribbed cuff on long sleeves
    if (!isBareArm) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.roundRect(-4.6, 24.5, 9.2, 4.4, 2.2);
      ctx.fill();
    }
  }

  // Sculpted plush chibi doll hand with adorable soft thumb curve (NO bare ball-on-stick!)
  const hg = ctx.createRadialGradient(-1.8, 30.2, 1.0, 0, 33, 8.2);
  hg.addColorStop(0, '#FFF8EE');
  hg.addColorStop(0.54, SKIN);
  hg.addColorStop(1, '#F09D78');
  ctx.fillStyle = hg;
  ctx.strokeStyle = SKIN_RIM;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  // Palm + softly rounded mitten fingers + cute inward thumb bump
  ctx.ellipse(0, 33.0, 5.8, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Cute tiny sculpted thumb on the inner side (side * -1 is toward body!)
  ctx.beginPath();
  ctx.ellipse(side * -4.6, 31.5, 2.6, 3.4, side * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawNaturalBodyAndOutfit(ctx, outfit, isRear = false, anim = {}, customTeeData = null) {
  const swingL = anim.armL || 0;
  const swingR = anim.armR || 0;
  const stepL = anim.legL || 0;
  const stepR = anim.legR || 0;
  const celebrate = Boolean(anim.celebrate);
  const showBackpackStraps = !isRear && anim.hasBackpack;

  const isBareArm = ['starter', 'tank_color', 'tank_stripe'].includes(outfit.style);
  const isShortSleeve = ['tee_rainbow', 'tee_star', 'tee_cat', 'plaid_tee', 'custom_tee', 'sporty', 'red_dress'].includes(outfit.style);
  const isDress = ['red_dress', 'robe'].includes(outfit.style);

  // 1) Organic tapered chibi legs & chunky 3D shoes!
  drawOrganicLegAndShoe(ctx, -1, stepL, outfit, isDress);
  drawOrganicLegAndShoe(ctx, 1, stepR, outfit, isDress);

  // 2) Softly sculpted organic chibi torso (bell-curved / rounded cozy silhouette — ZERO boxy trapezoid!)
  ctx.save();
  const drawSoftTorsoPath = (wWaist = 18.5, wBottom = 24.5, bottomY = 90) => {
    ctx.beginPath();
    ctx.moveTo(-13.5, 39.5);
    ctx.quadraticCurveTo(0, 35.8, 13.5, 39.5);
    ctx.bezierCurveTo(18.5, 43, wWaist, 58, wBottom, bottomY);
    ctx.quadraticCurveTo(0, bottomY + 6.5, -wBottom, bottomY);
    ctx.bezierCurveTo(-wWaist, 58, -18.5, 43, -13.5, 39.5);
    ctx.closePath();
  };

  if (outfit.style === 'starter') {
    // Cozy soft cream cotton lounge shorts (lovable & natural, never boxy!)
    const sg = ctx.createLinearGradient(-20, 74, 20, 95);
    sg.addColorStop(0, '#FFFDF8');
    sg.addColorStop(1, '#EFE6D5');
    ctx.fillStyle = sg;
    ctx.strokeStyle = 'rgba(165, 145, 118, 0.36)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-19, 76);
    ctx.lineTo(19, 76);
    ctx.quadraticCurveTo(21.5, 88, 18.5, 93.5);
    ctx.quadraticCurveTo(9.5, 96, 0, 91.5);
    ctx.quadraticCurveTo(-9.5, 96, -18.5, 93.5);
    ctx.quadraticCurveTo(-21.5, 88, -19, 76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft fitted ribbed cotton tank
    const tg = ctx.createLinearGradient(-18, 39, 18, 80);
    tg.addColorStop(0, '#FFFFFF');
    tg.addColorStop(1, '#F2ECE0');
    ctx.fillStyle = tg;
    drawSoftTorsoPath(17.5, 20.5, 80);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.arc(0, 39.2, isRear ? 7.8 : 9.2, 0, Math.PI, false);
    ctx.fill();
  } else if (outfit.style === 'red_dress') {
    // Signature Sculpted 3D Clay Red Bolero + Cream Pleated Ruffled Apron Dress (directly matches icon-512.png!)
    const dg = ctx.createLinearGradient(-34, 40, 34, 100);
    dg.addColorStop(0, '#F55A4C');
    dg.addColorStop(0.55, '#DC3428');
    dg.addColorStop(1, '#A81E15');
    ctx.fillStyle = dg;
    ctx.strokeStyle = 'rgba(130, 26, 20, 0.28)';
    ctx.lineWidth = 1.0;
    // Graceful pinched-waist bell silhouette!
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
      // Sculpted cream pleated apron bib & bell skirt!
      const ag = ctx.createLinearGradient(-30, 42, 30, 92);
      ag.addColorStop(0, '#FFFDF5');
      ag.addColorStop(0.65, '#FAF0D4');
      ag.addColorStop(1, '#EADAB0');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(-10, 40);
      ctx.lineTo(10, 40);
      ctx.bezierCurveTo(14, 52, 17, 58, 19, 61);
      ctx.bezierCurveTo(26, 72, 30.5, 81, 32, 86.5);
      // Soft plush scalloped ruffle hem
      ctx.quadraticCurveTo(26.5, 92.5, 20.5, 88.5);
      ctx.quadraticCurveTo(13.5, 94.5, 6.8, 89.5);
      ctx.quadraticCurveTo(0, 95, -6.8, 89.5);
      ctx.quadraticCurveTo(-13.5, 94.5, -20.5, 88.5);
      ctx.quadraticCurveTo(-26.5, 92.5, -32, 86.5);
      ctx.bezierCurveTo(-30.5, 81, -26, 72, -19, 61);
      ctx.bezierCurveTo(-17, 58, -14, 52, -10, 40);
      ctx.closePath();
      ctx.fill();

      // 3D sunlit cream skirt pleats (alternating warm highlight ridges + soft honey-beige valleys!)
      for (const px of [-15, -5.5, 5.5, 15]) {
        ctx.strokeStyle = 'rgba(196, 166, 114, 0.36)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(px * 0.62, 62);
        ctx.quadraticCurveTo(px * 0.92, 76, px * 1.18, 88);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px * 0.62 - 2.0, 62);
        ctx.quadraticCurveTo(px * 0.92 - 2.0, 76, px * 1.18 - 2.0, 88);
        ctx.stroke();
      }

      // Soft warm shadow cast by crimson bolero onto cream apron
      const boleroSh = ctx.createLinearGradient(0, 52, 0, 64);
      boleroSh.addColorStop(0, 'rgba(130, 52, 34, 0.22)');
      boleroSh.addColorStop(1, 'rgba(130, 52, 34, 0)');
      ctx.fillStyle = boleroSh;
      ctx.beginPath();
      ctx.ellipse(0, 58.5, 21, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Coral-pink hem trim ribbon
      ctx.strokeStyle = '#F2746B';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-30, 82.5);
      ctx.quadraticCurveTo(0, 90, 30, 82.5);
      ctx.stroke();

      // Soft gathered waist sash
      ctx.fillStyle = '#F4E8C6';
      ctx.beginPath();
      ctx.moveTo(-17.5, 58.5);
      ctx.quadraticCurveTo(0, 61.5, 17.5, 58.5);
      ctx.lineTo(19, 63);
      ctx.quadraticCurveTo(0, 66, -19, 63);
      ctx.closePath();
      ctx.fill();

      // Contoured apron pockets with coral trim
      for (const sx of [-1, 1]) {
        ctx.save();
        ctx.translate(sx * 13.5, 70);
        ctx.rotate(sx * -0.1);
        ctx.fillStyle = '#FFFDF5';
        ctx.strokeStyle = 'rgba(196, 174, 126, 0.42)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(-6.2, -2.5, 12.4, 9.6, [1.5, 1.5, 6, 6]);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#F2746B';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, -2); ctx.stroke();
        ctx.restore();
      }

      // Sculpted rounded red bolero jacket panels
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

      // Plush 3D red chest bow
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
      // Back cream sash bow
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
    const bottomY = isRobe ? 96 : isHoodie ? 89 : 88;
    const wWaist = isRobe ? 21 : isHoodie ? 22.5 : 19;
    const wBottom = isRobe ? 35 : isHoodie ? 24.5 : 23.5;

    ctx.fillStyle = outfit.primary;
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 1.05;
    drawSoftTorsoPath(wWaist, wBottom, bottomY);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    drawSoftTorsoPath(wWaist, wBottom, bottomY);
    ctx.clip();

    if (outfit.style === 'custom_tee') {
      const customImg = getCachedImage(customTeeData);
      if (customImg) {
        ctx.drawImage(customImg, -23, 44, 46, 40);
      } else if (!isRear) {
        ctx.fillStyle = '#F2E7D2';
        ctx.fillRect(-13, 52, 26, 20);
        ctx.fillStyle = '#9E7F5E';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MY', 0, 66);
      }
    } else if (outfit.style === 'tank_stripe') {
      ctx.fillStyle = outfit.secondary;
      for (let sy = 48; sy < 92; sy += 9) ctx.fillRect(-30, sy, 60, 4.5);
    } else if (outfit.style === 'tank_color') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-30, 45, 60, 4.5);
      if (!isRear) {
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('7', 0, 71);
      }
    } else if (outfit.style === 'tee_rainbow') {
      ['#FF7DA0', '#FFD166', '#6BD26E', '#5FAEE8'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-30, 50 + i * 6.5, 60, 6.5);
      });
    } else if (outfit.style === 'tee_star' && !isRear) {
      ctx.fillStyle = outfit.accent;
      ctx.beginPath(); ctx.arc(0, 63, 9.5, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'tee_cat' && !isRear) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 64, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-9, 57); ctx.lineTo(-10, 48); ctx.lineTo(-2, 55);
      ctx.moveTo(9, 57); ctx.lineTo(10, 48); ctx.lineTo(2, 55);
      ctx.fill();
      ctx.fillStyle = '#4A2F1E';
      ctx.beginPath(); ctx.arc(-3.8, 63, 1.6, 0, Math.PI * 2); ctx.arc(3.8, 63, 1.6, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'sweater_stripe') {
      ctx.fillStyle = outfit.accent;
      for (let sy = 50; sy < 92; sy += 12) ctx.fillRect(-30, sy, 60, 5);
    } else if (outfit.style === 'sweater_argyle') {
      ctx.fillStyle = outfit.accent;
      for (const dx of [-13, 0, 13]) {
        ctx.beginPath();
        ctx.moveTo(dx, 50); ctx.lineTo(dx + 7, 61); ctx.lineTo(dx, 72); ctx.lineTo(dx - 7, 61);
        ctx.closePath(); ctx.fill();
      }
    } else if (outfit.style === 'sweater_bear' && !isRear) {
      ctx.fillStyle = '#8C5E38';
      ctx.beginPath(); ctx.arc(-8, 55, 4.5, 0, Math.PI * 2); ctx.arc(8, 55, 4.5, 0, Math.PI * 2); ctx.arc(0, 63, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE8C8';
      ctx.beginPath(); ctx.ellipse(0, 66.5, 5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (isHoodie) {
      if (!isRear) {
        // Plush kangaroo pocket with soft upper lip shadow
        ctx.fillStyle = 'rgba(0,0,0,0.09)';
        ctx.beginPath(); ctx.roundRect(-14, 67, 28, 12.5, 5); ctx.fill();
        ctx.strokeStyle = outfit.accent;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-4.5, 41); ctx.lineTo(-4.5, 57); ctx.moveTo(4.5, 41); ctx.lineTo(4.5, 57); ctx.stroke();
      } else {
        ctx.fillStyle = mixHex(outfit.primary, -12);
        ctx.beginPath(); ctx.ellipse(0, 48, 17, 10.5, 0, 0, Math.PI * 2); ctx.fill();
        if (outfit.style === 'hoodie_dino') {
          ctx.fillStyle = outfit.accent;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-5, 60 + i * 9); ctx.lineTo(5, 60 + i * 9); ctx.lineTo(0, 53 + i * 9);
            ctx.closePath(); ctx.fill();
          }
        }
      }
      // Cozy ribbed bottom hem
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(-30, bottomY - 5, 60, 10);
    } else if (outfit.style === 'plaid_tee') {
      if (!isRear) {
        ctx.strokeStyle = 'rgba(130, 108, 78, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-13.5, 51, 8.8, 9.8, [1, 1, 4, 4]); ctx.stroke();
      }
      // Softly wrapped green plaid flannel shirt tied around waist with curved flaps & center knot!
      ctx.fillStyle = outfit.accent;
      ctx.beginPath();
      ctx.moveTo(-22, 74); ctx.lineTo(22, 74);
      ctx.lineTo(28, 91); ctx.lineTo(13, 93); ctx.lineTo(0, 84);
      ctx.lineTo(-13, 93); ctx.lineTo(-28, 91); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFE07A';
      ctx.lineWidth = 1.35;
      for (const lx of [-18, -9, 9, 18]) {
        ctx.beginPath(); ctx.moveTo(lx, 74); ctx.lineTo(lx, 93); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-28, 80); ctx.lineTo(28, 80); ctx.stroke();
      ctx.fillStyle = '#FFF7DF';
      ctx.beginPath();
      ctx.moveTo(-14, 70); ctx.lineTo(14, 70); ctx.lineTo(12, 79); ctx.lineTo(0, 82); ctx.lineTo(-12, 79);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9ED85E';
      ctx.beginPath(); ctx.arc(0, 82.5, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'overalls') {
      ctx.fillStyle = outfit.secondary;
      ctx.fillRect(-30, 62, 60, 32);
      ctx.fillRect(-13.5, 41, 6.2, 23);
      ctx.fillRect(7.3, 41, 6.2, 23);
      ctx.fillStyle = '#FFD65C';
      ctx.beginPath(); ctx.arc(-10.4, 64, 2.8, 0, Math.PI * 2); ctx.arc(10.4, 64, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'dino') {
      ctx.fillStyle = outfit.secondary;
      ctx.beginPath(); ctx.ellipse(0, 68, 13.5, 14.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (outfit.style === 'space') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-11, 55, 22, 12);
      ctx.fillStyle = '#55C6F5';
      ctx.beginPath(); ctx.arc(-5, 61, 3, 0, Math.PI * 2); ctx.fill();
    } else if (['robe', 'royal', 'pirate', 'coat'].includes(outfit.style)) {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-36, 70, 72, 6.5);
    } else {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-30, 59, 60, 6.5);
    }

    // Plush 3D clay cylindrical fabric lighting + soft bottom hem shade
    const shadeG = ctx.createLinearGradient(-wBottom, 0, wBottom, 0);
    shadeG.addColorStop(0, 'rgba(255,252,240,0.28)');
    shadeG.addColorStop(0.5, 'rgba(255,255,255,0)');
    shadeG.addColorStop(1, 'rgba(84, 48, 28, 0.16)');
    ctx.fillStyle = shadeG;
    ctx.fillRect(-38, 36, 76, 68);
    ctx.restore();

    if (!isRear && (outfit.style.startsWith('tee_') || outfit.style.startsWith('sweater_') || outfit.style === 'plaid_tee' || outfit.style === 'custom_tee')) {
      ctx.fillStyle = SKIN;
      ctx.beginPath(); ctx.arc(0, 39.2, 8.0, 0, Math.PI, false); ctx.fill();
    }
  }

  // Soft warm chin ambient shadow cast onto collar
  ctx.save();
  ctx.fillStyle = 'rgba(130, 72, 42, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 40.5, 13.5, 4.0, 0, 0, Math.PI * 2);
  ctx.fill();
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

  // 3) Organic curved arms & plush thumb-silhouette hands!
  drawOrganicArmAndHand(ctx, -1, swingL, celebrate, outfit, isRear, isBareArm, isShortSleeve);
  drawOrganicArmAndHand(ctx, 1, swingR, celebrate, outfit, isRear, isBareArm, isShortSleeve);
}
