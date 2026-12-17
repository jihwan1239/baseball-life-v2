// ===== 게임 데이터 =====
// 팀 이름을 바꾸고 싶으면 이 파일의 name 값만 수정하면 됩니다.

const KBO_TEAMS = [
  { id: 'LG',  name: '서울 레드윙즈',     short: '레드윙즈', c1: '#274b67', c2: '#e5d8bd', park: '서울 야구장' },
  { id: 'OB',  name: '서울 나이트호크스',   short: '나이트호크스', c1: '#744350', c2: '#e5d8bd', park: '서울 야구장' },
  { id: 'SSG', name: '인천 하버스',    short: '하버스', c1: '#37645d', c2: '#e5d8bd', park: '인천 야구장' },
  { id: 'KW',  name: '서울 메테오스', short: '메테오스', c1: '#66537e', c2: '#e5d8bd', park: '서울 야구장' },
  { id: 'KT',  name: '수원 스톰즈',       short: '스톰즈', c1: '#a05c35', c2: '#e5d8bd', park: '수원 야구장' },
  { id: 'SS',  name: '대구 블루포스', short: '블루포스', c1: '#345a8a', c2: '#e5d8bd', park: '대구 야구장' },
  { id: 'HH',  name: '대전 파이어버즈',   short: '파이어버즈', c1: '#274b67', c2: '#e5d8bd', park: '대전 야구장' },
  { id: 'LT',  name: '부산 오션즈', short: '오션즈', c1: '#744350', c2: '#e5d8bd', park: '부산 야구장' },
  { id: 'HT',  name: '광주 선더스',  short: '선더스', c1: '#37645d', c2: '#e5d8bd', park: '광주 야구장' },
  { id: 'NC',  name: '창원 포레스트',   short: '포레스트', c1: '#66537e', c2: '#e5d8bd', park: '창원 야구장' },
];

const MLB_TEAMS = [
  { id: 'NYY', name: '뉴욕 엠파이어스', c1: '#274b67', c2: '#e5d8bd', park: '뉴욕 야구장', lg: 'AL' },
  { id: 'BOS', name: '보스턴 코멧츠', c1: '#744350', c2: '#e5d8bd', park: '보스턴 야구장', lg: 'AL' },
  { id: 'TOR', name: '토론토 노스윈즈', c1: '#37645d', c2: '#e5d8bd', park: '토론토 야구장', lg: 'AL' },
  { id: 'TB',  name: '탬파 코스탈스', c1: '#66537e', c2: '#e5d8bd', park: '탬파 야구장', lg: 'AL' },
  { id: 'BAL', name: '볼티모어 애로우스', c1: '#a05c35', c2: '#e5d8bd', park: '볼티모어 야구장', lg: 'AL' },
  { id: 'CLE', name: '클리블랜드 로케츠', c1: '#345a8a', c2: '#e5d8bd', park: '클리블랜드 야구장', lg: 'AL' },
  { id: 'MIN', name: '미네소타 프로스트', c1: '#274b67', c2: '#e5d8bd', park: '미네소타 야구장', lg: 'AL' },
  { id: 'DET', name: '디트로이트 아이언스', c1: '#744350', c2: '#e5d8bd', park: '디트로이트 야구장', lg: 'AL' },
  { id: 'CWS',  name: '시카고 스틸스', c1: '#37645d', c2: '#e5d8bd', park: '시카고 야구장', lg: 'AL' },
  { id: 'KC', name: '캔자스시티 프레리', c1: '#66537e', c2: '#e5d8bd', park: '캔자스시티 야구장', lg: 'AL' },
  { id: 'HOU', name: '휴스턴 솔라스', c1: '#a05c35', c2: '#e5d8bd', park: '휴스턴 야구장', lg: 'AL' },
  { id: 'SEA', name: '시애틀 레인스', c1: '#345a8a', c2: '#e5d8bd', park: '시애틀 야구장', lg: 'AL' },
  { id: 'TEX', name: '텍사스 브레이브스톤', c1: '#274b67', c2: '#e5d8bd', park: '텍사스 야구장', lg: 'AL' },
  { id: 'ATH', name: '오클랜드 그로브스', c1: '#744350', c2: '#e5d8bd', park: '오클랜드 야구장', lg: 'AL' },
  { id: 'LAA', name: '애너하임 선버즈', c1: '#37645d', c2: '#e5d8bd', park: '애너하임 야구장', lg: 'AL' },
  { id: 'NYM', name: '뉴욕 메트로스', c1: '#345a8a', c2: '#e5d8bd', park: '뉴욕 야구장', lg: 'NL' },
  { id: 'ATL', name: '애틀랜타 피닉스', c1: '#66537e', c2: '#e5d8bd', park: '애틀랜타 야구장', lg: 'NL' },
  { id: 'PHI', name: '필라델피아 리버스', c1: '#274b67', c2: '#e5d8bd', park: '필라델피아 야구장', lg: 'NL' },
  { id: 'MIA', name: '마이애미 리프스', c1: '#a05c35', c2: '#e5d8bd', park: '마이애미 야구장', lg: 'NL' },
  { id: 'WSH', name: '워싱턴 캐피털스', c1: '#744350', c2: '#e5d8bd', park: '워싱턴 야구장', lg: 'NL' },
  { id: 'CHC', name: '시카고 레이크스', c1: '#37645d', c2: '#e5d8bd', park: '시카고 야구장', lg: 'NL' },
  { id: 'MIL', name: '밀워키 브리지스', c1: '#a05c35', c2: '#e5d8bd', park: '밀워키 야구장', lg: 'NL' },
  { id: 'STL', name: '세인트루이스 아치스', c1: '#274b67', c2: '#e5d8bd', park: '세인트루이스 야구장', lg: 'NL' },
  { id: 'CIN', name: '신시내티 레드스톤', c1: '#66537e', c2: '#e5d8bd', park: '신시내티 야구장', lg: 'NL' },
  { id: 'PIT', name: '피츠버그 포지스', c1: '#345a8a', c2: '#e5d8bd', park: '피츠버그 야구장', lg: 'NL' },
  { id: 'LAD',  name: 'LA 웨스트윈즈', c1: '#66537e', c2: '#e5d8bd', park: 'LA 야구장', lg: 'NL' },
  { id: 'SD', name: '샌디에이고 서프스', c1: '#a05c35', c2: '#e5d8bd', park: '샌디에이고 야구장', lg: 'NL' },
  { id: 'SF', name: '샌프란시스코 포그스', c1: '#345a8a', c2: '#e5d8bd', park: '샌프란시스코 야구장', lg: 'NL' },
  { id: 'ARI', name: '애리조나 선샌즈', c1: '#744350', c2: '#e5d8bd', park: '애리조나 야구장', lg: 'NL' },
  { id: 'COL',  name: '콜로라도 피크스', c1: '#37645d', c2: '#e5d8bd', park: '콜로라도 야구장', lg: 'NL' },
];

const SCHOOLS = [
  { name: '가상 고교 01', region: '서울', str: 78, c1: '#1d3f8f', c2: '#f2c230' },
  { name: '가상 고교 02', region: '서울', str: 72, c1: '#1f4e9c', c2: '#ffffff' },
  { name: '가상 고교 03', region: '서울', str: 74, c1: '#0d5c3a', c2: '#f2c230' },
  { name: '가상 고교 04', region: '서울', str: 70, c1: '#5a1f8f', c2: '#ffffff' },
  { name: '가상 고교 05', region: '서울', str: 73, c1: '#0e3c7a', c2: '#e8463c' },
  { name: '가상 고교 06', region: '서울', str: 65, c1: '#7a1f2b', c2: '#ffffff' },
  { name: '가상 고교 07', region: '서울', str: 66, c1: '#1f6b9c', c2: '#ffffff' },
  { name: '가상 고교 08', region: '서울', str: 68, c1: '#123a6b', c2: '#7fd1ff' },
  { name: '가상 고교 09', region: '서울', str: 64, c1: '#2b2b2b', c2: '#d9b44a' },
  { name: '가상 고교 10', region: '경기', str: 77, c1: '#0a2f6b', c2: '#e8463c' },
  { name: '가상 고교 11', region: '경기', str: 69, c1: '#14507a', c2: '#ffffff' },
  { name: '가상 고교 12', region: '인천', str: 71, c1: '#16336b', c2: '#ffffff' },
  { name: '가상 고교 13', region: '인천', str: 67, c1: '#2e7d32', c2: '#ffffff' },
  { name: '가상 고교 14', region: '충남', str: 76, c1: '#e8761c', c2: '#1a1a1a' },
  { name: '가상 고교 15', region: '충북', str: 66, c1: '#1b5e9c', c2: '#ffffff' },
  { name: '가상 고교 16', region: '대전', str: 64, c1: '#16336b', c2: '#f2c230' },
  { name: '가상 고교 17', region: '대구', str: 75, c1: '#0a3c7a', c2: '#e8463c' },
  { name: '가상 고교 18', region: '대구', str: 72, c1: '#123a8a', c2: '#ffffff' },
  { name: '가상 고교 19', region: '대구', str: 68, c1: '#7a1f2b', c2: '#ffffff' },
  { name: '가상 고교 20', region: '부산', str: 74, c1: '#16336b', c2: '#ffffff' },
  { name: '가상 고교 21', region: '부산', str: 70, c1: '#0e5a8a', c2: '#ffffff' },
  { name: '가상 고교 22', region: '경남', str: 71, c1: '#16336b', c2: '#e8463c' },
  { name: '가상 고교 23', region: '광주', str: 73, c1: '#0b3d91', c2: '#ffffff' },
  { name: '가상 고교 24', region: '광주', str: 67, c1: '#a01c1c', c2: '#ffffff' },
  { name: '가상 고교 25', region: '강원', str: 72, c1: '#123a6b', c2: '#60c8f0' },
  { name: '가상 고교 26', region: '전북', str: 69, c1: '#0f4c81', c2: '#ffffff' },
  { name: '가상 고교 27', region: '전북', str: 63, c1: '#8a1c1c', c2: '#ffffff' },
];

// 구종: 구속 비율, 변화 방향(우투 기준, 존 단위: x는 오른쪽+, y는 아래+)
const PITCHES = {
  FF: { name: '포심', full: '포심 패스트볼', spd: 1.00, bx: 0.05, by: -0.12, fast: true },
  SI: { name: '투심', full: '투심 패스트볼', spd: 0.97, bx: 0.40, by: 0.25, fast: true },
  FC: { name: '커터', full: '커터', spd: 0.95, bx: -0.30, by: 0.10, fast: true },
  SL: { name: '슬라이더', full: '슬라이더', spd: 0.90, bx: -0.65, by: 0.30 },
  SW: { name: '스위퍼', full: '스위퍼', spd: 0.88, bx: -1.00, by: 0.12 },
  CU: { name: '커브', full: '커브', spd: 0.84, bx: -0.35, by: 0.95 },
  CH: { name: '체인지업', full: '체인지업', spd: 0.88, bx: 0.35, by: 0.55 },
  FS: { name: '포크', full: '스플리터/포크', spd: 0.90, bx: 0.05, by: 0.85 },
};

const HOUSES = [
  { id: 'home',  name: '본가', price: 0, desc: '부모님과 함께 사는 집', cond: 0, mental: 1, icon: 'house', tier: 0 },
  { id: 'one',   name: '원룸 오피스텔', price: 200000000, desc: '구장 근처 깔끔한 원룸', cond: 2, mental: 0, icon: 'house', tier: 1 },
  { id: 'apt',   name: '신축 아파트 34평', price: 900000000, desc: '넉넉한 신혼집으로도 충분', cond: 4, mental: 2, icon: 'house', tier: 2 },
  { id: 'river', name: '한강뷰 아파트', price: 3000000000, desc: '거실에서 한강이 보이는 집', cond: 6, mental: 3, icon: 'house', tier: 3 },
  { id: 'pent',  name: '펜트하우스', price: 7000000000, desc: '루프탑 수영장과 개인 실내 타격장', cond: 8, mental: 5, icon: 'house', tier: 4 },
  { id: 'us',    name: 'LA 저택', price: 12000000000, desc: '수영장과 정원이 있는 미국 저택 (MLB 선수 전용)', cond: 9, mental: 5, icon: 'house', tier: 5, mlbOnly: true },
];

const CARS = [
  { id: 'mini',  name: '경차', price: 15000000, desc: '첫 차로는 이만한 게 없다', fame: 0, date: 1, color: '#7fd1ff', tier: 1 },
  { id: 'sedan', name: '국산 중형 세단', price: 35000000, desc: '무난하고 든든한 데일리카', fame: 1, date: 2, color: '#d0d6e0', tier: 2 },
  { id: 'suv',   name: '국산 대형 SUV', price: 65000000, desc: '야구 장비 싣기 딱 좋은 차', fame: 2, date: 3, color: '#2b3a55', tier: 3 },
  { id: 'german', name: '독일 고급 세단', price: 130000000, desc: '성공한 선수의 상징', fame: 4, date: 5, color: '#1a1a1a', tier: 4 },
  { id: 'sport', name: '스포츠카', price: 250000000, desc: '경기장 주차장에서 시선 집중', fame: 6, date: 6, color: '#e8463c', tier: 5 },
  { id: 'super', name: '이탈리아 슈퍼카', price: 550000000, desc: '꿈의 슈퍼카', fame: 9, date: 8, color: '#ffc425', tier: 6 },
];

const DATE_PLACES = [
  { id: 'cafe',   name: '카페 데이트', cost: 50000, aff: 4, cond: 3 },
  { id: 'movie',  name: '영화관', cost: 100000, aff: 5, cond: 3 },
  { id: 'river',  name: '한강 피크닉', cost: 80000, aff: 6, cond: 5, needCar: false },
  { id: 'park',   name: '놀이공원', cost: 250000, aff: 7, cond: 2 },
  { id: 'dining', name: '파인다이닝', cost: 600000, aff: 8, cond: 4 },
  { id: 'drive',  name: '바다 드라이브', cost: 300000, aff: 9, cond: 6, needCar: true },
  { id: 'trip',   name: '해외 여행', cost: 15000000, aff: 18, cond: 15, offseason: true },
  { id: 'night',  name: '특급 데이트', cost: 600000, aff: 12, cond: 0, special: true, fat: 35, mental: 25, stage: 3 },
  { id: 'hotel',  name: '호텔 스위트 1박', cost: 2500000, aff: 16, cond: 0, special: true, fat: 25, mental: 35, stage: 4 },
];

const GIFTS = [
  { id: 'flower', name: '꽃다발', cost: 100000, aff: 3 },
  { id: 'perfume', name: '향수', cost: 300000, aff: 5 },
  { id: 'bag', name: '명품 가방', cost: 5000000, aff: 10 },
  { id: 'ring', name: '프러포즈 반지', cost: 20000000, aff: 0, ring: true },
];

// 연애 상대 (모두 성인, 프로 데뷔 이후 만남)
const HEROINES = [
  {
    id: 'minji', name: '오민지', age: 24, job: '카페 사장',
    look: { skin: '#f7d9c4', hair: '#5a3b2a', style: 'bob', eye: '#3a2418', outfit: '#e9e2d0', accent: '#9a6b4a' },
    fav: 'cafe', meet: '숙소 앞 단골 카페',
    intro: ['어서 오세요! 아, 혹시 새로 들어온 신인 선수 맞죠?', '여기 선수들 단골 카페거든요. 아메리카노 한 잔 서비스예요. 응원할게요!'],
    talk: [
      ['오늘도 훈련 끝나고 왔어요? 얼굴이 피곤해 보여요.', '신메뉴 시음해 줄래요? 솔직하게 말해줘야 해요.'],
      ['어제 경기 봤어요! 손님들이랑 같이 소리 질렀다니까요.', '가게 문 닫고 나면 저도 가끔 야구장 가요.'],
      ['요즘 당신 오는 시간만 기다리게 돼요. 이상하죠?', '당신 자리는 항상 비워둘게요. 창가 두 번째 자리.'],
      ['오늘 하루도 고생했어. 나한테는 그냥 기대도 돼.', '가게 이름 옆에 당신 사인 걸어두면 안 돼? 자랑하고 싶어서.'],
    ],
  },
  {
    id: 'chaerin', name: '윤채린', age: 23, job: '구단 치어리더',
    look: { skin: '#f9dfcf', hair: '#2a1a14', style: 'pony', eye: '#2a1810', outfit: '#ff5d8f', accent: '#ffffff' },
    fav: 'park', meet: '홈 개막전 응원석', kboOnly: true,
    intro: ['안녕하세요! 응원단 윤채린이에요!', '오늘 첫 타석 때 제가 응원가 제일 크게 불렀어요. 들렸어요?'],
    talk: [
      ['오늘 응원가 새로 만들었는데 들어볼래요? 아직 비밀이에요!', '연습 때 보니까 진짜 열심히 하던데요?'],
      ['홈런 치면 제가 특별 응원 해줄게요. 약속!', '팬들이 당신 유니폼 엄청 사가요. 질투 나게.'],
      ['경기 끝나고 단장님 몰래 잠깐 만날래요?', '응원석에서 당신만 보게 되는 거 들키면 안 되는데.'],
      ['오늘도 내가 제일 크게 응원했어. 알지?', '시즌 끝나면 우리 둘이 놀이공원 가자!'],
    ],
  },
  {
    id: 'jisu', name: '한지수', age: 26, job: '스포츠 아나운서',
    look: { skin: '#f5d6c6', hair: '#3b2418', style: 'long', eye: '#2b1a12', outfit: '#2c3e70', accent: '#ffffff' },
    fav: 'dining', meet: '수훈선수 인터뷰', fame: 18,
    intro: ['오늘의 수훈선수 인터뷰입니다! 축하드려요.', '인터뷰 끝나고 말씀드리는 건데, 답변이 참 솔직해서 좋았어요.'],
    talk: [
      ['다음 주 하이라이트 프로그램에 선수님 나와요. 미리 알려드리는 거예요.', '방송 없는 날엔 저도 그냥 야구 팬이에요.'],
      ['기록 분석해 봤는데 요즘 타구 질이 정말 좋아졌더라고요.', '카메라 꺼지면 말 편하게 해도 돼요.'],
      ['다른 선수 인터뷰할 때도 자꾸 당신 생각나요. 프로답지 못하죠?', '오늘 저녁, 시간 있어요?'],
      ['오늘 방송에서 당신 얘기할 때 목소리 떨렸어. 아무도 몰랐겠지?', '당신 은퇴 기자회견은 내가 진행할 거야.'],
    ],
  },
  {
    id: 'seoyun', name: '박서윤', age: 27, job: '재활 트레이너',
    look: { skin: '#f3d2bd', hair: '#1e1612', style: 'pony2', eye: '#22140e', outfit: '#3ba7a0', accent: '#ffffff' },
    fav: 'river', meet: '재활 센터', injury: true,
    intro: ['오늘부터 재활 담당하는 박서윤이에요.', '무리하면 제가 바로 혼낼 거예요. 같이 빨리 복귀해요.'],
    talk: [
      ['스트레칭 매일 했어요? 거짓말하면 다 티 나요.', '몸이 재산이에요. 잠은 꼭 8시간!'],
      ['복귀전 보고 저 울 뻔했어요. 비밀이에요.', '오늘 컨디션 체크 좀 해볼까요? 손 줘봐요.'],
      ['당신이 다치면 제일 먼저 달려갈 사람, 저라는 거 알죠?', '퇴근하고 한강 걸을래요? 회복에도 좋아요.'],
      ['당신 몸은 내가 평생 관리해 줄게. 각오해.', '오늘은 아무 생각 말고 푹 쉬어. 내가 옆에 있을게.'],
    ],
  },
  {
    id: 'ella', name: '엘라 김', age: 27, job: '구단 통역사',
    look: { skin: '#f0cdb6', hair: '#8a5a32', style: 'wave', eye: '#3a2a1a', outfit: '#1f3550', accent: '#ffd23f' },
    fav: 'drive', meet: '메이저리그 클럽하우스', mlbOnly: true,
    intro: ['Hi! 오늘부터 통역 맡게 된 엘라예요. 한국어 편하게 하셔도 돼요.', '미국 생활 모르는 거 있으면 다 물어봐요. 맛집도 제가 알려줄게요.'],
    talk: [
      ['감독님이 오늘 "excellent"라고 했어요. 세 번이나!', '한국 음식 그리울 때 말해요. 코리아타운 데려갈게요.'],
      ['기자들이 당신 별명 지었어요. 맘에 들지는 모르겠지만.', '미국 운전은 익숙해졌어요? 오늘은 제가 운전할게요.'],
      ['통역 말고 그냥 당신 옆에 있고 싶을 때가 있어요.', '이번 원정 끝나면 바다 보러 갈래요?'],
      ['당신 말은 내가 세상에서 제일 잘 통역할 수 있어.', '여기가 집처럼 느껴지는 건 당신 때문이야.'],
    ],
  },
];

