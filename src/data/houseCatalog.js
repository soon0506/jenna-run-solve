// House Catalog (v4): 5 House Tiers (up to 7x7), 12 Wallpapers, 12 Floorings, 30 Furniture pieces & 12 Jump Special Effects

export const HOUSE_TIERS = [
  { tier: 0, name: '캠핑 텐트', gridSize: 3, price: 0, keysCount: 2, maxProbes: 6, desc: '아기자기한 3×3 방이에요' },
  { tier: 1, name: '통나무 오두막', gridSize: 4, price: 500, keysCount: 2, maxProbes: 8, desc: '따뜻한 4×4 나무 방으로 넓어져요' },
  { tier: 2, name: '빨간 지붕 2층 집', gridSize: 5, price: 1400, keysCount: 3, maxProbes: 12, desc: '커다란 5×5 방! 보물 숨기기 최고!' },
  { tier: 3, name: '별빛 정원 대저택', gridSize: 6, price: 2800, keysCount: 3, maxProbes: 16, desc: '꿈의 6×6 대저택 완성!' },
  { tier: 4, name: '하늘 정원 왕국 성', gridSize: 7, price: 4800, keysCount: 4, maxProbes: 22, desc: '구름 위 7×7 왕국 성! 최고 등급!' }
];

export const WALLPAPERS = [
  { id: 'cream_wall', name: '따뜻한 크림 벽지', price: 0, top: '#FFF7E4', bottom: '#F4E5C8', trim: '#D6B88C', pattern: 'stripe', coziness: 10, tag: '기본' },
  { id: 'sky_cloud', name: '하늘 구름 벽지', price: 120, top: '#8FD4FA', bottom: '#DDF4FF', trim: '#FFFFFF', pattern: 'cloud', coziness: 18, tag: '산뜻' },
  { id: 'sakura_wall', name: '벚꽃 꽃무늬 벽지', price: 160, top: '#FFD9E6', bottom: '#FFF0F5', trim: '#E8A7BE', pattern: 'flower', coziness: 22, tag: '봄날' },
  { id: 'mint_check', name: '민트 체크 벽지', price: 180, top: '#BCEEE0', bottom: '#E5FAF4', trim: '#7CC7B3', pattern: 'check', coziness: 24, tag: '상큼' },
  { id: 'forest_log', name: '숲속 통나무 벽지', price: 210, top: '#B88454', bottom: '#D6A876', trim: '#7A512D', pattern: 'log', coziness: 28, tag: '포근' },
  { id: 'ocean_wave', name: '바다 파도 벽지', price: 240, top: '#5BC5DB', bottom: '#C6F1FA', trim: '#FFFFFF', pattern: 'wave', coziness: 30, tag: '시원' },
  { id: 'candy_wall', name: '딸기 과자 벽지', price: 290, top: '#FFB8CE', bottom: '#FFE5EC', trim: '#FFF5E8', pattern: 'dots', coziness: 34, tag: '달콤' },
  { id: 'retro_brick', name: '레트로 벽돌 벽지', price: 320, top: '#C97B5E', bottom: '#E09F87', trim: '#7A4835', pattern: 'brick', coziness: 36, tag: '아늑' },
  { id: 'star_night', name: '별빛 밤하늘 벽지', price: 380, top: '#2B366B', bottom: '#505FA3', trim: '#FFE084', pattern: 'star', coziness: 42, tag: '몽환' },
  { id: 'rainbow_pastel', name: '무지개 파스텔 벽지', price: 460, top: '#FFE0EC', bottom: '#E0F4FF', trim: '#FFD67A', pattern: 'rainbow', coziness: 48, tag: '스페셜' },
  { id: 'galaxy_wall', name: '은하수 우주 벽지', price: 580, top: '#1E1A4A', bottom: '#4D3B94', trim: '#7CE8FF', pattern: 'galaxy', coziness: 56, tag: '레어' },
  { id: 'royal_gold', name: '왕실 골드 벽지', price: 680, top: '#8C3B47', bottom: '#B85460', trim: '#FFD666', pattern: 'royal', coziness: 65, tag: '전설' }
];

