/* 선정 비서실 — 처음 열었을 때 채워 두는 기본 데이터
   ------------------------------------------------------------------
   앱을 처음 열면 이 데이터가 localStorage 에 복사되고,
   그 뒤로는 사용자가 추가·체크·삭제한 내용이 그대로 남습니다.
   ------------------------------------------------------------------ */
window.SOSeed = {
  schedules: [
    { id: 's01', date: '2026-11-30', time: '13:50', title: '비대면 서울창일초', short: '서울창일초 13:50', cat: 'lecture', note: '오후 1시 50분 비대면 강의', done: false },
    { id: 's19', date: '2026-12-01', time: '09:00', title: '건강검진 예약 변경 전화 (12/7 또는 12/11)', short: '건강검진 변경 전화 09:00', cat: 'personal', note: '12/14 예정 건강검진을 12/7(월)이나 12/11(금)로 변경 전화하기', done: false },
    { id: 's02', date: '2026-12-01', time: '14:00', endTime: '16:00', title: '평택 디지털안전지도사 11회 북부', short: '평택 11회 북부', cat: 'lecture', note: '', done: false },
    { id: 's03', date: '2026-12-02', time: '14:00', endTime: '16:00', title: '평택 디지털안전지도사 11회 남부', short: '평택 11회 남부', cat: 'lecture', note: '', done: false },
    { id: 's04', date: '2026-12-03', time: '11:00', title: '미용실', short: '미용실 11:00', cat: 'personal', note: '', done: false },
    { id: 's05', date: '2026-12-04', allDay: true, title: '석진생일', short: '석진생일', cat: 'family', note: '', done: false },
    { id: 's06', date: '2026-12-08', time: '14:00', endTime: '16:00', title: '평택 디지털안전지도사 12회 북부', short: '평택 12회 북부', cat: 'lecture', note: '', done: false },
    { id: 's07', date: '2026-12-09', time: '14:00', endTime: '16:00', title: '평택 디지털안전지도사 12회 남부', short: '평택 12회 남부', cat: 'lecture', note: '', done: false },
    { id: 's08', date: '2026-12-10', allDay: true, title: '찐혬문란', short: '찐혬문란', cat: 'personal', note: '시각 미정', done: false },
    { id: 's09', date: '2026-12-11', allDay: true, title: '남편생일', short: '남편생일', cat: 'family', note: '', done: false },
    { id: 's10', date: '2026-12-14', time: '09:00', timeLabel: '오전', title: '건강검진', short: '건강검진 (오전)', cat: 'personal', note: '정확한 시각 확인 필요 · 금식 준비', done: false },
    { id: 's11', date: '2026-12-15', endDate: '2026-12-17', allDay: true, title: '나은 시험', short: '나은 시험 12/15~17', cat: 'family', note: '12월 15일 ~ 17일', done: false },
    { id: 's12', date: '2026-12-16', allDay: true, title: '납골당 방문', short: '납골당 방문 (엄마와)', cat: 'family', note: '12/16(수) · 어머님과 함께 · 12/17은 언니 생일이라 조용히 기억하는 날', done: false },
    { id: 's13', date: '2026-12-18', time: '16:15', title: '혁진이 정형외과', short: '혁진 정형외과 16:15', cat: 'family', note: '', done: false },
    { id: 's14', date: '2026-12-27', time: '05:00', title: '인천공항 장기주차장 예약', short: '인천공항 주차장 05:00', cat: 'travel', note: '호주 출국 45일 전 오픈 — 12/27 05:00', done: false },
    { id: 's15', date: '2026-12-31', allDay: true, title: '혁진 종업식', short: '혁진 종업식', cat: 'family', note: '', done: false },
    { id: 's16', date: '2027-01-05', allDay: true, title: '나은 종업식', short: '나은 종업식', cat: 'family', note: '', done: false },
    { id: 's17', date: '2027-02-06', allDay: true, title: '대전 다녀오기', short: '대전 다녀오기', cat: 'family', note: '엄마네', done: false },
    { id: 's18', date: '2027-02-10', endDate: '2027-02-23', allDay: true, title: '호주 여행 (멜버른·시드니)', short: '호주 여행', cat: 'travel', note: '2월 10일 ~ 23일 · BTS 콘서트', done: false }
  ],

  reminders: [
    { id: 'r5', due: '2026-12-01', time: '09:00', title: '건강검진 예약 변경 전화 (12/7 또는 12/11)', short: '건강검진 변경 전화', detail: '12/14 예정 건강검진을 12/7(월)이나 12/11(금)로 변경 전화하기', done: false },
    { id: 'r2', due: '2026-12-07', title: '건강검진 시각 확인 & 금식', short: '건강검진 시각 확인', detail: '12/14 오전 검진 — 병원에 정확한 시각을 확인하고, 전날 저녁부터 금식 준비.', done: false },
    { id: 'r3', due: '2026-12-27', time: '05:00', title: '인천공항 장기주차장 예약', short: '12/27 05:00 주차장 예약', detail: '출국 45일 전 오전 5시에 열려요. 알람 맞춰 두고 바로 예약.', done: false }
  ],

  lectureChecks: {},

  kids: [
    { id: 'k1', child: '혁진', text: '등교 준비 (안경 · 외투 · 핸드폰)', done: false },
    { id: 'k2', child: '혁진', text: '학원 가방 · 숙제 확인', done: false },
    { id: 'k3', child: '혁진', text: '저녁 21:00 샤워 · 22:00 취침', done: false },
    { id: 'k4', child: '나은', text: '12/15 시험 대비 — 오늘 복습 1과목', done: false },
    { id: 'k5', child: '나은', text: '종업식 1/5 준비물 확인', done: false }
  ],

  chores: [
    { id: 'c1', text: '남편생일(12/11) 선물 미리 보기', done: false },
    { id: 'c2', text: '납골당 방문 준비 (12/16 · 엄마와)', done: false },
    { id: 'c3', text: '건강검진 전날 금식 준비', done: false },
    { id: 'c4', text: '호주 여행 짐 목록 초안 잡기', done: false },
    { id: 'c5', text: '호주 멜버른 → 시드니 이동 비행기 예약 (2/17)', done: true }
  ],

  au: [
    { id: 'a1', text: '여권 유효기간 확인 (6개월 이상)', done: false },
    { id: 'a2', text: '호주 ETA(전자비자) 신청', done: false },
    { id: 'a3', text: '12/27 05:00 인천공항 장기주차장 예약', done: false },
    { id: 'a4', text: '멜버른 → 시드니 이동 비행기 예약 (2/17)', done: true },
    { id: 'a5', text: 'BTS 콘서트 티켓 · 좌석 확인', done: false },
    { id: 'a6', text: '여행자보험 가입', done: false },
    { id: 'a7', text: '환전 · 해외결제 카드 확인', done: false },
    { id: 'a8', text: '유심 · 로밍 준비', done: false },
    { id: 'a9', text: '상비약 · 충전기 챙기기', done: false }
  ],

  memos: [
    { id: 'm1', title: '호주 여행 메모', body: '확정된 항공권 · 숙소 · 콘서트 정보\n2/10 08:00 인천 출국 → 20:30 멜버른 도착\n숙소 2/10~11 홀리데이 인 멜버른 에어포트\n숙소 2/11~17 Stylish Apt in West Side Place (발코니 · 수영장)\nBTS 콘서트 2/12 · 2/13 멜버른 (2/12 AFPR-13308)\n2/17 14:00 멜버른 → 15:25 시드니 (버진 VA 849 · PNR URZHAL · 좌석 21A/B/C · 위탁 23kg)\n숙소 2/17~22 2BR Apt in Strathfield Sleeps 6\nBTS 콘서트 2/20 · 2/21 시드니\n2/22 21:55 시드니 출발 → 2/23 06:35 입국', createdAt: '2026-11-30T09:00:00' }
  ],

  /* 📖 KBS 한국어능력시험 공부 (2026-12-01 추가)
     교재: 에듀윌 2027 KBS 한국어능력시험 한권끝장.
     날짜별 체크 days: { '2026-12-01': true } — 매일 한 페이지라도 풀기. */
  study: {
    kbs: {
      days: {}
    }
  },

  /* 💻 디지털 — 유튜브 업로드 관리 · 디지털 노마드 (2026-11-30 추가)
     실제 채널 정보나 통계는 넣지 않습니다. 직접 적는 체크리스트·기록·메모만 둡니다. */
  digital: {
    youtube: {
      goal: '',            /* 다음 업로드 목표일 (YYYY-MM-DD) */
      log: [],             /* 업로드 기록 { id, date, title } */
      checklist: [
        { id: 'y1', text: '기획 · 대본 (주제, 한 줄 후킹)', done: false },
        { id: 'y2', text: '촬영 (조명 · 마이크 · 배경)', done: false },
        { id: 'y3', text: '편집 (컷 · 자막 · BGM)', done: false },
        { id: 'y4', text: '썸네일 · 제목 · 설명 · 태그', done: false },
        { id: 'y5', text: '업로드 · 고정 댓글 · 커뮤니티 공지', done: false }
      ],
      ideas: []
    },
    nomad: {
      prep: [
        { id: 'n1', text: '여권 유효기간 · 비자/체류 조건 확인', done: false },
        { id: 'n2', text: '노트북 · 마이크 · 카메라 장비 점검', done: false },
        { id: 'n3', text: '해외 결제 카드 · 정산 계좌 준비', done: false },
        { id: 'n4', text: '여행자보험 · 건강 준비', done: false },
        { id: 'n5', text: '장기 체류 숙소 · 코워킹 후보 정리', done: false }
      ],
      pipeline: [
        { id: 'p5', text: '쿠파스 루틴 자리잡기 (스레드 다이어트 · 하루 3회)', done: false },
        { id: 'p6', text: '네이버 오늘 클립 챌린지 주간 미션 채우기 (동영상 3+2 · 게시물 5+4)', done: false },
        { id: 'p2', text: '콘텐츠 캘린더 (월 몇 편 올릴지 정하기)', done: false },
        { id: 'p3', text: '강의 · 컨설팅 문의 받을 창구 만들기', done: false },
        { id: 'p4', text: '디지털 상품(전자책 · 템플릿) 후보 정하기', done: false }
      ],
      workspace: [
        { id: 'w1', text: '화상회의 툴 · 계정 정리 (Zoom · Meet)', done: false },
        { id: 'w2', text: '클라우드 백업 · 파일 정리 규칙', done: false },
        { id: 'w3', text: '시간대 맞춘 강의 · 미팅 일정 규칙', done: false },
        { id: 'w4', text: '인터넷 · 유심/eSIM · 백업 회선', done: false }
      ],
      memos: []
    },

    /* 🎬 네이버 오늘 클립 챌린지 (2026-12-01 추가)
       네이버 앱에서 확인한 이번 주 동영상·게시물 개수를 직접 올리고 내립니다.
       weeks 키는 그 주의 일요일 날짜(YYYY-MM-DD)입니다. weeks: { '2026-11-29': { video: 2, post: 4, memo: '' } } */
    clip: {
      weeks: {}
    },

    /* 🧵 스레드 다이어트 쿠파스 (2026-12-01 추가)
       날짜별 3회(09:00 · 13:30 · 20:00) 체크. days: { '2026-12-01': [true, false, false] } */
    coupas: {
      days: {}
    }
  }
};

