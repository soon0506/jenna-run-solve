// Animal Crossing: New Horizons Proportions, 34 Outfits & 22 Accessories (v4 — 10-year character designer edition)
// Coordinate frame (head center at 0, 0):
//   Head: y = -36..+34 (h=70, w=76)
//   Neck: y = +31..+41 (slender 11px wide)
//   Torso: y = +38..+94 (rounded shoulders ±15, flaring ±25 shirts / ±35 dresses)
//   Arms: shoulder joints (±15, +42), length 36px, gentle outward slope side * -0.56 (~32°), plush hands r=7.0
//         Celebrate raise: side * -2.25 (Canvas +angle is CW, so left=-1 gets +2.25 = UP-LEFT, right=+1 gets -2.25 = UP-RIGHT!)
//   Legs & Shoes: y = +88..+128 (h=40), slender calves (w=10, ±10.5), glossy rounded shoes (rx=9.5, ry=5.5)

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

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawLayeredFlower(ctx, x, y, petalTip, petalBase, coreColor, r = 8.4) {
  ctx.save();
  ctx.translate(x, y);
  // Subtle cast shadow under flower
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
  // Dimensional dotted stamen core
  ctx.fillStyle = 'rgba(72, 42, 24, 0.58)';
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.18, Math.sin(a) * r * 0.18, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawAccessoryFront(ctx, acc) {
  if (!acc || acc.style === 'none' || acc.style === 'custom_mask') return;
  const id = acc.id || '';
  ctx.save();
  if (acc.style === 'flower_crown') {
    const vg = ctx.createLinearGradient(0, -48, 0, -35);
    vg.addColorStop(0, '#62B85B');
    vg.addColorStop(1, '#3D823A');
    ctx.strokeStyle = vg;
    ctx.lineWidth = 6.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-30, -37);
    ctx.quadraticCurveTo(0, -47, 30, -37);
    ctx.stroke();
    for (const [lx, ly, rot] of [[-28, -39, -0.68], [-11, -46, -0.25], [11, -46, 0.25], [28, -39, 0.68]]) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      const lg = ctx.createLinearGradient(0, -9, 0, 2);
      lg.addColorStop(0, '#96E27A');
      lg.addColorStop(1, '#4C9E4C');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(0, -4, 4.2, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawLayeredFlower(ctx, -18, -42, '#FF8882', '#E04648', '#FFE066', 9.2);
    drawLayeredFlower(ctx, 0, -46.5, '#FFFFFF', '#ECE4D2', '#FFAD42', 8.8);
    drawLayeredFlower(ctx, 18, -42, '#FFD27A', '#E8802E', '#754422', 9.2);
  } else if (acc.style === 'halo') {
    ctx.save();
    ctx.shadowColor = '#FFE67A';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#FFD447';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(0, -56, 20, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FFF9CC';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -56.5, 19, 4.5, 0, Math.PI * 1.1, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  } else if (acc.style === 'headband_ribbon') {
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
    ctx.fillStyle = '#FFD6DF';
    ctx.beginPath();
    ctx.arc(0, -44, 4.6, 0, Math.PI * 2);
    ctx.fill();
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
      ctx.beginPath();
      ctx.moveTo(-5.5, 4);
      ctx.lineTo(5.5, 4);
      ctx.stroke();
    } else {
      const isShades = acc.style === 'shades';
      ctx.strokeStyle = isShades ? '#2A2233' : '#7A4F2B';
      ctx.lineWidth = 2.2;
      ctx.fillStyle = isShades ? 'rgba(42, 34, 70, 0.86)' : 'rgba(220, 245, 255, 0.2)';
      ctx.beginPath();
      ctx.ellipse(-17.5, 6.5, 11.2, 9.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(17.5, 6.5, 11.2, 9.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, 6.5);
      ctx.lineTo(6, 6.5);
      ctx.stroke();
      if (isShades) {
        ctx.fillStyle = '#FFE46B';
        ctx.beginPath();
        ctx.arc(-21, 2.5, 2, 0, Math.PI * 2);
        ctx.arc(14, 2.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (acc.style === 'cat_ears') {
    const isBear = id === 'bear_ears';
    for (const sx of [-1, 1]) {
      if (isBear) {
        ctx.fillStyle = '#9E683E';
        ctx.beginPath();
        ctx.arc(sx * 24, -40, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#E6B892';
        ctx.beginPath();
        ctx.arc(sx * 24, -40, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#50423E';
        ctx.beginPath();
        ctx.moveTo(sx * 15, -36);
        ctx.lineTo(sx * 31, -55);
        ctx.lineTo(sx * 36, -27);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFA4B5';
        ctx.beginPath();
        ctx.moveTo(sx * 20, -35);
        ctx.lineTo(sx * 29, -47);
        ctx.lineTo(sx * 31, -31);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (acc.style === 'bunny_ears') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = 'rgba(184, 155, 130, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(sx * 17, -53, 8.2, 18.5, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFB8C6';
      ctx.beginPath();
      ctx.ellipse(sx * 17, -53, 4.0, 11.2, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc.style === 'detective_hat') {
    if (id === 'frog_hat') {
      ctx.fillStyle = '#68C25D';
      ctx.beginPath();
      ctx.ellipse(0, -33, 36, 13, 0, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      for (const sx of [-1, 1]) {
        ctx.fillStyle = '#68C25D';
        ctx.beginPath();
        ctx.arc(sx * 15, -45, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sx * 15, -46, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2B2B2B';
        ctx.beginPath();
        ctx.arc(sx * 15, -46, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#A87D4E';
      ctx.beginPath();
      ctx.ellipse(0, -33, 36, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -34, 24, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#523820';
      ctx.fillRect(-23, -38, 46, 5);
    }
  } else if (acc.style === 'crown') {
    if (id === 'party_hat') {
      ctx.fillStyle = '#FF7EA5';
      ctx.beginPath();
      ctx.moveTo(-16, -37);
      ctx.lineTo(0, -67);
      ctx.lineTo(16, -37);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      ctx.arc(0, -68, 5, 0, Math.PI * 2);
      ctx.arc(-5, -48, 2.6, 0, Math.PI * 2);
      ctx.arc(5, -44, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const cg = ctx.createLinearGradient(-19, -56, 19, -35);
      cg.addColorStop(0, '#FFE780');
      cg.addColorStop(1, '#E5A314');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-20, -36);
      ctx.lineTo(-24, -54);
      ctx.lineTo(-9, -43);
      ctx.lineTo(0, -58);
      ctx.lineTo(9, -43);
      ctx.lineTo(24, -54);
      ctx.lineTo(20, -36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#EE4B5A';
      ctx.beginPath();
      ctx.arc(0, -42, 3, 0, Math.PI * 2);
      ctx.fill();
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
    const isButterfly = id === 'butterfly_wings';
    for (const sx of [-1, 1]) {
      if (isButterfly) {
        const wg = ctx.createLinearGradient(0, 42, sx * 38, 76);
        wg.addColorStop(0, '#FF9AC8');
        wg.addColorStop(0.55, '#8CE8FF');
        wg.addColorStop(1, '#FFE88A');
        ctx.fillStyle = wg;
        ctx.strokeStyle = 'rgba(130, 88, 160, 0.45)';
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = 'rgba(170, 186, 210, 0.5)';
      }
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(sx * 31, 56, 18, 11, sx * -0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(sx * 25, 67, 13, 8, sx * -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (acc.style === 'backpack' && isRear) {
    ctx.fillStyle = acc.color || '#2965DB';
    drawRoundedRect(ctx, -17, 45, 34, 34, 11);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    drawRoundedRect(ctx, -11, 59, 22, 13, 5);
    ctx.fill();
  } else if (acc.style === 'cape') {
    const cg = ctx.createLinearGradient(0, 40, 0, 96);
    cg.addColorStop(0, '#F05A62');
    cg.addColorStop(1, '#BA2D36');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-18, 40);
    ctx.lineTo(18, 40);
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
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(0, -18, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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

  const isBareArm = ['starter', 'tank_color', 'tank_stripe'].includes(outfit.style);
  const isShortSleeve = ['tee_rainbow', 'tee_star', 'tee_cat', 'plaid_tee', 'custom_tee', 'sporty', 'red_dress'].includes(outfit.style);
  const isDress = ['red_dress', 'robe'].includes(outfit.style);

  // 1) Slender, balanced ACNH legs (y=+88..+128, h=40) with socks & glossy rounded shoes (rx=9.5, ry=5.5)
  for (const [side, step] of [[-1, stepL], [1, stepR]]) {
    ctx.save();
    ctx.translate(side * 10.5, 88 + step * 4.5);
    ctx.rotate(step * 0.08);

    // Calf skin
    const legGrad = ctx.createLinearGradient(-5, 0, 5, 0);
    legGrad.addColorStop(0, SKIN_LIGHT);
    legGrad.addColorStop(0.55, SKIN);
    legGrad.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = legGrad;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 1.0;
    drawRoundedRect(ctx, -5.0, -2, 10.0, 34, 5.0);
    ctx.fill();
    ctx.stroke();

    if (outfit.style === 'starter') {
      ctx.fillStyle = SKIN;
      ctx.beginPath();
      ctx.ellipse(side * 0.6, 33.5, 7.6, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      if (isDress) {
        // Cream lacy ankle socks (Ref 1 girl!)
        ctx.fillStyle = '#FFF9E8';
        ctx.strokeStyle = 'rgba(182, 158, 122, 0.36)';
        ctx.lineWidth = 1.0;
        drawRoundedRect(ctx, -5.3, 18, 10.6, 14, 2.5);
        ctx.fill();
        ctx.stroke();
        // Delicate scalloped lace cuff
        ctx.fillStyle = '#F2E7CA';
        for (const lx of [-3.4, 0, 3.4]) {
          ctx.beginPath();
          ctx.arc(lx, 18, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Tailored trousers extending cleanly under torso down to ankle cuff!
        ctx.fillStyle = outfit.secondary || '#5D4037';
        drawRoundedRect(ctx, -6.2, -5, 12.4, 30, 4.5);
        ctx.fill();
        // Cute rolled ankle cuff highlight
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        drawRoundedRect(ctx, -6.2, 21, 12.4, 4.5, 2);
        ctx.fill();
      }

      // Glossy sculpted shoe (rx=9.5, ry=5.5) with cute sole & highlight!
      const shoeCol = outfit.shoe || '#D12F23';
      // Pale rubber sole rim
      ctx.fillStyle = '#F2E8D8';
      ctx.beginPath();
      ctx.ellipse(side * 1.1, 35.8, 9.8, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Shoe upper
      const sg = ctx.createRadialGradient(-2, 31.5, 1, side * 0.8, 34, 10.5);
      sg.addColorStop(0, '#FFFFFF');
      sg.addColorStop(0.24, shoeCol);
      sg.addColorStop(1, shoeCol);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(side * 0.9, 34.0, 9.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Mary Jane ankle strap for red_dress!
      if (outfit.style === 'red_dress') {
        ctx.strokeStyle = '#9E1F16';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-4.8, 29.8);
        ctx.quadraticCurveTo(0.8, 31.6, 5.8, 29.8);
        ctx.stroke();
      }
      // Glossy toe sheen
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.beginPath();
      ctx.ellipse(side * -1.4, 31.8, 3.6, 1.7, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2) Graceful softly shaded torso (y=+38..+94, h=56)
  ctx.save();
  const drawTorsoPath = (widthBottom = 25, bottomY = 92) => {
    ctx.beginPath();
    ctx.moveTo(-15, 40.5);
    ctx.quadraticCurveTo(0, 36.2, 15, 40.5);
    ctx.bezierCurveTo(22, 46, widthBottom + 2, bottomY - 18, widthBottom, bottomY);
    ctx.quadraticCurveTo(0, bottomY + 5.5, -widthBottom, bottomY);
    ctx.bezierCurveTo(-widthBottom - 2, bottomY - 18, -22, 46, -15, 40.5);
    ctx.closePath();
  };

  if (outfit.style === 'starter') {
    // Soft cotton briefs
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(170, 155, 135, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-21, 79);
    ctx.lineTo(21, 79);
    ctx.quadraticCurveTo(22.5, 92, 18.5, 96);
    ctx.quadraticCurveTo(9, 98.5, 0, 94.5);
    ctx.quadraticCurveTo(-9, 98.5, -18.5, 96);
    ctx.quadraticCurveTo(-22.5, 92, -21, 79);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft ribbed white tank top
    const tg = ctx.createLinearGradient(-22, 39, 22, 83);
    tg.addColorStop(0, '#FFFFFF');
    tg.addColorStop(1, '#F1ECE2');
    ctx.fillStyle = tg;
    drawTorsoPath(21.5, 82);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.arc(0, 39.5, isRear ? 8.2 : 9.6, 0, Math.PI, false);
    ctx.fill();
    ctx.strokeStyle = 'rgba(185, 175, 158, 0.32)';
    ctx.lineWidth = 1.0;
    for (const lx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(lx, 54);
      ctx.lineTo(lx, 79);
      ctx.stroke();
    }
  } else if (outfit.style === 'red_dress') {
    // Signature ACNH Red Bolero + Cream Pleated Ruffled Apron Dress (faithfully crafted from Ref 1!)
    const dg = ctx.createLinearGradient(-34, 40, 34, 102);
    dg.addColorStop(0, '#F05144');
    dg.addColorStop(0.55, '#DC3428');
    dg.addColorStop(1, '#B32117');
    ctx.fillStyle = dg;
    ctx.strokeStyle = 'rgba(130, 26, 20, 0.28)';
    ctx.lineWidth = 1.1;
    // Soft bell flare to ±35!
    ctx.beginPath();
    ctx.moveTo(-15, 40);
    ctx.quadraticCurveTo(0, 36.5, 15, 40);
    ctx.bezierCurveTo(22, 48, 30, 70, 35, 96);
    ctx.quadraticCurveTo(0, 103.5, -35, 96);
    ctx.bezierCurveTo(-30, 70, -22, 48, -15, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isRear) {
      // Soft cream apron bib + flared skirt panel
      const ag = ctx.createLinearGradient(-28, 42, 28, 92);
      ag.addColorStop(0, '#FFFDF3');
      ag.addColorStop(0.68, '#FAF1D6');
      ag.addColorStop(1, '#EFE1BA');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(-11, 41);
      ctx.lineTo(11, 41);
      ctx.bezierCurveTo(18, 56, 29, 75, 31.5, 86.5);
      // Cute scalloped cream ruffle bottom edge!
      ctx.quadraticCurveTo(26, 92.5, 20, 88.5);
      ctx.quadraticCurveTo(13, 94.5, 6.5, 89.5);
      ctx.quadraticCurveTo(0, 95, -6.5, 89.5);
      ctx.quadraticCurveTo(-13, 94.5, -20, 88.5);
      ctx.quadraticCurveTo(-26, 92.5, -31.5, 86.5);
      ctx.bezierCurveTo(-29, 75, -18, 56, -11, 41);
      ctx.closePath();
      ctx.fill();

      // Sculpted soft cream skirt pleat highlights & honey-beige valleys
      for (const px of [-15, -5.5, 5.5, 15]) {
        ctx.strokeStyle = 'rgba(202, 174, 122, 0.36)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(px * 0.65, 62);
        ctx.quadraticCurveTo(px * 0.9, 76, px * 1.15, 88);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px * 0.65 - 2.0, 62);
        ctx.quadraticCurveTo(px * 0.9 - 2.0, 76, px * 1.15 - 2.0, 88);
        ctx.stroke();
      }

      // Soft warm cast shadow right beneath the crimson bolero onto the cream apron!
      const boleroSh = ctx.createLinearGradient(0, 52, 0, 64);
      boleroSh.addColorStop(0, 'rgba(130, 52, 34, 0.22)');
      boleroSh.addColorStop(1, 'rgba(130, 52, 34, 0)');
      ctx.fillStyle = boleroSh;
      ctx.beginPath();
      ctx.ellipse(0, 58, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Coral-pink hem ribbon trim right above the scallop ruffle
      ctx.strokeStyle = '#F2746B';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-29.5, 82.5);
      ctx.quadraticCurveTo(0, 90, 29.5, 82.5);
      ctx.stroke();

      // Curved waist sash band
      ctx.fillStyle = '#F4E9C9';
      ctx.beginPath();
      ctx.moveTo(-18, 58.5);
      ctx.quadraticCurveTo(0, 61.5, 18, 58.5);
      ctx.lineTo(19.5, 63);
      ctx.quadraticCurveTo(0, 66, -19.5, 63);
      ctx.closePath();
      ctx.fill();

      // Cute contoured apron pockets with coral trim
      for (const sx of [-1, 1]) {
        ctx.save();
        ctx.translate(sx * 13.5, 70);
        ctx.rotate(sx * -0.1);
        ctx.fillStyle = '#FFFDF5';
        ctx.strokeStyle = 'rgba(196, 174, 126, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-6.5, -2.5, 13, 10, [1.5, 1.5, 6, 6]);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#F2746B';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-6.2, -2);
        ctx.lineTo(6.2, -2);
        ctx.stroke();
        ctx.restore();
      }

      // Sculpted rounded red bolero jacket panels framing chest
      const bg = ctx.createLinearGradient(0, 38, 0, 62);
      bg.addColorStop(0, '#EE4B3E');
      bg.addColorStop(1, '#CC2D22');
      ctx.fillStyle = bg;
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sx * 15.5, 40);
        ctx.quadraticCurveTo(sx * 5, 40.5, sx * 2.5, 48);
        ctx.bezierCurveTo(sx * 6, 54, sx * 13, 60.5, sx * 21.5, 58.5);
        ctx.bezierCurveTo(sx * 23, 52, sx * 20, 44, sx * 15.5, 40);
        ctx.closePath();
        ctx.fill();
      }

      // Plush 3D red chest bow with warm highlight & hanging ribbon tails!
      ctx.fillStyle = '#BA2419';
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
      ctx.beginPath();
      ctx.arc(0, 45.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Back cream sash bow!
      ctx.fillStyle = '#FAF1D6';
      ctx.beginPath();
      ctx.moveTo(-22, 61);
      ctx.quadraticCurveTo(0, 65, 22, 61);
      ctx.lineTo(24, 67);
      ctx.quadraticCurveTo(0, 71, -24, 67);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-7, 64, 7, 4.2, 0.2, 0, Math.PI * 2);
      ctx.ellipse(7, 64, 7, 4.2, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const bottomY = outfit.style === 'robe' ? 97 : 91;
    const widthBottom = outfit.style === 'robe' ? 35 : 25;
    ctx.fillStyle = outfit.primary;
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 1.2;
    drawTorsoPath(widthBottom, bottomY);
    ctx.fill();
    ctx.stroke();

    // Clip patterns & soft 3D cylinder fabric shading
    ctx.save();
    drawTorsoPath(widthBottom, bottomY);
    ctx.clip();

    if (outfit.style === 'custom_tee') {
      const customImg = getCachedImage(customTeeData);
      if (customImg) {
        ctx.drawImage(customImg, -24, 44, 48, 42);
      } else if (!isRear) {
        ctx.fillStyle = '#F2E7D2';
        ctx.fillRect(-14, 52, 28, 22);
        ctx.fillStyle = '#9E7F5E';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MY', 0, 67);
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
        ctx.fillText('7', 0, 72);
      }
    } else if (outfit.style === 'tee_rainbow') {
      ['#FF7DA0', '#FFD166', '#6BD26E', '#5FAEE8'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-30, 50 + i * 6.5, 60, 6.5);
      });
    } else if (outfit.style === 'tee_star' && !isRear) {
      ctx.fillStyle = outfit.accent;
      ctx.beginPath();
      ctx.arc(0, 64, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'tee_cat' && !isRear) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 65, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-9, 58); ctx.lineTo(-10, 49); ctx.lineTo(-2, 56);
      ctx.moveTo(9, 58); ctx.lineTo(10, 49); ctx.lineTo(2, 56);
      ctx.fill();
      ctx.fillStyle = '#4A2F1E';
      ctx.beginPath();
      ctx.arc(-4, 64, 1.7, 0, Math.PI * 2);
      ctx.arc(4, 64, 1.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'sweater_stripe') {
      ctx.fillStyle = outfit.accent;
      for (let sy = 50; sy < 92; sy += 12) ctx.fillRect(-30, sy, 60, 5);
    } else if (outfit.style === 'sweater_argyle') {
      ctx.fillStyle = outfit.accent;
      for (const dx of [-13, 0, 13]) {
        ctx.beginPath();
        ctx.moveTo(dx, 50); ctx.lineTo(dx + 7, 61); ctx.lineTo(dx, 72); ctx.lineTo(dx - 7, 61);
        ctx.closePath();
        ctx.fill();
      }
    } else if (outfit.style === 'sweater_bear' && !isRear) {
      ctx.fillStyle = '#8C5E38';
      ctx.beginPath();
      ctx.arc(-8, 55, 4.5, 0, Math.PI * 2);
      ctx.arc(8, 55, 4.5, 0, Math.PI * 2);
      ctx.arc(0, 63, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE8C8';
      ctx.beginPath();
      ctx.ellipse(0, 66.5, 5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'hoodie' || outfit.style === 'hoodie_dino') {
      if (!isRear) {
        ctx.fillStyle = 'rgba(0,0,0,0.09)';
        drawRoundedRect(ctx, -14, 68, 28, 12, 5);
        ctx.fill();
        ctx.strokeStyle = outfit.accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-4.5, 41); ctx.lineTo(-4.5, 58);
        ctx.moveTo(4.5, 41); ctx.lineTo(4.5, 58);
        ctx.stroke();
      } else {
        ctx.fillStyle = outfit.primary;
        ctx.strokeStyle = SOFT_INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 48, 18, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (outfit.style === 'hoodie_dino') {
          ctx.fillStyle = outfit.accent;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-5, 60 + i * 9); ctx.lineTo(5, 60 + i * 9); ctx.lineTo(0, 53 + i * 9);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    } else if (outfit.style === 'plaid_tee') {
      // Cute chest pocket (Ref 1 boy!)
      if (!isRear) {
        ctx.strokeStyle = 'rgba(130, 108, 78, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-14, 52, 9, 10, [1, 1, 4, 4]);
        ctx.stroke();
      }
      // Tied green plaid flannel shirt around waist with angled side flaps & center knot (NO skirt look!)
      ctx.fillStyle = outfit.accent;
      ctx.beginPath();
      ctx.moveTo(-22, 76);
      ctx.lineTo(22, 76);
      ctx.lineTo(28, 92);
      ctx.lineTo(13, 94);
      ctx.lineTo(0, 86);
      ctx.lineTo(-13, 94);
      ctx.lineTo(-28, 92);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFE07A';
      ctx.lineWidth = 1.4;
      for (const lx of [-18, -9, 9, 18]) {
        ctx.beginPath();
        ctx.moveTo(lx, 76); ctx.lineTo(lx, 94);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-28, 82); ctx.lineTo(28, 82);
      ctx.stroke();
      // Center cream tee hem peek + cute green button knot!
      ctx.fillStyle = '#FFF7DF';
      ctx.beginPath();
      ctx.moveTo(-14, 72); ctx.lineTo(14, 72); ctx.lineTo(12, 81); ctx.lineTo(0, 84); ctx.lineTo(-12, 81);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#9ED85E';
      ctx.beginPath();
      ctx.arc(0, 84.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'overalls') {
      ctx.fillStyle = outfit.secondary;
      ctx.fillRect(-30, 64, 60, 32);
      ctx.fillRect(-14, 41, 6.5, 24);
      ctx.fillRect(7.5, 41, 6.5, 24);
      ctx.fillStyle = '#FFD65C';
      ctx.beginPath();
      ctx.arc(-10.8, 66, 2.8, 0, Math.PI * 2);
      ctx.arc(10.8, 66, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'dino') {
      ctx.fillStyle = outfit.secondary;
      ctx.beginPath();
      ctx.ellipse(0, 70, 14, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'space') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-11, 56, 22, 12);
      ctx.fillStyle = '#55C6F5';
      ctx.beginPath();
      ctx.arc(-5, 62, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (['robe', 'royal', 'pirate', 'coat'].includes(outfit.style)) {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-36, 71, 72, 6.5);
    } else {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-30, 60, 60, 6.5);
    }

    // Soft rounded clay fabric lighting + subtle warm bottom hem bounce
    const shadeG = ctx.createLinearGradient(-widthBottom, 0, widthBottom, 0);
    shadeG.addColorStop(0, 'rgba(255,252,240,0.28)');
    shadeG.addColorStop(0.5, 'rgba(255,255,255,0)');
    shadeG.addColorStop(1, 'rgba(84, 48, 28, 0.16)');
    ctx.fillStyle = shadeG;
    ctx.fillRect(-38, 36, 76, 68);
    const hemG = ctx.createLinearGradient(0, bottomY - 14, 0, bottomY + 4);
    hemG.addColorStop(0, 'rgba(255,244,216,0)');
    hemG.addColorStop(1, 'rgba(84, 48, 28, 0.12)');
    ctx.fillStyle = hemG;
    ctx.fillRect(-38, bottomY - 14, 76, 20);
    ctx.restore();

    if (!isRear && (outfit.style.startsWith('tee_') || outfit.style.startsWith('sweater_') || outfit.style === 'plaid_tee' || outfit.style === 'custom_tee')) {
      ctx.fillStyle = SKIN;
      ctx.beginPath();
      ctx.arc(0, 39.5, 8.2, 0, Math.PI, false);
      ctx.fill();
    }
  }

  // Soft warm chin shadow cast onto top of collar
  ctx.save();
  ctx.fillStyle = 'rgba(130, 72, 42, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 41, 13.5, 4.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (showBackpackStraps) {
    ctx.strokeStyle = 'rgba(35, 40, 51, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-12.5, 41); ctx.lineTo(-16.5, 68);
    ctx.moveTo(12.5, 41); ctx.lineTo(16.5, 68);
    ctx.stroke();
  }
  ctx.restore();

  // 3) Seamless rounded arms hanging naturally downward at ~32°!
  // Canvas +angle is clockwise:
  //   Left arm (side=-1): +0.56 => outward-left & down! Celebrate +2.25 => UP-LEFT!
  //   Right arm (side=+1): -0.56 => outward-right & down! Celebrate -2.25 => UP-RIGHT!
  for (const [side, swing] of [[-1, swingL], [1, swingR]]) {
    ctx.save();
    ctx.translate(side * 15, 42);
    const baseAngle = celebrate ? side * -2.25 : side * -0.56 + swing;
    ctx.rotate(baseAngle);

    if (isShortSleeve) {
      // Soft puffy short sleeve with 3D sunlit top & gathered cuff shadow!
      const sleeveCol = outfit.style === 'red_dress' ? outfit.secondary : outfit.primary;
      const slG = ctx.createRadialGradient(-2, 1, 1, 0, 5, 10);
      slG.addColorStop(0, outfit.style === 'red_dress' ? '#FF7568' : '#FFFFFF');
      slG.addColorStop(0.38, sleeveCol);
      slG.addColorStop(1, outfit.style === 'red_dress' ? '#B82319' : sleeveCol);
      ctx.fillStyle = slG;
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 4.5, outfit.style === 'red_dress' ? 8.4 : 7.2, 8.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Subtle gathered cuff rim
      ctx.strokeStyle = 'rgba(110, 40, 28, 0.22)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-5.8, 10.2);
      ctx.quadraticCurveTo(0, 12.2, 5.8, 10.2);
      ctx.stroke();

      // Slender warm forearm extending neatly to hip/hem (36px total!)
      const fa = ctx.createLinearGradient(-4.8, 0, 4.8, 0);
      fa.addColorStop(0, SKIN_LIGHT);
      fa.addColorStop(1, SKIN_SHADE);
      ctx.fillStyle = fa;
      ctx.strokeStyle = SKIN_RIM;
      ctx.lineWidth = 0.9;
      drawRoundedRect(ctx, -4.8, 9, 9.6, 22, 4.8);
      ctx.fill();
      ctx.stroke();
    } else {
      const armGrad = ctx.createLinearGradient(-5.2, 0, 5.2, 0);
      if (isBareArm) {
        armGrad.addColorStop(0, SKIN_LIGHT);
        armGrad.addColorStop(1, SKIN_SHADE);
      } else {
        armGrad.addColorStop(0, outfit.primary);
        armGrad.addColorStop(1, outfit.primary);
      }
      ctx.fillStyle = armGrad;
      ctx.strokeStyle = isBareArm ? SKIN_RIM : SOFT_INK;
      ctx.lineWidth = 1.0;
      drawRoundedRect(ctx, -5.2, -2, 10.4, 33, 5.2);
      ctx.fill();
      ctx.stroke();
      // Cute subtle knit cuff on long sleeves
      if (!isBareArm && !isRear) {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        drawRoundedRect(ctx, -5.2, 24, 10.4, 4.5, 2);
        ctx.fill();
      }
    }

    // Plush spherical ACNH villager hand (r=7.0) with warm rosy clay glow!
    const hg = ctx.createRadialGradient(-2.0, 29.8, 1.0, 0, 32.8, 8.6);
    hg.addColorStop(0, '#FFF8EE');
    hg.addColorStop(0.52, SKIN);
    hg.addColorStop(1, '#F09D78');
    ctx.fillStyle = hg;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0, 32.8, 7.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
