// Persistent localStorage state for two siblings on one device

import { FURNITURE, getHouseTier, canPlaceFurniture } from '../data/catalog.js';

const STORAGE_KEY = 'jenna_run_solve_v1';

function createDefaultProfile(id, name, accentColor, eyeColor) {
  return {
    id,
    name,
    accentColor,
    eyeColor,
    wig: 'none', // Starter: bald per Jenna's recording
    outfit: 'starter', // Starter: white tank + briefs per Jenna's recording
    accessory: 'none',
    points: 0,
    radarTickets: 2,
    maxUnlockedLevel: 1,
    currentLevel: 1,
    clearedLevels: {}, // { [levelId]: { clears, bestPoints } }
    houseTier: 0, // Starter: 3x3 camping tent
    ownedWigs: ['none'],
    ownedOutfits: ['starter'],
    ownedAccessories: ['none'],
    ownedFurniture: ['plant_small', 'camp_mat'],
    placedFurniture: [
      { uid: 'init_1', id: 'plant_small', x: 0, y: 0, rot: 0 },
      { uid: 'init_2', id: 'camp_mat', x: 2, y: 2, rot: 0 }
    ],
    hiddenKeys: [] // optional saved spots for sibling Battleship
  };
}

function createDefaultState() {
  return {
    version: 1,
    activeProfileId: 'p1',
    selectedSubject: 'math', // math | english | animal | korean | mixed
    playMode: 'solo', // solo | bluff | coop
    soundEnabled: true,
    freeExplore: false,
    hasSeenGestureHint: false,
    profiles: {
      p1: createDefaultProfile('p1', '제나', '#EE6F57', 'blue'),
      p2: createDefaultProfile('p2', '동생', '#4E9DE3', 'brown')
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const base = createDefaultState();
    return {
      ...base,
      ...parsed,
      profiles: {
        p1: { ...base.profiles.p1, ...(parsed.profiles?.p1 || {}) },
        p2: { ...base.profiles.p2, ...(parsed.profiles?.p2 || {}) }
      }
    };
  } catch {
    return createDefaultState();
  }
}

let state = loadState();
const listeners = new Set();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function emit() {
  save();
  for (const fn of listeners) {
    fn(state);
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function getActiveProfile() {
  return state.profiles[state.activeProfileId] || state.profiles.p1;
}

export function getSiblingProfile() {
  const otherId = state.activeProfileId === 'p1' ? 'p2' : 'p1';
  return state.profiles[otherId] || state.profiles.p2;
}

export function switchProfile() {
  state.activeProfileId = state.activeProfileId === 'p1' ? 'p2' : 'p1';
  emit();
}

export function setProfileNames(name1, name2) {
  const n1 = String(name1 || '').trim().slice(0, 10) || '제나';
  const n2 = String(name2 || '').trim().slice(0, 10) || '동생';
  state.profiles.p1.name = n1;
  state.profiles.p2.name = n2;
  emit();
}

export function setSelectedSubject(subject) {
  state.selectedSubject = subject;
  emit();
}

export function setPlayMode(mode) {
  state.playMode = mode;
  emit();
}

export function setSoundEnabledState(enabled) {
  state.soundEnabled = Boolean(enabled);
  emit();
}

export function setFreeExplore(enabled) {
  state.freeExplore = Boolean(enabled);
  emit();
}

export function markGestureHintSeen() {
  state.hasSeenGestureHint = true;
  emit();
}

export function setCurrentLevel(levelId) {
  const p = getActiveProfile();
  p.currentLevel = Math.max(1, Math.min(100, Number(levelId) || 1));
  emit();
}

export function setEyeColor(colorId) {
  getActiveProfile().eyeColor = colorId;
  emit();
}

export function addPoints(amount) {
  const p = getActiveProfile();
  p.points = Math.max(0, p.points + Math.round(amount));
  emit();
}

export function addPointsToProfile(profileId, amount) {
  const p = state.profiles[profileId];
  if (!p) return;
  p.points = Math.max(0, p.points + Math.round(amount));
  emit();
}

export function addRadarTickets(amount) {
  const p = getActiveProfile();
  p.radarTickets = Math.max(0, p.radarTickets + Math.round(amount));
  emit();
}

export function recordLevelClear(levelId, earnedPoints) {
  const p = getActiveProfile();
  p.points = Math.max(0, p.points + Math.round(earnedPoints));
  const prev = p.clearedLevels[levelId] || { clears: 0, bestPoints: 0 };
  p.clearedLevels[levelId] = {
    clears: prev.clears + 1,
    bestPoints: Math.max(prev.bestPoints, Math.round(earnedPoints))
  };
  if (levelId >= p.maxUnlockedLevel && levelId < 100) {
    p.maxUnlockedLevel = levelId + 1;
  }
  p.currentLevel = Math.min(100, levelId + 1);
  // Every 2 clears grants +1 radar ticket for House Battleship
  if (p.clearedLevels[levelId].clears === 1) {
    p.radarTickets += 1;
  }
  emit();
}

export function buyOrEquipAvatarItem(category, item) {
  const p = getActiveProfile();
  const ownedKey = category === 'wig' ? 'ownedWigs' : category === 'outfit' ? 'ownedOutfits' : 'ownedAccessories';
  const owned = p[ownedKey];

  if (owned.includes(item.id)) {
    p[category] = item.id;
    emit();
    return { status: 'equipped' };
  }
  if (p.points < item.price) {
    return { status: 'insufficient' };
  }
  p.points -= item.price;
  owned.push(item.id);
  p[category] = item.id;
  emit();
  return { status: 'bought' };
}

export function equipAvatarItem(category, itemId) {
  const p = getActiveProfile();
  const ownedKey = category === 'wig' ? 'ownedWigs' : category === 'outfit' ? 'ownedOutfits' : 'ownedAccessories';
  if (!p[ownedKey].includes(itemId)) return false;
  p[category] = itemId;
  emit();
  return true;
}

export function buyFurniture(item) {
  const p = getActiveProfile();
  if (p.ownedFurniture.includes(item.id)) {
    return { status: 'owned' };
  }
  if (p.points < item.price) {
    return { status: 'insufficient' };
  }
  p.points -= item.price;
  p.ownedFurniture.push(item.id);
  emit();
  return { status: 'bought' };
}

export function upgradeHouse() {
  const p = getActiveProfile();
  const nextTier = getHouseTier(p.houseTier + 1);
  if (p.houseTier >= 3) return { status: 'max' };
  if (p.points < nextTier.price) return { status: 'insufficient' };
  p.points -= nextTier.price;
  p.houseTier += 1;
  emit();
  return { status: 'upgraded', tier: nextTier };
}

export function placeFurnitureInHouse(furnId, x, y, rot = 0) {
  const p = getActiveProfile();
  if (!p.ownedFurniture.includes(furnId)) return false;
  const tier = getHouseTier(p.houseTier);
  const existing = p.placedFurniture.find((item) => item.id === furnId);
  const ignoreUid = existing ? existing.uid : null;
  if (!canPlaceFurniture(tier.gridSize, p.placedFurniture, furnId, x, y, rot, ignoreUid)) return false;
  const nextList = p.placedFurniture.filter((item) => item.id !== furnId);
  nextList.push({
    uid: existing ? existing.uid : `f_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    id: furnId,
    x,
    y,
    rot: ((rot % 4) + 4) % 4
  });
  p.placedFurniture = nextList;
  emit();
  return true;
}

export function removeFurnitureFromHouse(uid) {
  const p = getActiveProfile();
  p.placedFurniture = p.placedFurniture.filter((item) => item.uid !== uid);
  emit();
}

export function claimRandomBoxReward(reward) {
  if (!reward) return null;
  const p = getActiveProfile();
  if (reward.kind === 'avatar' && reward.item) {
    const ownedKey =
      reward.category === 'wig'
        ? 'ownedWigs'
        : reward.category === 'outfit'
          ? 'ownedOutfits'
          : 'ownedAccessories';
    if (!p[ownedKey].includes(reward.item.id)) {
      p[ownedKey].push(reward.item.id);
    }
    emit();
    return reward;
  }
  if (reward.kind === 'furniture' && reward.item) {
    if (!p.ownedFurniture.includes(reward.item.id)) {
      p.ownedFurniture.push(reward.item.id);
    }
    emit();
    return reward;
  }
  if (reward.kind === 'points') {
    p.points = Math.max(0, p.points + Math.round(reward.amount || 0));
    emit();
    return reward;
  }
  return null;
}

export function getSoloFriendHouse() {
  // Yeoul (friendly village neighbor) decorated 4x4 house for solo Battleship practice
  return {
    name: '여울이네',
    houseTier: 1,
    gridSize: 4,
    placedFurniture: [
      { uid: 'npc_1', id: 'cozy_bed', x: 0, y: 0, rot: 0 },
      { uid: 'npc_2', id: 'bookshelf', x: 3, y: 0, rot: 1 },
      { uid: 'npc_3', id: 'plant_small', x: 0, y: 3, rot: 0 },
      { uid: 'npc_4', id: 'soft_sofa', x: 1, y: 2, rot: 0 }
    ]
  };
}

export function resetAllData() {
  state = createDefaultState();
  emit();
}

export function getFurnitureMeta(id) {
  return FURNITURE.find((f) => f.id === id) || null;
}
