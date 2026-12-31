// Expanded Avatar & Shop Catalog (v4):
// Wigs (28) · Hair Colors (24) · Eye Styles (14) · Expressions (14) · Outfits (34)
// Accessories (22) · Jump FX (12) · House Tiers (5) · Furniture (30) · Wallpapers (12) · Floorings (12)

import { HOUSE_TIERS, WALLPAPERS, FLOORINGS, FURNITURE, JUMP_EFFECTS } from './houseCatalog.js';

export { HOUSE_TIERS, WALLPAPERS, FLOORINGS, FURNITURE, JUMP_EFFECTS };

export const EYE_COLORS = [
  { id: 'brown', label: '초코 밤색', color: '#5A3A28', dark: '#2E1A10' },
  { id: 'blue', label: '하늘 파랑', color: '#3962B5', dark: '#1B3161' },
  { id: 'green', label: '새싹 초록', color: '#3B8A4E', dark: '#1A4524' },
  { id: 'amber', label: '꿀빛 호박', color: '#C98324', dark: '#6E4208' },
  { id: 'violet', label: '포도 보라', color: '#7D4DB5', dark: '#3E2061' },
  { id: 'dark', label: '까만 눈동자', color: '#2F2622', dark: '#14100E' }
];

export const HAIR_COLORS = [
  { id: 'brown', name: '초코 밤색', price: 0, color: '#8C5230', shade: '#5E3219', shine: '#C48A62', tag: '기본' },
  { id: 'black', name: '까만 먹색', price: 0, color: '#3A3232', shade: '#1D1717', shine: '#756666', tag: '기본' },
  { id: 'gold', name: '햇살 금발', price: 60, color: '#E8B84E', shade: '#B58420', shine: '#FFF0A8', tag: '인기' },
  { id: 'honey_orange', name: '꿀귤 오렌지', price: 70, color: '#EC8A3E', shade: '#B55B19', shine: '#FFD0A0', tag: '상큼' },
  { id: 'strawberry_pink', name: '딸기우유 핑크', price: 80, color: '#F28AB0', shade: '#C0547E', shine: '#FFD2E4', tag: '귀여움' },
  { id: 'cherry_red', name: '체리 레드 옴브레', price: 90, color: '#D94B4B', shade: '#992424', shine: '#FF9E9E', tag: '인기' },
  { id: 'coral_peach', name: '복숭아 코랄', price: 90, color: '#F2846B', shade: '#BC4F38', shine: '#FFD0C2', tag: '사랑스러움' },
  { id: 'peach_milk', name: '피치 밀크', price: 95, color: '#FFBEA3', shade: '#C97B60', shine: '#FFF0E8', tag: '파스텔' },
  { id: 'mint_green', name: '소다 민트', price: 100, color: '#58C4A8', shade: '#2D8E76', shine: '#BFF5E6', tag: '시원' },
  { id: 'sky_blue', name: '하늘 블루', price: 100, color: '#5FAEE8', shade: '#2E76B2', shine: '#CBEBFF', tag: '청량' },
  { id: 'lavender', name: '라벤더 보라', price: 110, color: '#A582E8', shade: '#6F4CB2', shine: '#E2D4FF', tag: '몽환' },
  { id: 'lemon_yellow', name: '레몬 노랑', price: 110, color: '#F5D64B', shade: '#BA9B1B', shine: '#FFF8B8', tag: '톡톡' },
  { id: 'navy_blue', name: '네이비 블루', price: 120, color: '#39528C', shade: '#1D2F59', shine: '#88A2DB', tag: '차분' },
  { id: 'forest_green', name: '숲속 초록', price: 120, color: '#45965C', shade: '#246136', shine: '#9FE0B0', tag: '자연' },
  { id: 'choco_mocha', name: '밀크티 모카', price: 130, color: '#B58969', shade: '#7E583E', shine: '#E8C8AE', tag: '포근' },
  { id: 'rose_gold', name: '로즈골드', price: 160, color: '#E8A5A2', shade: '#B06A67', shine: '#FFE0DE', tag: '우아' },
  { id: 'silver_white', name: '눈꽃 실버', price: 180, color: '#CED7E6', shade: '#8B97AD', shine: '#FFFFFF', tag: '레어' },
  { id: 'cherry_blossom', name: '벚꽃 핑크 그라데이션', price: 210, color: '#FFB8D2', shade: '#C9688E', shine: '#FFF5F9', gradient: ['#FFF0F6', '#FF9AC0'], tag: '봄날' },
  { id: 'cotton_candy', name: '솜사탕 투톤', price: 240, color: '#FF9AC8', shade: '#5A89C9', shine: '#FFFFFF', gradient: ['#FF9AC8', '#B8E0FF'], tag: '스페셜' },
  { id: 'sunset_ombre', name: '노을빛 옴브레', price: 260, color: '#FF8E6B', shade: '#9C4D8C', shine: '#FFE8B0', gradient: ['#FFD072', '#D95B8A'], tag: '스페셜' },
  { id: 'aurora_mint', name: '오로라 민트 투톤', price: 290, color: '#6BE6C8', shade: '#4B5FC9', shine: '#FFFFFF', gradient: ['#88F2D6', '#7A9BFF'], tag: '레어' },
  { id: 'rainbow_grad', name: '무지개 그라데이션', price: 320, color: '#FF75A0', shade: '#5E6BB8', shine: '#FFF9D6', rainbow: true, tag: '스페셜' },
  { id: 'gold_sparkle', name: '황금 별 가루', price: 360, color: '#F5C449', shade: '#A67210', shine: '#FFFFFF', sparkly: true, tag: '전설' },
  { id: 'galaxy_sparkle', name: '은하수 스파클', price: 420, color: '#3F3A96', shade: '#1E1A54', shine: '#FFE88A', sparkly: true, tag: '전설' }
];

