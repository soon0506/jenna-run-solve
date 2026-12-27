// Deterministic Pilot & Control Tower Code Codec (works on 1 phone OR 2 phones offline / GitHub Pages!)

const SEED_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const CAR_COLORS = {
  red: { id: 'red', label: '빨간 차', body: '#E84D42', roof: '#FF9E94', dark: '#9C251D' },
  blue: { id: 'blue', label: '파란 차', body: '#3C82DC', roof: '#97C8FF', dark: '#1D4D8C' },
  yellow: { id: 'yellow', label: '노란 차', body: '#F2B82E', roof: '#FFE68F', dark: '#A8740B' }
};

export const BOX_RIBBONS = {
  star: { id: 'star', label: '별 리본', symbol: '★', color: '#F5B32E', bg: '#FFF4C8', dark: '#A66F00' },
  bolt: { id: 'bolt', label: '번개 리본', symbol: '⚡', color: '#39A7E8', bg: '#DFF4FF', dark: '#166394' },
  heart: { id: 'heart', label: '하트 리본', symbol: '♥', color: '#EE6484', bg: '#FFE2EB', dark: '#9E2945' }
};

export const LANE_LABELS = {
  '-1': '왼쪽 차선',
  '0': '가운데 차선',
  '1': '오른쪽 차선'
};

export function createSeedCode(rng = Math.random) {
  const a = SEED_CHARS[Math.floor(rng() * SEED_CHARS.length)];
  const b = SEED_CHARS[Math.floor(rng() * SEED_CHARS.length)];
  return `${a}${b}`;
}

export function createCoopCode(levelId, seedCode = null) {
  const lvl = Math.max(1, Math.min(100, Number(levelId) || 1));
  const seed = (seedCode || createSeedCode()).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2).padEnd(2, 'A');
  const lvlStr = lvl === 100 ? '00' : String(lvl).padStart(2, '0');
  return `${seed}-${lvlStr}`;
}

export function parseCoopCode(raw) {
  if (!raw) return { valid: false, reason: '코드를 입력해 주세요.' };
  const clean = String(raw).toUpperCase().replace(/[\s\-_]/g, '');
  const match = clean.match(/^([A-Z0-9]{2})(\d{2,3})$/);
  if (!match) {
    return { valid: false, reason: '예: K7-01 처럼 영문/숫자 2자리와 레벨 번호를 적어주세요.' };
  }
  const seed = match[1];
  const numRaw = match[2];
  let levelId = numRaw === '00' ? 100 : parseInt(numRaw, 10);
  if (Number.isNaN(levelId) || levelId < 1 || levelId > 100) {
    return { valid: false, reason: '레벨 번호는 01~99 또는 00(100레벨)이어야 해요.' };
  }
  return {
    valid: true,
    seed,
    levelId,
    formatted: createCoopCode(levelId, seed)
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a) {
  return function next() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCoopBriefing(levelId, seed) {
  const code = createCoopCode(levelId, seed);
  const rand = mulberry32(hashString(`COOP_${code}`));

  const carKeys = ['red', 'blue', 'yellow'];
  const safeCarIdx = Math.floor(rand() * 3);
  const forbiddenCarIdx = (safeCarIdx + 1 + Math.floor(rand() * 2)) % 3;
  const safeCarColor = carKeys[safeCarIdx];
  const forbiddenCarColor = carKeys[forbiddenCarIdx];

  const ribbonKeys = ['star', 'bolt', 'heart'];
  const realBoxIdx = Math.floor(rand() * 3);
  const trapBoxIdx = (realBoxIdx + 1 + Math.floor(rand() * 2)) % 3;
  const realBoxRibbon = ribbonKeys[realBoxIdx];
  const trapBoxRibbon = ribbonKeys[trapBoxIdx];

  const lanes = [-1, 0, 1];
  const finalSafeLane = lanes[Math.floor(rand() * 3)];

  return {
    code,
    levelId,
    seed: code.slice(0, 2),
    safeCarColor,
    forbiddenCarColor,
    realBoxRibbon,
    trapBoxRibbon,
    finalSafeLane,
    safeCarMeta: CAR_COLORS[safeCarColor],
    forbiddenCarMeta: CAR_COLORS[forbiddenCarColor],
    realBoxMeta: BOX_RIBBONS[realBoxRibbon],
    trapBoxMeta: BOX_RIBBONS[trapBoxRibbon],
    finalLaneLabel: LANE_LABELS[String(finalSafeLane)],
    callouts: [
      `${CAR_COLORS[forbiddenCarColor].label} 지붕은 금지! ${CAR_COLORS[safeCarColor].label}만 올라가요!`,
      `${BOX_RIBBONS[realBoxRibbon].label} 박스가 진짜! ${BOX_RIBBONS[trapBoxRibbon].label}은 피하세요!`,
      `마지막 결승선 관문은 [${LANE_LABELS[String(finalSafeLane)]}]!`
    ]
  };
}
