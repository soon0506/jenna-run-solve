// Storybook exterior house illustrations (Tent -> Log Cabin -> 2-Story House -> Grand Mansion)
// plus mini furniture icons for the Battleship Room Grid

export function drawHouseExterior(ctx, x, y, scale, tier = 0, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft lawn shadow
  ctx.fillStyle = 'rgba(54, 96, 36, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 56, 72, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  if (tier === 0) {
    // Tier 0: Cozy Camping Tent!
    ctx.fillStyle = '#F5B841';
    ctx.strokeStyle = '#8F5D14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(62, 50);
    ctx.lineTo(-62, 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Accent stripe
    ctx.fillStyle = '#FFF3CE';
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(30, 50);
    ctx.lineTo(-30, 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tent entrance flap
    ctx.fillStyle = '#4A3828';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(19, 50);
    ctx.lineTo(-19, 50);
    ctx.closePath();
    ctx.fill();

    // Pennant flag
    ctx.strokeStyle = '#7A5126';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, -60);
    ctx.stroke();
    ctx.fillStyle = '#EE5C4D';
    const sway = Math.sin(time * 3) * 3;
    ctx.beginPath();
    ctx.moveTo(0, -60);
    ctx.lineTo(22, -52 + sway);
    ctx.lineTo(0, -45);
    ctx.closePath();
    ctx.fill();
  } else if (tier === 1) {
    // Tier 1: Cozy Log Cabin
    // Chimney smoke
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 2; i++) {
      const py = -62 - ((time * 18 + i * 16) % 28);
      ctx.beginPath();
      ctx.arc(32 + Math.sin(time * 2 + i) * 4, py, 6 + i * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8C5B3C';
    ctx.strokeStyle = '#52321C';
    ctx.lineWidth = 3;
    ctx.fillRect(24, -52, 16, 30);
    ctx.strokeRect(24, -52, 16, 30);

    // Walls
    ctx.fillStyle = '#C9935E';
    ctx.fillRect(-52, -8, 104, 60);
    ctx.strokeRect(-52, -8, 104, 60);
    // Log lines
    ctx.strokeStyle = '#A06D3E';
    ctx.lineWidth = 2;
    for (let ly = 6; ly < 48; ly += 12) {
      ctx.beginPath();
      ctx.moveTo(-50, ly);
      ctx.lineTo(50, ly);
      ctx.stroke();
    }
    // Roof
    ctx.fillStyle = '#D9663D';
    ctx.strokeStyle = '#803018';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-64, -4);
    ctx.lineTo(0, -52);
    ctx.lineTo(64, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Door & round window
    ctx.fillStyle = '#6E4226';
    ctx.beginPath();
    ctx.roundRect(-14, 14, 28, 38, [12, 12, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE482';
    ctx.beginPath();
    ctx.arc(8, 34, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFF4BE';
    ctx.strokeStyle = '#6E4226';
    ctx.beginPath();
    ctx.arc(0, -24, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (tier === 2) {
    // Tier 2: Red-Roof 2-Story Storybook House
    ctx.fillStyle = '#FFF6E3';
    ctx.strokeStyle = '#8F6A44';
    ctx.lineWidth = 3;
    ctx.fillRect(-58, -32, 116, 84);
    ctx.strokeRect(-58, -32, 116, 84);

    // Pitched red roof
    ctx.fillStyle = '#E04D45';
    ctx.strokeStyle = '#8C231D';
    ctx.beginPath();
    ctx.moveTo(-70, -26);
    ctx.lineTo(-42, -62);
    ctx.lineTo(42, -62);
    ctx.lineTo(70, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Windows (2 floors)
    ctx.fillStyle = '#A6E1FF';
    ctx.strokeStyle = '#755032';
    ctx.lineWidth = 2.4;
    for (const wx of [-36, 16]) {
      ctx.fillRect(wx, -20, 22, 22);
      ctx.strokeRect(wx, -20, 22, 22);
      ctx.fillRect(wx, 18, 20, 20);
      ctx.strokeRect(wx, 18, 20, 20);
    }
    // Door
    ctx.fillStyle = '#5CA866';
    ctx.beginPath();
    ctx.roundRect(-12, 16, 24, 36, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();
    // Flower boxes
    ctx.fillStyle = '#FF7E8A';
    ctx.beginPath();
    ctx.arc(-28, 40, 4, 0, Math.PI * 2);
    ctx.arc(-21, 40, 4, 0, Math.PI * 2);
    ctx.arc(23, 40, 4, 0, Math.PI * 2);
    ctx.arc(30, 40, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (tier === 3) {
    // Tier 3: Starlight Garden Grand Mansion
    ctx.fillStyle = '#FFF9EE';
    ctx.strokeStyle = '#9E7B42';
    ctx.lineWidth = 3;
    ctx.fillRect(-72, -16, 144, 68);
    ctx.strokeRect(-72, -16, 144, 68);
    ctx.fillRect(-38, -48, 76, 100);
    ctx.strokeRect(-38, -48, 76, 100);

    ctx.fillStyle = '#4B6DC7';
    ctx.strokeStyle = '#253978';
    ctx.beginPath();
    ctx.moveTo(-48, -44);
    ctx.lineTo(0, -82);
    ctx.lineTo(48, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillRect(-76, -24, 36, 12);
    ctx.strokeRect(-76, -24, 36, 12);
    ctx.fillRect(40, -24, 36, 12);
    ctx.strokeRect(40, -24, 36, 12);

    ctx.fillStyle = '#FFD447';
    ctx.strokeStyle = '#A87000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -84, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8F5A2B';
    ctx.beginPath();
    ctx.roundRect(-16, 12, 32, 40, [16, 16, 0, 0]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFE994';
    ctx.strokeStyle = '#75562B';
    for (const [wx, wy] of [[-18, -32], [4, -32], [-60, 0], [46, 0]]) {
      ctx.fillRect(wx, wy, 15, 20);
      ctx.strokeRect(wx, wy, 15, 20);
    }
  } else {
    // Tier 4: Sky Garden Royal Castle (하늘 정원 왕국 성!)
    ctx.fillStyle = '#FFF5F9';
    ctx.strokeStyle = '#B8849E';
    ctx.lineWidth = 2.6;
    ctx.fillRect(-74, -18, 148, 70);
    ctx.strokeRect(-74, -18, 148, 70);
    // Side spires
    for (const sx of [-58, 58]) {
      ctx.fillRect(sx - 16, -42, 32, 94);
      ctx.strokeRect(sx - 16, -42, 32, 94);
      ctx.fillStyle = '#84A8FF';
      ctx.beginPath();
      ctx.moveTo(sx - 21, -40);
      ctx.lineTo(sx, -78);
      ctx.lineTo(sx + 21, -40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFF5F9';
    }
    // Center royal tower
    ctx.fillRect(-32, -52, 64, 104);
    ctx.strokeRect(-32, -52, 64, 104);
    ctx.fillStyle = '#FF94BA';
    ctx.beginPath();
    ctx.moveTo(-40, -48);
    ctx.lineTo(0, -92);
    ctx.lineTo(40, -48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFD447';
    ctx.beginPath();
    ctx.arc(0, -94, 8, 0, Math.PI * 2);
    ctx.fill();
    // Grand arch gate
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.roundRect(-18, 14, 36, 38, [18, 18, 0, 0]);
    ctx.fill();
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
    bed: '침대',
    sofa: '소파',
    desk: '책상',
    fish: '어항',
    book: '책장',
    piano: '피아노',
    table: '식탁',
    train: '기차',
    lsofa: '코너',
    rug: '러그'
  };
  return map[iconId] || '가구';
}