export const WIGS = [
  { id: 'none', name: '기본 반짝 민머리', price: 0, style: 'bald', tag: '기본' },
  { id: 'bob_brown', name: '밤톨 바가지 단발', price: 110, style: 'short_boy', tag: '인기' },
  { id: 'bob_gold', name: '똑단발 보브컷', price: 130, style: 'bob', tag: '인기' },
  { id: 'wavy_bob', name: '살랑 웨이브 단발', price: 145, style: 'wolf_cut', tag: '동숲' },
  { id: 'dandy_part', name: '옆가르마 댄디컷', price: 140, style: 'dandy_part', tag: '동숲' },
  { id: 'fluffy_short', name: '폭신 숏컷', price: 150, style: 'curly', tag: '상큼' },
  { id: 'pigtails_pink', name: '통통 양갈래', price: 160, style: 'pigtails', tag: '귀여움' },
  { id: 'braids', name: '양갈래 땋은머리', price: 180, style: 'braids', tag: '동숲' },
  { id: 'comma_perm', name: '쉼표 가르마펌', price: 190, style: 'comma_perm', tag: '훈남' },
  { id: 'curly_mint', name: '구름 뽀글 파마', price: 200, style: 'curly', tag: '상큼' },
  { id: 'spiky_navy', name: '번개 뾰족 머리', price: 210, style: 'spiky', tag: '씩씩' },
  { id: 'side_ponytail', name: '사이드 포니테일', price: 220, style: 'ponytail', tag: '발랄' },
  { id: 'ponytail_coral', name: '하이 포니테일', price: 230, style: 'ponytail', tag: '스포티' },
  { id: 'half_up', name: '반묶음 웨이브', price: 250, style: 'half_up', tag: '동숲' },
  { id: 'twin_buns', name: '동글 만두머리', price: 260, style: 'buns', tag: '귀여움' },
  { id: 'space_buns', name: '우주 둥근 만두', price: 270, style: 'buns', tag: '유니크' },
  { id: 'mohawk_sport', name: '스포티 모히칸', price: 270, style: 'mohawk_sport', tag: '멋짐' },
  { id: 'wolf_cut', name: '시크 울프컷', price: 300, style: 'wolf_cut', tag: '트렌드' },
  { id: 'hime_cut', name: '히메 긴 생머리', price: 320, style: 'hime_cut', tag: '동숲' },
  { id: 'long_lavender', name: '차분 긴 생머리', price: 340, style: 'long', tag: '우아' },
  { id: 'princess_braid', name: '공주 땋은 롱헤어', price: 360, style: 'braids', tag: '공주' },
  { id: 'curly_twins', name: '몽실 컬리 트윈', price: 380, style: 'pigtails', tag: '귀여움' },
  { id: 'drill_twins', name: '공주 롤빵 트윈', price: 390, style: 'drill_twins', tag: '레어' },
  { id: 'afro_choco', name: '몽실 아프로 헤어', price: 400, style: 'afro', tag: '유니크' },
  { id: 'idol_layered', name: '아이돌 레이어드컷', price: 420, style: 'half_up', tag: '인기' },
  { id: 'silver_star', name: '별똥별 샤기컷', price: 440, style: 'short_boy', tag: '레어' },
  { id: 'rainbow_wave', name: '무지개 여신 웨이브', price: 540, style: 'long', tag: '스페셜' },
  { id: 'galaxy_long', name: '은하수 롱 포니테일', price: 620, style: 'ponytail', tag: '전설' }
];