const KR_SURNAMES = '김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노하곽성차주우구민나진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모남궁탁국'.split('');
const KR_GIVEN_A = '민서지현준도하우시건태성재영동승은주원진상정연규호희용석혁찬'.split('');
const KR_GIVEN_B = '준우호현민수빈혁훈진성석원재영규찬욱환기철범결율후웅'.split('');
const EN_FIRST = ['Mike','Jake','Tyler','Ryan','Chris','Matt','Josh','Kyle','Luis','Carlos','Juan','Jose','Brandon','Austin','Logan','Mason','Ethan','Noah','Aaron','Bryce','Corey','Derek','Evan','Freddie','Gavin','Hunter','Ian','Javier','Kevin','Marcus','Nolan','Owen','Pete','Rafael','Shane','Trevor','Victor','Wyatt','Yordan','Zack'];
const EN_LAST = ['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Hernandez','Lopez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin','Lee','Perez','Thompson','White','Harris','Clark','Lewis','Walker','Hall','Allen','Young','King','Wright','Scott','Torres','Hill','Green','Adams','Baker','Nelson','Carter'];

function krName() {
  const r = (a) => a[Math.floor(Math.random() * a.length)];
  return r(KR_SURNAMES.slice(0, 40)) + r(KR_GIVEN_A) + r(KR_GIVEN_B);
}
function enName() {
  const r = (a) => a[Math.floor(Math.random() * a.length)];
  return r(EN_FIRST) + ' ' + r(EN_LAST);
}

const USD = 1400; // 게임 내 고정 환율 (1달러 = 1,400원)
const MONTHS = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];

// ===== 선택형 이벤트 (인터뷰, 대화) =====
// fx: mental, fame, fat, money, attr(주 능력치 +), aff(연인 호감), scout, injury(주), flag
const CHOICES = [
  {
    id: 'hero_interview', pro: true, cond: (S, c) => c.perf > 2.2,
    title: '수훈선수 인터뷰', text: '오늘 경기 수훈선수로 뽑혔다. 기자가 마이크를 내민다.\n"오늘 활약의 비결이 뭘까요?"',
    opts: [
      { label: '"동료들이 만들어준 찬스였어요."', fx: { mental: 3, fame: 2, trust: 3 }, msg: '겸손한 대답에 팬들이 호감을 보였다. 덕아웃 분위기도 좋아졌다.' },
      { label: '"이제 시작입니다. 더 보여드릴게요."', fx: { fame: 5 }, msg: '자신감 넘치는 한마디가 화제가 됐다.', risk: { p: 0.3, fx: { mental: -5 }, msg: '다음 날 부진하자 "말만 앞선다"는 댓글이 쏟아졌다.' } },
      { label: '"팬분들 응원 덕분이에요!"', fx: { fame: 3, mental: 2 }, msg: '응원석에서 큰 함성이 터졌다.' },
    ],
  },
  {
    id: 'slump_q', pro: true, cond: (S, c) => c.perf < -1.2,
    title: '부진에 대한 질문', text: '경기 후 기자가 묻는다.\n"최근 부진이 길어지는데, 스스로 어떻게 보세요?"',
    opts: [
      { label: '"핑계 대지 않겠습니다. 제가 부족했어요."', fx: { mental: -2, fame: 2, trust: 3 }, msg: '솔직한 태도에 팬들이 응원 메시지를 보내왔다.' },
      { label: '"컨디션 문제일 뿐이에요. 금방 올라옵니다."', fx: { mental: 3, fame: -1 }, msg: '마음은 편해졌지만, 일부 팬들은 아쉬워했다.' },
      { label: '인터뷰를 정중히 사양한다', fx: { mental: 4, fame: -2 }, msg: '조용히 경기장을 빠져나왔다. 생각을 정리할 시간이 필요했다.' },
    ],
  },
  {
    id: 'coach_rest', pro: true, cond: (S) => S.fat > 62,
    title: '감독님 면담', text: '감독님이 조용히 불렀다.\n"요즘 많이 지쳐 보이는데, 이번 주는 좀 쉬어갈래?"',
    opts: [
      { label: '"네, 몸부터 추스르겠습니다."', fx: { fat: -25, mental: 2 }, msg: '푹 쉬고 나니 몸이 한결 가벼워졌다.' },
      { label: '"괜찮습니다. 뛰겠습니다."', fx: { fame: 2, mental: 2, trust: 5 }, msg: '감독님이 고개를 끄덕였다. 투지를 인정받았다.', risk: { p: 0.25, fx: { injury: 2 }, msg: '무리한 탓에 결국 몸에 탈이 났다.' } },
    ],
  },
  {
    id: 'team_dinner', pro: true, cond: () => true,
    title: '선배의 회식 초대', text: '고참 선배가 원정 숙소 근처 고깃집으로 부른다.\n"오늘 다 같이 밥 먹자. 너도 와."',
    opts: [
      { label: '참석한다', fx: { mental: 6, fat: 4, attr: 0.8, trust: 2 }, msg: '선배에게 들은 노하우가 꽤 쓸모 있었다.' },
      { label: '정중히 거절하고 개인 훈련', fx: { attr: 1.3, mental: -2 }, msg: '혼자 남아 스윙을 돌렸다. 조금은 외로웠다.' },
    ],
  },
  {
    id: 'fan_sign', pro: true, cond: (S) => S.fame >= 15,
    title: '식당에서 만난 팬', text: '밥을 먹는데 어린 팬과 아버지가 조심스럽게 다가온다.\n"사인 한 장만 받을 수 있을까요?"',
    opts: [
      { label: '사인에 사진까지 흔쾌히', fx: { fame: 2, mental: 3 }, msg: '아이가 사인을 품에 안고 활짝 웃었다.' },
      { label: '식사 중이라 양해를 구한다', fx: {}, msg: '팬은 아쉬워하며 돌아갔다.', risk: { p: 0.35, fx: { fame: -4 }, msg: 'SNS에 "불친절했다"는 후기가 올라왔다.' } },
    ],
  },
  {
    id: 'youtube', pro: true, cond: (S) => S.fame >= 30,
    title: '유튜브 출연 제안', text: '구독자 200만 스포츠 채널에서 출연 요청이 왔다.',
    opts: [
      { label: '출연한다', fx: { fame: 4, fat: 4, money: 'yt' }, msg: '영상이 인기 급상승에 올랐다. 출연료도 두둑했다.' },
      { label: '시즌 중엔 야구만 하겠다', fx: { mental: 2 }, msg: '거절했다. 지금은 야구에 집중할 때다.' },
    ],
  },
  {
    id: 'agent', pro: true, cond: (S) => !S.flags.agent && !S.flags.agentNo && S.fame >= 10,
    title: '에이전트 계약 제안', text: '대형 에이전시가 연봉 협상과 FA를 맡겠다고 한다.\n수수료는 연봉의 3%.',
    opts: [
      { label: '계약한다', fx: { flag: 'agent' }, msg: '이제 협상 테이블에는 에이전트가 앉는다. 연봉 협상과 FA에서 유리해진다.' },
      { label: '혼자 하겠다', fx: { flag: 'agentNo' }, msg: '수수료를 아끼기로 했다.' },
    ],
  },
  {
    id: 'rookie_help', pro: true, cond: (S) => S.age >= 24,
    title: '후배의 부탁', text: '올해 들어온 신인이 쭈뼛거리며 다가온다.\n"선배님, 훈련 끝나고 조금만 봐주실 수 있을까요?"',
    opts: [
      { label: '시간 내서 같이 훈련한다', fx: { fat: 4, mental: 4, fame: 1 }, msg: '후배의 눈빛이 달라졌다. 가르치면서 나도 배운 게 있었다.' },
      { label: '"다음에 하자."', fx: {}, msg: '후배는 꾸벅 인사하고 돌아갔다.' },
    ],
  },
  {
    id: 'rival', pro: true, cond: (S) => S.fame >= 20,
    title: '상대 선수의 도발', text: '다음 상대 팀 선수가 인터뷰에서 나를 콕 집어 말했다.\n"솔직히 과대평가된 선수죠."',
    opts: [
      { label: '"그라운드에서 보여드리죠."', fx: { fame: 4, mental: 2 }, msg: '맞대결 기사가 쏟아졌다. 다음 경기 예매가 매진됐다.', risk: { p: 0.3, fx: { mental: -5 }, msg: '그 경기에서 침묵하자 조롱이 이어졌다.' } },
      { label: '무시한다', fx: { mental: 2 }, msg: '신경 쓰지 않기로 했다.' },
      { label: 'SNS에 유쾌하게 받아친다', fx: { fame: 3 }, msg: '센스 있는 답글이 화제가 됐다.' },
    ],
  },
  {
    id: 'partner_call', pro: true, cond: (S) => S.partner && !S.spouse,
    title: '연인의 서운함', text: '원정이 길어져 연락이 뜸했더니 메시지가 왔다.\n"요즘 많이 바쁘지? 그냥… 목소리 듣고 싶었어."',
    opts: [
      { label: '피곤해도 바로 영상통화', fx: { aff: 6, fat: 3, mental: 3 }, msg: '화면 너머로 웃는 얼굴을 보니 피로가 풀렸다.' },
      { label: '경기 끝나고 길게 답장', fx: { aff: 2 }, msg: '"고마워, 푹 자."라는 답이 왔다.' },
      { label: '"시즌 중이라 이해해줘."', fx: { aff: -6 }, msg: '"…응, 알겠어." 짧은 답이 왔다.' },
    ],
  },
  {
    id: 'hs_exam', hs: true, cond: () => true,
    title: '시험 기간', text: '중간고사가 코앞이다. 감독님은 훈련도 빠지지 말라고 하신다.',
    opts: [
      { label: '밤새 공부한다', fx: { mental: 6, fat: 8 }, msg: '성적표를 받은 부모님 얼굴이 밝았다.' },
      { label: '야간 훈련을 계속한다', fx: { attr: 1.2, mental: -4 }, msg: '성적은 바닥이었지만 방망이 감은 좋아졌다.' },
      { label: '둘 다 적당히', fx: { attr: 0.5, mental: 2 }, msg: '무난하게 넘겼다.' },
    ],
  },
  {
    id: 'hs_friend', hs: true, cond: () => true,
    title: '친구 생일파티', text: '반 친구가 생일파티에 오라고 한다. 오늘은 개인 훈련하려던 날인데.',
    opts: [
      { label: '간다', fx: { mental: 8 }, msg: '오랜만에 실컷 웃었다.' },
      { label: '훈련하러 간다', fx: { attr: 1 }, msg: '"다음엔 꼭 와라." 친구가 아쉬워했다.' },
    ],
  },
  {
    id: 'hs_coach', hs: true, cond: (S) => S.grade >= 2,
    title: '감독님의 질문', text: '훈련이 끝나고 감독님이 물었다.\n"너, 프로 가고 싶냐?"',
    opts: [
      { label: '"꼭 가겠습니다!"', fx: { mental: 4, scout: 3 }, msg: '감독님이 스카우트들에게 내 얘기를 해주셨다고 한다.' },
      { label: '"아직 잘 모르겠어요."', fx: { mental: 1 }, msg: '"천천히 생각해 봐라." 감독님이 어깨를 두드렸다.' },
    ],
  },
  {
    id: 'hs_pain', hs: true, cond: (S, c) => S.fat > 50 && c.tourn,
    title: '통증을 참고 출전할까?', text: '대회 중인데 어깨가 욱신거린다. 감독님은 아직 모르신다.',
    opts: [
      { label: '참고 뛴다', fx: { scout: 4, fame: 1 }, msg: '이를 악물고 경기를 마쳤다.', risk: { p: 0.35, fx: { injury: 3 }, msg: '결국 통증이 심해져 전력에서 이탈했다.' } },
      { label: '감독님께 솔직히 말씀드린다', fx: { fat: -18 }, msg: '"잘 말했다. 몸이 먼저다." 며칠 쉬기로 했다.' },
    ],
  },
];

