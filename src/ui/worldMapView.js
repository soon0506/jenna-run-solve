// World Map View — 10 non-repeating clusters x 10 unique stages = 100 unique levels

import { getState, getActiveProfile, setCurrentLevel } from '../state/store.js';
import { CLUSTERS, getClusterLevels, getLevel } from '../data/worlds.js';
import { playTap } from '../audio/sfx.js';
import { escapeHtml, showToast } from './dom.js';

let selectedClusterIndex = null;

const SHORT_CLUSTER_LABELS = {
  park: '공원',
  city: '도시',
  beach: '해변',
  forest: '숲',
  desert: '사막',
  snow: '눈밭',
  sky: '하늘섬',
  candy: '과자',
  time: '시간',
  space: '우주'
};

export function renderWorldMapView(container, actions) {
  const st = getState();
  const profile = getActiveProfile();
  const currentLv = getLevel(profile.currentLevel);
  if (selectedClusterIndex === null) {
    selectedClusterIndex = currentLv.clusterIndex;
  }

  const cluster = CLUSTERS[selectedClusterIndex] || CLUSTERS[0];
  const stages = getClusterLevels(cluster.index);
  const totalCleared = Object.keys(profile.clearedLevels || {}).length;

  container.innerHTML = `
    <div class="paper-card" style="padding:11px 13px;">
      <div class="section-label" style="margin-bottom:6px;">
        <span>100개 장소 월드맵</span>
        <small>통과 ${totalCleared} / 100</small>
      </div>
      <div class="cluster-strip" id="cluster-strip">
        ${CLUSTERS.map(
          (c) => `
            <button type="button" class="cluster-pill ${c.index === cluster.index ? 'active' : ''}" data-cluster="${c.index}">
              <span class="swatch" style="background:${c.swatch}"></span>
              <span>${c.index + 1}. ${escapeHtml(SHORT_CLUSTER_LABELS[c.id] || c.name.split(' ')[0])}</span>
            </button>`
        ).join('')}
      </div>
    </div>

    <div class="cluster-banner" style="background:linear-gradient(135deg, ${cluster.basePalette.skyTop}, ${cluster.basePalette.horizon});">
      <div>
        <h2>${escapeHtml(cluster.name)}</h2>
        <p>${escapeHtml(cluster.subtitle)} (Lv.${cluster.index * 10 + 1}~${cluster.index * 10 + 10})</p>
      </div>
      ${st.freeExplore ? '<span class="house-mini-chip">자유 탐험 중</span>' : ''}
    </div>

    <div class="stage-list">
      ${stages
        .map((lv) => {
          const unlocked = st.freeExplore || lv.id <= profile.maxUnlockedLevel;
          const clearedInfo = profile.clearedLevels?.[lv.id];
          const isCurrent = lv.id === profile.currentLevel;
          return `
            <button type="button" class="stage-card ${unlocked ? '' : 'locked'} ${isCurrent ? 'current' : ''}" data-level="${lv.id}" data-unlocked="${unlocked ? '1' : '0'}">
              <div class="stage-card-top">
                <span class="stage-num">Lv.${lv.id}</span>
                <span class="star-badge">${clearedInfo ? '★' : unlocked ? '' : '잠김'}</span>
              </div>
              <div class="stage-swatch-bar" style="background:linear-gradient(90deg, ${lv.palette.skyTop}, ${lv.palette.ground}, ${lv.palette.accent});"></div>
              <div class="stage-name">${escapeHtml(lv.name)}</div>
              <div class="stage-meta">
                <span>${lv.distance}m</span>
                <span>+${lv.clearReward}P</span>
              </div>
            </button>
          `;
        })
        .join('')}
    </div>
  `;

  container.querySelectorAll('[data-cluster]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      selectedClusterIndex = Number(btn.dataset.cluster);
      renderWorldMapView(container, actions);
    });
  });

  container.querySelectorAll('[data-level]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lvId = Number(btn.dataset.level);
      const unlocked = btn.dataset.unlocked === '1';
      if (!unlocked) {
        showToast('이전 단계를 통과하거나 설정에서 탐험 패스를 켜보세요!');
        return;
      }
      playTap();
      setCurrentLevel(lvId);
      actions.startLevelDirect(getLevel(lvId));
    });
  });
}
