// Main App Bootstrap: Navigation, Profiles, Settings, Runner Lifecycle,
// Quiz Box Flow, Level-Clear Random Gift Box Reveal, and PWA Service Worker.

import {
  subscribe,
  getState,
  getActiveProfile,
  setProfileNames,
  setSoundEnabledState,
  setFreeExplore,
  markGestureHintSeen,
  recordLevelClear,
  claimRandomBoxReward,
  equipAvatarItem,
  resetAllData
} from './state/store.js';
import { getLevel } from './data/worlds.js';
import { rollLevelRandomBox, CATEGORY_META } from './data/catalog.js';
import { getDifficultyTier } from './data/quizzes.js';
import { setSoundEnabled, unlockAudio, playTap, playVictory, playGiftOpen } from './audio/sfx.js';
import { RunnerEngine } from './engine/runner.js';
import { renderHubView, stopHubAnimation } from './ui/hubView.js';
import { renderWorldMapView } from './ui/worldMapView.js';
import { renderShopView, stopShopAnimation } from './ui/shopView.js';
import { renderHouseView, setHouseViewMode, stopHouseAnimation } from './ui/houseView.js';
import { promptBoxDecision, openDeductionQuiz } from './ui/quizModal.js';
import { openBluffSetupDialog, openCoopPilotDialog, openTowerEntryDialog } from './ui/coopModal.js';
import { openProfilePickerModal } from './ui/profileModal.js';
import {
  showToast,
  openModal,
  closeModal,
  escapeHtml,
  installDialogLightDismissFallback,
  renderGiftSvg
} from './ui/dom.js';

let currentTab = 'hub';
let runner = null;
let lastRunContext = null;

const views = {
  hub: document.getElementById('view-hub'),
  worlds: document.getElementById('view-worlds'),
  shop: document.getElementById('view-shop'),
  house: document.getElementById('view-house')
};

const runnerScreen = document.getElementById('runner-screen');
const runnerCanvas = document.getElementById('runner-canvas');
const pauseOverlay = document.getElementById('runner-pause-overlay');
const countdownEl = document.getElementById('runner-countdown');
const gestureHintEl = document.getElementById('runner-gesture-hint');

const actions = {
  goTab: (tab) => switchTab(tab),
  goHouseTreasure: () => {
    setHouseViewMode('battle');
    switchTab('house');
  },
  openTowerEntry: () => openTowerEntryDialog(),
  startFromHub: (level) => launchRunWithMode(level),
  startLevelDirect: (level) => launchRunWithMode(level)
};

function updateTopBar() {
  const st = getState();
  const profile = getActiveProfile();
  document.getElementById('profile-name').textContent = profile.name;
  document.getElementById('profile-dot').style.background = profile.accentColor || '#EE6F57';
  document.getElementById('stat-points').textContent = profile.points.toLocaleString();
  document.getElementById('stat-tickets').textContent = String(profile.radarTickets);
  document.getElementById('icon-sound-on').hidden = !st.soundEnabled;
  document.getElementById('icon-sound-off').hidden = st.soundEnabled;
  setSoundEnabled(st.soundEnabled);
}

function renderActiveTab() {
  stopHubAnimation();
  stopShopAnimation();
  stopHouseAnimation();
  Object.entries(views).forEach(([k, el]) => {
    const active = k === currentTab;
    el.hidden = !active;
    el.classList.toggle('active', active);
  });
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
  });

  if (currentTab === 'hub') renderHubView(views.hub, actions);
  else if (currentTab === 'worlds') renderWorldMapView(views.worlds, actions);
  else if (currentTab === 'shop') renderShopView(views.shop, actions);
  else if (currentTab === 'house') renderHouseView(views.house, actions);
}

function switchTab(tab) {
  currentTab = tab;
  renderActiveTab();
}