// v2.4.0: context-sensitive choices; old IDs retained
CHOICES.push(
  {id:"hs_video",hs:true,pro:true,cond:(S,c)=>(S.phase==='HS' && c.played),title:"경기 영상 복기",text:"코치가 지난 경기 영상을 함께 보자고 한다. 개인 훈련 시간과 겹친다.",opts:[{"label": "영상을 함께 본다", "fx": {"attr": 0.4, "mental": 2.0}, "msg": "놓쳤던 부분을 발견했다."}, {"label": "개인 훈련을 이어간다", "fx": {"attr": 0.6, "fat": 3.0}, "msg": "계획한 훈련을 마쳤다."}]},
  {id:"hs_captain",hs:true,pro:true,cond:(S,c)=>(S.phase==='HS' && S.grade===3),title:"후배들의 훈련 준비",text:"감독님이 후배들의 훈련 준비를 도와줄 수 있는지 묻는다.",opts:[{"label": "도와준다", "fx": {"trust": 3.0, "mental": 2.0, "fat": 3.0}, "msg": "후배들과 가까워졌다."}, {"label": "내 훈련에 집중한다", "fx": {"attr": 0.5}, "msg": "개인 훈련을 마쳤다."}]},
  {id:"hs_tournament",hs:true,pro:true,cond:(S,c)=>(S.phase==='HS' && c.tourn && c.played),title:"대회 중 컨디션 관리",text:"팀 동료가 추가 연습을 제안한다.",opts:[{"label": "일찍 쉬고 컨디션을 조절한다", "fx": {"fat": -8.0, "mental": 2.0}, "msg": "몸을 가볍게 유지했다."}, {"label": "짧게 추가 연습한다", "fx": {"attr": 0.5, "fat": 5.0}, "msg": "감각을 확인했다."}]},
  {id:"hs_scout_talk",hs:true,pro:true,cond:(S,c)=>(S.phase==='HS' && S.grade>=2 && S.hs.scoutK>=25),title:"스카우트와의 대화",text:"감독을 통해 스카우트가 진로와 훈련 계획을 묻는다. 지명 약속은 아니다.",opts:[{"label": "장기 성장 계획을 설명한다", "fx": {"scout": 2.0, "mental": 2.0}, "msg": "훈련 목표를 설명했다."}, {"label": "현재 경기에 집중하겠다고 답한다", "fx": {"mental": 3.0}, "msg": "차분하게 답했다."}]},
  {id:"hs_schoolwork",hs:true,pro:true,cond:(S,c)=>(S.phase==='HS' && S.grade>=2),title:"수업 보충 일정",text:"훈련과 보충 수업 일정이 겹친다.",opts:[{"label": "보충 수업을 우선한다", "fx": {"mental": 3.0, "fat": -2.0}, "msg": "밀린 수업을 따라잡았다."}, {"label": "감독과 일정을 조율한다", "fx": {"trust": 2.0, "fat": 2.0}, "msg": "훈련과 수업을 나눠 진행했다."}]},
  {id:"uni_study",hs:true,pro:true,cond:(S,c)=>(S.phase==='UNI'),title:"전공 과제와 원정",text:"원정 일정 직후 전공 과제 마감이 있다.",opts:[{"label": "미리 과제를 마친다", "fx": {"fat": 4.0, "mental": 4.0}, "msg": "마감 걱정을 덜었다."}, {"label": "팀과 교수에게 일정을 조율한다", "fx": {"mental": 2.0}, "msg": "현실적인 일정을 정했다."}]},
  {id:"uni_scout",hs:true,pro:true,cond:(S,c)=>(S.phase==='UNI' && S.grade>=2 && c.played && c.perf>1),title:"대학 리그의 관심",text:"좋은 경기 뒤 스카우트가 감독에게 최근 훈련 내용을 문의했다.",opts:[{"label": "장점을 더 다듬는다", "fx": {"attr": 0.5, "scout": 2.0}, "msg": "장점 위주로 훈련했다."}, {"label": "약점을 보완한다", "fx": {"attr": 0.5, "mental": 2.0}, "msg": "다음 경기 준비에 집중했다."}]},
  {id:"indy_work",hs:true,pro:true,cond:(S,c)=>(S.phase==='INDY'),title:"생계와 훈련",text:"야구장 밖 일과 개인 훈련 일정을 조정해야 한다.",opts:[{"label": "휴식 시간을 확보한다", "fx": {"fat": -8.0, "mental": 2.0}, "msg": "생활 리듬을 되찾았다."}, {"label": "훈련 시간을 확보한다", "fx": {"attr": 0.5, "fat": 5.0}, "msg": "개인 훈련을 이어갔다."}]},
  {id:"indy_showcase",hs:true,pro:true,cond:(S,c)=>(S.phase==='INDY' && c.played && c.perf>1),title:"독립리그 경기 영상",text:"구단 관계자에게 전달할 경기 영상 정리를 제안받았다. 입단은 보장되지 않는다.",opts:[{"label": "영상 정리에 참여한다", "fx": {"mental": 3.0, "fame": 1.0}, "msg": "최근 경기 자료를 정리했다."}, {"label": "다음 경기 준비에 집중한다", "fx": {"fat": -3.0}, "msg": "경기 준비를 이어갔다."}]},
  {id:"farm_review",hs:true,pro:true,cond:(S,c)=>(S.level==='KBO2' && c.played),title:"퓨처스 코치의 평가",text:"코치가 최근 경기의 개선점을 정리해 주었다. 1군 등록은 아직 결정되지 않았다.",opts:[{"label": "개선점을 훈련에 반영한다", "fx": {"attr": 0.5, "trust": 2.0, "fat": 3.0}, "msg": "훈련 목표가 명확해졌다."}, {"label": "회복부터 챙긴다", "fx": {"fat": -7.0, "mental": 2.0}, "msg": "다음 주를 준비했다."}]},
  {id:"farm_wait",hs:true,pro:true,cond:(S,c)=>(S.level==='KBO2' && S.age>=20 && c.played && c.perf>1.5),title:"콜업을 기다리는 시간",text:"퓨처스에서 좋은 경기를 했지만 1군 등록은 아직 확정되지 않았다.",opts:[{"label": "현재 역할에 집중한다", "fx": {"mental": 4.0, "trust": 2.0}, "msg": "루틴을 지켰다."}, {"label": "코치에게 개선점을 묻는다", "fx": {"attr": 0.5, "fat": 2.0}, "msg": "구체적인 조언을 들었다."}]},
  {id:"kbo_rookie",hs:true,pro:true,cond:(S,c)=>(S.level==='KBO1' && S.age<=24 && c.played),title:"원정 루틴",text:"1군 원정 일정에 적응하는 중이다. 선배가 이동 중 컨디션 관리법을 알려준다.",opts:[{"label": "선배의 루틴을 참고한다", "fx": {"fat": -6.0, "mental": 2.0}, "msg": "이동 중 휴식을 챙겼다."}, {"label": "나만의 루틴을 정리한다", "fx": {"mental": 3.0}, "msg": "내게 맞는 방법을 찾았다."}]},
  {id:"kbo_fans",hs:true,pro:true,cond:(S,c)=>(S.level==='KBO1' && c.played && S.fame>=25),title:"응원석의 기대",text:"구단 홍보팀이 팬들에게 전할 짧은 메시지를 부탁한다.",opts:[{"label": "감사의 메시지를 전한다", "fx": {"fame": 2.0, "mental": 2.0}, "msg": "팬들에게 인사를 전했다."}, {"label": "경기 준비를 우선한다", "fx": {"fat": -3.0}, "msg": "조용히 준비했다."}]},
  {id:"mlb_language",hs:true,pro:true,cond:(S,c)=>(S.phase==='MLB' && S.age<=30),title:"클럽하우스 적응",text:"영어로 진행되는 미팅에서 놓친 부분이 있다.",opts:[{"label": "동료에게 다시 확인한다", "fx": {"trust": 3.0, "mental": 2.0}, "msg": "작전 이해가 명확해졌다."}, {"label": "통역과 자료를 복습한다", "fx": {"attr": 0.4, "fat": 2.0}, "msg": "용어를 정리했다."}]},
  {id:"milb_travel",hs:true,pro:true,cond:(S,c)=>(S.phase==='MLB' && S.level!=='MLB' && c.played),title:"마이너리그 이동 피로",text:"원정 이동 후 추가 훈련과 휴식 중 선택해야 한다.",opts:[{"label": "수면과 회복을 우선한다", "fx": {"fat": -9.0, "mental": 2.0}, "msg": "이동 피로를 줄였다."}, {"label": "가벼운 개인 훈련을 한다", "fx": {"attr": 0.4, "fat": 4.0}, "msg": "경기 감각을 유지했다."}]},
  {id:"mlb_video",hs:true,pro:true,cond:(S,c)=>(S.level==='MLB' && c.played),title:"상대 전력 분석",text:"분석팀이 다음 시리즈 상대에 대한 자료를 전달했다.",opts:[{"label": "분석팀과 함께 복기한다", "fx": {"attr": 0.5, "mental": 2.0}, "msg": "상대의 패턴을 정리했다."}, {"label": "평소 루틴을 유지한다", "fx": {"fat": -3.0}, "msg": "컨디션을 우선했다."}]},
  {id:"mlb_media",hs:true,pro:true,cond:(S,c)=>(S.level==='MLB' && S.fame>=45 && c.played && c.perf>2),title:"현지 매체 인터뷰",text:"현지 스포츠 매체에서 최근 활약에 대해 질문한다.",opts:[{"label": "팀의 도움을 강조한다", "fx": {"fame": 2.0, "trust": 2.0}, "msg": "동료들과 공을 나눴다."}, {"label": "개인 목표를 짧게 답한다", "fx": {"mental": 3.0, "fame": 1.0}, "msg": "차분하게 인터뷰를 끝냈다."}]},
  {id:"good_routine",hs:true,pro:true,cond:(S,c)=>(['KBO1','MLB'].includes(S.level) && c.played && c.perf>2.2),title:"좋은 흐름을 이어가는 법",text:"이번 주 경기에서 활약했다. 코치가 현재 루틴을 점검하자고 한다.",opts:[{"label": "현재 루틴을 유지한다", "fx": {"mental": 3.0, "trust": 1.0}, "msg": "하던 대로 준비했다."}, {"label": "영상으로 장점을 확인한다", "fx": {"attr": 0.4, "fat": 2.0}, "msg": "좋았던 동작을 정리했다."}]},
  {id:"bad_review",hs:true,pro:true,cond:(S,c)=>(['KBO','MLB'].includes(S.phase) && c.played && c.perf<-1.2),title:"경기 뒤 복기",text:"부진했던 경기 이후 코치가 함께 영상을 보자고 한다.",opts:[{"label": "원인을 차분히 분석한다", "fx": {"attr": 0.4, "mental": 3.0, "fat": 2.0}, "msg": "수정할 부분을 찾았다."}, {"label": "오늘은 회복에 집중한다", "fx": {"fat": -6.0, "mental": 2.0}, "msg": "감정을 정리했다."}]},
  {id:"pitch_plan",hs:true,pro:true,cond:(S,c)=>(['KBO','MLB'].includes(S.phase) && S.pos!=='B' && c.pitched),title:"포수와의 배터리 미팅",text:"포수가 다음 상대 타자에 대한 의견을 묻는다.",opts:[{"label": "포수와 승부 계획을 정리한다", "fx": {"trust": 2.0, "mental": 2.0}, "msg": "서로의 생각을 확인했다."}, {"label": "내 투구 영상을 복기한다", "fx": {"attr": 0.5, "fat": 2.0}, "msg": "투구 동작을 점검했다."}]},
  {id:"bat_plan",hs:true,pro:true,cond:(S,c)=>(['KBO','MLB'].includes(S.phase) && S.pos!=='P' && c.batted),title:"타석 접근법 점검",text:"타격 코치가 최근 타석의 공 선택을 함께 살펴보자고 한다.",opts:[{"label": "타석 영상을 점검한다", "fx": {"attr": 0.5, "fat": 2.0}, "msg": "타석에서의 판단을 복기했다."}, {"label": "기존 루틴을 유지한다", "fx": {"mental": 2.0}, "msg": "과도한 변화를 피했다."}]},
  {id:"prime_leader",hs:true,pro:true,cond:(S,c)=>(['KBO1','MLB'].includes(S.level) && S.age>=26 && S.age<=34 && S.trust>=60),title:"덕아웃의 중심",text:"코치가 후배들과 경기 준비 경험을 공유해 달라고 부탁한다.",opts:[{"label": "경험을 공유한다", "fx": {"trust": 3.0, "mental": 2.0, "fat": 2.0}, "msg": "팀원과 노하우를 나눴다."}, {"label": "개인 준비를 우선한다", "fx": {"fat": -3.0}, "msg": "컨디션을 관리했다."}]},
  {id:"star_charity",hs:true,pro:true,cond:(S,c)=>(['KBO1','MLB'].includes(S.level) && S.fame>=65 && c.off),title:"비시즌 야구 교실",text:"지역 유소년 야구 교실에서 재능 기부를 요청한다.",opts:[{"label": "참여한다", "fx": {"fame": 3.0, "mental": 4.0, "fat": 3.0}, "msg": "아이들과 야구를 즐겼다."}, {"label": "일정상 정중히 거절한다", "fx": {"fat": -3.0}, "msg": "휴식 계획을 지켰다."}]},
  {id:"off_review",hs:true,pro:true,cond:(S,c)=>(['KBO','MLB'].includes(S.phase) && c.off),title:"비시즌 훈련 점검",text:"시즌을 마친 뒤 개인 훈련 계획을 점검할 시간이다.",opts:[{"label": "영상과 기록을 정리한다", "fx": {"attr": 0.5, "mental": 2.0}, "msg": "다음 시즌 목표를 정했다."}, {"label": "회복 기간을 확보한다", "fx": {"fat": -8.0, "mental": 2.0}, "msg": "휴식을 충분히 취했다."}]},
  {id:"vet_recovery",hs:true,pro:true,cond:(S,c)=>(['KBO','MLB'].includes(S.phase) && S.age>=33 && S.fat>=35),title:"베테랑의 회복 관리",text:"예전보다 회복에 시간이 걸린다. 트레이너가 훈련량 조절을 권한다.",opts:[{"label": "회복 일정을 확보한다", "fx": {"fat": -12.0, "mental": 2.0}, "msg": "몸 상태를 살폈다."}, {"label": "훈련 강도를 조금만 낮춘다", "fx": {"fat": -5.0, "trust": 1.0}, "msg": "기존 일정에 변화를 줬다."}]},
  {id:"vet_mentor",hs:true,pro:true,cond:(S,c)=>(['KBO','MLB'].includes(S.phase) && S.age>=34),title:"후배에게 전하는 경험",text:"젊은 선수가 긴 시즌을 버티는 법을 물어본다.",opts:[{"label": "경험을 들려준다", "fx": {"mental": 4.0, "trust": 2.0}, "msg": "후배와 이야기를 나눴다."}, {"label": "훈련 후 짧게 조언한다", "fx": {"mental": 2.0, "fat": -2.0}, "msg": "핵심만 전했다."}]},
  {id:"late_future",hs:true,pro:true,cond:(S,c)=>(['KBO','MLB'].includes(S.phase) && S.age>=36 && c.off),title:"야구 이후의 삶",text:"비시즌에 지인이 은퇴 이후 계획을 묻는다. 아직 은퇴를 결정할 필요는 없다.",opts:[{"label": "미래를 천천히 생각한다", "fx": {"mental": 4.0}, "msg": "현역 생활과 미래를 함께 생각했다."}, {"label": "지금 시즌 준비에 집중한다", "fx": {"mental": 2.0, "fat": -2.0}, "msg": "당장의 목표를 정했다."}]},
  {id:"rehab_check",hs:true,pro:true,cond:(S,c)=>(S.injury>0 && ['KBO','MLB','INDY'].includes(S.phase)),title:"재활 중간 점검",text:"트레이너와 재활 경과를 확인한다. 복귀 시기는 의료진 판단을 따른다.",opts:[{"label": "회복 계획을 지킨다", "fx": {"mental": 3.0, "fat": -6.0}, "msg": "재활 일정을 유지했다."}, {"label": "가능한 범위의 영상 공부를 한다", "fx": {"attr": 0.3, "mental": 2.0}, "msg": "몸에 부담 없이 준비했다."}]},
  {id:"family_schedule",hs:true,pro:true,cond:(S,c)=>(S.spouse && ['KBO','MLB'].includes(S.phase) && c.off),title:"가족과 비시즌 계획",text:"배우자와 비시즌 일정에 대해 상의한다.",opts:[{"label": "가족과 시간을 확보한다", "fx": {"mental": 5.0, "aff": 3.0}, "msg": "함께 보낼 일정을 정했다."}, {"label": "훈련 일정부터 공유한다", "fx": {"mental": 2.0, "aff": 1.0}, "msg": "서로의 계획을 조율했다."}]},
  {id:"partner_road",hs:true,pro:true,cond:(S,c)=>(S.partner && !S.spouse && ['KBO','MLB'].includes(S.phase) && c.played),title:"연인과 연락 시간 조율",text:"서로의 일정이 맞지 않는다. 짧은 통화 시간을 정할 수 있다.",opts:[{"label": "통화 시간을 함께 정한다", "fx": {"aff": 3.0, "mental": 2.0}, "msg": "서로의 일정을 이해했다."}, {"label": "메시지로 안부를 전한다", "fx": {"aff": 1.0}, "msg": "짧게 안부를 나눴다."}]}
);

// 연락하기 답장 톤 (사람마다 좋아하는 톤이 다름)
const REPLY_TONES = [
  { id: 'warm', label: '다정하게 받아준다' },
  { id: 'fun', label: '장난스럽게 대답한다' },
  { id: 'base', label: '오늘 경기 이야기를 꺼낸다' },
];
const HERO_TONE = { minji: 'warm', chaerin: 'fun', jisu: 'base', seoyun: 'warm', ella: 'fun' };

// ===== 대학 / 독립리그 =====
const UNIVS = [
  { name: '가상 대학 01', region: '서울', str: 74, c1: '#003876', c2: '#ffffff' },
  { name: '가상 대학 02', region: '서울', str: 74, c1: '#8b0029', c2: '#ffffff' },
  { name: '가상 대학 03', region: '서울', str: 72, c1: '#1d7a3a', c2: '#f2c230' },
  { name: '가상 대학 04', region: '서울', str: 71, c1: '#0e4a84', c2: '#ffffff' },
  { name: '가상 대학 05', region: '서울', str: 70, c1: '#e8761c', c2: '#ffffff' },
  { name: '가상 대학 06', region: '서울', str: 68, c1: '#1b5fae', c2: '#e8463c' },
  { name: '가상 대학 07', region: '경기', str: 69, c1: '#003f8a', c2: '#ffffff' },
  { name: '가상 대학 08', region: '서울', str: 67, c1: '#036b3f', c2: '#ffffff' },
  { name: '가상 대학 09', region: '서울', str: 66, c1: '#8b1a2a', c2: '#ffffff' },
  { name: '가상 대학 10', region: '서울', str: 66, c1: '#1f2a6b', c2: '#ffffff' },
  { name: '가상 대학 11', region: '부산', str: 66, c1: '#1e3c72', c2: '#ffffff' },
  { name: '가상 대학 12', region: '인천', str: 65, c1: '#00427a', c2: '#7fd1ff' },
  { name: '가상 대학 13', region: '전북', str: 64, c1: '#2d5aa0', c2: '#ffffff' },
];
const INDY_TEAMS = [
  { id: 'I_YC', name: '연천 리버스', short: '리버스', c1: '#274b67', c2: '#e5d8bd', park: '연천 야구장' },
  { id: 'I_PJ', name: '파주 브릿지스', short: '브릿지스', c1: '#744350', c2: '#e5d8bd', park: '파주 야구장' },
  { id: 'I_SN', name: '성남 스파크스', short: '스파크스', c1: '#37645d', c2: '#e5d8bd', park: '성남 야구장' },
  { id: 'I_SW', name: '수원 그린즈', short: '그린즈', c1: '#66537e', c2: '#e5d8bd', park: '수원 야구장' },
  { id: 'I_GP', name: '가평 마운틴스', short: '마운틴스', c1: '#a05c35', c2: '#e5d8bd', park: '가평 야구장' },
];

// 특급 데이트가 끝난 뒤 나오는 문구
const NIGHT_LINES = [
  '그날 밤, 둘 사이에 더 이상 말은 필요 없었다.',
  '다음 날 아침, 커튼 사이로 들어온 햇살이 유난히 눈부셨다.',
  '"오늘은… 집에 안 가도 돼." 그녀가 귓가에 작게 속삭였다.',
  '창밖 도시의 불빛이 하나둘 꺼져 갔다. 우리 방 불은 조금 더 오래 켜져 있었다.',
  '다음 날 훈련장에서 동료가 물었다. "너 오늘 왜 이렇게 실실 웃냐?"',
  '셔츠 깃에 남은 립스틱 자국. 세탁은… 내일 하자.',
  '"벌써 아침이야?" 둘 다 알람 소리를 못 들은 척했다.',
  '그날 밤 일은 둘만의 비밀로 하기로 했다. 그녀의 얼굴이 빨개졌다.',
];

// ===== 연애 확장: 첫 키스, 그녀별 특급 데이트, 연애 이벤트 =====
const FIRST_KISS = {
  minji: '마감한 가게 앞, 그녀가 앞치마를 벗다 말고 까치발을 들었다. 커피 향이 나는 입맞춤이었다.',
  chaerin: '"홈런 치면 해준다던 특별 응원, 이거야." 주차장 기둥 뒤에서 그녀가 먼저 입을 맞췄다.',
  jisu: '"이건 오프 더 레코드예요." 택시 문이 닫히기 직전, 그녀가 넥타이를 잡아당겼다.',
  seoyun: '재활실 불이 꺼진 뒤였다. "오늘 치료는 여기까지." 그녀의 입술이 생각보다 뜨거웠다.',
  ella: '"In America, this is how we say good night." 그녀가 웃으며 내 볼이 아니라 입술에 키스했다.',
};
const HERO_NIGHT = {
  minji: [
    '가게 셔터가 내려가는 소리. "오늘 마감은 둘이서 하자." 그녀가 앞치마 끈을 천천히 풀었다.',
    '"커피 말고 다른 거 마시고 싶은데." 그녀가 와인을 따랐다. 그 뒤로 기억나는 건 그녀의 샴푸 향뿐이다.',
    '새벽 다섯 시, 그녀가 내 셔츠 하나만 걸치고 원두를 갈고 있었다. "어제 일은 손님들한테 비밀이야."',
  ],
  chaerin: [
    '"새로 만든 응원 동작, 너한테만 보여줄게." 문 잠기는 소리가 났고, 응원은 생각보다 길어졌다.',
    '그녀가 고른 잠옷은 내 원정 유니폼이었다. 사이즈가 커서 어깨가 자꾸 흘러내렸다.',
    '다음 날 그녀의 응원 목소리가 살짝 쉬어 있었다. 응원단장은 감기냐고 물었다.',
  ],
  jisu: [
    '"오늘은 질문 안 할게요. 대답만 해줘요." 그녀가 귀걸이를 빼서 협탁 위에 내려놓았다.',
    '방송용 미소가 아닌 표정을 처음 봤다. 생방송이었다면 바로 방송 사고였을 거다.',
    '아침 뉴스에 그녀는 스카프를 평소보다 단단히 매고 나왔다. 이유는 나만 알았다.',
  ],
  seoyun: [
    '"근육 많이 뭉쳤네요. 오늘은 특별 관리 들어갈게요." 마사지 오일 뚜껑이 열리고, 조명이 꺼졌다.',
    '"트레이너로서 말하는데, 이건 유산소 운동이야." 그녀가 머리끈을 풀며 웃었다.',
    '다음 날 그녀가 내 컨디션 체크 시트에 적었다. 피로도 높음, 사유: 본인이 제일 잘 앎.',
  ],
  ella: [
    '"통역 필요 없는 대화 하자." 그녀가 호텔 방 카드키를 내 손에 쥐여 주었다.',
    '그녀는 영어로 뭐라고 속삭였다. 무슨 뜻인지 몰랐지만 따로 통역은 필요 없었다.',
    '원정 숙소 복도, 새벽 두 시. 그녀가 슬리퍼를 손에 들고 조용히 자기 방으로 돌아갔다.',
  ],
};
// who: main(연인/배우자) · spouse · secret(비밀 연인) · any
// fx: aff(그녀), sus(의심도), mental, fat, fame, money, trust, narr(밤 문구)
const LOVE_EVENTS = [
  {
    id: 'visit', who: 'main', title: '깜짝 방문',
    lines: ['경기 끝났지? 나 지금 주차장이야.', '오늘은 내가 운전할게. 어디로 갈지는… 가면서 정하자.'],
    opts: [
      { label: '숙소 말고 너희 집으로 가자', fx: { aff: 7, fat: 12, mental: 10, narr: 1 }, msg: '그날 밤 숙소 통금은 지키지 못했다.' },
      { label: '한강 드라이브만 하고 오자', fx: { aff: 4, mental: 5 }, msg: '창문을 내리고 한참을 달렸다. 손은 기어 대신 그녀 손 위에 있었다.' },
    ],
  },
  {
    id: 'jealous_fan', who: 'main', title: '질투',
    lines: ['오늘 경기장에서 너한테 손 흔들던 여자 누구야?', '사인도 해주더라? 웃으면서.'],
    opts: [
      { label: '질투하는 거야? 귀엽네', fx: { aff: 4, mental: 3 }, msg: '"아니거든!" 하면서도 그녀는 팔짱을 풀지 않았다.' },
      { label: '내 눈엔 너밖에 안 보여', fx: { aff: 6 }, msg: '그녀가 볼을 붉히며 내 어깨를 툭 쳤다.' },
      { label: '그냥 팬인데 왜 그래', fx: { aff: -6, mental: -3 }, msg: '그날 밤 답장은 "응." 한 글자였다.' },
    ],
  },
  {
    id: 'anniv', who: 'main', title: '기념일',
    lines: ['오늘 무슨 날인지 알아?', '모른다고 하면… 알지?'],
    opts: [
      { label: '당연하지. 선물 준비했어', fx: { aff: 9, money: -1500000, mental: 4 }, msg: '목걸이를 걸어주자 그녀가 한참 동안 거울을 봤다.' },
      { label: '…경기 있는 날?', fx: { aff: -9, mental: -5 }, msg: '그녀는 아무 말 없이 휴대폰 배경화면을 바꿨다.' },
    ],
  },
  {
    id: 'late_call', who: 'any', title: '새벽 전화',
    lines: ['자? 자기 전에 목소리 듣고 싶어서.', '…지금 뭐 입고 있어?'],
    opts: [
      { label: '네가 맞혀 봐', fx: { aff: 6, mental: 5, fat: 4 }, msg: '통화는 새벽 세 시가 넘어서야 끝났다.' },
      { label: '내일 경기라 일찍 잘게', fx: { aff: -2, fat: -5 }, msg: '"알았어, 잘 자." 조금 서운한 목소리였다.' },
    ],
  },
  {
    id: 'sleepover', who: 'main', title: '자고 가도 돼?',
    lines: ['오늘 너희 집에서 자고 가도 돼?', '칫솔은 챙겨왔어. 다른 것도 좀.'],
    opts: [
      { label: '문 열어둘게', fx: { aff: 8, fat: 15, mental: 12, narr: 1 }, msg: '다음 날 욕실 선반에 칫솔이 두 개가 됐다.' },
      { label: '내일 원정이라 다음에…', fx: { aff: -4 }, msg: '"그래, 다음에." 그녀가 가방을 다시 멨다.' },
    ],
  },
  {
    id: 'spouse_home', who: 'spouse', title: '오늘은 일찍 와',
    lines: ['여보, 오늘은 일찍 들어와.', '할 얘기가… 아니, 할 거 있어.'],
    opts: [
      { label: '경기 끝나자마자 간다', fx: { aff: 6, fat: 10, mental: 12, narr: 1 }, msg: '현관문을 열자 촛불이 켜져 있었다.' },
      { label: '오늘 회식이 있는데…', fx: { aff: -6, trust: 3 }, msg: '집에 들어가니 불이 꺼져 있었다. 소파에 이불이 놓여 있었다.' },
    ],
  },
  {
    id: 'public', who: 'main', title: '공개 연애?', fame: 30,
    lines: ['우리 사진 찍혀서 커뮤니티에 돌아다니더라.', '이참에 공개할까? 나는 괜찮은데.'],
    opts: [
      { label: '공개하자. 숨길 거 없잖아', fx: { aff: 9, fame: 4, mental: 5 }, msg: '다음 날 기사가 났다. 댓글창은 축하 반, 질투 반이었다.' },
      { label: '아직은 조용히 만나자', fx: { aff: -4 }, msg: '"그래, 네 커리어가 먼저지." 그녀가 웃었지만 눈은 웃지 않았다.' },
    ],
  },
  {
    id: 'secret_night', who: 'secret', title: '오늘만은',
    lines: ['너 여자친구 있는 거 알아.', '그래도 오늘은 나랑 있어 줘. 아무도 모르게.'],
    opts: [
      { label: '오늘은 너랑 있을게', fx: { aff: 8, sus: 14, mental: 6, fat: 10, narr: 1 }, msg: '휴대폰은 무음으로 해뒀다. 부재중 전화가 두 통 와 있었다.' },
      { label: '이러면 안 되는 거 알잖아', fx: { aff: -6 }, msg: '"알아. 그래서 더 그래." 그녀가 먼저 등을 돌렸다.' },
    ],
  },
  {
    id: 'secret_text', who: 'secret', title: '위험한 문자',
    lines: ['[메시지] 어제 두고 간 시계, 내가 갖고 있어.', '[메시지] 찾으러 올래? 아니면 내가 갖다줄까. 너희 집으로.'],
    opts: [
      { label: '내가 갈게. 절대 오지 마', fx: { aff: 3, sus: 6 }, msg: '시계를 찾으러 갔다가 결국 아침에 돌아왔다.' },
      { label: '문자 바로 지운다', fx: { aff: -3, sus: -4 }, msg: '삭제 버튼을 누르는 손이 살짝 떨렸다.' },
    ],
  },
];