export const EYE_STYLES = [
  { id: 'classic', name: '동숲 기본 큰 눈', price: 0, tag: '기본' },
  { id: 'sparkle', name: '초롱 별빛눈', price: 90, tag: '인기' },
  { id: 'happy_arc', name: '눈웃음 반달눈', price: 100, tag: '다정' },
  { id: 'heart', name: '하트 뿅뿅눈', price: 110, tag: '귀여움' },
  { id: 'sleepy', name: '나른 졸린눈', price: 110, tag: '느긋' },
  { id: 'puppy_eyes', name: '순둥 강아지눈', price: 115, tag: '사랑스러움' },
  { id: 'wink', name: '상큼 윙크눈', price: 120, tag: '발랄' },
  { id: 'cat_eye', name: '새침 고양이눈', price: 130, tag: '매력' },
  { id: 'button', name: '단추 인형눈', price: 130, tag: '유니크' },
  { id: 'crescent_moon', name: '초승달 미소눈', price: 145, tag: '몽환' },
  { id: 'flower_eye', name: '꽃잎 반짝눈', price: 155, tag: '봄날' },
  { id: 'cool_sharp', name: '카리스마 눈', price: 160, tag: '멋짐' },
  { id: 'star_idol', name: '반짝 아이돌눈', price: 180, tag: '스페셜' },
  { id: 'cyber_glow', name: '네온 별빛눈', price: 220, tag: '전설' }
];

export const EXPRESSIONS = [
  { id: 'smile', name: '기본 스마일', price: 0, tag: '기본' },
  { id: 'big_grin', name: '활짝 웃음', price: 80, tag: '신남' },
  { id: 'cat_mouth', name: '고양이 입 (:3)', price: 90, tag: '귀여움' },
  { id: 'blep', name: '장난 메롱', price: 100, tag: '개구쟁이' },
  { id: 'surprised_o', name: '동글 깜짝', price: 100, tag: '귀여움' },
  { id: 'pout', name: '뾰로통 입', price: 110, tag: '새침' },
  { id: 'shy_blush', name: '수줍 발그레', price: 115, tag: '사랑스러움' },
  { id: 'smirk', name: '씩씩 장난미소', price: 120, tag: '멋짐' },
  { id: 'whistle', name: '휘파람 노래입', price: 125, tag: '경쾌' },
  { id: 'kissy', name: '뽀뽀 휘파람', price: 130, tag: '사랑스러움' },
  { id: 'cheery_laugh', name: '까르르 웃음', price: 135, tag: '신남' },
  { id: 'puffy_cheek', name: '볼빵빵', price: 140, tag: '유니크' },
  { id: 'fang_grin', name: '귀요미 송곳니', price: 150, tag: '매력' },
  { id: 'star_awe', name: '와우 감탄', price: 160, tag: '스페셜' }
];

