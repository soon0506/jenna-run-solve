// House View (v4): Illustrated Cozy Room Studio!
// Sub-tab 1: 방 꾸미기 (Live Retina Room Canvas, wallpapers/floorings, animated avatar, furniture thumbnails)
// Sub-tab 2: 인테리어 상점 (가구 30 · 벽지 12 · 바닥재 12 — real Canvas previews!)
// Sub-tab 3: 보물찾기 (배틀쉽) — Multi-profile sibling house OR Solo Friend Yeoul's house!

import {
  getActiveProfile,
  getOtherProfiles,
  getSiblingProfile,
  getSoloFriendHouse,
  buyFurniture,
  buyOrEquipHouseStyle,
  upgradeHouse,
  placeFurnitureInHouse,
  removeFurnitureFromHouse,
  addPoints,
  addPointsToProfile,
  addRadarTickets,
  getFurnitureMeta
} from '../state/store.js';
import {
  FURNITURE,
  WALLPAPERS,
  FLOORINGS,
  HOUSE_TIERS,
  getHouseTier,
  getOccupiedMap,
  getPlacedCells,
  minManhattanDistance
} from '../data/catalog.js';
import { computeRoomCoziness } from '../data/houseCatalog.js';
import { drawHouseExterior, getFurnitureBadgeGlyph } from '../render/houseRenderer.js';
import { getSprite, onSpriteLoad } from '../render/spriteAtlas.js';
import {
  drawRoomScene,
  drawFurnitureThumbnail,
  drawRoomWallpaper,
  drawRoomFlooring
} from '../render/furnitureArt.js';
import { playTap, playBuy, playRadarPing, playVictory } from '../audio/sfx.js';
import { escapeHtml, showToast, setupRetinaCanvas } from './dom.js';

let activeHouseSub = 'decor'; // decor | shop | battle
let activeShopFilter = 'furniture'; // furniture | wallpaper | flooring
let selectedFurnId = 'plant_small';
let placeRot = 0;
let showAvatarInRoom = true;
let roomRaf = null;
let roomTime = 0;
let lastRoomRect = null;

// Battleship session state
let battle = null;

export function stopHouseAnimation() {
  if (roomRaf) {
    cancelAnimationFrame(roomRaf);
    roomRaf = null;
  }
}

export function setHouseViewMode(subTab, preselectFurnId = null) {
  activeHouseSub = subTab;
  if (preselectFurnId) selectedFurnId = preselectFurnId;
}

export function renderHouseView(container) {
  stopHouseAnimation();
  const profile = getActiveProfile();
  const sibling = getSiblingProfile();
  const tier = getHouseTier(profile.houseTier);
  const nextTier = profile.houseTier < 4 ? HOUSE_TIERS[profile.houseTier + 1] : null;
  const coz = computeRoomCoziness(profile);

  container.innerHTML = `
    <div class="paper-card house-hero-card">
      <canvas id="house-ext-canvas" class="house-ext-canvas"></canvas>
      <div class="house-hero-info">
        <h2>${escapeHtml(profile.name)}의 ${escapeHtml(tier.name)}</h2>
        <div class="coziness-row">
          <span class="coziness-pill">♥ 아늑함 ${coz.score}점</span>
          <span class="coziness-rank">${escapeHtml(coz.rank)}</span>
        </div>
        ${
          nextTier
            ? `<button type="button" class="toy-btn amber small" id="btn-house-upgrade">
                 ${escapeHtml(nextTier.name)} (${nextTier.gridSize}×${nextTier.gridSize}) · ${nextTier.price}P
               </button>`
            : `<span class="chip">최고 등급 왕국 성 완성!</span>`
        }
      </div>
    </div>

    <div class="sub-tabs" role="tablist">
      <button type="button" class="sub-tab-btn ${activeHouseSub === 'decor' ? 'active' : ''}" data-hsub="decor">방 꾸미기</button>
      <button type="button" class="sub-tab-btn ${activeHouseSub === 'shop' ? 'active' : ''}" data-hsub="shop">인테리어 상점</button>
      <button type="button" class="sub-tab-btn ${activeHouseSub === 'battle' ? 'active' : ''}" data-hsub="battle">보물찾기</button>
    </div>

    <div id="house-sub-body"></div>
  `;

  const extCanvas = container.querySelector('#house-ext-canvas');
  if (extCanvas) {
    const paintHouseExt = () => {
      if (!extCanvas.isConnected) return;
      const { ctx } = setupRetinaCanvas(extCanvas, 112, 96);
      ctx.clearRect(0, 0, 112, 96);
      drawHouseExterior(ctx, 56, 54, 0.64, profile.houseTier, 0);
    };
    paintHouseExt();
    const hKey = `house_${Math.max(0, Math.min(4, profile.houseTier || 0))}`;
    if (!getSprite(hKey)) {
      const off = onSpriteLoad((k) => {
        if (k === hKey) {
          paintHouseExt();
          off();
        }
      });
    }
  }

  container.querySelector('#btn-house-upgrade')?.addEventListener('click', () => {
    const res = upgradeHouse();
    if (res.status === 'insufficient') {
      showToast(`집을 키우려면 ${nextTier.price - profile.points}P가 더 필요해요!`);
      return;
    }
    if (res.status === 'upgraded') {
      playVictory();
      showToast(`축하해요! ${res.tier.name}으로 넓어졌어요!`);
      renderHouseView(container);
    }
  });

  container.querySelectorAll('[data-hsub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      activeHouseSub = btn.dataset.hsub;
      renderHouseView(container);
    });
  });

  const body = container.querySelector('#house-sub-body');
  if (activeHouseSub === 'decor') {
    renderDecorSub(body, profile, tier);
  } else if (activeHouseSub === 'shop') {
    renderInteriorShopSub(body, profile);
  } else {
    renderBattleSub(body, profile, sibling);
  }
}

