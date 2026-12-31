// Box Decision Dialog & 3-Heart Deduction Vault Quiz Modal
// Follows Jenna's exact rule: pickup shows "풀으실 겁니까 / 안 푸실 겁니까" + points;
// 3 misses on a quiz question -> OUT -> restart level from 0m!

import { SUBJECT_LABELS, generateQuizQuestion } from '../data/quizzes.js';
import { playTap, playCorrect, playWrong } from '../audio/sfx.js';
import { openModal, closeModal, escapeHtml, renderBoxSvg } from './dom.js';

function renderHearts(heartsLeft) {
  let html = '';
  for (let i = 0; i < 3; i++) {
    const lost = i >= heartsLeft;
    html += `<svg class="heart-icon ${lost ? 'lost' : ''}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20.5s-7.5-4.7-9.5-9.2C.9 7.6 3.2 4 7 4c2.1 0 3.9 1.1 5 2.8C13.1 5.1 14.9 4 17 4c3.8 0 6.1 3.6 4.5 7.3-2 4.5-9.5 9.2-9.5 9.2z" fill="${lost ? '#C9B8A3' : '#EE5D5A'}" stroke="${lost ? '#9E8D79' : '#9E2A28'}" stroke-width="1.8"/>
    </svg>`;
  }
  return html;
}

export function promptBoxDecision({ subject, level, bluffSlot = null }) {
  return new Promise((resolve) => {
    const dlg = document.getElementById('dialog-box-decision');
    const art = document.getElementById('box-decision-art');
    const title = document.getElementById('box-decision-title');
    const sub = document.getElementById('box-decision-subject');
    const rewardEl = document.getElementById('box-decision-reward');
    const bluffEl = document.getElementById('box-decision-bluff');
    const noteEl = document.getElementById('box-decision-note');
    const btnSolve = document.getElementById('btn-box-solve');
    const btnSkip = document.getElementById('btn-box-skip');

    const subjMeta = SUBJECT_LABELS[subject] || SUBJECT_LABELS.math;
    let displayReward = level.quizRewardBase;
    let actualReward = level.quizRewardBase;
    let isHard = false;
    let bluffKind = null;

    if (bluffSlot) {
      bluffKind = bluffSlot.kind;
      art.innerHTML = renderBoxSvg(66, true);
      title.textContent = `형제의 미스터리 박스 #${bluffSlot.index}!`;
      if (bluffKind === 'gold') {
        displayReward = Math.round(level.quizRewardBase * 2.5);
        actualReward = displayReward;
        isHard = true;
        bluffEl.textContent = '형제의 얼굴을 보세요! 진짜 황금 박스일까요, 함정일까요?';
      } else if (bluffKind === 'safe') {
        displayReward = level.quizRewardBase;
        actualReward = displayReward;
        bluffEl.textContent = '형제가 살짝 웃고 있어요. 믿고 풀어볼까요?';
      } else {
        // Bomb bluff disguised as HUGE points!
        displayReward = Math.round(level.quizRewardBase * 3.0);
        actualReward = Math.round(level.quizRewardBase * 2.0);
        isHard = true;
        bluffEl.textContent = `엄청 큰 점수라고 써 있어요! 진짜일까요? 거짓말이면 ‘안 풀기’로 간파!`;
      }
      bluffEl.hidden = false;
      noteEl.textContent = '함정 박스를 간파하고 안 풀면 보너스 +80P!';
    } else {
      art.innerHTML = renderBoxSvg(66, false);
      title.textContent = '반짝 퀴즈 박스 발견!';
      bluffEl.hidden = true;
      noteEl.textContent = '안 풀면 그대로 안전하게 계속 달려요.';
    }

    sub.textContent = `지금 [${subjMeta.label}] 문제를 푸실 겁니까?`;
    rewardEl.textContent = `성공 보상 +${displayReward}P`;

    const cleanup = () => {
      btnSolve.removeEventListener('click', onSolve);
      btnSkip.removeEventListener('click', onSkip);
    };

    const onSolve = () => {
      playTap();
      cleanup();
      closeModal(dlg, 'solve');
      resolve({ choice: 'solve', reward: actualReward, isHard, bluffKind });
    };

    const onSkip = () => {
      playTap();
      cleanup();
      closeModal(dlg, 'skip');
      resolve({ choice: 'skip', reward: 0, isHard: false, bluffKind });
    };

    btnSolve.addEventListener('click', onSolve);
    btnSkip.addEventListener('click', onSkip);
    openModal(dlg);
  });
}

