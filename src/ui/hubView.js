// Hub View (v2): Live animated AC Avatar + House diorama, Subject & Age/Difficulty selectors, 3 Play Modes

import { getState, getActiveProfile, setSelectedSubject, setDifficulty, setPlayMode } from '../state/store.js';
import { getLevel } from '../data/worlds.js';
import { getHouseTier } from '../data/catalog.js';
import { SUBJECT_LABELS, DIFFICULTY_TIERS, getDifficultyTier } from '../data/quizzes.js';
import { drawAvatarFront } from '../render/avatarRenderer.js';
import { drawHouseExterior } from '../render/houseRenderer.js';
import { playTap } from '../audio/sfx.js';
import { escapeHtml, setupRetinaCanvas } from './dom.js';

let dioramaRaf = null;
let dioramaTime = 0;

export function stopHubAnimation() {
  if (dioramaRaf) {
    cancelAnimationFrame(dioramaRaf);
    dioramaRaf = null;
  }
}

export function renderHubView(container, actions) {
  stopHubAnimation();
  const st = getState();
  const profile = getActiveProfile();
  const level = getLevel(profile.currentLevel);
  const house = getHouseTier(profile.houseTier);
  const diff = getDifficultyTier(st.difficulty);

  const modeDescriptions = {
    solo: '혼자 달리며 퀴즈 박스를 풀고, 클리어 랜덤 박스를 모아 집과 아바타를 꾸며요.',
    bluff: '출발 전 10초! 형제가 몰래 박스 3개(황금·안심·함정)를 세팅해 심리전을 펼쳐요.',
    coop: '조종사와 관제탑이 한 팀! 1대로 번갈아 보거나 2번째 폰 코드로 실시간 안내해요.'
  };

  container.innerHTML = `
    <div class="paper-card hub-diorama-card">
      <div class="diorama-overlay-top">
        <div class="level-ribbon">
          <span class="cluster-tag">${escapeHtml(level.clusterName)}</span>
          <span class="stage-title">Lv.${level.id} ${escapeHtml(level.name)}</span>
        </div>
        <span class="house-mini-chip">${escapeHtml(house.name)}</span>
      </div>
      <canvas class="hub-diorama-canvas" id="hub-diorama-canvas" width="420" height="158"></canvas>
      <div class="diorama-bottom-bar">
        <div class="diorama-meta">
          결승선 <strong>${level.distance}m</strong> · 보상 <strong>+${Math.round(level.clearReward * diff.rewardMult)}P</strong> + 랜덤 박스
        </div>
        <button type="button" class="toy-btn cream small" id="btn-hub-pick-level">장소 선택</button>
      </div>
    </div>

    <div class="paper-card">
      <div class="section-label" style="margin-bottom:6px;">
        <span>퀴즈 주제 &amp; 나이 난이도</span>
        <small>${escapeHtml(diff.desc)}</small>
      </div>
      <div class="chip-row" id="hub-subject-row" style="margin-bottom:7px;">
        ${Object.entries(SUBJECT_LABELS)
          .map(
            ([key, meta]) => `
              <button type="button" class="choice-chip ${st.selectedSubject === key ? 'active' : ''}" data-subject="${key}">
                ${meta.label}
              </button>`
          )
          .join('')}
      </div>
      <div class="difficulty-strip" id="hub-diff-row" aria-label="나이 난이도 선택">
        ${DIFFICULTY_TIERS.map(
          (t) => `
            <button type="button" class="diff-chip ${st.difficulty === t.id ? 'active' : ''}" data-diff="${t.id}">
              ${escapeHtml(t.label)}
            </button>`
        ).join('')}
      </div>
    </div>

    <div class="paper-card">
      <div class="section-label" style="margin-bottom:6px;">
        <span>어떻게 놀까요?</span>
        <small>한 대에서도, 두 대에서도 OK</small>
      </div>
      <div class="mode-grid">
        <button type="button" class="mode-card ${st.playMode === 'solo' ? 'active' : ''}" data-mode="solo">
          <span class="mode-icon">
            <svg width="20" height="20" viewBox="0 0 24 24"><path d="M5 18l5-8 3 4 6-8" fill="none" stroke="#37833D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </span>
          <span class="mode-name">혼자 달리기</span>
          <span class="mode-sub">기본 러너 + 퀴즈</span>
        </button>
        <button type="button" class="mode-card ${st.playMode === 'bluff' ? 'active' : ''}" data-mode="bluff">
          <span class="mode-icon">
            <svg width="20" height="20" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="4" fill="#FFE0E4" stroke="#B9442E" stroke-width="2.2"/><text x="12" y="16" text-anchor="middle" font-size="11" font-weight="900" fill="#B9442E">?</text></svg>
          </span>
          <span class="mode-name">블러핑 박스</span>
          <span class="mode-sub">형제 심리전!</span>
        </button>
        <button type="button" class="mode-card ${st.playMode === 'coop' ? 'active' : ''}" data-mode="coop">
          <span class="mode-icon">
            <svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#DFF2FF" stroke="#2C78B3" stroke-width="2.2"/><path d="M12 12l4-4" stroke="#2C78B3" stroke-width="2.4" stroke-linecap="round"/></svg>
          </span>
          <span class="mode-name">조종사·관제탑</span>
          <span class="mode-sub">형제 협동 작전</span>
        </button>
      </div>
      <p class="hub-note" style="margin-top:8px;">${modeDescriptions[st.playMode]}</p>
    </div>

    <div class="hub-cta-row">
      <button type="button" class="toy-btn primary big" id="btn-hub-start">
        Lv.${level.id} 달리기 출발!
      </button>
      <div class="hub-sub-actions">
        <button type="button" class="toy-btn secondary small" id="btn-hub-tower">관제탑 입장 (2번째 폰)</button>
        <button type="button" class="toy-btn amber small" id="btn-hub-treasure">우리 집 보물찾기</button>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-subject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      setSelectedSubject(btn.dataset.subject);
    });
  });

  container.querySelectorAll('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      setDifficulty(btn.dataset.diff);
    });
  });

  container.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playTap();
      setPlayMode(btn.dataset.mode);
    });
  });

  container.querySelector('#btn-hub-pick-level')?.addEventListener('click', () => {
    playTap();
    actions.goTab('worlds');
  });

  container.querySelector('#btn-hub-start')?.addEventListener('click', () => {
    playTap();
    actions.startFromHub(level);
  });

  container.querySelector('#btn-hub-tower')?.addEventListener('click', () => {
    playTap();
    actions.openTowerEntry();
  });

  container.querySelector('#btn-hub-treasure')?.addEventListener('click', () => {
    playTap();
    actions.goHouseTreasure();
  });

  const canvas = container.querySelector('#hub-diorama-canvas');
  if (canvas) {
    const w = 420;
    const h = 158;
    const { ctx } = setupRetinaCanvas(canvas, w, h);
    canvas.style.width = '100%';
    canvas.style.height = '158px';
    const drawFrame = () => {
      if (!document.body.contains(canvas)) {
        dioramaRaf = null;
        return;
      }
      dioramaTime += 0.032;
      ctx.clearRect(0, 0, w, h);

      const pal = level.palette;
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.66);
      sky.addColorStop(0, pal.skyTop);
      sky.addColorStop(1, pal.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.68);

      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      for (let i = 0; i < 3; i++) {
        const cx = ((i * 170 + dioramaTime * 8) % (w + 100)) - 50;
        const cy = 40 + (i % 2) * 24;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 30, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 10, cy - 7, 15, 11, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 12, cy - 7, 16, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = pal.ground;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.66);
      ctx.quadraticCurveTo(w * 0.3, h * 0.56, w * 0.62, h * 0.65);
      ctx.quadraticCurveTo(w * 0.85, h * 0.71, w, h * 0.62);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#F2DEBA';
      ctx.beginPath();
      ctx.moveTo(100, h);
      ctx.lineTo(135, h * 0.76);
      ctx.lineTo(185, h * 0.76);
      ctx.lineTo(222, h);
      ctx.closePath();
      ctx.fill();

      drawHouseExterior(ctx, 308, 98, 0.82, profile.houseTier, dioramaTime);

      const isBlink = Math.sin(dioramaTime * 0.7) > 0.96;
      const bob = Math.sin(dioramaTime * 2.2) * 2.2;
      drawAvatarFront(ctx, 162, 74, 0.56, profile, {
        bob,
        blink: isBlink,
        mood: 'happy',
        armR: -0.22 + Math.sin(dioramaTime * 3) * 0.22
      });

      dioramaRaf = requestAnimationFrame(drawFrame);
    };
    drawFrame();
  }
}