export const FLOORINGS = [
  { id: 'wood_floor', name: '원목 마루 바닥', price: 0, base: '#E4C08E', alt: '#D4AD76', pattern: 'plank', coziness: 10, tag: '기본' },
  { id: 'checker_tile', name: '체커 타일 바닥', price: 120, base: '#FFF9ED', alt: '#E8D2AE', pattern: 'check', coziness: 18, tag: '깔끔' },
  { id: 'grass_floor', name: '폭신 잔디 바닥', price: 160, base: '#8ED468', alt: '#78C252', pattern: 'grass', coziness: 22, tag: '자연' },
  { id: 'sand_floor', name: '해변 모래 바닥', price: 180, base: '#F5DA9A', alt: '#E8C57B', pattern: 'dots', coziness: 24, tag: '해변' },
  { id: 'pink_rug_floor', name: '딸기우유 카펫', price: 210, base: '#FFD1DE', alt: '#F5B5C7', pattern: 'check', coziness: 28, tag: '귀여움' },
  { id: 'cloud_floor', name: '구름 폭신 바닥', price: 260, base: '#F5F9FF', alt: '#DCE8FF', pattern: 'cloud', coziness: 32, tag: '하늘' },
  { id: 'herringbone', name: '헤링본 우드 마루', price: 290, base: '#C79262', alt: '#B27C4D', pattern: 'plank', coziness: 35, tag: '감성' },
  { id: 'tatami_floor', name: '다다미 돗자리', price: 320, base: '#D4CC85', alt: '#C4BC72', pattern: 'tatami', coziness: 38, tag: '포근' },
  { id: 'ice_floor', name: '눈꽃 얼음 바닥', price: 380, base: '#CBEBFF', alt: '#B0DCF5', pattern: 'star', coziness: 42, tag: '겨울' },
  { id: 'choco_tile', name: '초콜릿 타일 바닥', price: 440, base: '#8F5B3C', alt: '#75462C', pattern: 'check', coziness: 46, tag: '달콤' },
  { id: 'star_marble', name: '별빛 대리석 바닥', price: 560, base: '#EFEAF8', alt: '#DDD3F0', pattern: 'star', coziness: 56, tag: '레어' },
  { id: 'space_metal', name: '우주 메탈 바닥', price: 680, base: '#4B5580', alt: '#3A4266', pattern: 'grid', coziness: 65, tag: '전설' }
];

