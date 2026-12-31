// Custom Art Studio Modal — Draw with 16x16 Pixels OR Free Brush, OR Upload a Photo!
// Used for both "풀페이스 커스텀 마스크" (mask) and "내가 그리는 티셔츠" (tee).

import { getActiveProfile, setCustomArt } from '../state/store.js';
import { playTap, playBuy } from '../audio/sfx.js';
import { openModal, closeModal, showToast } from './dom.js';

const PALETTE = [
  '#3C2A1E', '#FFFFFF', '#EE5D5A', '#FF9F43', '#FFD13B', '#58B35E',
  '#3DB3BE', '#4E9DE3', '#9C6BD6', '#F28AB0', '#F5CBA7', '#8D6E63'
];

export function openCustomStudio(kind = 'mask', onSaved = null) {
  const dlg = document.getElementById('dialog-custom-studio');
  const body = document.getElementById('custom-studio-body');
  if (!dlg || !body) return;

  const profile = getActiveProfile();
  const isMask = kind === 'mask';
  const existingData = isMask ? profile.customMaskData : profile.customTeeData;

  let mode = 'brush'; // brush | pixel
  let color = '#3C2A1E';
  let brushSize = 10;
  let isEraser = false;

  body.innerHTML = `
    <h1 id="studio-title" class="dialog-title">${isMask ? '풀페이스 마스크 만들기' : '나만의 티셔츠 그리기'}</h1>
    <p class="dialog-sub">${isMask ? '얼굴을 싹 덮는 마스크에 자유롭게 그리거나 사진을 넣어보세요!' : '티셔츠 앞면에 원하는 그림이나 사진을 쏙 넣어보세요!'}</p>

    <div class="studio-canvas-wrap ${isMask ? 'mask-guide' : 'tee-guide'}">
      <canvas id="studio-canvas" width="224" height="224" class="studio-canvas"></canvas>
    </div>

    <div class="sub-tabs" style="width:100%;">
      <button type="button" class="sub-tab-btn active" id="btn-studio-brush">자유 브러시</button>
      <button type="button" class="sub-tab-btn" id="btn-studio-pixel">픽셀 찍기 (16×16)</button>
    </div>

    <div class="studio-tools-row">
      <label class="toy-btn secondary small" style="cursor:pointer;">
        사진 불러오기
        <input type="file" id="input-studio-photo" accept="image/*" hidden>
      </label>
      <button type="button" class="toy-btn cream small" id="btn-studio-eraser">지우개</button>
      <button type="button" class="toy-btn cream small" id="btn-studio-clear">전체 지우기</button>
    </div>

    <div class="studio-palette" id="studio-palette">
      ${PALETTE.map(
        (c) => `<button type="button" class="color-dot-btn ${color === c ? 'active' : ''}" data-scol="${c}" style="background:${c};" aria-label="색상"></button>`
      ).join('')}
    </div>

    <div class="decision-actions">
      <button type="button" class="toy-btn primary big" id="btn-studio-save">저장하고 입기!</button>
      <button type="button" class="toy-btn cream big" id="btn-studio-cancel">닫기</button>
    </div>
  `;

  const canvas = body.querySelector('#studio-canvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Load previous drawing if available
  if (existingData) {
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.src = existingData;
  }

  let drawing = false;
  let lastPt = null;

  const getPos = (ev) => {
    const r = canvas.getBoundingClientRect();
    const scaleX = canvas.width / r.width;
    const scaleY = canvas.height / r.height;
    return {
      x: (ev.clientX - r.left) * scaleX,
      y: (ev.clientY - r.top) * scaleY
    };
  };

  const paintAt = (pt) => {
    ctx.fillStyle = isEraser ? '#FFFFFF' : color;
    ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
    if (mode === 'pixel') {
      const cell = canvas.width / 16;
      const gx = Math.floor(pt.x / cell) * cell;
      const gy = Math.floor(pt.y / cell) * cell;
      ctx.fillRect(gx, gy, cell, cell);
    } else {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = isEraser ? brushSize * 1.8 : brushSize;
      if (lastPt) {
        ctx.beginPath();
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, (isEraser ? brushSize * 0.9 : brushSize / 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drawing = true;
    const pt = getPos(e);
    lastPt = null;
    paintAt(pt);
    lastPt = pt;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    e.preventDefault();
    const pt = getPos(e);
    paintAt(pt);
    lastPt = pt;
  });
  const endDraw = () => {
    drawing = false;
    lastPt = null;
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  const btnBrush = body.querySelector('#btn-studio-brush');
  const btnPixel = body.querySelector('#btn-studio-pixel');
  const btnEraser = body.querySelector('#btn-studio-eraser');

  btnBrush?.addEventListener('click', () => {
    playTap();
    mode = 'brush';
    btnBrush.classList.add('active');
    btnPixel.classList.remove('active');
  });
  btnPixel?.addEventListener('click', () => {
    playTap();
    mode = 'pixel';
    btnPixel.classList.add('active');
    btnBrush.classList.remove('active');
  });

  btnEraser?.addEventListener('click', () => {
    playTap();
    isEraser = !isEraser;
    btnEraser.className = isEraser ? 'toy-btn amber small' : 'toy-btn cream small';
    btnEraser.textContent = isEraser ? '지우개 켜짐' : '지우개';
  });

  body.querySelector('#btn-studio-clear')?.addEventListener('click', () => {
    playTap();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  });

  body.querySelectorAll('[data-scol]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      color = btn.dataset.scol;
      isEraser = false;
      btnEraser.className = 'toy-btn cream small';
      btnEraser.textContent = '지우개';
      body.querySelectorAll('[data-scol]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  // Photo Upload -> center-crop onto canvas (user can keep doodling on top!)
  body.querySelector('#input-studio-photo')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, sx, sy, size, size, 0, 0, canvas.width, canvas.height);
        showToast('사진을 불러왔어요! 위에 덧그려도 돼요.');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

  body.querySelector('#btn-studio-save')?.addEventListener('click', () => {
    // Export compact 128x128 PNG data URL so localStorage stays super light
    const out = document.createElement('canvas');
    out.width = 128;
    out.height = 128;
    const octx = out.getContext('2d');
    octx.drawImage(canvas, 0, 0, 128, 128);
    const dataUrl = out.toDataURL('image/png', 0.85);
    setCustomArt(kind, dataUrl);
    playBuy();
    closeModal(dlg, 'saved');
    showToast(isMask ? '나만의 마스크 저장 완료! 바로 착용했어요.' : '나만의 티셔츠 저장 완료! 바로 입었어요.');
    onSaved?.();
  });

  body.querySelector('#btn-studio-cancel')?.addEventListener('click', () => {
    playTap();
    closeModal(dlg, 'cancel');
  });

  openModal(dlg);
}
