// Expanded Closet & Shop View (v4):
// 7 Scrollable Tabs: 헤어 (28) · 머리색 (24) · 눈 (14) · 표정 (14) · 옷 (34) · 소품 (22) · 점프효과 (12)
// Retina DPR crisp canvases + live bouncing Jump FX preview right inside the Closet!

import { getActiveProfile, buyOrEquipAvatarItem, setEyeColor } from '../state/store.js';
import { EYE_COLORS, CATEGORY_META } from '../data/catalog.js';
import { drawAvatarFront, drawAvatarBack } from '../render/avatarRenderer.js';
import { onSpriteLoad } from '../render/spriteAtlas.js';
import { resolveHairFill } from '../render/avatarHair.js';
import { createJumpEffectParticles, drawFxParticle, drawJumpEffectIcon } from '../render/jumpFx.js';
import { openCustomStudio } from './customStudioModal.js';
import { playTap, playBuy } from '../audio/sfx.js';
import { escapeHtml, showToast, setupRetinaCanvas } from './dom.js';

const SHOP_TABS = ['wig', 'hairColor', 'eyeStyle', 'expression', 'outfit', 'accessory', 'jumpEffect'];
let activeShopCat = 'wig';
let previewBack = false;
let shopRaf = null;
let shopSpriteUnsub = null;
let shopTime = 0;
let previewFxParticles = [];
let previewJumpPhase = 0;

export function stopShopAnimation() {
  if (shopRaf) {
    cancelAnimationFrame(shopRaf);
    shopRaf = null;
  }
  if (shopSpriteUnsub) {
    shopSpriteUnsub();
    shopSpriteUnsub = null;
  }
}

