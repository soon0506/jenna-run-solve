// Custom 3D Clay Sprite Atlas Loader (v7)
// Preloads sliced transparent WebP 3D clay sprites for all 30 furniture pieces,
// 5 house exteriors, and 9 runner/modal props with graceful fallback while loading.

const cache = new Map();
const loadListeners = new Set();

export function onSpriteLoad(fn) {
  loadListeners.add(fn);
  return () => loadListeners.delete(fn);
}

export function getSprite(key) {
  if (!key || typeof Image === 'undefined') return null;
  let entry = cache.get(key);
  if (!entry) {
    const img = new Image();
    img.decoding = 'async';
    entry = { img, ready: false, failed: false };
    img.onload = () => {
      entry.ready = true;
      for (const fn of loadListeners) {
        try { fn(key); } catch {}
      }
    };
    img.onerror = () => {
      entry.failed = true;
    };
    img.src = `./assets/sprites/${key}.webp`;
    cache.set(key, entry);
  }
  if (entry.failed) return null;
  return entry.ready || (entry.img.complete && entry.img.naturalWidth > 0) ? entry.img : null;
}

export function preloadCoreSprites(keys = []) {
  for (const k of keys) getSprite(k);
}
