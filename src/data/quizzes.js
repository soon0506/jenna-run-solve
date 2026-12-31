// Deduction Vault Quiz Engine (v2):
// Supports 5 Age/Difficulty Tiers: kindergarten | lower | upper | teen | adult

import {
  DIFFICULTY_TIERS,
  getDifficultyTier,
  KINDERGARTEN_BANK,
  UPPER_BANK,
  TEEN_BANK,
  ADULT_BANK
} from './quizBanksExtra.js';

export { DIFFICULTY_TIERS, getDifficultyTier };

export const SUBJECT_LABELS = {
  math: { label: '수학', chip: '수학 금고' },
  english: { label: '영어', chip: '영어 낱말' },
  animal: { label: '동물', chip: '동물 탐정' },
  korean: { label: '국어', chip: '국어 추리' },
  mixed: { label: '종합', chip: '랜덤 종합' }
};

export const ANIMAL_BANK = [
  { id: 'a01', answer: '돌고래', clue1: '넓은 바다에 살며 물 위로 힘차게 점프해요.', clue2: '똑똑해서 초음파로 친구와 이야기해요.', clue3: '초성: ㄷㄱㄹ' },
  { id: 'a02', answer: '기린', clue1: '아프리카 초원에 사는 아주 키 큰 동물이에요.', clue2: '높은 나무 위 잎사귀를 뜯어 먹어요.', clue3: '초성: ㄱㄹ' },
  { id: 'a03', answer: '펭귄', clue1: '아주 추운 남극 얼음 위에서 살아요.', clue2: '새지만 하늘 대신 바닷속을 헤엄쳐요.', clue3: '초성: ㅍㄱ' },
  { id: 'a04', answer: '코끼리', clue1: '땅 위에서 사는 동물 중 가장 무거워요.', clue2: '긴 코로 물을 뿜고 바나나를 집어요.', clue3: '초성: ㅋㄲㄹ' },
  { id: 'a05', answer: '판다', clue1: '하얀 털과 까만 눈 주위 무늬가 매력적이에요.', clue2: '하루 종일 대나무를 아작아작 먹어요.', clue3: '초성: ㅍㄷ' },
  { id: 'a06', answer: '카멜레온', clue1: '나무 위에서 살며 긴 혀로 벌레를 잡아요.', clue2: '기분이나 주변 색깔에 따라 몸 색이 바뀌어요.', clue3: '초성: ㅋㅁㄹㅇ' },
  { id: 'a07', answer: '치타', clue1: '땅 위에서 가장 빠르게 달리는 동물이에요.', clue2: '몸에 까만 점박이 무늬가 가득해요.', clue3: '초성: ㅊㅌ' },
  { id: 'a08', answer: '부엉이', clue1: '모두 잠든 밤에 깨어 활동하는 새예요.', clue2: '커다란 눈과 둥근 얼굴, 머리를 휙 돌려요.', clue3: '초성: ㅂㅇㅇ' },
  { id: 'a09', answer: '캥거루', clue1: '호주에 살며 뒷다리가 아주 튼튼해요.', clue2: '배 앞주머니에 아기를 넣고 깡총 뛰어요.', clue3: '초성: ㅋㄱㄹ' },
  { id: 'a10', answer: '하마', clue1: '낮에는 강물 속에 푹 잠겨 지내요.', clue2: '입을 아주 크게 벌릴 수 있고 무거워요.', clue3: '초성: ㅎㅁ' },
  { id: 'a11', answer: '얼룩말', clue1: '초원에서 무리를 지어 달리는 말 친구예요.', clue2: '온몸에 흑백 줄무늬가 그려져 있어요.', clue3: '초성: ㅇㄹㅁ' },
  { id: 'a12', answer: '다람쥐', clue1: '숲속 나무 위를 재빠르게 오르내려요.', clue2: '도토리를 볼에 가득 넣고 모아둬요.', clue3: '초성: ㄷㄹㅈ' },
  { id: 'a13', answer: '북극곰', clue1: '얼음이 가득한 북극에 사는 커다란 곰이에요.', clue2: '하얀 털 덕분에 눈밭에서 잘 숨을 수 있어요.', clue3: '초성: ㅂㄱㄱ' },
  { id: 'a14', answer: '나무늘보', clue1: '열대 숲 나무에 거꾸로 매달려 지내요.', clue2: '세상에서 가장 천천히 움직이는 친구예요.', clue3: '초성: ㄴㅁㄴㅂ' },
  { id: 'a15', answer: '플라밍고', clue1: '호숫가에 서 있는 예쁜 분홍색 새예요.', clue2: '한쪽 다리를 들고 서 있는 모습으로 유명해요.', clue3: '초성: ㅍㄹㅁㄱ' },
  { id: 'a16', answer: '문어', clue1: '바닷속 바위 틈에 숨어 지내요.', clue2: '다리가 8개이고 위험하면 먹물을 뿜어요.', clue3: '초성: ㅁㅇ' },
  { id: 'a17', answer: '고슴도치', clue1: '밤에 활동하는 작은 동물이에요.', clue2: '놀라면 동그랗게 말아 뾰족한 가시를 세워요.', clue3: '초성: ㄱㅅㄷㅊ' },
  { id: 'a18', answer: '수달', clue1: '맑은 강물에서 수영을 아주 잘해요.', clue2: '잘 때 서로 떠내려가지 않게 손을 잡기도 해요.', clue3: '초성: ㅅㄷ' },
  { id: 'a19', answer: '악어', clue1: '강가에서 햇볕을 쬐는 파충류예요.', clue2: '길쭉한 입과 날카로운 이빨, 단단한 등껍질을 가졌어요.', clue3: '초성: ㅇㅇ' },
  { id: 'a20', answer: '거북이', clue1: '천천히 걷지만 물속에서는 꽤 빨라요.', clue2: '등에 단단한 집을 메고 다녀요.', clue3: '초성: ㄱㅂㅇ' },
  { id: 'a21', answer: '토끼', clue1: '깡총깡총 잘 뛰는 풀 먹는 동물이에요.', clue2: '길다란 두 귀와 동그란 꼬리가 귀여워요.', clue3: '초성: ㅌㄲ' },
  { id: 'a22', answer: '사자', clue1: '초원의 왕이라고 불리는 고양이과 동물이에요.', clue2: '수컷은 얼굴 주위에 멋진 갈기가 있어요.', clue3: '초성: ㅅㅈ' },
  { id: 'a23', answer: '호랑이', clue1: '멋진 주황색 털에 까만 줄무늬가 있어요.', clue2: '옛날 이야기에 자주 등장하는 힘센 동물이에요.', clue3: '초성: ㅎㄹㅇ' },
  { id: 'a24', answer: '원숭이', clue1: '나무에서 나무로 훌쩍훌쩍 잘 타요.', clue2: '긴 꼬리와 손으로 바나나를 까 먹어요.', clue3: '초성: ㅇㅅㅇ' },
  { id: 'a25', answer: '코알라', clue1: '호주 유칼립투스 나무에서 살아요.', clue2: '하루의 대부분을 나무에 붙어 잠자요.', clue3: '초성: ㅋㅇㄹ' },
  { id: 'a26', answer: '여우', clue1: '뾰족한 귀와 풍성한 꼬리를 가졌어요.', clue2: '옛날 이야기에서 꾀가 많은 동물로 나와요.', clue3: '초성: ㅇㅇ' },
  { id: 'a27', answer: '두더지', clue1: '햇빛이 없는 땅속에 굴을 파고 살아요.', clue2: '커다란 앞발로 흙을 슥슥 파내요.', clue3: '초성: ㄷㄷㅈ' },
  { id: 'a28', answer: '너구리', clue1: '동물의 숲에서도 아주 유명한 친구예요.', clue2: '눈 주위가 까만 가면처럼 생겼어요.', clue3: '초성: ㄴㄱㄹ' },
  { id: 'a29', answer: '미어캣', clue1: '사막에서 가족끼리 굴을 파고 모여 살아요.', clue2: '뒷다리로 꼿꼿이 서서 주변을 망봐요.', clue3: '초성: ㅁㅇㅋ' },
  { id: 'a30', answer: '고래', clue1: '지구에서 가장 큰 바다 포유류예요.', clue2: '숨을 쉴 때 머리 위로 물기둥을 뿜어요.', clue3: '초성: ㄱㄹ' },
  { id: 'a31', answer: '해파리', clue1: '투명하고 말랑말랑한 몸으로 바다를 떠다녀요.', clue2: '우산처럼 생긴 몸 아래로 긴 촉수가 있어요.', clue3: '초성: ㅎㅍㄹ' },
  { id: 'a32', answer: '타조', clue1: '세상에서 가장 크고 무거운 새예요.', clue2: '날지는 못하지만 달리기 속도는 엄청 빨라요.', clue3: '초성: ㅌㅈ' },
  { id: 'a33', answer: '앵무새', clue1: '알록달록 화려한 깃털을 가진 새예요.', clue2: '사람의 목소리를 똑같이 따라 할 수 있어요.', clue3: '초성: ㅇㅁㅅ' },
  { id: 'a34', answer: '낙타', clue1: '뜨거운 사막을 오랫동안 걸을 수 있어요.', clue2: '등에 볼록한 혹이 1개 또는 2개 있어요.', clue3: '초성: ㄴㅌ' },
  { id: 'a35', answer: '꿀벌', clue1: '꽃밭을 날아다니며 꽃가루를 옮겨줘요.', clue2: '달콤한 황금빛 꿀을 만들어요.', clue3: '초성: ㄲㅂ' },
  { id: 'a36', answer: '개구리', clue1: '어릴 때는 올챙이로 물속에서 살아요.', clue2: '비가 오면 개굴개굴 노래해요.', clue3: '초성: ㄱㄱㄹ' }
];

