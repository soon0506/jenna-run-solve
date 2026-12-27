// High-craft Animal Crossing inspired Villager Canvas 2D Renderer
// Front view (Hub / Closet / Victory spin) & Back view (Runner track)

import { EYE_COLORS, getCatalogItem } from '../data/catalog.js';

const SKIN = '#FFDAB8';
const SKIN_SHADE = '#F1BC92';
const SKIN_OUTLINE = '#A86E47';
const INK = '#4A2F1E';

function getEyeColor(eyeId) {
  return EYE_COLORS.find((e) => e.id === eyeId) || EYE_COLORS[0];
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawWigBack(ctx, wig, bobY = 0, isRearView = false) {
  if (!wig || wig.style === 'bald') return;

  ctx.save();
  ctx.translate(0, bobY);

  let fill = wig.color;
  if (wig.rainbow) {
    const g = ctx.createLinearGradient(-44, -44, 44, 44);
    g.addColorStop(0, '#FF75A0');
    g.addColorStop(0.33, '#FFD166');
    g.addColorStop(0.66, '#62D4A7');
    g.addColorStop(1, '#6C9BFF');
    fill = g;
  } else if (wig.sparkly) {
    const g = ctx.createLinearGradient(-40, -50, 40, 45);
    g.addColorStop(0, '#4E4AB8');
    g.addColorStop(0.55, '#2E2B7A');
    g.addColorStop(1, '#6C4FB3');
    fill = g;
  }

  ctx.fillStyle = fill;
  ctx.strokeStyle = wig.shade || '#3C2A1E';
  ctx.lineWidth = 2.6;

  if (wig.style === 'pigtails') {
    ctx.beginPath();
    ctx.ellipse(-48, 8, 17, 25, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(48, 8, 17, 25, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair ties
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(-40, -8, 6.5, 0, Math.PI * 2);
    ctx.arc(40, -8, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (wig.style === 'buns') {
    ctx.beginPath();
    ctx.arc(-32, -39, 15, 0, Math.PI * 2);
    ctx.arc(32, -39, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (wig.style === 'ponytail') {
    ctx.beginPath();
    ctx.moveTo(isRearView ? 0 : 12, -32);
    ctx.quadraticCurveTo(isRearView ? 28 : 54, -22, isRearView ? 12 : 44, 24);
    ctx.quadraticCurveTo(isRearView ? -2 : 28, 12, isRearView ? -10 : 8, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF7E6B';
    ctx.beginPath();
    ctx.arc(isRearView ? 2 : 16, -30, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (wig.style === 'long') {
    ctx.beginPath();
    ctx.moveTo(-45, -12);
    ctx.bezierCurveTo(-52, 26, -42, 48, -26, 48);
    ctx.lineTo(26, 48);
    ctx.bezierCurveTo(42, 48, 52, 26, 45, -12);
    ctx.arc(0, -10, 44, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (wig.style === 'bob') {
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
  } else if (wig.style === 'curly' || wig.style === 'afro') {
    const r = wig.style === 'afro' ? 20 : 15;
    const pts = wig.style === 'afro'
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
    // Full rear dome covering back of head
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(0, -4, 45, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (wig.sparkly) {
      ctx.fillStyle = '#FFE98A';
      ctx.beginPath();
      ctx.arc(-16, -16, 2.5, 0, Math.PI * 2);
      ctx.arc(14, -4, 2, 0, Math.PI * 2);
      ctx.arc(-4, 14, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawWigFront(ctx, wig) {
  if (!wig || wig.style === 'bald') {
    // Cute gentle bald head gleam (per Jenna's recording!)
    ctx.save();
    ctx.fillStyle = 'rgba(255, 252, 240, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-13, -30, 11, 5.2, -0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-2, -35, 3.6, 2.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.save();
  let fill = wig.color;
  if (wig.rainbow) {
    const g = ctx.createLinearGradient(-44, -46, 44, -6);
    g.addColorStop(0, '#FF75A0');
    g.addColorStop(0.35, '#FFD166');
    g.addColorStop(0.68, '#62D4A7');
    g.addColorStop(1, '#6C9BFF');
    fill = g;
  } else if (wig.sparkly) {
    const g = ctx.createLinearGradient(-40, -50, 40, 0);
    g.addColorStop(0, '#4E4AB8');
    g.addColorStop(1, '#26236A');
    fill = g;
  }
  ctx.fillStyle = fill;
  ctx.strokeStyle = wig.shade || '#3C2A1E';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';

  if (wig.style === 'spiky') {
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
  } else if (wig.style === 'curly' || wig.style === 'afro') {
    const puffs = wig.style === 'afro'
      ? [[-34, -18, 17], [-20, -38, 19], [0, -45, 20], [20, -38, 19], [34, -18, 17], [-14, -22, 13], [14, -22, 13]]
      : [[-34, -16, 14], [-18, -32, 16], [0, -38, 17], [18, -32, 16], [34, -16, 14], [-6, -24, 13], [10, -24, 12]];
    for (const [x, y, r] of puffs) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Classic villager / bob / bangs cap
    ctx.beginPath();
    ctx.moveTo(-44, -2);
    ctx.bezierCurveTo(-45, -36, -26, -48, 0, -48);
    ctx.bezierCurveTo(26, -48, 45, -36, 44, -2);
    if (wig.style === 'short_boy') {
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
      ctx.lineTo(11, -20);
      ctx.lineTo(4, -8);
      ctx.lineTo(-8, -8);
      ctx.lineTo(-15, -20);
      ctx.lineTo(-22, -8);
      ctx.lineTo(-34, -10);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Soft anime hair shine band
  ctx.fillStyle = 'rgba(255, 255, 240, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-12, -31, 14, 4.8, -0.22, 0, Math.PI * 2);
  ctx.fill();

  if (wig.sparkly) {
    ctx.fillStyle = '#FFE98A';
    ctx.beginPath();
    ctx.arc(-20, -24, 2.2, 0, Math.PI * 2);
    ctx.arc(16, -30, 2.5, 0, Math.PI * 2);
    ctx.arc(4, -20, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawAccessoryFront(ctx, acc) {
  if (!acc || acc.style === 'none') return;
  ctx.save();
  if (acc.style === 'flower_crown') {
    ctx.strokeStyle = '#4A9E46';
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(-29, -37);
    ctx.quadraticCurveTo(0, -45, 29, -37);
    ctx.stroke();
    const flowers = [
      { x: -19, y: -40, petal: '#FF6B63', core: '#FFE066' },
      { x: 0, y: -43, petal: '#FFFFFF', core: '#FFAE34' },
      { x: 19, y: -40, petal: '#FFAD54', core: '#6A4024' }
    ];
    for (const f of flowers) {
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
  } else if (acc.style === 'glasses' || acc.style === 'shades') {
    const isShades = acc.style === 'shades';
    ctx.strokeStyle = isShades ? '#2A2233' : '#7A4F2B';
    ctx.lineWidth = 3;
    ctx.fillStyle = isShades ? 'rgba(42, 34, 70, 0.85)' : 'rgba(220, 245, 255, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-18, 4, 12.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(18, 4, 12.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5.5, 4);
    ctx.lineTo(5.5, 4);
    ctx.stroke();
    if (isShades) {
      ctx.fillStyle = '#FFE46B';
      ctx.beginPath();
      ctx.arc(-22, 0, 2.2, 0, Math.PI * 2);
      ctx.arc(14, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc.style === 'cat_ears') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#4A3C38';
      ctx.strokeStyle = '#2B201D';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx * 16, -38);
      ctx.lineTo(sx * 33, -58);
      ctx.lineTo(sx * 38, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFA4B5';
      ctx.beginPath();
      ctx.moveTo(sx * 21, -37);
      ctx.lineTo(sx * 31, -50);
      ctx.lineTo(sx * 33, -32);
      ctx.closePath();
      ctx.fill();
    }
  } else if (acc.style === 'bunny_ears') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#FFF9F2';
      ctx.strokeStyle = '#B89B82';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(sx * 18, -56, 9, 21, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFB5C2';
      ctx.beginPath();
      ctx.ellipse(sx * 18, -56, 4.5, 13, sx * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (acc.style === 'detective_hat') {
    ctx.fillStyle = '#9C7348';
    ctx.strokeStyle = '#573B20';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -35, 38, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -36, 26, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4A311A';
    ctx.fillRect(-25, -40, 50, 6);
  } else if (acc.style === 'crown') {
    ctx.fillStyle = '#FFD13B';
    ctx.strokeStyle = '#A87000';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-22, -37);
    ctx.lineTo(-26, -57);
    ctx.lineTo(-10, -45);
    ctx.lineTo(0, -61);
    ctx.lineTo(10, -45);
    ctx.lineTo(26, -57);
    ctx.lineTo(22, -37);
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

function drawBackProps(ctx, acc, bounce = 0) {
  if (!acc) return;
  ctx.save();
  ctx.translate(0, bounce);
  if (acc.style === 'wings') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#B8C4D8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(sx * 31, 44, 18, 12, sx * -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(sx * 25, 55, 13, 8, sx * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (acc.style === 'backpack') {
    ctx.fillStyle = acc.color || '#2965DB';
    ctx.strokeStyle = '#183C85';
    ctx.lineWidth = 2.4;
    drawRoundedRect(ctx, -18, 34, 36, 36, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#4E89F0';
    drawRoundedRect(ctx, -12, 49, 24, 14, 5);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawBodyOutfit(ctx, outfit, isRear = false, anim = {}) {
  const swingL = anim.armL || 0;
  const swingR = anim.armR || 0;
  const stepL = anim.legL || 0;
  const stepR = anim.legR || 0;
  const showBackpackStraps = !isRear && anim.hasBackpack;

  // Legs
  for (const [side, step] of [[-1, stepL], [1, stepR]]) {
    ctx.save();
    ctx.translate(side * 12, 73 + step * 5);
    ctx.fillStyle = SKIN;
    ctx.strokeStyle = SKIN_OUTLINE;
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, -7, -2, 14, 21, 6);
    ctx.fill();
    ctx.stroke();

    if (outfit.style === 'starter') {
      // Barefoot cute toes (starter!)
      ctx.fillStyle = SKIN;
      ctx.beginPath();
      ctx.ellipse(0, 19, 8.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Pants leg when applicable
      if (outfit.style !== 'red_dress' && outfit.style !== 'robe') {
        ctx.fillStyle = outfit.secondary || '#5D4037';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, -7.5, -4, 15, 13, 4);
        ctx.fill();
        ctx.stroke();
      } else {
        // White socks
        ctx.fillStyle = '#FFFDF5';
        ctx.strokeStyle = '#C9BFA9';
        ctx.lineWidth = 1.8;
        ctx.fillRect(-6.5, 9, 13, 6);
        ctx.strokeRect(-6.5, 9, 13, 6);
      }
      // Shoes
      ctx.fillStyle = outfit.shoe || '#3366CC';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(side * 1, 18, 9.5, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Arms
  for (const [side, swing] of [[-1, swingL], [1, swingR]]) {
    ctx.save();
    ctx.translate(side * 25, 42);
    ctx.rotate(side * 0.42 + swing);
    ctx.fillStyle = outfit.style === 'starter' || outfit.style === 'sporty' ? SKIN : (outfit.primary || SKIN);
    ctx.strokeStyle = outfit.style === 'starter' ? SKIN_OUTLINE : INK;
    ctx.lineWidth = 2.2;
    drawRoundedRect(ctx, -7.5, -4, 15, 24, 7.5);
    ctx.fill();
    ctx.stroke();
    // Cute round villager fist
    ctx.fillStyle = SKIN;
    ctx.strokeStyle = SKIN_OUTLINE;
    ctx.beginPath();
    ctx.arc(0, 21, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Torso
  ctx.save();
  if (outfit.style === 'starter') {
    // Starter white tank top (런닝) + white briefs (팬티) per Jenna's recording!
    // Briefs
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#B8B0A0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-21, 61);
    ctx.lineTo(21, 61);
    ctx.lineTo(22, 74);
    ctx.quadraticCurveTo(10, 77, 0, 73);
    ctx.quadraticCurveTo(-10, 77, -22, 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Skin belly gap tiny peek? Actually tank covers torso nicely
    ctx.fillStyle = '#FFFDF7';
    ctx.strokeStyle = '#C7BDA8';
    ctx.beginPath();
    drawRoundedRect(ctx, -19, 32, 38, 32, 9);
    ctx.fill();
    ctx.stroke();

    // Tank top neck/armhole trim
    ctx.fillStyle = SKIN;
    ctx.strokeStyle = '#C7BDA8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (!isRear) {
      ctx.arc(0, 32, 10, 0, Math.PI, false);
    } else {
      ctx.arc(0, 32, 9, 0, Math.PI, false);
    }
    ctx.fill();
    ctx.stroke();

    // Subtle tank rib lines
    ctx.strokeStyle = 'rgba(190, 180, 160, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8, 43);
    ctx.lineTo(-8, 60);
    ctx.moveTo(0, 44);
    ctx.lineTo(0, 60);
    ctx.moveTo(8, 43);
    ctx.lineTo(8, 60);
    ctx.stroke();
  } else if (outfit.style === 'red_dress') {
    // Homage to Jenna's uploaded red-ribbon dress image!
    ctx.fillStyle = outfit.secondary;
    ctx.strokeStyle = '#8F1E16';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-22, 35);
    ctx.quadraticCurveTo(0, 30, 22, 35);
    ctx.lineTo(31, 74);
    ctx.quadraticCurveTo(0, 81, -31, 74);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isRear) {
      // Cream apron
      ctx.fillStyle = outfit.primary;
      ctx.beginPath();
      ctx.moveTo(-12, 36);
      ctx.lineTo(12, 36);
      ctx.lineTo(22, 69);
      ctx.quadraticCurveTo(0, 75, -22, 69);
      ctx.closePath();
      ctx.fill();
      // Little pockets
      ctx.strokeStyle = '#E06055';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-14, 54, 9, 7);
      ctx.strokeRect(5, 54, 9, 7);
      // Red ribbon bow on collar
      ctx.fillStyle = '#E03D31';
      ctx.beginPath();
      ctx.ellipse(-6, 39, 6, 4, 0.25, 0, Math.PI * 2);
      ctx.ellipse(6, 39, 6, 4, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF9082';
      ctx.beginPath();
      ctx.arc(0, 39, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Standard shirt / coat / pajamas / robe
    ctx.fillStyle = outfit.primary;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const bottomY = outfit.style === 'robe' ? 76 : 64;
    const widthBottom = outfit.style === 'robe' ? 28 : 22;
    ctx.moveTo(-20, 34);
    ctx.quadraticCurveTo(0, 29, 20, 34);
    ctx.lineTo(widthBottom, bottomY);
    ctx.quadraticCurveTo(0, bottomY + 5, -widthBottom, bottomY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (outfit.style === 'plaid_tee') {
      // Homage to uploaded boy villager: cream tee + green plaid waist shirt!
      ctx.fillStyle = outfit.accent;
      ctx.strokeStyle = '#3C6E25';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, -23, 56, 46, 13, 5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFE07A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-12, 56); ctx.lineTo(-12, 69);
      ctx.moveTo(0, 56); ctx.lineTo(0, 69);
      ctx.moveTo(12, 56); ctx.lineTo(12, 69);
      ctx.stroke();
    } else if (outfit.style === 'overalls') {
      ctx.fillStyle = outfit.secondary;
      drawRoundedRect(ctx, -21, 49, 42, 18, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-13, 35, 6, 16);
      ctx.fillRect(7, 35, 6, 16);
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
      if (isRear) {
        ctx.fillStyle = outfit.accent;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(-4, 38 + i * 9);
          ctx.lineTo(4, 38 + i * 9);
          ctx.lineTo(0, 32 + i * 9);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (outfit.style === 'space') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-11, 44, 22, 10);
      ctx.fillStyle = '#55C6F5';
      ctx.beginPath();
      ctx.arc(-5, 49, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.fillRect(2, 47, 6, 4);
    } else if (outfit.style === 'robe' || outfit.style === 'royal' || outfit.style === 'pirate' || outfit.style === 'coat') {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-21, 56, 42, 6);
      if (outfit.style === 'royal' && isRear) {
        ctx.fillStyle = outfit.secondary;
        ctx.beginPath();
        ctx.moveTo(-20, 35);
        ctx.lineTo(20, 35);
        ctx.lineTo(29, 77);
        ctx.lineTo(-29, 77);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = outfit.accent;
      ctx.fillRect(-19, 46, 38, 6);
    }
  }

  if (showBackpackStraps) {
    ctx.strokeStyle = '#232833';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-13, 33);
    ctx.lineTo(-17, 56);
    ctx.moveTo(13, 33);
    ctx.lineTo(17, 56);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawAvatarFront(ctx, x, y, scale, avatar = {}, anim = {}) {
  const wig = getCatalogItem('wig', avatar.wig || 'none');
  const outfit = getCatalogItem('outfit', avatar.outfit || 'starter');
  const acc = getCatalogItem('accessory', avatar.accessory || 'none');
  const eyeColor = getEyeColor(avatar.eyeColor);
  const bob = anim.bob || 0;
  const mood = anim.mood || 'happy'; // happy | excited | surprised | blink | sad
  const blink = anim.blink || mood === 'blink';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow
  ctx.fillStyle = 'rgba(72, 48, 22, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 96, 31, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  // Back accessories (wings / backpack)
  drawBackProps(ctx, acc, 0);

  // Body & outfit
  drawBodyOutfit(ctx, outfit, false, {
    ...anim,
    hasBackpack: acc && acc.style === 'backpack'
  });

  // Back hair layer
  drawWigBack(ctx, wig, 0, false);

  // Neck
  ctx.fillStyle = SKIN_SHADE;
  ctx.fillRect(-8, 24, 16, 12);

  // Ears
  ctx.fillStyle = SKIN_SHADE;
  ctx.strokeStyle = SKIN_OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-41, 6, 10, 0, Math.PI * 2);
  ctx.arc(41, 6, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = SKIN_OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, 1, 41, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft chin warm shade
  ctx.fillStyle = 'rgba(241, 188, 146, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 132, 118, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-25, 17, 9, 5.2, 0, 0, Math.PI * 2);
  ctx.ellipse(25, 17, 9, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animal Crossing style big oval eyes
  for (const sx of [-1, 1]) {
    ctx.save();
    ctx.translate(sx * 17, 4);
    if (mood === 'excited') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 4, 8, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, 2);
      ctx.quadraticCurveTo(0, 6, 7, 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9.2, 11.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Iris
      ctx.fillStyle = eyeColor.color;
      ctx.beginPath();
      ctx.ellipse(sx * -0.8, 0.8, 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = eyeColor.dark;
      ctx.beginPath();
      ctx.ellipse(sx * -0.8, 1.5, 3, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glossy highlight
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-2.5, -3.5, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Subtle eyelash flick
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx * 7.8, -5.5);
      ctx.lineTo(sx * 11, -8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Cute coral dot nose (점박이 코!)
  ctx.fillStyle = '#E87A50';
  ctx.beginPath();
  ctx.ellipse(0, 14, 4.8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 224, 200, 0.8)';
  ctx.beginPath();
  ctx.ellipse(-1.4, 12.8, 1.7, 1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Smile mouth (스마일 입!)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'surprised') {
    ctx.fillStyle = '#D96D62';
    ctx.ellipse(0, 24, 4.6, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'sad') {
    ctx.moveTo(-9, 26);
    ctx.quadraticCurveTo(0, 20, 9, 26);
    ctx.stroke();
  } else {
    ctx.moveTo(-10, 21);
    ctx.quadraticCurveTo(0, 31, 10, 21);
    ctx.stroke();
  }

  // Front hair / bald shine
  drawWigFront(ctx, wig);

  // Accessories (head/eyes)
  drawAccessoryFront(ctx, acc);

  ctx.restore();
}

export function drawAvatarBack(ctx, x, y, scale, avatar = {}, runState = {}) {
  const wig = getCatalogItem('wig', avatar.wig || 'none');
  const outfit = getCatalogItem('outfit', avatar.outfit || 'starter');
  const acc = getCatalogItem('accessory', avatar.accessory || 'none');
  const stride = runState.stride || 0;
  const sliding = Boolean(runState.sliding);
  const jumping = Boolean(runState.jumping);
  const blink = Boolean(runState.invulnBlink);

  if (blink) {
    ctx.save();
    ctx.globalAlpha = 0.55;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (sliding) {
    ctx.translate(0, 28);
    ctx.scale(1.12, 0.66);
  }

  const legL = jumping ? -0.9 : Math.sin(stride);
  const legR = jumping ? -0.9 : -Math.sin(stride);
  const armL = jumping ? -0.6 : Math.sin(stride) * 0.45;
  const armR = jumping ? -0.6 : -Math.sin(stride) * 0.45;
  const bob = jumping ? 0 : Math.abs(Math.cos(stride)) * -4.5;

  ctx.translate(0, bob);

  drawBodyOutfit(ctx, outfit, true, { legL, legR, armL, armR });

  // Back of ears & head
  ctx.fillStyle = SKIN_SHADE;
  ctx.strokeStyle = SKIN_OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-41, 6, 10, 0, Math.PI * 2);
  ctx.arc(41, 6, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(0, 1, 41, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!wig || wig.style === 'bald') {
    // Cute shiny bald head from behind while running!
    ctx.fillStyle = 'rgba(255, 250, 232, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-12, -20, 12, 6, -0.35, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawWigBack(ctx, wig, 0, true);
  }

  // Head accessories visible from behind
  if (acc && ['flower_crown', 'cat_ears', 'bunny_ears', 'crown', 'detective_hat', 'ribbon_pin'].includes(acc.style)) {
    drawAccessoryFront(ctx, acc);
  }
  // Backpack / wings rendered clearly on back!
  drawBackProps(ctx, acc, 0);

  ctx.restore();
  if (blink) ctx.restore();
}
