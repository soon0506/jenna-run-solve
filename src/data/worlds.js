// 10 Non-repeating Clusters x 10 Unique Named Stages = 100 Unique Levels

function shiftHex(hex, dr, dg, db) {
  const clean = hex.replace('#', '');
  const r = Math.max(0, Math.min(255, parseInt(clean.slice(0, 2), 16) + dr));
  const g = Math.max(0, Math.min(255, parseInt(clean.slice(2, 4), 16) + dg));
  const b = Math.max(0, Math.min(255, parseInt(clean.slice(4, 6), 16) + db));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export const CLUSTERS = [
  {
    id: 'park',
    index: 0,
    name: '푸른 공원 & 동네',
    subtitle: '바람이 살랑이는 기분 좋은 첫 발걸음',
    propTheme: 'park',
    carTheme: 'city',
    obstacleTheme: 'park',
    swatch: '#78C858',
    basePalette: {
      skyTop: '#6CC4F2', skyBottom: '#DCF5FF', horizon: '#BCE99D',
      ground: '#83CE63', groundAlt: '#70BC51',
      road: '#E2D0AE', roadEdge: '#C7AE83', laneLine: '#FFF7E4', accent: '#FF8A65'
    },
    stages: [
      '집 앞 산책로', '장미 정원', '연못 나무다리', '분수 광장', '놀이터 언덕',
      '벚꽃 터널', '피크닉 잔디밭', '유리 식물원', '노을 전망대', '공원 시계탑'
    ]
  },
  {
    id: 'city',
    index: 1,
    name: '반짝이는 도시',
    subtitle: '빵 굽는 골목과 자동차 지붕 위 모험',
    propTheme: 'city',
    carTheme: 'city',
    obstacleTheme: 'city',
    swatch: '#5CA7DF',
    basePalette: {
      skyTop: '#5FA7E5', skyBottom: '#CBEAFF', horizon: '#A2C2DC',
      ground: '#C7CED6', groundAlt: '#B4BEC9',
      road: '#586272', roadEdge: '#D8DDE3', laneLine: '#FFE175', accent: '#4FC3F7'
    },
    stages: [
      '등굣길 골목', '베이커리 거리', '지하철역 광장', '무지개 횡단보도', '야시장 푸드트럭',
      '고가도로 산책', '옥상 미니정원', '네온 번화가', '강변 자전거길', '스카이라인 타워'
    ]
  },
  {
    id: 'beach',
    index: 2,
    name: '에메랄드 해변',
    subtitle: '시원한 파도 소리와 야자수 그늘 아래',
    propTheme: 'beach',
    carTheme: 'beach',
    obstacleTheme: 'beach',
    swatch: '#39BFC9',
    basePalette: {
      skyTop: '#3DB9E6', skyBottom: '#CFF8FF', horizon: '#4DD0D8',
      ground: '#F5DB9A', groundAlt: '#EBC878',
      road: '#D9BC84', roadEdge: '#FFF4D8', laneLine: '#FFFFFF', accent: '#FF7061'
    },
    stages: [
      '모래성 백사장', '야자수 해안로', '나무 부두길', '서핑 데크', '등대 절벽길',
      '산호 유리터널', '해적선 갑판', '보물섬 동굴', '노을 방파제', '푸른 수상마을'
    ]
  },
  {
    id: 'forest',
    index: 3,
    name: '신비한 숲',
    subtitle: '도토리와 반딧불이 반겨주는 깊은 숲길',
    propTheme: 'forest',
    carTheme: 'wood',
    obstacleTheme: 'forest',
    swatch: '#3F9654',
    basePalette: {
      skyTop: '#4A9C72', skyBottom: '#C8F0C4', horizon: '#68B07C',
      ground: '#5EA352', groundAlt: '#4A8E42',
      road: '#B68A5E', roadEdge: '#8D6740', laneLine: '#F2DFBD', accent: '#FFCA45'
    },
    stages: [
      '도토리 오솔길', '통나무 다리', '반딧불 계곡', '거대 버섯숲', '나무 출렁다리',
      '폭포 뒤 비밀길', '바람 대나무숲', '이끼 유적길', '안개 호숫가', '숲의 수호수'
    ]
  },
  {
    id: 'desert',
    index: 4,
    name: '황금 사막 & 협곡',
    subtitle: '반짝이는 모래 언덕과 숨겨진 오아시스',
    propTheme: 'desert',
    carTheme: 'safari',
    obstacleTheme: 'desert',
    swatch: '#E8A543',
    basePalette: {
      skyTop: '#E59457', skyBottom: '#FFE6B0', horizon: '#EAB572',
      ground: '#ECC177', groundAlt: '#DFAA58',
      road: '#C98E4B', roadEdge: '#F5DCB0', laneLine: '#FFF4D8', accent: '#36B3B8'
    },
    stages: [
      '모래언덕 능선', '오아시스 시장', '선인장 철길', '붉은 협곡다리', '바람개비 마을',
      '피라미드 입구', '석양 카라반길', '크리스탈 동굴', '스핑크스 광장', '사막 천문대'
    ]
  },
  {
    id: 'snow',
    index: 5,
    name: '하얀 눈밭 & 빙하',
    subtitle: '뽀드득 눈 밟으며 오로라 아래 신나게!',
    propTheme: 'snow',
    carTheme: 'sled',
    obstacleTheme: 'snow',
    swatch: '#8FC8F2',
    basePalette: {
      skyTop: '#699ED6', skyBottom: '#E3F4FF', horizon: '#BBDDF5',
      ground: '#EFF7FF', groundAlt: '#D8ECFC',
      road: '#B8D4EA', roadEdge: '#FFFFFF', laneLine: '#70B0DC', accent: '#FF6B7B'
    },
    stages: [
      '눈사람 앞마당', '썰매 언덕', '얼음 스케이트호', '소나무 설원', '눈꽃 케이블카',
      '이글루 마을', '빙하 수정동굴', '오로라 설산', '산타 우체국', '북극 얼음궁전'
    ]
  },
  {
    id: 'sky',
    index: 6,
    name: '구름 위 하늘 섬',
    subtitle: '열기구와 무지개를 건너는 폭신한 모험',
    propTheme: 'sky',
    carTheme: 'cloud',
    obstacleTheme: 'sky',
    swatch: '#9B92F0',
    basePalette: {
      skyTop: '#6FA3FF', skyBottom: '#FFE9F5', horizon: '#D8E3FF',
      ground: '#F8FBFF', groundAlt: '#E2EAFF',
      road: '#FFD882', roadEdge: '#FFF4CE', laneLine: '#FFFFFF', accent: '#FF86C8'
    },
    stages: [
      '열기구 선착장', '솜사탕 구름다리', '무지개 아치', '풍차 하늘마을', '종이비행기 활주',
      '비눗방울 정원', '번개 구름회랑', '별조각 등대', '하늘 기차역', '천공 성채'
    ]
  },
  {
    id: 'candy',
    index: 7,
    name: '과자 & 장난감 왕국',
    subtitle: '달콤한 마카롱과 블록이 가득한 비밀 나라',
    propTheme: 'candy',
    carTheme: 'toy',
    obstacleTheme: 'candy',
    swatch: '#FF80AB',
    basePalette: {
      skyTop: '#FF9BC2', skyBottom: '#FFF0C9', horizon: '#FFD1E4',
      ground: '#FFC4DA', groundAlt: '#F8AECB',
      road: '#B27C5A', roadEdge: '#FFF5E8', laneLine: '#FFE584', accent: '#5CD6C0'
    },
    stages: [
      '초콜릿 벽돌길', '마카롱 징검다리', '도넛 터널', '알록달록 블록교', '젤리 거리',
      '태엽 시계탑', '회전목마 광장', '캔디 기차선로', '인형의 집 복도', '케이크 왕관성'
    ]
  },
  {
    id: 'time',
    index: 8,
    name: '시간여행 & 고대',
    subtitle: '공룡 시대부터 톱니바퀴 미래 도시까지!',
    propTheme: 'time',
    carTheme: 'retro',
    obstacleTheme: 'time',
    swatch: '#B68A52',
    basePalette: {
      skyTop: '#7B679E', skyBottom: '#F5CCA4', horizon: '#C8A58C',
      ground: '#9FA46D', groundAlt: '#8B9058',
      road: '#8F7B66', roadEdge: '#D8C7B2', laneLine: '#FFD97A', accent: '#62D4C6'
    },
    stages: [
      '화산재 초원', '공룡 발자국길', '양치 늪지대', '거대 뼈 아치', '중세 성벽길',
      '기사단 광장', '증기기관 철교', '톱니바퀴 거리', '미래 하이웨이', '타임머신 연구소'
    ]
  },
  {
    id: 'space',
    index: 9,
    name: '은하수 우주 정거장',
    subtitle: '반짝이는 별과 행성을 달리는 마지막 클러스터',
    propTheme: 'space',
    carTheme: 'rover',
    obstacleTheme: 'space',
    swatch: '#5A61C9',
    basePalette: {
      skyTop: '#1D2254', skyBottom: '#594A9E', horizon: '#7F68BF',
      ground: '#464C86', groundAlt: '#373C6E',
      road: '#6771B5', roadEdge: '#8EF0FF', laneLine: '#FFE784', accent: '#75F4E8'
    },
    stages: [
      '로켓 발사대', '달 크레이터', '우주정거장 통로', '무중력 유리온실', '화성 붉은 기지',
      '소행성 징검다리', '토성 고리 도로', '보랏빛 성운다리', '블랙홀 외곽길', '은하수 피니시'
    ]
  }
];

function buildStagePalette(base, stageIdx) {
  // Subtle distinct shift per stage so even adjacent levels feel fresh
  const wave = Math.sin(stageIdx * 1.15);
  const skyShiftR = Math.round(wave * 18 + (stageIdx - 4.5) * 2.5);
  const skyShiftG = Math.round(Math.cos(stageIdx * 0.9) * 14);
  const skyShiftB = Math.round(-wave * 12 + (4.5 - stageIdx) * 2);
  const groundShift = Math.round((stageIdx - 4.5) * 4);
  return {
    skyTop: shiftHex(base.skyTop, skyShiftR, skyShiftG, skyShiftB),
    skyBottom: shiftHex(base.skyBottom, Math.round(skyShiftR * 0.7), Math.round(skyShiftG * 0.7), Math.round(skyShiftB * 0.5)),
    horizon: shiftHex(base.horizon, Math.round(skyShiftR * 0.5), groundShift, 0),
    ground: shiftHex(base.ground, groundShift, Math.round(groundShift * 0.8), Math.round(-groundShift * 0.4)),
    groundAlt: shiftHex(base.groundAlt, groundShift, Math.round(groundShift * 0.8), Math.round(-groundShift * 0.4)),
    road: shiftHex(base.road, Math.round((stageIdx % 3 - 1) * 8), Math.round((stageIdx % 2) * 6), 0),
    roadEdge: base.roadEdge,
    laneLine: base.laneLine,
    accent: base.accent
  };
}

export const LEVELS = [];
for (const cluster of CLUSTERS) {
  cluster.stages.forEach((stageName, sIdx) => {
    const id = cluster.index * 10 + sIdx + 1;
    // Scale gently: Lv.1 = 420m, Lv.100 = 1360m
    const distance = 420 + Math.round((id - 1) * 9.5);
    // Speed scales from 1.0 to 1.82
    const baseSpeed = Number((1.0 + (id - 1) * 0.0083).toFixed(3));
    const clearReward = 120 + Math.round((id - 1) * 4.6);
    const quizRewardBase = 100 + Math.floor((id - 1) / 5) * 15;
    LEVELS.push({
      id,
      clusterIndex: cluster.index,
      clusterId: cluster.id,
      clusterName: cluster.name,
      stageInCluster: sIdx + 1,
      name: stageName,
      distance,
      baseSpeed,
      clearReward,
      quizRewardBase,
      propTheme: cluster.propTheme,
      carTheme: cluster.carTheme,
      obstacleTheme: cluster.obstacleTheme,
      palette: buildStagePalette(cluster.basePalette, sIdx)
    });
  });
}

export function getLevel(levelId) {
  const clamped = Math.max(1, Math.min(LEVELS.length, Number(levelId) || 1));
  return LEVELS[clamped - 1];
}

export function getClusterLevels(clusterIndex) {
  return LEVELS.filter((lv) => lv.clusterIndex === clusterIndex);
}
