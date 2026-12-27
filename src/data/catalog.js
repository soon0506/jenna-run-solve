// Avatar Wigs, Outfits, Accessories, House Tiers, Furniture (Battleship Shapes) & Level-Clear Random Box

export const EYE_COLORS = [
  { id: 'brown', label: '초코 밤색', color: '#5A3A28', dark: '#2E1A10' },
  { id: 'blue', label: '하늘 파랑', color: '#3962B5', dark: '#1B3161' },
  { id: 'green', label: '새싹 초록', color: '#3B8A4E', dark: '#1A4524' },
  { id: 'amber', label: '꿀빛 호박', color: '#C98324', dark: '#6E4208' },
  { id: 'violet', label: '포도 보라', color: '#7D4DB5', dark: '#3E2061' },
  { id: 'dark', label: '까만 눈동자', color: '#2F2622', dark: '#14100E' }
];

export const WIGS = [
  { id: 'none', name: '기본 반짝 민머리', price: 0, style: 'bald', color: '#FFD9B8', shade: '#F0BC92', tag: '기본' },
  { id: 'bob_brown', name: '밤톨 바가지 단발', price: 120, style: 'short_boy', color: '#9C5530', shade: '#6E3619', tag: '인기' },
  { id: 'bob_gold', name: '금발 똑단발', price: 160, style: 'bob', color: '#E7B64C', shade: '#B88322', tag: '인기' },
  { id: 'pigtails_pink', name: '딸기 양갈래', price: 220, style: 'pigtails', color: '#F07DA4', shade: '#C44D78', tag: '귀여움' },
  { id: 'curly_mint', name: '구름 민트 파마', price: 260, style: 'curly', color: '#59C2A8', shade: '#318E77', tag: '상큼' },
  { id: 'spiky_navy', name: '번개 뾰족 머리', price: 290, style: 'spiky', color: '#38528C', shade: '#1F3058', tag: '씩씩' },
  { id: 'ponytail_coral', name: '피치 포니테일', price: 340, style: 'ponytail', color: '#F2815A', shade: '#BC502C', tag: '스포티' },
  { id: 'twin_buns', name: '동글 만두머리', price: 390, style: 'buns', color: '#614132', shade: '#3B2319', tag: '귀여움' },
  { id: 'long_lavender', name: '라벤더 긴 생머리', price: 460, style: 'long', color: '#A683E8', shade: '#7451BA', tag: '우아' },
  { id: 'afro_choco', name: '몽실 초코 아프로', price: 520, style: 'afro', color: '#593B2C', shade: '#362117', tag: '유니크' },
  { id: 'silver_star', name: '은빛 별똥별 컷', price: 680, style: 'short_boy', color: '#C5D3E8', shade: '#879BBA', tag: '레어' },
  { id: 'rainbow_wave', name: '무지개 웨이브', price: 820, style: 'long', color: '#FF78A5', shade: '#6B9BFF', rainbow: true, tag: '스페셜' },
  { id: 'galaxy_long', name: '은하수 롱 헤어', price: 960, style: 'ponytail', color: '#3D3B8E', shade: '#1F1B52', sparkly: true, tag: '전설' }
];