// ===== 대화 티키타카 =====
// st: 1 누구나, 3 썸 이상, 4 연인 이상 / a: [내 대답, 그녀 반응, 호감]
const TALKS = {
  minji: [
    { st: 4, q: '오늘 손님이 나한테 번호 물어봤다? 남자친구 있다고 했어. 잘했지?', a: [
      ['잘했어. 다음엔 내 사진도 보여줘', '그럼 가게에 당신 사인 유니폼 걸어둘까? 확실하게.', 3],
      ['누군데? 나 지금 갈까', '질투하는 거 귀엽다. 오지 마, 이미 갔어.', 3],
      ['번호 줄 수도 있었잖아', '…진심이야? 오늘 커피 없어.', -1]] },
    { st: 1, q: '오늘 신메뉴 만들었는데요, 흑임자 라떼. 솔직히 어때 보여요?', a: [
      ['사장님이 만든 거면 일단 맛있죠', '아 뭐야, 그런 말은 마시고 나서 해요. …근데 기분은 좋네요.', 3],
      ['이름만 들으면 할머니 댁 냄새가 나는데요', '야! 그게 요즘 제일 핫한 거거든요? 마셔보고 다시 말해요.', 1],
      ['당 떨어지는데 샷 추가 되나요?', '훈련 끝나고 카페인 들이붓는 거 몸에 안 좋아요. 디카페인으로 해줄게요.', 1]] },
    { st: 1, q: '어제 9회에 삼진 당하고 들어갈 때 표정, 손님들이 다 봤어요.', a: [
      ['많이 티 났어요? 걱정 끼쳐서 미안해요', '아니, 그냥… 그런 날도 있는 거죠. 오늘 마카롱 하나 몰래 넣어둘게요.', 3],
      ['그 표정도 잘생겼다고 하지 않던가요', '…누가 그래요? 저는 그런 말 한 적 없어요. 절대.', 2],
      ['그 공은 존에서 공 반 개 빠졌어요', '아, 네네. 분석은 경기장에서 하시고요.', 0]] },
    { st: 1, q: '가게 마감하면 열한 시예요. 이 시간에 뭐 하는지 궁금하죠?', a: [
      ['혼자 정리하면 힘들 텐데, 다음엔 도와줄까요?', '진짜요? 의자 올리는 거 은근 힘들거든요. 말 나온 김에 약속해요.', 3],
      ['남은 케이크 혼자 다 먹는 거 아니에요?', '어떻게 알았어요? 비밀로 해줘요. 사장 체면이 있지.', 2],
      ['저는 그 시간에 스윙 영상 봐요', '역시 야구밖에 모르는구나. 그래서 좋아하는 거지만.', 1]] },
    { st: 3, q: '요즘 당신 오는 시간 되면 자꾸 문 쪽을 보게 돼요. 이거 직업병일까요?', a: [
      ['직업병이면 저도 걸린 것 같은데요', '…그런 말을 그렇게 아무렇지 않게 하면 반칙이에요.', 3],
      ['단골 관리 차원 아니에요?', '그런 걸로 해둘게요. 지금은요.', 1],
      ['내일은 일부러 늦게 와볼까요', '오기만 해 봐요. 커피에 소금 넣을 거야.', 2]] },
    { st: 3, q: '오늘 앞치마 새로 샀는데, 손님들이 잘 어울린대요. 당신 생각은?', a: [
      ['앞치마보다 사람이 예뻐서 그런 거죠', '아… 진짜. 얼굴 빨개진 거 보지 마요.', 3],
      ['사진 한 장 찍어서 보내줘요', '지금 그거 꼬시는 거죠? …보내줄게요. 딱 한 장.', 2],
      ['색깔이 커피 원두랑 똑같네요', '그게 칭찬이에요? 칭찬으로 들을게요.', 0]] },
    { st: 4, q: '오늘 마감 끝나고 가게 불 다 꺼도, 나 바로 안 가도 돼?', a: [
      ['나도 그 말 기다리고 있었어', '그럼 문 잠글게. 오늘 마감은… 좀 오래 걸릴지도.', 3],
      ['소파 자리 하나 비워둘게', '소파 말고. 알면서.', 3],
      ['내일 낮 경기라 일찍 자야 하는데', '아 그래… 그럼 딱 한 시간만. 딱 한 시간.', 1]] },
    { st: 4, q: '가끔 상상해. 은퇴하면 우리 둘이 바닷가에서 카페 하는 거.', a: [
      ['메뉴판 맨 위에 네 이름 넣자', '그럼 시그니처는 민지 라떼? 오글거려. 근데 좋다.', 3],
      ['나는 서빙하고 손님들이랑 사진 찍어줄게', '그러다 손님들이 당신 보러 오면 나 질투한다?', 2],
      ['은퇴는 아직 십 년 남았어', '알아. 그래서 상상만 하는 거잖아. 분위기 깨지 마.', 0]] },
  ],
  chaerin: [
    { st: 4, q: '오늘 원정 응원 따라가는데, 숙소가 너네 팀이랑 같은 호텔이래!', a: [
      ['몇 호실인지 문자로 보내', '보내면 진짜 올 거야? 몰래? 완전 영화 같다.', 3],
      ['그럼 아침 조식 같이 먹자', '조식만? 흥, 그래 일단 조식부터.', 2],
      ['감독님 눈치 보여서 안 돼', '쳇. 그럼 복도에서 눈빛만 교환해.', 1]] },
    { st: 1, q: '오늘 응원가 안무 바꿨는데, 혹시 봤어요? 3회 때!', a: [
      ['타석에서 보느라 공을 놓칠 뻔했어요', 'ㅋㅋㅋ 그럼 삼진 하나는 제 책임이네요? 책임질게요!', 3],
      ['3회요? 그때 저 화장실 갔는데', '와 진짜 서운하다. 다음 주엔 맨 앞에서 보게 할 거예요.', 1],
      ['팔 동작이 반 박자 빠르던데요', '헐, 그걸 봤어요? 무섭다. 근데 맞아요, 그거 제가 틀렸어요.', 2]] },
    { st: 1, q: '선수들 사이에서 저 무슨 별명으로 불려요? 솔직하게!', a: [
      ['그건 영업 비밀이에요', '아 뭔데요! 궁금해서 오늘 잠 못 자면 책임져요.', 2],
      ['비타민이요. 보면 힘 난다고', '…진짜요? 지어낸 거 아니죠? 녹음해 둘걸.', 3],
      ['목소리 큰 애', '야! 그게 응원단 칭찬이거든요?', 1]] },
    { st: 1, q: '오늘 비 와서 경기 취소됐잖아요. 뭐 할 거예요?', a: [
      ['방에서 영화 보려고요. 같이 볼래요?', '오, 그런 건 두 번 물어보면 안 돼요. 바로 간다고 할 거니까.', 3],
      ['실내 훈련장 가서 배팅이요', '비 오는 날까지? 그 성실함 반만 저 줘요.', 1],
      ['맛집 탐방이요. 추천 좀 해줘요', '떡볶이요! 제가 아는 데 진짜 맛있는데, 데려가 줄까요?', 2]] },
    { st: 3, q: '응원석에서 당신만 보는 거, 팀장님한테 들킬 뻔했어요.', a: [
      ['그럼 나도 홈런 치고 응원석만 볼게요', '그러다 진짜 들켜요! …근데 해 줘요, 한 번만.', 3],
      ['잘리면 내가 책임질게요', '책임을 어떻게 지는데요? 구체적으로 말해 봐요.', 2],
      ['일은 열심히 해야죠', '와, 지금 선 긋는 거예요? 서운해서 응원 안 할 거야.', 0]] },
    { st: 3, q: '오늘 유니폼 상의 좀 짧게 줄였는데 티 나요?', a: [
      ['티 나요. 나 집중 못 했어요', '헤헤. 그럼 성공이네? 다음 경기 때도 이렇게 입을게요.', 3],
      ['다른 선수들도 봤을 텐데', '어머, 질투해요? 귀여워.', 2],
      ['감기 걸려요', '할아버지예요? 땀나서 줄인 거거든요.', 0]] },
    { st: 4, q: '오늘 응원 끝나고 땀범벅인데, 너희 집 샤워실 빌려도 돼?', a: [
      ['수건 제일 좋은 걸로 꺼내 둘게', '좋은 수건 말고, 다른 것도 준비해 둬. 알지?', 3],
      ['샤워실만 빌려주는 거다?', '응응, 샤워실만. …아마도?', 3],
      ['너희 집이 더 가깝지 않아?', '아 진짜 눈치 없다. 됐어, 우리 집으로 와.', 1]] },
    { st: 4, q: '나 응원단 그만두면 어떡할 거야? 매일 경기장에서 못 보잖아.', a: [
      ['그럼 내가 매일 너 보러 퇴근할게', '…그 말 반칙이야. 진짜로 그만두고 싶어지잖아.', 3],
      ['개인 응원단장으로 채용할게', '연봉은 얼마 줄 건데? 스킨십으로 받아도 돼.', 3],
      ['아직 그만둘 때 아니잖아', '알아, 그냥 해본 말이야. 진지하게 받지 마.', 1]] },
  ],
  jisu: [
    { st: 4, q: '방송국 사람들이 요즘 나 얼굴 좋아졌대. 누구 때문인지 말해도 돼?', a: [
      ['말해. 나도 자랑하고 싶어', '그럼 다음 인터뷰 때 카메라 앞에서 윙크할게. 알아들어.', 3],
      ['아직은 우리만 알자', '응, 그게 더 설레긴 해. 비밀 연애.', 2],
      ['화장품 바꿨다고 해', '…그런 거짓말은 방송 사고보다 싫어.', 0]] },
    { st: 1, q: '오늘 인터뷰 질문 미리 하나만 알려드릴까요? 대신 답변 솔직하게 해줘요.', a: [
      ['기자님 질문이면 뭐든 솔직하게요', '그 말 녹음해 둘게요. 나중에 딴말하면 안 돼요.', 2],
      ['좋아하는 타입 같은 거면 곤란한데요', '그건 제 질문지에 없는데… 개인적으로 궁금하긴 하네요.', 2],
      ['요즘 하이 패스트볼 대처법 얘기할까요?', '오, 그거 진짜 좋은 소재예요. 방송 끝나고 더 얘기해요.', 3]] },
    { st: 1, q: '요즘 당신 타구 속도 그래프 봤어요. 6월부터 확 올랐더라고요.', a: [
      ['그걸 직접 찾아봤어요? 감동인데요', '일이에요, 일. …반은요.', 2],
      ['레그킥 높이를 바꿨거든요', '역시. 방송에서 써도 돼요? 제 단독으로.', 3],
      ['그래프보다 실물이 낫죠?', '그건 방송에서 할 수 없는 대답이네요.', 1]] },
    { st: 1, q: '방송 끝나고 혼자 늦은 저녁 먹는 거, 이제 좀 질려요.', a: [
      ['다음엔 제가 같이 먹어 줄게요', '그거 오프 더 레코드 약속이죠? 저 진짜 연락해요.', 3],
      ['저도 원정 가면 매일 혼밥이에요', '우리 둘 다 불쌍하네요. 혼밥 클럽 만들까요?', 2],
      ['편의점 도시락 추천해 드릴까요', '…그 정도로 불쌍해 보였어요?', 0]] },
    { st: 3, q: '카메라 꺼지면 제가 어떤 사람인지 궁금하지 않아요?', a: [
      ['많이요. 오늘 알려줄래요?', '오늘은 예고편만. 본편은 다음에요.', 3],
      ['방송이랑 똑같을 것 같은데요', '틀렸어요. 훨씬 덜 착해요.', 2],
      ['기사로 써도 되는 거예요?', '아니요. 그건 당신만 아는 거예요.', 2]] },
    { st: 3, q: '오늘 스튜디오에서 당신 하이라이트 틀 때, 제 목소리 떨린 거 눈치챘어요?', a: [
      ['떨렸어요? 그럼 나 때문이라고 믿을게요', '믿든 말든 자유인데… 맞아요.', 3],
      ['감기 기운 있는 줄 알았어요', '그렇게 둔하면 연애 못 해요.', 1],
      ['다시보기로 열 번 돌려볼게요', '하지 마요! 진짜 창피하단 말이에요.', 2]] },
    { st: 4, q: '내일 아침 뉴스라 새벽 다섯 시에 나가야 해. 그래도 오늘 와줄래?', a: [
      ['알람은 내가 맞춰 둘게', '알람 맞춰도 둘 다 못 들을 거 알잖아.', 3],
      ['네 잠옷 뭐 입었는지 보러 갈게', '그건 직접 와서 확인해. 생방송은 아니니까.', 3],
      ['푹 자야지, 다음에 갈게', '…응. 배려해줘서 고마워. 조금 아쉽지만.', 1]] },
    { st: 4, q: '나 언젠가 메인 앵커 되면, 첫 방송 끝나고 제일 먼저 누구한테 전화할 것 같아?', a: [
      ['당연히 나지', '정답. 근데 너무 확신하니까 얄밉다.', 3],
      ['부모님?', '그 다음. 너 먼저야.', 2],
      ['방송국 국장님?', '그건 일이고. 바보.', 1]] },
  ],
  seoyun: [
    { st: 4, q: '나 오늘 퇴근하고 바로 갈게. 저녁은 내가 할게, 단백질 듬뿍.', a: [
      ['디저트는 내가 준비할게', '디저트는… 네가 디저트 해. 농담 아니야.', 3],
      ['닭가슴살만 아니면 다 좋아', '아쉽게도 닭가슴살 스테이크야. 맛있게 해줄게.', 2],
      ['오늘은 그냥 시켜 먹자', '그럼 요리할 시간에 다른 거 하면 되겠다.', 2]] },
    { st: 1, q: '어깨 어때요? 어제 마사지 받고 나서 좀 풀렸어요?', a: [
      ['선생님 손이 약손이에요', '약손 아니고 기술이에요. 그래도 칭찬은 받을게요.', 3],
      ['아직 좀 뭉친 것 같은데요', '그럼 오늘 한 번 더 봐야겠네요. 일부러 그러는 거 아니죠?', 2],
      ['괜찮아요, 그냥 던지면 풀려요', '그런 말 하다 수술대 올라가요. 제 말 들어요.', 0]] },
    { st: 1, q: '선수들 다 퇴근했는데 혼자 남아서 뭐 해요?', a: [
      ['선생님 퇴근 기다렸죠', '…그런 말 하면 제가 퇴근을 못 하잖아요.', 3],
      ['보강 운동 하나만 더 하고요', '좋아요. 근데 폼이 무너졌어요. 이리 와 봐요.', 2],
      ['그냥 집에 가기 싫어서요', '무슨 일 있어요? 얘기하고 싶으면 들어줄게요.', 2]] },
    { st: 1, q: '요즘 잠은 잘 자요? 회복은 잠이 반이에요.', a: [
      ['선생님 목소리 들으면 잘 잘 것 같은데요', '그럼 녹음해서 보내줄까요? 농담이에요. 아마도.', 3],
      ['원정 다니면 호텔 베개가 안 맞아요', '경추 베개 하나 추천해 줄게요. 아니, 그냥 사다 줄게요.', 2],
      ['네 시간이면 충분해요', '안 충분해요. 오늘부터 일곱 시간. 제가 체크할 거예요.', 1]] },
    { st: 3, q: '치료할 때 당신 심박수가 자꾸 올라가요. 왜 그럴까요?', a: [
      ['선생님 탓이에요', '그럼 다음부턴 제가 책임지고 낮춰 볼게요. 어떻게 할지는 비밀.', 3],
      ['운동 직후라서요', '거짓말. 운동 직후 아닐 때도 그래요.', 2],
      ['기계 고장 아니에요?', '기계는 멀쩡해요. 고장 난 건 다른 쪽이겠죠.', 2]] },
    { st: 3, q: '오늘 스트레칭 도와줄 때 너무 가까웠죠? 불편했으면 말해요.', a: [
      ['전혀요. 더 가까워도 돼요', '…그거 치료 목적 아닌 거 알죠? 저도 알아요.', 3],
      ['조금 떨리긴 했어요', '솔직해서 좋네요. 저도요.', 3],
      ['아뇨, 아팠어요', '아 미안해요! 다음엔 살살 할게요.', 0]] },
    { st: 4, q: '오늘 전신 마사지 해줄게. 대신 우리 집에서. 오일도 새로 샀어.', a: [
      ['무슨 향인지 직접 맡아볼게', '라벤더. 긴장 푸는 데 좋대. 근데 긴장이 더 될 수도 있어.', 3],
      ['트레이너 선생님 퇴근 후 서비스?', '오늘은 선생님 아니고 여자친구로. 알았지?', 3],
      ['피곤해서 잠들어 버릴지도 몰라', '그럼 깨워야지. 내가 깨우는 방법 알잖아.', 2]] },
    { st: 4, q: '당신 은퇴하면 내 개인 환자 1호로 평생 관리해 줄게.', a: [
      ['평생 계약서에 사인할게', '도장도 찍어. 해지 불가 조항이야.', 3],
      ['치료비는 몸으로 낼게', '그 말 녹음했어. 이자 붙는다?', 3],
      ['은퇴 얘기는 아직 무서워', '알아. 그래서 내가 있는 거야. 겁먹지 마.', 2]] },
  ],
  ella: [
    { st: 4, q: '오늘 나 통역 쉬는 날이야. 하루 종일 침대에서 영화 볼래?', a: [
      ['영화는 틀어만 두자', 'Ha. 그럴 줄 알았어. 팝콘은 필요 없겠다.', 3],
      ['자막은 네가 실시간 통역해 줘', '통역료는 키스 한 번에 한 문장이야.', 3],
      ['나는 오전에 웨이트 가야 돼', 'Seriously? 그럼 오후부터. 늦으면 혼나.', 1]] },
    { st: 1, q: 'Hey! 오늘 감독님 인터뷰 통역하는데, 당신 얘기 엄청 하던데?', a: [
      ['좋은 얘기였죠? 그렇다고 해줘요', 'Of course. 근데 제가 좀 더 좋게 통역했어요. 고마운 줄 알아요.', 3],
      ['혹시 욕한 건 아니죠?', 'Haha 욕은 아닌데, 수비는 좀 더 하래요.', 2],
      ['영어로 뭐라고 했는지 그대로 알려줘요', '"He has a great swing but terrible taste in music." 라커룸 음악 얘기래요.', 2]] },
    { st: 1, q: '미국 생활 어때요? 햄버거 질렸죠? 제가 진짜 한식당 알아요.', a: [
      ['같이 가 줄 거죠? 그럼 매일 가요', 'Deal! 근데 매일은 내 지갑이 울어요. 당신이 사요.', 3],
      ['김치찌개 하나에 30달러던데요', 'Welcome to America. 그래도 거긴 진짜 맛있어요.', 2],
      ['단백질만 먹어서 괜찮아요', 'So boring. 인생은 짧아요, 떡볶이 먹어요.', 0]] },
    { st: 1, q: '통역사가 꼭 들어야 하는 말 중에 제일 어려운 게 뭔지 알아요? 선수들 농담이에요.', a: [
      ['그럼 제 농담도 통역해 줄래요?', '당신 농담은 통역 안 해도 재밌어요. 가끔 이상하지만.', 3],
      ['저 농담 잘 안 하는데요', '알아요. 그래서 그 표정이 웃겨요.', 2],
      ['어려우면 그냥 웃어요', 'That\'s literally my job secret. 어떻게 알았어요?', 2]] },
    { st: 3, q: 'Can I be honest? 원정 버스에서 당신 옆자리 앉으려고 일부러 늦게 탔어요.', a: [
      ['다음엔 내가 자리 맡아 둘게요', 'Promise? 창가 자리로. 기대도 되게.', 3],
      ['그래서 맨날 제 옆이었구나', 'Busted. 근데 싫진 않았죠?', 3],
      ['버스에선 그냥 자요', 'Wow. 알아요, 당신 침 흘리는 거 내가 다 봤어요.', 1]] },
    { st: 3, q: '한국어로 설렌다를 영어로 완벽하게 바꾸는 단어가 없대요. 신기하죠?', a: [
      ['그럼 지금 내 기분은 통역 불가네요', '…That was smooth. 너무 smooth해서 짜증 나요.', 3],
      ['butterflies 아니에요?', '비슷한데 좀 달라요. 지금 그 느낌이요. 아, 말해버렸다.', 3],
      ['통역사가 그것도 몰라요?', 'Hey! 모르는 게 아니라 없는 거라니까요.', 0]] },
    { st: 4, q: '오늘 원정 호텔 방 바로 옆이더라? 벽 얇던데.', a: [
      ['그럼 오늘은 한 방만 쓰자', 'Smart. 내 방이 더 넓어. 노크 세 번.', 3],
      ['조용히 할 자신 있어?', 'No promises. 당신 하기에 달렸어.', 3],
      ['감독님 방이 맞은편이야', 'Oh no. 그럼… 내일 홈에서 보자.', 1]] },
    { st: 4, q: '만약 나 미국으로 다시 돌아가게 되면, 같이 갈 거야?', a: [
      ['메이저리그 계약서에 네 이름 넣을게', 'Haha 그건 불가능하지만, 마음은 받을게. 진짜로.', 3],
      ['너 없는 통역은 못 믿어', '그럼 평생 내가 통역해 줄게. 결혼식 서약도.', 3],
      ['갑자기 왜 그런 얘기를 해', '그냥… 무서워서. 꽉 안아 줘.', 2]] },
  ],
};
// 데이트 장소별 대화 (그녀 공통)
const DATE_TALK = {
  cafe: { q: '여기 케이크 두 개 시키면 하나는 내 거, 하나는 반반이야. 알지?', a: [['다 너 먹어. 나는 너 먹는 거 볼게', '그 말 진짜야? 그럼 사양 안 한다?', 3], ['반반은 내가 정할게', '흥, 칼로 정확하게 자를 거야.', 2], ['식단 중이라 아메리카노만', '아 재미없어. 한 입만 먹어 봐.', 0]] },
  movie: { q: '팝콘 큰 거로 하나만 사자. 손 자주 부딪히게.', a: [['그럼 팝콘보다 손을 더 자주 넣을게', '…영화 내용 하나도 기억 안 나겠다.', 3], ['공포 영화 골라서 무서우면 잡아', '나 공포 영화 잘 보거든? 근데 잡을게.', 3], ['나 캐러멜 맛 싫어', '아 진짜! 그럼 반반으로 해.', 1]] },
  river: { q: '돗자리 폈다. 노을 지는 거 보면서 좀 누워 있자.', a: [['팔베개 해줄게', '오늘 팔 저려도 모른다? 경기 못 나가면 내 탓 아니야.', 3], ['치킨 시킬까?', '역시 한강은 치킨이지. 콜.', 2], ['모기 많을 것 같은데', '그런 건 생각하지 말고 그냥 누워.', 0]] },
  park: { q: '롤러코스터 탈 때 소리 지르는 사람이 오늘 저녁 사기! 콜?', a: [['콜. 대신 손 꼭 잡고 타자', '그럼 소리 질러도 덜 무섭겠다. 좋아.', 3], ['나 국가대표 강심장이야', '그 말 녹화해 둘게. 나중에 보자.', 2], ['회전목마만 타면 안 돼?', 'ㅋㅋ 뭐야 귀여워. 그래, 그것도 타자.', 2]] },
  dining: { q: '여기 너무 비싸 보이는데… 진짜 괜찮아?', a: [['오늘은 너한테 제일 좋은 거 해주고 싶었어', '…감동이라 메뉴판이 안 보여.', 3], ['연봉 받은 날이라 괜찮아', '그럼 디저트까지 시킨다? 후회하지 마.', 2], ['포크가 왜 이렇게 많아', '바깥쪽부터 쓰는 거야. 귀엽네 진짜.', 1]] },
  drive: { q: '창문 열까? 바닷바람 냄새 좋다.', a: [['노래 하나 골라봐. 오늘 DJ는 너야', '그럼 우리 노래 정하자. 오늘부터.', 3], ['한 손 운전해도 돼?', '다른 한 손은 어디 둘 건데? …알았어, 여기.', 3], ['기름값 생각하면 좀 아깝다', '분위기 망치는 데 천재야.', 0]] },
  trip: { q: '비행기 탔다! 우리 진짜 둘이서 여행 가는 거야?', a: [['일주일 동안 휴대폰 꺼두자', '좋아. 우리 둘만 있는 거야. 진짜로.', 3], ['방은 하나만 잡았어', '…알고 있었어. 짐도 그렇게 쌌고.', 3], ['도착하면 헬스장부터 찾을게', '여행까지 와서? 못 말려 진짜.', 1]] },
  night: { q: '오늘 집에 들어가기 싫다. 너도 그렇지?', a: [['나도. 오늘은 너랑 있을래', '그럼 휴대폰은 무음. 알람도 끄고.', 3], ['한 잔만 더 하고 정하자', '한 잔은 핑계인 거 알지?', 3], ['내일 훈련 일찍인데…', '그럼 아침에 내가 깨워 줄게. 확실하게.', 2]] },
  hotel: { q: '와, 창밖 야경 봐. 오늘 여기서 자는 거 맞지?', a: [['체크아웃은 최대한 늦게 해 뒀어', '역시. 오늘 밤은 길겠다.', 3], ['욕조 물 받아 둘까?', '두 명 들어가도 되는 크기야. 봤어?', 3], ['룸서비스 먼저 시키자', '배고픈 건 이따가. 이리 와.', 2]] },
};
const TRIP_LINES = [
  '바닷가 리조트의 밤. 그녀가 내 셔츠를 잠옷 삼아 걸치고 테라스로 나왔다. 파도 소리만 들렸다.',
  '"여기선 아무도 우리 몰라." 그녀가 호텔 커튼을 닫았다. 다음 날 아침 일정은 전부 취소됐다.',
  '여행 마지막 밤, 그녀가 귓가에 속삭였다. "다음엔 더 길게 오자." 대답은 말로 하지 않았다.',
];

