// House View:
// Sub-tab 1: Room Decorate & House Tier Upgrade (Tent 3x3 -> Mansion 6x6)
// Sub-tab 2: House Battleship ("우리 집 보물찾기") — Sibling real house OR Solo Friend Yeoul's house!

import {
  getActiveProfile,
  getOtherProfiles,
  getSiblingProfile,
  getSoloFriendHouse,
  buyFurniture,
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
  HOUSE_TIERS,
  getHouseTier,
  getOccupiedMap,
  getPlacedCells,
  minManhattanDistance
} from '../data/catalog.js';
import { drawHouseExterior, getFurnitureBadgeGlyph } from '../render/houseRenderer.js';
import { playTap, playBuy, playRadarPing, playVictory } from '../audio/sfx.js';
import { escapeHtml, showToast } from './dom.js';

let activeHouseSub = 'decor'; // decor | battle
let selectedFurnId = 'plant_small';
let placeRot = 0;

// Battleship session state
let battle = null;

export function setHouseViewMode(subTab, preselectFurnId = null) {
  activeHouseSub = subTab;
  if (preselectFurnId) selectedFurnId = preselectFurnId;
}

export function renderHouseView(container) {
  const profile = getActiveProfile();
  const sibling = getSiblingProfile();
  const tier = getHouseTier(profile.houseTier);
  const nextTier = profile.houseTier < 3 ? HOUSE_TIERS[profile.houseTier + 1] : null;

  container.innerHTML = `
    <div class="paper-card house-hero-card">
      <canvas id="house-ext-canvas" class="house-ext-canvas" width="118" height="98"></canvas>
      <div class="house-hero-info">
        <h2>${escapeHtml(profile.name)}의 ${escapeHtml(tier.name)}</h2>
        <div class="muted-note" style="font-size:12.5px;">${escapeHtml(tier.desc)}</div>
        ${
          nextTier
            ? `<button type="button" class="toy-btn amber small" id="btn-house-upgrade">
                 ${escapeHtml(nextTier.name)} (${nextTier.gridSize}×${nextTier.gridSize}) · ${nextTier.price}P
               </button>`
            : `<span class="chip">최고 등급 대저택 완성!</span>`
        }
      </div>
    </div>

    <div class="sub-tabs" role="tablist">
      <button type="button" class="sub-tab-btn ${activeHouseSub === 'decor' ? 'active' : ''}" data-hsub="decor">집 꾸미기</button>
      <button type="button" class="sub-tab-btn ${activeHouseSub === 'battle' ? 'active' : ''}" data-hsub="battle">보물찾기 (배틀쉽)</button>
    </div>

    <div id="house-sub-body"></div>
  `;

  const extCanvas = container.querySelector('#house-ext-canvas');
  if (extCanvas) {
    drawHouseExterior(extCanvas.getContext('2d'), 59, 54, 0.72, profile.houseTier, 0);
  }

  container.querySelector('#btn-house-upgrade')?.addEventListener('click', () => {
    const res = upgradeHouse();
    if (res.status === 'insufficient') {
      showToast(`집을 키우려면 ${nextTier.price - profile.points}P가 더 필요해요!`);
      return;
    }
    if (res.status === 'upgraded') {
      playVictory();
      showToast(`축하해요! ${res.tier.name}으로 업그레이드됐어요!`);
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
  } else {
    renderBattleSub(body, profile, sibling);
  }
}

function renderDecorSub(body, profile, tier) {
  const occupied = getOccupiedMap(profile.placedFurniture);
  const ownedList = FURNITURE.filter((f) => profile.ownedFurniture.includes(f.id));
  const shopList = FURNITURE.filter((f) => !profile.ownedFurniture.includes(f.id));

  if (!profile.ownedFurniture.includes(selectedFurnId) && ownedList.length > 0) {
    selectedFurnId = ownedList[0].id;
  }

  const cellsHtml = [];
  for (let y = 0; y < tier.gridSize; y++) {
    for (let x = 0; x < tier.gridSize; x++) {
      const placed = occupied.get(`${x},${y}`);
      if (placed) {
        const meta = getFurnitureMeta(placed.id);
        const bg = meta?.color || '#FFE5B4';
        const border = meta?.stroke || '#996D33';
        cellsHtml.push(`
          <button type="button" class="room-cell occupied" data-cell-x="${x}" data-cell-y="${y}" data-placed-uid="${placed.uid}" style="background:${bg}; border-color:${border}; color:#2F2015;">
            <span>${escapeHtml(getFurnitureBadgeGlyph(meta?.icon))}</span>
          </button>
        `);
      } else {
        cellsHtml.push(`
          <button type="button" class="room-cell" data-cell-x="${x}" data-cell-y="${y}" aria-label="빈 칸 ${x + 1},${y + 1}"></button>
        `);
      }
    }
  }

  body.innerHTML = `
    <div class="paper-card room-grid-wrap">
      <div class="section-label" style="width:100%; margin-bottom:0;">
        <span>방 꾸미기 (${tier.gridSize}×${tier.gridSize})</span>
        <button type="button" class="toy-btn cream small" id="btn-rotate-furn">돌리기 (${placeRot * 90}°)</button>
      </div>
      <div class="room-grid" style="--grid-n:${tier.gridSize};">
        ${cellsHtml.join('')}
      </div>
      <p class="tiny-hint">아래에서 가구를 고르고 빈 칸을 톡 누르면 놓여요! 놓인 가구를 다시 누르면 치울 수 있어요.</p>
      <div class="furniture-strip" style="width:100%;">
        ${ownedList
          .map((f) => {
            const isPlaced = profile.placedFurniture.some((p) => p.id === f.id);
            return `
              <button type="button" class="furn-chip ${selectedFurnId === f.id ? 'active' : ''}" data-select-furn="${f.id}">
                <span class="furn-name">${escapeHtml(f.name)}</span>
                <span class="furn-size">${f.shapeLabel}${isPlaced ? ' · 놓음' : ''}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>

    ${
      shopList.length > 0
        ? `
      <div class="paper-card">
        <div class="section-label">
          <span>가구 상점</span>
          <small>보물찾기 은신처가 돼요!</small>
        </div>
        <div class="catalog-grid">
          ${shopList
            .map(
              (f) => `
                <div class="item-card">
                  <div class="item-thumb" style="background:${f.color}; border-color:${f.stroke}; color:#2B1B10; font-family:var(--font-display); font-size:15px;">
                    ${escapeHtml(f.shapeLabel)}
                  </div>
                  <div class="item-name">${escapeHtml(f.name)}</div>
                  <div class="item-sub">칸 모양: ${escapeHtml(f.shapeLabel)}</div>
                  <button type="button" class="toy-btn amber small" style="width:100%;" data-buy-furn="${f.id}">${f.price}P</button>
                </div>
              `
            )
            .join('')}
        </div>
      </div>`
        : `<div class="paper-card" style="text-align:center;">모든 가구를 모았어요! 멋진 인테리어예요.</div>`
    }
  `;

  body.querySelector('#btn-rotate-furn')?.addEventListener('click', () => {
    playTap();
    placeRot = (placeRot + 1) % 4;
    renderDecorSub(body, getActiveProfile(), getHouseTier(getActiveProfile().houseTier));
  });

  body.querySelectorAll('[data-select-furn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      selectedFurnId = btn.dataset.selectFurn;
      renderDecorSub(body, getActiveProfile(), getHouseTier(getActiveProfile().houseTier));
    });
  });

  body.querySelectorAll('.room-cell').forEach((cell) => {
    cell.addEventListener('click', () => {
      const uid = cell.dataset.placedUid;
      if (uid) {
        playTap();
        removeFurnitureFromHouse(uid);
        showToast('가구를 치웠어요.');
        renderDecorSub(body, getActiveProfile(), getHouseTier(getActiveProfile().houseTier));
        return;
      }
      const x = Number(cell.dataset.cellX);
      const y = Number(cell.dataset.cellY);
      const ok = placeFurnitureInHouse(selectedFurnId, x, y, placeRot);
      if (!ok) {
        showToast('여기에는 공간이 부족해요! 돌리기를 눌러보거나 다른 칸에 놓아보세요.');
        return;
      }
      playTap();
      showToast('가구 배치 완료!');
      renderDecorSub(body, getActiveProfile(), getHouseTier(getActiveProfile().houseTier));
    });
  });

  body.querySelectorAll('[data-buy-furn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = FURNITURE.find((it) => it.id === btn.dataset.buyFurn);
      if (!f) return;
      const res = buyFurniture(f);
      if (res.status === 'insufficient') {
        showToast(`포인트가 ${f.price - profile.points}P 부족해요!`);
        return;
      }
      playBuy();
      selectedFurnId = f.id;
      showToast(`‘${f.name}’ 구매! 방의 빈 칸을 눌러 놓아보세요.`);
      renderHouseView(body.closest('#view-house'));
    });
  });
}

function startSoloBattle() {
  const npc = getSoloFriendHouse();
  const keysCount = 2;
  const allCoords = [];
  for (let y = 0; y < npc.gridSize; y++) {
    for (let x = 0; x < npc.gridSize; x++) {
      allCoords.push([x, y]);
    }
  }
  const hidden = [];
  while (hidden.length < keysCount) {
    const pick = allCoords[Math.floor(Math.random() * allCoords.length)];
    if (!hidden.some(([hx, hy]) => hx === pick[0] && hy === pick[1])) {
      hidden.push(pick);
    }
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
    probes: {}, // "x,y" => { dist, furnHit }
    probesLeft: 8,
    radarUsed: false,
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
    radarUsed: false,
    message: `${sibling.name}님이 몰래 보물 열쇠 ${tier.keysCount}개를 숨겨주세요!`,
    result: null
  };
}

function renderBattleSub(body, profile, sibling) {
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
          <button type="button" class="room-cell ${placed ? 'occupied' : ''} ${isKey ? 'key-hidden' : ''}" data-hide-x="${x}" data-hide-y="${y}">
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
        if (idx >= 0) {
          battle.hiddenKeys.splice(idx, 1);
        } else if (battle.hiddenKeys.length < battle.keysCount) {
          battle.hiddenKeys.push([x, y]);
        } else {
          showToast(`열쇠는 ${battle.keysCount}개까지만 숨길 수 있어요!`);
        }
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

  // Probe & Done phase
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
        if (info.dist === 0) {
          cls += ' probed-hit';
          label = '찾았다!';
        } else if (info.dist === 1) {
          cls += ' probed-hot';
          label = `1칸!`;
        } else if (info.dist === 2) {
          cls += ' probed-warm';
          label = `2칸`;
        } else {
          cls += ' probed-miss';
          label = `${info.dist}칸`;
        }
        if (info.furnLabel && info.dist !== 0) {
          label += `<br><span style="font-size:9px; opacity:0.85;">${escapeHtml(info.furnLabel)}</span>`;
        }
      } else if (revealMissed) {
        cls += ' key-hidden';
        label = '여기!';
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

// Keep unused import check clean
export { getPlacedCells };