export const OUTFITS = [
  { id: 'starter', name: '흰 런닝 + 팬티', price: 0, style: 'starter', primary: '#FFFFFF', secondary: '#F2EDE2', accent: '#E8E0CF', tag: '기본' },
  { id: 'villager_tee', name: '크림 티 + 체크 셔츠', price: 140, style: 'plaid_tee', primary: '#FFF7DF', secondary: '#5D4037', accent: '#6DB048', shoe: '#2E67E6', tag: '추천' },
  { id: 'red_dress', name: '빨간 리본 원피스', price: 180, style: 'red_dress', primary: '#FFF6DE', secondary: '#E03D31', accent: '#FF7C6B', shoe: '#D12F23', tag: '추천' },
  { id: 'overalls', name: '청멜빵 바지', price: 240, style: 'overalls', primary: '#FFCC4D', secondary: '#4578C4', accent: '#E05742', shoe: '#7A4A28', tag: '활발' },
  { id: 'dino_pj', name: '공룡 잠옷', price: 310, style: 'dino', primary: '#63C276', secondary: '#C9F2A8', accent: '#3B8A4E', shoe: '#3B8A4E', tag: '귀여움' },
  { id: 'surfer', name: '파도 래시가드', price: 340, style: 'sporty', primary: '#33B7C9', secondary: '#245E99', accent: '#FFE066', shoe: '#245E99', tag: '시원' },
  { id: 'chef', name: '꼬마 요리사복', price: 380, style: 'apron', primary: '#FFFFFF', secondary: '#3B3F4A', accent: '#E85E45', shoe: '#3B3F4A', tag: '맛있음' },
  { id: 'winter_coat', name: '포근 패딩 점퍼', price: 440, style: 'puffer', primary: '#FF7E6B', secondary: '#4B5B78', accent: '#FFF2DC', shoe: '#7A4B2E', tag: '따뜻' },
  { id: 'detective', name: '탐정 트렌치코트', price: 520, style: 'coat', primary: '#C99F6E', secondary: '#6E4C2D', accent: '#E04D43', shoe: '#4E3422', tag: '추리' },
  { id: 'pirate', name: '보물섬 선장 조끼', price: 600, style: 'pirate', primary: '#FFF7E8', secondary: '#A83232', accent: '#F0BC3A', shoe: '#3E2723', tag: '모험' },
  { id: 'wizard', name: '별빛 마법사 로브', price: 720, style: 'robe', primary: '#4947A6', secondary: '#2B286E', accent: '#FFD65C', shoe: '#69409E', tag: '마법' },
  { id: 'astronaut', name: '우주 비행사 슈트', price: 850, style: 'space', primary: '#F5F7FC', secondary: '#D1DAE8', accent: '#FF6B4A', shoe: '#52617A', tag: '우주' },
  { id: 'royal', name: '황금 망토 정장', price: 980, style: 'royal', primary: '#FFF5E0', secondary: '#D13B47', accent: '#FFC93C', shoe: '#7A4B00', tag: '전설' }
];

export const ACCESSORIES = [
  { id: 'none', name: '없음', price: 0, style: 'none', tag: '기본' },
  { id: 'flower_crown', name: '알록달록 화관', price: 110, style: 'flower_crown', tag: '추천' },
  { id: 'ribbon_pin', name: '체리 리본 핀', price: 130, style: 'ribbon_pin', tag: '귀여움' },
  { id: 'backpack_blue', name: '파란 탐험 배낭', price: 170, style: 'backpack', color: '#2965DB', tag: '추천' },
  { id: 'round_glasses', name: '동글 똑똑 안경', price: 210, style: 'glasses', tag: '추리' },
  { id: 'cat_ears', name: '야옹 고양이 귀', price: 260, style: 'cat_ears', tag: '귀여움' },
  { id: 'bunny_ears', name: '깡총 토끼 귀', price: 290, style: 'bunny_ears', tag: '귀여움' },
  { id: 'star_shades', name: '별빛 선글라스', price: 360, style: 'shades', tag: '멋짐' },
  { id: 'detective_hat', name: '명탐정 모자', price: 440, style: 'detective_hat', tag: '추리' },
  { id: 'angel_wings', name: '폭신 천사 날개', price: 620, style: 'wings', tag: '레어' },
  { id: 'gold_crown', name: '반짝 황금 왕관', price: 780, style: 'crown', tag: '전설' }
];

export const HOUSE_TIERS = [
  { tier: 0, name: '캠핑 텐트', gridSize: 3, price: 0, keysCount: 2, maxProbes: 6, desc: '아기자기한 3×3 방이에요' },
  { tier: 1, name: '통나무 오두막', gridSize: 4, price: 500, keysCount: 2, maxProbes: 8, desc: '따뜻한 4×4 나무 방으로 넓어져요' },
  { tier: 2, name: '빨간 지붕 2층 집', gridSize: 5, price: 1400, keysCount: 3, maxProbes: 12, desc: '커다란 5×5 방! 보물 숨기기 최고!' },
  { tier: 3, name: '별빛 정원 대저택', gridSize: 6, price: 2800, keysCount: 3, maxProbes: 16, desc: '꿈의 6×6 대저택 완성!' }
];