function ensureRunner() {
  if (runner) return runner;
  runner = new RunnerEngine(runnerCanvas, {
    onHudUpdate: ({ distance, totalDistance, points }) => {
      const pct = Math.min(100, (distance / Math.max(1, totalDistance)) * 100);
      document.getElementById('hud-progress-fill').style.width = `${pct}%`;
      document.getElementById('hud-progress-runner').style.left = `${pct}%`;
      document.getElementById('hud-dist-label').textContent = `${Math.max(0, totalDistance - distance)}m`;
      document.getElementById('hud-points').textContent = String(points);
    },
    onCountdown: (n) => {
      if (n > 0) {
        countdownEl.textContent = String(n);
        countdownEl.hidden = false;
      } else {
        countdownEl.hidden = true;
      }
    },
    onTogglePause: () => togglePause(),
    onBoxPickup: (boxEntity) => handleQuizBoxPickup(boxEntity),
    onOut: (reason) => handleRunOut(reason),
    onLevelClear: (stats) => handleLevelClear(stats)
  });
  return runner;
}

async function launchRunWithMode(level) {
  unlockAudio();
  const st = getState();
  let bluffBoxes = [];
  let coopBriefing = null;

  if (st.playMode === 'bluff') {
    const setup = await openBluffSetupDialog();
    if (!setup.confirmed) return;
    bluffBoxes = setup.boxes;
  } else if (st.playMode === 'coop') {
    const coop = await openCoopPilotDialog(level);
    if (!coop.confirmed) return;
    coopBriefing = coop.briefing;
  }

  startRunnerNow(level, st.playMode, bluffBoxes, coopBriefing);
}

function startRunnerNow(level, mode, bluffBoxes = [], coopBriefing = null) {
  stopHubAnimation();
  stopShopAnimation();
  stopHouseAnimation();
  lastRunContext = { level, mode, bluffBoxes, coopBriefing };

  document.getElementById('hud-level').textContent = `Lv.${level.id}`;
  document.getElementById('hud-place').textContent = level.name;
  document.getElementById('hud-points').textContent = '0';
  const banner = document.getElementById('hud-mode-banner');
  if (mode === 'bluff') {
    banner.textContent = '형제 블러핑 박스 모드!';
    banner.hidden = false;
  } else if (mode === 'coop' && coopBriefing) {
    banner.textContent = `작전 코드 ${coopBriefing.code}`;
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }

  pauseOverlay.hidden = true;
  countdownEl.hidden = true;
  runnerScreen.hidden = false;

  const st = getState();
  if (!st.hasSeenGestureHint) {
    gestureHintEl.hidden = false;
    markGestureHintSeen();
  } else {
    gestureHintEl.hidden = true;
  }

  const engine = ensureRunner();
  const diffMeta = getDifficultyTier(st.difficulty);
  engine.start({
    level,
    avatar: getActiveProfile(),
    mode,
    bluffBoxes,
    coopBriefing,
    difficultyMeta: diffMeta
  });
}

function closeRunnerToHub() {
  if (runner) runner.stop();
  pauseOverlay.hidden = true;
  countdownEl.hidden = true;
  runnerScreen.hidden = true;
  renderActiveTab();
}

function togglePause() {
  if (!runner || !runner.running || runner.finished || runner.crashed) return;
  if (pauseOverlay.hidden) {
    runner.pause();
    pauseOverlay.hidden = false;
  } else {
    pauseOverlay.hidden = true;
    runner.resume(false);
  }
}

async function handleQuizBoxPickup(boxEntity) {
  const st = getState();
  const { level } = lastRunContext;
  const decision = await promptBoxDecision({
    subject: st.selectedSubject,
    level,
    bluffSlot: boxEntity.bluffSlot || null
  });

  if (decision.choice === 'skip') {
    if (decision.bluffKind === 'bomb') {
      runner.recordQuizOutcome({ skipped: true, bluffCaught: true, bonus: 80 });
      runner.addBonusPoints(0, '함정 간파! +80P');
      showToast('대단해요! 형제의 함정을 딱 간파했어요! (+80P)');
    } else {
      runner.recordQuizOutcome({ skipped: true });
      showToast('박스를 지나쳐 안전하게 계속 달려요!');
    }
    runner.resume(true);
    return;
  }

  const diffMeta = getDifficultyTier(st.difficulty);
  const quizRes = await openDeductionQuiz({
    subject: st.selectedSubject,
    levelId: level.id,
    isHard: decision.isHard,
    reward: Math.round(decision.reward * diffMeta.rewardMult),
    difficulty: st.difficulty
  });

  if (quizRes.solved) {
    runner.recordQuizOutcome({ solved: true, bonus: quizRes.reward });
    runner.triggerCelebrationPose(1.85);
    runner.resume(true);
  } else {
    handleRunOut('quiz', quizRes.answer);
  }
}

