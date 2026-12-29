/* 내 스타일 설정 파일: 이름, 계정, 색, 글꼴, 예시 문구를 여기서만 바꾸면 됩니다. */
(function (root) {
  const config = {
    appName: '한장한장',
    tagline: '글을 붙여 넣으면 카드뉴스가 됩니다',
    handle: '@my_account',
    defaultPalette: 'berry',
    defaultFont: 'gothic',
    defaultRatio: '4:5',

    // bg 배경 · ink 글자 · accent 강조 · stage 편집 화면의 바탕
    palettes: {
      berry:  { name: '딸기우유', bg: '#FFC9D6', ink: '#5A0F26', accent: '#DB1640', stage: '#8C2145' },
      sky:    { name: '맑은 날',  bg: '#BFE0FF', ink: '#0C2340', accent: '#E5341F', stage: '#174A7C' },
      citrus: { name: '귤껍질',  bg: '#FF8A3D', ink: '#2B1206', accent: '#FFF0B8', stage: '#8A3507' },
      pine:   { name: '솔숲',    bg: '#0F4A3C', ink: '#F1F7E4', accent: '#FFB59E', stage: '#0A3329' },
      paper:  { name: '흰 종이', bg: '#FFFFFF', ink: '#141414', accent: '#1F5BFF', stage: '#2B2F3A' },
      night:  { name: '밤',      bg: '#1B1B1F', ink: '#FFFFFF', accent: '#FF9DB8', stage: '#38383F' }
    },

    // Google Fonts 이름. 새 글꼴을 넣으면 index.html의 글꼴 주소에도 추가하세요.
    fonts: {
      gothic: { name: '단정한 고딕', title: 'IBM Plex Sans KR', titleWeight: 700, body: 'IBM Plex Sans KR' },
      poster: { name: '굵은 포스터', title: 'Black Han Sans', titleWeight: 400, body: 'IBM Plex Sans KR' },
      myeongjo: { name: '또렷한 명조', title: 'Hahmlet', titleWeight: 700, body: 'Hahmlet' },
      batang: { name: '부드러운 바탕', title: 'Gowun Batang', titleWeight: 700, body: 'Gowun Batang' }
    },

    closing: { title: '도움이 됐다면 저장해 두세요', body: '다음 이야기도 곧 올릴게요.' },

    sample: `하루 10분, 책상이 달라지는 정리 습관
퇴근 전에 딱 한 번만

왜 자꾸 어질러질까요?
물건이 많아서가 아니라 돌아갈 자리가 없어서예요. 자리를 먼저 정하면 치우는 시간이 짧아집니다.

10분 순서
- 컵과 쓰레기부터 치우기
- 종이는 한 곳에 모으기
- 내일 쓸 것만 꺼내 두기

> 다 치우려 하지 말고, 내일 아침의 나를 위해 한 칸만 비워 두세요.`
  };
  if (typeof module !== 'undefined') module.exports = config;
  else root.STYLE = config;
})(this);
