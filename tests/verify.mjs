// Automated Verification Suite for Jenna's Run + Solve
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { CLUSTERS, LEVELS, getLevel } from '../src/data/worlds.js';
import {
  WIGS, HAIR_COLORS, EYE_STYLES, EXPRESSIONS, OUTFITS, ACCESSORIES, JUMP_EFFECTS,
  HOUSE_TIERS, WALLPAPERS, FLOORINGS, FURNITURE,
  rotateCells, canPlaceFurniture, minManhattanDistance, rollLevelRandomBox
} from '../src/data/catalog.js';
import {
  ANIMAL_BANK, ENGLISH_BANK, KOREAN_BANK, MATH_RIDDLE_BANK, DIFFICULTY_TIERS,
  buildUpDownQuestion, generateQuizQuestion
} from '../src/data/quizzes.js';
import {
  createCoopCode, parseCoopCode, generateCoopBriefing
} from '../src/engine/coopCodes.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// 1. Worlds & 100 unique non-repeating stages
assert.equal(CLUSTERS.length, 10, 'Must have exactly 10 clusters');
assert.equal(LEVELS.length, 100, 'Must have exactly 100 levels');
const uniqueNames = new Set(LEVELS.map((l) => l.name));
assert.equal(uniqueNames.size, 100, `Expected 100 unique stage names, got ${uniqueNames.size}`);
for (let i = 1; i <= 100; i++) {
  const lv = getLevel(i);
  assert.equal(lv.id, i);
  assert.ok(lv.distance >= 400 && lv.distance <= 1500, `Invalid distance at Lv.${i}: ${lv.distance}`);
  assert.ok(lv.baseSpeed >= 1.0 && lv.baseSpeed <= 2.0, `Invalid speed at Lv.${i}: ${lv.baseSpeed}`);
  assert.ok(lv.clearReward >= 100, `Invalid reward at Lv.${i}`);
}
assert.ok(getLevel(100).distance > getLevel(1).distance, 'Distance must scale up');
assert.ok(getLevel(100).baseSpeed > getLevel(1).baseSpeed, 'Speed must scale up');

// 2. Catalog uniqueness, v4 expanded counts & Battleship grid math
assert.ok(WIGS.length >= 28, `Expected >=28 wigs, got ${WIGS.length}`);
assert.ok(HAIR_COLORS.length >= 24, `Expected >=24 hair colors, got ${HAIR_COLORS.length}`);
assert.ok(EYE_STYLES.length >= 14, `Expected >=14 eye styles, got ${EYE_STYLES.length}`);
assert.ok(EXPRESSIONS.length >= 14, `Expected >=14 expressions, got ${EXPRESSIONS.length}`);
assert.ok(OUTFITS.length >= 34, `Expected >=34 outfits, got ${OUTFITS.length}`);
assert.ok(ACCESSORIES.length >= 22, `Expected >=22 accessories, got ${ACCESSORIES.length}`);
assert.ok(JUMP_EFFECTS.length >= 12, `Expected >=12 jump effects, got ${JUMP_EFFECTS.length}`);
assert.ok(FURNITURE.length >= 30, `Expected >=30 furniture, got ${FURNITURE.length}`);
assert.ok(WALLPAPERS.length >= 12, `Expected >=12 wallpapers, got ${WALLPAPERS.length}`);
assert.ok(FLOORINGS.length >= 12, `Expected >=12 floorings, got ${FLOORINGS.length}`);
for (const [label, list] of [
  ['WIGS', WIGS], ['HAIR_COLORS', HAIR_COLORS], ['EYE_STYLES', EYE_STYLES],
  ['EXPRESSIONS', EXPRESSIONS], ['OUTFITS', OUTFITS], ['ACCESSORIES', ACCESSORIES],
  ['JUMP_EFFECTS', JUMP_EFFECTS], ['FURNITURE', FURNITURE], ['WALLPAPERS', WALLPAPERS], ['FLOORINGS', FLOORINGS]
]) {
  const ids = new Set(list.map((x) => x.id));
  assert.equal(ids.size, list.length, `${label} has duplicate IDs`);
}
assert.equal(HOUSE_TIERS.length, 5);
assert.equal(HOUSE_TIERS[0].gridSize, 3);
assert.equal(HOUSE_TIERS[4].gridSize, 7);

