/* 내 스타일 설정 파일: 이름, 계정, 색, 글꼴, 예시 문구를 여기서만 바꾸면 됩니다. */
(function (root) {
  const config = {
    appName: '한장한장',
    tagline: '글을 붙여 넣으면 카드뉴스가 됩니다',
    handle: '@my_account',
    defaultPalette: 'berry',
    defaultFont: 'auto',
    defaultRatio: '4:5',
    defaultDesign: 'fold',

    // bg 배경 · ink 글자 · accent 강조 · stage 편집 화면의 바탕
    palettes: {
      berry:  { name: '딸기우유', bg: '#FFC9D6', ink: '#5A0F26', accent: '#DB1640', stage: '#8C2145' },
      sky:    { name: '맑은 날',  bg: '#BFE0FF', ink: '#0C2340', accent: '#E5341F', stage: '#174A7C' },
      citrus: { name: '귤껍질',  bg: '#FF8A3D', ink: '#2B1206', accent: '#FFF0B8', stage: '#8A3507' },
      pine:   { name: '솔숲',    bg: '#0F4A3C', ink: '#F1F7E4', accent: '#FFB59E', stage: '#0A3329' },
      paper:  { name: '흰 종이', bg: '#FFFFFF', ink: '#141414', accent: '#1F5BFF', stage: '#2B2F3A' },
      night:  { name: '밤',      bg: '#1B1B1F', ink: '#FFFFFF', accent: '#FF9DB8', stage: '#38383F' },
      lemon:  { name: '레몬',    bg: '#FFE14D', ink: '#2A2300', accent: '#E0452B', stage: '#6B5A00' },
      lilac:  { name: '라일락',  bg: '#D9CCFF', ink: '#2A1760', accent: '#F0532D', stage: '#4B3494' },
      mint:   { name: '박하',    bg: '#B5F0DA', ink: '#07382C', accent: '#D6336C', stage: '#14604C' },
      brick:  { name: '벽돌',    bg: '#B5341C', ink: '#FFF1E3', accent: '#FFD166', stage: '#6E1C0D' },
      denim:  { name: '청바지',  bg: '#24498F', ink: '#F3F6FF', accent: '#FFD84A', stage: '#152C5A' },
      stone:  { name: '조약돌',  bg: '#D8D5CE', ink: '#26231F', accent: '#0B7A75', stage: '#4A463F' }
    },

    // Google Fonts 이름. 새 글꼴을 넣으면 index.html의 글꼴 주소에도 추가하세요.
    fonts: {
      auto: { name: '디자인에 맞춤', auto: true },
      gothic: { name: '단정한 고딕', title: 'IBM Plex Sans KR', titleWeight: 700, body: 'IBM Plex Sans KR' },
      poster: { name: '굵은 포스터', title: 'Black Han Sans', titleWeight: 400, body: 'IBM Plex Sans KR' },
      myeongjo: { name: '또렷한 명조', title: 'Hahmlet', titleWeight: 700, body: 'Hahmlet' },
      batang: { name: '부드러운 바탕', title: 'Gowun Batang', titleWeight: 700, body: 'Gowun Batang' }
    },

    closing: { title: '도움이 됐다면 저장해 두세요', body: '다음 이야기도 곧 올릴게요.' },

// 랜딩의 큰 제목과 설명
    hero: { title: '쓰던 글 그대로,\n넘겨 보는 카드로', body: '글을 붙여 넣고, 옷을 고르고, 눌러서 고치면 끝.' },

    // '만드는 장면'에 나오는 글
    demo: `[퇴근길] 집까지 *12분만* 걸어 보기
오늘은 한 정거장 먼저

왜 하필 12분일까요?
노래 세 곡이면 끝나는 거리예요. *운동이라고 부르지 않아도* 되니까 내일도 할 수 있어요.

걷기 전에 챙길 것
- 끈이 풀리지 않는 신발
- 한쪽만 끼운 이어폰
- 가벼운 가방

길이 심심할 때
간판 이름을 하나씩 읽어 보세요. 매일 지나던 길에 *모르던 가게*가 꼭 있어요.

> 집에 늦게 도착한 게 아니라, *저녁을 먼저 시작한* 거예요.`,

    // 시작 화면의 예시 주제. text는 README의 '글 쓰는 규칙'을 따릅니다.
    topics: [
      { name: '생활 습관', palette: 'berry', design: 'mosaic', text: `[생활 습관] 하루 10분, *책상이 달라지는* 정리 습관
퇴근 전에 딱 한 번만

왜 자꾸 어질러질까요?
물건이 많아서가 아니라 *돌아갈 자리*가 없어서예요. 자리를 먼저 정하면 치우는 시간이 짧아집니다.

10분 순서
- 컵과 쓰레기부터 치우기
- 종이는 한 곳에 모으기
- 내일 쓸 것만 꺼내 두기

> 다 치우려 하지 말고, 내일 아침의 나를 위해 *한 칸만* 비워 두세요.` },
      { name: '가게 공지', palette: 'citrus', design: 'poster', text: `[안내] 이번 주 *목요일은* 쉬어 갑니다
금요일 아침에 다시 만나요

쉬는 동안에는
- 전화 대신 메시지로 받아요
- 예약 변경은 금요일부터 가능해요
- 택배는 하루 늦게 출발해요

왜 쉬나요?
오래된 바닥을 고칩니다. 돌아오시는 날에는 *덜 미끄럽고 더 밝은* 가게로 맞이할게요.` },
      { name: '모임 모집', palette: 'sky', design: 'vertical', text: `[모집] 토요일 아침, *같이 걷는* 사람들
천천히 5km, 말은 해도 되고 안 해도 돼요

이런 분을 기다려요
- 주말을 일찍 시작하고 싶은 분
- 혼자 걷기는 심심한 분
- 새로운 동네가 궁금한 분

준비물은 두 가지
편한 신발과 물 한 병이면 충분해요. 비가 오면 *다음 주로* 미룹니다.` },
      { name: '제품 소개', palette: 'pine', design: 'window', text: `[새로 나왔어요] 가방 속에서 *새지 않는* 도시락통
국물 반찬도 걱정 없이

세 군데를 바꿨어요
- 뚜껑 안쪽에 고무 테두리
- 한 손으로 여는 손잡이
- 칸막이는 따로 빼서 세척

> 뒤집어 들고 뛰어도 *가방은 그대로*였으면 했어요.` },
      { name: '책 기록', palette: 'lilac', design: 'paper', text: `[읽은 것] 한 달에 한 권, *끝까지 읽는* 방법
속도보다 자리를 정하기

책을 펼치는 곳을 정해요
침대 옆, 식탁 끝, 지하철 문 옆. 장소가 정해지면 *시작이 쉬워집니다*.

기록은 세 줄이면 충분해요
- 기억하고 싶은 장면
- 동의하지 않는 부분
- 누구에게 권할지` },
      { name: '일의 요령', palette: 'lemon', design: 'check', text: `[일의 요령] 회의가 *30분 안에* 끝나는 준비
시작 전에 정할 것 세 가지

먼저 적어 두세요
- 오늘 정할 것 한 가지
- 꼭 필요한 사람
- 끝나는 시간

끝나기 5분 전
누가, 무엇을, 언제까지 할지 *소리 내어* 확인하세요. 기억은 사람마다 다르게 남습니다.` }
    ]
  };
  if (typeof module !== 'undefined') module.exports = config;
  else root.STYLE = config;
})(this);