export const ENGLISH_BANK = [
  { id: 'e01', word: 'APPLE', ko: '사과', category: '과일', hint: '아삭하고 빨간 과일이에요.' },
  { id: 'e02', word: 'BANANA', ko: '바나나', category: '과일', hint: '길쭉하고 노란 과일이에요.' },
  { id: 'e03', word: 'ORANGE', ko: '오렌지', category: '과일', hint: '주황색 동그란 과일이에요.' },
  { id: 'e04', word: 'GRAPE', ko: '포도', category: '과일', hint: '보라색 알맹이가 송이송이 달려요.' },
  { id: 'e05', word: 'WATER', ko: '물', category: '자연', hint: '목마를 때 마시는 투명한 액체예요.' },
  { id: 'e06', word: 'CLOUD', ko: '구름', category: '하늘', hint: '하늘에 둥실둥실 떠다녀요.' },
  { id: 'e07', word: 'RAINBOW', ko: '무지개', category: '하늘', hint: '비 온 뒤에 뜨는 일곱 빛깔 다리예요.' },
  { id: 'e08', word: 'FLOWER', ko: '꽃', category: '자연', hint: '봄이 되면 예쁘게 피어나요.' },
  { id: 'e09', word: 'FOREST', ko: '숲', category: '장소', hint: '나무가 아주 많이 모인 곳이에요.' },
  { id: 'e10', word: 'BEACH', ko: '해변', category: '장소', hint: '모래와 파도가 있는 곳이에요.' },
  { id: 'e11', word: 'HOUSE', ko: '집', category: '장소', hint: '가족이 함께 쉬는 포근한 곳이에요.' },
  { id: 'e12', word: 'SCHOOL', ko: '학교', category: '장소', hint: '친구들과 배우고 노는 곳이에요.' },
  { id: 'e13', word: 'FRIEND', ko: '친구', category: '사람', hint: '함께 웃고 놀아주는 소중한 사이예요.' },
  { id: 'e14', word: 'SMILE', ko: '미소', category: '표정', hint: '기분이 좋을 때 입꼬리가 올라가요.' },
  { id: 'e15', word: 'HAPPY', ko: '행복한', category: '기분', hint: '마음이 따뜻하고 즐거울 때 써요.' },
  { id: 'e16', word: 'MUSIC', ko: '음악', category: '예술', hint: '귀로 들으면 신나는 멜로디예요.' },
  { id: 'e17', word: 'PIANO', ko: '피아노', category: '악기', hint: '하얀 건반과 까만 건반이 있어요.' },
  { id: 'e18', word: 'TRAIN', ko: '기차', category: '탈것', hint: '철길 위를 칙칙폭폭 달려요.' },
  { id: 'e19', word: 'ROCKET', ko: '로켓', category: '우주', hint: '우주로 슈웅 날아가는 탈것이에요.' },
  { id: 'e20', word: 'PLANET', ko: '행성', category: '우주', hint: '지구와 화성 같은 둥근 별이에요.' },
  { id: 'e21', word: 'RABBIT', ko: '토끼', category: '동물', hint: '귀가 길고 깡총깡총 뛰어요.' },
  { id: 'e22', word: 'MONKEY', ko: '원숭이', category: '동물', hint: '나무를 잘 타고 바나나를 좋아해요.' },
  { id: 'e23', word: 'TIGER', ko: '호랑이', category: '동물', hint: '줄무늬가 있는 멋진 동물이에요.' },
  { id: 'e24', word: 'DOLPHIN', ko: '돌고래', category: '동물', hint: '바다에서 점프하는 똑똑한 친구예요.' },
  { id: 'e25', word: 'BREAD', ko: '빵', category: '음식', hint: '오븐에서 고소하게 구워 먹어요.' },
  { id: 'e26', word: 'COOKIE', ko: '쿠키', category: '간식', hint: '바삭하고 달콤한 과자예요.' },
  { id: 'e27', word: 'CANDY', ko: '사탕', category: '간식', hint: '입안에서 달콤하게 녹아요.' },
  { id: 'e28', word: 'PENCIL', ko: '연필', category: '학용품', hint: '글씨를 쓰고 지우개로 지울 수 있어요.' },
  { id: 'e29', word: 'BOOK', ko: '책', category: '학용품', hint: '재미있는 이야기가 가득해요.' },
  { id: 'e30', word: 'CLOCK', ko: '시계', category: '물건', hint: '지금 몇 시인지 알려줘요.' },
  { id: 'e31', word: 'WINTER', ko: '겨울', category: '계절', hint: '하얀 눈이 내리는 추운 계절이에요.' },
  { id: 'e32', word: 'SUMMER', ko: '여름', category: '계절', hint: '해변과 수박이 생각나는 계절이에요.' },
  { id: 'e33', word: 'SPRING', ko: '봄', category: '계절', hint: '벚꽃이 피는 따뜻한 계절이에요.' },
  { id: 'e34', word: 'YELLOW', ko: '노란색', category: '색깔', hint: '병아리와 레몬의 색깔이에요.' },
  { id: 'e35', word: 'PURPLE', ko: '보라색', category: '색깔', hint: '포도와 가지의 색깔이에요.' },
  { id: 'e36', word: 'GREEN', ko: '초록색', category: '색깔', hint: '나뭇잎과 풀밭의 색깔이에요.' }
];

