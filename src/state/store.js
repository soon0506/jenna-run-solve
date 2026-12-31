// Persistent localStorage state (v2): Dynamic Multi-Profile + Full AC Closet + Custom Mask/Tee Art + Difficulty Tier

import { FURNITURE, CATEGORY_META, getHouseTier, canPlaceFurniture } from '../data/catalog.js';

const STORAGE_KEY = 'jenna_run_solve_v1';

export const PROFILE_ACCENT_COLORS = ['#EE6F57', '#4E9DE3', '#58B35E', '#F5B32E', '#9C6BD6', '#EC7FA9', '#3DB3BE'];

function createDefaultProfile(id, name, accentColor = '#EE6F57', eyeColor = 'blue') {
  return {
    id,
    name,
    accentColor,
    eyeColor,
    wig: 'none', // Starter: bald
    hairColor: 'brown',
    eyeStyle: 'classic',
    expression: 'smile',
    outfit: 'starter', // Starter: white tank + briefs
    accessory: 'none',
    jumpEffect: 'none',
    wallpaper: 'cream_wall',
    flooring: 'wood_floor',
    customMaskData: null, // data URL (128x128 PNG)
    customTeeData: null,  // data URL (128x128 PNG)
    points: 0,
    radarTickets: 2,
    maxUnlockedLevel: 1,
    currentLevel: 1,
    clearedLevels: {},
    houseTier: 0,
    ownedWigs: ['none'],
    ownedHairColors: ['brown', 'black'],
    ownedEyeStyles: ['classic'],
    ownedExpressions: ['smile'],
    ownedOutfits: ['starter'],
    ownedAccessories: ['none'],
    ownedJumpEffects: ['none'],
    ownedWallpapers: ['cream_wall'],
    ownedFloorings: ['wood_floor'],
    ownedFurniture: ['plant_small', 'camp_mat'],
    placedFurniture: [
      { uid: 'init_1', id: 'plant_small', x: 0, y: 0, rot: 0 },
      { uid: 'init_2', id: 'camp_mat', x: 2, y: 2, rot: 0 }
    ]
  };
}

function hydrateProfile(raw, fallbackId) {
  const base = createDefaultProfile(fallbackId, raw?.name || '친구', raw?.accentColor || '#EE6F57', raw?.eyeColor || 'brown');
  const merged = { ...base, ...(raw || {}) };
  merged.ownedWigs = Array.from(new Set(['none', ...(merged.ownedWigs || [])]));
  merged.ownedHairColors = Array.from(new Set(['brown', 'black', ...(merged.ownedHairColors || [])]));
  merged.ownedEyeStyles = Array.from(new Set(['classic', ...(merged.ownedEyeStyles || [])]));
  merged.ownedExpressions = Array.from(new Set(['smile', ...(merged.ownedExpressions || [])]));
  merged.ownedOutfits = Array.from(new Set(['starter', ...(merged.ownedOutfits || [])]));
  merged.ownedAccessories = Array.from(new Set(['none', ...(merged.ownedAccessories || [])]));
  merged.ownedJumpEffects = Array.from(new Set(['none', ...(merged.ownedJumpEffects || [])]));
  merged.ownedWallpapers = Array.from(new Set(['cream_wall', ...(merged.ownedWallpapers || [])]));
  merged.ownedFloorings = Array.from(new Set(['wood_floor', ...(merged.ownedFloorings || [])]));
  return merged;
}