// Check L-shape rotation bounds
const lShape = FURNITURE.find((f) => f.id === 'corner_sofa').cells;
const rot1 = rotateCells(lShape, 1);
assert.equal(rot1.length, 3);
assert.ok(rot1.every(([x, y]) => x >= 0 && y >= 0), 'Rotated cells must normalize to >= 0');
assert.equal(canPlaceFurniture(3, [], 'corner_sofa', 0, 0, 0), true);
assert.equal(canPlaceFurniture(3, [], 'corner_sofa', 2, 0, 0), false, 'Should reject out-of-bounds L-shape');
assert.equal(canPlaceFurniture(3, [{ uid: 'a', id: 'plant_small', x: 0, y: 0, rot: 0 }], 'corner_sofa', 0, 0, 0), false, 'Should reject overlap');
assert.equal(minManhattanDistance([[2, 3], [0, 0]], 2, 1), 2);
assert.equal(minManhattanDistance([[1, 1]], 1, 1), 0);

// 3. Level-Clear Random Box distribution, uniqueness & full-ownership fallback
const starterProfile = {
  ownedWigs: ['none'],
  ownedHairColors: ['brown', 'black'],
  ownedEyeStyles: ['classic'],
  ownedExpressions: ['smile'],
  ownedOutfits: ['starter'],
  ownedAccessories: ['none'],
  ownedJumpEffects: ['none'],
  ownedWallpapers: ['cream_wall'],
  ownedFloorings: ['wood_floor'],
  ownedFurniture: ['plant_small', 'camp_mat']
};
const seenKinds = new Set();
for (let i = 0; i < 160; i++) {
  const r = rollLevelRandomBox(starterProfile, 1 + (i % 20));
  seenKinds.add(r.kind);
  if (r.kind === 'avatar') {
    assert.ok(r.item && r.item.id !== 'none' && r.item.id !== 'starter', 'Random box must not drop starter avatar item');
  } else if (r.kind === 'furniture') {
    assert.ok(r.item && !starterProfile.ownedFurniture.includes(r.item.id), 'Must not drop already owned furniture');
  } else if (r.kind === 'wallpaper') {
    assert.ok(r.item && !starterProfile.ownedWallpapers.includes(r.item.id), 'Must not drop already owned wallpaper');
  } else if (r.kind === 'flooring') {
    assert.ok(r.item && !starterProfile.ownedFloorings.includes(r.item.id), 'Must not drop already owned flooring');
  } else if (r.kind === 'points') {
    assert.ok(r.amount >= 80 && r.amount % 10 === 0, `Unexpected points drop: ${r.amount}`);
  } else {
    assert.fail(`Unexpected random box kind: ${r.kind}`);
  }
}
assert.ok(
  seenKinds.has('avatar') && seenKinds.has('furniture') && seenKinds.has('points') && seenKinds.has('wallpaper') && seenKinds.has('flooring'),
  `Expected all 5 drop kinds, got: ${[...seenKinds]}`
);

const fullProfile = {
  ownedWigs: WIGS.map((w) => w.id),
  ownedHairColors: HAIR_COLORS.map((h) => h.id),
  ownedEyeStyles: EYE_STYLES.map((e) => e.id),
  ownedExpressions: EXPRESSIONS.map((e) => e.id),
  ownedOutfits: OUTFITS.map((o) => o.id),
  ownedAccessories: ACCESSORIES.map((a) => a.id),
  ownedJumpEffects: JUMP_EFFECTS.map((j) => j.id),
  ownedWallpapers: WALLPAPERS.map((w) => w.id),
  ownedFloorings: FLOORINGS.map((f) => f.id),
  ownedFurniture: FURNITURE.map((f) => f.id)
};
for (let i = 0; i < 10; i++) {
  const r = rollLevelRandomBox(fullProfile, 50);
  assert.equal(r.kind, 'points', 'Fully owned profile must fall back to points');
}

