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
    <defs>
      <linearGradient id="gBox" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFF5A8"/>
        <stop offset="50%" stop-color="#FFD84D"/>
        <stop offset="100%" stop-color="#E59819"/>
      </linearGradient>
      <linearGradient id="gLid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FFF9C4"/>
        <stop offset="100%" stop-color="#FFD447"/>
      </linearGradient>
      <linearGradient id="gRib" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#FF7868"/>
        <stop offset="100%" stop-color="#CC3428"/>
      </linearGradient>
    </defs>
    <rect x="14" y="34" width="60" height="44" rx="12" fill="url(#gBox)" stroke="#B8730B" stroke-width="2.5"/>
    <rect x="10" y="24" width="68" height="16" rx="8" fill="url(#gLid)" stroke="#B8730B" stroke-width="2.5"/>
    <rect x="38" y="24" width="12" height="54" fill="url(#gRib)"/>
    <ellipse cx="32" cy="18" rx="12" ry="8" transform="rotate(-22 32 18)" fill="url(#gRib)"/>
    <ellipse cx="56" cy="18" rx="12" ry="8" transform="rotate(22 56 18)" fill="url(#gRib)"/>
    <circle cx="44" cy="21" r="5.5" fill="#FF9E92"/>
    <path d="M18 12 L20 18 L26 20 L20 22 L18 28 L16 22 L10 20 L16 18 Z" fill="#FFFCE0"/>
    <circle cx="70" cy="15" r="3.2" fill="#8CE8FF"/>
  </svg>`;
}

export function renderBoxSvg(size = 64, bluff = false) {
  const c0 = bluff ? '#FFD4DC' : '#FFF5A8';
  const c1 = bluff ? '#FF94AA' : '#FFD84D';
  const c2 = bluff ? '#DC5272' : '#E59819';
  const rim = bluff ? '#A8324C' : '#B8730B';
  const txt = bluff ? '#7D1932' : '#7A3E04';
  return `<svg width="${size}" height="${size}" viewBox="0 0 72 72" aria-hidden="true">
    <defs>
      <linearGradient id="qb_${bluff ? 'b' : 'g'}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c0}"/>
        <stop offset="48%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect x="8" y="8" width="56" height="56" rx="16" fill="url(#qb_${bluff ? 'b' : 'g'})" stroke="${rim}" stroke-width="3"/>
    <rect x="14" y="13" width="44" height="14" rx="7" fill="#FFFFFF" opacity="0.46"/>
    <rect x="15" y="15" width="42" height="42" rx="11" fill="none" stroke="#FFFCE0" stroke-width="2" opacity="0.65"/>
    <text x="36" y="47" text-anchor="middle" font-family="system-ui, Jua, sans-serif" font-weight="900" font-size="36" fill="${txt}">?</text>
  </svg>`;
}