function createDefaultState() {
  return {
    version: 2,
    activeProfileId: 'p1',
    profileOrder: ['p1', 'p2'],
    selectedSubject: 'math',
    difficulty: 'lower', // kindergarten | lower | upper | teen | adult
    playMode: 'solo',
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
    const profiles = {};
    const order = Array.isArray(parsed.profileOrder) && parsed.profileOrder.length > 0
      ? parsed.profileOrder.filter((id) => parsed.profiles?.[id])
      : Object.keys(parsed.profiles || base.profiles);
    for (const id of order) {
      profiles[id] = hydrateProfile(parsed.profiles[id], id);
    }
    if (order.length === 0) {
      return createDefaultState();
    }
    const activeId = profiles[parsed.activeProfileId] ? parsed.activeProfileId : order[0];
    return {
      ...base,
      ...parsed,
      version: 2,
      profileOrder: order,
      activeProfileId: activeId,
      difficulty: parsed.difficulty || 'lower',
      profiles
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
    // Gracefully handle storage quota limits
  }
}

function emit() {
  save();
  for (const fn of listeners) fn(state);
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function getAllProfiles() {
  return state.profileOrder.map((id) => state.profiles[id]).filter(Boolean);
}

export function getActiveProfile() {
  return state.profiles[state.activeProfileId] || getAllProfiles()[0];
}

export function getOtherProfiles() {
  return getAllProfiles().filter((p) => p.id !== state.activeProfileId);
}

export function getSiblingProfile() {
  return getOtherProfiles()[0] || getActiveProfile();
}

export function selectProfile(profileId) {
  if (!state.profiles[profileId]) return false;
  state.activeProfileId = profileId;
  emit();
  return true;
}

export function switchProfile() {
  const order = state.profileOrder;
  const idx = order.indexOf(state.activeProfileId);
  const nextId = order[(idx + 1) % order.length];
  selectProfile(nextId);
}

export function addProfile(name, accentColor = null) {
  const cleanName = String(name || '').trim().slice(0, 10);
  if (!cleanName) return null;
  const id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
  const color = accentColor || PROFILE_ACCENT_COLORS[state.profileOrder.length % PROFILE_ACCENT_COLORS.length];
  const prof = createDefaultProfile(id, cleanName, color, 'brown');
  state.profiles[id] = prof;
  state.profileOrder.push(id);
  state.activeProfileId = id;
  emit();
  return prof;
}

export function renameProfile(profileId, name) {
  const prof = state.profiles[profileId];
  if (!prof) return;
  const clean = String(name || '').trim().slice(0, 10);
  if (clean) {
    prof.name = clean;
    emit();
  }
}

export function deleteProfile(profileId) {
  if (state.profileOrder.length <= 1) return false;
  if (!state.profiles[profileId]) return false;
  delete state.profiles[profileId];
  state.profileOrder = state.profileOrder.filter((id) => id !== profileId);
  if (state.activeProfileId === profileId) {
    state.activeProfileId = state.profileOrder[0];
  }
  emit();
  return true;
}

export function setProfileNames(name1, name2) {
  const list = getAllProfiles();
  if (list[0]) list[0].name = String(name1 || '').trim().slice(0, 10) || list[0].name;
  if (list[1]) list[1].name = String(name2 || '').trim().slice(0, 10) || list[1].name;
  emit();
}

export function setSelectedSubject(subject) {
  state.selectedSubject = subject;
  emit();
}

export function setDifficulty(difficulty) {
  state.difficulty = difficulty;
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

export function setCustomArt(kind, dataUrl) {
  const p = getActiveProfile();
  if (kind === 'mask') {
    p.customMaskData = dataUrl || null;
    if (p.ownedAccessories.includes('custom_mask')) p.accessory = 'custom_mask';
  } else if (kind === 'tee') {
    p.customTeeData = dataUrl || null;
    if (p.ownedOutfits.includes('custom_tee')) p.outfit = 'custom_tee';
  }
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
  if (p.clearedLevels[levelId].clears === 1) {
    p.radarTickets += 1;
  }
  emit();
}

export function buyOrEquipAvatarItem(category, item) {
  const meta = CATEGORY_META[category];
  if (!meta) return { status: 'invalid' };
  const p = getActiveProfile();
  const owned = p[meta.ownedKey];

  if (owned.includes(item.id)) {
    p[meta.equipKey] = item.id;
    emit();
    return { status: 'equipped' };
  }
  if (p.points < item.price) {
    return { status: 'insufficient' };
  }
  p.points -= item.price;
  owned.push(item.id);
  p[meta.equipKey] = item.id;
  emit();
  return { status: 'bought' };
}

export function equipAvatarItem(category, itemId) {
  const meta = CATEGORY_META[category];
  if (!meta) return false;
  const p = getActiveProfile();
  if (!p[meta.ownedKey].includes(itemId)) return false;
  p[meta.equipKey] = itemId;
  emit();
  return true;
}

export function buyFurniture(item) {
  const p = getActiveProfile();
  if (p.ownedFurniture.includes(item.id)) return { status: 'owned' };
  if (p.points < item.price) return { status: 'insufficient' };
  p.points -= item.price;
  p.ownedFurniture.push(item.id);
  emit();
  return { status: 'bought' };
}

export function buyOrEquipHouseStyle(kind, item) {
  const p = getActiveProfile();
  const ownedKey = kind === 'wallpaper' ? 'ownedWallpapers' : 'ownedFloorings';
  const equipKey = kind === 'wallpaper' ? 'wallpaper' : 'flooring';
  const owned = p[ownedKey];
  if (owned.includes(item.id)) {
    p[equipKey] = item.id;
    emit();
    return { status: 'equipped' };
  }
  if (p.points < item.price) return { status: 'insufficient' };
  p.points -= item.price;
  owned.push(item.id);
  p[equipKey] = item.id;
  emit();
  return { status: 'bought' };
}

export function upgradeHouse() {
  const p = getActiveProfile();
  const nextTier = getHouseTier(p.houseTier + 1);
  if (p.houseTier >= 4) return { status: 'max' };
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
    const meta = CATEGORY_META[reward.category];
    if (meta && !p[meta.ownedKey].includes(reward.item.id)) {
      p[meta.ownedKey].push(reward.item.id);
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
  if (reward.kind === 'wallpaper' && reward.item) {
    if (!p.ownedWallpapers.includes(reward.item.id)) {
      p.ownedWallpapers.push(reward.item.id);
    }
    emit();
    return reward;
  }
  if (reward.kind === 'flooring' && reward.item) {
    if (!p.ownedFloorings.includes(reward.item.id)) {
      p.ownedFloorings.push(reward.item.id);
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