// 데이트 대화 존댓말 버전 (연인 전)
const DATE_TALK_P = {
  cafe: { q: '여기 케이크 진짜 맛있대요. 두 개 시켜서 나눠 먹을래요?', a: [['다 드세요. 저는 먹는 거 구경할게요', '에이, 그럼 제가 너무 먹보 같잖아요. 반 줄게요.', 3], ['제일 비싼 걸로 두 개 시켜요', '오늘 무슨 날이에요? 좋아요, 사양 안 해요.', 2], ['저는 아메리카노만요', '식단 관리 중이구나. 한 입만 먹어 봐요, 한 입만.', 1]] },
  movie: { q: '로맨스랑 공포 중에 뭐 볼래요?', a: [['공포요. 무서우면 팔 빌려줄게요', '…그거 노리고 고른 거죠? 일단 고를게요.', 3], ['당신이 보고 싶은 거요', '그런 대답이 제일 곤란한데. 그럼 로맨스!', 2], ['액션은 없어요?', '아 그것도 좋죠. 팝콘은 제가 살게요.', 1]] },
  river: { q: '바람 좋다. 이렇게 한강 나온 거 진짜 오랜만이에요.', a: [['저도요. 같이 와서 더 좋네요', '…그런 말 갑자기 하면 할 말 없어지잖아요.', 3], ['치킨 시킬까요?', '한강은 치킨이죠. 콜!', 2], ['여기서 러닝 하면 좋겠다', '데이트 와서 러닝 생각해요? 못 말려.', 0]] },
  park: { q: '롤러코스터 탈 때 소리 지르는 사람이 저녁 사기, 어때요?', a: [['좋아요. 대신 무서우면 손 잡아요', '…그건 규칙에 없는데, 허락할게요.', 3], ['저 강심장이에요', '그 말 녹화해 둘게요. 나중에 봐요.', 2], ['회전목마부터 타면 안 돼요?', 'ㅋㅋ 귀여워요. 그래요, 그것도 타요.', 2]] },
  dining: { q: '여기 엄청 비싼 데잖아요. 괜찮아요?', a: [['오늘은 좋은 데 오고 싶었어요', '…이런 데 처음 와봐서 긴장되는데, 고마워요.', 3], ['연봉 들어온 날이라 괜찮아요', '그럼 디저트까지 시킬게요? 후회하지 마요.', 2], ['포크가 왜 이렇게 많죠', '바깥쪽부터 쓰는 거예요. 귀엽네요.', 1]] },
  drive: { q: '창문 열어도 돼요? 바다 냄새 좋다.', a: [['노래도 하나 골라 줘요', '그럼 제 플레이리스트 틀게요. 취향 맞나 봐요.', 3], ['좀 더 멀리 가 볼까요?', '어디까지요? …좋아요, 오늘은 늦어도 돼요.', 3], ['기름값 생각하면 아깝네요', '분위기 깨는 데 천재네요.', 0]] },
  trip: { q: '우리 진짜 같이 여행 온 거예요? 아직도 안 믿겨요.', a: [['일주일 동안 연락 다 끊고 놀아요', '좋아요. 오늘부터 우리 둘만 있는 거예요.', 3], ['방은… 따로 잡았어요', '아, 그렇구나. …조금 아쉽네요.', 1], ['일정표 짜 왔어요. 분 단위로', '와 진짜요? 그 성실함에 반하겠어요.', 2]] },
  night: { q: '오늘 집에 들어가기 싫다. 그쪽은요?', a: [['저도요. 오늘은 같이 있어요', '그럼 휴대폰은 무음으로 해요. 둘 다.', 3], ['한 잔만 더 하고 정해요', '한 잔은 핑계인 거 알죠?', 3], ['내일 훈련 일찍인데…', '그럼 제가 아침에 깨워 줄게요. 확실하게.', 2]] },
};
const DATE_END = {
  p: [
    { q: '오늘 즐거웠어요. 저만 그런 거 아니죠?', a: [['다음 주에 또 봐요. 제가 먼저 연락할게요', '약속했어요. 안 하면 제가 먼저 할 거예요.', 3], ['집까지 데려다줄게요', '좋아요. 천천히 걸어가요.', 2], ['내일 경기 때문에 빨리 가 봐야 해요', '아… 그래요. 내일 경기 응원할게요.', 0]] },
    { q: '벌써 시간이 이렇게 됐네요. 아쉽다.', a: [['그럼 조금만 더 있다 가요', '그 말 기다렸어요. 사실.', 3], ['다음엔 더 길게 놀아요', '다음이 있다는 거죠? 기억할게요.', 2], ['택시 불러 드릴게요', '…네, 고마워요.', 0]] },
  ],
  c: [
    { q: '오늘 진짜 좋았다. 너는?', a: [['나도. 집에 보내기 싫어', '그럼 안 보내면 되잖아.', 3], ['다음 데이트는 내가 짤게', '기대할게. 이번보다 좋아야 해.', 2], ['피곤하다, 얼른 자고 싶어', '…그래, 잘 자. 서운한 건 내일 말할게.', -1]] },
    { q: '헤어지기 전에 하나만. 오늘 나 예뻤어?', a: [['오늘 내내 너만 봤어', '알아. 나도 봤으니까.', 3], ['매일 예쁘지', '능글맞아. 근데 좋아.', 3], ['응? 머리 잘랐어?', '안 잘랐거든! 진짜 몰라.', 0]] },
  ],
};

