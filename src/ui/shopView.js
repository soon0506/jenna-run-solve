// Expanded Closet & Shop View (v2):
// 6 Scrollable Tabs: 헤어 (21) · 머리색 (19) · 눈 (10) · 표정 (10) · 옷 (25, 커스텀 티셔츠!) · 소품 (16, 풀페이스 마스크!)

import { getActiveProfile, buyOrEquipAvatarItem, setEyeColor } from '../state/store.js';
import { EYE_COLORS, CATEGORY_META } from '../data/catalog.js';
import { drawAvatarFront, drawAvatarBack } from '../render/avatarRenderer.js';
import { resolveHairFill } from '../render/avatarHair.js';
import { openCustomStudio } from './customStudioModal.js';
import { playTap, playBuy } from '../audio/sfx.js';
import { escapeHtml, showToast } from './dom.js';

const SHOP_TABS = ['wig', 'hairColor', 'eyeStyle', 'expression', 'outfit', 'accessory'];
let activeShopCat = 'wig';
let previewBack = false;
let shopRaf = null;
let shopTime = 0;

export function stopShopAnimation() {
  if (shopRaf) {
    cancelAnimationFrame(shopRaf);
    shopRaf = null;
  }
}

export function renderShopView(container) {
  stopShopAnimation();
  const profile = getActiveProfile();
  const meta = CATEGORY_META[activeShopCat] || CATEGORY_META.wig;
  const list = meta.list;
  const ownedSet = new Set(profile[meta.ownedKey] || []);
  const equippedId = profile[meta.equipKey];

  const hasMask = profile.ownedAccessories.includes('custom_mask');
  const hasTee = profile.ownedOutfits.includes('custom_tee');

  container.innerHTML = `
    <div class="paper-card avatar-stage-card">
      <div class="section-label" style="width:100%; margin-bottom:0;">
        <span>${escapeHtml(profile.name)}의 옷장</span>
        <small>코디 미리보기</small>
      </div>
      <button type="button" class="flip-pill-btn" id="btn-flip-avatar">앞/뒤 돌리기 ↻</button>
      <canvas id="shop-avatar-canvas" class="avatar-preview-canvas" width="224" height="224"></canvas>
      <div class="eye-color-row" aria-label="눈동자 색깔">
        <span style="font-size:12px; color:var(--ink-soft); font-weight:700;">눈 색깔</span>
        ${EYE_COLORS.map(
          (ec) => `
            <button type="button" class="eye-swatch ${profile.eyeColor === ec.id ? 'active' : ''}" data-eye="${ec.id}" style="background:${ec.color};" title="${ec.label}" aria-label="${ec.label}"></button>`
        ).join('')}
      </div>
      ${
        hasMask || hasTee
          ? `<div class="gift-action-row" style="margin-top:4px;">
              ${hasMask ? `<button type="button" class="toy-btn coral small" id="btn-stage-edit-mask">마스크 그리기/사진</button>` : ''}
              ${hasTee ? `<button type="button" class="toy-btn secondary small" id="btn-stage-edit-tee">티셔츠 그리기/사진</button>` : ''}
            </div>`
          : ''
      }
    </div>

    <div class="sub-tabs scrollable" role="tablist">
      ${SHOP_TABS.map((cat) => {
        const m = CATEGORY_META[cat];
        const ownedCount = (profile[m.ownedKey] || []).length;
        return `<button type="button" class="sub-tab-btn ${activeShopCat === cat ? 'active' : ''}" data-cat="${cat}">
          ${m.label} (${ownedCount}/${m.list.length})
        </button>`;
      }).join('')}
    </div>

    <div class="catalog-grid">
      ${list
        .map((item) => {
          const owned = ownedSet.has(item.id);
          const equipped = equippedId === item.id;
          const btnClass = equipped ? 'cream' : owned ? 'secondary' : 'amber';
          const btnLabel = equipped ? '착용 중' : owned ? '입기' : `${item.price}P`;
          const isCustomOwned = owned && ((activeShopCat === 'outfit' && item.id === 'custom_tee') || (activeShopCat === 'accessory' && item.id === 'custom_mask'));
          return `
            <div class="item-card ${equipped ? 'equipped' : ''}">
              <div class="item-thumb">
                ${
                  activeShopCat === 'hairColor'
                    ? `<canvas class="mini-swatch-canvas" width="68" height="58" data-hcid="${item.id}"></canvas>`
                    : `<canvas class="mini-item-canvas" width="68" height="58" data-cat="${activeShopCat}" data-id="${item.id}"></canvas>`
                }
              </div>
              <div class="item-name">${escapeHtml(item.name)}</div>
              <div class="item-sub">${escapeHtml(item.tag || '')}</div>
              <button type="button" class="toy-btn ${btnClass} small" style="width:100%;" data-buy-id="${item.id}" ${equipped ? 'disabled' : ''}>
                ${btnLabel}
              </button>
              ${
                isCustomOwned
                  ? `<button type="button" class="toy-btn coral small" style="width:100%; font-size:12.5px;" data-open-studio="${activeShopCat === 'accessory' ? 'mask' : 'tee'}">그리기 / 사진</button>`
                  : ''
              }
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  container.querySelectorAll('[data-eye]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      setEyeColor(btn.dataset.eye);
      renderShopView(container);
    });
  });

  container.querySelectorAll('[data-cat]').forEach((btn) => {
    if (!btn.classList.contains('sub-tab-btn')) return;
    btn.addEventListener('click', () => {
      playTap();
      activeShopCat = btn.dataset.cat;
      renderShopView(container);
    });
  });

  container.querySelector('#btn-stage-edit-mask')?.addEventListener('click', () => {
    playTap();
    openCustomStudio('mask', () => renderShopView(container));
  });
  container.querySelector('#btn-stage-edit-tee')?.addEventListener('click', () => {
    playTap();
    openCustomStudio('tee', () => renderShopView(container));
  });

  container.querySelectorAll('[data-open-studio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      openCustomStudio(btn.dataset.openStudio, () => renderShopView(container));
    });
  });

  container.querySelectorAll('[data-buy-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.buyId;
      const item = list.find((it) => it.id === id);
      if (!item) return;
      const res = buyOrEquipAvatarItem(activeShopCat, item);
      if (res.status === 'insufficient') {
        showToast(`포인트가 ${item.price - profile.points}P 부족해요!`);
        return;
      }
      if (res.status === 'bought') {
        playBuy();
        showToast(`‘${item.name}’ 구매 완료! 바로 착용했어요.`);
        // Prompt custom drawing studio immediately when buying custom mask or custom tee!
        if ((activeShopCat === 'accessory' && id === 'custom_mask') || (activeShopCat === 'outfit' && id === 'custom_tee')) {
          renderShopView(container);
          openCustomStudio(id === 'custom_mask' ? 'mask' : 'tee', () => renderShopView(container));
          return;
        }
      } else {
        playTap();
        showToast(`‘${item.name}’ 적용!`);
      }
      renderShopView(container);
    });
  });

  // Render hair color swatches
  container.querySelectorAll('.mini-swatch-canvas').forEach((cv) => {
    const ctx = cv.getContext('2d');
    const hc = CATEGORY_META.hairColor.list.find((h) => h.id === cv.dataset.hcid);
    if (!hc) return;
    ctx.save();
    ctx.translate(34, 29);
    ctx.fillStyle = resolveHairFill(ctx, hc, -22, 44);
    ctx.strokeStyle = hc.shade || '#3C2A1E';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hc.shine || 'rgba(255,255,255,0.6)';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(-6, -8, 8, 3.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Render mini avatar thumbnails
  container.querySelectorAll('.mini-item-canvas').forEach((mini) => {
    const mctx = mini.getContext('2d');
    const cat = mini.dataset.cat;
    const itemId = mini.dataset.id;
    const previewAvatar = {
      ...profile,
      [CATEGORY_META[cat].equipKey]: itemId
    };
    if (cat === 'eyeStyle' || cat === 'expression') {
      previewAvatar.accessory = 'none'; // show face clearly for eye/expression previews!
      drawAvatarFront(mctx, 34, 34, 0.54, previewAvatar, { mood: 'happy' });
    } else if (cat === 'accessory' && ['backpack_blue', 'angel_wings', 'mini_cape'].includes(itemId)) {
      drawAvatarBack(mctx, 34, 24, 0.34, previewAvatar, {});
    } else if (cat === 'outfit') {
      drawAvatarFront(mctx, 34, 14, 0.42, previewAvatar, { mood: 'happy' });
    } else {
      drawAvatarFront(mctx, 34, 34, 0.46, previewAvatar, { mood: 'happy' });
    }
  });

  const mainCanvas = container.querySelector('#shop-avatar-canvas');
  container.querySelector('#btn-flip-avatar')?.addEventListener('click', () => {
    playTap();
    previewBack = !previewBack;
  });
  if (mainCanvas) {
    mainCanvas.addEventListener('click', () => {
      playTap();
      previewBack = !previewBack;
    });
    const ctx = mainCanvas.getContext('2d');
    const loop = () => {
      if (!document.body.contains(mainCanvas)) {
        shopRaf = null;
        return;
      }
      shopTime += 0.04;
      ctx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
      const bob = Math.sin(shopTime * 1.8) * 3;
      if (previewBack) {
        drawAvatarBack(ctx, 112, 86, 1.38, profile, { stride: shopTime * 2.1, time: shopTime });
      } else {
        drawAvatarFront(ctx, 112, 84, 1.38, profile, {
          bob,
          blink: Math.sin(shopTime * 0.65) > 0.96,
          mood: 'happy'
        });
      }
      shopRaf = requestAnimationFrame(loop);
    };
    loop();
  }
}