export const OUTFITS = [
  { id: 'starter', name: '흰 런닝 + 팬티', price: 0, style: 'starter', primary: '#FFFFFF', secondary: '#F2EDE2', accent: '#E8E0CF', tag: '기본' },
  { id: 'custom_tee', name: '내가 그리는 티셔츠', price: 120, style: 'custom_tee', primary: '#FFFFFF', secondary: '#556585', accent: '#FFB833', shoe: '#EE6F57', tag: '커스텀' },
  { id: 'tank_sport', name: '스포티 농구 나시', price: 110, style: 'tank_color', primary: '#FF8547', secondary: '#2E3B56', accent: '#FFF2B2', shoe: '#2E3B56', tag: '나시' },
  { id: 'tank_stripe', name: '마린 줄무늬 나시', price: 130, style: 'tank_stripe', primary: '#FFFFFF', secondary: '#3B7DD8', accent: '#EE5D5A', shoe: '#3B7DD8', tag: '나시' },
  { id: 'tee_rainbow', name: '무지개 반팔 티셔츠', price: 130, style: 'tee_rainbow', primary: '#FFFDF7', secondary: '#5B80B8', accent: '#FF7DA0', shoe: '#FF9E44', tag: '티셔츠' },
  { id: 'villager_tee', name: '크림 티 + 체크 셔츠', price: 140, style: 'plaid_tee', primary: '#FFF7DF', secondary: '#5D4037', accent: '#6DB048', shoe: '#2E67E6', tag: '추천' },
  { id: 'tee_star', name: '별빛 반팔 티셔츠', price: 150, style: 'tee_star', primary: '#4D72C9', secondary: '#2F3F5E', accent: '#FFE066', shoe: '#FFD147', tag: '티셔츠' },
  { id: 'tee_cat', name: '야옹 고양이 티셔츠', price: 170, style: 'tee_cat', primary: '#FFE6EE', secondary: '#8E6D7D', accent: '#F07198', shoe: '#EE7CA0', tag: '티셔츠' },
  { id: 'tee_dino', name: '초록 공룡 티셔츠', price: 175, style: 'tee_star', primary: '#82D187', secondary: '#3E6E46', accent: '#FFE066', shoe: '#3E8248', tag: '티셔츠' },
  { id: 'tee_icecream', name: '아이스크림 티셔츠', price: 185, style: 'tee_rainbow', primary: '#FFF0F5', secondary: '#6C98C4', accent: '#FF96B8', shoe: '#58BFE0', tag: '티셔츠' },
  { id: 'red_dress', name: '빨간 리본 원피스', price: 180, style: 'red_dress', primary: '#FFF6DE', secondary: '#E03D31', accent: '#FF7C6B', shoe: '#D12F23', tag: '추천' },
  { id: 'sweater_stripe', name: '포근 줄무늬 스웨터', price: 190, style: 'sweater_stripe', primary: '#F5B86E', secondary: '#6D4C3D', accent: '#FFF2DC', shoe: '#7A4F2B', tag: '스웨터' },
  { id: 'hoodie_duck', name: '노랑 오리 후드티', price: 210, style: 'hoodie', primary: '#FFD65C', secondary: '#4A5D80', accent: '#FF9436', shoe: '#FF9436', tag: '후드' },
  { id: 'sweater_cherry', name: '체리 핑크 스웨터', price: 220, style: 'sweater_stripe', primary: '#FF9EB8', secondary: '#8C3E57', accent: '#FFF4F7', shoe: '#D94B72', tag: '스웨터' },
  { id: 'sweater_argyle', name: '아가일 니트 스웨터', price: 230, style: 'sweater_argyle', primary: '#639B7E', secondary: '#5C4B3B', accent: '#FFE6A8', shoe: '#5C4028', tag: '스웨터' },
  { id: 'overalls', name: '청멜빵 바지', price: 240, style: 'overalls', primary: '#FFCC4D', secondary: '#4578C4', accent: '#E05742', shoe: '#7A4A28', tag: '활발' },
  { id: 'hoodie_mint', name: '민트 오버핏 후드', price: 240, style: 'hoodie', primary: '#62C9B2', secondary: '#3A4A5E', accent: '#FFFFFF', shoe: '#329682', tag: '후드' },
  { id: 'sweater_cloud', name: '하늘 구름 스웨터', price: 250, style: 'sweater_argyle', primary: '#92CCF5', secondary: '#3E5E82', accent: '#FFFFFF', shoe: '#4B89C7', tag: '스웨터' },
  { id: 'sweater_bear', name: '곰돌이 포근 스웨터', price: 260, style: 'sweater_bear', primary: '#D9A97A', secondary: '#5B3F2E', accent: '#FFF3DF', shoe: '#7A4E2D', tag: '스웨터' },
  { id: 'hoodie_rabbit', name: '토끼 핑크 후드티', price: 275, style: 'hoodie', primary: '#FFB5CF', secondary: '#6E4C5E', accent: '#FFFFFF', shoe: '#EB78A0', tag: '후드' },
  { id: 'hoodie_dino', name: '공룡 뿔 후드티', price: 290, style: 'hoodie_dino', primary: '#6AC472', secondary: '#336140', accent: '#FFE066', shoe: '#3B8A4E', tag: '후드' },
  { id: 'dino_pj', name: '공룡 잠옷', price: 310, style: 'dino', primary: '#63C276', secondary: '#C9F2A8', accent: '#3B8A4E', shoe: '#3B8A4E', tag: '귀여움' },
  { id: 'hoodie_space', name: '은하수 후드티', price: 330, style: 'hoodie', primary: '#444696', secondary: '#262552', accent: '#75F4E8', shoe: '#6952B8', tag: '후드' },
  { id: 'surfer', name: '파도 래시가드', price: 340, style: 'sporty', primary: '#33B7C9', secondary: '#245E99', accent: '#FFE066', shoe: '#245E99', tag: '시원' },
  { id: 'chef', name: '꼬마 요리사복', price: 380, style: 'apron', primary: '#FFFFFF', secondary: '#3B3F4A', accent: '#E85E45', shoe: '#3B3F4A', tag: '맛있음' },
  { id: 'winter_coat', name: '포근 패딩 점퍼', price: 440, style: 'puffer', primary: '#FF7E6B', secondary: '#4B5B78', accent: '#FFF2DC', shoe: '#7A4B2E', tag: '따뜻' },
  { id: 'dress_fairy', name: '민트 요정 드레스', price: 480, style: 'robe', primary: '#8CE8C9', secondary: '#2E8F78', accent: '#FFE88A', shoe: '#45B89B', tag: '요정' },
  { id: 'detective', name: '탐정 트렌치코트', price: 520, style: 'coat', primary: '#C99F6E', secondary: '#6E4C2D', accent: '#E04D43', shoe: '#4E3422', tag: '추리' },
  { id: 'ninja_suit', name: '바람 닌자 수트', price: 560, style: 'sporty', primary: '#3D4254', secondary: '#1F222E', accent: '#EE5D5A', shoe: '#2A2E3B', tag: '멋짐' },
  { id: 'pirate', name: '보물섬 선장 조끼', price: 600, style: 'pirate', primary: '#FFF7E8', secondary: '#A83232', accent: '#F0BC3A', shoe: '#3E2723', tag: '모험' },
  { id: 'dress_princess', name: '별빛 공주 드레스', price: 660, style: 'robe', primary: '#FFC2DC', secondary: '#C95A8C', accent: '#FFE066', shoe: '#E86FA0', tag: '공주' },
  { id: 'wizard', name: '별빛 마법사 로브', price: 720, style: 'robe', primary: '#4947A6', secondary: '#2B286E', accent: '#FFD65C', shoe: '#69409E', tag: '마법' },
  { id: 'astronaut', name: '우주 비행사 슈트', price: 850, style: 'space', primary: '#F5F7FC', secondary: '#D1DAE8', accent: '#FF6B4A', shoe: '#52617A', tag: '우주' },
  { id: 'royal', name: '황금 망토 정장', price: 980, style: 'royal', primary: '#FFF5E0', secondary: '#D13B47', accent: '#FFC93C', shoe: '#7A4B00', tag: '전설' }
];