function handleRunOut(reason, missedAnswer = '') {
  if (runner) runner.pause();
  const dlg = document.getElementById('dialog-run-result');
  const emblem = document.getElementById('run-result-emblem');
  const title = document.getElementById('run-result-title');
  const sub = document.getElementById('run-result-sub');
  const stats = document.getElementById('run-result-stats');
  const act = document.getElementById('run-result-actions');

  emblem.style.background = '#FFE7E2';
  emblem.style.borderColor = '#D95D4C';
  emblem.innerHTML = `<svg width="42" height="42" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#C0392B" stroke-width="3.2" stroke-linecap="round"/></svg>`;

  if (reason === 'quiz') {
    title.textContent = '3번 틀려서 아웃!';
    sub.textContent = missedAnswer ? `정답은 ‘${missedAnswer}’였어요. 처음부터 다시 도전해 봐요!` : '아쉬워요! 레벨 처음부터 다시 도전해 봐요!';
  } else if (reason === 'forbidden_car') {
    title.textContent = '금지된 차에 올라갔어요!';
    sub.textContent = '관제탑 안내를 듣고 다시 도전해 봐요!';
  } else {
    title.textContent = '장애물에 부딪혔어요!';
    sub.textContent = '괜찮아요! 점프와 숙이기로 다시 처음부터 달려봐요!';
  }

  stats.innerHTML = `
    <div class="stat-box"><small>달린 거리</small><strong>${Math.floor(runner?.distance || 0)}m / ${lastRunContext.level.distance}m</strong></div>
    <div class="stat-box"><small>모은 코인</small><strong>${runner?.coinsCollected || 0}개</strong></div>
  `;

  act.innerHTML = `
    <button type="button" class="toy-btn primary big" id="btn-res-retry">레벨 처음부터 다시!</button>
    <button type="button" class="toy-btn cream" id="btn-res-hub">모험 화면으로</button>
  `;

  act.querySelector('#btn-res-retry')?.addEventListener('click', () => {
    playTap();
    closeModal(dlg, 'retry');
    startRunnerNow(lastRunContext.level, lastRunContext.mode, lastRunContext.bluffBoxes, lastRunContext.coopBriefing);
  });
  act.querySelector('#btn-res-hub')?.addEventListener('click', () => {
    playTap();
    closeModal(dlg, 'hub');
    closeRunnerToHub();
  });

  openModal(dlg);
}

