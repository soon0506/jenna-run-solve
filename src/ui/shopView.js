// Closet & Shop View — Live rotatable Front <-> Back avatar preview, Eye colors, Wigs / Outfits / Accessories

import { getActiveProfile, buyOrEquipAvatarItem, setEyeColor } from '../state/store.js';
import { EYE_COLORS, WIGS, OUTFITS, ACCESSORIES } from '../data/catalog.js';
import { drawAvatarFront, drawAvatarBack } from '../render/avatarRenderer.js';
import { playTap, playBuy } from '../audio/sfx.js';
import { escapeHtml, showToast } from './dom.js';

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

  const list =
    activeShopCat === 'wig' ? WIGS : activeShopCat === 'outfit' ? OUTFITS : ACCESSORIES;
  const ownedSet = new Set(
    activeShopCat === 'wig'
      ? profile.ownedWigs
      : activeShopCat === 'outfit'
        ? profile.ownedOutfits
        : profile.ownedAccessories
  );
  const equippedId = profile[activeShopCat];

  container.innerHTML = `
    <div class="paper-card avatar-stage-card">
      <div class="section-label" style="width:100%; margin-bottom:0;">
        <span>${escapeHtml(profile.name)}의 옷장</span>
        <small>캐릭터를 톡 눌러 앞/뒤 보기</small>
      </div>
      <canvas id="shop-avatar-canvas" class="avatar-preview-canvas" width="210" height="210"></canvas>
      <div class="eye-color-row" aria-label="눈동자 색깔">
        <span style="font-size:12.5px; color:var(--ink-soft); font-weight:700;">눈 색깔</span>
        ${EYE_COLORS.map(
          (ec) => `
            <button type="button" class="eye-swatch ${profile.eyeColor === ec.id ? 'active' : ''}" data-eye="${ec.id}" style="background:${ec.color};" title="${ec.label}" aria-label="${ec.label}"></button>`
        ).join('')}
      </div>
    </div>

    <div class="sub-tabs" role="tablist">
      <button type="button" class="sub-tab-btn ${activeShopCat === 'wig' ? 'active' : ''}" data-cat="wig">가발 (${profile.ownedWigs.length}/${WIGS.length})</button>
      <button type="button" class="sub-tab-btn ${activeShopCat === 'outfit' ? 'active' : ''}" data-cat="outfit">옷 (${profile.ownedOutfits.length}/${OUTFITS.length})</button>
      <button type="button" class="sub-tab-btn ${activeShopCat === 'accessory' ? 'active' : ''}" data-cat="accessory">소품 (${profile.ownedAccessories.length}/${ACCESSORIES.length})</button>
    </div>

    <div class="catalog-grid">
      ${list
        .map((item) => {
          const owned = ownedSet.has(item.id);
          const equipped = equippedId === item.id;
          const btnClass = equipped ? 'cream' : owned ? 'secondary' : 'amber';
          const btnLabel = equipped ? '착용 중' : owned ? '입기' : `${item.price}P`;
          return `
            <div class="item-card ${equipped ? 'equipped' : ''}">
              <div class="item-thumb">
                <canvas class="mini-item-canvas" width="68" height="58" data-cat="${activeShopCat}" data-id="${item.id}"></canvas>
              </div>
              <div class="item-name">${escapeHtml(item.name)}</div>
              <div class="item-sub">${escapeHtml(item.tag || '')}</div>
              <button type="button" class="toy-btn ${btnClass} small" style="width:100%;" data-buy-id="${item.id}" ${equipped ? 'disabled' : ''}>
                ${btnLabel}
              </button>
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
      } else {
        playTap();
        showToast(`‘${item.name}’ 착용!`);
      }
      renderShopView(container);
    });
  });

  // Render mini thumbnails using live avatarRenderer preview so every item looks authentic
  container.querySelectorAll('.mini-item-canvas').forEach((mini) => {
    const mctx = mini.getContext('2d');
    const previewAvatar = {
      ...profile,
      [mini.dataset.cat]: mini.dataset.id
    };
    const isBackAcc = mini.dataset.cat === 'accessory' && (mini.dataset.id === 'backpack_blue' || mini.dataset.id === 'angel_wings');
    if (isBackAcc) {
      drawAvatarBack(mctx, 34, 24, 0.34, previewAvatar, {});
    } else if (mini.dataset.cat === 'outfit') {
      drawAvatarFront(mctx, 34, 14, 0.42, previewAvatar, { mood: 'happy' });
    } else {
      drawAvatarFront(mctx, 34, 34, 0.46, previewAvatar, { mood: 'happy' });
    }
  });

  // Main live preview canvas
  const mainCanvas = container.querySelector('#shop-avatar-canvas');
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
        drawAvatarBack(ctx, 105, 86, 1.32, profile, { stride: shopTime * 2.1 });
      } else {
        drawAvatarFront(ctx, 105, 84, 1.32, profile, {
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