// Explicit cell arrays relative to anchor [0,0] for Battleship grid placement
export const FURNITURE = [
  { id: 'plant_small', name: '작은 화분', price: 0, color: '#83CC68', stroke: '#4A8C35', shapeLabel: '1×1', cells: [[0, 0]], icon: 'plant' },
  { id: 'camp_mat', name: '곰인형 방석', price: 0, color: '#F5B971', stroke: '#B07432', shapeLabel: '1×1', cells: [[0, 0]], icon: 'bear' },
  { id: 'star_lamp', name: '별 스탠드', price: 110, color: '#FFE375', stroke: '#C29612', shapeLabel: '1×1', cells: [[0, 0]], icon: 'lamp' },
  { id: 'puppy_bed', name: '강아지 쿠션', price: 130, color: '#F79D8E', stroke: '#B55748', shapeLabel: '1×1', cells: [[0, 0]], icon: 'cushion' },
  { id: 'mini_chest', name: '미니 보물상자', price: 160, color: '#C98A42', stroke: '#7A4C18', shapeLabel: '1×1', cells: [[0, 0]], icon: 'chest' },
  { id: 'cozy_bed', name: '포근한 침대', price: 190, color: '#9BD4F7', stroke: '#4C84A8', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'bed' },
  { id: 'soft_sofa', name: '푹신한 소파', price: 220, color: '#F29C9C', stroke: '#AC4E4E', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'sofa' },
  { id: 'wood_desk', name: '원목 책상', price: 240, color: '#D4A876', stroke: '#875F35', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'desk' },
  { id: 'aquarium', name: '반짝 어항', price: 280, color: '#6CD9E8', stroke: '#278896', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'fish' },
  { id: 'bookshelf', name: '동화 책장', price: 300, color: '#BA885E', stroke: '#704928', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'book' },
  { id: 'grand_piano', name: '그랜드 피아노', price: 420, color: '#4A434D', stroke: '#211C24', shapeLabel: '3×1', cells: [[0, 0], [1, 0], [2, 0]], icon: 'piano' },
  { id: 'dining_table', name: '원목 식탁', price: 380, color: '#DFBA88', stroke: '#8F6A3B', shapeLabel: '3×1', cells: [[0, 0], [1, 0], [2, 0]], icon: 'table' },
  { id: 'train_set', name: '미니 기차선로', price: 460, color: '#78C7A8', stroke: '#348063', shapeLabel: '3×1', cells: [[0, 0], [1, 0], [2, 0]], icon: 'train' },
  { id: 'corner_sofa', name: 'L자 코너 소파', price: 520, color: '#C99BF0', stroke: '#784A9E', shapeLabel: 'L자 3칸', cells: [[0, 0], [1, 0], [0, 1]], icon: 'lsofa' },
  { id: 'star_rug', name: '별빛 큰 러그', price: 600, color: '#FFE8A6', stroke: '#C99A32', shapeLabel: '2×2', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], icon: 'rug' }
];

export function getCatalogItem(category, id) {
  if (category === 'wig') return WIGS.find((i) => i.id === id) || WIGS[0];
  if (category === 'outfit') return OUTFITS.find((i) => i.id === id) || OUTFITS[0];
  if (category === 'accessory') return ACCESSORIES.find((i) => i.id === id) || ACCESSORIES[0];
  if (category === 'furniture') return FURNITURE.find((i) => i.id === id) || null;
  return null;
}

export function getHouseTier(tier) {
  const clamped = Math.max(0, Math.min(HOUSE_TIERS.length - 1, Number(tier) || 0));
  return HOUSE_TIERS[clamped];
}

// Battleship grid helpers
export function rotateCells(cells, rot = 0) {
  const turns = ((rot % 4) + 4) % 4;
  let result = cells.map(([x, y]) => [x, y]);
  for (let i = 0; i < turns; i++) {
    result = result.map(([x, y]) => [-y, x]);
  }
  const minX = Math.min(...result.map((c) => c[0]));
  const minY = Math.min(...result.map((c) => c[1]));
  return result.map(([x, y]) => [x - minX, y - minY]);
}

export function getPlacedCells(placement) {
  const furn = FURNITURE.find((f) => f.id === placement.id);
  if (!furn) return [];
  const rotated = rotateCells(furn.cells, placement.rot || 0);
  return rotated.map(([dx, dy]) => [placement.x + dx, placement.y + dy]);
}

