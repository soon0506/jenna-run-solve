// Natural Animal Crossing Body Proportions, 25 Outfits (Tanks/Tees/Sweaters/Hoodies/Custom Tee) & 16 Accessories

const SKIN = '#FFDAB8';
const SKIN_SHADE = '#EEB98E';
const SKIN_OUTLINE = '#A86E47';
const INK = '#4A2F1E';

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

export function drawAccessoryFront(ctx, acc) {
  if (!acc || acc.style === 'none' || acc.style === 'custom_mask') return;
  ctx.save();
  if (acc.style === 'flower_crown') {
    ctx.strokeStyle = '#4A9E46';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-29, -37);
    ctx.quadraticCurveTo(0, -45, 29, -37);
    ctx.stroke();
    for (const f of [
      { x: -19, y: -40, petal: '#FF6B63', core: '#FFE066' },
      { x: 0, y: -43, petal: '#FFFFFF', core: '#FFAE34' },
      { x: 19, y: -40, petal: '#FFAD54', core: '#6A4024' }
    ]) {
      ctx.fillStyle = f.petal;
      ctx.strokeStyle = 'rgba(90, 50, 30, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = f.core;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc.style === 'headband_ribbon') {
    ctx.strokeStyle = '#EC617A';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -6, 40, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.fillStyle = '#FF7E95';
    ctx.strokeStyle = '#9E2940';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-11, -46, 12, 7.5, -0.35, 0, Math.PI * 2);
    ctx.ellipse(11, -46, 12, 7.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFD6DF';
    ctx.beginPath();
    ctx.arc(0, -45, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (acc.style === 'ribbon_pin') {
    ctx.translate(22, -31);
    ctx.rotate(0.28);
    ctx.fillStyle = '#E84752';
    ctx.strokeStyle = '#8F1E28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-7, 0, 7.5, 5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(7, 0, 7.5, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF9AA2';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (acc.style === 'glasses' || acc.style === 'shades' || acc.style === 'heart_shades') {
    if (acc.style === 'heart_shades') {
      for (const sx of [-1, 1]) {
        ctx.save();
        ctx.translate(sx * 18, 4);
        ctx.fillStyle = '#F25E8A';
        ctx.strokeStyle = '#8F1E42';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 9);
        ctx.bezierCurveTo(-13, 2, -13, -10, -5, -10);
        ctx.bezierCurveTo(-1, -10, 0, -6, 0, -4);
        ctx.bezierCurveTo(0, -6, 1, -10, 5, -10);
        ctx.bezierCurveTo(13, -10, 13, 2, 0, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = '#8F1E42';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(6, 1);
      ctx.stroke();
    } else {
      const isShades = acc.style === 'shades';
      ctx.strokeStyle = isShades ? '#2A2233' : '#7A4F2B';
      ctx.lineWidth = 2.8;
      ctx.fillStyle = isShades ? 'rgba(42, 34, 70, 0.85)' : 'rgba(220, 245, 255, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-17, 4, 12, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(17, 4, 12, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, 4);
      ctx.lineTo(5, 4);
      ctx.stroke();
      if (isShades) {
        ctx.fillStyle = '#FFE46B';
        ctx.beginPath();
        ctx.arc(-21, 0, 2.2, 0, Math.PI * 2);
        ctx.arc(13, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (acc.style === 'cat_ears') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#4A3C38';
      ctx.strokeStyle = '#2B201D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx * 16, -37);
      ctx.lineTo(sx * 33, -57);
      ctx.lineTo(sx * 38, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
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
      ctx.fillStyle = '#FFF9F2';
      ctx.strokeStyle = '#B89B82';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(sx * 18, -55, 8.8, 20, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFB5C2';
      ctx.beginPath();
      ctx.ellipse(sx * 18, -55, 4.4, 12.5, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc.style === 'detective_hat') {
    ctx.fillStyle = '#9C7348';
    ctx.strokeStyle = '#573B20';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -35, 38, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -36, 25, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4A311A';
    ctx.fillRect(-24, -40, 48, 5.5);
  } else if (acc.style === 'crown') {
    ctx.fillStyle = '#FFD13B';
    ctx.strokeStyle = '#A87000';
    ctx.lineWidth = 2.3;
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
    ctx.stroke();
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
      ctx.strokeStyle = '#B4C2D6';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(sx * 29, 44, 18, 11.5, sx * -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(sx * 24, 54, 13, 8, sx * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (acc.style === 'backpack' && isRear) {
    ctx.fillStyle = acc.color || '#2965DB';
    ctx.strokeStyle = '#183C85';
    ctx.lineWidth = 2.4;
    drawRoundedRect(ctx, -17, 35, 34, 34, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#558EF2';
    drawRoundedRect(ctx, -11, 50, 22, 13, 5);
    ctx.fill();
    ctx.stroke();
  } else if (acc.style === 'cape') {
    ctx.fillStyle = '#E0464E';
    ctx.strokeStyle = '#8A1C24';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, 34);
    ctx.lineTo(18, 34);
    ctx.quadraticCurveTo(28, 60, 26, 78);
    ctx.quadraticCurveTo(0, 84, -26, 78);
    ctx.quadraticCurveTo(-28, 60, -18, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (acc.style === 'wand') {
    ctx.save();
    ctx.translate(34, 48);
    ctx.rotate(0.45);
    ctx.strokeStyle = '#D99E38';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(0, -12);
    ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.strokeStyle = '#B87B0A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -16, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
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
  const isShortSleeve = ['tee_rainbow', 'tee_star', 'tee_cat', 'plaid_tee', 'custom_tee', 'sporty'].includes(outfit.style);

  // Softly proportioned rounded villager legs
  for (const [side, step] of [[-1, stepL], [1, stepR]]) {
    ctx.save();
    ctx.translate(side * 10.5, 69 + step * 4.5);
    ctx.rotate(side * -0.04 + step * 0.08);
    const legGrad = ctx.createLinearGradient(-7, 0, 7, 0);
    legGrad.addColorStop(0, SKIN);
    legGrad.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = legGrad;
    ctx.strokeStyle = SKIN_OUTLINE;
    ctx.lineWidth = 2.0;
    drawRoundedRect(ctx, -6.5, -2, 13, 21, 6.5);
    ctx.fill();
    ctx.stroke();

    if (outfit.style === 'starter') {
      ctx.fillStyle = SKIN;
      ctx.beginPath();
      ctx.ellipse(side * 0.6, 18.5, 7.8, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      if (outfit.style !== 'red_dress' && outfit.style !== 'robe') {
        ctx.fillStyle = outfit.secondary || '#5D4037';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, -7, -3, 14, 12.5, 4.5);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFFDF5';
        ctx.strokeStyle = '#C9BFA9';
        ctx.lineWidth = 1.6;
        drawRoundedRect(ctx, -6, 8, 12, 6, 2.5);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = outfit.shoe || '#3366CC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(side * 0.8, 17.5, 8.8, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(side * -1.2, 15.2, 3.2, 1.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Tapered natural rounded villager arms (raised high in 만세 during celebrate!)
  for (const [side, swing] of [[-1, swingL], [1, swingR]]) {
    ctx.save();
    ctx.translate(side * 19, 39);
    const angle = celebrate ? side * -2.35 : side * 0.44 + swing;
    ctx.rotate(angle);

    // Sleeve / arm base
    ctx.fillStyle = isBareArm ? SKIN : outfit.primary;
    ctx.strokeStyle = isBareArm ? SKIN_OUTLINE : INK;
    ctx.lineWidth = 2.1;
    if (isShortSleeve) {
      // Upper arm sleeve
      ctx.beginPath();
      drawRoundedRect(ctx, -6.8, -3, 13.6, 12, 6.2);
      ctx.fill();
      ctx.stroke();
      // Forearm skin
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = SKIN_OUTLINE;
      drawRoundedRect(ctx, -5.8, 6, 11.6, 14, 5.5);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      drawRoundedRect(ctx, -6.6, -3, 13.2, 22, 6.6);
      ctx.fill();
      ctx.stroke();
    }

    // Soft sphere villager hand
    const handGrad = ctx.createRadialGradient(-2, 18, 1, 0, 20, 8);
    handGrad.addColorStop(0, '#FFE8D2');
    handGrad.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = handGrad;
    ctx.strokeStyle = SKIN_OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 20.5, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Softly tapered teardrop Animal-Crossing torso (no boxy rectangle!)
  ctx.save();
  const drawTeardropTorso = (fill, stroke, widthBottom = 22.5, bottomY = 66) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-15, 32);
    ctx.quadraticCurveTo(0, 27, 15, 32);
    ctx.bezierCurveTo(22, 37, 25, 53, widthBottom, bottomY);
    ctx.quadraticCurveTo(0, bottomY + 5.5, -widthBottom, bottomY);
    ctx.bezierCurveTo(-25, 53, -22, 37, -15, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  if (outfit.style === 'starter') {
    // Soft briefs
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#B8B0A0';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-20.5, 58);
    ctx.lineTo(20.5, 58);
    ctx.quadraticCurveTo(22, 68, 19, 72);
    ctx.quadraticCurveTo(9, 75, 0, 71);
    ctx.quadraticCurveTo(-9, 75, -19, 72);
    ctx.quadraticCurveTo(-22, 68, -20.5, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft tank top (런닝)
    drawTeardropTorso('#FFFDF7', '#C4BAA6', 20.5, 61);
    ctx.fillStyle = SKIN;
    ctx.strokeStyle = '#C4BAA6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 31, isRear ? 8.5 : 9.8, 0, Math.PI, false);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(185, 175, 155, 0.35)';
    ctx.lineWidth = 1.2;
    for (const lx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(lx, 43);
      ctx.lineTo(lx, 58);
      ctx.stroke();
    }
  } else if (outfit.style === 'red_dress') {
    drawTeardropTorso(outfit.secondary, '#8F1E16', 31, 74);
    if (!isRear) {
      ctx.fillStyle = outfit.primary;
      ctx.beginPath();
      ctx.moveTo(-11, 35);
      ctx.lineTo(11, 35);
      ctx.lineTo(21, 69);
      ctx.quadraticCurveTo(0, 74, -21, 69);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#E06055';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-13, 53, 8.5, 6.5);
      ctx.strokeRect(4.5, 53, 8.5, 6.5);
      ctx.fillStyle = '#E03D31';
      ctx.beginPath();
      ctx.ellipse(-6, 38, 6, 4, 0.25, 0, Math.PI * 2);
      ctx.ellipse(6, 38, 6, 4, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF9082';
      ctx.beginPath();
      ctx.arc(0, 38, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const bottomY = outfit.style === 'robe' ? 76 : 65;
    const widthBottom = outfit.style === 'robe' ? 28 : 22.5;
    drawTeardropTorso(outfit.primary, INK, widthBottom, bottomY);

    // Clip interior pattern details cleanly inside the rounded torso
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-14, 33);
    ctx.quadraticCurveTo(0, 28, 14, 33);
    ctx.bezierCurveTo(21, 38, 23.5, 53, widthBottom - 1, bottomY - 1);
    ctx.quadraticCurveTo(0, bottomY + 4, -(widthBottom - 1), bottomY - 1);
    ctx.bezierCurveTo(-23.5, 53, -21, 38, -14, 33);
    ctx.closePath();
    ctx.clip();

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
      const rcols = ['#FF7DA0', '#FFD166', '#6BD26E', '#5FAEE8'];
      rcols.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-26, 40 + i * 5.2, 52, 5.2);
      });
    } else if (outfit.style === 'tee_star' && !isRear) {
      ctx.fillStyle = outfit.accent;
      ctx.beginPath();
      ctx.arc(0, 49, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF6C8';
      ctx.beginPath();
      ctx.arc(-2, 47, 3, 0, Math.PI * 2);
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
      // Front kangaroo pocket & drawstrings
      if (!isRear) {
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        drawRoundedRect(ctx, -12, 52, 24, 10, 4);
        ctx.fill();
        ctx.strokeStyle = outfit.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, 33); ctx.lineTo(-4, 46);
        ctx.moveTo(4, 33); ctx.lineTo(4, 46);
        ctx.stroke();
      } else {
        // Resting hood curve on back!
        ctx.fillStyle = outfit.primary;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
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
      ctx.lineWidth = 1.5;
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
    ctx.restore();

    // Ribbed crew collar for tees / sweaters
    if (!isRear && (outfit.style.startsWith('tee_') || outfit.style.startsWith('sweater_'))) {
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 31, 8.5, 0, Math.PI, false);
      ctx.fill();
      ctx.stroke();
    }
  }

  if (showBackpackStraps) {
    ctx.strokeStyle = '#232833';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-12, 32); ctx.lineTo(-15, 54);
    ctx.moveTo(12, 32); ctx.lineTo(15, 54);
    ctx.stroke();
  }
  ctx.restore();
}
