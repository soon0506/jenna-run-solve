// Animal Crossing-inspired Villager Renderer (v2)
// Supports: 21 hairstyles × 19 hair colors, 10 eye styles, 10 expressions,
// 25 outfits (custom tee!), 16 accessories (custom full-face mask!), natural proportions,
// AND Mario-Kart-style Jump Look-Back & Quiz-Solved 만세 Celebration poses!

import { EYE_COLORS, getCatalogItem } from '../data/catalog.js';
import { drawWigBack, drawWigFront } from './avatarHair.js';
import {
  drawAccessoryFront,
  drawBackProps,
  drawNaturalBodyAndOutfit,
  getCachedImage
} from './avatarOutfits.js';

const SKIN = '#FFDAB8';
const SKIN_SHADE = '#EEB98E';
const SKIN_OUTLINE = '#A86E47';
const INK = '#4A2F1E';

function getEyeColor(eyeId) {
  return EYE_COLORS.find((e) => e.id === eyeId) || EYE_COLORS[0];
}

function drawSingleEye(ctx, side, eyeStyle, eyeColor, blink, excited) {
  ctx.save();
  ctx.translate(side * 16.5, 4);

  if (excited || eyeStyle === 'happy_arc') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 4, 8, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (blink || (eyeStyle === 'wink' && side === 1)) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.quadraticCurveTo(0, 6.5, 7, 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (eyeStyle === 'button') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(0, 1, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-2, -1.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // White sclera base
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  const ry = eyeStyle === 'cool_sharp' ? 8.2 : 11.2;
  ctx.ellipse(0, 0, 9.2, ry, eyeStyle === 'cat_eye' ? side * -0.18 : 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (eyeStyle === 'heart') {
    ctx.fillStyle = '#EE5478';
    ctx.beginPath();
    ctx.moveTo(0, 6.5);
    ctx.bezierCurveTo(-7.5, 2, -7.5, -5.5, -2.5, -5.5);
    ctx.bezierCurveTo(0, -5.5, 0, -2.5, 0, -2.5);
    ctx.bezierCurveTo(0, -2.5, 0, -5.5, 2.5, -5.5);
    ctx.bezierCurveTo(7.5, -5.5, 7.5, 2, 0, 6.5);
    ctx.fill();
  } else {
    ctx.fillStyle = eyeColor.color;
    ctx.beginPath();
    ctx.ellipse(side * -0.7, 0.8, 6.1, eyeStyle === 'cool_sharp' ? 6.2 : 7.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = eyeColor.dark;
    ctx.beginPath();
    ctx.ellipse(side * -0.7, 1.5, 3, eyeStyle === 'cool_sharp' ? 3 : 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Catchlights & special star/idol glints
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-2.6, -3.5, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (eyeStyle === 'sparkle' || eyeStyle === 'star_idol') {
    ctx.beginPath();
    ctx.arc(2.8, 3.2, 1.7, 0, Math.PI * 2);
    ctx.fill();
    if (eyeStyle === 'star_idol') {
      ctx.fillStyle = '#FFE46B';
      ctx.beginPath();
      ctx.arc(0, 0.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (eyeStyle === 'sleepy') {
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.ellipse(0, -6.5, 10, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-8.5, -2.5);
    ctx.quadraticCurveTo(0, 1, 8.5, -2.5);
    ctx.stroke();
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(side * 7.5, -5.2);
    ctx.lineTo(side * 11, -7.8);
    ctx.stroke();
  }

  ctx.restore();
}

function drawExpressionMouth(ctx, exprId, mood) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const e = mood === 'excited' ? 'big_grin' : mood === 'surprised' ? 'surprised_o' : exprId || 'smile';
  if (e === 'big_grin') {
    ctx.fillStyle = '#E8736A';
    ctx.beginPath();
    ctx.moveTo(-12, 19.5);
    ctx.quadraticCurveTo(0, 17, 12, 19.5);
    ctx.quadraticCurveTo(0, 34, -12, 19.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (e === 'cat_mouth') {
    ctx.beginPath();
    ctx.moveTo(-10, 21);
    ctx.quadraticCurveTo(-5, 27, 0, 21.5);
    ctx.quadraticCurveTo(5, 27, 10, 21);
    ctx.stroke();
  } else if (e === 'blep') {
    ctx.beginPath();
    ctx.moveTo(-10, 21);
    ctx.quadraticCurveTo(0, 28, 10, 21);
    ctx.stroke();
    ctx.fillStyle = '#F27D89';
    ctx.beginPath();
    ctx.ellipse(2, 26, 4.5, 5.2, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e === 'pout') {
    ctx.beginPath();
    ctx.moveTo(-7, 25);
    ctx.quadraticCurveTo(0, 20.5, 7, 25);
    ctx.stroke();
  } else if (e === 'surprised_o' || e === 'star_awe') {
    ctx.fillStyle = '#D96D62';
    ctx.beginPath();
    ctx.ellipse(0, 24.5, e === 'star_awe' ? 6.5 : 4.5, e === 'star_awe' ? 7 : 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e === 'smirk') {
    ctx.beginPath();
    ctx.moveTo(-9, 23);
    ctx.quadraticCurveTo(2, 28, 11, 19);
    ctx.stroke();
  } else if (e === 'kissy') {
    ctx.beginPath();
    ctx.moveTo(-3, 21);
    ctx.quadraticCurveTo(3, 23, -1, 25);
    ctx.quadraticCurveTo(4, 27, -2, 29);
    ctx.stroke();
  } else if (e === 'puffy_cheek') {
    ctx.fillStyle = 'rgba(255, 130, 120, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-22, 18, 11, 7.5, 0, 0, Math.PI * 2);
    ctx.ellipse(22, 18, 11, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, 23);
    ctx.lineTo(6, 23);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-10, 21);
    ctx.quadraticCurveTo(0, 30, 10, 21);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCustomFullFaceMask(ctx, dataUrl) {
  ctx.save();
  // Full-face mask covering the entire face oval!
  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#6E5038';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, 2, 39.5, 37.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 2, 37.5, 35.5, 0, 0, Math.PI * 2);
  ctx.clip();
  const img = getCachedImage(dataUrl);
  if (img) {
    ctx.drawImage(img, -39, -35, 78, 74);
  } else {
    // Cute blank DIY mask hint lines
    ctx.strokeStyle = 'rgba(130, 100, 75, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-13, -1, 6, 0, Math.PI * 2);
    ctx.arc(13, -1, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#9E7F5E';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MASK', 0, 18);
  }
  ctx.restore();

  // Gentle glossy highlight on mask rim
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

  // Ears
  ctx.fillStyle = SKIN_SHADE;
  ctx.strokeStyle = SKIN_OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-40.5, 6, 9.8, 0, Math.PI * 2);
  ctx.arc(40.5, 6, 9.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Soft 3D gradient head
  const headGrad = ctx.createRadialGradient(-10, -14, 6, 0, 2, 44);
  headGrad.addColorStop(0, '#FFE9D2');
  headGrad.addColorStop(0.68, SKIN);
  headGrad.addColorStop(1, SKIN_SHADE);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = SKIN_OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 1, 40.5, 37.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (acc && acc.style === 'custom_mask') {
    drawCustomFullFaceMask(ctx, avatar.customMaskData);
  } else {
    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 132, 118, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-25, 17, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(25, 17, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawSingleEye(ctx, -1, eyeStyle, eyeColor, blink, excited);
    drawSingleEye(ctx, 1, eyeStyle, eyeColor, blink, excited);

    // Coral dot nose
    ctx.fillStyle = '#E87A50';
    ctx.beginPath();
    ctx.ellipse(0, 14, 4.6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 224, 200, 0.8)';
    ctx.beginPath();
    ctx.ellipse(-1.4, 12.8, 1.6, 1, 0, 0, Math.PI * 2);
    ctx.fill();

    drawExpressionMouth(ctx, expr, mood);
  }

  // Front hair / bald gleam
  drawWigFront(ctx, wig, avatar.hairColor || 'brown');
  // Head/face accessories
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

  // Soft ground shadow
  ctx.fillStyle = 'rgba(72, 48, 22, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 94, 29, 7.5, 0, 0, Math.PI * 2);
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

  // Neck
  ctx.fillStyle = SKIN_SHADE;
  ctx.fillRect(-7.5, 24, 15, 11);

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
    ctx.globalAlpha = 0.58;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (sliding) {
    ctx.translate(0, 26);
    ctx.scale(1.12, 0.66);
  }

  const legL = jumping ? -0.85 : Math.sin(stride);
  const legR = jumping ? -0.85 : -Math.sin(stride);
  const armL = celebrate ? 0 : jumping ? -0.75 : Math.sin(stride) * 0.45;
  const armR = celebrate ? 0 : jumping ? -0.75 : -Math.sin(stride) * 0.45;
  const bob = jumping ? 0 : Math.abs(Math.cos(stride)) * -4;

  ctx.translate(0, bob);

  if (lookBack) {
    // Mario-Kart Style Look-Back Pose! (head turns around joyfully while body races forward!)
    drawBackProps(ctx, acc, 0, true);
    drawNaturalBodyAndOutfit(ctx, outfit, true, { legL, legR, armL, armR, celebrate }, avatar.customTeeData);
    drawWigBack(ctx, wig, avatar.hairColor || 'brown', 0, false);

    ctx.save();
    ctx.rotate(celebrate ? Math.sin((runState.time || 0) * 10) * 0.14 : -0.1);
    drawHeadFrontContent(ctx, avatar, { mood: celebrate ? 'excited' : 'happy' });
    ctx.restore();

    if (celebrate) {
      // Orbiting golden celebration stars around 만세 pose!
      const t = runState.time || 0;
      ctx.fillStyle = '#FFE066';
      ctx.strokeStyle = '#B87A00';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) {
        const ang = t * 5 + (i * Math.PI) / 2;
        const sx = Math.cos(ang) * 52;
        const sy = -22 + Math.sin(ang) * 18;
        ctx.beginPath();
        ctx.arc(sx, sy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else {
    drawNaturalBodyAndOutfit(ctx, outfit, true, { legL, legR, armL, armR }, avatar.customTeeData);

    // Back of ears & softly shaded head
    ctx.fillStyle = SKIN_SHADE;
    ctx.strokeStyle = SKIN_OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-40.5, 6, 9.8, 0, Math.PI * 2);
    ctx.arc(40.5, 6, 9.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const headGrad = ctx.createRadialGradient(-10, -14, 6, 0, 2, 44);
    headGrad.addColorStop(0, '#FFE9D2');
    headGrad.addColorStop(0.68, SKIN);
    headGrad.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(0, 1, 40.5, 37.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!wig || wig.style === 'bald') {
      ctx.fillStyle = 'rgba(255, 250, 232, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-12, -20, 12, 6, -0.35, 0, Math.PI * 2);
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