export const KOREAN_BANK = [
  { id: 'k01', prompt: '‘높다’의 반대말은 무엇일까요?', answer: '낮다', clue2: '키가 크지 않을 때 써요.', clue3: '초성: ㄴㄷ', pool: ['낮다', '짧다', '작다', '좁다', '얇다', '가깝다'] },
  { id: 'k02', prompt: '‘빠르다’의 반대말은 무엇일까요?', answer: '느리다', clue2: '거북이처럼 천천히 가요.', clue3: '초성: ㄴㄹㄷ', pool: ['느리다', '멀다', '무겁다', '낮다', '어렵다', '길다'] },
  { id: 'k03', prompt: '‘무겁다’의 반대말은 무엇일까요?', answer: '가볍다', clue2: '깃털처럼 솜사탕처럼 들기 쉬워요.', clue3: '초성: ㄱㅂㄷ', pool: ['가볍다', '작다', '얇다', '짧다', '부드럽다', '약하다'] },
  { id: 'k04', prompt: '초성 퀴즈! [ㅁㅈㄱ] — 비가 그친 뒤 하늘에 떠요.', answer: '무지개', clue2: '일곱 가지 색으로 반짝여요.', clue3: '첫 글자: 무', pool: ['무지개', '미끄럼', '물줄기', '민들레', '모래성', '무선기'] },
  { id: 'k05', prompt: '초성 퀴즈! [ㅅㅂㄱ] — 달콤하고 시원한 여름 과일!', answer: '수박', clue2: '겉은 초록 줄무늬, 속은 빨개요.', clue3: '두 글자 낱말이에요.', pool: ['수박', '살구', '석류', '산딸기', '사과', '수수'] },
  { id: 'k06', prompt: '초성 퀴즈! [ㄴㅇㅌ] — 미끄럼틀과 그네가 있는 신나는 곳!', answer: '놀이터', clue2: '미끄럼틀과 그네, 시소가 있어요.', clue3: '첫 글자: 놀', pool: ['놀이터', '도서관', '박물관', '식물원', '정류장', '우체국'] },
  { id: 'k07', prompt: '초성 퀴즈! [ㄱㅇㅈ] — 주인을 보고 꼬리를 흔들며 반겨요.', answer: '강아지', clue2: '멍멍 하고 짖는 귀여운 가족이에요.', clue3: '첫 글자: 강', pool: ['강아지', '고양이', '개구리', '기러기', '구렁이', '고래'] },
  { id: 'k08', prompt: '초성 퀴즈! [ㄷㅅㄱ] — 조용히 많은 책을 빌려 읽는 곳!', answer: '도서관', clue2: '동화책이 높은 책장에 가득해요.', clue3: '첫 글자: 도', pool: ['도서관', '동사무소', '대공원', '단팥빵', '다락방', '등산로'] },
  { id: 'k09', prompt: '초성 퀴즈! [ㅇㅅㄲ] — 빗방울을 막아주는 고마운 물건!', answer: '우산', clue2: '비 오는 날 활짝 펼쳐서 써요.', clue3: '첫 글자: 우', pool: ['우산', '양산', '우비', '장화', '모자', '수건'] },
  { id: 'k10', prompt: '초성 퀴즈! [ㄷㅅㄹ] — 하늘을 나는 멋지고 큰 새!', answer: '독수리', clue2: '날카로운 눈으로 멀리까지 잘 봐요.', clue3: '초성: ㄷㅅㄹ', pool: ['독수리', '비둘기', '까치', '참새', '부엉이', '갈매기'] },
  { id: 'k11', prompt: '속담 완성! “시작이 (   )이다.”', answer: '반', clue2: '용기 있게 출발하면 이미 절반을 해낸 거예요.', clue3: '초성: ㅂ (한 글자)', pool: ['반', '끝', '꿈', '복', '길', '별'] },
  { id: 'k12', prompt: '속담 완성! “가는 말이 고와야 (   ) 말이 곱다.”', answer: '오는', clue2: '내가 다정하게 말하면 친구도 다정하게 대답해요.', clue3: '초성: ㅇㄴ', pool: ['오는', '큰', '작은', '빠른', '웃는', '긴'] },
  { id: 'k13', prompt: '속담 완성! “원숭이도 (   )에서 떨어진다.”', answer: '나무', clue2: '잘하는 사람도 가끔 실수할 때가 있어요.', clue3: '초성: ㄴㅁ', pool: ['나무', '하늘', '바위', '구름', '지붕', '의자'] },
  { id: 'k14', prompt: '속담 완성! “티끌 모아 (   )!”', answer: '태산', clue2: '작은 포인트를 꾸준히 모으면 아주 커져요.', clue3: '초성: ㅌㅅ', pool: ['태산', '우산', '동산', '계산', '바다', '보석'] },
  { id: 'k15', prompt: '‘따뜻하다’의 반대말은 무엇일까요?', answer: '차갑다', clue2: '얼음이나 눈을 만졌을 때 느낌이에요.', clue3: '초성: ㅊㄱㄷ', pool: ['차갑다', '뜨겁다', '딱딱하다', '어둡다', '시원하다', '쓰다'] },
  { id: 'k16', prompt: '‘기쁘다’와 뜻이 가장 비슷한 말은?', answer: '즐겁다', clue2: '좋은 선물을 받았을 때 마음이에요.', clue3: '초성: ㅈㄱㄷ', pool: ['즐겁다', '슬프다', '졸리다', '놀랍다', '배고프다', '아쉽다'] },
  { id: 'k17', prompt: '초성 퀴즈! [ㅂㅎㄱ] — 구름 위를 날아 다른 나라로 가요.', answer: '비행기', clue2: '커다란 양 날개와 창문이 많아요.', clue3: '첫 글자: 비', pool: ['비행기', '백조', '번개', '방울토마토', '배낭', '붕어빵'] },
  { id: 'k18', prompt: '초성 퀴즈! [ㅎㅂㄱ] — 빵 사이에 패티와 채소가 쏙!', answer: '햄버거', clue2: '두 손으로 크게 잡고 냠냠 먹어요.', clue3: '첫 글자: 햄', pool: ['햄버거', '호떡', '하모니카', '해바라기', '핫도그', '호박죽'] },
  { id: 'k19', prompt: '초성 퀴즈! [ㅎㄱ] — 알록달록 꽃으로 만든 머리 장식!', answer: '화관', clue2: '동물의 숲 캐릭터도 자주 쓰고 다녀요.', clue3: '초성: ㅎㄱ', pool: ['화관', '리본', '왕관', '모자', '핀', '목도리'] },
  { id: 'k20', prompt: '‘달콤하다’의 반대말에 가장 가까운 것은?', answer: '쓰다', clue2: '약이나 짙은 코코아 가루 맛이에요.', clue3: '초성: ㅆㄷ', pool: ['쓰다', '싱겁다', '고소하다', '차갑다', '시원하다', '부드럽다'] },
  { id: 'k21', prompt: '초성 퀴즈! [ㅎㄷㅂㄷ] — 길거리에서 안전하게 건너는 줄무늬 길!', answer: '횡단보도', clue2: '초록불일 때 손을 들고 건너요.', clue3: '초성: ㅎㄷㅂㄷ', pool: ['횡단보도', '골목길', '고속도로', '구름다리', '지하철', '보도블록'] },
  { id: 'k22', prompt: '초성 퀴즈! [ㄷㄱ] — 눈사람 코로 꽂는 주황색 채소!', answer: '당근', clue2: '토끼가 아주 좋아하는 아삭한 채소예요.', clue3: '초성: ㄷㄱ', pool: ['당근', '오이', '호박', '감자', '무', '토마토'] },
  { id: 'k23', prompt: '‘밝다’의 반대말은 무엇일까요?', answer: '어둡다', clue2: '밤에 불을 다 껐을 때 모습이에요.', clue3: '초성: ㅇㄷㄷ', pool: ['어둡다', '조용하다', '시끄럽다', '좁다', '얕다', '흐리다'] },
  { id: 'k24', prompt: '순우리말 맞히기! ‘해가 지고 어둑해질 무렵의 하늘’을 뭐라 할까요?', answer: '노을', clue2: '하늘이 주황빛과 분홍빛으로 물들어요.', clue3: '초성: ㄴㅇ', pool: ['노을', '새벽', '안개', '이슬', '바람', '구름'] },
  { id: 'k25', prompt: '초성 퀴즈! [ㅂㄸㅂ] — 밤하늘에 반짝이는 꼬리 달린 별!', answer: '별똥별', clue2: '떨어질 때 소원을 빌기도 해요.', clue3: '초성: ㅂㄸㅂ', pool: ['별똥별', '구름', '보름달', '은하수', '무지개', '오로라'] },
  { id: 'k26', prompt: '‘크다’의 반대말은 무엇일까요?', answer: '작다', clue2: '개미나 무당벌레처럼 앙증맞은 크기예요.', clue3: '초성: ㅈㄷ', pool: ['작다', '짧다', '낮다', '얇다', '가늘다', '좁다'] },
  { id: 'k27', prompt: '초성 퀴즈! [ㅊㅅ] — 치카치카! 이를 닦을 때 쓰는 솔!', answer: '칫솔', clue2: '치약을 짜서 윗니 아랫니 깨끗이 닦아요.', clue3: '초성: ㅊㅅ', pool: ['칫솔', '치약', '빗자루', '수건', '비누', '컵'] },
  { id: 'k28', prompt: '속담 완성! “백지장도 (   )면 낫다.”', answer: '맞들', clue2: '가벼운 종이도 친구와 함께 들면 훨씬 쉬워요.', clue3: '초성: ㅁㄷ', pool: ['맞들', '접으', '그리', '밀어', '버리', '던지'] },
  { id: 'k29', prompt: '초성 퀴즈! [ㄷㄷ] — 바다 위 높은 곳에서 배에게 불빛을 비춰요.', answer: '등대', clue2: '밤에 항해하는 배의 길을 알려줘요.', clue3: '초성: ㄷㄷ', pool: ['등대', '돛대', '부두', '섬', '파도', '항구'] },
  { id: 'k30', prompt: '‘열다’의 반대말은 무엇일까요?', answer: '닫다', clue2: '방에서 나올 때 문을 살며시 (   )요.', clue3: '초성: ㄷㄷ', pool: ['닫다', '켜다', '놓다', '잡다', '밀다', '들다'] },
  { id: 'k31', prompt: '초성 퀴즈! [ㅋㅁㄹ] — 멋진 순간을 찰칵 남겨요.', answer: '카메라', clue2: '웃는 얼굴을 기억으로 남겨줘요.', clue3: '초성: ㅋㅁㄹ', pool: ['카메라', '시계', '라디오', '텔레비전', '마이크', '우산'] },
  { id: 'k32', prompt: '‘질문’과 짝이 되는 반대 개념의 말은?', answer: '대답', clue2: '누가 물어보면 친절하게 알려주는 말이에요.', clue3: '초성: ㄷㄷ', pool: ['대답', '약속', '부탁', '거절', '칭찬', '인사'] },
  { id: 'k33', prompt: '초성 퀴즈! [ㅈㄷㅊ] — 바퀴 4개로 부릉부릉 도로를 달려요.', answer: '자동차', clue2: '우리 게임에서는 지붕 위로 점프해 올라갈 수 있어요!', clue3: '초성: ㅈㄷㅊ', pool: ['자동차', '자전거', '비행기', '열기구', '스케이트', '배'] },
  { id: 'k34', prompt: '초성 퀴즈! [ㅌㅌ] — 캠핑할 때 들판에 세우는 첫 번째 집!', answer: '텐트', clue2: '우리 게임에서 처음 시작하는 집이에요.', clue3: '초성: ㅌㅌ', pool: ['텐트', '성', '아파트', '오두막', '이글루', '기차'] },
  { id: 'k35', prompt: '‘시작’의 반대말은 무엇일까요?', answer: '끝', clue2: '결승선에 도착하면 모험이 (   )나요.', clue3: '초성: ㄲ', pool: ['끝', '중간', '처음', '안쪽', '바깥', '앞'] },
  { id: 'k36', prompt: '초성 퀴즈! [ㅂㅅ] — 우산처럼 동그란 갓을 쓰고 숲속에 자라요.', answer: '버섯', clue2: '우산처럼 동그란 갓을 쓰고 있어요.', clue3: '초성: ㅂㅅ', pool: ['버섯', '도토리', '솔방울', '클로버', '호박', '딸기'] }
];

