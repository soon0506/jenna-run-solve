// Animal Crossing: New Horizons Villager Renderer (v4 — 10-year character designer edition)
// True 2.35-head-tall adorable silhouette:
// - Soft chubby-cheeked head (y=-36..+34, w=76)
// - Smaller lower ears (rx=5.8, ry=7.2, x=±37, y=+11)
// - Slender neck (11px, y=+31..+41)
// - Wider lower open-bottom eyes (x=±17.5, y=+6.5), iris ~75% eye height shifted slightly inward
// - Soft gentle eyebrows (y=-5.5)
// - Dainty soft-salmon pill nose (rx=3.6, ry=2.2, y=+15.2, #E98B68)
// - Feathered peach-pink blush low (x=±23, y=+17)
// - Delicate warm smile (-7.5..+7.5, y=+21.5)
// - Supports all 28 WIGS × 24 HAIR_COLORS, 14 EYE_STYLES, 14 EXPRESSIONS, custom_mask, Jump Look-Back & 만세!

import { EYE_COLORS, getCatalogItem } from '../data/catalog.js';
import { drawWigBack, drawWigFront } from './avatarHair.js';
import {
  drawAccessoryFront,
  drawBackProps,
  drawNaturalBodyAndOutfit,
  getCachedImage
} from './avatarOutfits.js';

const SKIN_HIGHLIGHT = '#FFF6EB';
const SKIN = '#FFE1C4';
const SKIN_SHADE = '#EEA97E';
const SKIN_BOUNCE = 'rgba(255, 224, 188, 0.28)';
const SKIN_RIM = 'rgba(155, 92, 48, 0.28)';
const LASH_INK = '#4B2E1E';
const MOUTH_INK = '#5A3624';

function getEyeColor(eyeId) {
  return EYE_COLORS.find((e) => e.id === eyeId) || EYE_COLORS[0];
}

function drawHeadPath(ctx) {
  // Softly sculpted chubby-cheeked ACNH villager head (w=76, y=-36..+34, fuller cheeks around y=+14)
  ctx.beginPath();
  ctx.moveTo(0, -36);
  ctx.bezierCurveTo(23, -36, 37.5, -22, 38, 1);
  ctx.bezierCurveTo(39, 21.5, 27, 34, 0, 34);
  ctx.bezierCurveTo(-27, 34, -39, 21.5, -38, 1);
  ctx.bezierCurveTo(-37.5, -22, -23, -36, 0, -36);
  ctx.closePath();
}

function drawEyebrow(ctx, side, eyeStyle, expr) {
  ctx.save();
  ctx.translate(side * 17.5, -5.5);
  ctx.strokeStyle = 'rgba(116, 78, 52, 0.48)';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  const tilt = expr === 'pout' ? side * 0.25 : eyeStyle === 'cool_sharp' ? side * 0.16 : side * -0.08;
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(0, -2.2, 6, 0);
  ctx.stroke();
  ctx.restore();
}