// 4. Quiz bank counts & Up&Down binary-search guarantee
assert.ok(ANIMAL_BANK.length >= 30, `ANIMAL_BANK too small: ${ANIMAL_BANK.length}`);
assert.ok(ENGLISH_BANK.length >= 30, `ENGLISH_BANK too small: ${ENGLISH_BANK.length}`);
assert.ok(KOREAN_BANK.length >= 30, `KOREAN_BANK too small: ${KOREAN_BANK.length}`);
assert.ok(MATH_RIDDLE_BANK.length >= 15, `MATH_RIDDLE_BANK too small: ${MATH_RIDDLE_BANK.length}`);

// Verify Korean bank clue/answer consistency & no stray typos
for (const k of KOREAN_BANK) {
  assert.ok(k.pool.includes(k.answer), `Korean answer not in pool: ${k.id}`);
  assert.ok(!k.clue3.includes('바뀐 문제'), `Stale note in Korean clue3: ${k.id}`);
}
for (let i = 0; i < 20; i++) {
  const ud = buildUpDownQuestion(1 + i * 4, i % 2 === 0);
  assert.equal(ud.candidates.length, 7, 'Up&Down must have exactly 7 candidates for guaranteed 3-try binary search');
  for (let j = 1; j < ud.candidates.length; j++) {
    assert.ok(ud.candidates[j] > ud.candidates[j - 1], 'Up&Down candidates must be strictly sorted');
  }
  assert.ok(ud.candidates.includes(ud.target), 'Target must be in candidates');
}
assert.equal(DIFFICULTY_TIERS.length, 5, 'Expected 5 difficulty tiers');
for (const tier of DIFFICULTY_TIERS) {
  for (const sub of ['math', 'animal', 'english', 'korean', 'mixed']) {
    const q = generateQuizQuestion(sub, 5, { difficulty: tier.id });
    assert.ok(q.prompt && q.answer, `Missing prompt/answer for ${tier.id}/${sub}`);
  }
}

// 5. Co-op Code Round-Trip across all 100 levels & determinism
for (let lvl = 1; lvl <= 100; lvl++) {
  const code = createCoopCode(lvl, 'K7');
  const parsed = parseCoopCode(code);
  assert.equal(parsed.valid, true, `Failed parse for ${code}`);
  assert.equal(parsed.levelId, lvl, `Level mismatch for ${code}`);
  assert.equal(parsed.seed, 'K7');

  const b1 = generateCoopBriefing(lvl, 'K7');
  const b2 = generateCoopBriefing(lvl, 'K7');
  assert.deepEqual(b1, b2, `Co-op briefing not deterministic at Lv.${lvl}`);
  assert.notEqual(b1.safeCarColor, b1.forbiddenCarColor, 'Safe and forbidden car must differ');
  assert.notEqual(b1.realBoxRibbon, b1.trapBoxRibbon, 'Real and trap ribbon must differ');
}
assert.equal(parseCoopCode('  k7 01 ').levelId, 1, 'Should tolerate spaces/lowercase');
assert.equal(parseCoopCode('invalid').valid, false);

// 6. PWA assets, manifest, sw.js APP_SHELL & GitHub Pages relative-path check
function readPngDims(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = buf.subarray(0, 8);
  assert.deepEqual([...sig], [137, 80, 78, 71, 13, 10, 26, 10], `${filePath} invalid PNG signature`);
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}
assert.deepEqual(readPngDims(path.join(ROOT, 'assets/icon-192.png')), { w: 192, h: 192 });
assert.deepEqual(readPngDims(path.join(ROOT, 'assets/icon-512.png')), { w: 512, h: 512 });
assert.deepEqual(readPngDims(path.join(ROOT, 'assets/apple-touch-icon.png')), { w: 180, h: 180 });