// 30 Illustrated Furniture Pieces (keep all 18 previous IDs + 12 new ones!)
export const FURNITURE = [
  { id: 'plant_small', name: '작은 화분', price: 0, color: '#83CC68', stroke: '#4A8C35', shapeLabel: '1×1', cells: [[0, 0]], icon: 'plant', coziness: 12 },
  { id: 'camp_mat', name: '곰인형 방석', price: 0, color: '#F5B971', stroke: '#B07432', shapeLabel: '1×1', cells: [[0, 0]], icon: 'bear', coziness: 14 },
  { id: 'star_lamp', name: '별 스탠드', price: 110, color: '#FFE375', stroke: '#C29612', shapeLabel: '1×1', cells: [[0, 0]], icon: 'lamp', coziness: 16 },
  { id: 'puppy_bed', name: '강아지 쿠션', price: 130, color: '#F79D8E', stroke: '#B55748', shapeLabel: '1×1', cells: [[0, 0]], icon: 'cushion', coziness: 18 },
  { id: 'mini_chest', name: '미니 보물상자', price: 160, color: '#C98A42', stroke: '#7A4C18', shapeLabel: '1×1', cells: [[0, 0]], icon: 'chest', coziness: 20 },
  { id: 'mini_fridge', name: '민트 미니 냉장고', price: 180, color: '#7AD9C7', stroke: '#348C7C', shapeLabel: '1×1', cells: [[0, 0]], icon: 'fridge', coziness: 22 },
  { id: 'cat_tower', name: '야옹 캣타워', price: 210, color: '#E8CFA8', stroke: '#9C784E', shapeLabel: '1×1', cells: [[0, 0]], icon: 'cattower', coziness: 26 },
  { id: 'telescope', name: '별빛 망원경', price: 240, color: '#6E8CE8', stroke: '#334E9E', shapeLabel: '1×1', cells: [[0, 0]], icon: 'telescope', coziness: 28 },
  { id: 'rocking_unicorn', name: '흔들 유니콘 목마', price: 270, color: '#FFB8DA', stroke: '#B85A89', shapeLabel: '1×1', cells: [[0, 0]], icon: 'unicorn', coziness: 32 },
  { id: 'cozy_bed', name: '포근한 침대', price: 190, color: '#9BD4F7', stroke: '#4C84A8', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'bed', coziness: 28 },
  { id: 'soft_sofa', name: '푹신한 소파', price: 220, color: '#F29C9C', stroke: '#AC4E4E', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'sofa', coziness: 28 },
  { id: 'sofa_mint', name: '민트 구름 소파', price: 260, color: '#7DE0D2', stroke: '#2F8F81', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'sofa', coziness: 32 },
  { id: 'wood_desk', name: '원목 책상', price: 240, color: '#D4A876', stroke: '#875F35', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'desk', coziness: 30 },
  { id: 'aquarium', name: '반짝 어항', price: 280, color: '#6CD9E8', stroke: '#278896', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'fish', coziness: 34 },
  { id: 'bookshelf', name: '동화 책장', price: 300, color: '#BA885E', stroke: '#704928', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'book', coziness: 34 },
  { id: 'tea_table', name: '딸기 티테이블', price: 310, color: '#FFC9D9', stroke: '#B55B76', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'teatable', coziness: 36 },
  { id: 'bunk_bed', name: '2층 침대', price: 320, color: '#8BB8E8', stroke: '#3B6799', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'bunk', coziness: 38 },
  { id: 'play_tent', name: '인디언 놀이 텐트', price: 340, color: '#FFE3B0', stroke: '#B88438', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'playtent', coziness: 40 },
  { id: 'arcade_desk', name: '미니 게임기 책상', price: 360, color: '#B398F0', stroke: '#6242A8', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'arcade', coziness: 42 },
  { id: 'fireplace', name: '따뜻한 벽난로', price: 420, color: '#C96F57', stroke: '#7D3220', shapeLabel: '2×1', cells: [[0, 0], [1, 0]], icon: 'fireplace', coziness: 48 },
  { id: 'dining_table', name: '원목 식탁', price: 380, color: '#DFBA88', stroke: '#8F6A3B', shapeLabel: '3×1', cells: [[0, 0], [1, 0], [2, 0]], icon: 'table', coziness: 44 },
  { id: 'grand_piano', name: '그랜드 피아노', price: 420, color: '#4A434D', stroke: '#211C24', shapeLabel: '3×1', cells: [[0, 0], [1, 0], [2, 0]], icon: 'piano', coziness: 50 },
  { id: 'train_set', name: '미니 기차선로', price: 460, color: '#78C7A8', stroke: '#348063', shapeLabel: '3×1', cells: [[0, 0], [1, 0], [2, 0]], icon: 'train', coziness: 48 },
  { id: 'corner_sofa', name: 'L자 코너 소파', price: 520, color: '#C99BF0', stroke: '#784A9E', shapeLabel: 'L자 3칸', cells: [[0, 0], [1, 0], [0, 1]], icon: 'lsofa', coziness: 52 },
  { id: 'kitchen_bar', name: '카페 주방 카운터', price: 540, color: '#F7D29E', stroke: '#9E6E34', shapeLabel: 'L자 3칸', cells: [[0, 0], [1, 0], [0, 1]], icon: 'kitchen', coziness: 54 },
  { id: 'mini_pool', name: '정원 미니 수영장', price: 540, color: '#6FE0F2', stroke: '#2491A6', shapeLabel: '2×2', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], icon: 'pool', coziness: 56 },
  { id: 'garden_pond', name: '연꽃 연못 정원', price: 560, color: '#58C4C9', stroke: '#26787D', shapeLabel: '2×2', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], icon: 'pond', coziness: 58 },
  { id: 'star_rug', name: '별빛 큰 러그', price: 600, color: '#FFE8A6', stroke: '#C99A32', shapeLabel: '2×2', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], icon: 'rug', coziness: 60 },
  { id: 'star_fountain', name: '별빛 분수대', price: 680, color: '#AEE8FF', stroke: '#3B89AD', shapeLabel: '2×2', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], icon: 'fountain', coziness: 64 },
  { id: 'canopy_bed', name: '공주 캐노피 침대', price: 780, color: '#FFD4E6', stroke: '#B55B82', shapeLabel: '2×2', cells: [[0, 0], [1, 0], [0, 1], [1, 1]], icon: 'canopy', coziness: 70 }
];