// ===== 대화 확장: 일상 / 상황별(cond) / 캐릭터 전용 대화(type) =====
// cond: slump(부진) · win(활약) · off(비시즌) / fx: 대답에 따른 추가 효과
const TALKS_MORE = {
  minji: [
    { st: 1, q: '비 오는 날엔 손님이 반으로 줄어요. 대신 단골들만 와서 좋기도 하고요.', a: [
      ['그럼 오늘은 제가 단골 대표로 오래 있을게요', '진짜요? 그럼 제일 좋은 자리 내줄게요. 창가요.', 3],
      ['비 오는 날엔 파전에 막걸리죠', '카페 사장한테 할 말이에요? …근데 맞는 말이라 할 말이 없네.', 2],
      ['장사 안 되면 문 닫고 쉬어요', '그게 그렇게 쉬우면 좋겠다. 월세가 있어요, 월세가.', 0]] },
    { st: 1, q: '오늘 진상 손님 왔었어요. 아메리카노가 너무 쓰대요. 아메리카노가요.', a: [
      ['고생했어요. 오늘은 제가 하소연 다 들어줄게요', '…고마워요. 이런 말 들으니까 좀 풀린다.', 3],
      ['물 더 타 드리지 그랬어요 ㅋㅋ', '그랬죠! 그랬더니 이번엔 싱겁대요. 웃기죠?', 2],
      ['손님이 왕이잖아요', '아 그 말 제일 싫어해요. 오늘은 당신이 진상이에요.', -1]] },
    { st: 3, q: '나 사실 당신 오는 날엔 립스틱 다시 발라요. 이거 비밀이에요.', a: [
      ['어쩐지 오늘 유난히 예쁘더라', '…눈치챘어요? 아 몰라, 부끄러워.', 3],
      ['다음엔 내가 립스틱 사줄게요', '색깔은 당신이 골라요. 당신 취향으로.', 3],
      ['평소에도 예쁜데 굳이요', '그런 말은 반칙이라니까요. 진짜.', 2]] },
    { st: 3, q: '저 오늘 처음으로 가게 쉬는 날이에요. 근데 할 게 없네요?', a: [
      ['그럼 저랑 하루 종일 있어요', '그 말 기다린 거 티 났어요? 바로 나갈게요.', 3],
      ['밀린 잠부터 자요. 일어나면 연락해요', '착하다. 그럼 꿈에서 먼저 볼게요.', 2],
      ['가게 가서 재고 정리하면 되겠네요', '쉬는 날이라니까요! 진짜 일벌레랑 똑같네.', 0]] },
    { st: 4, q: '자기 전에 우리 집 고양이 사진 보내줄까, 아니면 내 사진?', a: [
      ['당연히 네 사진', '고양이가 질투하겠다. 지금 찍을게, 잠옷이라 부끄러운데.', 3],
      ['둘 다 같이 찍어서', '욕심쟁이. 근데 그게 제일 귀엽긴 하다.', 3],
      ['고양이 키웠어?', '…말한 지 세 번째야. 오늘 고양이만 보낸다.', -1]] },
    { st: 4, q: '오늘 가게 마감하는데 네가 앉던 자리에 앉아봤어. 좀 이상하지?', a: [
      ['나도 원정 숙소에서 네 생각만 했어', '진짜? 그럼 우리 둘 다 이상한 거네. 다행이다.', 3],
      ['그 자리 이제 네 자리 해', '그럼 내가 손님이야? 커피 값은 키스로 받을게.', 3],
      ['거기 의자 삐걱거리던데', '…분위기 진짜. 내일 의자 바꾼다.', 0]] },
    { st: 1, cond: 'slump', q: '요즘 많이 힘들죠? 기사 댓글 봤어요. 안 보는 게 좋겠더라.', a: [
      ['민지 씨 커피 마시면 좀 나아져요', '그럼 오늘은 샷 대신 응원 추가해 줄게요. 공짜예요.', 3, { mental: 4 }],
      ['괜찮아요, 금방 올라갈 거예요', '그럼요. 저는 알아요. 매일 연습하는 거 봤으니까.', 2, { mental: 2 }],
      ['댓글 다 읽었어요. 다 맞는 말이던데요', '…그런 말 하지 마요. 내가 속상하잖아.', 1]] },
    { st: 4, cond: 'slump', q: '오늘 경기 끝나고 바로 와. 아무 말 안 해도 되니까 그냥 와.', a: [
      ['응. 그냥 안고 있을래', '그래. 오늘은 내가 안아줄게. 아무 생각 하지 마.', 3, { mental: 8 }],
      ['맛있는 거 해줘', '알았어. 네가 좋아하는 김치볶음밥. 계란 두 개.', 3, { mental: 5 }],
      ['오늘은 혼자 있고 싶어', '…알았어. 근데 문 앞에 커피 두고 갈게.', 1, { mental: 2 }]] },
    { st: 1, cond: 'win', q: '어제 경기 끝나고 손님들이 다 당신 얘기만 했어요! 제가 왜 뿌듯하지?', a: [
      ['민지 씨 덕분이라고 말해줄 걸 그랬네요', '그럼 진짜 단골들한테 자랑한다? 내가 키웠다고.', 3],
      ['오늘 커피는 공짜죠?', '당연하죠. 오늘만요. 내일부터는 두 배.', 2],
      ['그냥 운이 좋았어요', '겸손은. 오늘은 그냥 좋아해요.', 1]] },
    { st: 4, cond: 'win', q: '오늘 홈런 칠 때 나 가게에서 소리 질러서 손님들이 다 쳐다봤어.', a: [
      ['그 홈런 너한테 바치는 거였어', '…거짓말인 거 아는데도 설렌다. 또 쳐 줘.', 3],
      ['오늘 밤엔 내가 소리 지르게 해줄게', '야! 손님 있을 때 그런 문자 보내지 마.', 3],
      ['손님들한테 사과했어?', '진지하긴. 다들 같이 소리 질렀거든?', 1]] },
    { st: 1, cond: 'off', q: '시즌 끝나니까 낮에도 올 수 있네요. 평일 낮의 당신 신기해요.', a: [
      ['이제 매일 낮에 와서 귀찮게 할게요', '귀찮게 해도 돼요. 아니 해 줘요.', 3],
      ['비시즌엔 몸 만들어야 해서 바빠요', '그래도 커피 마실 시간은 있잖아요. 그 시간은 제 거예요.', 2],
      ['낮에 오면 손님 많아서 별로예요', '그럼 마감 시간에 와요. 그게 더 좋긴 해.', 2]] },
    { st: 4, cond: 'off', q: '비시즌이니까 우리 일주일만 아무것도 안 하고 같이 있자.', a: [
      ['가게 문 닫고 여행 가자', '진짜? 공지 써 붙인다? 사장님 연애 중이라 휴업.', 3],
      ['일주일 동안 너네 집에서 살래', '칫솔 하나 더 사둘게. 아니 이미 있어.', 3],
      ['나 개인 훈련 해야 하는데', '그럼 오전엔 훈련, 오후엔 나. 협상 끝.', 2]] },
    { st: 1, type: '신메뉴 시음', q: '신메뉴 두 개 중에 하나만 출시하려고요. 바닐라 크림 라떼랑 유자 에이드, 뭐가 나아요?', a: [
      ['바닐라 크림 라떼요. 민지 씨 스타일이에요', '역시! 저도 그거였어요. 우리 입맛 통하네요.', 3],
      ['유자 에이드요. 상큼해서 여름에 딱이에요', '오, 의외다. 손님들한테 투표 붙여 볼게요.', 2],
      ['둘 다 별로예요', '…솔직한 건 좋은데, 지금은 좀 상처네요.', -1]] },
    { st: 1, type: '신메뉴 시음', q: '이번엔 디저트예요. 제가 직접 구운 쿠키인데 어때요? 표정 보고 판단할 거예요.', a: [
      ['한 판 다 사갈게요. 동료들 주게', '진짜요? 그럼 박스 예쁘게 포장할게요. 리본도.', 3],
      ['조금 더 바삭하면 완벽할 것 같아요', '오, 전문가 같은데요? 다음엔 5분 더 구워볼게요.', 2],
      ['저 식단 중이라…', '한 입은 괜찮아요. 제가 책임질게요.', 0]] },
    { st: 4, type: '신메뉴 시음', q: '새 메뉴 이름 정해줘. 너 이름 넣어도 돼.', a: [
      ['민지의 첫 키스 라떼', '…그걸 메뉴판에 어떻게 써. 근데 몰래 써둘래.', 3],
      ['홈런 라떼, 내가 홈런 친 날만 파는 거', '좋다! 그럼 매일 팔 수 있게 매일 쳐.', 3],
      ['그냥 바닐라 라떼 2', '센스 진짜 없다. 기각.', 0]] },
  ],
  chaerin: [
    { st: 1, q: '오늘 응원단 회식인데 다들 선수들 얘기만 해요. 누가 제일 잘생겼냐고.', a: [
      ['그래서 채린 씨는 누구 뽑았어요?', '그걸 지금 저한테 물어보는 거예요? 비밀이에요. …힌트는 지금 문자하는 사람.', 3],
      ['저 몇 표 나왔어요?', '세 표요. 제 거 포함해서. 아, 말해버렸다.', 3],
      ['저는 그런 거 관심 없어요', '재미없어. 다음 회식 때 0표 줄 거예요.', 0]] },
    { st: 1, q: '오늘 공연 의상 새로 나왔는데, 핑크랑 파랑 중에 뭐가 나을 것 같아요?', a: [
      ['핑크요. 채린 씨는 핑크가 제일 잘 어울려요', '헐 어떻게 알았어요? 저도 핑크가 좋았어요!', 3],
      ['파랑이요. 우리 팀 색이잖아요', '오, 팀 사랑. 근데 그게 맞는 말이라 뭐라 못 하겠다.', 2],
      ['둘 다 비슷한데요', '하나도 안 비슷하거든요! 눈 검사 받아요.', 0]] },
    { st: 3, q: '응원 끝나고 땀 냄새 날까 봐 향수 뿌렸는데, 오늘 저 만날 때 맡았어요?', a: [
      ['맡았어요. 그래서 계속 옆에 있고 싶었어요', '…그 말에 오늘 하루 피로 다 풀렸어요.', 3],
      ['무슨 향이에요? 나도 같은 거 살래요', '커플 향수 하자는 거죠? 좋아요!', 3],
      ['땀 냄새도 괜찮던데요', '변태 같아요! …근데 웃기다.', 1]] },
    { st: 3, q: '저 오늘 응원하다가 넘어질 뻔했는데, 당신 타석이라 집중을 못 해서 그래요.', a: [
      ['다치면 안 되니까 제 타석 땐 저 보지 마요', '그게 돼요? 안 되니까 문제지.', 3],
      ['다음엔 넘어지면 제가 받아줄게요', '외야에서 응원석까지 뛰어올 거예요? 기대할게요.', 3],
      ['연습 더 해야겠네요', '와, 냉정해. 서운하다.', 0]] },
    { st: 4, q: '오늘 응원단장 언니가 우리 사이 눈치챈 것 같아. 어떡해?', a: [
      ['그냥 말해. 나 자랑하고 싶어', '진짜? 그럼 내일 단톡에 사진 올린다?', 3],
      ['그럼 더 조심해야지. 오늘은 우리 집에서 만나', '조심하는 게 아니라 더 위험한 거 같은데. 좋아.', 3],
      ['모른 척해', '그게 너는 쉽지. 나는 매일 봐야 하는데.', 1]] },
    { st: 4, q: '나 오늘 새 잠옷 샀다. 맞혀 봐, 무슨 색일까?', a: [
      ['핑크. 너는 다 핑크잖아', '땡! 오늘은 검정이야. 직접 확인하러 와.', 3],
      ['색은 상관없어, 어차피…', '어차피 뭐? 끝까지 말해 봐. 얼굴 빨개졌지?', 3],
      ['잠옷 사진 단톡에 올려 봐', '미쳤어? 너한테만 보여줄 거야.', 2]] },
    { st: 1, cond: 'slump', q: '요즘 타석 들어갈 때 응원가 소리 더 크게 불렀어요. 들렸어요?', a: [
      ['들렸어요. 그 소리 덕분에 버티고 있어요', '진짜요? 그럼 목 쉴 때까지 부를게요!', 3, { mental: 5 }],
      ['다음엔 안타로 보답할게요', '약속했어요! 안타 치면 하트 동작 해줄게요.', 2, { mental: 3 }],
      ['응원가가 문제였나 봐요', '헐. 응원가 탓하기 있어요? 다음엔 안 불러요.', -1]] },
    { st: 4, cond: 'slump', q: '오늘도 안 맞았지? 괜찮아, 오늘은 내가 너 응원단장이야. 1:1 특별 응원.', a: [
      ['특별 응원 어떻게 하는 건데?', '말로 하면 재미없지. 우리 집 와. 유니폼 입고 기다릴게.', 3, { mental: 8 }],
      ['그냥 옆에만 있어 줘', '응. 오늘은 조용히 옆에 있을게. 손은 꼭 잡고.', 3, { mental: 6 }],
      ['응원으로 해결될 문제가 아니야', '…알아. 그래도 나 할 수 있는 거 이거밖에 없단 말이야.', 1, { mental: 1 }]] },
    { st: 1, cond: 'win', q: '어제 홈런 쳤을 때 저 응원석에서 점프하다가 신발 벗겨졌어요!', a: [
      ['그 신발 제가 사 줄게요', '진짜요? 그럼 운동화 말고 구두로 사 줘요!', 3],
      ['영상 있어요? 보고 싶은데', '절대 안 돼요! 흑역사란 말이에요.', 2],
      ['그 정도로 좋았어요?', '당연하죠! 우리 팀 선수인데. 아, 당신이라서인가?', 2]] },
    { st: 4, cond: 'win', q: '오늘 수훈선수 인터뷰 보는데 너 너무 멋있어서 화났어.', a: [
      ['왜 화가 나?', '다른 여자들도 다 봤을 거 아냐. 오늘은 나만 봐.', 3],
      ['오늘 밤은 너만의 수훈선수 할게', '그럼 인터뷰 질문 내가 할게. 침대에서.', 3],
      ['인터뷰 원래 그 정도는 하지', '와 잘난 척. 그래도 멋있었어.', 1]] },
    { st: 1, cond: 'off', q: '비시즌엔 응원단도 쉬어요! 그래서 요즘 댄스 학원 다니는데 같이 다닐래요?', a: [
      ['좋아요. 대신 못 춰도 웃지 마요', '웃을 건데요? 근데 손잡고 알려줄게요.', 3],
      ['춤추면 허리 다칠 것 같은데요', '할아버지예요? 스트레칭부터 같이 해요.', 2],
      ['저는 구경만 할게요', '구경하면 돈 내야 돼요. 저녁으로.', 2]] },
    { st: 4, cond: 'off', q: '시즌 끝났으니까 우리 공개 데이트 해도 되지 않아? 놀이공원 가고 싶어!', a: [
      ['가자. 머리띠 커플로 하자', '꺄! 토끼 머리띠! 사진 백 장 찍을 거야.', 3],
      ['마스크 쓰고 가자. 들키면 기사 나', '그럼 더 스릴 있지. 비밀 연애 데이트.', 2],
      ['사람 많은 데 싫어', '…그럼 우리 집에서 놀이공원 놀이 해. 무슨 뜻인지 알지?', 2]] },
    { st: 1, type: '밸런스 게임', q: '밸런스 게임 해요! 평생 응원가만 듣기 vs 평생 응원가 못 듣기!', a: [
      ['응원가만 듣기. 채린 씨 목소리라면', '아 뭐야, 그건 반칙 대답이잖아요. 근데 합격!', 3],
      ['못 듣기. 대신 채린 씨 노래만 들을래요', '그것도 반칙이에요! 오늘 왜 이래요?', 3],
      ['둘 다 싫어요', '게임 규칙도 모르는 사람이랑 안 놀아요.', -1]] },
    { st: 1, type: '밸런스 게임', q: '하나 더! 9회말 끝내기 홈런 vs 제가 응원석에서 이름 불러주기!', a: [
      ['이름 불러주기요', '헐 진짜요? 그럼 다음 경기 때 진짜 부른다? 크게!', 3],
      ['끝내기 홈런이요. 그래야 같이 기뻐하죠', '오, 그것도 멋있다. 인정.', 2],
      ['당연히 홈런이죠, 연봉이 걸렸는데', '…돈 얘기 나오니까 갑자기 확 깨네요.', 0]] },
    { st: 4, type: '밸런스 게임', q: '연인 버전 밸런스 게임! 데이트 때마다 내가 유니폼 입기 vs 잠옷 입기.', a: [
      ['잠옷. 당연한 거 아냐?', '알아, 물어본 내가 바보지. 오늘 입고 갈게.', 3],
      ['유니폼. 내 등번호로', '등번호 유니폼은 이미 집에 있어. 그걸로 잘게.', 3],
      ['아무거나', '아무거나는 최악의 대답이야. 벌칙으로 업어 줘.', 0]] },
  ],
  jisu: [
    { st: 1, q: '오늘 중계석에서 해설위원님이 당신 칭찬을 엄청 하더라고요. 기분 좋죠?', a: [
      ['해설위원님보다 지수 씨 멘트가 더 좋았어요', '들었어요? …방송 다시 보기 한 거예요?', 3],
      ['뭐라고 하셨는데요?', '스윙이 교과서 같대요. 저는 교과서보다 낫다고 생각했지만.', 3],
      ['당연한 얘기죠', '와, 자신감. 방송에선 겸손하던데.', 1]] },
    { st: 1, q: '아나운서 시험 볼 때 떨어진 적 있어요. 세 번이나. 놀랐죠?', a: [
      ['그래도 포기 안 한 게 진짜 멋있어요', '…그 말 듣고 싶었나 봐요. 고마워요.', 3],
      ['저도 드래프트 때 떨려서 잠 못 잤어요', '우리 둘 다 버틴 사람들이네요. 건배해요.', 3],
      ['의외네요, 완벽해 보이는데', '완벽해 보이려고 엄청 노력하는 거예요.', 2]] },
    { st: 3, q: '오늘 방송 끝나고 메이크업 안 지웠어요. 왜인지 알아요?', a: [
      ['나 만나려고?', '정답. 근데 그렇게 바로 맞히면 재미없잖아요.', 3],
      ['지워도 예쁠 텐데', '그건 다음에 확인시켜 줄게요. 아침에.', 3],
      ['피곤해서요?', '틀렸어요. 둔한 건 여전하네요.', 0]] },
    { st: 3, q: '단독 인터뷰 하나 하자고 국장님이 그러는데, 당신이 편한 장소로 정하래요.', a: [
      ['지수 씨 집이요', '…그건 인터뷰가 아니잖아요. 녹음기 끄고 다시 말해요.', 3],
      ['한강 벤치요. 둘이 걷다가', '로맨틱하네요. 카메라 감독님은 멀리 세워 둘게요.', 3],
      ['구단 회의실이요', '정석이네요. 재미는 없지만.', 1]] },
    { st: 4, q: '오늘 생방송 중에 네 문자 와서 웃음 참느라 죽는 줄 알았어.', a: [
      ['방송 사고 날 뻔했네. 미안, 아니 안 미안해', '진짜 나쁜 남자야. 오늘 밤에 혼날 줄 알아.', 3],
      ['무슨 표정 지었는지 다시보기로 볼게', '보지 마! 진짜 보면 헤어진다.', 2],
      ['생방송인 줄 몰랐어', '내 방송 시간표도 안 외웠어? 숙제야.', 0]] },
    { st: 4, q: '나 내일 아침 방송 의상 골라줘. 블라우스 흰색이랑 남색.', a: [
      ['흰색. 네 피부 제일 밝아 보여', '역시 보는 눈 있어. 내 스타일리스트 해.', 3],
      ['남색. 내 유니폼 색이잖아', '방송에서 티 내라는 거야? 은근히 좋다.', 3],
      ['둘 다 비슷해', '시청자는 다 알아. 너만 몰라.', 0]] },
    { st: 1, cond: 'slump', q: '이번 주 기록 봤어요. 타구 질은 나쁘지 않던데요? 운이 없었던 거예요.', a: [
      ['데이터로 위로해 주는 사람은 처음이에요', '숫자는 거짓말 안 하거든요. 저도요.', 3, { mental: 5 }],
      ['그 데이터 저한테도 보내줄래요?', '벌써 정리해 놨어요. 이메일 확인해요.', 3, { mental: 4 }],
      ['운도 실력이죠', '…그렇게 자책하지 마요. 진짜로.', 1]] },
    { st: 4, cond: 'slump', q: '오늘 중계하면서 너 삼진 당할 때 목소리 떨리는 거 겨우 참았어.', a: [
      ['미안. 너한테까지 그런 거 보여줘서', '미안할 거 없어. 대신 오늘은 내가 위로할 차례야.', 3, { mental: 7 }],
      ['다음엔 홈런 콜 하게 해줄게', '약속해. 그 콜은 내가 평생 할 거야.', 3, { mental: 5 }],
      ['중계는 객관적으로 해야지', '알아. 그래서 더 힘들었다고.', 1]] },
    { st: 1, cond: 'win', q: '오늘 수훈선수 인터뷰 제가 했어요. 답변 하나도 안 떨던데요?', a: [
      ['지수 씨가 물어봐서 편했어요', '그 말 방송에서 했으면 큰일 날 뻔했네요. 좋았어요.', 3, { fame: 1 }],
      ['연습 많이 했어요, 지수 씨 보려고', '…오늘 방송 끝나고 커피 한 잔 해요. 제가 살게요.', 3],
      ['원래 인터뷰 체질이에요', '그건 좀 인정. 근데 잘난 척은 감점.', 1]] },
    { st: 4, cond: 'win', q: '오늘 메인 뉴스에 네 하이라이트 나갔어. 내가 원고 썼어.', a: [
      ['그래서 그렇게 멋있게 나왔구나', '원고빨이야. 근데 실물이 더 멋있긴 해.', 3],
      ['원고 내용 침대에서 읽어줘', '너 진짜… 알았어. 낭독회 해 줄게.', 3],
      ['나 보도자료 같은 거 싫은데', '내가 쓴 건 보도자료가 아니라 연애편지였거든?', 1]] },
    { st: 1, cond: 'off', q: '비시즌엔 야구 프로그램이 없어서 저 예능 진행 맡았어요. 출연할래요?', a: [
      ['지수 씨 옆자리면 무조건이요', '그럼 PD님한테 말해 둘게요. 제 옆 고정으로.', 3, { fame: 2 }],
      ['예능은 자신 없는데요', '제가 다 살려 줄게요. 믿어 봐요.', 2],
      ['출연료 얼마예요?', '…그건 매니저랑 얘기하세요.', 0]] },
    { st: 4, cond: 'off', q: '비시즌이니까 우리 같이 아침 먹는 사이 해볼까? 매일.', a: [
      ['그 말은 같이 살자는 거지?', '…눈치는 빨라졌네. 응, 그 말이야.', 3],
      ['아침 방송 끝나고 브런치 하자', '좋아. 근데 그 전에 같이 일어나는 것부터.', 3],
      ['나 아침 안 먹어', '그럼 나만 먹을게. 너는 나 보고 있어.', 1]] },
    { st: 1, type: '모의 인터뷰', q: '모의 인터뷰 해볼까요? 질문. "올 시즌 목표는 무엇입니까?"', a: [
      ['팀 우승이요. 개인 기록은 따라오는 거죠', '모범 답안. 방송국에서 제일 좋아하는 대답이에요.', 3, { fame: 1 }],
      ['인터뷰하는 분한테 밥 한 번 사는 거요', '…방송 사고예요. 근데 비공식으로는 접수할게요.', 3],
      ['홈런왕이요. 자신 있어요', '오, 패기 있네요. 헤드라인감이에요.', 2, { fame: 1 }]] },
    { st: 1, type: '모의 인터뷰', q: '다음 질문. "슬럼프가 오면 어떻게 이겨내나요?"', a: [
      ['영상 보면서 하나씩 고쳐요. 그리고 잘 자요', '구체적이라 좋아요. 시청자들이 믿을 대답이에요.', 3, { fame: 1 }],
      ['좋아하는 사람 목소리 들어요', '…그 사람이 누군지 기자들이 캐물을 텐데요?', 3],
      ['슬럼프 안 와요', '거짓말이 너무 티 나요. 다시.', 0]] },
    { st: 4, type: '모의 인터뷰', q: '연인 전용 인터뷰. "한지수 아나운서의 어디가 제일 좋습니까?"', a: [
      ['방송 끝나고 나한테만 보여주는 얼굴', '…그 답변 녹음했어. 평생 들을 거야.', 3],
      ['똑똑한데 나한텐 허당인 거', '허당 아니거든? …아니 맞나. 인정.', 3],
      ['목소리?', '목소리만? 재질문 들어갑니다.', 1]] },
  ],
  seoyun: [
    { st: 1, q: '오늘 다른 선수가 발목 다쳐서 하루 종일 붙어 있었어요. 좀 지치네요.', a: [
      ['선생님도 누가 좀 챙겨줘야겠어요. 오늘은 제가요', '…트레이너가 선수한테 챙김 받으면 안 되는데. 고마워요.', 3],
      ['선생님 덕분에 다들 빨리 낫는 거예요', '그렇게 말해주니까 피로가 좀 가시네요.', 3],
      ['저는 안 다쳐서 다행이네요', '그게 지금 할 말이에요? 맞는 말이긴 하지만.', 0]] },
    { st: 1, q: '쉬는 날엔 필라테스 해요. 몸 쓰는 사람은 쉬는 날도 몸을 써야 해요.', a: [
      ['저도 같이 해도 돼요? 유연성 부족한데', '좋아요. 제가 개인 레슨 해줄게요. 각오해요.', 3],
      ['그래서 자세가 그렇게 좋으시구나', '어머, 그런 것도 봐요? 관찰력 좋네요.', 2],
      ['쉬는 날엔 쉬어야죠', '그 말이 맞는데, 몸이 가만히 안 있어요.', 1]] },
    { st: 3, q: '치료실에 단둘이 있을 때 문 닫아도 돼요? 소리가 울려서요.', a: [
      ['선생님이 원하시면요', '…그런 대답은 치료 기록에 못 적어요.', 3],
      ['소리만 문제예요?', '…다른 것도 문제예요. 그러니까 문 닫을게요.', 3],
      ['열어두는 게 규정 아니에요?', '규정 잘 지키네요. 재미없게.', 1]] },
    { st: 3, q: '당신 몸은 제가 제일 잘 알아요. 근육 하나하나까지. 좀 이상한 말이죠?', a: [
      ['저도 선생님을 더 알고 싶어요', '…그 말 지금 치료 시간에 하면 집중 못 하잖아요.', 3],
      ['그럼 저보다 저를 더 잘 아시는 거네요', '어떤 면에선요. 다른 면은 이제부터 알아가야죠.', 3],
      ['직업병이네요', '맞아요. 근데 당신한테만 그런 건 직업병 아니에요.', 2]] },
    { st: 4, q: '오늘 너 치료하면서 다른 트레이너가 우리 사이 물어봤어. 그냥 웃었어.', a: [
      ['다음엔 내 여자친구라고 해', '그럼 구단에서 담당 바꾸라고 할 텐데? 그건 싫어.', 3],
      ['웃는 얼굴로 다 들켰을걸', '그랬나? 사실 나 표정 관리 못 해. 너 앞에선.', 3],
      ['조심해야겠다', '응. 그래서 집에서 몰아서 하는 거야. 치료든 뭐든.', 2]] },
    { st: 4, q: '자기 전에 스트레칭 영상 통화로 같이 하자. 네 자세 봐야 해.', a: [
      ['자세 보는 거 맞아?', '반은. 나머지 반은 너 보고 싶어서.', 3],
      ['카메라 각도는 네가 정해', '그럼 위에서 찍어. 어깨 보게. …어깨만.', 3],
      ['오늘은 피곤한데', '그럼 누워서 해. 내가 말로 해줄게.', 2]] },
    { st: 1, cond: 'slump', q: '요즘 스윙할 때 오른쪽 어깨가 일찍 열려요. 몸이 피곤하다는 신호예요.', a: [
      ['선생님 말 들을게요. 어떻게 하면 돼요?', '오늘부터 일주일 회복 루틴이에요. 제가 체크할게요.', 3, { fat: -6 }],
      ['그것까지 보고 계셨어요?', '당연하죠. 제 선수인데요. …제 담당 선수요.', 3, { mental: 3 }],
      ['그냥 더 치면 풀려요', '그러다 다쳐요. 오늘은 제 말 들어요.', 1]] },
    { st: 4, cond: 'slump', q: '오늘은 아무 말 하지 말고 우리 집 와. 따뜻한 물 받아놨어.', a: [
      ['너밖에 없다', '알아. 그러니까 와. 오늘은 내가 전부 풀어줄게.', 3, { fat: -8, mental: 6 }],
      ['같이 들어갈 거지?', '…그걸 꼭 말로 해야 알아?', 3, { fat: -5, mental: 5 }],
      ['혼자 생각 좀 할게', '그래. 근데 생각 끝나면 꼭 와. 기다릴게.', 1]] },
    { st: 1, cond: 'win', q: '어제 경기 끝나고 몸 상태 체크했는데 완벽했어요. 관리 잘했네요.', a: [
      ['선생님이 관리해 주신 덕이죠', '그럼 저도 공 세운 거네요? 한턱 쏴요.', 3],
      ['선생님 보러 오는 게 동기부여예요', '…그런 말은 치료 기록에 적어 둘게요. 특이사항.', 3],
      ['제가 원래 몸이 좋아서요', '자만하면 다쳐요. 오늘도 스트레칭.', 1]] },
    { st: 4, cond: 'win', q: '오늘 너 잘하는 거 보는데 이상하게 내가 뿌듯해서 울 뻔했어.', a: [
      ['다 네 덕분이야. 진심으로', '…그 말 듣고 진짜 울 것 같아. 이리 와.', 3],
      ['오늘 밤 보상은 네가 해줘', '그럴 생각이었어. 특별 관리 코스.', 3],
      ['우는 거 보고 싶다', '변태. 근데 웃기다.', 1]] },
    { st: 1, cond: 'off', q: '비시즌엔 몸 만드는 계획 짜야 하는데, 제가 같이 짜 줄까요?', a: [
      ['선생님이랑 같이라면 지옥 훈련도 할게요', '그 말 녹음했어요. 각오해요.', 3, { fat: -3 }],
      ['식단도 짜주세요', '좋아요. 대신 치킨은 한 달에 두 번만.', 2],
      ['비시즌엔 좀 쉬고 싶어요', '쉬는 것도 계획이에요. 같이 짜요.', 2]] },
    { st: 4, cond: 'off', q: '비시즌 첫날이야. 오늘 하루는 운동 금지. 대신 나랑만 있어.', a: [
      ['트레이너가 운동 금지라니 신기하다', '오늘은 트레이너 아니야. 그냥 네 여자친구.', 3, { fat: -6 }],
      ['침대에서 하는 스트레칭은 되지?', '…그건 허락할게. 내가 직접 도와줄 거니까.', 3],
      ['딱 한 시간만 웨이트 하고 올게', '안 돼. 오늘은 단 1분도.', 1]] },
    { st: 1, type: '컨디션 체크', q: '컨디션 체크할게요. 솔직하게요. 요즘 잠은 몇 시간 자요?', a: [
      ['솔직히 다섯 시간이요', '솔직해서 좋아요. 오늘부터 수면 루틴 같이 잡아요.', 3, { fat: -4 }],
      ['선생님 생각하느라 잠이 안 와요', '…그건 의학적으로 해결 못 해요. 책임은 질게요.', 3],
      ['여덟 시간이요 (거짓말)', '눈 밑에 다 쓰여 있어요. 거짓말 감점.', 0]] },
    { st: 1, type: '컨디션 체크', q: '하나 더요. 요즘 아픈 데 있으면 숨기지 말고 말해요.', a: [
      ['허리가 조금 뻐근해요', '말해줘서 고마워요. 오늘 바로 풀어줄게요.', 3, { fat: -5 }],
      ['마음이 좀 아파요. 선생님 때문에', '…그건 제 전공이 아닌데, 노력해 볼게요.', 3],
      ['하나도 안 아파요', '그 말 한 선수들 다 부상자 명단 갔어요.', 0]] },
    { st: 4, type: '컨디션 체크', q: '오늘 몸 상태 체크. 어디가 제일 뭉쳤어? 직접 짚어 봐.', a: [
      ['어깨. 네 손이 필요해', '오일 가져올게. 오늘은 길게 해줄게.', 3, { fat: -6 }],
      ['다 뭉쳤어. 전신 코스로', '욕심쟁이. 전신 코스는 끝나고 일어나기 힘들 텐데.', 3, { fat: -4 }],
      ['괜찮아, 그냥 자자', '그럼 안고 자. 그것도 회복이야.', 2, { fat: -2 }]] },
  ],
  ella: [
    { st: 1, q: 'LA에서 자랐는데 한국말은 할머니한테 배웠어요. 가끔 사투리 나와요.', a: [
      ['사투리 한 번 해 봐요. 궁금해요', '"밥은 묵었나?" 이거 맞아요? 할머니가 부산 사람이에요.', 3],
      ['그래서 말투가 귀여웠구나', 'Cute? 통역사한테 귀엽다는 건 칭찬인가요? 받을게요.', 3],
      ['한국어 완벽한데요', 'Thank you. 근데 받침은 아직 헷갈려요. 비밀.', 2]] },
    { st: 1, q: '구단 버스에서 선수들이 맨날 저한테 욕을 영어로 가르쳐 달래요.', a: [
      ['저는 좋은 말만 배울게요. 예쁘다는 말 같은', '"Gorgeous." 써먹을 데 있어요?', 3],
      ['ㅋㅋ 몇 개 가르쳐 줬어요?', '절대 안 가르쳐요. 근데 하나는 알려 줄게요, 나중에.', 2],
      ['저도 궁금했는데', 'You too? 실망이에요.', 0]] },
    { st: 3, q: '미국에서는 좋아하면 바로 말해요. 한국은 왜 이렇게 돌려 말해요?', a: [
      ['그럼 미국식으로 할게요. 좋아해요', '…Wow. 그렇게 바로 하면 나도 대답 준비가 안 됐잖아.', 3],
      ['돌려 말하는 게 더 설레지 않아요?', 'Hmm, 맞아요. 당신이 돌려 말할 때 좀 설레요.', 3],
      ['문화 차이죠', '그건 대답 아니에요. 회피예요.', 1]] },
    { st: 3, q: '통역할 때 당신 말을 제 목소리로 해야 하잖아요. 가끔 이상한 기분 들어요.', a: [
      ['그럼 제 고백도 통역해 줄래요?', '그건 통역 안 해요. 직접 들을래요.', 3],
      ['제 목소리보다 엘라 씨 목소리가 좋아요', 'Flattery works. 계속해 봐요.', 3],
      ['제가 이상한 말 많이 해서 그런가요', '가끔 내가 좀 수정해서 통역해요. 비밀.', 2]] },
    { st: 4, q: '오늘 너희 엄마랑 통화했어. 한국어 칭찬받았어! 며느리 하래.', a: [
      ['엄마가 그랬으면 진짜 하자', 'Wait, 진심이야? 지금 프러포즈 아니지?', 3],
      ['나보다 엄마랑 더 친해지면 안 돼', '이미 친해졌어. 카톡 친구 추가했거든.', 3],
      ['엄마가 원래 그런 말 잘 해', '…아, 그래? 좀 실망이다.', 0]] },
    { st: 4, q: '원정 가는 비행기에서 내 어깨에 기대 잔 거 알아? 침도 흘렸어.', a: [
      ['네 어깨가 제일 편해서 그래', '그럼 평생 빌려줄게. 렌트비는 키스로.', 3],
      ['사진 찍었지? 지워', 'Never. 이건 내 협박 자료야.', 2],
      ['그거 나 아니었을걸', '너 맞아. 사진 증거 있어. 볼래?', 1]] },
    { st: 1, cond: 'slump', q: '미국 속담에 "This too shall pass"라고 있어요. 이것도 지나간다는 뜻이에요.', a: [
      ['엘라 씨가 말하니까 진짜 지나갈 것 같아요', 'It will. 그때 저녁 사요. 약속.', 3, { mental: 5 }],
      ['영어로 하니까 더 멋있네요', '그쵸? 오늘 하루만 영어로 위로해 줄게요.', 2, { mental: 3 }],
      ['속담으로 안 맞는 공이 맞을까요', '…맞을 거예요. 내가 그렇다면 그래요.', 1]] },
    { st: 4, cond: 'slump', q: 'Hey, 오늘 감독님이 너 얘기 하는 거 통역하면서 좀 순화했어. 알지?', a: [
      ['고마워. 너 없으면 어떡하지', '그러니까 나 놓치지 마. 오늘은 내가 안아줄게.', 3, { mental: 7 }],
      ['원래는 뭐라고 했는데?', '알면 더 속상해. 대신 키스로 덮어줄게.', 3, { mental: 4 }],
      ['순화 안 해도 돼', 'No. 네 멘탈은 내가 지켜.', 2, { mental: 3 }]] },
    { st: 1, cond: 'win', q: '어제 경기 미국 방송에서도 하이라이트 나갔어요! "Korean sensation"이래요!', a: [
      ['엘라 씨가 통역 잘해줘서 그래요', 'Haha 경기는 내가 통역 안 했거든요? 근데 기분 좋다.', 3],
      ['센세이션이 무슨 뜻이에요?', '돌풍이요. 지금 완전 당신 거예요.', 2, { fame: 1 }],
      ['그 정도 가지고 뭘요', '겸손 모드? 오늘은 그냥 즐겨요.', 1]] },
    { st: 4, cond: 'win', q: 'You were amazing tonight. 오늘 밤은 축하 파티야, 둘이서만.', a: [
      ['샴페인은 내가 살게', '샴페인보다 너. 오늘은 네가 메인 요리야.', 3],
      ['영어로 칭찬하니까 더 좋다', 'Then I\'ll keep going. 밤새도록.', 3],
      ['내일 경기 있는데', 'Boring. 그럼 한 시간만 축하하자.', 1]] },
    { st: 1, cond: 'off', q: '비시즌엔 LA 집에 가요. 같이 갈래요? 할머니가 김치 담가 놨대요.', a: [
      ['할머니께 인사드리러 가야죠', 'Really? 할머니가 엄청 좋아하실 거예요. 긴장해요.', 3],
      ['LA 맛집 투어 시켜줘요', 'Deal. 타코부터 갈비까지 다 데려갈게요.', 3],
      ['비행기 오래 타면 허리 아파요', 'Old man. 비즈니스 타요, 연봉 받잖아요.', 1]] },
    { st: 4, cond: 'off', q: '비시즌이니까 진짜 미국식 크리스마스 보내자. 벽난로 앞에서.', a: [
      ['선물은 리본 묶은 너로', 'Oh my god. 진짜 리본 묶고 기다린다?', 3],
      ['파자마 커플로 맞추자', '빨간 체크! 사진 찍어서 할머니한테 보낼래.', 3],
      ['한국식으로 치킨 먹자', 'Fine. 근데 디저트는 미국식으로. 무슨 뜻인지 알지?', 2]] },
    { st: 1, type: '영어 한마디', q: '오늘의 영어! "You\'re a keeper." 무슨 뜻일까요?', a: [
      ['놓치면 안 되는 사람이라는 뜻이요', 'Correct! 그리고 그건 지금 당신한테 하는 말이에요.', 3],
      ['골키퍼라는 뜻 아니에요?', 'Haha 축구 아니에요. 다시 생각해 봐요.', 1],
      ['어려워요. 알려주세요', '"놓치기 싫은 사람." 기억해요. 시험 나와요.', 2]] },
    { st: 1, type: '영어 한마디', q: '오늘의 영어 하나 더! "I have a crush on you." 이건요?', a: [
      ['너한테 반했다는 뜻이요. 저도요', '…Wait. 그건 문제 정답 말고 대답이잖아요.', 3],
      ['부숴버리겠다? ㅋㅋ', 'No! 무서워요. 정반대예요.', 1],
      ['엘라 씨가 말해줬으면 좋겠어요', 'Hmm, 그럼 정답은 다음에 직접 말해 줄게요.', 3]] },
    { st: 4, type: '영어 한마디', q: '연인 레벨 영어. 내가 말하는 거 따라 해. "I can\'t get enough of you."', a: [
      ['I can\'t get enough of you. 진심으로', 'Perfect pronunciation. 그리고 나도. 매일.', 3],
      ['무슨 뜻인지 먼저 알려줘', '"너는 아무리 가져도 부족해." 이제 따라 해.', 2],
      ['아이 캔트… 겟… 뭐였지', 'Cute. 오늘 밤에 백 번 연습시킬 거야.', 2]] },
  ],
};
Object.keys(TALKS_MORE).forEach((k) => { TALKS[k] = TALKS[k].concat(TALKS_MORE[k]); });

