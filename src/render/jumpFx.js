// Shared Jump Special Effects Particle Spawner & Renderer (v4)
// Used by both the 3-Lane Runner AND the live Closet Shop preview!

import { JUMP_EFFECTS } from '../data/catalog.js';

export function getJumpEffectMeta(effectId) {
  return JUMP_EFFECTS.find((e) => e.id === effectId) || JUMP_EFFECTS[0];
}

export function createJumpEffectParticles(effectId, x, y, scale = 1) {
  const fx = getJumpEffectMeta(effectId);
  const shape = fx.shape || 'dust';
  const out = [];

  if (shape === 'rainbow') {
    const cols = ['#FF5E94', '#FF9F43', '#FFD83B', '#4CD16D', '#43A4F5', '#9C6BF0'];
    for (let i = 0; i < cols.length; i++) {
      out.push({
        x: x + (i - 2.5) * 10 * scale,
        y: y - 4,
        vx: (i - 2.5) * 26 * scale,
        vy: (-78 - Math.abs(i - 2.5) * 10) * scale,
        life: 0.95,
        maxLife: 0.95,
        r: (8.5 + (i % 2) * 1.5) * scale,
        color: cols[i],
        shape: 'rainbow',
        rot: 0
      });
    }
    return out;
  }

  const count = shape === 'dust' ? 6 : shape === 'confetti' || shape === 'galaxy' ? 14 : 10;
  for (let i = 0; i < count; i++) {
    const spread = ((i / Math.max(1, count - 1)) - 0.5) * 2.2;
    const ang = -Math.PI / 2 + spread * 1.1 + (Math.random() - 0.5) * 0.35;
    const spd = (55 + Math.random() * 95) * scale;
    const altCols = ['#FF78A0', '#FFD84D', '#6BD26E', '#5FAEE8', '#B394F0'];
    const color = shape === 'confetti'
      ? altCols[i % altCols.length]
      : i % 2 === 0 ? fx.color : fx.secondary;
    out.push({
      x: x + (Math.random() - 0.5) * 26 * scale,
      y: y + (Math.random() - 0.5) * 8 * scale,
      vx: Math.cos(ang) * spd,
      vy: (shape === 'cloud' || shape === 'bubble' ? -38 - Math.random() * 48 : Math.sin(ang) * spd * 0.65 - 24) * scale,
      life: 0.58 + Math.random() * 0.34,
      maxLife: 0.92,
      r: (shape === 'cloud' ? 8 + Math.random() * 5 : shape === 'bubble' ? 5 + Math.random() * 4.5 : 5 + Math.random() * 4) * scale,
      color,
      shape,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 7
    });
  }
  return out;
}

export function drawFxParticle(ctx, pt) {
  const alpha = Math.max(0, pt.life / Math.max(0.01, pt.maxLife));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(pt.x, pt.y);
  ctx.rotate(pt.rot || 0);
  const r = pt.r || 5;
  const shape = pt.shape || 'dust';

  ctx.fillStyle = pt.color;
  if (shape === 'star' || shape === 'galaxy') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * i) / 5 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.25 : r * 0.52;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    if (shape === 'galaxy') {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  } else if (shape === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.85);
    ctx.bezierCurveTo(-r * 1.35, r * 0.1, -r * 1.2, -r * 1.0, 0, -r * 0.35);
    ctx.bezierCurveTo(r * 1.2, -r * 1.0, r * 1.35, r * 0.1, 0, r * 0.85);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'petal') {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.62, r * 1.15, 0.35, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'bubble') {
    ctx.fillStyle = 'rgba(210, 246, 255, 0.45)';
    ctx.strokeStyle = pt.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-r * 0.32, -r * 0.32, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'note') {
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, r * 0.35, r * 0.62, r * 0.45, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(r * 0.15, -r * 1.0, r * 0.28, r * 1.35);
    ctx.beginPath();
    ctx.moveTo(r * 0.2, -r * 1.0);
    ctx.quadraticCurveTo(r * 1.1, -r * 0.7, r * 0.75, -r * 0.15);
    ctx.strokeStyle = pt.color;
    ctx.lineWidth = Math.max(1.5, r * 0.3);
    ctx.stroke();
  } else if (shape === 'confetti') {
    ctx.fillRect(-r * 0.9, -r * 0.45, r * 1.8, r * 0.9);
  } else if (shape === 'bolt') {
    ctx.beginPath();
    ctx.moveTo(r * 0.25, -r * 1.3);
    ctx.lineTo(-r * 0.55, 0);
    ctx.lineTo(r * 0.05, 0);
    ctx.lineTo(-r * 0.25, r * 1.3);
    ctx.lineTo(r * 0.6, -r * 0.1);
    ctx.lineTo(0, -r * 0.1);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.3);
    ctx.quadraticCurveTo(r * 1.0, 0, 0, r * 0.95);
    ctx.quadraticCurveTo(-r * 1.0, 0, 0, -r * 1.3);
    ctx.closePath();
    ctx.fill();
  } else if (shape === 'cloud') {
    ctx.beginPath();
    ctx.arc(-r * 0.45, r * 0.1, r * 0.65, 0, Math.PI * 2);
    ctx.arc(r * 0.45, r * 0.1, r * 0.65, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.25, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawJumpEffectIcon(ctx, effectId, cx, cy) {
  const fx = getJumpEffectMeta(effectId);
  ctx.save();
  if (fx.shape === 'rainbow') {
    const cols = ['#FF7DA0', '#FFD84D', '#6BD26E', '#5FAEE8'];
    cols.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy + 12, 22 - i * 4.4, Math.PI, 0);
      ctx.stroke();
    });
  } else {
    const pts = [
      { x: cx - 12, y: cy + 5, r: 6.5, color: fx.secondary, shape: fx.shape, life: 1, maxLife: 1, rot: -0.25 },
      { x: cx + 12, y: cy + 6, r: 6.0, color: fx.secondary, shape: fx.shape, life: 1, maxLife: 1, rot: 0.3 },
      { x: cx, y: cy - 6, r: 9.5, color: fx.color, shape: fx.shape, life: 1, maxLife: 1, rot: 0.05 }
    ];
    for (const p of pts) drawFxParticle(ctx, p);
  }
  ctx.restore();
}