export const ACCESSORIES = [
  { id: 'none', name: '없음', price: 0, style: 'none', tag: '기본' },
  { id: 'flower_crown', name: '알록달록 화관', price: 110, style: 'flower_crown', tag: '추천' },
  { id: 'ribbon_pin', name: '체리 리본 핀', price: 130, style: 'ribbon_pin', tag: '귀여움' },
  { id: 'custom_mask', name: '풀페이스 커스텀 마스크', price: 140, style: 'custom_mask', tag: '커스텀' },
  { id: 'party_hat', name: '생일 파티 고깔모자', price: 155, style: 'crown', tag: '신남' },
  { id: 'backpack_blue', name: '파란 탐험 배낭', price: 170, style: 'backpack', color: '#2965DB', tag: '추천' },
  { id: 'headband_ribbon', name: '왕리본 머리띠', price: 180, style: 'headband_ribbon', tag: '귀여움' },
  { id: 'star_bag', name: '노란 별빛 크로스백', price: 195, style: 'backpack', color: '#F5B32E', tag: '상큼' },
  { id: 'round_glasses', name: '동글 똑똑 안경', price: 210, style: 'glasses', tag: '추리' },
  { id: 'heart_shades', name: '하트 선글라스', price: 220, style: 'heart_shades', tag: '귀여움' },
  { id: 'bear_ears', name: '폭신 곰돌이 귀', price: 245, style: 'cat_ears', tag: '포근' },
  { id: 'cat_ears', name: '야옹 고양이 귀', price: 260, style: 'cat_ears', tag: '귀여움' },
  { id: 'frog_hat', name: '개굴 개구리 모자', price: 275, style: 'detective_hat', tag: '유니크' },
  { id: 'bunny_ears', name: '깡총 토끼 귀', price: 290, style: 'bunny_ears', tag: '귀여움' },
  { id: 'magic_wand', name: '별빛 요술봉', price: 340, style: 'wand', tag: '마법' },
  { id: 'star_shades', name: '별빛 선글라스', price: 360, style: 'shades', tag: '멋짐' },
  { id: 'mini_cape', name: '히어로 미니 망토', price: 390, style: 'cape', tag: '멋짐' },
  { id: 'detective_hat', name: '명탐정 모자', price: 440, style: 'detective_hat', tag: '추리' },
  { id: 'halo_gold', name: '황금 천사 링', price: 520, style: 'halo', tag: '레어' },
  { id: 'butterfly_wings', name: '무지개 나비 날개', price: 580, style: 'wings', tag: '요정' },
  { id: 'angel_wings', name: '폭신 천사 날개', price: 620, style: 'wings', tag: '레어' },
  { id: 'gold_crown', name: '반짝 황금 왕관', price: 780, style: 'crown', tag: '전설' }
];

