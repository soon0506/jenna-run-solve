// Soft 3D Clay / Storybook Animal Crossing: New Horizons Villager Renderer (v3)
// - Sculpted chubby-cheeked face silhouette (zero harsh dark outlines!)
// - Signature ACNH open-bottom soulful eyes with velvety curved upper lash arch
// - Feathered radial blush, glossy coral nose, warm chin shadow & bangs forehead shadow
// - Full support for 21 hairs × 19 colors, 10 eye styles, 10 expressions,
//   custom full-face mask & custom T-shirt, Mario-Kart Jump Look-Back & 만세 pose!

import { EYE_COLORS, getCatalogItem } from '../data/catalog.js';
import { drawWigBack, drawWigFront } from './avatarHair.js';
import {
  drawAccessoryFront,
  drawBackProps,
  drawNaturalBodyAndOutfit,
  getCachedImage
} from './avatarOutfits.js';

const SKIN_HIGHLIGHT = '#FFF1E2';
const SKIN = '#FFDCC0';
const SKIN_SHADE = '#EDB38A';
const SKIN_RIM = 'rgba(196, 134, 96, 0.34)';
const LASH_INK = '#4E3323';

function getEyeColor(eyeId) {
  return EYE_COLORS.find((e) => e.id === eyeId) || EYE_COLORS[0];
}

function drawHeadPath(ctx) {
  // Softly sculpted chubby-cheeked ACNH villager head (fuller lower cheeks, gentle crown)
  ctx.beginPath();
  ctx.moveTo(0, -37.5);
  ctx.bezierCurveTo(26, -37.5, 39.5, -24, 40.5, -1);
  ctx.bezierCurveTo(42, 22, 28, 36.5, 0, 36.5);
  ctx.bezierCurveTo(-28, 36.5, -42, 22, -40.5, -1);
  ctx.bezierCurveTo(-39.5, -24, -26, -37.5, 0, -37.5);
  ctx.closePath();
}