// Verify all 44+ custom 3D clay WebP sprites exist and are non-empty
for (const f of FURNITURE) {
  const sp = path.join(ROOT, 'assets/sprites', `furn_${f.id}.webp`);
  assert.ok(fs.existsSync(sp) && fs.statSync(sp).size > 500, `Missing furniture sprite: ${sp}`);
}
for (let t = 0; t < HOUSE_TIERS.length; t++) {
  const sp = path.join(ROOT, 'assets/sprites', `house_${t}.webp`);
  assert.ok(fs.existsSync(sp) && fs.statSync(sp).size > 500, `Missing house sprite: ${sp}`);
}
for (const p of ['quiz_box_gold', 'quiz_box_bluff', 'coin_star', 'gift_box', 'car_toy', 'hurdle_low', 'barrier_high', 'tree_apple', 'tree_pine']) {
  const sp = path.join(ROOT, 'assets/sprites', `prop_${p}.webp`);
  assert.ok(fs.existsSync(sp) && fs.statSync(sp).size > 500, `Missing prop sprite: ${sp}`);
}
for (const a of ['flower_crown', 'gold_crown', 'bunny_ears', 'cat_ears', 'headband_ribbon', 'angel_wings', 'butterfly_wings', 'backpack_blue', 'detective_hat', 'party_hat', 'frog_hat', 'bear_ears', 'magic_wand']) {
  const sp = path.join(ROOT, 'assets/sprites', `acc_${a}.webp`);
  assert.ok(fs.existsSync(sp) && fs.statSync(sp).size > 500, `Missing accessory sprite: ${sp}`);
}
for (const b of ['red_dress', 'villager_tee', 'tee_white', 'hoodie_white', 'sweater_white', 'tank_white', 'overalls', 'dress_white', 'astronaut']) {
  const sp = path.join(ROOT, 'assets/sprites', `body_${b}.webp`);
  assert.ok(fs.existsSync(sp) && fs.statSync(sp).size > 500, `Missing body sprite: ${sp}`);
}
for (const c of [
  'head_clay_front', 'head_clay_back',
  'hair_bob_front', 'hair_bob_back',
  'hair_short_front', 'hair_short_back',
  'hair_long_back', 'hair_pigtails_back',
  'hair_ponytail_back', 'hair_buns_back'
]) {
  const sp = path.join(ROOT, 'assets/sprites', `${c}.webp`);
  assert.ok(fs.existsSync(sp) && fs.statSync(sp).size > 500, `Missing clay head/hair sprite: ${sp}`);
}

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
assert.equal(manifest.start_url, './');
assert.equal(manifest.scope, './');
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);

const swText = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const shellMatches = [...swText.matchAll(/'(\.\/[^']*)'/g)].map((m) => m[1]);
assert.ok(shellMatches.length >= 15, 'sw.js APP_SHELL looks too small');
for (const rel of shellMatches) {
  if (rel === './') continue;
  const full = path.join(ROOT, rel.slice(2));
  assert.ok(fs.existsSync(full), `sw.js APP_SHELL missing file: ${rel}`);
}

// Ensure no accidental root-leading /assets/, /src/, or /styles/ URLs
for (const file of ['index.html', 'manifest.webmanifest', 'sw.js']) {
  const txt = fs.readFileSync(path.join(ROOT, file), 'utf8');
  assert.ok(!/["']\/(assets|src|styles)\//.test(txt), `Absolute root-leading path found in ${file}`);
}

// Check index.html native <dialog> compliance (no role="dialog" or aria-modal)
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
assert.ok(!/role=["']dialog["']/.test(indexHtml), 'Native <dialog> must not set role="dialog"');
assert.ok(!/aria-modal=/.test(indexHtml), 'Native <dialog> must not set aria-modal');

console.log('ALL VERIFICATIONS PASSED:', {
  clusters: CLUSTERS.length,
  levels: LEVELS.length,
  uniqueNames: uniqueNames.size,
  wigs: WIGS.length,
  hairColors: HAIR_COLORS.length,
  eyeStyles: EYE_STYLES.length,
  expressions: EXPRESSIONS.length,
  outfits: OUTFITS.length,
  accessories: ACCESSORIES.length,
  jumpEffects: JUMP_EFFECTS.length,
  houseTiers: HOUSE_TIERS.length,
  furniture: FURNITURE.length,
  wallpapers: WALLPAPERS.length,
  floorings: FLOORINGS.length,
  animals: ANIMAL_BANK.length,
  english: ENGLISH_BANK.length,
  korean: KOREAN_BANK.length,
  mathRiddles: MATH_RIDDLE_BANK.length,
  appShellFiles: shellMatches.length
});