export function openDeductionQuiz({ subject, levelId, isHard = false, reward = 120, difficulty = 'lower' }) {
  return new Promise((resolve) => {
    const dlg = document.getElementById('dialog-quiz');
    const chipEl = document.getElementById('quiz-subject-chip');
    const heartsEl = document.getElementById('quiz-hearts');
    const titleEl = document.getElementById('quiz-dialog-title');
    const promptEl = document.getElementById('quiz-prompt');
    const visualEl = document.getElementById('quiz-visual');
    const hintsEl = document.getElementById('quiz-hints');
    const feedbackEl = document.getElementById('quiz-feedback');
    const optionsEl = document.getElementById('quiz-options');

    const q = generateQuizQuestion(subject, levelId, { isHard, difficulty });
    const subjMeta = SUBJECT_LABELS[q.subject] || SUBJECT_LABELS.math;

    let hearts = 3;
    let misses = 0;
    let locked = false;
    let lowBound = q.minVal || 0;
    let highBound = q.maxVal || 100;
    const eliminated = new Set();

    chipEl.textContent = `${subjMeta.chip} · +${reward}P`;
    titleEl.textContent = q.title;
    promptEl.textContent = q.prompt;
    feedbackEl.hidden = true;
    feedbackEl.className = 'quiz-feedback';

    const updateVisual = () => {
      if (q.type === 'updown') {
        const span = Math.max(1, q.maxVal - q.minVal);
        const leftPct = ((lowBound - q.minVal) / span) * 100;
        const rightPct = ((q.maxVal - highBound) / span) * 100;
        visualEl.hidden = false;
        visualEl.innerHTML = `
          <div class="range-bar-wrap">
            <div class="range-labels">
              <span>${lowBound}</span>
              <span>정답 범위</span>
              <span>${highBound}</span>
            </div>
            <div class="range-track">
              <div class="range-active" style="left:${leftPct}%; right:${rightPct}%;"></div>
            </div>
          </div>
        `;
      } else if (q.type === 'english') {
        visualEl.hidden = false;
        const letters = q.word.split('');
        const revealed = new Set();
        if (misses >= 1) revealed.add(0);
        if (misses >= 2) {
          for (let i = 1; i < letters.length; i += 2) revealed.add(i);
        }
        visualEl.innerHTML = `
          <div class="word-slots">
            ${letters
              .map((ch, idx) => `<span class="word-slot">${revealed.has(idx) ? escapeHtml(ch) : ''}</span>`)
              .join('')}
          </div>
        `;
      } else {
        visualEl.hidden = true;
        visualEl.innerHTML = '';
      }
    };

    const updateHintsAndHearts = () => {
      heartsEl.innerHTML = renderHearts(hearts);
      const list = [];
      if (q.initialClue) list.push(`<div class="hint-card">${escapeHtml(q.initialClue)}</div>`);
      if (misses >= 1 && q.missClues?.[0]) list.push(`<div class="hint-card">${escapeHtml(q.missClues[0])}</div>`);
      if (misses >= 2 && q.missClues?.[1]) list.push(`<div class="hint-card">${escapeHtml(q.missClues[1])}</div>`);
      hintsEl.innerHTML = list.join('');
    };

    const renderOptions = () => {
      const choices = q.type === 'updown' ? q.candidates.map(String) : q.options;
      optionsEl.className = q.type === 'updown' ? 'quiz-options compact' : 'quiz-options';
      optionsEl.innerHTML = choices
        .map(
          (val) => `
            <button type="button" class="option-btn" data-val="${escapeHtml(val)}" ${eliminated.has(val) ? 'disabled' : ''}>
              ${escapeHtml(val)}
            </button>`
        )
        .join('');

      optionsEl.querySelectorAll('.option-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (locked) return;
          const val = btn.dataset.val;
          if (val === q.answer) {
            locked = true;
            playCorrect();
            feedbackEl.hidden = false;
            feedbackEl.className = 'quiz-feedback ok';
            feedbackEl.textContent = `정답! +${reward}P 획득했어요!`;
            if (q.type === 'english') {
              visualEl.innerHTML = `<div class="word-slots">${q.word.split('').map((c) => `<span class="word-slot">${escapeHtml(c)}</span>`).join('')}</div>`;
            }
            setTimeout(() => {
              closeModal(dlg, 'solved');
              resolve({ solved: true, reward, misses });
            }, 720);
            return;
          }

          // Wrong guess!
          misses += 1;
          hearts = Math.max(0, hearts - 1);
          playWrong();
          eliminated.add(val);

          if (q.type === 'updown') {
            const guessNum = Number(val);
            if (guessNum < q.target) {
              lowBound = Math.max(lowBound, guessNum);
              feedbackEl.className = 'quiz-feedback up';
              feedbackEl.textContent = `▲ UP! ${guessNum}보다 더 큰 숫자예요!`;
              // Auto-eliminate impossible smaller numbers to visualize binary narrowing
              for (const cand of q.candidates) {
                if (cand <= guessNum) eliminated.add(String(cand));
              }
            } else {
              highBound = Math.min(highBound, guessNum);
              feedbackEl.className = 'quiz-feedback down';
              feedbackEl.textContent = `▼ DOWN! ${guessNum}보다 더 작은 숫자예요!`;
              for (const cand of q.candidates) {
                if (cand >= guessNum) eliminated.add(String(cand));
              }
            }
          } else {
            feedbackEl.className = 'quiz-feedback wrong';
            feedbackEl.textContent = hearts > 0 ? `아쉬워요! 힌트를 보고 다시 골라봐요. (남은 기회 ${hearts}번)` : `3번 틀려서 아웃! 정답은 ‘${q.answer}’였어요.`;
          }
          feedbackEl.hidden = false;
          updateVisual();
          updateHintsAndHearts();
          renderOptions();

          if (hearts <= 0) {
            locked = true;
            setTimeout(() => {
              closeModal(dlg, 'out');
              resolve({ solved: false, reward: 0, misses, answer: q.answer });
            }, 950);
          }
        });
      });
    };

    updateVisual();
    updateHintsAndHearts();
    renderOptions();
    openModal(dlg);
  });
}
