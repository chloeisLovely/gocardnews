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

    // bg 배경 · to 그라데이션의 끝 색(선택) · ink 글자 · accent 강조 · pop 곁들임 색
    // 화면 바탕과 단추 색은 여기서 자동으로 만들어집니다.
    palettes: {
      // 파스텔
      berry: { mood: '파스텔', name: '딸기우유', bg: '#FFD3DE', ink: '#5A0F26', accent: '#E8486F', pop: '#BFE6D8' },
      sky: { mood: '파스텔', name: '맑은 날', bg: '#BFE0FF', ink: '#0C2340', accent: '#E5341F', pop: '#FFE58A' },
      lilac: { mood: '파스텔', name: '라일락', bg: '#DDD2FF', ink: '#2A1760', accent: '#7A4DF0', pop: '#FFE38A' },
      mint: { mood: '파스텔', name: '박하', bg: '#BFF2DF', ink: '#07382C', accent: '#E8503F', pop: '#FFE08A' },
      butter: { mood: '파스텔', name: '버터', bg: '#FFF0B5', ink: '#3D2C00', accent: '#2F6BD8', pop: '#FFB8C9' },
      apricot: { mood: '파스텔', name: '살구', bg: '#FFDCC2', ink: '#4A1E08', accent: '#1F7F70', pop: '#C9D4FF' },

      // 선명하게
      citrus: { mood: '선명하게', name: '귤껍질', bg: '#FF8A3D', ink: '#2B1206', accent: '#2438C9', pop: '#FFE14D' },
      lemon: { mood: '선명하게', name: '레몬', bg: '#FFE14D', ink: '#2A2300', accent: '#E0452B', pop: '#2BB3A3' },
      cobalt: { mood: '선명하게', name: '코발트', bg: '#2340E8', ink: '#FFFFFF', accent: '#FFD43B', pop: '#FF8FC2' },
      gum: { mood: '선명하게', name: '풍선껌', bg: '#FF6FAA', ink: '#2B0016', accent: '#3D2BD6', pop: '#FFF27A' },
      lime: { mood: '선명하게', name: '라임', bg: '#B9F04A', ink: '#16290A', accent: '#7A2BF0', pop: '#FF8FC7' },
      tomato: { mood: '선명하게', name: '토마토', bg: '#C92A17', ink: '#FFF6EC', accent: '#FFC83D', pop: '#8FD6FF' },

      // 자연
      pine: { mood: '자연', name: '솔숲', bg: '#0F4A3C', ink: '#F1F7E4', accent: '#FFB59E', pop: '#F6D860' },
      leaf: { mood: '자연', name: '새잎', bg: '#D3E8B0', ink: '#1E3A12', accent: '#D94F26', pop: '#FFE08A' },
      olive: { mood: '자연', name: '올리브', bg: '#5C6430', ink: '#FFFBE8', accent: '#F2B45A', pop: '#D9E3A8' },
      sea: { mood: '자연', name: '바다', bg: '#0B6478', ink: '#F0FDFF', accent: '#FFB199', pop: '#FFE9A8' },
      clay: { mood: '자연', name: '흙', bg: '#EBC3A0', ink: '#3A1B0C', accent: '#9C3518', pop: '#2F6B5E' },
      brick: { mood: '자연', name: '벽돌', bg: '#B5341C', ink: '#FFF1E3', accent: '#FFD166', pop: '#F7B7A3' },

      // 깊은 밤
      night: { mood: '깊은 밤', name: '밤', bg: '#1B1B1F', ink: '#FFFFFF', accent: '#FF9DB8', pop: '#8EE3D0' },
      denim: { mood: '깊은 밤', name: '청바지', bg: '#24498F', ink: '#F3F6FF', accent: '#FFD84A', pop: '#FF9E80' },
      wine: { mood: '깊은 밤', name: '포도주', bg: '#4A1030', ink: '#FFE9EF', accent: '#FF8A5C', pop: '#C9A7FF' },
      forest: { mood: '깊은 밤', name: '깊은 숲', bg: '#10302A', ink: '#EAF7E6', accent: '#C8F06A', pop: '#FF9E7A' },
      indigo: { mood: '깊은 밤', name: '남보라', bg: '#2A1D66', ink: '#F1EDFF', accent: '#5FE0D0', pop: '#FFB36B' },
      cocoa: { mood: '깊은 밤', name: '코코아', bg: '#3B1F18', ink: '#FFF0E0', accent: '#FFB347', pop: '#8FC7E8' },

      // 무채색에 한 방울
      paper: { mood: '무채색에 한 방울', name: '흰 종이', bg: '#FFFFFF', ink: '#141414', accent: '#1F5BFF', pop: '#FFE14D' },
      stone: { mood: '무채색에 한 방울', name: '조약돌', bg: '#D8D5CE', ink: '#26231F', accent: '#0B7A75', pop: '#FF8A5C' },
      ash: { mood: '무채색에 한 방울', name: '재', bg: '#EDEDED', ink: '#1A1A1A', accent: '#F03E1F', pop: '#BDBDBD' },
      graphite: { mood: '무채색에 한 방울', name: '흑연', bg: '#3A3D42', ink: '#FFFFFF', accent: '#D6F54A', pop: '#A9B0BA' },
      snow: { mood: '무채색에 한 방울', name: '눈', bg: '#F3F7FC', ink: '#1D2733', accent: '#E8408A', pop: '#BFD9FF' },
      news: { mood: '무채색에 한 방울', name: '갱지', bg: '#E9E4D8', ink: '#1F1D1A', accent: '#C9203A', pop: '#9FC2B0' },

      // 그라데이션
      sunset: { mood: '그라데이션', name: '노을', bg: '#FFC2A8', to: '#FF8FBC', ink: '#3B0A2A', accent: '#5B2BD9', pop: '#FFE9A8' },
      dawn: { mood: '그라데이션', name: '새벽', bg: '#B8C6FF', to: '#FFD1E8', ink: '#221A5C', accent: '#D8401A', pop: '#FFF3B0' },
      aurora: { mood: '그라데이션', name: '오로라', bg: '#B6F5D8', to: '#8FD3FF', ink: '#062F45', accent: '#D02A70', pop: '#FFF1A1' },
      soda: { mood: '그라데이션', name: '레모네이드', bg: '#FFF08A', to: '#FFB86B', ink: '#3B1D00', accent: '#D02A60', pop: '#9BE3D0' },
      deep: { mood: '그라데이션', name: '심해', bg: '#123C7A', to: '#0A6E78', ink: '#F2FDFF', accent: '#FFD166', pop: '#FF9BB3' },
      galaxy: { mood: '그라데이션', name: '은하수', bg: '#2B1055', to: '#8A2C7C', ink: '#FFF2FF', accent: '#7CF0E0', pop: '#FFC56E' }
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
    hero: { title: '하고 싶은 말,\n예쁘게 입혀 드릴게요', body: '한 줄만 써 보세요. 카드 열두 장이 바로 따라 입어요.' },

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
      { name: '생활 습관', palette: 'mint', design: 'mosaic', text: `[생활 습관] 하루 10분, *책상이 달라지는* 정리 습관
퇴근 전에 딱 한 번만

왜 자꾸 어질러질까요?
물건이 많아서가 아니라 *돌아갈 자리*가 없어서예요. 자리를 먼저 정하면 치우는 시간이 짧아집니다.

10분 순서
- 컵과 쓰레기부터 치우기
- 종이는 한 곳에 모으기
- 내일 쓸 것만 꺼내 두기

> 다 치우려 하지 말고, 내일 아침의 나를 위해 *한 칸만* 비워 두세요.` },
      { name: '가게 공지', palette: 'tomato', design: 'poster', text: `[안내] 이번 주 *목요일은* 쉬어 갑니다
금요일 아침에 다시 만나요

쉬는 동안에는
- 전화 대신 메시지로 받아요
- 예약 변경은 금요일부터 가능해요
- 택배는 하루 늦게 출발해요

왜 쉬나요?
오래된 바닥을 고칩니다. 돌아오시는 날에는 *덜 미끄럽고 더 밝은* 가게로 맞이할게요.` },
      { name: '모임 모집', palette: 'dawn', design: 'vertical', text: `[모집] 토요일 아침, *같이 걷는* 사람들
천천히 5km, 말은 해도 되고 안 해도 돼요

이런 분을 기다려요
- 주말을 일찍 시작하고 싶은 분
- 혼자 걷기는 심심한 분
- 새로운 동네가 궁금한 분

준비물은 두 가지
편한 신발과 물 한 병이면 충분해요. 비가 오면 *다음 주로* 미룹니다.` },
      { name: '제품 소개', palette: 'cobalt', design: 'window', text: `[새로 나왔어요] 가방 속에서 *새지 않는* 도시락통
국물 반찬도 걱정 없이

세 군데를 바꿨어요
- 뚜껑 안쪽에 고무 테두리
- 한 손으로 여는 손잡이
- 칸막이는 따로 빼서 세척

> 뒤집어 들고 뛰어도 *가방은 그대로*였으면 했어요.` },
      { name: '책 기록', palette: 'butter', design: 'paper', text: `[읽은 것] 한 달에 한 권, *끝까지 읽는* 방법
속도보다 자리를 정하기

책을 펼치는 곳을 정해요
침대 옆, 식탁 끝, 지하철 문 옆. 장소가 정해지면 *시작이 쉬워집니다*.

기록은 세 줄이면 충분해요
- 기억하고 싶은 장면
- 동의하지 않는 부분
- 누구에게 권할지` },
      { name: '일의 요령', palette: 'gum', design: 'check', text: `[일의 요령] 회의가 *30분 안에* 끝나는 준비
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