function drawSingleEye(ctx, side, eyeStyle, eyeColor, blink, excited) {
  ctx.save();
  ctx.translate(side * 17.5, 6.5);

  if (excited || eyeStyle === 'happy_arc' || eyeStyle === 'crescent_moon') {
    ctx.strokeStyle = LASH_INK;
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 3.5, 7.2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (blink || (eyeStyle === 'wink' && side === 1)) {
    ctx.strokeStyle = LASH_INK;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6.8, 1.5);
    ctx.quadraticCurveTo(0, 6.0, 6.8, 1.5);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (eyeStyle === 'button') {
    ctx.fillStyle = LASH_INK;
    ctx.beginPath();
    ctx.arc(0, 0.5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-2, -2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Signature ACNH open-bottom eye silhouette (NO harsh bottom outline!)
  const w = eyeStyle === 'cat_eye' ? 9.2 : 8.8;
  const hTop = eyeStyle === 'cool_sharp' ? -6.8 : -9.8;
  const hBot = eyeStyle === 'puppy_eyes' ? 9.5 : 8.6;

  const traceEyeShape = () => {
    ctx.beginPath();
    ctx.moveTo(-w, 1.6);
    ctx.bezierCurveTo(-w, hTop, w, hTop, w, 1.6);
    ctx.quadraticCurveTo(w, hBot, 0, hBot);
    ctx.quadraticCurveTo(-w, hBot, -w, 1.6);
    ctx.closePath();
  };

  ctx.fillStyle = '#FFFFFF';
  traceEyeShape();
  ctx.fill();

  ctx.save();
  traceEyeShape();
  ctx.clip();

  // Subtle soft eyelid ambient shadow across top 26% of sclera (matches icon-512.png depth!)
  const scleraShade = ctx.createLinearGradient(0, hTop, 0, hTop + 9);
  scleraShade.addColorStop(0, 'rgba(148, 126, 118, 0.28)');
  scleraShade.addColorStop(1, 'rgba(148, 126, 118, 0)');
  ctx.fillStyle = scleraShade;
  ctx.fillRect(-w - 2, hTop - 1, w * 2 + 4, 10);

  if (eyeStyle === 'heart') {
    const hg = ctx.createRadialGradient(-1, 0, 1, 0, 1, 8);
    hg.addColorStop(0, '#FF9AB8');
    hg.addColorStop(0.65, '#F05B7E');
    hg.addColorStop(1, '#B82E52');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(0, 6.5);
    ctx.bezierCurveTo(-7, 2, -7, -5.2, -2.3, -5.2);
    ctx.bezierCurveTo(0, -5.2, 0, -2.4, 0, -2.4);
    ctx.bezierCurveTo(0, -2.4, 0, -5.2, 2.3, -5.2);
    ctx.bezierCurveTo(7, -5.2, 7, 2, 0, 6.5);
    ctx.fill();
  } else {
    // Rich 3-stop jewel iris (deep upper ring -> vivid midtone -> luminous lower-center glow!)
    const irisX = side * -1.4;
    const irisGrad = ctx.createLinearGradient(0, -7.5, 0, 8.6);
    if (eyeStyle === 'cyber_glow') {
      irisGrad.addColorStop(0, '#2C2278');
      irisGrad.addColorStop(0.5, '#4EDEFF');
      irisGrad.addColorStop(1, '#C5A8FF');
    } else if (eyeStyle === 'flower_eye') {
      irisGrad.addColorStop(0, '#993866');
      irisGrad.addColorStop(0.55, '#FF80AC');
      irisGrad.addColorStop(1, '#FFE0EC');
    } else {
      irisGrad.addColorStop(0, eyeColor.dark);
      irisGrad.addColorStop(0.45, eyeColor.color);
      irisGrad.addColorStop(0.85, eyeColor.color);
      irisGrad.addColorStop(1, '#85C4FF');
    }
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(irisX, 0.3, 6.2, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft deep upper iris ring shadow
    const ringShade = ctx.createLinearGradient(0, -7.5, 0, -1);
    ringShade.addColorStop(0, 'rgba(18, 12, 24, 0.42)');
    ringShade.addColorStop(1, 'rgba(18, 12, 24, 0)');
    ctx.fillStyle = ringShade;
    ctx.beginPath();
    ctx.ellipse(irisX, -1.5, 6.2, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft pupil core
    ctx.fillStyle = 'rgba(18, 14, 22, 0.72)';
    ctx.beginPath();
    ctx.ellipse(irisX, 0.2, 2.7, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bright luminous jewel lower crescent bounce
    ctx.fillStyle = eyeStyle === 'cyber_glow' ? 'rgba(255,255,255,0.48)' : 'rgba(195, 236, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(irisX, 4.9, 4.2, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (eyeStyle === 'sleepy') {
    ctx.fillStyle = SKIN;
    ctx.fillRect(-12, -14, 24, 13.0);
  }
  ctx.restore();

  // Two crisp pearl catchlights on every expressive eye (matches icon-512.png!)
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(side * -1.4 - 2.0, -3.1, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(side * -1.4 + 2.3, 3.4, 1.35, 0, Math.PI * 2);
  ctx.fill();
  if (eyeStyle === 'star_idol' || eyeStyle === 'flower_eye') {
    ctx.fillStyle = '#FFE875';
    ctx.beginPath();
    ctx.arc(side * -1.4, 0.4, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Velvety upper eyelid arch ONLY + two cute tapered outer eyelashes!
  ctx.strokeStyle = LASH_INK;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (eyeStyle === 'sleepy') {
    ctx.moveTo(-w, -0.4);
    ctx.quadraticCurveTo(0, 2.0, w, -0.4);
  } else {
    ctx.moveTo(-w, 1.5);
    ctx.bezierCurveTo(-w, hTop, w, hTop, w, 1.5);
    ctx.stroke();

    const showDoubleLash = ['classic', 'sparkle', 'puppy_eyes', 'star_idol', 'flower_eye', 'cat_eye', 'heart'].includes(eyeStyle);
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    const flickLift = eyeStyle === 'cat_eye' ? -8.8 : -7.0;
    ctx.moveTo(side * (w - 0.8), -3.8);
    ctx.quadraticCurveTo(side * (w + 2.2), flickLift + 1.8, side * (w + 3.2), flickLift);
    if (showDoubleLash) {
      ctx.moveTo(side * (w - 0.2), -0.8);
      ctx.quadraticCurveTo(side * (w + 2.6), -1.8, side * (w + 3.3), -3.2);
    }
  }
  ctx.stroke();

  ctx.restore();
}

function drawExpressionMouth(ctx, exprId, mood) {
  ctx.save();
  ctx.strokeStyle = MOUTH_INK;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const e = mood === 'excited' ? 'big_grin' : mood === 'surprised' ? 'surprised_o' : exprId || 'smile';
  if (e === 'big_grin' || e === 'cheery_laugh') {
    // Plush joyful open smile matching icon-512.png!
    const traceMouth = () => {
      ctx.beginPath();
      ctx.moveTo(-9.2, 20.2);
      ctx.quadraticCurveTo(0, 18.4, 9.2, 20.2);
      ctx.quadraticCurveTo(0, 31.2, -9.2, 20.2);
      ctx.closePath();
    };
    const mg = ctx.createLinearGradient(0, 19, 0, 30);
    mg.addColorStop(0, '#9E3838');
    mg.addColorStop(0.55, '#C94C4C');
    mg.addColorStop(1, '#E86F66');
    ctx.fillStyle = mg;
    traceMouth();
    ctx.fill();
    // Tiny cute warm-pink tongue highlight (clipped inside smile, WITHOUT stroking the tongue!)
    ctx.save();
    traceMouth();
    ctx.clip();
    ctx.fillStyle = '#F58F8E';
    ctx.beginPath();
    ctx.ellipse(0, 27.6, 5.8, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(110, 42, 34, 0.58)';
    ctx.lineWidth = 1.6;
    traceMouth();
    ctx.stroke();
  } else if (e === 'cat_mouth') {
    ctx.beginPath();
    ctx.moveTo(-7.8, 21.5);
    ctx.quadraticCurveTo(-3.9, 25.8, 0, 21.6);
    ctx.quadraticCurveTo(3.9, 25.8, 7.8, 21.5);
    ctx.stroke();
  } else if (e === 'blep') {
    ctx.beginPath();
    ctx.moveTo(-7.5, 21.2);
    ctx.quadraticCurveTo(0, 26.2, 7.5, 21.2);
    ctx.stroke();
    ctx.fillStyle = '#F2818D';
    ctx.beginPath();
    ctx.ellipse(1.6, 25, 3.6, 4.0, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e === 'pout') {
    ctx.beginPath();
    ctx.moveTo(-5.5, 24.2);
    ctx.quadraticCurveTo(0, 20.5, 5.5, 24.2);
    ctx.stroke();
  } else if (e === 'surprised_o' || e === 'star_awe' || e === 'whistle') {
    ctx.fillStyle = '#DE7368';
    ctx.beginPath();
    ctx.ellipse(0, 23.0, e === 'whistle' ? 3.0 : e === 'star_awe' ? 5.2 : 3.8, e === 'whistle' ? 3.2 : e === 'star_awe' ? 5.8 : 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (e === 'smirk' || e === 'fang_grin') {
    ctx.beginPath();
    ctx.moveTo(-7.2, 22.0);
    ctx.quadraticCurveTo(1.5, 26.5, 8.6, 19.6);
    ctx.stroke();
    if (e === 'fang_grin') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(4.0, 22.2);
      ctx.lineTo(6.0, 25.0);
      ctx.lineTo(6.8, 21.0);
      ctx.closePath();
      ctx.fill();
    }
  } else if (e === 'kissy') {
    ctx.beginPath();
    ctx.moveTo(-2.4, 21.0);
    ctx.quadraticCurveTo(2.6, 22.8, -0.8, 24.4);
    ctx.quadraticCurveTo(3.2, 26.0, -1.6, 27.6);
    ctx.stroke();
  } else if (e === 'puffy_cheek' || e === 'shy_blush') {
    ctx.fillStyle = 'rgba(255, 134, 122, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-22, 18, 10.5, 7, 0, 0, Math.PI * 2);
    ctx.ellipse(22, 18, 10.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    if (e === 'shy_blush') {
      ctx.moveTo(-5.5, 22.0);
      ctx.quadraticCurveTo(0, 25.5, 5.5, 22.0);
    } else {
      ctx.moveTo(-5.2, 22.8);
      ctx.lineTo(5.2, 22.8);
    }
    ctx.stroke();
  } else {
    // Classic sweet warm ACNH smile (-7.5..+7.5, y=+21.5)
    ctx.beginPath();
    ctx.moveTo(-7.5, 21.5);
    ctx.quadraticCurveTo(0, 27.6, 7.5, 21.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCustomFullFaceMask(ctx, dataUrl) {
  ctx.save();
  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = 'rgba(130, 96, 68, 0.34)';
  ctx.lineWidth = 1.8;
  drawHeadPath(ctx);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  drawHeadPath(ctx);
  ctx.clip();
  const img = getCachedImage(dataUrl);
  if (img) {
    ctx.drawImage(img, -39, -36, 78, 70);
  } else {
    ctx.strokeStyle = 'rgba(130, 100, 75, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-13, 0, 5.5, 0, Math.PI * 2);
    ctx.arc(13, 0, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#A88A6B';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MASK', 0, 18);
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(-14, -18, 9, 4, -0.5, 0, Math.PI * 2);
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

  // Smaller, lower tucked ears (rx=5.8, ry=7.2, x=±37, y=+11)
  for (const sx of [-1, 1]) {
    const eg = ctx.createRadialGradient(sx * 36.5, 9, 1, sx * 37, 11, 7.5);
    eg.addColorStop(0, SKIN);
    eg.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = eg;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(sx * 37, 11, 5.8, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(235, 134, 118, 0.24)';
    ctx.beginPath();
    ctx.ellipse(sx * 36.5, 11.4, 2.8, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sculpted 3D porcelain-peach clay head (matches icon-512.png!)
  const headGrad = ctx.createRadialGradient(-10, -16, 6, 0, 2, 46);
  headGrad.addColorStop(0, SKIN_HIGHLIGHT);
  headGrad.addColorStop(0.58, SKIN);
  headGrad.addColorStop(1, SKIN_SHADE);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = SKIN_RIM;
  ctx.lineWidth = 1.05;
  drawHeadPath(ctx);
  ctx.fill();
  // Subtle warm bounced sunlight along lower chin curve
  ctx.save();
  drawHeadPath(ctx);
  ctx.clip();
  const bounceG = ctx.createRadialGradient(0, 33, 2, 0, 30, 28);
  bounceG.addColorStop(0, SKIN_BOUNCE);
  bounceG.addColorStop(1, 'rgba(255,224,188,0)');
  ctx.fillStyle = bounceG;
  ctx.fillRect(-38, 12, 76, 26);
  ctx.restore();
  drawHeadPath(ctx);
  ctx.stroke();

  if (acc && acc.style === 'custom_mask') {
    drawCustomFullFaceMask(ctx, avatar.customMaskData);
  } else {
    // Lush feathered rosy-peach blush placed low (x=±23, y=+17)
    for (const sx of [-1, 1]) {
      const bg = ctx.createRadialGradient(sx * 23, 17, 1, sx * 23, 17, 12.2);
      bg.addColorStop(0, 'rgba(255, 128, 108, 0.52)');
      bg.addColorStop(0.58, 'rgba(255, 128, 108, 0.18)');
      bg.addColorStop(1, 'rgba(255, 128, 108, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(sx * 23, 17, 12.2, 7.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawEyebrow(ctx, -1, eyeStyle, expr);
    drawEyebrow(ctx, 1, eyeStyle, expr);
    drawSingleEye(ctx, -1, eyeStyle, eyeColor, blink, excited);
    drawSingleEye(ctx, 1, eyeStyle, eyeColor, blink, excited);

    // Sculpted 3D warm-peach button nose (#F2926E radial + #FFE0CC specular + soft cast shadow!)
    ctx.fillStyle = 'rgba(155, 84, 52, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 16.9, 3.9, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
    const ng = ctx.createRadialGradient(-1.2, 14.3, 0.6, 0, 15.2, 4.4);
    ng.addColorStop(0, '#FFE0CC');
    ng.addColorStop(0.35, '#F7A484');
    ng.addColorStop(0.78, '#F2926E');
    ng.addColorStop(1, '#CC6947');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.ellipse(0, 15.2, 3.8, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 245, 235, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-1.1, 14.2, 1.5, 0.75, -0.25, 0, Math.PI * 2);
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

  // Feathered ground contact shadow right under shoes (y=+130)
  const shg = ctx.createRadialGradient(0, 130, 2, 0, 130, 32);
  shg.addColorStop(0, 'rgba(72, 48, 22, 0.22)');
  shg.addColorStop(1, 'rgba(72, 48, 22, 0)');
  ctx.fillStyle = shg;
  ctx.beginPath();
  ctx.ellipse(0, 130, 32, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bob);

  drawBackProps(ctx, acc, 0, false);
  drawWigBack(ctx, wig, avatar.hairColor || 'brown', 0, false);
  drawNaturalBodyAndOutfit(
    ctx,
    outfit,
    false,
    { ...anim, hasBackpack: acc && acc.style === 'backpack' },
    avatar.customTeeData
  );

  drawHeadFrontContent(ctx, avatar, anim);

  ctx.restore();
}

function drawFourPointStar(ctx, x, y, r, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.32;
    if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Mario Kart 8 Deluxe style Golden-Rainbow Trick Halo + Kinetic Swirl Ribbons + Star Sparkles!
function drawMarioKartTrickAura(ctx, p, dir = 1, isSuper = false, time = 0) {
  // Smooth bell envelope peaking during hero apex (p = 0.14..0.88)
  const env = Math.max(0, Math.min(1, Math.sin(Math.max(0, Math.min(1, (p - 0.08) / 0.84)) * Math.PI)));
  if (env <= 0.02) return;

  ctx.save();
  ctx.translate(0, 44); // Centered behind character torso/head

  // 1) Radiant Golden-Rainbow Trick Halo Ring (Yoshi Mario Kart reference!)
  const ringR = (isSuper ? 84 : 72) * (0.72 + env * 0.36);
  ctx.save();
  ctx.globalAlpha = env * (isSuper ? 0.92 : 0.78);
  const haloGrad = ctx.createLinearGradient(-ringR, -ringR, ringR, ringR);
  haloGrad.addColorStop(0, '#FFF8B8');
  haloGrad.addColorStop(0.32, '#FFD84D');
  haloGrad.addColorStop(0.65, isSuper ? '#FF8EC7' : '#FFB866');
  haloGrad.addColorStop(1, isSuper ? '#7CE8FF' : '#94F2C8');
  ctx.strokeStyle = haloGrad;
  ctx.lineWidth = (isSuper ? 11 : 8.5) * env;
  ctx.shadowColor = '#FFE26A';
  ctx.shadowBlur = isSuper ? 22 : 15;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();

  // Inner bright crisp white-gold core rim
  ctx.strokeStyle = 'rgba(255, 254, 240, 0.85)';
  ctx.lineWidth = (isSuper ? 3.5 : 2.5) * env;
  ctx.beginPath();
  ctx.arc(0, 0, ringR * 0.96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 2) Sweeping Kinetic Spin Ribbons (Inkling & Yoshi motion arcs!)
  const spinSweep = p * Math.PI * 2.4 * dir;
  for (let i = 0; i < (isSuper ? 3 : 2); i++) {
    ctx.save();
    ctx.rotate(spinSweep + i * ((Math.PI * 2) / (isSuper ? 3 : 2)));
    ctx.globalAlpha = env * 0.82;
    ctx.strokeStyle = i === 0 ? '#FFE875' : i === 1 ? '#FFFFFF' : '#FF9AD5';
    ctx.lineWidth = (isSuper ? 7.5 : 5.5) * env;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, ringR * (0.76 + i * 0.14), -0.75, 0.55);
    ctx.stroke();
    ctx.restore();
  }

  // 3) Crisp 4-point Mario Kart star sparkles orbiting the halo rim!
  const starCount = isSuper ? 6 : 4;
  const starCols = ['#FFFCE0', '#FFE066', '#FF9AC8', '#8CE8FF', '#A8F5C8', '#FFD166'];
  for (let i = 0; i < starCount; i++) {
    const ang = spinSweep * 0.7 + (i * Math.PI * 2) / starCount;
    const sr = ringR * (0.98 + Math.sin(time * 8 + i * 1.7) * 0.14);
    const sx = Math.cos(ang) * sr;
    const sy = Math.sin(ang) * sr;
    const size = (isSuper ? 10.5 : 8.0) * env * (0.75 + 0.3 * Math.sin(time * 12 + i));
    ctx.save();
    ctx.globalAlpha = env;
    drawFourPointStar(ctx, sx, sy, size, starCols[i % starCols.length], time * 3 + i);
    ctx.restore();
  }

  ctx.restore();
}

// Computes smooth 5-phase Mario Kart 360° Spin-Trick transform from normalized progress p in [0, 1]
function computeTrickMotion(p, dir = 1, isSuper = false) {
  const clampP = Math.max(0, Math.min(1, p));
  // Smooth yaw angle 0 -> 2π with a juicy hero hang-time plateau around π (facing camera!)
  let yaw = 0;
  if (clampP < 0.24) {
    // Fast whip-in: 0 -> π (cubic ease-out)
    const t = clampP / 0.24;
    yaw = Math.PI * (1 - Math.pow(1 - t, 2.4));
  } else if (clampP < 0.74) {
    // Hero apex hang-time pose facing camera with playful slight float-sway!
    const t = (clampP - 0.24) / 0.50;
    yaw = Math.PI + Math.sin(t * Math.PI) * 0.12 * dir;
  } else {
    // Snappy whip-out spin completion: π -> 2π (cubic ease-in-out)
    const t = (clampP - 0.74) / 0.26;
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    yaw = Math.PI + Math.PI * ease;
  }

  // True 3D Y-axis turnaround squash (clamped so silhouette never collapses to 0px)
  const cosYaw = Math.cos(yaw);
  const showFront = cosYaw < 0;
  const turnWidth = Math.max(0.22, Math.abs(cosYaw));

  // Heroic diagonal corkscrew tilt peaking during apex pose (-14° -> +11°)
  const apexBell = Math.sin(clampP * Math.PI);
  const tilt = dir * (-0.25 * Math.sin(clampP * Math.PI) + 0.18 * Math.sin(clampP * Math.PI * 2));

  // Launch vertical stretch -> apex camera pop (1.16x / 1.24x) -> crisp landing prep
  const launchStretch = clampP < 0.14 ? Math.sin((clampP / 0.14) * Math.PI) * 0.14 : 0;
  const popScale = 1 + apexBell * (isSuper ? 0.24 : 0.15);
  const sx = turnWidth * popScale * (1 - launchStretch * 0.55);
  const sy = popScale * (1 + launchStretch);

  // Extra aerial arc lift for quiz super-trick (and subtle extra hang-pop for normal jump)
  const extraLift = isSuper ? -Math.sin(clampP * Math.PI) * 56 : -apexBell * 12;

  return { showFront, sx, sy, tilt, extraLift, apexBell };
}

export function drawAvatarBack(ctx, x, y, scale, avatar = {}, runState = {}) {
  const wig = getCatalogItem('wig', avatar.wig || 'none');
  const outfit = getCatalogItem('outfit', avatar.outfit || 'starter');
  const acc = getCatalogItem('accessory', avatar.accessory || 'none');
  const stride = runState.stride || 0;
  const sliding = Boolean(runState.sliding);
  const jumping = Boolean(runState.jumping);
  const celebrate = Boolean(runState.celebrate);
  const blink = Boolean(runState.invulnBlink);
  const landSquash = runState.landSquash || 0;
  const jumpDir = runState.jumpDir || 1;
  const tNow = runState.time || 0;

  // Determine whether a Mario Kart 360° Spin-Trick is active (Quiz Super-Trick OR Aerial Jump Trick)
  const hasCelebrateTrick = celebrate && typeof runState.celebrateProgress === 'number';
  const hasJumpTrick = jumping && typeof runState.jumpProgress === 'number' && runState.jumpProgress > 0;
  const trickActive = hasCelebrateTrick || hasJumpTrick;
  const trickP = hasCelebrateTrick ? runState.celebrateProgress : hasJumpTrick ? runState.jumpProgress : 0;
  const isSuper = hasCelebrateTrick;

  if (blink) {
    ctx.save();
    ctx.globalAlpha = 0.6;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (sliding) {
    ctx.translate(0, 34);
    ctx.scale(1.1, 0.66);
  } else if (landSquash > 0.01 && !trickActive) {
    // Authentic Nintendo elastic landing cushion anchored at feet (y=+130)!
    const sq = Math.sin(landSquash * Math.PI * 0.5);
    ctx.translate(0, 130);
    ctx.scale(1 + sq * 0.19, 1 - sq * 0.16);
    ctx.translate(0, -130);
  }

  const legL = jumping ? -0.9 : Math.sin(stride);
  const legR = jumping ? -0.9 : -Math.sin(stride);
  const armL = celebrate ? 0 : jumping ? -0.45 : Math.sin(stride) * 0.35;
  const armR = celebrate ? 0 : jumping ? -0.45 : -Math.sin(stride) * 0.35;
  const bob = jumping || trickActive ? 0 : Math.abs(Math.cos(stride)) * -4;

  ctx.translate(0, bob);

  if (trickActive) {
    const m = computeTrickMotion(trickP, jumpDir, isSuper);

    // 1) Draw Mario Kart Golden-Rainbow Trick Halo & Kinetic Ribbons BEHIND character!
    ctx.save();
    ctx.translate(0, m.extraLift);
    drawMarioKartTrickAura(ctx, trickP, jumpDir, isSuper, tNow);

    // 2) Apply true 3D spin turnaround (scaleX), heroic corkscrew tilt & camera pop around body center (y=+48)!
    ctx.translate(0, 48);
    ctx.rotate(m.tilt);
    ctx.scale(m.sx, m.sy);
    ctx.translate(0, -48);

    if (m.showFront) {
      drawBackProps(ctx, acc, 0, false);
      drawWigBack(ctx, wig, avatar.hairColor || 'brown', 0, false);
      drawNaturalBodyAndOutfit(
        ctx,
        outfit,
        false,
        { legL, legR, armL: 0.22, armR: -1.55, celebrate: isSuper, time: tNow, hasBackpack: acc && acc.style === 'backpack' },
        avatar.customTeeData
      );
      drawHeadFrontContent(ctx, avatar, { mood: 'excited' });
    } else {
      drawNaturalBodyAndOutfit(ctx, outfit, true, { legL, legR, armL, armR, time: tNow }, avatar.customTeeData);
      for (const sx of [-1, 1]) {
        ctx.fillStyle = SKIN_SHADE;
        ctx.beginPath();
        ctx.ellipse(sx * 37, 11, 5.8, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const headGrad = ctx.createRadialGradient(-9, -15, 6, 0, 3, 44);
      headGrad.addColorStop(0, SKIN_HIGHLIGHT);
      headGrad.addColorStop(0.64, SKIN);
      headGrad.addColorStop(1, SKIN_SHADE);
      ctx.fillStyle = headGrad;
      ctx.strokeStyle = SKIN_RIM;
      ctx.lineWidth = 1.1;
      drawHeadPath(ctx);
      ctx.fill();
      ctx.stroke();
      if (!wig || wig.style === 'bald') {
        const hg = ctx.createRadialGradient(-12, -21, 2, -10, -20, 14);
        hg.addColorStop(0, 'rgba(255, 252, 240, 0.72)');
        hg.addColorStop(1, 'rgba(255, 252, 240, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.ellipse(-10, -20, 13, 6.5, -0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawWigBack(ctx, wig, avatar.hairColor || 'brown', 0, true);
      }
      if (acc && ['flower_crown', 'headband_ribbon', 'cat_ears', 'bunny_ears', 'crown', 'detective_hat', 'ribbon_pin', 'halo'].includes(acc.style)) {
        drawAccessoryFront(ctx, acc);
      }
      drawBackProps(ctx, acc, 0, true);
    }

    ctx.restore();
  } else {
    drawNaturalBodyAndOutfit(ctx, outfit, true, { legL, legR, armL, armR, time: tNow }, avatar.customTeeData);

    for (const sx of [-1, 1]) {
      ctx.fillStyle = SKIN_SHADE;
      ctx.beginPath();
      ctx.ellipse(sx * 37, 11, 5.8, 7.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const headGrad = ctx.createRadialGradient(-9, -15, 6, 0, 3, 44);
    headGrad.addColorStop(0, SKIN_HIGHLIGHT);
    headGrad.addColorStop(0.64, SKIN);
    headGrad.addColorStop(1, SKIN_SHADE);
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = SKIN_RIM;
    ctx.lineWidth = 1.1;
    drawHeadPath(ctx);
    ctx.fill();
    ctx.stroke();

    if (!wig || wig.style === 'bald') {
      const hg = ctx.createRadialGradient(-12, -21, 2, -10, -20, 14);
      hg.addColorStop(0, 'rgba(255, 252, 240, 0.72)');
      hg.addColorStop(1, 'rgba(255, 252, 240, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.ellipse(-10, -20, 13, 6.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawWigBack(ctx, wig, avatar.hairColor || 'brown', 0, true);
    }

    if (acc && ['flower_crown', 'headband_ribbon', 'cat_ears', 'bunny_ears', 'crown', 'detective_hat', 'ribbon_pin', 'halo'].includes(acc.style)) {
      drawAccessoryFront(ctx, acc);
    }
    drawBackProps(ctx, acc, 0, true);
  }

  ctx.restore();
  if (blink) ctx.restore();
}
