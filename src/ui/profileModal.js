// Dynamic Multi-Profile Picker Modal ("누가 플레이할까요?" + "+ 새 사람 추가")

import {
  getAllProfiles,
  getActiveProfile,
  selectProfile,
  addProfile,
  deleteProfile,
  PROFILE_ACCENT_COLORS
} from '../state/store.js';
import { drawAvatarFront } from '../render/avatarRenderer.js';
import { playTap, playBuy } from '../audio/sfx.js';
import { openModal, closeModal, escapeHtml, showToast, setupRetinaCanvas } from './dom.js';

let chosenColor = PROFILE_ACCENT_COLORS[2];

export function openProfilePickerModal() {
  const dlg = document.getElementById('dialog-profiles');
  const body = document.getElementById('profiles-body');
  if (!dlg || !body) return;

  let showAddForm = false;

  const render = () => {
    const profiles = getAllProfiles();
    const active = getActiveProfile();

    body.innerHTML = `
      <h1 id="profiles-title" class="dialog-title">누가 플레이할까요?</h1>
      <p class="dialog-sub">각자 자기만의 캐릭터, 집, 포인트가 따로 저장돼요!</p>

      <div class="profile-list">
        ${profiles
          .map((p) => {
            const isCurr = p.id === active.id;
            return `
              <div class="profile-row ${isCurr ? 'active' : ''}">
                <button type="button" class="profile-card-btn" data-select-pid="${p.id}">
                  <canvas class="profile-mini-avatar" width="52" height="52" data-pid="${p.id}"></canvas>
                  <div class="profile-card-info">
                    <div class="profile-card-name">
                      <span class="profile-dot" style="background:${p.accentColor}; display:inline-block; vertical-align:middle; margin-right:4px;"></span>
                      ${escapeHtml(p.name)}
                      ${isCurr ? '<span class="chip" style="padding:1px 7px; font-size:11px; margin-left:4px;">선택 중</span>' : ''}
                    </div>
                    <div class="profile-card-meta">Lv.${p.currentLevel} · ${p.points.toLocaleString()}P</div>
                  </div>
                </button>
                ${
                  profiles.length > 1 && !isCurr
                    ? `<button type="button" class="profile-del-btn" data-del-pid="${p.id}" aria-label="${escapeHtml(p.name)} 삭제">×</button>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      </div>

      ${
        showAddForm
          ? `
        <div class="add-profile-box">
          <input id="input-new-profile-name" class="text-input" type="text" placeholder="새 이름 (예: 리오, 아빠)" maxlength="10" autocomplete="off">
          <div class="color-dot-row">
            ${PROFILE_ACCENT_COLORS.map(
              (col) => `
                <button type="button" class="color-dot-btn ${chosenColor === col ? 'active' : ''}" data-pcol="${col}" style="background:${col};" aria-label="색깔 선택"></button>`
            ).join('')}
          </div>
          <div class="decision-actions">
            <button type="button" class="toy-btn primary small" id="btn-add-profile-confirm">추가하기</button>
            <button type="button" class="toy-btn cream small" id="btn-add-profile-cancel">취소</button>
          </div>
        </div>`
          : `<button type="button" class="toy-btn amber big" id="btn-show-add-profile" style="width:100%;">+ 새 사람 추가</button>`
      }

      <button type="button" class="toy-btn cream" id="btn-profiles-close" style="width:100%;">닫기</button>
    `;

    // Paint mini avatar portraits (Retina crisp, aligned to 2.35-head proportions!)
    body.querySelectorAll('.profile-mini-avatar').forEach((cv) => {
      const prof = profiles.find((p) => p.id === cv.dataset.pid);
      if (prof) {
        const { ctx } = setupRetinaCanvas(cv, 52, 52);
        drawAvatarFront(ctx, 26, 23, 0.34, prof, { mood: 'happy' });
      }
    });

    body.querySelectorAll('[data-select-pid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTap();
        const pid = btn.dataset.selectPid;
        selectProfile(pid);
        closeModal(dlg, 'select');
        showToast(`${getActiveProfile().name}님으로 바뀌었어요!`);
      });
    });

    body.querySelectorAll('[data-del-pid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.delPid;
        const target = profiles.find((p) => p.id === pid);
        if (!target) return;
        if (!confirm(`‘${target.name}’ 프로필과 기록을 지울까요?`)) return;
        playTap();
        deleteProfile(pid);
        render();
      });
    });

    body.querySelector('#btn-show-add-profile')?.addEventListener('click', () => {
      playTap();
      showAddForm = true;
      chosenColor = PROFILE_ACCENT_COLORS[profiles.length % PROFILE_ACCENT_COLORS.length];
      render();
      body.querySelector('#input-new-profile-name')?.focus();
    });

    body.querySelectorAll('[data-pcol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playTap();
        chosenColor = btn.dataset.pcol;
        render();
      });
    });

    body.querySelector('#btn-add-profile-confirm')?.addEventListener('click', () => {
      const val = body.querySelector('#input-new-profile-name')?.value || '';
      const created = addProfile(val, chosenColor);
      if (!created) {
        showToast('이름을 한 글자 이상 적어주세요!');
        return;
      }
      playBuy();
      closeModal(dlg, 'added');
      showToast(`‘${created.name}’님이 새로 추가되었어요!`);
    });

    body.querySelector('#btn-add-profile-cancel')?.addEventListener('click', () => {
      playTap();
      showAddForm = false;
      render();
    });

    body.querySelector('#btn-profiles-close')?.addEventListener('click', () => {
      playTap();
      closeModal(dlg, 'close');
    });
  };

  render();
  openModal(dlg);
}
