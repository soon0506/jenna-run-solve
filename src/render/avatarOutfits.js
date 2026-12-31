// Graceful Soft-3D ACNH Body Proportions, 25 Outfits & 16 Accessories
// Matches uploaded ACNH refs: visible outward-angled arms, plush spherical hands,
// soft fabric shading (NO harsh black cartoon outlines!), slender legs & glossy shoes.

const SKIN_LIGHT = '#FFE8D2';
const SKIN = '#FFDAB8';
const SKIN_SHADE = '#EBB388';
const SKIN_RIM = 'rgba(186, 120, 82, 0.34)';
const SOFT_INK = 'rgba(92, 58, 38, 0.38)';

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

function drawLayeredFlower(ctx, x, y, petalColor, coreColor, r = 8.5) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 6);
    ctx.fillStyle = petalColor;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.56, r * 0.44, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(72, 42, 24, 0.5)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawAccessoryFront(ctx, acc) {
  if (!acc || acc.style === 'none' || acc.style === 'custom_mask') return;
  ctx.save();
  if (acc.style === 'flower_crown') {
    // Lush layered foliage + poppies matching Ref 1!
    ctx.strokeStyle = '#4B9B4E';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-31, -40);
    ctx.quadraticCurveTo(0, -49, 31, -40);
    ctx.stroke();
    // Little sage leaves
    ctx.fillStyle = '#6CC26D';
    for (const [lx, ly, rot] of [[-28, -42, -0.6], [-10, -47, -0.25], [10, -47, 0.25], [28, -42, 0.6]]) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, -4, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawLayeredFlower(ctx, -18, -45, '#FF6466', '#FFE066', 9.2);
    drawLayeredFlower(ctx, 0, -48, '#FFFDF7', '#FFAD42', 8.8);
    drawLayeredFlower(ctx, 18, -45, '#FFAA4C', '#6A4024', 9.2);
  } else if (acc.style === 'headband_ribbon') {
    ctx.strokeStyle = '#EC617A';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.arc(0, -6, 40.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.fillStyle = '#FF7E95';
    ctx.beginPath();
    ctx.ellipse(-11, -47, 12, 7.5, -0.32, 0, Math.PI * 2);
    ctx.ellipse(11, -47, 12, 7.5, 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFD6DF';
    ctx.beginPath();
    ctx.arc(0, -46, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (acc.style === 'ribbon_pin') {
    ctx.translate(22, -31);
    ctx.rotate(0.28);
    ctx.fillStyle = '#EC525E';
    ctx.beginPath();
    ctx.ellipse(-7, 0, 7.5, 5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(7, 0, 7.5, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFA8B0';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (acc.style === 'glasses' || acc.style === 'shades' || acc.style === 'heart_shades') {
    if (acc.style === 'heart_shades') {
      for (const sx of [-1, 1]) {
        ctx.save();
        ctx.translate(sx * 17.5, 5);
        ctx.fillStyle = '#F25E8A';
        ctx.strokeStyle = 'rgba(143, 30, 66, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 8.5);
        ctx.bezierCurveTo(-12.5, 2, -12.5, -9.5, -4.5, -9.5);
        ctx.bezierCurveTo(-1, -9.5, 0, -5.5, 0, -3.5);
        ctx.bezierCurveTo(0, -5.5, 1, -9.5, 4.5, -9.5);
        ctx.bezierCurveTo(12.5, -9.5, 12.5, 2, 0, 8.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(143, 30, 66, 0.55)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-5.5, 2);
      ctx.lineTo(5.5, 2);
      ctx.stroke();
    } else {
      const isShades = acc.style === 'shades';
      ctx.strokeStyle = isShades ? '#2A2233' : '#7A4F2B';
      ctx.lineWidth = 2.4;
      ctx.fillStyle = isShades ? 'rgba(42, 34, 70, 0.86)' : 'rgba(220, 245, 255, 0.2)';
      ctx.beginPath();
      ctx.ellipse(-16.5, 5, 11.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(16.5, 5, 11.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, 5);
      ctx.lineTo(5, 5);
      ctx.stroke();
      if (isShades) {
        ctx.fillStyle = '#FFE46B';
        ctx.beginPath();
        ctx.arc(-20, 1, 2, 0, Math.PI * 2);
        ctx.arc(13, 1, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (acc.style === 'cat_ears') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#50423E';
      ctx.beginPath();
      ctx.moveTo(sx * 16, -37);
      ctx.lineTo(sx * 33, -57);
      ctx.lineTo(sx * 38, -28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFA4B5';
      ctx.beginPath();
      ctx.moveTo(sx * 21, -36);
      ctx.lineTo(sx * 31, -49);
      ctx.lineTo(sx * 33, -32);
      ctx.closePath();
      ctx.fill();
    }
  } else if (acc.style === 'bunny_ears') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = 'rgba(184, 155, 130, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sx * 18, -55, 8.6, 19.5, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFB8C6';
      ctx.beginPath();
      ctx.ellipse(sx * 18, -55, 4.3, 12, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc.style === 'detective_hat') {
    ctx.fillStyle = '#A87D4E';
    ctx.beginPath();
    ctx.ellipse(0, -35, 38, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -36, 25, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#523820';
    ctx.fillRect(-24, -40, 48, 5.5);
  } else if (acc.style === 'crown') {
    const cg = ctx.createLinearGradient(-20, -58, 20, -36);
    cg.addColorStop(0, '#FFE780');
    cg.addColorStop(1, '#E5A314');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-21, -37);
    ctx.lineTo(-25, -56);
    ctx.lineTo(-10, -45);
    ctx.lineTo(0, -60);
    ctx.lineTo(10, -45);
    ctx.lineTo(25, -56);
    ctx.lineTo(21, -37);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#EE4B5A';
    ctx.beginPath();
    ctx.arc(0, -43, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBackProps(ctx, acc, bounce = 0, isRear = false) {
  if (!acc) return;
  ctx.save();
  ctx.translate(0, bounce);
  if (acc.style === 'wings') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = 'rgba(170, 186, 210, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sx * 31, 44, 18, 11.5, sx * -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(sx * 25, 54, 13, 8, sx * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (acc.style === 'backpack' && isRear) {
    ctx.fillStyle = acc.color || '#2965DB';
    drawRoundedRect(ctx, -17, 36, 34, 34, 11);
    ctx.fill();
    ctx.fillStyle = '#5B94F5';
    drawRoundedRect(ctx, -11, 51, 22, 13, 5);
    ctx.fill();
  } else if (acc.style === 'cape') {
    const cg = ctx.createLinearGradient(0, 34, 0, 82);
    cg.addColorStop(0, '#F05A62');
    cg.addColorStop(1, '#BA2D36');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-18, 34);
    ctx.lineTo(18, 34);
    ctx.quadraticCurveTo(30, 62, 27, 80);
    ctx.quadraticCurveTo(0, 86, -27, 80);
    ctx.quadraticCurveTo(-30, 62, -18, 34);
    ctx.closePath();
    ctx.fill();
  } else if (acc.style === 'wand') {
    ctx.save();
    ctx.translate(38, 48);
    ctx.rotate(0.45);
    ctx.strokeStyle = '#E0A842';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(0, -12);
    ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(0, -16, 8, 0, Math.PI * 2);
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

  // 1) Slender, natural ACNH legs with cute socks & glossy sculpted shoes
  for (const [side, step] of [[-1, stepL], [1, stepR]]) {
    ctx.save();
    ctx.translate(side * 10.5, 69 + step * 4.2);
    ctx.rotate(side * -0.05 + step * 0.08);
    const legGrad = ctx.createLinearGradient(-6, 0, 6, 0);
    legGrad.addColorStop(0, SKIN_LIGHT);
    legGrad.addColorStop(0.55, SKIN);
    legGrad.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = legGrad;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 1.1;
    drawRoundedRect(ctx, -6, -3, 12, 22, 6);
    ctx.fill();
    ctx.stroke();

    if (outfit.style === 'starter') {
      ctx.fillStyle = SKIN;
      ctx.beginPath();
      ctx.ellipse(side * 0.5, 19.5, 7.6, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      if (outfit.style === 'red_dress' || outfit.style === 'robe') {
        // Cream lacy ankle socks (Ref 1!)
        ctx.fillStyle = '#FFF9E8';
        drawRoundedRect(ctx, -6.2, 8, 12.4, 9, 2.5);
        ctx.fill();
        ctx.fillStyle = '#F0E4C8';
        ctx.fillRect(-6.2, 8, 12.4, 2);
      } else {
        ctx.fillStyle = outfit.secondary || '#5D4037';
        drawRoundedRect(ctx, -6.8, -4, 13.6, 13.5, 4);
        ctx.fill();
      }
      // Sculpted glossy rounded shoe
      const shoeCol = outfit.shoe || '#D12F23';
      const sg = ctx.createRadialGradient(-2, 16, 1, 0, 18.5, 10);
      sg.addColorStop(0, '#FFFFFF');
      sg.addColorStop(0.22, shoeCol);
      sg.addColorStop(1, shoeCol);
      ctx.fillStyle = shoeCol;
      ctx.beginPath();
      ctx.ellipse(side * 0.8, 18.5, 9, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Shoe strap highlight for red_dress (Mary Janes!)
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.ellipse(side * -1.4, 16, 3.8, 1.8, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2) Graceful soft-shaded A-line / tailored torso
  ctx.save();
  const drawTorsoPath = (widthBottom = 22, bottomY = 66) => {
    ctx.beginPath();
    ctx.moveTo(-13.5, 31);
    ctx.quadraticCurveTo(0, 26.5, 13.5, 31);
    ctx.bezierCurveTo(21, 36, 24.5, 52, widthBottom, bottomY);
    ctx.quadraticCurveTo(0, bottomY + 5, -widthBottom, bottomY);
    ctx.bezierCurveTo(-24.5, 52, -21, 36, -13.5, 31);
    ctx.closePath();
  };

  if (outfit.style === 'starter') {
    // Soft cotton briefs
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(170, 155, 135, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-19, 57);
    ctx.lineTo(19, 57);
    ctx.quadraticCurveTo(20.5, 67, 17.5, 71);
    ctx.quadraticCurveTo(9, 73.5, 0, 70);
    ctx.quadraticCurveTo(-9, 73.5, -17.5, 71);
    ctx.quadraticCurveTo(-20.5, 67, -19, 57);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft ribbed white tank top (런닝)
    const tg = ctx.createLinearGradient(-18, 30, 18, 60);
    tg.addColorStop(0, '#FFFFFF');
    tg.addColorStop(1, '#F1ECE2');
    ctx.fillStyle = tg;
    drawTorsoPath(19.5, 60);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.arc(0, 30, isRear ? 8 : 9.4, 0, Math.PI, false);
    ctx.fill();
    ctx.strokeStyle = 'rgba(185, 175, 158, 0.35)';
    ctx.lineWidth = 1.0;
    for (const lx of [-6.5, 0, 6.5]) {
      ctx.beginPath();
      ctx.moveTo(lx, 42);
      ctx.lineTo(lx, 57);
      ctx.stroke();
    }
  } else if (outfit.style === 'red_dress') {
    // Signature ACNH Red Bolero + Cream Apron Dress (directly inspired by Ref 1!)
    const dg = ctx.createLinearGradient(-28, 32, 28, 76);
    dg.addColorStop(0, '#EE4C3E');
    dg.addColorStop(0.6, '#DC3428');
    dg.addColorStop(1, '#B82319');
    ctx.fillStyle = dg;
    ctx.strokeStyle = 'rgba(143, 30, 22, 0.32)';
    ctx.lineWidth = 1.2;
    drawTorsoPath(32, 74);
    ctx.fill();
    ctx.stroke();

    if (!isRear) {
      // Soft cream apron skirt panel
      const ag = ctx.createLinearGradient(-18, 34, 18, 70);
      ag.addColorStop(0, '#FFFDF2');
      ag.addColorStop(1, '#F2E8C9');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(-10, 34);
      ctx.lineTo(10, 34);
      ctx.bezierCurveTo(16, 48, 24, 62, 25, 68);
      ctx.quadraticCurveTo(0, 75, -25, 68);
      ctx.bezierCurveTo(-24, 62, -16, 48, -10, 34);
      ctx.closePath();
      ctx.fill();

      // Coral-pink hem trim & scalloped ruffle!
      ctx.strokeStyle = '#F2746B';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-24, 66);
      ctx.quadraticCurveTo(0, 73, 24, 66);
      ctx.stroke();

      // Cute pockets with coral trim
      ctx.strokeStyle = '#F2746B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, 52, 9.5, 7, [2, 2, 5, 5]);
      ctx.roundRect(4.5, 52, 9.5, 7, [2, 2, 5, 5]);
      ctx.stroke();

      // Red bolero jacket curves framing chest
      ctx.fillStyle = '#E63D31';
      ctx.beginPath();
      ctx.moveTo(-15, 31);
      ctx.quadraticCurveTo(-5, 31, -3, 39);
      ctx.quadraticCurveTo(-12, 50, -21, 47);
      ctx.closePath();
      ctx.moveTo(15, 31);
      ctx.quadraticCurveTo(5, 31, 3, 39);
      ctx.quadraticCurveTo(12, 50, 21, 47);
      ctx.closePath();
      ctx.fill();

      // Sculpted plush red bow on chest!
      ctx.fillStyle = '#F25042';
      ctx.beginPath();
      ctx.ellipse(-7, 36.5, 6.8, 4.4, 0.25, 0, Math.PI * 2);
      ctx.ellipse(7, 36.5, 6.8, 4.4, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF8C80';
      ctx.beginPath();
      ctx.arc(0, 36.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const bottomY = outfit.style === 'robe' ? 76 : 65;
    const widthBottom = outfit.style === 'robe' ? 28 : 22.5;
    const bg = ctx.createLinearGradient(-22, 30, 22, bottomY);
    bg.addColorStop(0, outfit.primary);
    bg.addColorStop(1, outfit.primary);
    ctx.fillStyle = bg;
    ctx.strokeStyle = SOFT_INK;
    ctx.lineWidth = 1.2;
    drawTorsoPath(widthBottom, bottomY);
    ctx.fill();
    ctx.stroke();

    // Subtle fabric shading overlay (left sunlit, right softly shaded)
    ctx.save();
    drawTorsoPath(widthBottom, bottomY);
    ctx.clip();
    const shadeG = ctx.createLinearGradient(-24, 0, 24, 0);
    shadeG.addColorStop(0, 'rgba(255,255,255,0.22)');
    shadeG.addColorStop(0.55, 'rgba(255,255,255,0)');
    shadeG.addColorStop(1, 'rgba(60, 42, 30, 0.14)');

    if (outfit.style === 'custom_tee') {
      const customImg = getCachedImage(customTeeData);
      if (customImg) {
        ctx.drawImage(customImg, -22, 33, 44, 32);
      } else if (!isRear) {
        ctx.fillStyle = '#F2E7D2';
        ctx.fillRect(-13, 40, 26, 18);
        ctx.fillStyle = '#9E7F5E';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MY', 0, 52);
      }
    } else if (outfit.style === 'tank_stripe') {
      ctx.fillStyle = outfit.secondary;
      for (let sy = 38; sy < 66; sy += 8) ctx.fillRect(-26, sy, 52, 4);
    } else if (outfit.style === 'tank_color') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-26, 36, 52, 4);
      if (!isRear) {
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('7', 0, 56);
      }
    } else if (outfit.style === 'tee_rainbow') {
      ['#FF7DA0', '#FFD166', '#6BD26E', '#5FAEE8'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-26, 40 + i * 5.2, 52, 5.2);
      });
    } else if (outfit.style === 'tee_star' && !isRear) {
      ctx.fillStyle = outfit.accent;
      ctx.beginPath();
      ctx.arc(0, 49, 8.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'tee_cat' && !isRear) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 50, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8, 44); ctx.lineTo(-9, 36); ctx.lineTo(-2, 42);
      ctx.moveTo(8, 44); ctx.lineTo(9, 36); ctx.lineTo(2, 42);
      ctx.fill();
      ctx.fillStyle = '#4A2F1E';
      ctx.beginPath();
      ctx.arc(-3.5, 49, 1.5, 0, Math.PI * 2);
      ctx.arc(3.5, 49, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'sweater_stripe') {
      ctx.fillStyle = outfit.accent;
      for (let sy = 40; sy < 66; sy += 10) ctx.fillRect(-26, sy, 52, 4.5);
    } else if (outfit.style === 'sweater_argyle') {
      ctx.fillStyle = outfit.accent;
      for (const dx of [-11, 0, 11]) {
        ctx.beginPath();
        ctx.moveTo(dx, 39); ctx.lineTo(dx + 6, 48); ctx.lineTo(dx, 57); ctx.lineTo(dx - 6, 48);
        ctx.closePath();
        ctx.fill();
      }
    } else if (outfit.style === 'sweater_bear' && !isRear) {
      ctx.fillStyle = '#8C5E38';
      ctx.beginPath();
      ctx.arc(-7, 42, 4, 0, Math.PI * 2);
      ctx.arc(7, 42, 4, 0, Math.PI * 2);
      ctx.arc(0, 49, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE8C8';
      ctx.beginPath();
      ctx.ellipse(0, 52, 4.5, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'hoodie' || outfit.style === 'hoodie_dino') {
      if (!isRear) {
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        drawRoundedRect(ctx, -12, 52, 24, 10, 4);
        ctx.fill();
        ctx.strokeStyle = outfit.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, 33); ctx.lineTo(-4, 46);
        ctx.moveTo(4, 33); ctx.lineTo(4, 46);
        ctx.stroke();
      } else {
        ctx.fillStyle = outfit.primary;
        ctx.strokeStyle = SOFT_INK;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 38, 17, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (outfit.style === 'hoodie_dino') {
          ctx.fillStyle = outfit.accent;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-4, 46 + i * 7); ctx.lineTo(4, 46 + i * 7); ctx.lineTo(0, 41 + i * 7);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    } else if (outfit.style === 'plaid_tee') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-26, 56, 52, 12);
      ctx.strokeStyle = '#FFE07A';
      ctx.lineWidth = 1.4;
      for (const lx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(lx, 56); ctx.lineTo(lx, 68);
        ctx.stroke();
      }
    } else if (outfit.style === 'overalls') {
      ctx.fillStyle = outfit.secondary;
      ctx.fillRect(-26, 49, 52, 20);
      ctx.fillRect(-13, 33, 6, 17);
      ctx.fillRect(7, 33, 6, 17);
      ctx.fillStyle = '#FFD65C';
      ctx.beginPath();
      ctx.arc(-10, 51, 2.5, 0, Math.PI * 2);
      ctx.arc(10, 51, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'dino') {
      ctx.fillStyle = outfit.secondary;
      ctx.beginPath();
      ctx.ellipse(0, 53, 12, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfit.style === 'space') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-10, 44, 20, 10);
      ctx.fillStyle = '#55C6F5';
      ctx.beginPath();
      ctx.arc(-4.5, 49, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (['robe', 'royal', 'pirate', 'coat'].includes(outfit.style)) {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-26, 55, 52, 6);
    } else {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-26, 46, 52, 6);
    }

    ctx.fillStyle = shadeG;
    ctx.fillRect(-28, 28, 56, 52);
    ctx.restore();

    if (!isRear && (outfit.style.startsWith('tee_') || outfit.style.startsWith('sweater_'))) {
      ctx.fillStyle = SKIN;
      ctx.beginPath();
      ctx.arc(0, 30.5, 8.2, 0, Math.PI, false);
      ctx.fill();
    }
  }

  // Soft chin shadow cast onto top of collar
  ctx.save();
  ctx.fillStyle = 'rgba(120, 68, 42, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 14, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (showBackpackStraps) {
    ctx.strokeStyle = 'rgba(35, 40, 51, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-12, 32); ctx.lineTo(-15, 54);
    ctx.moveTo(12, 32); ctx.lineTo(15, 54);
    ctx.stroke();
  }
  ctx.restore();

  // 3) Friendly outward-angled arms drawn OVER torso edge so hands always read clearly!
  // Note: Canvas positive rotation is clockwise! So side=-1 (left) needs +angle to swing OUT-LEFT,
  // and side=+1 (right) needs -angle to swing OUT-RIGHT!
  for (const [side, swing] of [[-1, swingL], [1, swingR]]) {
    ctx.save();
    ctx.translate(side * 15.5, 35.5);
    const baseAngle = celebrate ? side * 2.22 : side * -0.82 + swing;
    ctx.rotate(baseAngle);

    if (isShortSleeve) {
      // Cute puffy short sleeve matching Ref 1!
      const sleeveCol = outfit.style === 'red_dress' ? outfit.secondary : outfit.primary;
      ctx.fillStyle = sleeveCol;
      ctx.strokeStyle = SOFT_INK;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.ellipse(0, 4, outfit.style === 'red_dress' ? 8.6 : 7.2, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Slender warm forearm
      const fa = ctx.createLinearGradient(-5, 0, 5, 0);
      fa.addColorStop(0, SKIN_LIGHT);
      fa.addColorStop(1, SKIN_SHADE);
      ctx.fillStyle = fa;
      ctx.strokeStyle = SKIN_RIM;
      ctx.lineWidth = 1.0;
      drawRoundedRect(ctx, -5.2, 7, 10.4, 15.5, 5.2);
      ctx.fill();
      ctx.stroke();
    } else {
      const armGrad = ctx.createLinearGradient(-6, 0, 6, 0);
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
      drawRoundedRect(ctx, -5.8, -1, 11.6, 23, 5.8);
      ctx.fill();
      ctx.stroke();
    }

    // Plush spherical ACNH villager hand with rosy warm shading!
    const hg = ctx.createRadialGradient(-2, 19.5, 1.5, 0, 22, 9);
    hg.addColorStop(0, '#FFF1E3');
    hg.addColorStop(0.58, SKIN);
    hg.addColorStop(1, '#F2AE88');
    ctx.fillStyle = hg;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(0, 22.8, 7.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