export function getOccupiedMap(placedList, ignoreUid = null) {
  const map = new Map();
  for (const p of placedList || []) {
    if (ignoreUid && p.uid === ignoreUid) continue;
    for (const [cx, cy] of getPlacedCells(p)) {
      map.set(`${cx},${cy}`, p);
    }
  }
  return map;
}

export function canPlaceFurniture(gridSize, placedList, furnId, x, y, rot = 0, ignoreUid = null) {
  const furn = FURNITURE.find((f) => f.id === furnId);
  if (!furn) return false;
  const cells = rotateCells(furn.cells, rot);
  const occupied = getOccupiedMap(placedList, ignoreUid);
  for (const [dx, dy] of cells) {
    const cx = x + dx;
    const cy = y + dy;
    if (cx < 0 || cy < 0 || cx >= gridSize || cy >= gridSize) return false;
    if (occupied.has(`${cx},${cy}`)) return false;
  }
  return true;
}

export function minManhattanDistance(targetCoords, x, y) {
  if (!targetCoords || targetCoords.length === 0) return -1;
  let best = Infinity;
  for (const [tx, ty] of targetCoords) {
    const d = Math.abs(tx - x) + Math.abs(ty - y);
    if (d < best) best = d;
  }
  return best === Infinity ? -1 : best;
}

// Level-Clear Random Box roller (Avatar item / Furniture / Bonus Points)
function pickWeightedByPrice(items, levelId, rng) {
  // Gently favor affordable items on early levels so progress feels rewarding
  const bias = Math.max(0.25, 1.3 - (levelId - 1) * 0.012);
  const weights = items.map((it) => 1 / Math.pow(Math.max(100, it.price) / 100, bias));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function rollLevelRandomBox(profile, levelId = 1, rng = Math.random) {
  const ownedWigs = new Set(profile?.ownedWigs || ['none']);
  const ownedOutfits = new Set(profile?.ownedOutfits || ['starter']);
  const ownedAccessories = new Set(profile?.ownedAccessories || ['none']);
  const ownedFurniture = new Set(profile?.ownedFurniture || []);

  const avatarPool = [
    ...WIGS.filter((w) => w.id !== 'none' && !ownedWigs.has(w.id)).map((item) => ({ category: 'wig', item })),
    ...OUTFITS.filter((o) => o.id !== 'starter' && !ownedOutfits.has(o.id)).map((item) => ({ category: 'outfit', item })),
    ...ACCESSORIES.filter((a) => a.id !== 'none' && !ownedAccessories.has(a.id)).map((item) => ({ category: 'accessory', item }))
  ];
  const furniturePool = FURNITURE.filter((f) => f.price > 0 && !ownedFurniture.has(f.id));

  const hasAvatar = avatarPool.length > 0;
  const hasFurniture = furniturePool.length > 0;

  let chosenKind = 'points';
  if (hasAvatar || hasFurniture) {
    const roll = rng();
    if (hasAvatar && hasFurniture) {
      if (roll < 0.42) chosenKind = 'avatar';
      else if (roll < 0.75) chosenKind = 'furniture';
      else chosenKind = 'points';
    } else if (hasAvatar) {
      chosenKind = roll < 0.65 ? 'avatar' : 'points';
    } else {
      chosenKind = roll < 0.65 ? 'furniture' : 'points';
    }
  }

  if (chosenKind === 'avatar') {
    const items = avatarPool.map((entry) => entry.item);
    const picked = pickWeightedByPrice(items, levelId, rng);
    const entry = avatarPool.find((e) => e.item.id === picked.id);
    return {
      kind: 'avatar',
      category: entry.category,
      item: entry.item
    };
  }

  if (chosenKind === 'furniture') {
    const picked = pickWeightedByPrice(furniturePool, levelId, rng);
    return {
      kind: 'furniture',
      item: picked
    };
  }

  const base = 80 + Math.min(180, Math.floor((levelId - 1) * 2));
  const variance = Math.floor(rng() * 7) * 10;
  const amount = Math.round((base + variance) / 10) * 10;
  let label = '반짝 포인트 주머니';
  if (amount >= 220) label = '대박 보물 주머니';
  else if (amount >= 140) label = '황금 보따리';
  return {
    kind: 'points',
    amount,
    label
  };
}