// ===== 호감 MAX: 먼저 연락 / 집착 =====
const HER_CALL = {
  p: ['갑자기 목소리 듣고 싶어서 전화했어요. 바빠요?', '그냥… 생각나서 먼저 연락해 봤어요. 이상해요?', '오늘 하루 어땠는지 궁금해서요. 제가 먼저 물어봐도 되죠?'],
  c: ['보고 싶어서 먼저 전화했어. 받아줘서 고마워.', '나야. 그냥 네 목소리 들어야 잠이 올 것 같아서.', '뭐 해? 나 오늘 하루 종일 네 생각만 했어.'],
};
// 집착 이벤트 (연인 이상 반말) / ob: 집착도 변화
const OBSESS_EVENTS = [
  { id: 'missed', title: '부재중 전화 17통', lines: ['[부재중 전화 17통]', '왜 안 받아? 누구랑 있었어?', '위치 공유 켜줘. 그래야 내가 안심이 돼.'], opts: [
    { label: '위치 공유를 켜준다', ob: -10, fx: { mental: -4 }, msg: '그녀가 지도 앱을 켜고 내 위치를 확인했다. "이제 됐어." 묘하게 숨이 막혔다.' },
    { label: '훈련 중이었다고 차분히 설명한다', ob: -18, fx: { mental: -1 }, msg: '"…그랬구나. 미안, 나 요즘 좀 이상하지?" 그녀의 목소리가 조금 가라앉았다.' },
    { label: '이러면 숨 막힌다고 말한다', ob: 20, aff: -5, fx: { mental: -3 }, msg: '"숨 막혀? 내가?" 그날 밤 메시지가 서른 통 넘게 왔다.' }] },
  { id: 'phone', title: '휴대폰 비밀번호', lines: ['네 폰 비밀번호 알려줘.', '숨길 거 없으면 괜찮잖아. 아니야?'], opts: [
    { label: '알려준다', ob: -15, check: true, msg: '그녀가 한참 동안 내 휴대폰을 넘겨 봤다.' },
    { label: '믿음의 문제라고 진지하게 대화한다', ob: -15, fx: { mental: -2 }, msg: '긴 대화 끝에 그녀가 고개를 끄덕였다. "알았어. 노력해 볼게."' },
    { label: '단호하게 거절한다', ob: 15, aff: -3, msg: '"역시 뭐 있구나." 그녀의 눈빛이 차갑게 바뀌었다.' }] },
  { id: 'away', title: '원정 동행', lines: ['이번 원정 나도 따라갈래.', '호텔 옆방 벌써 잡았어. 괜찮지?'], opts: [
    { label: '그래, 같이 가자', ob: -10, fx: { fat: 6, trust: -3 }, msg: '원정 내내 그녀가 옆방에 있었다. 동료들이 수군거렸다.' },
    { label: '이번엔 집에서 기다려 달라고 부탁한다', ob: -4, fx: { mental: -2 }, msg: '"…알았어. 대신 한 시간마다 사진 보내." 결국 사진을 스무 장 보냈다.' },
    { label: '이건 선 넘은 거라고 화낸다', ob: 20, aff: -6, msg: '그녀는 아무 말 없이 전화를 끊었다. 다음 날 호텔 로비에 그녀가 서 있었다.' }] },
  { id: 'others', title: '질투', lines: ['오늘 인터뷰한 그 여자 아나운서 누구야?', '왜 그렇게 웃으면서 말했어? 다른 여자랑 말하지 마.'], opts: [
    { label: '"내 눈엔 너밖에 없어" 안심시킨다', ob: -15, aff: 3, msg: '"정말이지? 약속해." 새끼손가락을 걸고 나서야 그녀가 웃었다.' },
    { label: '일이라고 선을 긋는다', ob: 6, msg: '"일이면 다 괜찮아?" 그녀가 입술을 깨물었다.' },
    { label: '인터뷰 영상을 같이 보며 설명한다', ob: -10, fx: { mental: -2 }, msg: '영상을 세 번 돌려 본 뒤에야 그녀가 "알았어"라고 했다.' }] },
  { id: 'tattoo', title: '선물', lines: ['나 오늘 뭐 했는지 맞혀 봐.', '손목에 네 이름 새겼어. 예쁘지? 평생 지워지지 않아.'], opts: [
    { label: '감동한 척 고맙다고 한다', ob: 10, aff: 5, msg: '"역시 너도 좋아할 줄 알았어." 다음엔 등번호를 새기겠다고 했다.' },
    { label: '네가 걱정된다고 진심으로 말한다', ob: -20, fx: { mental: -3 }, msg: '그녀가 손목을 내려다보다가 울기 시작했다. "나 요즘 나도 내가 무서워."' },
    { label: '놀라서 아무 말도 못 한다', ob: 5, msg: '침묵이 길어졌다. "왜 말이 없어?" 그녀가 웃었지만 눈은 웃지 않았다.' }] },
  { id: 'door', title: '새벽 2시', lines: ['[새벽 2:07] 지금 너희 집 앞이야.', '문 열어줘. 안 열면 아침까지 여기 있을 거야.'], opts: [
    { label: '들여보내고 꼭 안아준다', ob: -14, fx: { fat: 10, mental: -2 }, msg: '그녀는 내 품에서 한참을 떨다가 잠들었다. 내일 경기는 피곤할 것 같다.' },
    { label: '내일 얘기하자고 택시를 불러준다', ob: 12, fx: { mental: -3 }, msg: '택시가 떠난 뒤에도 메시지는 계속 왔다. "왜 나 안 들여보내줘?"' },
    { label: '전문 상담을 같이 받아보자고 한다', ob: -25, aff: -5, msg: '"…상담? 내가 이상하다는 거야?" 그녀가 화를 내다가, 결국 고개를 끄덕였다.' }] },
];

