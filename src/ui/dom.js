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
  return `<img src="./assets/sprites/prop_gift_box.webp" width="${size}" height="${size}" alt="" style="width:${size}px;height:${size}px;object-fit:contain;display:block;filter:drop-shadow(0 6px 10px rgba(120,74,24,0.22));" />`;
}

export function renderBoxSvg(size = 64, bluff = false) {
  const src = bluff ? './assets/sprites/prop_quiz_box_bluff.webp' : './assets/sprites/prop_quiz_box_gold.webp';
  return `<img src="${src}" width="${size}" height="${size}" alt="" style="width:${size}px;height:${size}px;object-fit:contain;display:block;filter:drop-shadow(0 5px 9px rgba(120,74,24,0.22));" />`;
}