export function renderShopView(container) {
  stopShopAnimation();
  previewFxParticles = [];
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
        <small>${activeShopCat === 'jumpEffect' ? '점프효과 미리보기' : '코디 미리보기'}</small>
      </div>
      <button type="button" class="flip-pill-btn" id="btn-flip-avatar">앞/뒤 돌리기 ↻</button>
      <canvas id="shop-avatar-canvas" class="avatar-preview-canvas"></canvas>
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
          const btnLabel = equipped ? '착용 중' : owned ? (activeShopCat === 'jumpEffect' ? '적용하기' : '입기') : `${item.price}P`;
          const isCustomOwned = owned && ((activeShopCat === 'outfit' && item.id === 'custom_tee') || (activeShopCat === 'accessory' && item.id === 'custom_mask'));
          return `
            <div class="item-card ${equipped ? 'equipped' : ''}">
              <div class="item-thumb">
                ${
                  activeShopCat === 'hairColor'
                    ? `<canvas class="mini-swatch-canvas" data-hcid="${item.id}"></canvas>`
                    : activeShopCat === 'jumpEffect'
                      ? `<canvas class="mini-fx-canvas" data-fxid="${item.id}"></canvas>`
                      : `<canvas class="mini-item-canvas" data-cat="${activeShopCat}" data-id="${item.id}"></canvas>`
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
        showToast(`‘${item.name}’ 구매 완료! 바로 적용했어요.`);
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

  // Render Retina hair color swatches
  container.querySelectorAll('.mini-swatch-canvas').forEach((cv) => {
    const { ctx } = setupRetinaCanvas(cv, 68, 58);
    const hc = CATEGORY_META.hairColor.list.find((h) => h.id === cv.dataset.hcid);
    if (!hc) return;
    ctx.save();
    ctx.translate(34, 29);
    ctx.fillStyle = resolveHairFill(ctx, hc, -22, 44);
    ctx.strokeStyle = hc.shade || '#3C2A1E';
    ctx.lineWidth = 2.2;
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

  // Render Retina Jump FX mini previews
  container.querySelectorAll('.mini-fx-canvas').forEach((cv) => {
    const { ctx } = setupRetinaCanvas(cv, 68, 58);
    drawJumpEffectIcon(ctx, cv.dataset.fxid, 34, 30);
  });

  // Render Retina mini avatar thumbnails (aligned to 2.35-head proportions!)
  const drawMiniThumbs = () => {
    container.querySelectorAll('.mini-item-canvas').forEach((mini) => {
      const { ctx: mctx } = setupRetinaCanvas(mini, 68, 58);
      mctx.clearRect(0, 0, 68, 58);
      const cat = mini.dataset.cat;
      const itemId = mini.dataset.id;
      const previewAvatar = {
        ...profile,
        [CATEGORY_META[cat].equipKey]: itemId
      };
      if (cat === 'eyeStyle' || cat === 'expression') {
        previewAvatar.accessory = 'none';
        drawAvatarFront(mctx, 34, 30, 0.50, previewAvatar, { mood: 'happy' });
      } else if (cat === 'accessory' && ['backpack_blue', 'star_bag', 'angel_wings', 'butterfly_wings', 'mini_cape'].includes(itemId)) {
        drawAvatarBack(mctx, 34, 21, 0.28, previewAvatar, {});
      } else if (cat === 'outfit') {
        drawAvatarFront(mctx, 34, 19, 0.29, previewAvatar, { mood: 'happy' });
      } else {
        drawAvatarFront(mctx, 34, 31, 0.44, previewAvatar, { mood: 'happy' });
      }
    });
  };
  drawMiniThumbs();
  let thumbRedrawQueued = false;
  shopSpriteUnsub = onSpriteLoad(() => {
    if (thumbRedrawQueued || !document.body.contains(container)) return;
    thumbRedrawQueued = true;
    requestAnimationFrame(() => {
      thumbRedrawQueued = false;
      if (document.body.contains(container)) drawMiniThumbs();
    });
  });

  const mainCanvas = container.querySelector('#shop-avatar-canvas');
  container.querySelector('#btn-flip-avatar')?.addEventListener('click', () => {
    playTap();
    previewBack = !previewBack;
  });
  if (mainCanvas) {
    const { ctx } = setupRetinaCanvas(mainCanvas, 224, 244);
    mainCanvas.addEventListener('click', () => {
      playTap();
      if (activeShopCat === 'jumpEffect') {
        previewJumpPhase = 0.01;
        previewFxParticles.push(...createJumpEffectParticles(getActiveProfile().jumpEffect || 'none', 112, 206, 1.0));
      } else {
        previewBack = !previewBack;
      }
    });
    const loop = () => {
      if (!document.body.contains(mainCanvas)) {
        shopRaf = null;
        return;
      }
      shopTime += 0.032;
      ctx.clearRect(0, 0, 224, 244);
      const liveProfile = getActiveProfile();

      let jumpOffset = 0;
      let isJumpingNow = false;
      if (activeShopCat === 'jumpEffect') {
        const cycle = shopTime % 2.1;
        if (cycle < 0.05 && previewJumpPhase === 0) {
          previewJumpPhase = 1;
          previewFxParticles.push(...createJumpEffectParticles(liveProfile.jumpEffect || 'none', 112, 208, 0.95));
        } else if (cycle > 0.8) {
          previewJumpPhase = 0;
        }
        if (cycle < 0.65) {
          isJumpingNow = true;
          jumpOffset = -Math.sin((cycle / 0.65) * Math.PI) * 34;
        }
      }

      const bob = isJumpingNow ? jumpOffset : Math.sin(shopTime * 1.8) * 2.4;
      const previewJumpP = isJumpingNow ? Math.min(1, (shopTime % 2.1) / 0.65) : 0;
      if (previewBack || (activeShopCat === 'jumpEffect' && isJumpingNow)) {
        // Standing naturally in closet back-view, or showing live Mario Kart 360° spin-trick in Jump FX tab!
        drawAvatarBack(ctx, 112, 92 + bob, 1.02, liveProfile, {
          stride: 0,
          jumping: isJumpingNow,
          jumpProgress: previewJumpP,
          jumpDir: 1,
          time: shopTime
        });
      } else {
        drawAvatarFront(ctx, 112, 92, 1.02, liveProfile, {
          bob,
          blink: Math.sin(shopTime * 0.65) > 0.96,
          mood: isJumpingNow ? 'excited' : 'happy'
        });
      }

      // Update & draw live jump FX particles right inside the Closet!
      for (const pt of previewFxParticles) {
        pt.x += pt.vx * 0.016;
        pt.y += pt.vy * 0.016;
        pt.vy += (pt.shape === 'bubble' || pt.shape === 'cloud' ? -20 : 120) * 0.016;
        if (pt.vrot) pt.rot = (pt.rot || 0) + pt.vrot * 0.016;
        pt.life -= 0.016;
        drawFxParticle(ctx, pt);
      }
      previewFxParticles = previewFxParticles.filter((p) => p.life > 0);

      shopRaf = requestAnimationFrame(loop);
    };
    loop();
  }
}