// ===== 인연 끝내기: 그녀의 마지막 말 (p: 연인 전, c: 연인 이상) =====
const FAREWELL = {
  minji: { p: ['…그렇구나. 이제 커피 마시러 안 오겠네요.', '그래도 창가 두 번째 자리는 한동안 비워둘게요. 습관이라서.'], c: ['마지막으로 커피 한 잔 내려줄게. 이번 건 공짜 아니다?', '잘 가. 가게 앞 지나갈 때 고개 돌리지 마. 나 울 것 같으니까.'] },
  chaerin: { p: ['아… 네. 알겠어요. 괜찮아요, 진짜로!', '응원은 계속할게요. 팀 선수니까요. …그것뿐이에요.'], c: ['나 오늘 응원 못 하겠다. 목소리가 안 나올 것 같아.', '그래도 네 응원가는 계속 부를게. 그게 내 일이니까. 잘 지내.'] },
  jisu: { p: ['솔직하게 말해줘서 고마워요. 방송에선 아무렇지 않게 할게요.', '프로잖아요, 우리 둘 다.'], c: ['이 대화는 끝까지 오프 더 레코드야.', '다음 인터뷰 때 나 아무렇지 않게 웃을 거야. 그러니까 너도 그래 줘.'] },
  seoyun: { p: ['알겠어요. 치료는 앞으로도 제가 계속 맡을게요. 그건 일이니까요.', '…다치지만 마요. 그 말은 트레이너로서 하는 거예요.'], c: ['마지막으로 어깨 한 번만 풀어줄게. 이건 진짜 마지막.', '아프면 다른 트레이너한테 가. 나한테 오면 나 또 흔들려.'] },
  ella: { p: ['Oh. Okay. 통역할 때 어색하지 않게 노력할게요.', 'No hard feelings. …진짜예요.'], c: ['I knew this would happen. 근데 막상 들으니까 영어도 한국어도 안 나와.', 'Take care. 할머니한테는 내가 잘 말해 둘게.'] },
};

// ===== 돈 쓰는 곳: 전담 스태프(연봉) / 개인 시설(1회) / 기부·효도 =====
const STAFF = [
  { id: 'trainer', name: '전담 트레이너', fee: 200000000, desc: '매주 피로 회복 +4' },
  { id: 'nutri', name: '전담 영양사', fee: 100000000, desc: '부상 위험 절반 · 노화 속도 20% 감소' },
  { id: 'mental', name: '멘탈 코치', fee: 150000000, desc: '매주 멘탈 +1.5' },
  { id: 'analyst', name: '개인 데이터 분석가', fee: 300000000, desc: '모든 훈련 효과 1.1배' },
  { id: 'pr', name: '홍보 매니저', fee: 200000000, desc: '매주 인기 +0.3 · 광고 수입 1.3배' },
];
const FACILITIES = [
  { id: 'gym', name: '집 안 개인 훈련장', price: 800000000, desc: '훈련 효과 1.06배 (영구)' },
  { id: 'recovery', name: '회복 센터 (산소 캡슐, 냉온탕)', price: 500000000, desc: '휴식 회복 +10 · 매주 피로 회복 +2 (영구)' },
  { id: 'lab', name: '개인 배팅·피칭 랩', price: 1500000000, desc: '훈련 효과 1.08배 (영구)' },
];
const GIVING = [
  { id: 'don1', name: '사랑의 연탄 기부', cost: 100000000, fame: 2, mental: 3, desc: '인기 +2 · 멘탈 +3', donate: true },
  { id: 'don5', name: '소아암 환아 치료비 기부', cost: 500000000, fame: 6, mental: 6, desc: '인기 +6 · 멘탈 +6', donate: true },
  { id: 'don20', name: '유소년 야구 재단 설립', cost: 2000000000, fame: 15, mental: 10, desc: '인기 +15 · 멘탈 +10', donate: true },
  { id: 'alma', name: '모교 야구부 장비 후원', cost: 300000000, fame: 3, mental: 5, desc: '인기 +3 · 멘탈 +5 · 1년에 한 번', yearly: true },
  { id: 'parents', name: '부모님께 집 선물', cost: 1000000000, fame: 2, mental: 25, desc: '멘탈 +25 · 평생 한 번', once: true },
  { id: 'watch', name: '명품 시계 컬렉션', cost: 300000000, fame: 3, mental: 2, desc: '인기 +3 · 평생 한 번', once: true },
];

// ===== 집·차 구매 후 그녀들의 반응 (p: 연인 전, c: 연인 이상) =====
const OWN_TALK = {
  car: {
    p: { q: '새 차 뽑았다면서요? 기사 봤어요. 저도 한 번 태워줄 거죠?', a: [['다음 주에 드라이브 가요. 조수석 비워둘게요', '진짜요? 조수석은 제 자리로 찜할게요.', 3], ['차보다 운전 실력이 더 좋아요', 'ㅋㅋ 그건 타 봐야 알죠.', 2], ['비싼 차라 아무나 안 태워요', '…아 그래요? 저는 아무나구나.', -1]] },
    c: { q: '새 차 샀다며? 나보다 먼저 태운 사람 있으면 혼난다.', a: [['조수석은 처음부터 네 자리야', '그럼 시트 각도도 나한테 맞춰놨지?', 3], ['오늘 밤 드라이브 갈래?', '창문 열고 한강 가자. 아니, 창문 닫고.', 3], ['아직 아무도 안 태웠어. 엄마 빼고', '어머님은 인정. 다음은 나야.', 2]] },
  },
  house: {
    p: { q: '이사했다면서요? 집들이 안 해요?', a: [['첫 손님으로 초대할게요', '정말요? 그럼 집들이 선물 고민해야겠다.', 3], ['아직 짐 정리 중이에요', '정리 도와줄까요? 저 정리 잘해요.', 2], ['집들이는 귀찮아서요', '에이, 구경하고 싶었는데.', 0]] },
    c: { q: '새 집 현관 비밀번호, 나한테도 알려줄 거지?', a: [['이미 네 생일로 해놨어', '…진짜? 그거 반칙이야. 오늘 바로 갈래.', 3], ['칫솔도 하나 더 사뒀어', '그럼 잠옷도 갖다 놓을게. 한 벌만. 아니 두 벌.', 3], ['그건 좀 생각해 볼게', '생각할 게 뭐가 있어. 서운하다.', -1]] },
  },
};
DATE_PLACES.splice(DATE_PLACES.findIndex((p) => p.id === 'night'), 0, { id: 'myhome', name: '우리 집 데이트', cost: 100000, aff: 7, cond: 8, needHouse: 2 });
DATE_TALK.myhome = { q: '와, 집 진짜 좋다. 오늘은 밖에 안 나가도 되겠는데?', a: [['배달 시키고 영화 보자', '좋아. 소파에 딱 붙어서.', 3], ['내가 요리해 줄게', '진짜? 앞치마 입은 모습 사진 찍어도 돼?', 3], ['청소 좀 도와줄래?', '…나 가정부로 부른 거야?', -1]] };
DATE_TALK_P.myhome = { q: '와, 집 진짜 넓네요. 구경해도 돼요?', a: [['편하게 둘러봐요. 제일 좋은 방은 테라스예요', '우와, 야경 끝내준다. 여기서 매일 이걸 봐요?', 3], ['제가 커피 내려줄게요', '바리스타 실력 보겠어요. 기대할게요.', 2], ['너무 오래 있진 마요', '…아 네. 금방 갈게요.', -1]] };

// Optional real-world display labels (original release snapshot).
const REAL_KBO_TEAMS = [
  { id: 'LG',  name: 'LG 트윈스',     short: 'LG', c1: '#c30452', c2: '#1a1a1a', park: '잠실야구장' },
  { id: 'OB',  name: '두산 베어스',   short: '두산', c1: '#131230', c2: '#ed1c24', park: '잠실야구장' },
  { id: 'SSG', name: 'SSG 랜더스',    short: 'SSG', c1: '#ce0e2d', c2: '#ffb81c', park: '인천SSG랜더스필드' },
  { id: 'KW',  name: '키움 히어로즈', short: '키움', c1: '#820024', c2: '#b07f4a', park: '고척스카이돔' },
  { id: 'KT',  name: 'KT 위즈',       short: 'KT', c1: '#1a1a1a', c2: '#eb1c24', park: '수원KT위즈파크' },
  { id: 'SS',  name: '삼성 라이온즈', short: '삼성', c1: '#074ca1', c2: '#c9d3df', park: '대구삼성라이온즈파크' },
  { id: 'HH',  name: '한화 이글스',   short: '한화', c1: '#ff6600', c2: '#07111f', park: '대전한화생명볼파크' },
  { id: 'LT',  name: '롯데 자이언츠', short: '롯데', c1: '#041e42', c2: '#d00f31', park: '사직야구장' },
  { id: 'HT',  name: 'KIA 타이거즈',  short: 'KIA', c1: '#ea0029', c2: '#06141f', park: '광주기아챔피언스필드' },
  { id: 'NC',  name: 'NC 다이노스',   short: 'NC', c1: '#315288', c2: '#c7a079', park: '창원NC파크' },
];
const REAL_MLB_TEAMS = [
  { id: 'NYY', name: '뉴욕 양키스', c1: '#0c2340', c2: '#c4ced4', park: '양키 스타디움', lg: 'AL' },
  { id: 'BOS', name: '보스턴 레드삭스', c1: '#bd3039', c2: '#0c2340', park: '펜웨이 파크', lg: 'AL' },
  { id: 'TOR', name: '토론토 블루제이스', c1: '#134a8e', c2: '#e8291c', park: '로저스 센터', lg: 'AL' },
  { id: 'TB',  name: '탬파베이 레이스', c1: '#092c5c', c2: '#8fbce6', park: '트로피카나 필드', lg: 'AL' },
  { id: 'BAL', name: '볼티모어 오리올스', c1: '#df4601', c2: '#1a1a1a', park: '캠든 야즈', lg: 'AL' },
  { id: 'CLE', name: '클리블랜드 가디언스', c1: '#00385d', c2: '#e50022', park: '프로그레시브 필드', lg: 'AL' },
  { id: 'MIN', name: '미네소타 트윈스', c1: '#002b5c', c2: '#d31145', park: '타깃 필드', lg: 'AL' },
  { id: 'DET', name: '디트로이트 타이거스', c1: '#0c2340', c2: '#fa4616', park: '코메리카 파크', lg: 'AL' },
  { id: 'KC',  name: '캔자스시티 로열스', c1: '#004687', c2: '#bd9b60', park: '카우프먼 스타디움', lg: 'AL' },
  { id: 'CWS', name: '시카고 화이트삭스', c1: '#27251f', c2: '#c4ced4', park: '레이트 필드', lg: 'AL' },
  { id: 'HOU', name: '휴스턴 애스트로스', c1: '#002d62', c2: '#eb6e1f', park: '다이킨 파크', lg: 'AL' },
  { id: 'SEA', name: '시애틀 매리너스', c1: '#0c2c56', c2: '#00a19b', park: 'T-모바일 파크', lg: 'AL' },
  { id: 'TEX', name: '텍사스 레인저스', c1: '#003278', c2: '#c0111f', park: '글로브 라이프 필드', lg: 'AL' },
  { id: 'LAA', name: 'LA 에인절스', c1: '#ba0021', c2: '#003263', park: '에인절 스타디움', lg: 'AL' },
  { id: 'ATH', name: '애슬레틱스', c1: '#003831', c2: '#efb21e', park: '서터 헬스 파크', lg: 'AL' },
  { id: 'NYM', name: '뉴욕 메츠', c1: '#002d72', c2: '#ff5910', park: '시티 필드', lg: 'NL' },
  { id: 'ATL', name: '애틀랜타 브레이브스', c1: '#13274f', c2: '#ce1141', park: '트루이스트 파크', lg: 'NL' },
  { id: 'PHI', name: '필라델피아 필리스', c1: '#e81828', c2: '#002d72', park: '시티즌스 뱅크 파크', lg: 'NL' },
  { id: 'MIA', name: '마이애미 말린스', c1: '#00a3e0', c2: '#ef3340', park: '론디포 파크', lg: 'NL' },
  { id: 'WSH', name: '워싱턴 내셔널스', c1: '#ab0003', c2: '#14225a', park: '내셔널스 파크', lg: 'NL' },
  { id: 'CHC', name: '시카고 컵스', c1: '#0e3386', c2: '#cc3433', park: '리글리 필드', lg: 'NL' },
  { id: 'MIL', name: '밀워키 브루어스', c1: '#12284b', c2: '#ffc52f', park: '아메리칸 패밀리 필드', lg: 'NL' },
  { id: 'STL', name: '세인트루이스 카디널스', c1: '#c41e3a', c2: '#0c2340', park: '부시 스타디움', lg: 'NL' },
  { id: 'CIN', name: '신시내티 레즈', c1: '#c6011f', c2: '#1a1a1a', park: '그레이트 아메리칸 볼파크', lg: 'NL' },
  { id: 'PIT', name: '피츠버그 파이리츠', c1: '#27251f', c2: '#fdb827', park: 'PNC 파크', lg: 'NL' },
  { id: 'LAD', name: 'LA 다저스', c1: '#005a9c', c2: '#ef3e42', park: '다저 스타디움', lg: 'NL' },
  { id: 'SD',  name: '샌디에이고 파드리스', c1: '#2f241d', c2: '#ffc425', park: '펫코 파크', lg: 'NL' },
  { id: 'SF',  name: '샌프란시스코 자이언츠', c1: '#fd5a1e', c2: '#27251f', park: '오라클 파크', lg: 'NL' },
  { id: 'ARI', name: '애리조나 다이아몬드백스', c1: '#a71930', c2: '#e3d4ad', park: '체이스 필드', lg: 'NL' },
  { id: 'COL', name: '콜로라도 로키스', c1: '#33006f', c2: '#c4ced4', park: '쿠어스 필드', lg: 'NL' },
];
const REAL_SCHOOLS = [
  { name: '덕수고', region: '서울', str: 78, c1: '#1d3f8f', c2: '#f2c230' },
  { name: '서울고', region: '서울', str: 72, c1: '#1f4e9c', c2: '#ffffff' },
  { name: '장충고', region: '서울', str: 74, c1: '#0d5c3a', c2: '#f2c230' },
  { name: '휘문고', region: '서울', str: 70, c1: '#5a1f8f', c2: '#ffffff' },
  { name: '충암고', region: '서울', str: 73, c1: '#0e3c7a', c2: '#e8463c' },
  { name: '배재고', region: '서울', str: 65, c1: '#7a1f2b', c2: '#ffffff' },
  { name: '신일고', region: '서울', str: 66, c1: '#1f6b9c', c2: '#ffffff' },
  { name: '선린인터넷고', region: '서울', str: 68, c1: '#123a6b', c2: '#7fd1ff' },
  { name: '경기고', region: '서울', str: 64, c1: '#2b2b2b', c2: '#d9b44a' },
  { name: '유신고', region: '경기', str: 77, c1: '#0a2f6b', c2: '#e8463c' },
  { name: '야탑고', region: '경기', str: 69, c1: '#14507a', c2: '#ffffff' },
  { name: '인천고', region: '인천', str: 71, c1: '#16336b', c2: '#ffffff' },
  { name: '동산고', region: '인천', str: 67, c1: '#2e7d32', c2: '#ffffff' },
  { name: '북일고', region: '충남', str: 76, c1: '#e8761c', c2: '#1a1a1a' },
  { name: '세광고', region: '충북', str: 66, c1: '#1b5e9c', c2: '#ffffff' },
  { name: '대전고', region: '대전', str: 64, c1: '#16336b', c2: '#f2c230' },
  { name: '대구고', region: '대구', str: 75, c1: '#0a3c7a', c2: '#e8463c' },
  { name: '경북고', region: '대구', str: 72, c1: '#123a8a', c2: '#ffffff' },
  { name: '상원고', region: '대구', str: 68, c1: '#7a1f2b', c2: '#ffffff' },
  { name: '경남고', region: '부산', str: 74, c1: '#16336b', c2: '#ffffff' },
  { name: '부산고', region: '부산', str: 70, c1: '#0e5a8a', c2: '#ffffff' },
  { name: '마산용마고', region: '경남', str: 71, c1: '#16336b', c2: '#e8463c' },
  { name: '광주제일고', region: '광주', str: 73, c1: '#0b3d91', c2: '#ffffff' },
  { name: '동성고', region: '광주', str: 67, c1: '#a01c1c', c2: '#ffffff' },
  { name: '강릉고', region: '강원', str: 72, c1: '#123a6b', c2: '#60c8f0' },
  { name: '전주고', region: '전북', str: 69, c1: '#0f4c81', c2: '#ffffff' },
  { name: '군산상일고', region: '전북', str: 63, c1: '#8a1c1c', c2: '#ffffff' },
];
const REAL_UNIVS = [
  { name: '연세대', region: '서울', str: 74, c1: '#003876', c2: '#ffffff' },
  { name: '고려대', region: '서울', str: 74, c1: '#8b0029', c2: '#ffffff' },
  { name: '성균관대', region: '서울', str: 72, c1: '#1d7a3a', c2: '#f2c230' },
  { name: '한양대', region: '서울', str: 71, c1: '#0e4a84', c2: '#ffffff' },
  { name: '동국대', region: '서울', str: 70, c1: '#e8761c', c2: '#ffffff' },
  { name: '중앙대', region: '서울', str: 68, c1: '#1b5fae', c2: '#e8463c' },
  { name: '단국대', region: '경기', str: 69, c1: '#003f8a', c2: '#ffffff' },
  { name: '건국대', region: '서울', str: 67, c1: '#036b3f', c2: '#ffffff' },
  { name: '경희대', region: '서울', str: 66, c1: '#8b1a2a', c2: '#ffffff' },
  { name: '홍익대', region: '서울', str: 66, c1: '#1f2a6b', c2: '#ffffff' },
  { name: '동아대', region: '부산', str: 66, c1: '#1e3c72', c2: '#ffffff' },
  { name: '인하대', region: '인천', str: 65, c1: '#00427a', c2: '#7fd1ff' },
  { name: '원광대', region: '전북', str: 64, c1: '#2d5aa0', c2: '#ffffff' },
];
const REAL_INDY_TEAMS = [
  { id: 'I_YC', name: '연천 미라클', short: '연천', c1: '#0b5ea8', c2: '#f2c230', park: '연천 베이스볼파크' },
  { id: 'I_PJ', name: '파주 챌린저스', short: '파주', c1: '#2b2b2b', c2: '#e8463c', park: '파주 구장' },
  { id: 'I_SN', name: '성남 맥파이스', short: '성남', c1: '#203a6b', c2: '#ffffff', park: '성남 탄천구장' },
  { id: 'I_SW', name: '수원 파인이그스', short: '수원', c1: '#2e7d32', c2: '#ffffff', park: '수원 구장' },
  { id: 'I_GP', name: '가평 웨일스', short: '가평', c1: '#1b75bb', c2: '#ffffff', park: '가평 구장' },
];

const NAME_GROUPS = [[KBO_TEAMS,REAL_KBO_TEAMS],[MLB_TEAMS,REAL_MLB_TEAMS],[SCHOOLS,REAL_SCHOOLS],[UNIVS,REAL_UNIVS],[INDY_TEAMS,REAL_INDY_TEAMS]].map(([live,real])=>({live,real,fiction:live.map(x=>({...x}))}));
function nameMode(key) { try {return localStorage.getItem('baseballLife.names.'+key)==='real'?'real':'fiction';}catch(e){return 'fiction';} }
function setNameMode(key, mode) { if(!['teams','players'].includes(key)||!['real','fiction'].includes(mode))return;try{localStorage.setItem('baseballLife.names.'+key,mode);}catch(e){} if(key==='teams')applyNameMode(mode); }
function applyNameMode(mode=nameMode('teams')) { for(const g of NAME_GROUPS)g.live.forEach((t,i)=>Object.assign(t,mode==='real'?(t.id?g.real.find(r=>r.id===t.id):g.real[i]):g.fiction[i])); }
applyNameMode();
