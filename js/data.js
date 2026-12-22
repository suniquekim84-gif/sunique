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

  /* 🎤 강의·업무 — 강의 일정이 없는 동안 챙기는 업무 할 일 (2026-12-15 추가)
     선정 님이 "1순위 휴대폰 사진&영상정리 / 2순위 컴퓨터 교안정리"라고 해서
     '컴퓨터 교안 정리'를 강의·업무 탭의 메인 업무 카드로 넣었습니다.
     체크·항목 추가·삭제한 내용은 이 기기에 저장됩니다. */
  works: [
    { id: 'cw1', text: '연도 · 기관 · 주제별로 교안 폴더 나누기', done: false },
    { id: 'cw2', text: '안 쓰는 구버전 교안 비우기', done: false },
    { id: 'cw3', text: '최신 교안 · 자료 백업 (USB · 클라우드)', done: false },
    { id: 'cw4', text: '다시 쓸 교안 골라 두기 (기관별 최종본)', done: false }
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

  /* ✈️🏨 2026-12-01: 항공권 · 숙소 · 콘서트 정보는 `호주·메모` 탭의 전용 카드로 옮겼습니다.
     자유 메모장은 사용자가 직접 남기는 메모만 두려고 기본 메모를 비워 둡니다.
     (시스템이 넣어 두었던 `호주 여행 메모`(m1)는 store.js 마이그레이션으로 한 번만 정리합니다) */
  memos: [],

  /* 📖 KBS 한국어능력시험 공부 (2026-12-01 추가)
     교재: 에듀윌 2027 KBS 한국어능력시험 한권끝장.
     날짜별 체크 days: { '2026-12-01': true } — 매일 한 페이지라도 풀기. */
  study: {
    kbs: {
      days: {}
    }
  },

  /* 💻 디지털 — 2026-12-15 선정 님이 정한 두 가지만 남겼습니다.
     1순위 휴대폰 사진 & 영상 정리 · 2순위 BTS · 진 유튜브 쇼츠 올리기.
     "나머지는 내가 시작할 때 그냥 하는 게 좋고"라 해서 클립 챌린지 · 쿠파스 ·
     디지털 노마드 · 유튜브 목표일 카드는 화면에서 뺐습니다(기기에 저장된 옛 값은 지우지 않음). */
  digital: {
    /* 📸 1순위 · 휴대폰 사진 & 영상 정리 */
    photos: [
      { id: 'ph1', text: '용량 큰 동영상부터 비우기 (1GB 넘는 것)', done: false },
      { id: 'ph2', text: '스크린샷 · 중복 사진 정리', done: false },
      { id: 'ph3', text: 'BTS · 진 사진과 영상 한 폴더로 모으기', done: false },
      { id: 'ph4', text: '가족 사진 · 영상 골라 클라우드 백업', done: false },
      { id: 'ph5', text: '휴대폰 저장공간 20% 이상 비우기', done: false }
    ],

    /* 🎬 2순위 · BTS · 진 유튜브 쇼츠 올리기 — 사진·영상 정리를 마친 뒤 이어서 */
    shorts: [
      { id: 'sh1', text: '올릴 영상 고르기 (BTS · 진 무대 · 직캠)', done: false },
      { id: 'sh2', text: '세로로 자르고 자막 · 음악 넣기', done: false },
      { id: 'sh3', text: '제목 · 해시태그 정해 두기', done: false },
      { id: 'sh4', text: '유튜브 쇼츠에 올리기', done: false }
    ],

    /* 쇼츠 아이디어 · 올릴 영상 메모 (체크 없이 적어 두는 목록) */
    shortsIdeas: []
  },

  /* 🇯🇵 일본 콘서트 티켓팅 플래너 체크 상태 (2026-12-14 추가)
     단계별 체크 steps: { 'st1-1': true }
     확보 현황표 status: { 'cd:t1': false } — 행 id + ':' + 공연 id
     계획 내용은 파일 아래 window.SOJapan 에 있습니다. */
  japan: {
    /* 'st1-0a'(CD 구매)는 2026-12-14 결제를 마쳐서 처음부터 체크된 상태로 둡니다. */
    steps: { 'st1-0a': true },
    status: {}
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

/* 🍽️ 동탄 쓰레드 저장 맛집 (표시 전용) — 2026-12-09 스레드에서 모은 5곳.
   주소·영업시간·대표 메뉴·지도 링크는 2026-12-09 확인 기준입니다.
   `closed`는 카드 오른쪽 배지, `note`는 카드 아래 작은 안내 줄로 그려집니다.
   초나정은 수요일 휴무 안내와 매일 영업 안내가 함께 있어 수요일 방문 시 확인이 필요합니다. */
window.SOEats = {
  checkedAt: '2026-12-09',
  groups: [
    {
      name: '병점',
      tag: '손칼국수 · 냉면',
      items: [
        {
          name: '대한이네손칼국수',
          badge: '일 휴무', tone: 'wait',
          hours: '월~금 10:30~20:00 · 토 10:30~16:30',
          menu: '멸치·얼큰 손칼국수 9,000원 · 버섯 들깨 손칼국수 10,000원 · 해물부추전 15,000원',
          addr: '경기 화성시 병점구 효행로 1318-4 1층',
          url: 'https://maps.google.com/?cid=10804658317628203118'
        },
        {
          name: '원조설악칡냉면 본점',
          badge: '매일 영업', tone: 'open',
          hours: '매일 07:00~21:00 · 라스트오더 20:40 · 브레이크타임 없음',
          menu: '물냉면 10,000원 · 비빔냉면 11,000원 · 숯불고기 세트 · 왕갈비탕·육개장',
          addr: '경기 화성시 병점구 동탄지성로 216 1층',
          url: 'https://maps.google.com/?cid=12688007529335410433',
          note: '주차 가능'
        }
      ]
    },
    {
      name: '목동',
      tag: '베이커리 · 김밥',
      items: [
        {
          name: '꾸꾸라빵 (CouCou Lapin)',
          badge: '일·월 휴무', tone: 'wait',
          hours: '화~토 09:30~18:00',
          menu: '프랑스인 파티셰 베이커리 · 르방 바게트 · 초코바게트 (3,000~6,700원대)',
          addr: '경기 화성시 동탄구 왕배산1길 20-5 1층 101호 (목동)',
          url: 'https://map.kakao.com/link/map/꾸꾸라빵,37.1800942752319,127.124011783692'
        },
        {
          name: '이오김밥 동탄목동점',
          badge: '일 휴무', tone: 'wait',
          hours: '월~금 10:00~19:00 (브레이크 14:30~16:00) · 토 10:00~16:00',
          menu: '생연어김밥 13,000원 · 저염명란김밥 9,800원 · 저탄수치즈김밥 8,500원',
          addr: '경기 화성시 동탄구 왕배산1길 3-13 1층 102호 (목동, 꾸꾸라빵 바로 옆 골목)',
          url: 'http://place.map.kakao.com/1074903778',
          note: '다회용기 500원 할인',
          phone: '031-375-2425',
          phoneHref: 'tel:0313752425'
        }
      ]
    },
    {
      name: '동탄호수공원',
      tag: '한정식 · 참숯구이',
      items: [
        {
          name: '초나정',
          badge: '휴무 확인', tone: 'soon',
          hours: '11:00~23:00',
          menu: '참숯구이 · 8첩반상 · 참숯옹기매운돼지갈비 · 참숯고추장불고기 (15,000~19,000원대)',
          addr: '경기 화성시 동탄구 동탄대로5길 15 1층 1061호, 1062호 (동탄호수공원 앞)',
          url: 'https://maps.google.com/?cid=16527736704531352058',
          note: '수요일 휴무 안내와 매일 영업 안내가 함께 있어요 — 수요일에 가면 전화로 확인'
        }
      ]
    }
  ]
};

/* 📚 읽을 책 (표시 전용) — 2026-12-18 선정 님이 "서늘한대화 책읽어보기" → "메모"라고 해
   집·생활 탭에 적어 둔 읽을 책 메모입니다. 같은 날 "길위에서 하버드까지"를 더해 두 권이 되었습니다.
   책 정보는 알라딘·교보문고 등 온라인 서점 2026-12-18 확인 기준.
   (책 표지 이미지·가격은 바뀔 수 있어요) */
window.SOBooks = {
  checkedAt: '2026-12-18',
  items: [
    {
      id: 'bk1',
      title: '서늘한 대화',
      sub: '인공지능이 인간의 자리에 들어온 뒤, 우리에게 남겨진 질문들',
      author: '정재승',
      publisher: '어크로스',
      pubDate: '2026-10-15',
      pages: '432쪽',
      listPrice: '22,000원',
      salePrice: '19,800원',
      summary: 'AI가 일상과 일자리에 들어온 뒤 아이들 교육, 어른의 노동, 행복을 40개의 대화로 풀어낸 책',
      addedAt: '2026-12-18'
    },
    {
      id: 'bk2',
      title: '길 위에서 하버드까지',
      sub: '나의 생존과 용서, 배움에 관한 기록 (원제: Breaking Night)',
      author: '리즈 머리 (옮김 정해영)',
      publisher: '다산책방',
      pubDate: '2020-10-06',
      pages: '508쪽',
      listPrice: '17,500원',
      salePrice: '15,750원',
      summary: '15세 홈리스 소녀가 포기하지 않는 배움의 의지로 2년 만에 고교 과정을 마치고 하버드대에 진학한 자전적 에세이',
      addedAt: '2026-12-18'
    }
  ]
};

/* 📖 KBS 한권끝장 · 전 영역 순환 플랜 (표시 전용) — 2026-12-20 추가
   교재: 에듀윌 2027 KBS 한국어능력시험 한권끝장 (개념편 + 문제편).
   집·생활 탭 KBS 공부 카드 아래에서 매일 어휘 워밍업 + 7일 순환 루틴 + 마무리를
   접힘 없이 펼쳐 보여 줍니다. 표시 전용이라 저장소 마이그레이션은 없습니다. */
window.SOKbsPlan = {
  target: '목표: 2027-04-18 제96회 · 접수 3/15~4/2 / 하반기 재도전',
  status: '70쪽 완료 · 듣기 제외 · 매일 어휘 2쪽 + 요일별 순환',
  warmup: {
    label: '매일 고정 워밍업',
    main: '개념편 [어휘] 하루 2쪽씩',
    detail: '71~247쪽: 고유어 → 한자어 → 의미관계 → 관용표현 → 순화어'
  },
  days: [
    {
      day: 'Day 1', name: '어법',
      range: '개념편 250쪽~',
      note: '한글 맞춤법·띄어쓰기·표준어 순 하루 3~4쪽'
    },
    {
      day: 'Day 2', name: '읽기(30%)',
      range: '개념편 402쪽~',
      note: '문학 402 → 학술문 419 → 실용문 428, 지문 2개'
    },
    {
      day: 'Day 3', name: '쓰기·창안',
      range: '개념편 344쪽~(쓰기) · 378쪽~(창안)',
      note: '번갈아 하루 3~4쪽'
    },
    {
      day: 'Day 4', name: '어법+국어문화',
      range: '개념편 어법 2쪽 + 440쪽~(국어학·국문학)',
      note: '하루 2~3쪽'
    },
    {
      day: 'Day 5', name: '읽기 심화',
      range: '문제편 86쪽~',
      note: '문학 86 · 학술문 96 · 실용문 110, 지문 2~3개'
    },
    {
      day: 'Day 6', name: '미니 모의고사',
      range: '문제편 각 파트에서 2~3문제씩 15~20문제 + 오답 체크',
      note: '어휘 18 · 어법 37 · 쓰기 62 · 창안 76 · 읽기 86 · 국어문화 124쪽'
    },
    {
      day: 'Day 7', name: '쉬어가기',
      range: '휴식 또는 밀린 어휘·오답 정리',
      note: '', rest: true
    }
  ],
  finish: {
    label: '마무리',
    text: '3~4사이클 후 듣기 문제편(10~17쪽) 몰아 풀기 → 책 맨 뒤 100문제 실전 모의고사 최종 점검'
  }
};

/* 호주 여행 확정 타임라인 · 항공권 · 숙소 · 콘서트 (표시 전용) */
window.SOAustralia = {
  departDate: '2027-02-10',
  returnDate: '2027-02-23',
  timeline: [
    { date: '2/10 (수)', time: '08:00', title: '인천공항 출국', detail: '멜버른까지 이동 · 10시간 30분' },
    { date: '2/10 (수)', time: '20:30', title: '멜버른 도착', detail: '홀리데이 인 멜버른 에어포트 체크인 (2/10~11 · 1박)' },
    { date: '2/11 (목)', time: '', title: '멜버른 시내 숙소 이동', detail: 'Stylish Apt in West Side Place (2/11~17 · 6박)' },
    { date: '2/12 (금)', time: '', title: 'BTS 콘서트 · 멜버른 (1일차)', detail: '마블 스타디움 · 메달리온 클럽 패키지 (AFPR-13308)' },
    { date: '2/13 (토)', time: '17:00', title: 'BTS 콘서트 · 멜버른 (2일차)', detail: '마블 스타디움 · SEC A11 ROW D SEAT 2 · Soundcheck VIP' },
    { date: '2/17 (수)', time: '14:00', title: '시드니로 이동 (VA 849)', detail: '14:00 MEL → 15:25 SYD · 1시간 25분 · PNR URZHAL · 숙소: Strathfield 2BR Apt (2/17~22 · 5박)' },
    { date: '2/18 (목)', time: '', title: '제이홉 생일', detail: '축하 메시지' },
    { date: '2/20 (토)', time: '17:00', title: 'BTS 콘서트 · 시드니 (1일차)', detail: '아코르 스타디움 · SEC B19 ROW A 3-5 (3인 연석) · Soundcheck VIP' },
    { date: '2/21 (일)', time: '17:00', title: 'BTS 콘서트 · 시드니 (2일차)', detail: '아코르 스타디움 · SEC S134-1 ROW 14 1-3 (3인 연석) · 일반석' },
    { date: '2/22 (월)', time: '21:55', title: '시드니 출발', detail: '인천으로 · 10시간 40분' },
    { date: '2/23 (화)', time: '06:35', title: '인천공항 입국', detail: '여행 마무리' }
  ],

  /* ✈️ 항공권 정보 — 확정된 비행편 3구간 (표시 전용)
     `duration`은 비행시간(2026-12-01 추가): 2/10 10시간 30분 · 2/17 1시간 25분 · 2/22 10시간 40분.
     타임라인 부제의 비행시간과 항상 같은 값을 씁니다.
     공항·터미널은 Google Maps 조회 결과 기준이고, 2/10 · 2/22 대한항공 왕복은
     NOL(인터파크) 예약상세 스크린샷(2026-12-01) 기준입니다.
     왕복 1인 결제 총액(₩1,195,885)은 출국편에만 적고, 귀국편은 '왕복 합산 결제'로 표시합니다.
     좌석(2/10 30J · 2/22 42J)과 기종(KE 0409 B787-9)은 대한항공 좌석 배정 화면 사진(2026-12-01)에서
     선정 님이 확인해 주신 값입니다(빨간 체크 표시).
     예약번호 EFAAM2와 유료좌석 왕복 ₩139,800은 네이버페이 결제 영수증(2026-12-01,
     `유료좌석 (EFAAM2) 외 1건 · 수량 2개 · 결제확인번호 NP26082480586`) 기준입니다.
     유료좌석비는 왕복 2석(30J·42J) 합계라 항공권 운임(₩1,195,885)과 섞이지 않게 `feeNote`로 따로 적습니다. */
  flights: [
    {
      id: 'f1', date: '2/10 (수)', tag: '출국',
      dep: '08:00', arr: '20:30', duration: '10시간 30분',
      from: { city: '인천', airport: '인천국제공항', code: 'ICN', terminal: 'T2 (제2여객터미널)' },
      to: { city: '멜버른', airport: '멜버른 공항 (툴라마린)', code: 'MEL', terminal: 'T2 국제선' },
      airline: '대한항공', flight: 'KE 0409', aircraft: 'B787-9',
      pnr: 'EFAAM2', seats: '30J', bags: '무료 수하물 1개',
      price: '왕복 ₩1,195,885',
      priceNote: '1인 기준 · 왕복 합산 결제 · 신용카드 · NOL 예매 (쿠폰 ₩62,415 할인)',
      feeNote: '유료좌석 왕복 ₩139,800 별도 (30J · 42J · 네이버페이)'
    },
    {
      id: 'f2', date: '2/17 (수)', tag: '멜버른 → 시드니',
      dep: '14:00', arr: '15:25', duration: '1시간 25분',
      from: { city: '멜버른', airport: '멜버른 공항 (툴라마린)', code: 'MEL', terminal: 'T3 버진 국내선' },
      to: { city: '시드니', airport: '시드니 킹스포드 스미스 공항', code: 'SYD', terminal: 'T2 국내선' },
      airline: '버진 오스트레일리아', flight: 'VA 849',
      pnr: 'URZHAL', seats: '21A/B/C', bags: '위탁 23kg',
      price: 'A$129.00', priceNote: '1인 기준 · 3인 총 A$387.00 (실제 청구 ₩350,284 · 1인 ₩116,761) · Mastercard 2604',
      linkLabel: '예약 조회',
      url: 'https://book.virginaustralia.com/dx/VADX/#/myb?lastName=KIM&pnr=URZHAL'
    },
    {
      id: 'f3', date: '2/22 (월)', tag: '귀국',
      dep: '21:55', arr: '06:35', arrDate: '2/23 (화)', duration: '10시간 40분',
      from: { city: '시드니', airport: '시드니 킹스포드 스미스 공항', code: 'SYD', terminal: 'T1 국제선' },
      to: { city: '인천', airport: '인천국제공항', code: 'ICN', terminal: 'T2 (제2여객터미널)' },
      airline: '대한항공', flight: 'KE 0402',
      pnr: 'EFAAM2', seats: '42J', bags: '무료 수하물 1개',
      price: '왕복 합산 결제',
      priceNote: '출국편과 함께 1인 왕복 총 ₩1,195,885 · 이 구간 따로 결제 없음 · 유료좌석비는 2/10 카드에 왕복 ₩139,800으로 표시'
    }
  ],

  /* 🏨 숙소 정보 — 확정된 숙소 3곳 (표시 전용)
     주소·거리·시간은 Google Maps places·directions 조회 결과(2026-12-01) 그대로입니다.
     `note`는 숙소 카드 안 작은 안내 상자로 그려집니다(셔틀 탑승 위치·위치 설명). */
  stays: [
    {
      id: 'h1', from: '2/10', to: '2/11', nights: '1박', city: '멜버른',
      name: '홀리데이 인 멜버른 에어포트', status: '확정됨', price: 257657,
      address: '10/14 Centre Rd, Melbourne Airport VIC 3045',
      mapUrl: 'https://maps.google.com/?cid=13499816127134340737',
      facts: [
        { k: '도보', v: '멜버른 공항 T2까지 10분 · 0.6km' },
        { k: '셔틀', v: '공항 → 호텔 무료 · 24시간 요청 운행' }
      ],
      note: {
        head: '🚐 공항 → 호텔 무료 셔틀 24시간',
        lines: [
          "T1·T2 사이 지상층 갈색 'Hotels and Off Airport Parking Buses' 안내판 앞에서 기다려요",
          '초록 H 로고 흰색 셔틀 · 프런트 +61 3 9933 5111 / 왓츠앱 +61 404 010 715 로 부르면 와요 (공항 와이파이로 왓츠앱을 쓰면 국제전화 요금이 없어요)',
          '23kg 넘는 짐은 직원이 들어 주지 않아요 — 직접 싣고 내려야 해요 / 호텔 → 공항은 1인 A$3 (12세 이하 무료)'
        ]
      }
    },
    {
      id: 'h2', from: '2/11', to: '2/17', nights: '6박', city: '멜버른',
      name: 'Stylish Apt in West Side Place with Balcony and Pool', status: '확정됨', price: 1652275,
      address: '250 Spencer St, Melbourne VIC 3000',
      mapUrl: 'https://maps.google.com/?cid=6188969532335608306',
      facts: [
        { k: '차', v: '멜버른 공항까지 22분 · 21.9km (유료도로)' },
        { k: '스카이버스', v: '멜버른 공항까지 39분 · 23.5km (T3 → 서던크로스)' },
        { k: '도보', v: '마블 스타디움까지 8분 · 0.6km' }
      ]
    },
    {
      id: 'h3', from: '2/17', to: '2/22', nights: '5박', city: '시드니',
      name: '2BR Apt in Strathfield Sleeps 6', status: '확정됨', price: 1505044,
      address: '52/48 Cooper St, Strathfield NSW 2135, Australia',
      mapUrl: 'https://www.google.com/maps/search/?api=1&query=48+Cooper+St,+Strathfield+NSW+2135',
      facts: [
        { k: '공항 T2', v: '시드니 공항 T2(국내선)에서 전철 32분 · 18.8km (T8 → T1)' },
        { k: '공항 T1', v: '시드니 공항 T1까지 차로 약 16분 · 15.5km (M4/M8 · 3인+캐리어 우버 XL 추천)' },
        { k: '갈 때', v: '아코르 스타디움 4.3km · 일반 우버 약 7~10분 또는 도보 4분(Parramatta Rd at Nipper St) 526번 버스 총 15분 직통' },
        { k: '올 때', v: '밤: Olympic Park → Lidcombe → Strathfield 역 전철 + 도보 12분(800m) / 역에서 우버 3~4분' },
        { k: '역', v: 'Strathfield 역까지 도보 12분 · 0.8km' }
      ],
      note: {
        head: '📍 Queen St · Cooper St 일대',
        lines: [
          '52/48 Cooper St — Queen St · Cooper St가 만나는 모퉁이, Eden Music Academy와 같은 단지예요'
        ]
      }
    }
  ],

  /* 🚌 교통 · 셔틀 안내 (2026-12-01 추가, 표시 전용)
     멜버른: IHG 홀리데이 인 멜버른 에어포트 공식 셔틀 안내 — 365일 24시간 요청 운행, 공항 → 호텔 무료,
     T1·T2 사이 지상층 갈색 'Hotels and Off Airport Parking Buses' 안내판, 초록 H 흰색 셔틀,
     프런트 03 9933 5111 · 당직 매니저 왓츠앱 +61 404 010 715, 23kg 초과 짐은 직원이 들어 주지 않음,
     호텔 → 공항은 1인 A$3(12세 이하 무료).
     시드니: Google Maps 경로(2026-12-01, 숙소 Queen St · Cooper St 기준) — T1 16분 15.5km(M4/M8),
     아코르 스타디움 4.3km 7분, 526번 버스(Parramatta Rd at Nipper St) 15분, Strathfield 역 도보 12분 0.8km. */
  transit: {
    melbourne: {
      title: '멜버른 · 홀리데이 인 공항 셔틀',
      tag: '공항 → 호텔 무료 · 24시간',
      steps: [
        '짐 찾고 T1·T2 사이 지상층으로 이동',
        "갈색 'Hotels and Off Airport Parking Buses' 안내판 앞에서 기다리기",
        '초록 H 로고 흰색 셔틀 타기 — 미리 부르면 밤에도 와요'
      ],
      phone: '+61 3 9933 5111',
      phoneHref: 'tel:+61399335111',
      whatsapp: '+61 404 010 715',
      whatsappHref: 'https://wa.me/61404010715',
      message: 'Hello! We have a reservation at Holiday Inn Melbourne Airport tonight. We are at the shuttle pick-up point between T1 and T2. There are 3 of us with 3 large suitcases. Could you please send the complimentary shuttle? Thank you!',
      warn: '23kg 넘는 캐리어는 직원이 들어 주지 않아요 — 직접 실어야 해요 · 호텔 → 공항은 1인 A$3 (12세 이하 무료)'
    },
    sydney: {
      title: '시드니 · 스트래스필드 숙소 동선',
      tag: 'Queen St · Cooper St',
      rows: [
        { k: '공항 T1', v: '차로 약 16분 · 15.5km (M4/M8 · 3인+캐리어는 우버 XL)' },
        { k: '아코르 갈 때', v: '4.3km · 일반 우버 약 7~10분 / 도보 4분(Parramatta Rd at Nipper St)에서 526번 버스 총 15분 직통' },
        { k: '아코르 올 때', v: '밤 퇴장은 Olympic Park → Lidcombe → Strathfield 역 전철 + 도보 12분(800m) / 역에서 우버 3~4분' },
        { k: '역', v: 'Strathfield 역까지 도보 12분 · 0.8km' }
      ]
    }
  },

  /* 💜 콘서트 정보 — BTS 멜버른 2회 · 시드니 2회 (표시 전용)
     공연장 주소는 Google Maps 조회 결과, 패키지·구역·복장·좌석·주문번호는 예약 확인 내용(Ticketmaster·AFL Event Office) 기준입니다. */
  concerts: [
    {
      id: 'c1', dates: '2/12 (금)', city: '멜버른', day: '1일차',
      venue: '마블 스타디움', address: '740 Bourke St, Docklands VIC 3008',
      mapUrl: 'https://maps.google.com/?cid=1082084875369110000',
      package: '메달리온 클럽 패키지', booking: 'AFPR-13308 · AFL Event Office',
      facts: [
        { k: '구역', v: '예상 Level 2 서쪽 하버 · Gate 8·9 입장' },
        { k: '복장', v: '스마트 캐주얼' },
        { k: '티켓', v: '2월 둘째 주 메일 발송 예정' }
      ],
      amount: 'A$708.35 · 약 ₩796,861 (1인)',
      note: '3인 총 ₩2,390,584 · AUD 2,125.04 (현대카드M)'
    },
    {
      id: 'c2', dates: '2/13 (토)', city: '멜버른', day: '2일차',
      venue: '마블 스타디움', address: '740 Bourke St, Docklands VIC 3008',
      mapUrl: 'https://maps.google.com/?cid=1082084875369110000',
      package: 'BTS Soundcheck VIP Experience',
      booking: '주문 77-55324/AU2 · Ticketmaster',
      facts: [
        { k: '공연', v: "5:00 PM · BTS WORLD TOUR 'ARIRANG' IN MELBOURNE" },
        { k: '좌석', v: 'SEC A11 · ROW D · SEAT 2' },
        { k: '은영 언니', v: '일반석 B8 · ROW G · SEATS 11-13 (2장 · 양도 예정)' },
        { k: '입장', v: '모바일 티켓 · 바코드는 공연 전 생성' }
      ],
      amount: 'A$662 · 약 ₩761,340 (1인)',
      note: '2장 총 ₩1,522,679 결제 (선정+연화 · 1장 정산 예정)'
    },
    {
      id: 'c3', dates: '2/20 (토)', city: '시드니', day: '1일차',
      venue: '아코르 스타디움', address: 'Edwin Flack Ave, Sydney Olympic Park NSW 2127',
      mapUrl: 'https://maps.google.com/?cid=964232627734048118',
      package: 'BTS Soundcheck VIP Experience', booking: '',
      facts: [
        { k: '공연', v: "5:00 PM · BTS WORLD TOUR 'ARIRANG' IN SYDNEY" },
        { k: '좌석', v: 'SEC B19 · ROW A · SEATS 3-5 (3인 연석)' }
      ],
      amount: '1인 금액 업데이트 예정'
    },
    {
      id: 'c4', dates: '2/21 (일)', city: '시드니', day: '2일차',
      venue: '아코르 스타디움', address: 'Edwin Flack Ave, Sydney Olympic Park NSW 2127',
      mapUrl: 'https://maps.google.com/?cid=964232627734048118',
      package: '일반석', booking: '',
      facts: [
        { k: '공연', v: "5:00 PM · BTS WORLD TOUR 'ARIRANG' IN SYDNEY" },
        { k: '좌석', v: 'SEC S134-1 · ROW 14 · SEATS 1-3 (3인 연석)' }
      ],
      amount: '1인 금액 업데이트 예정'
    }
  ],

  /* 🗺️ 좌석표 — 예매처 좌석 배치도에 내 좌석을 표시한 이미지 (표시 전용)
     2026-12-07 제작한 이미지를 assets/에 넣었습니다. */
  concertSeats: [
    {
      id: 'seat-mel',
      city: '멜버른 마블 스타디움',
      dates: '2/12 금 · 2/13 토',
      file: 'assets/bts-marvel-seats.png'
    },
    {
      id: 'seat-syd',
      city: '시드니 아코르 스타디움',
      dates: '2/20 토 · 2/21 일',
      file: 'assets/bts-accor-seats.png'
    }
  ],

  /* 💰 비용 · 정산 — 1인 기준 (2026-12-01 정리)
     금액은 실제 결제·정산 내역 기준입니다. 국내선·숙소처럼 나눈 값은 반올림해 `약`으로 표시합니다.
     최종 부담액 = 지출 합계 − 회수 예정 합계 (app.js에서 계산해 표시) */
  budget: {
    party: 3,
    items: [
      {
        id: 'b1', label: '국제선 항공', detail: '대한항공 왕복 · NOL 결제',
        amount: 1195885, state: '결제 완료'
      },
      {
        id: 'b6', label: '대한항공 유료좌석 (왕복 30J·42J)', detail: '네이버페이 · 예약 EFAAM2',
        amount: 139800, state: '결제 완료'
      },
      {
        id: 'b2', label: '호주 국내선', detail: '버진 VA 849 · A$129', memo: '3인 ₩350,284 (A$387) 중 1인분',
        amount: 116761, approx: true, state: '결제 완료'
      },
      {
        id: 'b3', label: '숙소 3곳', detail: '12박 · 3인 기준 1인',
        amount: 1138325, approx: true
      },
      {
        id: 'b4', label: '콘서트 기존 4회', detail: '2/12 패키지 + 2/13·20·21',
        amount: 2314485, state: '3인 정산 완료'
      },
      {
        id: 'b5', label: '콘서트 2/13 VIP 2장', detail: '선정+연화 선결제',
        amount: 1522679, state: '결제 완료'
      }
    ],
    recoveries: [
      {
        id: 'v1', label: '2/13 일반석 1장 양도금', detail: '양도 전',
        amount: 405484
      },
      {
        id: 'v2', label: '연화 언니 2/13 VIP 1장 정산금', detail: '미정산',
        amount: 761340
      }
    ],
    note: '국내선 동행 2인분 (은영·연화): A$258 (₩233,522 · 1인 ₩116,761 · 정산 대상)'
  }
};

/* 🇯🇵 일본 콘서트 티켓팅 플래너 (2026-12-14 추가 · 표시 전용 + 체크는 기기에 저장)
   선정 님이 만든 인포그래픽(2026-12-14, attachments/2026-12-14/43181-05ebd74ba0614c649204e73c13294138.jpg)
   내용을 그대로 옮겼습니다. 목표 공연은 참석 가능한 두 날짜(4/10 · 4/24, 도쿄 국립경기장)이고,
   선행 응모는 ① JPFC + CD 구매자 → ② JPFC 회원 → ③ GLOBAL / US 멤버십 순서입니다.
   `start`는 그 단계가 시작하는 날짜로, 앱에서 '다음 할 일 · D-day'를 계산할 때 씁니다.
   체크 상태(단계별 체크 · 확보 현황표)는 js/store.js 의 `japan` 묶음에 기기별로 저장됩니다. */
window.SOJapan = {
  tour: "BTS WORLD TOUR 'ARIRANG' IN JAPAN 2027",
  plannerTitle: '나의 BTS 일본 콘서트 도전',
  plannerSub: 'MY TICKETING PLANNER',
  targetsTitle: '나의 목표 공연',
  targetsNote: '참석 가능한 날은 딱 이 두 날짜!',
  targets: [
    {
      id: 't1', no: '01', md: '4.10', date: '2027-04-10', day: 'SAT',
      dateKo: '2027년 4월 10일 토요일',
      venue: '도쿄 국립경기장', venueEn: 'JAPAN NATIONAL STADIUM'
    },
    {
      id: 't2', no: '02', md: '4.24', date: '2027-04-24', day: 'SAT',
      dateKo: '2027년 4월 24일 토요일',
      venue: '도쿄 국립경기장', venueEn: 'JAPAN NATIONAL STADIUM'
    }
  ],

  /* 단계별 티켓팅 일정 — row.tag: 응모 · 발표 · 입금 · 신청 / myday: 1/30 나의 응모 예정일 */
  steps: [
    {
      id: 'cd', no: '01', title: 'JPFC + CD 구매자 선행', tone: 'purple',
      /* 응모 전에 끝내 둘 준비 — 날짜가 정해진 일정이 아니라 별도 체크리스트로 그립니다.
         'st1-0a'(CD 구매)는 2026-12-14 유니버설 뮤직 스토어에서 결제를 마쳤습니다. */
      prepTitle: '준비 · CD 구매',
      prep: [
        {
          id: 'st1-0a', text: '유니버설 뮤직 스토어에서 CD 구매',
          note: '주문번호 3-6771245 · 3,410엔 결제 완료 (2026-12-14)'
        },
        {
          id: 'st1-0b', text: 'JPFC 유료 회원 가입 · 유효기간 확인',
          note: '1/14까지 유료 가입이 되어 있어야 CD 구매자 선행 응모 가능'
        },
        {
          id: 'st1-0c', text: '응모할 때 주문번호 3-6771245 입력',
          note: '1/7 13:00 응모 시작'
        },
        {
          id: 'st1-0d', text: 'CD 출하(1/29) 후 몰테일 배송대행 신청',
          note: '일본 배대지에 도착한 뒤 한국으로 받기'
        }
      ],
      rows: [
        {
          id: 'st1-1', start: '2027-01-07', when: '1/7 ~ 1/14', time: '13:00 ~ 23:59',
          label: '선행 응모', note: '4/10 · 4/24 두 공연 모두 응모', tag: '응모', tone: 'apply'
        },
        {
          id: 'st1-2', start: '2027-01-29', when: '1/29 (금)', time: '18:00',
          label: '당첨 발표', note: '', tag: '발표', tone: 'result'
        },
        {
          id: 'st1-3', start: '2027-02-01', when: '2/1 (월)', time: '23:00까지',
          label: '입금 마감', note: '', tag: '입금', tone: 'pay'
        }
      ]
    },
    {
      id: 'jp', no: '02', title: 'JPFC 회원 선행', tone: 'pink',
      rows: [
        {
          id: 'st2-1', start: '2027-01-27', when: '1/27 ~ 2/1', time: '13:00 ~ 23:59',
          label: '전체 응모 기간', note: '', tag: '응모', tone: 'apply'
        },
        {
          id: 'st2-2', start: '2027-01-30', when: '1/30 (토)', time: '',
          label: '낙선한 날짜만 재응모', note: '나의 응모 예정일 · CD 구매자 선행 결과 확인 후 신청',
          tag: 'MY DAY', tone: 'myday', myday: true
        },
        {
          id: 'st2-3', start: '2027-02-12', when: '2/12 (금)', time: '18:00',
          label: '당첨 발표', note: '', tag: '발표', tone: 'result'
        },
        {
          id: 'st2-4', start: '2027-02-15', when: '2/15 (월)', time: '23:00까지',
          label: '입금 마감', note: '', tag: '입금', tone: 'pay'
        }
      ]
    },
    {
      id: 'gl', no: '03', title: 'GLOBAL / US 멤버십 선행', tone: 'mint',
      rows: [
        {
          id: 'st3-1', start: '2027-02-15', when: '2/15 ~ 2/18', time: '',
          label: '사전 신청', note: '위버스', tag: '신청', tone: 'apply'
        },
        {
          id: 'st3-2', start: '2027-02-25', when: '2/25 ~ 2/28', time: '',
          label: '추첨 응모', note: '로손티켓 · 앞선 추첨에서 확보하지 못한 날짜 재응모',
          tag: '응모', tone: 'apply'
        },
        {
          id: 'st3-3', start: '2027-03-04', when: '3/4 (목)', time: '18:00',
          label: '당첨 발표', note: '', tag: '발표', tone: 'result'
        }
      ]
    }
  ],

  /* 나의 티켓 확보 현황 — 행(응모 구분) × 열(공연 날짜) 체크표 */
  statusTitle: '나의 티켓 확보 현황',
  statusRows: [
    { id: 'cd', label: 'CD 구매자 선행', tone: 'purple' },
    { id: 'jp', label: 'JPFC 회원 선행', tone: 'pink' },
    { id: 'gl', label: 'GLOBAL 선행', tone: 'mint' },
    { id: 'final', label: '최종 티켓 확보', tone: 'gold', key: true }
  ],

  /* 꼭 기억할 체크포인트 — 순서대로 읽는 안내 */
  checkpointTitle: '꼭 기억할 체크포인트',
  checkpoints: [
    'CD 선행 결과 확인 후 JPFC 회원 선행 신청',
    '당첨·입금 완료한 공연은 이후 선행 응모에서 제외',
    '글로벌 추첨은 글로벌 멤버십 등록 정보로 신청',
    '일본 추첨은 일본 멤버십 등록 정보로 신청',
    '본인 명의 및 멤버십 유효기간 확인'
  ],

  /* 🎯 응모 전략 플랜 (2026-12-22 추가 · 표시 전용)
     선정 님이 보낸 최종 수정본 이미지(attachments/2026-12-22/43846-7d6fcd0c5e0c45c2bb27c8f6379b2edd.jpg)를
     assets/bts-japan-apply-plan.jpg 로 복사해, 이미지 + 요약 표를 한 카드에 보여 줍니다.
     신청자 표기는 이미지 그대로 '선정' · '은영 언니'만 쓰고, 좌석별 예상 수량은 국립경기장 총 80,000석 기준입니다. */
  applyPlan: {
    title: '응모 전략 플랜 (4/10 · 4/24)',
    eventTitle: 'BTS ARIRANG IN JAPAN',
    dates: '2027년 4월 10일(토), 4월 24일(토)',
    image: {
      file: 'assets/bts-japan-apply-plan.jpg',
      label: 'BTS ARIRANG IN JAPAN 응모 전략 플랜',
      w: 1172, h: 2048
    },
    seatsTitle: '국립경기장 좌석별 예상 수량',
    seatsTotal: '합계 80,000석',
    seats: [
      { grade: 'VVIP', count: '4,000석', pct: '5.0%', tone: 'vvip' },
      { grade: 'VIP', count: '13,000석', pct: '16.3%', tone: 'vip' },
      { grade: 'SS', count: '19,000석', pct: '23.8%', tone: 'ss' },
      { grade: 'S', count: '42,500석', pct: '53.1%', tone: 's' },
      { grade: 'A', count: '1,500석', pct: '1.9%', tone: 'a' }
    ],
    between: '↓ 두 날짜 모두 미당첨 시 ↓',
    rounds: [
      {
        no: '1', name: 'CD 구매자 선행', sub: '두 좌석 그룹 동시 도전',
        foot: '※ 총 4건 응모 예정',
        groups: [
          {
            key: 'A', name: 'VIP 좌석 그룹', tone: 'vip', dateHead: '구분',
            rows: [
              { date: '4월 10일(토)', who: '선정', prefs: ['VIP', 'VVIP'], qty: '3매' },
              { date: '4월 24일(토)', who: '선정', prefs: ['VIP', 'VVIP'], qty: '3매' }
            ]
          },
          {
            key: 'B', name: '일반 좌석 그룹', tone: 'normal', dateHead: '구분',
            rows: [
              { date: '4월 10일(토)', who: '선정', prefs: ['S석', 'SS석', 'A석'], qty: '4매' },
              { date: '4월 24일(토)', who: '선정', prefs: ['S석', 'SS석', 'A석'], qty: '4매' }
            ]
          }
        ]
      },
      {
        no: '2', name: 'JPFC 선행', sub: '두 좌석 그룹 동시 도전',
        foot: '※ JPFC 선행 총 4건 응모 예정',
        groups: [
          {
            key: 'A', name: 'VIP 좌석 그룹', tone: 'vip', dateHead: '날짜',
            rows: [
              { date: '4월 10일(토)', who: '은영 언니', prefs: ['VIP', 'VVIP'], qty: '3매' },
              { date: '4월 24일(토)', who: '선정', prefs: ['VIP', 'VVIP'], qty: '3매' }
            ]
          },
          {
            key: 'B', name: '일반 좌석 그룹', tone: 'normal', dateHead: '날짜',
            rows: [
              { date: '4월 10일(토)', who: '은영 언니', prefs: ['S석', 'SS석', 'A석'], qty: '4매' },
              { date: '4월 24일(토)', who: '선정', prefs: ['S석', 'SS석', 'A석'], qty: '4매' }
            ]
          }
        ]
      }
    ]
  },

  /* 🏨 숙소 — 2026-12-14 기준 (표시 전용)
     · 4/24(토)~4/25(일) 1박: 아파트먼트 호텔 신주쿠 — 2026-12-13 예약 완료
     · 4/10(토)~4/11(일) 1박: 미예약 — 티켓 당첨 확인 후 진행 예정
     주소·거리·프런트 시간은 Google Maps places 조회(2026-12-14) 기준입니다. */
  stayTitle: '숙소',
  stays: [
    {
      id: 'js1', name: '아파트먼트 호텔 신주쿠',
      dates: '4/24 (토) ~ 4/25 (일)', nights: '1박',
      status: '예약 완료', tone: 'done', bookedAt: '2026-12-13 예약',
      address: '4-chōme-4-10 Shinjuku, Tokyo',
      mapUrl: 'https://maps.google.com/?cid=3373653376258611798',
      facts: [
        { k: '신주쿠역', v: '도보 6분 · 400m' },
        { k: '국립경기장', v: '전철 10~15분 · 환승 없음 (센다가야 3분·155엔 / 국립경기장역 4분·178엔)' },
        { k: '걸어서', v: '국립경기장까지 도보 24분 · 1.7km' },
        { k: '프런트', v: '12:00~21:00' }
      ],
      note: '21시가 넘어 도착하면 셀프 체크인 여부를 예약 내역에서 확인해 두세요'
    },
    {
      id: 'js2', name: '4/10 (토) ~ 4/11 (일) 숙소',
      dates: '4/10 (토) ~ 4/11 (일)', nights: '1박',
      status: '미예약', tone: 'todo',
      facts: [],
      note: '티켓 당첨 확인 후 진행 예정 — 그 주말은 공연과 겹쳐 숙소가 빨리 차요'
    }
  ],

  /* 💿 STEP 01 CD 구매 · 배대지 (2026-12-14 유니버설 뮤직 스토어 결제 완료)
     주문번호·금액·출하 예정일은 주문 상세 화면(2026-12-14) 기준입니다.
     배송지는 몰테일 일본 배대지(창고) 주소로, 응모 정보가 아니라 CD를 받는 주소입니다.
     공개 저장소라 이메일·실명·카드 정보는 넣지 않습니다. */
  cdOrder: {
    title: 'CD 구매 · 배대지',
    step: 'STEP 01',
    productKo: 'BTS / ARIRANG CD 1장 (+ 특전 포토카드 1장)',
    product: 'BTS / ARIRANG【単品ランダム】【CD購入者先行チケット抽選申込対象商品】【CD】',
    orderNo: '3-6771245',
    rows: [
      { k: '결제', v: '3,410엔 · 2026-12-14 11:22 결제 완료' },
      { k: '주문 상태', v: '注文受付中 / 出荷待ち — 출하 예정 2027-01-29' },
      { k: '받는 곳', v: '몰테일 일본 배대지' }
    ],
    address: '〒143-0001 東京都大田区東海4-2-3 2F malltail #KU81200',
    notes: [
      '1/7 13:00 CD 구매자 선행 응모 — 응모할 때 이 주문번호를 넣어요',
      'CD는 1/29 출하 예정 · 도착하면 몰테일에서 배송대행 신청서를 써서 한국으로 받아요',
      '배대지 주소는 CD를 받는 주소예요 (응모에 쓰는 값이 아니에요)'
    ]
  }
};