function renderDecorSub(body, profile, tier) {
  stopHouseAnimation();
  const ownedFurn = FURNITURE.filter((f) => profile.ownedFurniture.includes(f.id));
  const ownedWalls = WALLPAPERS.filter((w) => profile.ownedWallpapers.includes(w.id));
  const ownedFloors = FLOORINGS.filter((fl) => profile.ownedFloorings.includes(fl.id));

  if (!profile.ownedFurniture.includes(selectedFurnId) && ownedFurn.length > 0) {
    selectedFurnId = ownedFurn[0].id;
  }

  body.innerHTML = `
    <div class="paper-card room-studio-card">
      <div class="room-studio-toolbar">
        <span class="room-grid-title">우리 방 (${tier.gridSize}×${tier.gridSize})</span>
        <div class="room-toolbar-btns">
          <button type="button" class="toy-btn cream small" id="btn-toggle-room-avatar">${showAvatarInRoom ? '캐릭터 숨기기' : '내 캐릭터 구경'}</button>
          <button type="button" class="toy-btn cream small" id="btn-rotate-furn">돌리기 (${placeRot * 90}°)</button>
        </div>
      </div>

      <canvas id="room-studio-canvas" class="room-studio-canvas"></canvas>
      <p class="tiny-hint" style="margin-top:2px;">아래 가구를 고르고 빈 바닥을 톡 누르면 놓여요! 놓인 가구를 다시 누르면 치울 수 있어요.</p>

      <div class="room-strip-label">보유 가구 (${ownedFurn.length}/${FURNITURE.length})</div>
      <div class="furniture-strip">
        ${ownedFurn
          .map((f) => {
            const isPlaced = profile.placedFurniture.some((p) => p.id === f.id);
            return `
              <button type="button" class="furn-thumb-chip ${selectedFurnId === f.id ? 'active' : ''}" data-select-furn="${f.id}">
                <canvas class="furn-mini-canvas" data-furn-id="${f.id}" data-w="54" data-h="44"></canvas>
                <span class="furn-name">${escapeHtml(f.name)}</span>
                <span class="furn-size">${f.shapeLabel}${isPlaced ? ' · 배치됨' : ''}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      <div class="room-strip-label">벽지 바꾸기 (${ownedWalls.length}/${WALLPAPERS.length})</div>
      <div class="furniture-strip">
        ${ownedWalls
          .map(
            (wp) => `
              <button type="button" class="style-swatch-chip ${profile.wallpaper === wp.id ? 'active' : ''}" data-quick-wall="${wp.id}">
                <canvas class="style-mini-canvas" data-wall-id="${wp.id}" data-w="58" data-h="34"></canvas>
                <span class="furn-name">${escapeHtml(wp.name.replace(' 벽지', ''))}</span>
              </button>`
          )
          .join('')}
      </div>

      <div class="room-strip-label">바닥재 바꾸기 (${ownedFloors.length}/${FLOORINGS.length})</div>
      <div class="furniture-strip">
        ${ownedFloors
          .map(
            (fl) => `
              <button type="button" class="style-swatch-chip ${profile.flooring === fl.id ? 'active' : ''}" data-quick-floor="${fl.id}">
                <canvas class="style-mini-canvas" data-floor-id="${fl.id}" data-w="58" data-h="34"></canvas>
                <span class="furn-name">${escapeHtml(fl.name.replace(' 바닥', ''))}</span>
              </button>`
          )
          .join('')}
      </div>
    </div>
  `;

  // Paint furniture thumbnails
  body.querySelectorAll('.furn-mini-canvas').forEach((cv) => {
    const meta = FURNITURE.find((f) => f.id === cv.dataset.furnId);
    if (meta) drawFurnitureThumbnail(cv, meta);
  });

  // Paint wallpaper mini swatches
  body.querySelectorAll('[data-wall-id]').forEach((cv) => {
    const { ctx } = setupRetinaCanvas(cv, 58, 34);
    drawRoomWallpaper(ctx, 0, 0, 58, 34, cv.dataset.wallId, 0, false);
  });

  // Paint flooring mini swatches
  body.querySelectorAll('[data-floor-id]').forEach((cv) => {
    const { ctx } = setupRetinaCanvas(cv, 58, 34);
    drawRoomFlooring(ctx, 0, 0, 58, 3, cv.dataset.floorId);
  });

  // Wire toolbar controls
  body.querySelector('#btn-rotate-furn')?.addEventListener('click', () => {
    playTap();
    placeRot = (placeRot + 1) % 4;
    renderDecorSub(body, getActiveProfile(), getHouseTier(getActiveProfile().houseTier));
  });

  body.querySelector('#btn-toggle-room-avatar')?.addEventListener('click', () => {
    playTap();
    showAvatarInRoom = !showAvatarInRoom;
    body.querySelector('#btn-toggle-room-avatar').textContent = showAvatarInRoom ? '캐릭터 숨기기' : '내 캐릭터 구경';
  });

  body.querySelectorAll('[data-select-furn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      selectedFurnId = btn.dataset.selectFurn;
      body.querySelectorAll('[data-select-furn]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  body.querySelectorAll('[data-quick-wall]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      const wp = WALLPAPERS.find((w) => w.id === btn.dataset.quickWall);
      if (wp) {
        buyOrEquipHouseStyle('wallpaper', wp);
        renderHouseView(body.closest('#view-house'));
      }
    });
  });

  body.querySelectorAll('[data-quick-floor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      const fl = FLOORINGS.find((f) => f.id === btn.dataset.quickFloor);
      if (fl) {
        buyOrEquipHouseStyle('flooring', fl);
        renderHouseView(body.closest('#view-house'));
      }
    });
  });

  // Live animated Retina Room Canvas (compact 304×368 so thumbnail strip peeks above the fold!)
  const canvas = body.querySelector('#room-studio-canvas');
  if (canvas) {
    const cssW = 304;
    const cssH = 368;
    setupRetinaCanvas(canvas, cssW, cssH);

    const loop = () => {
      if (!document.body.contains(canvas)) {
        roomRaf = null;
        return;
      }
      roomTime += 0.032;
      const liveProfile = getActiveProfile();
      const liveTier = getHouseTier(liveProfile.houseTier);
      lastRoomRect = drawRoomScene(canvas, liveProfile, liveTier.gridSize, {
        width: cssW,
        height: cssH,
        time: roomTime,
        showAvatar: showAvatarInRoom
      });
      roomRaf = requestAnimationFrame(loop);
    };
    loop();

    canvas.addEventListener('click', (e) => {
      if (!lastRoomRect) return;
      const rect = canvas.getBoundingClientRect();
      const sx = (e.clientX - rect.left) * (cssW / rect.width);
      const sy = (e.clientY - rect.top) * (cssH / rect.height);
      const { floorX, floorY, floorSize, cell } = lastRoomRect;
      if (sx < floorX || sx > floorX + floorSize || sy < floorY || sy > floorY + floorSize) return;
      const gx = Math.floor((sx - floorX) / cell);
      const gy = Math.floor((sy - floorY) / cell);
      const p = getActiveProfile();
      const occ = getOccupiedMap(p.placedFurniture);
      const hit = occ.get(`${gx},${gy}`);
      if (hit) {
        playTap();
        removeFurnitureFromHouse(hit.uid);
        const meta = getFurnitureMeta(hit.id);
        showToast(`‘${meta?.name || '가구'}’을(를) 치웠어요.`);
        renderHouseView(body.closest('#view-house'));
        return;
      }
      const ok = placeFurnitureInHouse(selectedFurnId, gx, gy, placeRot);
      if (!ok) {
        showToast('여긴 자리가 부족해요! 돌리기를 눌러보거나 다른 칸을 눌러보세요.');
        return;
      }
      playTap();
      const meta = getFurnitureMeta(selectedFurnId);
      showToast(`‘${meta?.name || '가구'}’ 배치 완료!`);
      renderHouseView(body.closest('#view-house'));
    });
  }
}

function renderInteriorShopSub(body, profile) {
  stopHouseAnimation();
  const ownedFurnCount = profile.ownedFurniture.length;
  const ownedWpCount = profile.ownedWallpapers.length;
  const ownedFlCount = profile.ownedFloorings.length;

  let cardsHtml = '';
  if (activeShopFilter === 'furniture') {
    cardsHtml = FURNITURE.map((f) => {
      const owned = profile.ownedFurniture.includes(f.id);
      const placed = profile.placedFurniture.some((p) => p.id === f.id);
      return `
        <div class="item-card ${placed ? 'equipped' : ''}">
          <div class="item-thumb">
            <canvas class="shop-furn-canvas" data-furn-id="${f.id}" data-w="68" data-h="54"></canvas>
          </div>
          <div class="item-name">${escapeHtml(f.name)}</div>
          <div class="item-sub">${escapeHtml(f.shapeLabel)} · ♥ +${f.coziness}</div>
          <button type="button" class="toy-btn ${owned ? 'secondary' : 'amber'} small" style="width:100%;" data-shop-furn="${f.id}">
            ${owned ? (placed ? '방에 놓기/이동' : '방에 놓기') : `${f.price}P`}
          </button>
        </div>`;
    }).join('');
  } else if (activeShopFilter === 'wallpaper') {
    cardsHtml = WALLPAPERS.map((wp) => {
      const owned = profile.ownedWallpapers.includes(wp.id);
      const equipped = profile.wallpaper === wp.id;
      return `
        <div class="item-card ${equipped ? 'equipped' : ''}">
          <div class="item-thumb" style="padding:3px;">
            <canvas class="shop-wall-canvas" data-wall-id="${wp.id}"></canvas>
          </div>
          <div class="item-name">${escapeHtml(wp.name)}</div>
          <div class="item-sub">${escapeHtml(wp.tag)} · ♥ +${wp.coziness}</div>
          <button type="button" class="toy-btn ${equipped ? 'cream' : owned ? 'secondary' : 'amber'} small" style="width:100%;" data-shop-wall="${wp.id}" ${equipped ? 'disabled' : ''}>
            ${equipped ? '적용 중' : owned ? '적용하기' : `${wp.price}P`}
          </button>
        </div>`;
    }).join('');
  } else {
    cardsHtml = FLOORINGS.map((fl) => {
      const owned = profile.ownedFloorings.includes(fl.id);
      const equipped = profile.flooring === fl.id;
      return `
        <div class="item-card ${equipped ? 'equipped' : ''}">
          <div class="item-thumb" style="padding:3px;">
            <canvas class="shop-floor-canvas" data-floor-id="${fl.id}"></canvas>
          </div>
          <div class="item-name">${escapeHtml(fl.name)}</div>
          <div class="item-sub">${escapeHtml(fl.tag)} · ♥ +${fl.coziness}</div>
          <button type="button" class="toy-btn ${equipped ? 'cream' : owned ? 'secondary' : 'amber'} small" style="width:100%;" data-shop-floor="${fl.id}" ${equipped ? 'disabled' : ''}>
            ${equipped ? '적용 중' : owned ? '적용하기' : `${fl.price}P`}
          </button>
        </div>`;
    }).join('');
  }

  body.innerHTML = `
    <div class="paper-card" style="padding:10px;">
      <div class="chip-row" style="justify-content:center;">
        <button type="button" class="choice-chip ${activeShopFilter === 'furniture' ? 'active' : ''}" data-ifilter="furniture">가구 (${ownedFurnCount}/${FURNITURE.length})</button>
        <button type="button" class="choice-chip ${activeShopFilter === 'wallpaper' ? 'active' : ''}" data-ifilter="wallpaper">벽지 (${ownedWpCount}/${WALLPAPERS.length})</button>
        <button type="button" class="choice-chip ${activeShopFilter === 'flooring' ? 'active' : ''}" data-ifilter="flooring">바닥재 (${ownedFlCount}/${FLOORINGS.length})</button>
      </div>
    </div>
    <div class="catalog-grid">${cardsHtml}</div>
  `;

  body.querySelectorAll('.shop-furn-canvas').forEach((cv) => {
    const meta = FURNITURE.find((f) => f.id === cv.dataset.furnId);
    if (meta) drawFurnitureThumbnail(cv, meta);
  });
  body.querySelectorAll('.shop-wall-canvas').forEach((cv) => {
    const { ctx } = setupRetinaCanvas(cv, 64, 52);
    drawRoomWallpaper(ctx, 0, 0, 64, 52, cv.dataset.wallId, 0, false);
  });
  body.querySelectorAll('.shop-floor-canvas').forEach((cv) => {
    const { ctx } = setupRetinaCanvas(cv, 64, 52);
    drawRoomFlooring(ctx, 0, 0, 64, 3, cv.dataset.floorId);
  });

  body.querySelectorAll('[data-ifilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      activeShopFilter = btn.dataset.ifilter;
      renderInteriorShopSub(body, getActiveProfile());
    });
  });

  body.querySelectorAll('[data-shop-furn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = FURNITURE.find((it) => it.id === btn.dataset.shopFurn);
      if (!f) return;
      if (profile.ownedFurniture.includes(f.id)) {
        playTap();
        selectedFurnId = f.id;
        activeHouseSub = 'decor';
        renderHouseView(body.closest('#view-house'));
        return;
      }
      const res = buyFurniture(f);
      if (res.status === 'insufficient') {
        showToast(`포인트가 ${f.price - profile.points}P 부족해요!`);
        return;
      }
      playBuy();
      selectedFurnId = f.id;
      activeHouseSub = 'decor';
      showToast(`‘${f.name}’ 구매! 빈 바닥을 눌러 놓아보세요.`);
      renderHouseView(body.closest('#view-house'));
    });
  });

  body.querySelectorAll('[data-shop-wall]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wp = WALLPAPERS.find((it) => it.id === btn.dataset.shopWall);
      if (!wp) return;
      const res = buyOrEquipHouseStyle('wallpaper', wp);
      if (res.status === 'insufficient') {
        showToast(`포인트가 ${wp.price - profile.points}P 부족해요!`);
        return;
      }
      if (res.status === 'bought') playBuy();
      else playTap();
      showToast(`‘${wp.name}’ 방에 적용했어요!`);
      renderHouseView(body.closest('#view-house'));
    });
  });

  body.querySelectorAll('[data-shop-floor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fl = FLOORINGS.find((it) => it.id === btn.dataset.shopFloor);
      if (!fl) return;
      const res = buyOrEquipHouseStyle('flooring', fl);
      if (res.status === 'insufficient') {
        showToast(`포인트가 ${fl.price - profile.points}P 부족해요!`);
        return;
      }
      if (res.status === 'bought') playBuy();
      else playTap();
      showToast(`‘${fl.name}’ 방에 적용했어요!`);
      renderHouseView(body.closest('#view-house'));
    });
  });
}

function startSoloBattle() {
  const npc = getSoloFriendHouse();
  const keysCount = 2;
  const allCoords = [];
  for (let y = 0; y < npc.gridSize; y++) {
    for (let x = 0; x < npc.gridSize; x++) allCoords.push([x, y]);
  }
  const hidden = [];
  while (hidden.length < keysCount) {
    const pick = allCoords[Math.floor(Math.random() * allCoords.length)];
    if (!hidden.some(([hx, hy]) => hx === pick[0] && hy === pick[1])) hidden.push(pick);
  }
  battle = {
    mode: 'npc',
    hostProfileId: null,
    hostName: npc.name,
    gridSize: npc.gridSize,
    placedFurniture: npc.placedFurniture,
    phase: 'probe',
    keysCount,
    hiddenKeys: hidden,
    foundKeys: [],
    probes: {},
    probesLeft: 8,
    message: '칸을 눌러 가장 가까운 보물까지의 거리 힌트를 받아보세요!',
    result: null
  };
}

function startSiblingBattle(sibling) {
  const tier = getHouseTier(sibling.houseTier);
  battle = {
    mode: 'sibling',
    hostProfileId: sibling.id,
    hostName: `${sibling.name}네`,
    gridSize: tier.gridSize,
    placedFurniture: sibling.placedFurniture || [],
    phase: 'hide',
    keysCount: tier.keysCount,
    hiddenKeys: [],
    foundKeys: [],
    probes: {},
    probesLeft: tier.maxProbes,
    message: `${sibling.name}님이 몰래 보물 열쇠 ${tier.keysCount}개를 숨겨주세요!`,
    result: null
  };
}

function renderBattleSub(body, profile, sibling) {
  stopHouseAnimation();
  if (!battle) {
    const others = getOtherProfiles();
    body.innerHTML = `
      <div class="paper-card" style="text-align:center; display:flex; flex-direction:column; gap:10px;">
        <h2 style="font-size:21px;">우리 집 보물찾기 (배틀쉽)</h2>
        <p class="muted-note" style="font-size:13.5px;">
          상대방 방에 숨겨진 <b>비밀 보물 열쇠</b>를 찾아라!<br>
          칸을 누를 때마다 <b>업 앤 다운 거리 힌트</b>와 가구 모양 단서가 나와요.
        </p>
        ${others
          .map(
            (oth) => `
              <button type="button" class="toy-btn coral big" data-battle-pid="${oth.id}">
                ${escapeHtml(oth.name)}네 집에 숨기고 찾기 (2인)
              </button>`
          )
          .join('')}
        <button type="button" class="toy-btn secondary" id="btn-battle-npc">
          마을 친구 여울이네 집 연습 (혼자)
        </button>
        <div class="radar-status">
          <span>보유 탐지 티켓</span>
          <strong>${profile.radarTickets}장</strong>
        </div>
        <p class="tiny-hint">싸움 걱정 제로! 찾아내면 보물을 함께 나눠 가져요.</p>
      </div>
    `;
    body.querySelectorAll('[data-battle-pid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTap();
        const target = others.find((p) => p.id === btn.dataset.battlePid) || sibling;
        startSiblingBattle(target);
        renderBattleSub(body, getActiveProfile(), getSiblingProfile());
      });
    });
    body.querySelector('#btn-battle-npc')?.addEventListener('click', () => {
      playTap();
      startSoloBattle();
      renderBattleSub(body, getActiveProfile(), getSiblingProfile());
    });
    return;
  }

  const occupied = getOccupiedMap(battle.placedFurniture);

  if (battle.phase === 'hide') {
    const cells = [];
    for (let y = 0; y < battle.gridSize; y++) {
      for (let x = 0; x < battle.gridSize; x++) {
        const isKey = battle.hiddenKeys.some(([kx, ky]) => kx === x && ky === y);
        const placed = occupied.get(`${x},${y}`);
        const furn = placed ? getFurnitureMeta(placed.id) : null;
        cells.push(`
          <button type="button" class="room-cell ${placed ? 'occupied' : ''} ${isKey ? 'key-hidden' : ''}" data-hide-x="${x}" data-hide-y="${y}" ${furn ? `style="background:${furn.color}44; border-color:${furn.stroke};"` : ''}>
            ${isKey ? '열쇠' : furn ? escapeHtml(getFurnitureBadgeGlyph(furn.icon)) : ''}
          </button>
        `);
      }
    }

    body.innerHTML = `
      <div class="paper-card room-grid-wrap">
        <div class="section-label" style="width:100%; margin-bottom:0;">
          <span>열쇠 숨기기 (${battle.hiddenKeys.length}/${battle.keysCount})</span>
          <small>${escapeHtml(battle.hostName)} ${battle.gridSize}×${battle.gridSize}</small>
        </div>
        <p class="muted-note" style="font-size:13px;">${escapeHtml(battle.message)}</p>
        <div class="room-grid" style="--grid-n:${battle.gridSize};">
          ${cells.join('')}
        </div>
        <div class="stack-btns">
          <button type="button" class="toy-btn primary big" id="btn-battle-confirm-hide" ${battle.hiddenKeys.length < battle.keysCount ? 'disabled' : ''}>
            숨기기 완료! ${escapeHtml(profile.name)}에게 넘기기
          </button>
          <button type="button" class="toy-btn cream small" id="btn-battle-exit">그만두기</button>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-hide-x]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const x = Number(btn.dataset.hideX);
        const y = Number(btn.dataset.hideY);
        const idx = battle.hiddenKeys.findIndex(([kx, ky]) => kx === x && ky === y);
        playTap();
        if (idx >= 0) battle.hiddenKeys.splice(idx, 1);
        else if (battle.hiddenKeys.length < battle.keysCount) battle.hiddenKeys.push([x, y]);
        else showToast(`열쇠는 ${battle.keysCount}개까지만 숨길 수 있어요!`);
        renderBattleSub(body, getActiveProfile(), getSiblingProfile());
      });
    });

    body.querySelector('#btn-battle-confirm-hide')?.addEventListener('click', () => {
      playTap();
      battle.phase = 'probe';
      battle.message = `${profile.name}님! 열쇠 ${battle.keysCount}개를 찾아보세요!`;
      renderBattleSub(body, getActiveProfile(), getSiblingProfile());
    });
    body.querySelector('#btn-battle-exit')?.addEventListener('click', () => {
      battle = null;
      renderBattleSub(body, getActiveProfile(), getSiblingProfile());
    });
    return;
  }

  const remainingKeys = battle.hiddenKeys.filter(
    ([kx, ky]) => !battle.foundKeys.some(([fx, fy]) => fx === kx && fy === ky)
  );

  const cells = [];
  for (let y = 0; y < battle.gridSize; y++) {
    for (let x = 0; x < battle.gridSize; x++) {
      const key = `${x},${y}`;
      const info = battle.probes[key];
      const revealMissed = battle.phase === 'done' && remainingKeys.some(([kx, ky]) => kx === x && ky === y);
      let cls = 'room-cell';
      let label = '';
      if (info) {
        if (info.dist === 0) { cls += ' probed-hit'; label = '찾았다!'; }
        else if (info.dist === 1) { cls += ' probed-hot'; label = '1칸!'; }
        else if (info.dist === 2) { cls += ' probed-warm'; label = '2칸'; }
        else { cls += ' probed-miss'; label = `${info.dist}칸`; }
        if (info.furnLabel && info.dist !== 0) label += `<br><span style="font-size:9px; opacity:0.85;">${escapeHtml(info.furnLabel)}</span>`;
      } else if (revealMissed) {
        cls += ' key-hidden'; label = '여기!';
      }
      cells.push(`
        <button type="button" class="${cls}" data-probe-x="${x}" data-probe-y="${y}" ${info || battle.phase === 'done' ? 'disabled' : ''}>
          ${label}
        </button>
      `);
    }
  }

  body.innerHTML = `
    <div class="paper-card room-grid-wrap">
      <div class="radar-status">
        <span>남은 기회 <strong>${battle.probesLeft}회</strong></span>
        <span>찾은 열쇠 <strong>${battle.foundKeys.length}/${battle.keysCount}</strong></span>
      </div>
      <p class="muted-note" style="font-size:13.5px; text-align:center;">${escapeHtml(battle.message)}</p>
      <div class="room-grid" style="--grid-n:${battle.gridSize};">
        ${cells.join('')}
      </div>
      ${
        battle.phase === 'probe'
          ? `<button type="button" class="toy-btn secondary small" id="btn-use-radar" ${profile.radarTickets <= 0 ? 'disabled' : ''}>
               탐지 티켓으로 +2회 추가 (보유 ${profile.radarTickets}장)
             </button>`
          : `<div class="gift-reveal-card">
               <span class="gift-category-chip">보물 나누기 완료!</span>
               <div class="gift-item-name">${escapeHtml(battle.result?.title || '')}</div>
               <div class="muted-note" style="font-size:13px;">${escapeHtml(battle.result?.detail || '')}</div>
             </div>`
      }
      <button type="button" class="toy-btn cream small" id="btn-battle-exit">${battle.phase === 'done' ? '처음 화면으로' : '그만두기'}</button>
    </div>
  `;

  body.querySelector('#btn-use-radar')?.addEventListener('click', () => {
    const p = getActiveProfile();
    if (p.radarTickets <= 0) return;
    addRadarTickets(-1);
    battle.probesLeft += 2;
    battle.message = '레이더 가동! 탐색 기회가 2번 더 생겼어요!';
    playRadarPing(1);
    renderBattleSub(body, getActiveProfile(), getSiblingProfile());
  });

  body.querySelectorAll('[data-probe-x]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (battle.phase !== 'probe') return;
      const x = Number(btn.dataset.probeX);
      const y = Number(btn.dataset.probeY);
      const key = `${x},${y}`;
      if (battle.probes[key]) return;

      const hit = remainingKeys.some(([kx, ky]) => kx === x && ky === y);
      const dist = hit ? 0 : minManhattanDistance(remainingKeys, x, y);
      const placed = occupied.get(key);
      let furnLabel = '';
      if (placed) {
        const meta = getFurnitureMeta(placed.id);
        if (meta) furnLabel = `${meta.shapeLabel}`;
      }

      battle.probes[key] = { dist, furnLabel };
      battle.probesLeft -= 1;
      playRadarPing(dist);

      if (hit) {
        battle.foundKeys.push([x, y]);
        battle.message = placed
          ? `보물 열쇠 발견! (${getFurnitureMeta(placed.id)?.name || '가구'} 아래에 있었어요!)`
          : '보물 열쇠를 딱 찾았어요!';
      } else {
        const furnHint = placed ? ` (${getFurnitureMeta(placed.id)?.shapeLabel} 가구 모서리!)` : '';
        battle.message = `여긴 비었어요. 가장 가까운 열쇠까지 딱 ${dist}칸!${furnHint}`;
      }

      const doneAll = battle.foundKeys.length >= battle.keysCount;
      const outOfProbes = battle.probesLeft <= 0 && !doneAll;
      if (doneAll || outOfProbes) {
        battle.phase = 'done';
        const pot = battle.mode === 'sibling' ? 200 : 140;
        if (doneAll) {
          playVictory();
          const finderGain = Math.round(pot * 0.7);
          const hostGain = Math.round(pot * 0.3);
          addPoints(finderGain);
          if (battle.hostProfileId) addPointsToProfile(battle.hostProfileId, hostGain);
          battle.result = {
            title: `탐정 +${finderGain}P${battle.hostProfileId ? ` / 집주인 +${hostGain}P` : ''}`,
            detail: '모든 보물 열쇠를 찾아내서 사이좋게 나눴어요!'
          };
        } else {
          const partial = battle.foundKeys.length * 40;
          const hostGain = battle.mode === 'sibling' ? 160 : 0;
          if (partial > 0) addPoints(partial);
          if (battle.hostProfileId) addPointsToProfile(battle.hostProfileId, hostGain);
          battle.result = {
            title: battle.hostProfileId ? `숨기기 성공! 집주인 +${hostGain}P` : '아쉽지만 다음엔 꼭!',
            detail: partial > 0 ? `찾은 열쇠 보너스로 +${partial}P 받았어요!` : '열쇠 위치가 노란색으로 공개됐어요.'
          };
        }
      }

      renderBattleSub(body, getActiveProfile(), getSiblingProfile());
    });
  });

  body.querySelector('#btn-battle-exit')?.addEventListener('click', () => {
    battle = null;
    renderBattleSub(body, getActiveProfile(), getSiblingProfile());
  });
}

export { getPlacedCells };