/* 겨울방학 캠프 공고 (표시 전용) — 2026-11-30 1차 조사 기준.
   매일 09:30 예약 작업이 새 공고·접수 오픈을 확인하고, 바뀌면 이 목록도 함께 고칩니다. */
window.SOCamps = {
  checkedAt: '2026-11-30',
  kids: [
    {
      name: '혁진',
      tag: '초3 · 과학 · 코딩 · 로봇',
      items: [
        {
          name: '화성 유앤아이센터 겨울학기',
          badge: '12/7 오픈', tone: 'soon',
          when: '12/7 09:00 선착순',
          cost: '5만 원 + 재료비',
          note: '창의융합 사이언스 · 컴퓨터와 친구되기',
          url: 'https://hswf.or.kr/fmcs/22'
        },
        {
          name: '서울로봇인공지능과학관 라임 윈터스쿨',
          badge: '12/1 오픈', tone: 'soon',
          when: '12/1 10:00 접수 · 1/12~22',
          cost: '4~6만 원',
          note: '초1~3 로봇 · 메이킹반 · 창동역',
          url: 'https://science.seoul.go.kr/RAIM/bbsctt/list.do?key=2304100021&menuTy=sc_edu&sc_custom1=now'
        }
      ],
      waiting: ['국립과천과학관', '화성 방학탐구생활', '동탄청소년문화의집', '화성오산 공유학교', '수원 · 용인 재단']
    },
    {
      name: '나은',
      tag: '중1 · 영어 · 학습',
      items: [
        {
          name: '경기미래교육 양평캠퍼스 4기',
          badge: '접수중', tone: 'open',
          when: '2/1~5 · 중등 20명 선착순',
          cost: '경기도민 40만 원',
          note: '원어민 체험 영어 · 경기도민 대상',
          url: 'https://forms.gle/SCNmmBDiop3D2SZr6'
        },
        {
          name: '청심모티캠프',
          badge: '모집중', tone: 'open',
          when: '1/10~17 · 가평',
          cost: '160만 원 · 단기 80~100만 원',
          note: '진로 · 자기주도 학습',
          url: 'https://moticamp.co.kr/camp'
        },
        {
          name: '위캔캠프 서울대 멘토링',
          badge: '모집중', tone: 'open',
          when: '2박 3일 · 얼리버드 11/30까지',
          cost: '65만 원 (이후 75만 원)',
          note: '서울대 멘토링',
          url: 'https://www.wecancamp.net'
        }
      ],
      waiting: []
    }
  ]
};

