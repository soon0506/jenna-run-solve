// Handcrafted Cozy Room & Furniture Illustrator (v4)
// Draws real storybook wallpapers + sunlit windows, textured flooring, 30 detailed furniture sprites,
// room thumbnails, AND your animated ACNH character standing inside your decorated room!

import { WALLPAPERS, FLOORINGS, FURNITURE, getPlacedCells } from '../data/catalog.js';
import { drawAvatarFront } from './avatarRenderer.js';
import { getSprite, onSpriteLoad } from './spriteAtlas.js';

export function getWallpaperMeta(id) {
  return WALLPAPERS.find((w) => w.id === id) || WALLPAPERS[0];
}
export function getFlooringMeta(id) {
  return FLOORINGS.find((f) => f.id === id) || FLOORINGS[0];
}

export function drawRoomWallpaper(ctx, x, y, w, h, wallpaperId, time = 0, showWindow = true) {
  const wp = getWallpaperMeta(wallpaperId);
  ctx.save();
  ctx.translate(x, y);

  // Base vertical wall gradient
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, wp.top);
  g.addColorStop(1, wp.bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Pattern details
  if (wp.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let sx = 0; sx < w; sx += 24) ctx.fillRect(sx, 0, 10, h);
  } else if (wp.pattern === 'check') {
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    for (let ry = 0; ry < h; ry += 18) {
      for (let rx = 0; rx < w; rx += 18) {
        if ((rx / 18 + ry / 18) % 2 === 0) ctx.fillRect(rx, ry, 18, 18);
      }
    }
  } else if (wp.pattern === 'dots' || wp.pattern === 'flower') {
    for (let ry = 12; ry < h - 10; ry += 22) {
      for (let rx = (ry % 44 === 12 ? 14 : 28); rx < w; rx += 32) {
        ctx.fillStyle = wp.pattern === 'flower' ? 'rgba(255,140,175,0.45)' : 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.arc(rx, ry, wp.pattern === 'flower' ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        if (wp.pattern === 'flower') {
          ctx.fillStyle = 'rgba(255,235,140,0.8)';
          ctx.beginPath();
          ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  } else if (wp.pattern === 'cloud') {
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    for (let i = 0; i < 4; i++) {
      const cx = (i * w * 0.28 + 26) % (w + 10);
      const cy = 18 + (i % 2) * 18;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18, 7, 0, 0, Math.PI * 2);
      ctx.arc(cx - 6, cy - 4, 8, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy - 5, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (wp.pattern === 'log') {
    ctx.strokeStyle = 'rgba(110,70,34,0.34)';
    ctx.lineWidth = 1.6;
    for (let ly = 12; ly < h; ly += 13) {
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(w, ly);
      ctx.stroke();
    }
  } else if (wp.pattern === 'brick') {
    ctx.fillStyle = 'rgba(255,235,220,0.22)';
    for (let ry = 4; ry < h - 8; ry += 14) {
      const off = (ry / 14) % 2 === 0 ? 0 : 12;
      for (let rx = -off; rx < w; rx += 26) {
        ctx.fillRect(rx, ry, 23, 11);
      }
    }
  } else if (wp.pattern === 'star' || wp.pattern === 'galaxy') {
    ctx.fillStyle = '#FFF4B0';
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 53) % (w - 16)) + 8;
      const sy = ((i * 29) % Math.max(20, h - 18)) + 8;
      ctx.globalAlpha = 0.5 + Math.sin(time * 3 + i) * 0.35;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 3 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (wp.pattern === 'rainbow') {
    const cols = ['#FFD1E2', '#FFE8B6', '#C9F5D8', '#C6E7FF', '#E2D0FF'];
    cols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect((w / cols.length) * i, 0, w / cols.length + 1, h);
    });
  } else if (wp.pattern === 'wave') {
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    for (let wy = 18; wy < h - 10; wy += 18) {
      ctx.beginPath();
      for (let wx = 0; wx <= w; wx += 14) {
        ctx.quadraticCurveTo(wx + 7, wy - 5, wx + 14, wy);
      }
      ctx.stroke();
    }
  } else if (wp.pattern === 'royal') {
    ctx.fillStyle = 'rgba(255,214,102,0.34)';
    for (let rx = 20; rx < w; rx += 34) {
      ctx.beginPath();
      ctx.moveTo(rx, 14); ctx.lineTo(rx + 8, 28); ctx.lineTo(rx, 42); ctx.lineTo(rx - 8, 28);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Sunlit storybook window
  if (showWindow && w >= 120) {
    const ww = 56;
    const wh = Math.min(36, h - 20);
    const wx = w * 0.5 - ww / 2;
    const wy = (h - wh) * 0.42;
    // Window frame & glass
    ctx.fillStyle = wp.pattern === 'star' || wp.pattern === 'galaxy' ? '#242D61' : '#8AD4FF';
    ctx.strokeStyle = '#FFFDF5';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(wx, wy, ww, wh, 9);
    ctx.fill();
    ctx.stroke();
    // Moving tiny cloud or moon inside window
    if (wp.pattern === 'star' || wp.pattern === 'galaxy') {
      ctx.fillStyle = '#FFE994';
      ctx.beginPath();
      ctx.arc(wx + 40, wy + 12, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      const cx = wx + 16 + Math.sin(time * 0.6) * 8;
      ctx.beginPath();
      ctx.ellipse(cx, wy + 16, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cross muntin bars
    ctx.strokeStyle = '#FFFDF5';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy);
    ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh / 2);
    ctx.lineTo(wx + ww, wy + wh / 2);
    ctx.stroke();
  }

  // Baseboard molding trim
  ctx.fillStyle = wp.trim;
  ctx.fillRect(0, h - 8, w, 8);
  ctx.fillStyle = 'rgba(60, 42, 30, 0.14)';
  ctx.fillRect(0, h - 2, w, 2);

  ctx.restore();
}

export function drawRoomFlooring(ctx, x, y, size, gridSize, flooringId) {
  const fl = getFlooringMeta(flooringId);
  const cell = size / gridSize;
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = fl.base;
  ctx.fillRect(0, 0, size, size);

  if (fl.pattern === 'plank') {
    for (let r = 0; r < gridSize; r++) {
      const py = r * cell;
      ctx.fillStyle = r % 2 === 0 ? fl.base : fl.alt;
      ctx.fillRect(0, py, size, cell);
      ctx.strokeStyle = 'rgba(120, 82, 42, 0.14)';
      ctx.lineWidth = 1;
      for (let sub = 1; sub <= 2; sub++) {
        ctx.beginPath();
        ctx.moveTo(0, py + (cell * sub) / 3);
        ctx.lineTo(size, py + (cell * sub) / 3);
        ctx.stroke();
      }
    }
  } else if (fl.pattern === 'check' || fl.pattern === 'tatami') {
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? fl.base : fl.alt;
        ctx.fillRect(c * cell, r * cell, cell, cell);
      }
    }
  } else if (fl.pattern === 'grass') {
    ctx.fillStyle = fl.alt;
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if ((r + c) % 2 === 0) ctx.fillRect(c * cell, r * cell, cell, cell);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.arc(c * cell + cell * 0.3, r * cell + cell * 0.4, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = fl.alt;
      }
    }
  } else {
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if ((r + c) % 2 === 1) {
          ctx.fillStyle = fl.alt;
          ctx.fillRect(c * cell, r * cell, cell, cell);
        }
      }
    }
    if (fl.pattern === 'star' || fl.pattern === 'cloud') {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
          ctx.beginPath();
          ctx.arc(c * cell + cell * 0.5, r * cell + cell * 0.5, fl.pattern === 'cloud' ? 10 : 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Subtle tile guides
  ctx.strokeStyle = 'rgba(92, 62, 36, 0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= gridSize; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cell, 0);
    ctx.lineTo(i * cell, size);
    ctx.moveTo(0, i * cell);
    ctx.lineTo(size, i * cell);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFurnitureSprite(ctx, meta, px, py, pw, ph, time = 0) {
  if (!meta) return;
  const cx = px + pw / 2;
  const cy = py + ph / 2;
  const u = Math.min(pw, ph); // base unit scale

  ctx.save();
  // Soft contact shadow underneath every furniture piece!
  ctx.fillStyle = 'rgba(60, 40, 22, 0.20)';
  ctx.beginPath();
  ctx.ellipse(cx, py + ph - u * 0.08, pw * 0.40, Math.max(5, u * 0.14), 0, 0, Math.PI * 2);
  ctx.fill();

  // Custom 3D clay miniature sprite (v7!)
  const sprite = getSprite(`furn_${meta.id}`);
  if (sprite) {
    if (meta.icon === 'lamp' || meta.icon === 'fireplace') {
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(pw, ph) * 0.56);
      glow.addColorStop(0, meta.icon === 'lamp' ? 'rgba(255, 244, 150, 0.45)' : 'rgba(255, 160, 82, 0.35)');
      glow.addColorStop(1, 'rgba(255, 244, 150, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(pw, ph) * 0.56, 0, Math.PI * 2);
      ctx.fill();
    }
    const padX = pw * 0.04;
    const padY = ph * 0.04;
    const availW = pw - padX * 2;
    const availH = ph - padY * 2;
    const iw = sprite.naturalWidth || 1;
    const ih = sprite.naturalHeight || 1;
    const sc = Math.min(availW / iw, availH / ih) * 1.06;
    const dw = iw * sc;
    const dh = ih * sc;
    ctx.drawImage(sprite, cx - dw / 2, py + ph - dh - u * 0.06, dw, dh);
    ctx.restore();
    return;
  }

  const icon = meta.icon;
  if (icon === 'plant') {
    // Plush 3D terracotta pot + multi-stop sunlit leaves + radiant flower
    const potG = ctx.createLinearGradient(cx - u * 0.2, 0, cx + u * 0.2, 0);
    potG.addColorStop(0, '#F5A06E');
    potG.addColorStop(0.5, '#D97B4A');
    potG.addColorStop(1, '#A6542B');
    ctx.fillStyle = potG;
    ctx.beginPath();
    ctx.moveTo(cx - u * 0.2, cy + u * 0.08);
    ctx.lineTo(cx + u * 0.2, cy + u * 0.08);
    ctx.lineTo(cx + u * 0.14, cy + u * 0.36);
    ctx.lineTo(cx - u * 0.14, cy + u * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F29D6C';
    ctx.beginPath();
    ctx.roundRect(cx - u * 0.23, cy + u * 0.02, u * 0.46, u * 0.1, 4);
    ctx.fill();
    for (const [dx, dy, ang] of [[-0.18, -0.1, -0.6], [0.18, -0.1, 0.6], [0, -0.22, 0], [-0.1, -0.18, -0.28], [0.1, -0.18, 0.28]]) {
      ctx.save();
      ctx.translate(cx + dx * u, cy + dy * u);
      ctx.rotate(ang);
      const lg = ctx.createRadialGradient(-u * 0.04, -u * 0.06, 1, 0, 0, u * 0.24);
      lg.addColorStop(0, '#A4E878');
      lg.addColorStop(0.55, '#5EB84C');
      lg.addColorStop(1, '#3A8234');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(0, 0, u * 0.14, u * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#FF7E95';
    ctx.beginPath();
    ctx.arc(cx + u * 0.06, cy - u * 0.22, u * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE475';
    ctx.beginPath();
    ctx.arc(cx + u * 0.06, cy - u * 0.22, u * 0.038, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'bear' || icon === 'cushion') {
    // Plush 3D rounded cushion + warm clay bear/puppy face
    const cG = ctx.createRadialGradient(cx - u * 0.14, cy + u * 0.02, 2, cx, cy + u * 0.12, u * 0.44);
    cG.addColorStop(0, '#FFFFFF');
    cG.addColorStop(0.28, meta.color);
    cG.addColorStop(1, meta.stroke);
    ctx.fillStyle = cG;
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 0.12, u * 0.4, u * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    if (icon === 'bear') {
      const bG = ctx.createRadialGradient(cx - u * 0.08, cy - u * 0.1, 1, cx, cy - u * 0.02, u * 0.26);
      bG.addColorStop(0, '#C99062');
      bG.addColorStop(0.6, '#9E683E');
      bG.addColorStop(1, '#704424');
      ctx.fillStyle = bG;
      ctx.beginPath();
      ctx.arc(cx - u * 0.16, cy - u * 0.18, u * 0.1, 0, Math.PI * 2);
      ctx.arc(cx + u * 0.16, cy - u * 0.18, u * 0.1, 0, Math.PI * 2);
      ctx.arc(cx, cy - u * 0.02, u * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF0D8';
      ctx.beginPath();
      ctx.ellipse(cx, cy + u * 0.04, u * 0.1, u * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3C2A1E';
      ctx.beginPath();
      ctx.arc(cx - u * 0.07, cy - u * 0.05, u * 0.03, 0, Math.PI * 2);
      ctx.arc(cx + u * 0.07, cy - u * 0.05, u * 0.03, 0, Math.PI * 2);
      ctx.arc(cx, cy + u * 0.02, u * 0.03, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#FFF5EE';
      ctx.beginPath();
      ctx.ellipse(cx, cy + u * 0.05, u * 0.22, u * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5A3A28';
      ctx.beginPath();
      ctx.arc(cx - u * 0.08, cy + u * 0.03, u * 0.03, 0, Math.PI * 2);
      ctx.arc(cx + u * 0.08, cy + u * 0.03, u * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (icon === 'lamp') {
    const glow = ctx.createRadialGradient(cx, cy - u * 0.18, 2, cx, cy - u * 0.18, u * 0.48);
    glow.addColorStop(0, 'rgba(255, 246, 178, 0.82)');
    glow.addColorStop(1, 'rgba(255, 240, 150, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy - u * 0.18, u * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9E6E3B';
    ctx.fillRect(cx - u * 0.04, cy - u * 0.02, u * 0.08, u * 0.34);
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 0.32, u * 0.16, u * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    const bulbG = ctx.createRadialGradient(cx - u * 0.06, cy - u * 0.24, 2, cx, cy - u * 0.18, u * 0.24);
    bulbG.addColorStop(0, '#FFFFFF');
    bulbG.addColorStop(0.45, '#FFE875');
    bulbG.addColorStop(1, '#E59F22');
    ctx.fillStyle = bulbG;
    ctx.beginPath();
    ctx.arc(cx, cy - u * 0.18, u * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'chest') {
    ctx.fillStyle = '#B87532';
    ctx.beginPath();
    ctx.roundRect(cx - u * 0.34, cy - u * 0.14, u * 0.68, u * 0.44, 8);
    ctx.fill();
    ctx.fillStyle = '#FFD147';
    ctx.fillRect(cx - u * 0.34, cy + u * 0.02, u * 0.68, u * 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy + u * 0.06, u * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'fridge') {
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.roundRect(cx - u * 0.28, cy - u * 0.36, u * 0.56, u * 0.72, 10);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - u * 0.26, cy - u * 0.05);
    ctx.lineTo(cx + u * 0.26, cy - u * 0.05);
    ctx.stroke();
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(cx + u * 0.12, cy - u * 0.26, u * 0.06, u * 0.14);
    ctx.fillRect(cx + u * 0.12, cy + u * 0.04, u * 0.06, u * 0.18);
  } else if (icon === 'bed' || icon === 'bunk' || icon === 'canopy') {
    // Detailed cozy bed: wooden frame, fluffy pillows, folded sheet & patterned quilt!
    ctx.fillStyle = icon === 'canopy' ? '#FFF0F6' : '#A67242';
    ctx.beginPath();
    ctx.roundRect(px + 4, py + 4, pw - 8, ph - 8, 11);
    ctx.fill();
    // Wooden headboard slat
    ctx.fillStyle = icon === 'canopy' ? '#F2BBD2' : '#8A5A2F';
    ctx.beginPath();
    ctx.roundRect(px + 4, py + 4, 10, ph - 8, [10, 2, 2, 10]);
    ctx.fill();
    // Crisp mattress sheet
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath();
    ctx.roundRect(px + 13, py + 8, pw - 21, ph - 16, 8);
    ctx.fill();
    // Plump pillow on left side
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(140, 120, 100, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(px + 16, py + 12, Math.max(18, pw * 0.22), ph - 24, 6);
    ctx.fill();
    ctx.stroke();
    // Cozy quilted blanket covering right 62%
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.roundRect(px + pw * 0.36, py + 8, pw * 0.64 - 8, ph - 16, [4, 8, 8, 4]);
    ctx.fill();
    // Folded white sheet cuff & soft quilt stitch
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fillRect(px + pw * 0.36, py + 8, Math.max(7, pw * 0.08), ph - 16);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px + pw * 0.56, py + 14); ctx.lineTo(px + pw * 0.56, py + ph - 14);
    ctx.moveTo(px + pw * 0.74, py + 14); ctx.lineTo(px + pw * 0.74, py + ph - 14);
    ctx.stroke();
    if (icon === 'canopy') {
      ctx.fillStyle = '#F78EB4';
      for (const [dx, dy] of [[6, 6], [pw - 16, 6], [6, ph - 16], [pw - 16, ph - 16]]) {
        ctx.beginPath();
        ctx.arc(px + dx + 5, py + dy + 5, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (icon === 'sofa' || icon === 'lsofa') {
    // Tufted cozy sofa + plump cushions
    ctx.fillStyle = meta.stroke;
    ctx.beginPath();
    ctx.roundRect(px + 5, py + 7, pw - 10, ph - 14, 12);
    ctx.fill();
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.roundRect(px + 10, py + ph * 0.28, pw - 20, ph * 0.52, 9);
    ctx.fill();
    // Throw pillow
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.roundRect(px + 14, py + ph * 0.24, Math.min(20, u * 0.32), Math.min(18, u * 0.28), 5);
    ctx.fill();
  } else if (icon === 'fish') {
    // Glowing aquarium with seaweed, bubbles & animated swimming fish!
    ctx.fillStyle = '#524234';
    ctx.beginPath();
    ctx.roundRect(px + 5, py + 6, pw - 10, ph - 12, 9);
    ctx.fill();
    const aq = ctx.createLinearGradient(0, py + 10, 0, py + ph - 10);
    aq.addColorStop(0, '#9CF3FF');
    aq.addColorStop(1, '#3CC2E0');
    ctx.fillStyle = aq;
    ctx.beginPath();
    ctx.roundRect(px + 9, py + 10, pw - 18, ph - 20, 6);
    ctx.fill();
    // Little green seaweed blades
    ctx.strokeStyle = '#38A86C';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const sx of [px + 20, px + pw - 22]) {
      ctx.beginPath();
      ctx.moveTo(sx, py + ph - 12);
      ctx.quadraticCurveTo(sx + Math.sin(time * 2.5) * 4, cy, sx - 2, py + 20);
      ctx.stroke();
    }
    // Animated orange & gold fish with cute tails!
    const fx = cx + Math.sin(time * 2.0) * (pw * 0.2);
    const dir = Math.cos(time * 2.0) >= 0 ? 1 : -1;
    ctx.fillStyle = '#FF8A42';
    ctx.beginPath();
    ctx.ellipse(fx, cy - 3, 8, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - dir * 7, cy - 3);
    ctx.lineTo(fx - dir * 13, cy - 8);
    ctx.lineTo(fx - dir * 13, cy + 2);
    ctx.closePath();
    ctx.fill();
    // Rising glass bubbles
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(px + 24, py + ph - 18 - ((time * 14) % 24), 2.5, 0, Math.PI * 2);
    ctx.arc(px + pw - 26, py + ph - 22 - ((time * 10 + 10) % 22), 2.0, 0, Math.PI * 2);
    ctx.fill();
    // Top glass highlight reflection
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.fillRect(px + 14, py + 12, pw - 28, 4);
  } else if (icon === 'book') {
    ctx.fillStyle = '#8F5B32';
    ctx.beginPath();
    ctx.roundRect(px + 6, py + 6, pw - 12, ph - 12, 8);
    ctx.fill();
    const bookCols = ['#EE6F57', '#58B35E', '#FFD147', '#55A9E6', '#C98BF0', '#FF9EB8'];
    const n = Math.max(4, Math.floor((pw - 24) / 10));
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = bookCols[i % bookCols.length];
      ctx.fillRect(px + 12 + i * ((pw - 24) / n), py + 12, (pw - 28) / n - 1, ph - 24);
    }
  } else if (icon === 'piano') {
    ctx.fillStyle = '#332C36';
    ctx.beginPath();
    ctx.roundRect(px + 6, py + 6, pw - 12, ph - 12, 14);
    ctx.fill();
    // White & black piano keys
    const kw = pw - 28;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px + 14, py + ph - 22, kw, 14);
    ctx.fillStyle = '#222';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(px + 18 + i * (kw / 6), py + ph - 22, kw / 14, 8);
    }
  } else if (icon === 'fireplace') {
    ctx.fillStyle = '#B85A42';
    ctx.beginPath();
    ctx.roundRect(px + 6, py + 6, pw - 12, ph - 12, 8);
    ctx.fill();
    ctx.fillStyle = '#382520';
    ctx.beginPath();
    ctx.roundRect(cx - pw * 0.24, cy - ph * 0.14, pw * 0.48, ph * 0.42, 8);
    ctx.fill();
    // Animated warm flickering flame!
    const sway = Math.sin(time * 9) * 3;
    ctx.fillStyle = '#FF7E38';
    ctx.beginPath();
    ctx.ellipse(cx + sway * 0.3, cy + 4, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.ellipse(cx - sway * 0.2, cy + 7, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'pool' || icon === 'pond' || icon === 'fountain') {
    ctx.fillStyle = icon === 'fountain' ? '#E8E4F0' : icon === 'pond' ? '#86B87A' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(px + 6, py + 6, pw - 12, ph - 12, 20);
    ctx.fill();
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.roundRect(px + 14, py + 14, pw - 28, ph - 28, 15);
    ctx.fill();
    // Animated water ripple
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    const rr = 10 + ((time * 12) % 14);
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
    if (icon === 'pool') {
      // Pink donut floatie
      ctx.strokeStyle = '#FF7EA5';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx - 10, cy + 6, 9, 0, Math.PI * 2);
      ctx.stroke();
    } else if (icon === 'pond') {
      ctx.fillStyle = '#58B35E';
      ctx.beginPath();
      ctx.arc(cx + 12, cy - 8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFA8C5';
      ctx.beginPath();
      ctx.arc(cx + 12, cy - 8, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (icon === 'rug') {
    ctx.fillStyle = meta.color;
    ctx.strokeStyle = meta.stroke;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px + 8, py + 8, pw - 16, ph - 16, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF9E8';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(pw, ph) * 0.24, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'table' || icon === 'teatable' || icon === 'desk') {
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.roundRect(px + 6, py + 8, pw - 12, ph - 16, 10);
    ctx.fill();
    ctx.strokeStyle = meta.stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Cute cake or mug on top!
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF7E95';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'playtent') {
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.moveTo(cx, py + 4);
    ctx.lineTo(px + pw - 8, py + ph - 8);
    ctx.lineTo(px + 8, py + ph - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#523E2E';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 4);
    ctx.lineTo(cx + 12, py + ph - 8);
    ctx.lineTo(cx - 12, py + ph - 8);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'arcade') {
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.roundRect(px + 6, py + 6, pw - 12, ph - 12, 10);
    ctx.fill();
    ctx.fillStyle = '#2A2342';
    ctx.beginPath();
    ctx.roundRect(px + 12, py + 11, pw - 24, (ph - 22) * 0.56, 6);
    ctx.fill();
    ctx.fillStyle = '#6CF2FF';
    ctx.fillRect(px + 16, py + 16, 12, 6);
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(cx + 12, py + ph * 0.72, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF6E92';
    ctx.beginPath();
    ctx.arc(cx - 10, py + ph * 0.72, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'cattower') {
    ctx.fillStyle = '#C9A77C';
    ctx.beginPath();
    ctx.roundRect(cx - u * 0.34, cy + u * 0.14, u * 0.68, u * 0.24, 6);
    ctx.fill();
    ctx.fillStyle = '#B58E5E';
    ctx.fillRect(cx - u * 0.08, cy - u * 0.24, u * 0.16, u * 0.44);
    ctx.fillStyle = '#F2DEC0';
    ctx.beginPath();
    ctx.roundRect(cx - u * 0.32, cy - u * 0.34, u * 0.64, u * 0.2, 8);
    ctx.fill();
    ctx.fillStyle = '#FF9FB5';
    ctx.beginPath();
    ctx.arc(cx + u * 0.12, cy - u * 0.24, u * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'telescope') {
    ctx.strokeStyle = '#524034';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + u * 0.04); ctx.lineTo(cx - u * 0.24, cy + u * 0.34);
    ctx.moveTo(cx, cy + u * 0.04); ctx.lineTo(cx + u * 0.24, cy + u * 0.34);
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy - u * 0.1);
    ctx.rotate(-0.52);
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.roundRect(-u * 0.32, -u * 0.1, u * 0.64, u * 0.2, 6);
    ctx.fill();
    ctx.fillStyle = '#FFE47D';
    ctx.fillRect(u * 0.24, -u * 0.12, u * 0.08, u * 0.24);
    ctx.restore();
  } else if (icon === 'unicorn') {
    ctx.strokeStyle = '#D999B8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy + u * 0.1, u * 0.32, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 0.04, u * 0.26, u * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - u * 0.18, cy - u * 0.16, u * 0.14, u * 0.11, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFD447';
    ctx.beginPath();
    ctx.moveTo(cx - u * 0.22, cy - u * 0.22);
    ctx.lineTo(cx - u * 0.3, cy - u * 0.38);
    ctx.lineTo(cx - u * 0.14, cy - u * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FF9AC8';
    ctx.beginPath();
    ctx.arc(cx - u * 0.08, cy - u * 0.12, u * 0.07, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'train') {
    ctx.fillStyle = '#A8D8B8';
    ctx.beginPath();
    ctx.roundRect(px + 4, py + 6, pw - 8, ph - 12, 12);
    ctx.fill();
    ctx.strokeStyle = '#6E5A48';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px + 12, py + 12, pw - 24, ph - 24, 9);
    ctx.stroke();
    ctx.fillStyle = '#EE5C4D';
    ctx.beginPath();
    ctx.roundRect(cx - 18, cy - 8, 16, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#5FAEE8';
    ctx.beginPath();
    ctx.roundRect(cx + 2, cy - 8, 14, 14, 4);
    ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.roundRect(cx + 19, cy - 8, 13, 14, 4);
    ctx.fill();
  } else if (icon === 'kitchen') {
    ctx.fillStyle = '#F7DEC0';
    ctx.strokeStyle = meta.stroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px + 5, py + 5, pw - 10, ph - 10, 10);
    ctx.fill();
    ctx.stroke();
    // Stove burner + coffee mug
    ctx.fillStyle = '#403B3D';
    ctx.beginPath();
    ctx.arc(px + pw * 0.3, py + ph * 0.36, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px + pw * 0.72, py + ph * 0.36, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8C5E38';
    ctx.beginPath();
    ctx.arc(px + pw * 0.72, py + ph * 0.36, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = meta.color;
    ctx.beginPath();
    ctx.roundRect(px + 6, py + 6, pw - 12, ph - 12, 11);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.roundRect(px + 10, py + 10, pw - 20, Math.max(8, (ph - 24) * 0.36), 6);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFurnitureThumbnail(canvas, meta) {
  if (!canvas || !meta) return;
  const cssW = Number(canvas.dataset.w) || 68;
  const cssH = Number(canvas.dataset.h) || 54;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  }
  const paint = () => {
    if (!canvas.isConnected && typeof document !== 'undefined') return;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    const sprite = getSprite(`furn_${meta.id}`);
    if (sprite) {
      const pad = 2;
      const iw = sprite.naturalWidth || 1;
      const ih = sprite.naturalHeight || 1;
      const sc = Math.min((cssW - pad * 2) / iw, (cssH - pad * 2) / ih);
      const dw = iw * sc;
      const dh = ih * sc;
      ctx.drawImage(sprite, (cssW - dw) / 2, (cssH - dh) / 2, dw, dh);
      return;
    }
    const maxX = Math.max(...meta.cells.map((c) => c[0])) + 1;
    const maxY = Math.max(...meta.cells.map((c) => c[1])) + 1;
    const pad = 4;
    const availW = cssW - pad * 2;
    const availH = cssH - pad * 2;
    const ratio = Math.min(availW / maxX, availH / maxY);
    const drawW = maxX * ratio;
    const drawH = maxY * ratio;
    drawFurnitureSprite(ctx, meta, (cssW - drawW) / 2, (cssH - drawH) / 2, drawW, drawH, 0);
  };
  paint();
  const key = `furn_${meta.id}`;
  if (!getSprite(key)) {
    const off = onSpriteLoad((loadedKey) => {
      if (loadedKey === key) {
        paint();
        off();
      }
    });
  }
}

export function drawRoomScene(canvas, profile, gridSize, options = {}) {
  const ctx = canvas.getContext('2d');
  const w = options.width || canvas.width;
  const h = options.height || canvas.height;
  const wallH = Math.round(h * 0.21);
  const floorPad = 8;
  const floorSize = Math.min(w - floorPad * 2, h - wallH - floorPad);
  const floorX = Math.round((w - floorSize) / 2);
  const floorY = wallH;
  const cell = floorSize / gridSize;
  const time = options.time || 0;

  ctx.clearRect(0, 0, w, h);

  // Back wall + sunlit window (fixed missing x, y args!)
  drawRoomWallpaper(ctx, 0, 0, w, wallH, profile.wallpaper || 'cream_wall', time, true);

  // Warm beveled wooden room frame around floor (matches icon-512.png clay warmth!)
  const frameG = ctx.createLinearGradient(0, floorY, 0, floorY + floorSize);
  frameG.addColorStop(0, '#CFA774');
  frameG.addColorStop(1, '#A67A4B');
  ctx.fillStyle = frameG;
  ctx.beginPath();
  ctx.roundRect(floorX - 5, floorY - 1, floorSize + 10, floorSize + 8, [0, 0, 15, 15]);
  ctx.fill();

  drawRoomFlooring(ctx, floorX, floorY, floorSize, gridSize, profile.flooring || 'wood_floor');

  // Soft golden sunlight beam spilling diagonally from window onto floor!
  ctx.save();
  const sunBeam = ctx.createLinearGradient(w * 0.5, floorY, w * 0.62, floorY + floorSize * 0.52);
  sunBeam.addColorStop(0, 'rgba(255, 250, 214, 0.30)');
  sunBeam.addColorStop(1, 'rgba(255, 250, 214, 0)');
  ctx.fillStyle = sunBeam;
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - 26, floorY);
  ctx.lineTo(w * 0.5 + 26, floorY);
  ctx.lineTo(w * 0.5 + 78, floorY + floorSize * 0.55);
  ctx.lineTo(w * 0.5 - 4, floorY + floorSize * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtle tile highlight when hovering / selecting a placement target
  if (options.highlightCells) {
    ctx.save();
    for (const [hx, hy] of options.highlightCells) {
      if (hx < 0 || hy < 0 || hx >= gridSize || hy >= gridSize) continue;
      ctx.fillStyle = 'rgba(116, 203, 109, 0.34)';
      ctx.fillRect(floorX + hx * cell + 2, floorY + hy * cell + 2, cell - 4, cell - 4);
    }
    ctx.restore();
  }

  // Draw placed furniture sorted top->bottom so overlap feels cozy 3D
  const placed = [...(profile.placedFurniture || [])].sort((a, b) => a.y - b.y);
  for (const p of placed) {
    const meta = FURNITURE.find((f) => f.id === p.id);
    if (!meta) continue;
    const cells = getPlacedCells(p);
    const minX = Math.min(...cells.map((c) => c[0]));
    const maxX = Math.max(...cells.map((c) => c[0]));
    const minY = Math.min(...cells.map((c) => c[1]));
    const maxY = Math.max(...cells.map((c) => c[1]));
    const px = floorX + minX * cell;
    const py = floorY + minY * cell;
    const pw = (maxX - minX + 1) * cell;
    const ph = (maxY - minY + 1) * cell;
    drawFurnitureSprite(ctx, meta, px, py, pw, ph, time);
  }

  // Optional animated ACNH character standing inside your cozy room!
  if (options.showAvatar) {
    const avX = floorX + floorSize * 0.5;
    const avFeetY = floorY + floorSize * 0.68;
    const avScale = Math.max(0.42, 0.64 - (gridSize - 3) * 0.04);
    drawAvatarFront(ctx, avX, avFeetY - 130 * avScale, avScale, profile, {
      bob: Math.sin(time * 2.2) * 2.2,
      blink: Math.sin(time * 0.7) > 0.96,
      mood: 'happy',
      armR: -0.18 + Math.sin(time * 3) * 0.16
    });
  }

  return { floorX, floorY, floorSize, cell };
}