export const CATEGORY_META = {
  wig: { label: '헤어', ownedKey: 'ownedWigs', equipKey: 'wig', list: WIGS },
  hairColor: { label: '머리색', ownedKey: 'ownedHairColors', equipKey: 'hairColor', list: HAIR_COLORS },
  eyeStyle: { label: '눈', ownedKey: 'ownedEyeStyles', equipKey: 'eyeStyle', list: EYE_STYLES },
  expression: { label: '표정', ownedKey: 'ownedExpressions', equipKey: 'expression', list: EXPRESSIONS },
  outfit: { label: '옷', ownedKey: 'ownedOutfits', equipKey: 'outfit', list: OUTFITS },
  accessory: { label: '소품', ownedKey: 'ownedAccessories', equipKey: 'accessory', list: ACCESSORIES },
  jumpEffect: { label: '점프효과', ownedKey: 'ownedJumpEffects', equipKey: 'jumpEffect', list: JUMP_EFFECTS }
};

export function getCatalogItem(category, id) {
  if (category === 'furniture') return FURNITURE.find((i) => i.id === id) || null;
  if (category === 'wallpaper') return WALLPAPERS.find((i) => i.id === id) || WALLPAPERS[0];
  if (category === 'flooring') return FLOORINGS.find((i) => i.id === id) || FLOORINGS[0];
  const meta = CATEGORY_META[category];
  if (!meta) return null;
  return meta.list.find((i) => i.id === id) || meta.list[0];
}