/* 호주 여행 확정 타임라인 (표시 전용) */
window.SOAustralia = {
  departDate: '2027-02-10',
  returnDate: '2027-02-23',
  timeline: [
    { date: '2/10 (수)', time: '08:00', title: '인천공항 출국', detail: '멜버른까지 이동' },
    { date: '2/10 (수)', time: '20:30', title: '멜버른 도착', detail: '홀리데이 인 멜버른 에어포트 체크인' },
    { date: '2/11 (목)', time: '', title: '멜버른 시내 숙소 이동', detail: 'Stylish Apt in West Side Place (2/11~17)' },
    { date: '2/12 (금)', time: '', title: 'BTS 콘서트 · 멜버른 (1일차)', detail: '멜버른 공연' },
    { date: '2/13 (토)', time: '', title: 'BTS 콘서트 · 멜버른 (2일차)', detail: '멜버른 공연' },
    { date: '2/17 (수)', time: '14:00', title: '시드니로 이동 (VA 849)', detail: '14:00 MEL → 15:25 SYD · PNR URZHAL · 숙소: Strathfield 2BR Apt (2/17~22)' },
    { date: '2/18 (목)', time: '', title: '제이홉 생일', detail: '축하 메시지' },
    { date: '2/20 (토)', time: '', title: 'BTS 콘서트 · 시드니 (1일차)', detail: '시드니 공연' },
    { date: '2/21 (일)', time: '', title: 'BTS 콘서트 · 시드니 (2일차)', detail: '시드니 공연' },
    { date: '2/22 (월)', time: '21:55', title: '시드니 출발', detail: '인천으로' },
    { date: '2/23 (화)', time: '06:35', title: '인천공항 입국', detail: '여행 마무리' }
  ]
};
