// Sibling Bluffing Box 10s Secret Setup & Pilot/Control Tower Co-op Modals (1-phone OR 2-phone!)

import { createCoopCode, parseCoopCode, generateCoopBriefing } from '../engine/coopCodes.js';
import { getLevel } from '../data/worlds.js';
import { playTap, playBuy } from '../audio/sfx.js';
import { openModal, closeModal, escapeHtml, showToast } from './dom.js';

export function openBluffSetupDialog() {
  return new Promise((resolve) => {
    const dlg = document.getElementById('dialog-bluff-setup');
    const timerEl = document.getElementById('bluff-timer');
    const slotsEl = document.getElementById('bluff-slots');
    const btnReady = document.getElementById('btn-bluff-ready');
    const btnCancel = document.getElementById('btn-bluff-cancel');

    const choices = ['gold', 'safe', 'bomb'];
    let seconds = 10;
    let timerId = null;

    const renderSlots = () => {
      slotsEl.innerHTML = choices
        .map(
          (val, idx) => `
            <div class="bluff-slot-row">
              <span class="bluff-slot-label">코스 박스 #${idx + 1}</span>
              <div class="bluff-pickers">
                <button type="button" class="bluff-pick ${val === 'gold' ? 'active' : ''}" data-idx="${idx}" data-kind="gold">황금</button>
                <button type="button" class="bluff-pick ${val === 'safe' ? 'active' : ''}" data-idx="${idx}" data-kind="safe">안심</button>
                <button type="button" class="bluff-pick ${val === 'bomb' ? 'active' : ''}" data-idx="${idx}" data-kind="bomb">함정</button>
              </div>
            </div>
          `
        )
        .join('');

      slotsEl.querySelectorAll('.bluff-pick').forEach((btn) => {
        btn.addEventListener('click', () => {
          playTap();
          choices[Number(btn.dataset.idx)] = btn.dataset.kind;
          renderSlots();
        });
      });
    };

    const cleanup = () => {
      if (timerId) clearInterval(timerId);
      btnReady.removeEventListener('click', onReady);
      btnCancel.removeEventListener('click', onCancel);
    };

    const onReady = () => {
      playBuy();
      cleanup();
      closeModal(dlg, 'ready');
      resolve({ confirmed: true, boxes: [...choices] });
    };

    const onCancel = () => {
      playTap();
      cleanup();
      closeModal(dlg, 'cancel');
      resolve({ confirmed: false, boxes: [] });
    };

    timerEl.textContent = String(seconds);
    timerId = setInterval(() => {
      seconds -= 1;
      timerEl.textContent = String(Math.max(0, seconds));
      if (seconds <= 0) {
        onReady();
      }
    }, 1000);

    btnReady.addEventListener('click', onReady);
    btnCancel.addEventListener('click', onCancel);
    renderSlots();
    openModal(dlg);
  });
}

function renderTowerRulesHtml(briefing) {
  return `
    <div class="tower-card">
      <div class="tower-rule">
        <span class="tower-swatch" style="background:${briefing.safeCarMeta.body};">O</span>
        <div><b>${escapeHtml(briefing.safeCarMeta.label)}</b>만 지붕에 올라가도 돼요!</div>
      </div>
      <div class="tower-rule">
        <span class="tower-swatch" style="background:${briefing.forbiddenCarMeta.body};">X</span>
        <div><b>${escapeHtml(briefing.forbiddenCarMeta.label)}</b> 지붕은 위험! 피하세요!</div>
      </div>
      <div class="tower-rule">
        <span class="tower-swatch" style="background:${briefing.realBoxMeta.color}; color:#3C2A1E;">${briefing.realBoxMeta.symbol}</span>
        <div><b>${escapeHtml(briefing.realBoxMeta.label)}</b> 박스가 진짜 퀴즈 박스!</div>
      </div>
      <div class="tower-rule">
        <span class="tower-swatch" style="background:${briefing.trapBoxMeta.color}; color:#3C2A1E;">${briefing.trapBoxMeta.symbol}</span>
        <div><b>${escapeHtml(briefing.trapBoxMeta.label)}</b> 박스는 함정! 피하세요!</div>
      </div>
      <div class="tower-rule">
        <span class="tower-swatch" style="background:#58B35E;">▲</span>
        <div>결승선 직전 안전 길: <b>${escapeHtml(briefing.finalLaneLabel)}</b></div>
      </div>
    </div>
  `;
}