export const MATH_RIDDLE_BANK = [
  { id: 'm01', prompt: '사과가 5개 있었는데 3개를 더 받고, 2개를 먹었어요. 몇 개 남았을까요?', answer: '6개', options: ['4개', '5개', '6개', '7개', '8개', '3개'], clue2: '5 + 3 = 8에서 2개를 빼보세요.', clue3: '정답은 짝수이고 5보다 1 커요.' },
  { id: 'm02', prompt: '규칙을 찾아보세요! 2, 4, 6, 8, (   )', answer: '10', options: ['9', '10', '11', '12', '14', '16'], clue2: '앞 숫자에 계속 2씩 더해지고 있어요.', clue3: '8 + 2를 계산해 보세요!' },
  { id: 'm03', prompt: '규칙을 찾아보세요! 5, 10, 15, (   ), 25', answer: '20', options: ['18', '19', '20', '21', '22', '24'], clue2: '다섯씩 뛰어 세는 규칙이에요.', clue3: '15보다 5 큰 수예요.' },
  { id: 'm04', prompt: '강아지가 3마리 있어요. 다리는 모두 몇 개일까요?', answer: '12개', options: ['6개', '9개', '10개', '12개', '14개', '15개'], clue2: '강아지 1마리는 다리가 4개예요.', clue3: '4 + 4 + 4를 해보세요!' },
  { id: 'm05', prompt: '동전을 7개 모았는데 형제가 5개를 더 줬어요. 모두 몇 개일까요?', answer: '12개', options: ['10개', '11개', '12개', '13개', '14개', '15개'], clue2: '7에서 5만큼 더 세어보세요.', clue3: '10보다 2 큰 수예요.' },
  { id: 'm06', prompt: '시계의 긴바늘이 12, 짧은바늘이 3을 가리켜요. 몇 시일까요?', answer: '3시', options: ['1시', '2시', '3시', '6시', '9시', '12시'], clue2: '몇 시인지는 짧은바늘이 알려줘요.', clue3: '짧은바늘이 숫자 3에 있어요!' },
  { id: 'm07', prompt: '네모(사각형) 2개의 꼭짓점은 모두 몇 개일까요?', answer: '8개', options: ['4개', '6개', '7개', '8개', '9개', '10개'], clue2: '사각형 1개에는 꼭짓점이 4개 있어요.', clue3: '4 + 4를 계산해 보세요.' },
  { id: 'm08', prompt: '규칙을 찾아보세요! 10, 20, 30, (   ), 50', answer: '40', options: ['32', '35', '40', '45', '48', '60'], clue2: '10씩 커지고 있어요.', clue3: '30 + 10이에요!' },
  { id: 'm09', prompt: '14에서 어떤 수를 빼면 9가 될까요?', answer: '5', options: ['3', '4', '5', '6', '7', '8'], clue2: '9에 몇을 더하면 14가 될까요?', clue3: '9 + 1 = 10, 거기서 4 더!' },
  { id: 'm10', prompt: '오리 2마리와 토끼 1마리의 다리를 다 합치면 몇 개?', answer: '8개', options: ['4개', '6개', '7개', '8개', '10개', '12개'], clue2: '오리 다리는 2개씩, 토끼 다리는 4개예요.', clue3: '2 + 2 + 4를 더해 보세요!' },
  { id: 'm11', prompt: '구슬 12개를 두 명에게 똑같이 나누면 한 명에 몇 개씩?', answer: '6개', options: ['3개', '4개', '5개', '6개', '7개', '8개'], clue2: '같은 수 두 개를 더해 12가 되는 수예요.', clue3: '6 + 6은 얼마일까요?' },
  { id: 'm12', prompt: '한 주(일주일)는 모두 며칠일까요?', answer: '7일', options: ['5일', '6일', '7일', '8일', '9일', '10일'], clue2: '월·화·수·목·금·토·일!', clue3: '손가락 5개 + 2개만큼이에요.' },
  { id: 'm13', prompt: '규칙을 찾아보세요! 1, 3, 5, 7, (   )', answer: '9', options: ['8', '9', '10', '11', '12', '13'], clue2: '홀수가 차례대로 늘어나요.', clue3: '7보다 2 큰 수예요.' },
  { id: 'm14', prompt: '삼각형의 변은 모두 몇 개일까요?', answer: '3개', options: ['2개', '3개', '4개', '5개', '6개', '8개'], clue2: '이름에 ‘삼(셋)’이 들어 있어요!', clue3: '3개짜리 도형이에요.' },
  { id: 'm15', prompt: '3 × 4는 얼마일까요?', answer: '12', options: ['7', '9', '10', '11', '12', '14'], clue2: '4를 3번 더하면 같아요.', clue3: '4 + 4 + 4 = ?' },
  { id: 'm16', prompt: '20에서 7을 빼면 얼마일까요?', answer: '13', options: ['11', '12', '13', '14', '15', '16'], clue2: '10에서 7을 빼면 3, 남은 10을 더해봐요.', clue3: '10 + 3이에요.' },
  { id: 'm17', prompt: '5 × 5는 얼마일까요?', answer: '25', options: ['15', '20', '22', '24', '25', '30'], clue2: '5씩 5번 뛰어 세기!', clue3: '5, 10, 15, 20, 다음 수!' },
  { id: 'm18', prompt: '6개짜리 상자 2개면 모두 몇 개일까요?', answer: '12개', options: ['8개', '10개', '12개', '14개', '16개', '18개'], clue2: '6 + 6을 계산해 보세요.', clue3: '10보다 2 커요.' }
];