function handleLevelClear({ level, runPoints, coinsCollected, quizzesSolved, bluffsCaught }) {
  playVictory();
  const totalEarned = level.clearReward + runPoints;
  recordLevelClear(level.id, totalEarned);

  const profileAfterClear = getActiveProfile();
  const pendingGift = rollLevelRandomBox(profileAfterClear, level.id);
  let giftOpened = false;

  const dlg = document.getElementById('dialog-run-result');
  const emblem = document.getElementById('run-result-emblem');
  const title = document.getElementById('run-result-title');
  const sub = document.getElementById('run-result-sub');
  const stats = document.getElementById('run-result-stats');
  const act = document.getElementById('run-result-actions');

  emblem.style.background = '#FFF2BE';
  emblem.style.borderColor = '#D99B1E';
  emblem.innerHTML = `<svg width="44" height="44" viewBox="0 0 24 24"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" fill="#FFB824" stroke="#9C6600" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

  title.textContent = `Lv.${level.id} 결승선 통과!`;
  sub.textContent = `${level.name} 완주 성공! 총 +${totalEarned}P 모았어요.`;

  stats.innerHTML = `
    <div class="stat-box"><small>클리어 보상</small><strong>+${level.clearReward}P</strong></div>
    <div class="stat-box"><small>코인 · 퀴즈 점수</small><strong>+${runPoints}P</strong></div>
    <div class="stat-box"><small>코인</small><strong>${coinsCollected}개</strong></div>
    <div class="stat-box"><small>퀴즈 성공${bluffsCaught > 0 ? ' · 간파' : ''}</small><strong>${quizzesSolved}개${bluffsCaught > 0 ? ` (${bluffsCaught})` : ''}</strong></div>
  `;

  const renderGiftArea = () => {
    const nextLv = getLevel(Math.min(100, level.id + 1));

    if (!giftOpened) {
      act.innerHTML = `
        <div class="random-box-card">
          <button type="button" class="gift-box-btn" id="btn-open-gift" aria-label="랜덤 선물 상자 열기">
            ${renderGiftSvg(82)}
          </button>
          <div class="gift-box-label">레벨 클리어 랜덤 박스 도착!</div>
          <button type="button" class="toy-btn amber big" id="btn-open-gift-cta" style="width:100%;">선물 상자 열기!</button>
        </div>
        <button type="button" class="toy-btn cream small" id="btn-res-skip-hub">바로 모험 화면으로</button>
      `;

      const doOpen = () => {
        if (giftOpened) return;
        giftOpened = true;
        playGiftOpen();
        claimRandomBoxReward(pendingGift);
        renderGiftArea();
      };
      act.querySelector('#btn-open-gift')?.addEventListener('click', doOpen);
      act.querySelector('#btn-open-gift-cta')?.addEventListener('click', doOpen);
      act.querySelector('#btn-res-skip-hub')?.addEventListener('click', () => {
        // Never lose the child's gift — auto-claim cleanly before closing
        if (!giftOpened) {
          giftOpened = true;
          claimRandomBoxReward(pendingGift);
        }
        closeModal(dlg, 'hub');
        closeRunnerToHub();
      });
      return;
    }

    // Revealed gift!
    let prizeHtml = '';
    if (pendingGift.kind === 'avatar') {
      const catKo = CATEGORY_META[pendingGift.category]?.label || '아이템';
      prizeHtml = `
        <div class="gift-reveal-card">
          <span class="gift-category-chip">캐릭터 ${catKo} 당첨!</span>
          <div class="gift-item-name">${escapeHtml(pendingGift.item.name)}</div>
          <div class="gift-action-row">
            <button type="button" class="toy-btn secondary small" id="btn-gift-equip">지금 바로 착용!</button>
          </div>
        </div>
      `;
    } else if (pendingGift.kind === 'furniture') {
      prizeHtml = `
        <div class="gift-reveal-card">
          <span class="gift-category-chip">집 꾸미기 가구 당첨! (${escapeHtml(pendingGift.item.shapeLabel)})</span>
          <div class="gift-item-name">${escapeHtml(pendingGift.item.name)}</div>
          <div class="gift-action-row">
            <button type="button" class="toy-btn amber small" id="btn-gift-house">우리 집에 놓으러 가기!</button>
          </div>
        </div>
      `;
    } else if (pendingGift.kind === 'wallpaper' || pendingGift.kind === 'flooring') {
      const styleLabel = pendingGift.kind === 'wallpaper' ? '벽지' : '바닥재';
      prizeHtml = `
        <div class="gift-reveal-card">
          <span class="gift-category-chip">우리 집 ${styleLabel} 당첨!</span>
          <div class="gift-item-name">${escapeHtml(pendingGift.item.name)}</div>
          <div class="gift-action-row">
            <button type="button" class="toy-btn amber small" id="btn-gift-house">우리 집에 꾸미러 가기!</button>
          </div>
        </div>
      `;
    } else {
      prizeHtml = `
        <div class="gift-reveal-card">
          <span class="gift-category-chip">${escapeHtml(pendingGift.label)}</span>
          <div class="gift-item-name">+${pendingGift.amount}P 당첨!</div>
        </div>
      `;
    }

    act.innerHTML = `
      ${prizeHtml}
      ${
        level.id < 100
          ? `<button type="button" class="toy-btn primary big" id="btn-res-next">Lv.${nextLv.id} ${escapeHtml(nextLv.name)} 출발!</button>`
          : `<div class="chip">100레벨 모두 완주! 정말 멋져요!</div>`
      }
      <button type="button" class="toy-btn cream" id="btn-res-hub">모험 화면으로</button>
    `;

    act.querySelector('#btn-gift-equip')?.addEventListener('click', (e) => {
      playTap();
      equipAvatarItem(pendingGift.category, pendingGift.item.id);
      e.currentTarget.textContent = '착용 완료!';
      e.currentTarget.disabled = true;
      showToast(`‘${pendingGift.item.name}’을(를) 바로 입었어요!`);
    });

    act.querySelector('#btn-gift-house')?.addEventListener('click', () => {
      playTap();
      closeModal(dlg, 'house');
      setHouseViewMode('decor', pendingGift.kind === 'furniture' ? pendingGift.item.id : null);
      currentTab = 'house';
      closeRunnerToHub();
    });

    act.querySelector('#btn-res-next')?.addEventListener('click', () => {
      playTap();
      closeModal(dlg, 'next');
      closeRunnerToHub();
      launchRunWithMode(nextLv);
    });

    act.querySelector('#btn-res-hub')?.addEventListener('click', () => {
      playTap();
      closeModal(dlg, 'hub');
      closeRunnerToHub();
    });
  };

  renderGiftArea();
  openModal(dlg);
}

function bindChromeEvents() {
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAudio();
      playTap();
      switchTab(btn.dataset.tab);
    });
  });

  document.getElementById('btn-switch-profile')?.addEventListener('click', () => {
    unlockAudio();
    playTap();
    openProfilePickerModal();
  });

  document.getElementById('btn-sound')?.addEventListener('click', () => {
    const next = !getState().soundEnabled;
    setSoundEnabledState(next);
    if (next) {
      unlockAudio();
      playTap();
    }
  });

  document.getElementById('btn-runner-pause')?.addEventListener('click', () => togglePause());
  document.getElementById('btn-resume-run')?.addEventListener('click', () => {
    playTap();
    pauseOverlay.hidden = true;
    runner?.resume(false);
  });
  document.getElementById('btn-restart-run')?.addEventListener('click', () => {
    playTap();
    pauseOverlay.hidden = true;
    if (lastRunContext) {
      startRunnerNow(lastRunContext.level, lastRunContext.mode, lastRunContext.bluffBoxes, lastRunContext.coopBriefing);
    }
  });
  document.getElementById('btn-exit-run')?.addEventListener('click', () => {
    playTap();
    closeRunnerToHub();
  });

  // Settings dialog
  const settingsDlg = document.getElementById('dialog-settings');
  const inP1 = document.getElementById('input-name-p1');
  const inP2 = document.getElementById('input-name-p2');
  const btnExplore = document.getElementById('btn-toggle-explore');

  const syncExploreBtn = () => {
    const on = getState().freeExplore;
    btnExplore.setAttribute('aria-pressed', String(on));
    btnExplore.textContent = on ? '켜짐' : '꺼짐';
  };

  document.getElementById('btn-settings')?.addEventListener('click', () => {
    playTap();
    const st = getState();
    inP1.value = st.profiles.p1.name;
    inP2.value = st.profiles.p2.name;
    syncExploreBtn();
    openModal(settingsDlg);
  });

  btnExplore?.addEventListener('click', () => {
    playTap();
    setFreeExplore(!getState().freeExplore);
    syncExploreBtn();
  });

  document.getElementById('btn-settings-save')?.addEventListener('click', () => {
    playTap();
    setProfileNames(inP1.value, inP2.value);
    closeModal(settingsDlg, 'save');
    showToast('설정을 저장했어요!');
  });

  document.getElementById('btn-settings-reset')?.addEventListener('click', () => {
    if (!confirm('두 형제의 포인트, 옷, 집, 레벨 기록을 모두 처음으로 돌릴까요?')) return;
    resetAllData();
    closeModal(settingsDlg, 'reset');
    showToast('기록을 초기화했어요.');
  });
}

function init() {
  installDialogLightDismissFallback();
  subscribe(() => {
    updateTopBar();
    if (runnerScreen.hidden) renderActiveTab();
  });
  bindChromeEvents();
  updateTopBar();
  renderActiveTab();

  // Register PWA Service Worker with relative path for GitHub Pages subpath safety
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
