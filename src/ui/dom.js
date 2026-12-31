// Small DOM & native <dialog> helpers following modern-web-guidance

let toastTimer = null;

export function setupRetinaCanvas(canvas, cssW, cssH) {
  if (!canvas) return { ctx: null, width: cssW, height: cssH };
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const targetW = Math.round(cssW * dpr);
  const targetH = Math.round(cssH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: cssW, height: cssH };
}

export function showToast(message, duration = 2200) {
  const el = document.getElementById('toast-bar');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, duration);
}

export function openModal(dialogEl) {
  if (!dialogEl) return;
  if (!dialogEl.open) {
    dialogEl.returnValue = '';
    dialogEl.showModal();
  }
}

export function closeModal(dialogEl, returnValue = '') {
  if (!dialogEl) return;
  if (dialogEl.open) {
    dialogEl.close(returnValue);
  }
  dialogEl.returnValue = '';
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function installDialogLightDismissFallback() {
  if (typeof HTMLDialogElement === 'undefined') return;
  // Guard closedby="none" dialogs across Safari & older browsers against Esc / back-gesture dismiss
  for (const dialog of document.querySelectorAll('dialog[closedby="none"]')) {
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
    });
  }
  if ('closedBy' in HTMLDialogElement.prototype) return;

  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  }
}

export function renderGiftSvg(size = 76) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 88 88" aria-hidden="true">
    <rect x="14" y="34" width="60" height="44" rx="8" fill="#FFD447" stroke="#A86D06" stroke-width="3.5"/>
    <rect x="10" y="24" width="68" height="16" rx="6" fill="#FFE380" stroke="#A86D06" stroke-width="3.5"/>
    <rect x="38" y="24" width="12" height="54" fill="#EE5E50" stroke="#9C261B" stroke-width="2"/>
    <ellipse cx="32" cy="18" rx="12" ry="8" transform="rotate(-24 32 18)" fill="#EE5E50" stroke="#9C261B" stroke-width="2.5"/>
    <ellipse cx="56" cy="18" rx="12" ry="8" transform="rotate(24 56 18)" fill="#EE5E50" stroke="#9C261B" stroke-width="2.5"/>
    <circle cx="44" cy="21" r="5.5" fill="#FF9E92" stroke="#9C261B" stroke-width="2"/>
    <path d="M18 14 L20 20 L26 22 L20 24 L18 30 L16 24 L10 22 L16 20 Z" fill="#FFF7C4"/>
  </svg>`;
}

export function renderBoxSvg(size = 64, bluff = false) {
  const fill = bluff ? '#FFE1E6' : '#FFD447';
  const stroke = bluff ? '#A83246' : '#A66C00';
  const rib = bluff ? '#EE5E78' : '#FF8247';
  return `<svg width="${size}" height="${size}" viewBox="0 0 72 72" aria-hidden="true">
    <rect x="10" y="10" width="52" height="52" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="4"/>
    <rect x="30" y="10" width="12" height="52" fill="${rib}"/>
    <rect x="10" y="30" width="52" height="12" fill="${rib}"/>
    <text x="36" y="45" text-anchor="middle" font-family="Jua, sans-serif" font-size="34" fill="#3C2A1E">?</text>
  </svg>`;
}