const recentIds = new Set();

function pickFresh(list, rng) {
  const fresh = list.filter((item) => !recentIds.has(item.id));
  const pool = fresh.length > 0 ? fresh : list;
  const chosen = pool[Math.floor(rng() * pool.length)];
  recentIds.add(chosen.id);
  if (recentIds.size > 20) {
    const first = recentIds.values().next().value;
    recentIds.delete(first);
  }
  return chosen;
}

function shuffle(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildUpDownQuestion(levelId = 1, isHard = false, rng = Math.random, difficulty = 'lower') {
  const tierSteps = {
    kindergarten: [1, 2],
    lower: [2, 3, 5],
    upper: [3, 4, 6, 7],
    teen: [7, 9, 11, 13],
    adult: [11, 13, 17, 19]
  };
  const steps = tierSteps[difficulty] || tierSteps.lower;
  const step = steps[Math.floor(rng() * steps.length)];
  const baseMin = difficulty === 'kindergarten' ? 1 : difficulty === 'adult' ? 31 : difficulty === 'teen' ? 19 : isHard ? 15 : 4;
  const start = baseMin + Math.floor(rng() * (difficulty === 'kindergarten' ? 5 : difficulty === 'adult' ? 60 : Math.min(45, 10 + Math.floor(levelId / 2))));
  const candidates = [];
  for (let i = 0; i < 7; i++) {
    candidates.push(start + i * step);
  }
  const target = candidates[Math.floor(rng() * candidates.length)];
  const isEven = target % 2 === 0;
  return {
    id: `ud_${difficulty}_${start}_${step}_${target}`,
    subject: 'math',
    difficulty,
    type: 'updown',
    title: '업 & 다운 숫자 금고!',
    prompt: '금고에 숨겨진 비밀 숫자는 몇일까요? (틀리면 UP / DOWN 힌트!)',
    candidates,
    target,
    answer: String(target),
    minVal: candidates[0],
    maxVal: candidates[candidates.length - 1],
    initialClue: `${candidates[0]} ~ ${candidates[candidates.length - 1]} 사이의 ${step}씩 커지는 숫자예요.`,
    missClues: [
      '힌트 1: 가운데 숫자를 먼저 고르면 반씩 줄일 수 있어요!',
      `힌트 2: 비밀 숫자는 ${isEven ? '짝수' : '홀수'}예요!`
    ]
  };
}

function makeBankEnglish(bank, subject, difficulty, title, rng) {
  const q = pickFresh(bank, rng);
  const distractors = shuffle(bank.filter((it) => it.id !== q.id).map((it) => it.word), rng).slice(0, 5);
  return {
    id: q.id,
    subject,
    difficulty,
    type: 'english',
    title,
    prompt: `뜻이 ‘${q.ko}’인 영어 낱말은 무엇일까요?`,
    word: q.word,
    answer: q.word,
    options: shuffle([q.word, ...distractors], rng),
    initialClue: `분류: ${q.category} · ${q.word.length}글자`,
    missClues: [
      `힌트 1: ${q.hint} (첫 글자가 열렸어요!)`,
      '힌트 2: 글자가 더 열렸어요! 옆 사람과 같이 맞혀보세요.'
    ]
  };
}

function makeChoiceItem(q, subject, difficulty, title, rng) {
  return {
    id: q.id,
    subject,
    difficulty,
    type: 'choice',
    title,
    prompt: q.prompt,
    answer: q.answer,
    options: shuffle(q.options || q.pool, rng),
    initialClue: null,
    missClues: [`힌트 1: ${q.clue2}`, `힌트 2: ${q.clue3}`]
  };
}

function generateMathArithmetic(difficulty, levelId, isHard, rng) {
  if (difficulty === 'kindergarten') {
    const a = 1 + Math.floor(rng() * 5);
    const b = 1 + Math.floor(rng() * 4);
    const ans = a + b;
    const set = new Set([ans]);
    for (const off of [-2, -1, 1, 2, 3]) if (ans + off >= 1) set.add(ans + off);
    return {
      id: `kmath_${a}_${b}`, subject: 'math', difficulty, type: 'choice',
      title: '유치원 숫자 놀이', prompt: `${a} + ${b} = ?`, answer: String(ans),
      options: shuffle([...set].slice(0, 6).map(String), rng),
      initialClue: '손가락으로 세어보아요!',
      missClues: [`힌트 1: ${a}에서 ${b}개 더 세어봐요.`, `힌트 2: ${Math.max(1, ans - 1)}와 ${ans + 1} 사이의 숫자예요.`]
    };
  }
  if (difficulty === 'adult') {
    const a = 12 + Math.floor(rng() * 18);
    const b = 7 + Math.floor(rng() * 12);
    const c = 15 + Math.floor(rng() * 40);
    const ans = a * b - c;
    const set = new Set([ans]);
    for (const off of [-10, -5, -2, 2, 5, 10]) set.add(ans + off);
    return {
      id: `amath_${a}_${b}_${c}`, subject: 'math', difficulty, type: 'choice',
      title: '성인 두뇌 계산', prompt: `${a} × ${b} - ${c} = ?`, answer: String(ans),
      options: shuffle([...set].slice(0, 6).map(String), rng),
      initialClue: null,
      missClues: [`힌트 1: ${a} × ${b} = ${a * b}입니다.`, `힌트 2: 정답은 ${ans % 2 === 0 ? '짝수' : '홀수'}예요.`]
    };
  }
  if (difficulty === 'teen') {
    const a = 7 + Math.floor(rng() * 11);
    const b = 4 + Math.floor(rng() * 9);
    const ans = a * b;
    const set = new Set([ans]);
    for (const off of [-a, a, -b, b, -3, 3, 2]) if (ans + off > 0) set.add(ans + off);
    return {
      id: `tmath_${a}_${b}`, subject: 'math', difficulty, type: 'choice',
      title: '중·고등 수학 금고', prompt: `${a} × ${b} = ?`, answer: String(ans),
      options: shuffle([...set].slice(0, 6).map(String), rng),
      initialClue: null,
      missClues: [`힌트 1: 끝자리 숫자는 ${ans % 10}입니다.`, `힌트 2: ${ans - 10} ~ ${ans + 10} 사이예요.`]
    };
  }
  const maxN = Math.min(45, (difficulty === 'upper' ? 25 : 10) + Math.floor(levelId * 0.4) + (isHard ? 10 : 0));
  const useMul = difficulty === 'upper' || (levelId >= 8 && rng() < 0.4);
  if (useMul) {
    const a = 2 + Math.floor(rng() * (difficulty === 'upper' ? 8 : 5));
    const b = 2 + Math.floor(rng() * (difficulty === 'upper' ? 8 : 6));
    const ans = a * b;
    const set = new Set([ans]);
    for (const off of [-a, a, -b, b, -2, 2, 1]) if (set.size < 6 && ans + off > 0) set.add(ans + off);
    return {
      id: `mul_${difficulty}_${a}_${b}`, subject: 'math', difficulty, type: 'choice',
      title: '수학 계산 금고', prompt: `${a} × ${b} = ?`, answer: String(ans),
      options: shuffle([...set].map(String), rng),
      initialClue: null,
      missClues: [`힌트 1: ${b}를 ${a}번 더하는 것과 같아요.`, `힌트 2: ${ans % 2 === 0 ? '짝수' : '홀수'}예요.`]
    };
  }
  const isAdd = rng() < 0.55;
  let a = 3 + Math.floor(rng() * maxN);
  let b = 2 + Math.floor(rng() * Math.max(6, Math.floor(maxN * 0.7)));
  if (!isAdd && b > a) [a, b] = [b, a];
  const ans = isAdd ? a + b : a - b;
  const set = new Set([ans]);
  for (const off of [-3, -2, -1, 1, 2, 3, 4]) if (set.size < 6 && ans + off >= 0) set.add(ans + off);
  return {
    id: `arith_${a}_${b}_${isAdd}`, subject: 'math', difficulty, type: 'choice',
    title: '수학 계산 금고', prompt: `${a} ${isAdd ? '+' : '-'} ${b} = ?`, answer: String(ans),
    options: shuffle([...set].map(String), rng),
    initialClue: null,
    missClues: [isAdd ? `힌트 1: ${a}에서 ${b}만큼 큰 수예요.` : `힌트 1: ${b}에 몇을 더하면 ${a}일까요?`, `힌트 2: ${ans % 2 === 0 ? '짝수' : '홀수'}예요.`]
  };
}

export function generateQuizQuestion(subject = 'math', levelId = 1, options = {}, rng = Math.random) {
  const isHard = Boolean(options.isHard);
  const difficulty = options.difficulty || 'lower';
  let actual = subject;
  if (subject === 'mixed') {
    const subs = ['math', 'animal', 'english', 'korean'];
    actual = subs[Math.floor(rng() * subs.length)];
  }

  const extraByTier = {
    kindergarten: KINDERGARTEN_BANK,
    upper: UPPER_BANK,
    teen: TEEN_BANK,
    adult: ADULT_BANK
  };
  const extra = extraByTier[difficulty];

  if (actual === 'math') {
    if (rng() < 0.45) return buildUpDownQuestion(levelId, isHard, rng, difficulty);
    if (extra?.math?.length && rng() < 0.65) {
      return makeChoiceItem(pickFresh(extra.math, rng), 'math', difficulty, `${getDifficultyTier(difficulty).label} 수학 퀴즈`, rng);
    }
    if (difficulty === 'lower' && rng() < 0.5 && !isHard) {
      return makeChoiceItem(pickFresh(MATH_RIDDLE_BANK, rng), 'math', difficulty, '수학 추리 퀴즈', rng);
    }
    return generateMathArithmetic(difficulty, levelId, isHard, rng);
  }

  if (actual === 'animal') {
    if (extra?.animal?.length) {
      return makeChoiceItem(pickFresh(extra.animal, rng), 'animal', difficulty, `${getDifficultyTier(difficulty).label} 동물 탐정`, rng);
    }
    const q = pickFresh(ANIMAL_BANK, rng);
    const distractors = shuffle(ANIMAL_BANK.filter((it) => it.id !== q.id).map((it) => it.answer), rng).slice(0, 5);
    return {
      id: q.id, subject: 'animal', difficulty, type: 'choice', title: '스무고개 동물 탐정',
      prompt: q.clue1, answer: q.answer, options: shuffle([q.answer, ...distractors], rng),
      initialClue: '나는 어떤 동물일까요?', missClues: [`힌트 1: ${q.clue2}`, `힌트 2: ${q.clue3}`]
    };
  }

  if (actual === 'english') {
    if (extra?.english?.length) {
      return makeBankEnglish(extra.english, 'english', difficulty, `${getDifficultyTier(difficulty).label} 영어 낱말`, rng);
    }
    return makeBankEnglish(ENGLISH_BANK, 'english', difficulty, '영어 낱말 슬롯 퀴즈', rng);
  }

  // Korean
  if (extra?.korean?.length) {
    return makeChoiceItem(pickFresh(extra.korean, rng), 'korean', difficulty, `${getDifficultyTier(difficulty).label} 국어 퀴즈`, rng);
  }
  const q = pickFresh(KOREAN_BANK, rng);
  return {
    id: q.id, subject: 'korean', difficulty, type: 'choice', title: '국어 낱말 추리',
    prompt: q.prompt, answer: q.answer, options: shuffle(q.pool, rng),
    initialClue: null, missClues: [`힌트 1: ${q.clue2}`, `힌트 2: ${q.clue3}`]
  };
}