export function getHouseTier(tier) {
  const clamped = Math.max(0, Math.min(HOUSE_TIERS.length - 1, Number(tier) || 0));
  return HOUSE_TIERS[clamped];
}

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

function pickWeightedByPrice(items, levelId, rng) {
  const bias = Math.max(0.25, 1.3 - (levelId - 1) * 0.012);
  const weights = items.map((it) => 1 / Math.pow(Math.max(60, it.price) / 100, bias));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function rollLevelRandomBox(profile, levelId = 1, rng = Math.random) {
  const avatarPool = [];
  for (const [category, meta] of Object.entries(CATEGORY_META)) {
    const owned = new Set(profile?.[meta.ownedKey] || []);
    for (const item of meta.list) {
      if (item.price > 0 && !owned.has(item.id)) {
        avatarPool.push({ category, item });
      }
    }
  }
  const ownedFurniture = new Set(profile?.ownedFurniture || []);
  const ownedWallpapers = new Set(profile?.ownedWallpapers || ['cream_wall']);
  const ownedFloorings = new Set(profile?.ownedFloorings || ['wood_floor']);

  const housePool = [
    ...FURNITURE.filter((f) => f.price > 0 && !ownedFurniture.has(f.id)).map((item) => ({ kind: 'furniture', item })),
    ...WALLPAPERS.filter((w) => w.price > 0 && !ownedWallpapers.has(w.id)).map((item) => ({ kind: 'wallpaper', item })),
    ...FLOORINGS.filter((f) => f.price > 0 && !ownedFloorings.has(f.id)).map((item) => ({ kind: 'flooring', item }))
  ];

  const hasAvatar = avatarPool.length > 0;
  const hasHouse = housePool.length > 0;

  let chosen = 'points';
  if (hasAvatar || hasHouse) {
    const roll = rng();
    if (hasAvatar && hasHouse) {
      if (roll < 0.45) chosen = 'avatar';
      else if (roll < 0.78) chosen = 'house';
      else chosen = 'points';
    } else if (hasAvatar) {
      chosen = roll < 0.72 ? 'avatar' : 'points';
    } else {
      chosen = roll < 0.68 ? 'house' : 'points';
    }
  }

  if (chosen === 'avatar') {
    const picked = pickWeightedByPrice(avatarPool.map((e) => e.item), levelId, rng);
    const entry = avatarPool.find((e) => e.item.id === picked.id && e.item.name === picked.name) || avatarPool[0];
    return { kind: 'avatar', category: entry.category, item: entry.item };
  }

  if (chosen === 'house') {
    const picked = pickWeightedByPrice(housePool.map((e) => e.item), levelId, rng);
    const entry = housePool.find((e) => e.item.id === picked.id && e.item.name === picked.name) || housePool[0];
    return { kind: entry.kind, item: entry.item };
  }

  const base = 80 + Math.min(180, Math.floor((levelId - 1) * 2));
  const variance = Math.floor(rng() * 7) * 10;
  const amount = Math.round((base + variance) / 10) * 10;
  let label = '반짝 포인트 주머니';
  if (amount >= 220) label = '대박 보물 주머니';
  else if (amount >= 140) label = '황금 보따리';
  return { kind: 'points', amount, label };
}