function drawSingleEye(ctx, side, eyeStyle, eyeColor, blink, excited) {
  ctx.save();
  ctx.translate(side * 16.5, 4.5);

  if (excited || eyeStyle === 'happy_arc') {
    ctx.strokeStyle = LASH_INK;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 4, 7.6, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (blink || (eyeStyle === 'wink' && side === 1)) {
    ctx.strokeStyle = LASH_INK;
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.quadraticCurveTo(0, 6.5, 7, 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (eyeStyle === 'button') {
    ctx.fillStyle = LASH_INK;
    ctx.beginPath();
    ctx.arc(0, 1, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-2, -1.8, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Signature ACNH open-bottom eye silhouette (NO dark outline along bottom!)
  const w = 9.4;
  const hTop = eyeStyle === 'cool_sharp' ? -7.5 : -10.5;
  const hBot = 9.2;

  const traceEyeShape = () => {
    ctx.beginPath();
    ctx.moveTo(-w, 2);
    ctx.bezierCurveTo(-w, hTop, w, hTop, w, 2);
    ctx.quadraticCurveTo(w, hBot, 0, hBot);
    ctx.quadraticCurveTo(-w, hBot, -w, 2);
    ctx.closePath();
  };

  // Pure luminous white sclera clipped smoothly
  ctx.fillStyle = '#FFFFFF';
  traceEyeShape();
  ctx.fill();

  ctx.save();
  traceEyeShape();
  ctx.clip();

  if (eyeStyle === 'heart') {
    ctx.fillStyle = '#F05B7E';
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-7.5, 2.2, -7.5, -5.5, -2.5, -5.5);
    ctx.bezierCurveTo(0, -5.5, 0, -2.5, 0, -2.5);
    ctx.bezierCurveTo(0, -2.5, 0, -5.5, 2.5, -5.5);
    ctx.bezierCurveTo(7.5, -5.5, 7.5, 2.2, 0, 7);
    ctx.fill();
  } else {
    // Richly shaded iris with bright luminous lower crescent (matching Ref 1 & Ref 3!)
    const irisX = side * -0.8;
    const irisGrad = ctx.createLinearGradient(0, -7, 0, 9);
    irisGrad.addColorStop(0, eyeColor.dark);
    irisGrad.addColorStop(0.55, eyeColor.color);
    irisGrad.addColorStop(1, eyeColor.color);
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(irisX, 1.2, 6.4, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft pupil core
    ctx.fillStyle = 'rgba(20, 14, 18, 0.58)';
    ctx.beginPath();
    ctx.ellipse(irisX, 1.0, 2.8, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle luminous lower bounce
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(irisX, 5.8, 4.2, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sleepy eyelid drape if selected
  if (eyeStyle === 'sleepy') {
    ctx.fillStyle = SKIN;
    ctx.fillRect(-12, -14, 24, 13.5);
  }
  ctx.restore();

  // Glossy specular catchlight dot
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-2.5, -2.8, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (eyeStyle === 'sparkle' || eyeStyle === 'star_idol') {
    ctx.beginPath();
    ctx.arc(2.6, 3.6, 1.6, 0, Math.PI * 2);
    ctx.fill();
    if (eyeStyle === 'star_idol') {
      ctx.fillStyle = '#FFE46B';
      ctx.beginPath();
      ctx.arc(0, 1, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Expressive velvety UPPER eyelid arch ONLY + delicate outer eyelash flick!
  ctx.strokeStyle = LASH_INK;
  ctx.lineWidth = 2.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (eyeStyle === 'sleepy') {
    ctx.moveTo(-w, -0.5);
    ctx.quadraticCurveTo(0, 2.2, w, -0.5);
  } else {
    ctx.moveTo(-w, 1.8);
    ctx.bezierCurveTo(-w, hTop, w, hTop, w, 1.8);
    ctx.moveTo(side * (w - 0.8), -4.4);
    ctx.quadraticCurveTo(side * (w + 2.4), -6.2, side * (w + 3.2), -8.2);
  }
  ctx.stroke();

  ctx.restore();
}

function drawExpressionMouth(ctx, exprId, mood) {
  ctx.save();
  ctx.strokeStyle = LASH_INK;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const e = mood === 'excited' ? 'big_grin' : mood === 'surprised' ? 'surprised_o' : exprId || 'smile';
  if (e === 'big_grin') {
    ctx.fillStyle = '#E8756C';
    ctx.beginPath();
    ctx.moveTo(-11, 19);
    ctx.quadraticCurveTo(0, 17, 11, 19);
    ctx.quadraticCurveTo(0, 32, -11, 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (e === 'cat_mouth') {
    ctx.beginPath();
    ctx.moveTo(-9.5, 20.5);
    ctx.quadraticCurveTo(-4.8, 26, 0, 21);
    ctx.quadraticCurveTo(4.8, 26, 9.5, 20.5);
    ctx.stroke();
  } else if (e === 'blep') {
    ctx.beginPath();
    ctx.moveTo(-9.5, 20);
    ctx.quadraticCurveTo(0, 27, 9.5, 20);
    ctx.stroke();
    ctx.fillStyle = '#F2818D';
    ctx.beginPath();
    ctx.ellipse(2, 25, 4.2, 4.8, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e === 'pout') {
    ctx.beginPath();
    ctx.moveTo(-6.5, 24);
    ctx.quadraticCurveTo(0, 20, 6.5, 24);
    ctx.stroke();
  } else if (e === 'surprised_o' || e === 'star_awe') {
    ctx.fillStyle = '#DE7368';
    ctx.beginPath();
    ctx.ellipse(0, 23.5, e === 'star_awe' ? 6 : 4.2, e === 'star_awe' ? 6.5 : 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e === 'smirk') {
    ctx.beginPath();
    ctx.moveTo(-8.5, 22);
    ctx.quadraticCurveTo(2, 27, 10.5, 18.5);
    ctx.stroke();
  } else if (e === 'kissy') {
    ctx.beginPath();
    ctx.moveTo(-3, 20.5);
    ctx.quadraticCurveTo(3, 22.5, -1, 24.5);
    ctx.quadraticCurveTo(4, 26.5, -2, 28.5);
    ctx.stroke();
  } else if (e === 'puffy_cheek') {
    ctx.fillStyle = 'rgba(255, 134, 122, 0.52)';
    ctx.beginPath();
    ctx.ellipse(-22, 18, 11, 7.5, 0, 0, Math.PI * 2);
    ctx.ellipse(22, 18, 11, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, 22.5);
    ctx.lineTo(6, 22.5);
    ctx.stroke();
  } else {
    // Classic sweet warm ACNH smile
    ctx.beginPath();
    ctx.moveTo(-9.5, 20);
    ctx.quadraticCurveTo(0, 29, 9.5, 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCustomFullFaceMask(ctx, dataUrl) {
  ctx.save();
  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = 'rgba(130, 96, 68, 0.36)';
  ctx.lineWidth = 2.0;
  drawHeadPath(ctx);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  drawHeadPath(ctx);
  ctx.clip();
  const img = getCachedImage(dataUrl);
  if (img) {
    ctx.drawImage(img, -40, -37, 80, 74);
  } else {
    ctx.strokeStyle = 'rgba(130, 100, 75, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-13, -1, 6, 0, Math.PI * 2);
    ctx.arc(13, -1, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#A88A6B';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MASK', 0, 18);
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(-15, -18, 9, 4, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHeadFrontContent(ctx, avatar, anim = {}) {
  const wig = getCatalogItem('wig', avatar.wig || 'none');
  const acc = getCatalogItem('accessory', avatar.accessory || 'none');
  const eyeColor = getEyeColor(avatar.eyeColor);
  const eyeStyle = avatar.eyeStyle || 'classic';
  const expr = avatar.expression || 'smile';
  const mood = anim.mood || 'happy';
  const blink = anim.blink || mood === 'blink';
  const excited = mood === 'excited';

  // Soft smaller ears tucked slightly lower with warm inner blush
  for (const sx of [-1, 1]) {
    const eg = ctx.createRadialGradient(sx * 39, 4, 1, sx * 39, 7, 10);
    eg.addColorStop(0, SKIN);
    eg.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = eg;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(sx * 39.5, 7, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(235, 134, 118, 0.25)';
    ctx.beginPath();
    ctx.arc(sx * 39, 7.5, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted 3D clay head
  const headGrad = ctx.createRadialGradient(-9, -15, 6, 0, 3, 46);
  headGrad.addColorStop(0, SKIN_HIGHLIGHT);
  headGrad.addColorStop(0.62, SKIN);
  headGrad.addColorStop(1, SKIN_SHADE);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = SKIN_RIM;
  ctx.lineWidth = 1.2;
  drawHeadPath(ctx);
  ctx.fill();
  ctx.stroke();

  if (acc && acc.style === 'custom_mask') {
    drawCustomFullFaceMask(ctx, avatar.customMaskData);
  } else {
    // Feathered soft peach-coral blush gradients (NO hard solid ovals!)
    for (const sx of [-1, 1]) {
      const bg = ctx.createRadialGradient(sx * 24, 16, 1, sx * 24, 16, 13);
      bg.addColorStop(0, 'rgba(255, 136, 118, 0.48)');
      bg.addColorStop(0.65, 'rgba(255, 136, 118, 0.16)');
      bg.addColorStop(1, 'rgba(255, 136, 118, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(sx * 24, 16, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSingleEye(ctx, -1, eyeStyle, eyeColor, blink, excited);
    drawSingleEye(ctx, 1, eyeStyle, eyeColor, blink, excited);

    // Cute 3D sculpted coral-peach nose (Ref 1 & Ref 3!)
    ctx.fillStyle = 'rgba(176, 98, 66, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 15.6, 5.2, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const ng = ctx.createRadialGradient(-1.6, 11.8, 0.8, 0, 13.5, 6);
    ng.addColorStop(0, '#FFA885');
    ng.addColorStop(0.55, '#EE7E52');
    ng.addColorStop(1, '#CC5B34');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.ellipse(0, 13.5, 5.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    drawExpressionMouth(ctx, expr, mood);
  }

  drawWigFront(ctx, wig, avatar.hairColor || 'brown');
  drawAccessoryFront(ctx, acc);
}

export function drawAvatarFront(ctx, x, y, scale, avatar = {}, anim = {}) {
  const wig = getCatalogItem('wig', avatar.wig || 'none');
  const outfit = getCatalogItem('outfit', avatar.outfit || 'starter');
  const acc = getCatalogItem('accessory', avatar.accessory || 'none');
  const bob = anim.bob || 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Feathered ground contact shadow
  const shg = ctx.createRadialGradient(0, 93, 2, 0, 93, 31);
  shg.addColorStop(0, 'rgba(72, 48, 22, 0.22)');
  shg.addColorStop(1, 'rgba(72, 48, 22, 0)');
  ctx.fillStyle = shg;
  ctx.beginPath();
  ctx.ellipse(0, 93, 31, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  drawBackProps(ctx, acc, 0, false);
  drawNaturalBodyAndOutfit(
    ctx,
    outfit,
    false,
    { ...anim, hasBackpack: acc && acc.style === 'backpack' },
    avatar.customTeeData
  );
  drawWigBack(ctx, wig, avatar.hairColor || 'brown', 0, false);

  // Soft shaded neck
  ctx.fillStyle = SKIN_SHADE;
  ctx.fillRect(-7, 23, 14, 11);

  drawHeadFrontContent(ctx, avatar, anim);

  ctx.restore();
}

export function drawAvatarBack(ctx, x, y, scale, avatar = {}, runState = {}) {
  const wig = getCatalogItem('wig', avatar.wig || 'none');
  const outfit = getCatalogItem('outfit', avatar.outfit || 'starter');
  const acc = getCatalogItem('accessory', avatar.accessory || 'none');
  const stride = runState.stride || 0;
  const sliding = Boolean(runState.sliding);
  const jumping = Boolean(runState.jumping);
  const lookBack = Boolean(runState.lookBack || runState.celebrate);
  const celebrate = Boolean(runState.celebrate);
  const blink = Boolean(runState.invulnBlink);

  if (blink) {
    ctx.save();
    ctx.globalAlpha = 0.6;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (sliding) {
    ctx.translate(0, 26);
    ctx.scale(1.12, 0.66);
  }

  const legL = jumping ? -0.82 : Math.sin(stride);
  const legR = jumping ? -0.82 : -Math.sin(stride);
  const armL = celebrate ? 0 : jumping ? -0.55 : Math.sin(stride) * 0.4;
  const armR = celebrate ? 0 : jumping ? -0.55 : -Math.sin(stride) * 0.4;
  const bob = jumping ? 0 : Math.abs(Math.cos(stride)) * -4;

  ctx.translate(0, bob);

  if (lookBack) {
    // Mario-Kart Style Look-Back / 만세 Celebration Pose!
    drawBackProps(ctx, acc, 0, true);
    drawNaturalBodyAndOutfit(ctx, outfit, true, { legL, legR, armL, armR, celebrate }, avatar.customTeeData);
    drawWigBack(ctx, wig, avatar.hairColor || 'brown', 0, false);

    ctx.save();
    ctx.rotate(celebrate ? Math.sin((runState.time || 0) * 10) * 0.12 : -0.08);
    drawHeadFrontContent(ctx, avatar, { mood: celebrate ? 'excited' : 'happy' });
    ctx.restore();

    if (celebrate) {
      const t = runState.time || 0;
      ctx.fillStyle = '#FFE066';
      for (let i = 0; i < 4; i++) {
        const ang = t * 5 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 52, -22 + Math.sin(ang) * 18, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    drawNaturalBodyAndOutfit(ctx, outfit, true, { legL, legR, armL, armR }, avatar.customTeeData);

    for (const sx of [-1, 1]) {
      ctx.fillStyle = SKIN_SHADE;
      ctx.beginPath();
      ctx.arc(sx * 39.5, 7, 8.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const headGrad = ctx.createRadialGradient(-9, -15, 6, 0, 3, 46);
    headGrad.addColorStop(0, SKIN_HIGHLIGHT);
    headGrad.addColorStop(0.62, SKIN);
    headGrad.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 1.2;
    drawHeadPath(ctx);
    ctx.fill();
    ctx.stroke();

    if (!wig || wig.style === 'bald') {
      const hg = ctx.createRadialGradient(-12, -21, 2, -10, -20, 15);
      hg.addColorStop(0, 'rgba(255, 252, 240, 0.72)');
      hg.addColorStop(1, 'rgba(255, 252, 240, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.ellipse(-10, -20, 14, 7, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawWigBack(ctx, wig, avatar.hairColor || 'brown', 0, true);
    }

    if (acc && ['flower_crown', 'headband_ribbon', 'cat_ears', 'bunny_ears', 'crown', 'detective_hat', 'ribbon_pin'].includes(acc.style)) {
      drawAccessoryFront(ctx, acc);
    }
    drawBackProps(ctx, acc, 0, true);
  }

  ctx.restore();
  if (blink) ctx.restore();
}
