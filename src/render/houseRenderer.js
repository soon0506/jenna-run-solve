// Soft 3D Clay Storybook House Exteriors (v7 — custom 3D clay sprites with graceful fallback!)
// 5 Tiers: Tent -> Log Cabin -> 2-Story House -> Grand Mansion -> Sky Kingdom Castle

import { getSprite } from './spriteAtlas.js';

const SOFT_RIM = 'rgba(116, 74, 38, 0.32)';

function drawGardenBushes(ctx, positions) {
  for (const [bx, by, br] of positions) {
    const bg = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.35, 1, bx, by, br);
    bg.addColorStop(0, '#A6E878');
    bg.addColorStop(0.55, '#68BF52');
    bg.addColorStop(1, '#3D8A38');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF8A9E';
    ctx.beginPath();
    ctx.arc(bx + br * 0.25, by - br * 0.15, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGlossWindow(ctx, x, y, w, h, r = 4) {
  const wg = ctx.createLinearGradient(x, y, x, y + h);
  wg.addColorStop(0, '#CFF4FF');
  wg.addColorStop(1, '#6AC4F0');
  ctx.fillStyle = wg;
  ctx.strokeStyle = '#FFFDF5';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 2);
  ctx.lineTo(x + w * 0.45, y + 2);
  ctx.lineTo(x + 3, y + h * 0.6);
  ctx.closePath();
  ctx.fill();
}

export function drawHouseExterior(ctx, x, y, scale, tier = 0, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Feathered soft lawn shadow
  const shg = ctx.createRadialGradient(0, 56, 4, 0, 56, 76);
  shg.addColorStop(0, 'rgba(42, 78, 28, 0.26)');
  shg.addColorStop(1, 'rgba(42, 78, 28, 0)');
  ctx.fillStyle = shg;
  ctx.beginPath();
  ctx.ellipse(0, 56, 76, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Custom 3D clay house sprite (v7!)
  const clampedTier = Math.max(0, Math.min(4, Number(tier) || 0));
  const sprite = getSprite(`house_${clampedTier}`);
  if (sprite) {
    const iw = sprite.naturalWidth || 1;
    const ih = sprite.naturalHeight || 1;
    const maxW = clampedTier >= 3 ? 168 : 152;
    const maxH = clampedTier >= 3 ? 156 : 138;
    const sc = Math.min(maxW / iw, maxH / ih);
    const dw = iw * sc;
    const dh = ih * sc;
    ctx.drawImage(sprite, -dw / 2, 58 - dh, dw, dh);
    ctx.restore();
    return;
  }

  ctx.lineWidth = 2.0;
  ctx.strokeStyle = SOFT_RIM;

  if (tier === 0) {
    // Cozy Camping Tent with sunlit 3D slope
    const tg = ctx.createLinearGradient(-62, -40, 62, 50);
    tg.addColorStop(0, '#FFE078');
    tg.addColorStop(0.55, '#F5B841');
    tg.addColorStop(1, '#C9841A');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(0, -40); ctx.lineTo(62, 50); ctx.lineTo(-62, 50); ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFF7DE';
    ctx.beginPath();
    ctx.moveTo(0, -40); ctx.lineTo(30, 50); ctx.lineTo(-30, 50); ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#523C2C';
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(19, 50); ctx.lineTo(-19, 50); ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#8F6032';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -60); ctx.stroke();
    ctx.fillStyle = '#F25A4E';
    const sway = Math.sin(time * 3) * 3;
    ctx.beginPath();
    ctx.moveTo(0, -60); ctx.lineTo(22, -52 + sway); ctx.lineTo(0, -45); ctx.closePath();
    ctx.fill();
    drawGardenBushes(ctx, [[-48, 48, 12], [50, 48, 11]]);
  } else if (tier === 1) {
    // Cozy Log Cabin
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (let i = 0; i < 2; i++) {
      const py = -62 - ((time * 18 + i * 16) % 28);
      ctx.beginPath();
      ctx.arc(32 + Math.sin(time * 2 + i) * 4, py, 6 + i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#9C6846';
    ctx.beginPath(); ctx.roundRect(24, -52, 16, 30, 3); ctx.fill();

    const wg = ctx.createLinearGradient(-52, 0, 52, 52);
    wg.addColorStop(0, '#E2B078');
    wg.addColorStop(1, '#B37B48');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.roundRect(-52, -8, 104, 60, [4, 4, 8, 8]); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = 'rgba(130, 82, 42, 0.28)';
    ctx.lineWidth = 1.6;
    for (let ly = 6; ly < 48; ly += 12) {
      ctx.beginPath(); ctx.moveTo(-50, ly); ctx.lineTo(50, ly); ctx.stroke();
    }
    const rf = ctx.createLinearGradient(-64, -52, 64, -4);
    rf.addColorStop(0, '#F5855A');
    rf.addColorStop(1, '#BD4A28');
    ctx.fillStyle = rf;
    ctx.strokeStyle = SOFT_RIM;
    ctx.beginPath(); ctx.moveTo(-64, -4); ctx.lineTo(0, -52); ctx.lineTo(64, -4); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#754628';
    ctx.beginPath(); ctx.roundRect(-14, 14, 28, 38, [14, 14, 0, 0]); ctx.fill();
    ctx.fillStyle = '#FFE482';
    ctx.beginPath(); ctx.arc(8, 34, 3, 0, Math.PI * 2); ctx.fill();
    drawGlossWindow(ctx, -10, -34, 20, 20, 10);
    drawGardenBushes(ctx, [[-44, 50, 12], [44, 50, 13]]);
  } else if (tier === 2) {
    // Plush Red-Roof 2-Story House
    const wg = ctx.createLinearGradient(-58, -32, 58, 52);
    wg.addColorStop(0, '#FFFDF5');
    wg.addColorStop(1, '#F2E5C9');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.roundRect(-58, -32, 116, 84, [4, 4, 10, 10]); ctx.fill(); ctx.stroke();

    const rf = ctx.createLinearGradient(-70, -62, 70, -26);
    rf.addColorStop(0, '#FF7568');
    rf.addColorStop(0.5, '#E04D45');
    rf.addColorStop(1, '#B32D26');
    ctx.fillStyle = rf;
    ctx.beginPath();
    ctx.moveTo(-70, -26); ctx.lineTo(-42, -62); ctx.lineTo(42, -62); ctx.lineTo(70, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (const wx of [-38, 16]) {
      drawGlossWindow(ctx, wx, -20, 22, 22, 5);
      drawGlossWindow(ctx, wx, 16, 21, 20, 5);
    }
    const dg = ctx.createLinearGradient(0, 16, 0, 52);
    dg.addColorStop(0, '#72C978');
    dg.addColorStop(1, '#438F4D');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.roundRect(-12, 16, 24, 36, [12, 12, 0, 0]); ctx.fill();
    ctx.fillStyle = '#FFE482';
    ctx.beginPath(); ctx.arc(7, 35, 2.6, 0, Math.PI * 2); ctx.fill();
    drawGardenBushes(ctx, [[-48, 50, 12], [48, 50, 12]]);
  } else if (tier === 3) {
    // Starlight Garden Grand Mansion
    const wg = ctx.createLinearGradient(-72, -48, 72, 52);
    wg.addColorStop(0, '#FFFDF7');
    wg.addColorStop(1, '#EFE2C6');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.roundRect(-72, -16, 144, 68, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-38, -48, 76, 100, 8); ctx.fill(); ctx.stroke();

    const rf = ctx.createLinearGradient(-48, -82, 48, -44);
    rf.addColorStop(0, '#7898F0');
    rf.addColorStop(1, '#3B58A8');
    ctx.fillStyle = rf;
    ctx.beginPath(); ctx.moveTo(-48, -44); ctx.lineTo(0, -82); ctx.lineTo(48, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(-76, -24, 38, 12); ctx.fillRect(38, -24, 38, 12);

    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, -84, 7.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#8F5A2B';
    ctx.beginPath(); ctx.roundRect(-16, 12, 32, 40, [16, 16, 0, 0]); ctx.fill();

    for (const [wx, wy] of [[-20, -32], [5, -32], [-60, 0], [45, 0]]) {
      drawGlossWindow(ctx, wx, wy, 15, 20, 4);
    }
    drawGardenBushes(ctx, [[-62, 50, 12], [62, 50, 12]]);
  } else {
    // Sky Garden Royal Castle
    const wg = ctx.createLinearGradient(-74, -52, 74, 52);
    wg.addColorStop(0, '#FFFFFF');
    wg.addColorStop(1, '#F9E6F0');
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.roundRect(-74, -18, 148, 70, 8); ctx.fill(); ctx.stroke();
    for (const sx of [-58, 58]) {
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.roundRect(sx - 16, -42, 32, 94, 6); ctx.fill(); ctx.stroke();
      const sg = ctx.createLinearGradient(sx - 21, -78, sx + 21, -40);
      sg.addColorStop(0, '#A8C4FF');
      sg.addColorStop(1, '#5B80E0');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(sx - 21, -40); ctx.lineTo(sx, -78); ctx.lineTo(sx + 21, -40); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = wg;
    ctx.beginPath(); ctx.roundRect(-32, -52, 64, 104, 6); ctx.fill(); ctx.stroke();
    const cg = ctx.createLinearGradient(-40, -92, 40, -48);
    cg.addColorStop(0, '#FFB8D4');
    cg.addColorStop(1, '#E06B98');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.moveTo(-40, -48); ctx.lineTo(0, -92); ctx.lineTo(40, -48); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, -94, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath(); ctx.roundRect(-18, 14, 36, 38, [18, 18, 0, 0]); ctx.fill();
    drawGardenBushes(ctx, [[-64, 50, 12], [64, 50, 12]]);
  }

  ctx.restore();
}

export function getFurnitureBadgeGlyph(iconId) {
  const map = {
    plant: '화분',
    bear: '곰',
    lamp: '별',
    cushion: '쿠션',
    chest: '상자',
    fridge: '냉장고',
    cattower: '캣타워',
    telescope: '망원경',
    unicorn: '목마',
    bed: '침대',
    bunk: '2층침대',
    canopy: '캐노피',
    sofa: '소파',
    lsofa: '코너',
    desk: '책상',
    fish: '어항',
    book: '책장',
    teatable: '티테이블',
    playtent: '텐트',
    arcade: '게임기',
    fireplace: '벽난로',
    piano: '피아노',
    table: '식탁',
    train: '기차',
    kitchen: '주방',
    pool: '수영장',
    pond: '연못',
    rug: '러그',
    fountain: '분수'
  };
  return map[iconId] || '가구';
}