export function openCoopPilotDialog(level) {
  return new Promise((resolve) => {
    const dlg = document.getElementById('dialog-coop');
    const body = document.getElementById('coop-body');
    const code = createCoopCode(level.id);
    const briefing = generateCoopBriefing(level.id, code.slice(0, 2));

    const showLauncher = () => {
      body.innerHTML = `
        <h1 id="coop-title" class="dialog-title">조종사 &amp; 관제탑 작전</h1>
        <p class="dialog-sub">Lv.${level.id} ${escapeHtml(level.name)}<br>달리는 사람과 안내하는 사람이 힘을 합쳐요!</p>
        <div class="coop-code-badge">${escapeHtml(briefing.code)}</div>
        <p class="tiny-hint">2번째 폰이 있으면 위 코드를 ‘관제탑 입장’에 입력하세요.</p>
        <div class="stack-btns">
          <button type="button" class="toy-btn amber big" id="btn-coop-peek">1대로 같이하기 (비밀 카드 보기)</button>
          <button type="button" class="toy-btn primary big" id="btn-coop-go">2번째 폰 준비 끝! 바로 출발</button>
          <button type="button" class="toy-btn cream" id="btn-coop-cancel">취소</button>
        </div>
      `;
      body.querySelector('#btn-coop-peek')?.addEventListener('click', () => {
        playTap();
        showSecretCard();
      });
      body.querySelector('#btn-coop-go')?.addEventListener('click', () => {
        playBuy();
        closeModal(dlg, 'go');
        resolve({ confirmed: true, briefing });
      });
      body.querySelector('#btn-coop-cancel')?.addEventListener('click', () => {
        playTap();
        closeModal(dlg, 'cancel');
        resolve({ confirmed: false, briefing: null });
      });
    };

    const showSecretCard = () => {
      body.innerHTML = `
        <h1 id="coop-title" class="dialog-title">관제탑 비밀 지령</h1>
        <p class="dialog-sub">조종사(달리는 사람)는 눈 감기!<br>관제탑이 아래 규칙을 기억해 외쳐주세요.</p>
        ${renderTowerRulesHtml(briefing)}
        <button type="button" class="toy-btn primary big" id="btn-coop-handover">기억했어요! 조종사 출발!</button>
      `;
      body.querySelector('#btn-coop-handover')?.addEventListener('click', () => {
        playBuy();
        closeModal(dlg, 'go');
        resolve({ confirmed: true, briefing });
      });
    };

    showLauncher();
    openModal(dlg);
  });
}

export function openTowerEntryDialog() {
  const dlg = document.getElementById('dialog-coop');
  const body = document.getElementById('coop-body');

  const showInput = () => {
    body.innerHTML = `
      <h1 id="coop-title" class="dialog-title">관제탑 입장 (2번째 폰)</h1>
      <p class="dialog-sub">조종사 화면에 뜬 작전 코드를 입력하면<br>실시간 비밀 안내판이 열려요!</p>
      <div class="setting-group">
        <label class="setting-label" for="input-coop-code">작전 코드 (예: K7-01)</label>
        <input id="input-coop-code" class="text-input" type="text" placeholder="K7-01" maxlength="6" autocomplete="off" style="text-align:center; font-family:var(--font-display); font-size:22px; text-transform:uppercase;">
      </div>
      <div class="stack-btns">
        <button type="button" class="toy-btn secondary big" id="btn-tower-open">관제탑 열기</button>
        <button type="button" class="toy-btn cream" id="btn-tower-close">닫기</button>
      </div>
    `;
    const input = body.querySelector('#input-coop-code');
    input?.focus();

    body.querySelector('#btn-tower-open')?.addEventListener('click', () => {
      const parsed = parseCoopCode(input?.value);
      if (!parsed.valid) {
        showToast(parsed.reason);
        return;
      }
      playBuy();
      const briefing = generateCoopBriefing(parsed.levelId, parsed.seed);
      const level = getLevel(parsed.levelId);
      body.innerHTML = `
        <h1 id="coop-title" class="dialog-title">관제탑 가동 중!</h1>
        <p class="dialog-sub">코드 <b>${escapeHtml(briefing.code)}</b> · Lv.${level.id} ${escapeHtml(level.name)}</p>
        ${renderTowerRulesHtml(briefing)}
        <p class="tiny-hint">소리쳐서 조종사를 안전하게 결승선까지 안내하세요!</p>
        <div class="stack-btns">
          <button type="button" class="toy-btn cream" id="btn-tower-back">다른 코드 입력</button>
          <button type="button" class="toy-btn primary" id="btn-tower-close2">관제탑 닫기</button>
        </div>
      `;
      body.querySelector('#btn-tower-back')?.addEventListener('click', () => {
        playTap();
        showInput();
      });
      body.querySelector('#btn-tower-close2')?.addEventListener('click', () => {
        playTap();
        closeModal(dlg, 'close');
      });
    });

    body.querySelector('#btn-tower-close')?.addEventListener('click', () => {
      playTap();
      closeModal(dlg, 'close');
    });
  };

  showInput();
  openModal(dlg);
}