// 12 Jump Special Effects (sold in Shop tab "점프효과"!)
export const JUMP_EFFECTS = [
  { id: 'none', name: '기본 점프', price: 0, color: '#FFF4D8', secondary: '#E8CFA8', shape: 'dust', tag: '기본' },
  { id: 'cloud_puff', name: '폭신 구름 점프', price: 90, color: '#FFFFFF', secondary: '#CBEAFF', shape: 'cloud', tag: '포근' },
  { id: 'gold_stars', name: '황금 별빛 스파클', price: 130, color: '#FFD84D', secondary: '#FFF6B8', shape: 'star', tag: '인기' },
  { id: 'heart_pop', name: '하트 뿅뿅', price: 160, color: '#FF7096', secondary: '#FFC2D4', shape: 'heart', tag: '귀여움' },
  { id: 'sakura_petals', name: '벚꽃 잎 날리기', price: 190, color: '#FFA8C5', secondary: '#FFE0EB', shape: 'petal', tag: '봄날' },
  { id: 'bubbles', name: '무지개 비눗방울', price: 220, color: '#7FE3FF', secondary: '#E6FAFF', shape: 'bubble', tag: '시원' },
  { id: 'music_notes', name: '신나는 음표 ♪', price: 260, color: '#9C6BD6', secondary: '#FFE066', shape: 'note', tag: '리듬' },
  { id: 'confetti_pop', name: '파티 폭죽', price: 300, color: '#FF78A0', secondary: '#6BD26E', shape: 'confetti', tag: '신남' },
  { id: 'lightning_zap', name: '짜릿 번개 스파크', price: 360, color: '#FFE047', secondary: '#5FC8FF', shape: 'bolt', tag: '강렬' },
  { id: 'rainbow_arc', name: '무지개 아치 점프', price: 440, color: '#FF7DA0', secondary: '#5FAEE8', shape: 'rainbow', tag: '스페셜' },
  { id: 'comet_fire', name: '불꽃 혜성 부스트', price: 540, color: '#FF7E38', secondary: '#FFE066', shape: 'flame', tag: '레어' },
  { id: 'galaxy_nova', name: '은하수 노바', price: 680, color: '#8EF0FF', secondary: '#9C6BD6', shape: 'galaxy', tag: '전설' }
];

export function computeRoomCoziness(profile) {
  const wp = WALLPAPERS.find((w) => w.id === profile?.wallpaper) || WALLPAPERS[0];
  const fl = FLOORINGS.find((f) => f.id === profile?.flooring) || FLOORINGS[0];
  let sum = (wp?.coziness || 10) + (fl?.coziness || 10);
  const seen = new Set();
  for (const p of profile?.placedFurniture || []) {
    if (seen.has(p.uid)) continue;
    seen.add(p.uid);
    const meta = FURNITURE.find((f) => f.id === p.id);
    sum += meta?.coziness || 10;
  }
  let rank = '아늑한 첫걸음';
  if (sum >= 450) rank = '꿈의 왕국 인테리어';
  else if (sum >= 300) rank = '동화 속 디자이너';
  else if (sum >= 180) rank = '포근한 우리 집';
  else if (sum >= 100) rank = '센스 있는 꾸미기';
  return { score: sum, rank };
}
