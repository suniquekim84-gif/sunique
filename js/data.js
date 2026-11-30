/* 선정 비서실 — 처음 열었을 때 채워 두는 기본 데이터
   ------------------------------------------------------------------
   앱을 처음 열면 이 데이터가 localStorage 에 복사되고,
   그 뒤로는 사용자가 추가·체크·삭제한 내용이 그대로 남습니다.
   ------------------------------------------------------------------ */
window.SOSeed = {
  schedules: [
    { id: 's01', date: '2026-11-30', time: '13:50', title: '비대면 서울창일초', short: '서울창일초 13:50', cat: 'lecture', note: '오후 1시 50분 비대면 강의', done: false },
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
    { id: 's12', date: '2026-12-17', allDay: true, title: '언니생일', short: '언니생일', cat: 'family', note: '', done: false },
    { id: 's13', date: '2026-12-18', time: '16:15', title: '혁진이 정형외과', short: '혁진 정형외과 16:15', cat: 'family', note: '', done: false },
    { id: 's14', date: '2026-12-27', time: '05:00', title: '인천공항 장기주차장 예약', short: '인천공항 주차장 05:00', cat: 'travel', note: '호주 출국 45일 전 오픈 — 12/27 05:00', done: false },
    { id: 's15', date: '2026-12-31', allDay: true, title: '혁진 종업식', short: '혁진 종업식', cat: 'family', note: '', done: false },
    { id: 's16', date: '2027-01-05', allDay: true, title: '나은 종업식', short: '나은 종업식', cat: 'family', note: '', done: false },
    { id: 's17', date: '2027-02-06', allDay: true, title: '대전 다녀오기', short: '대전 다녀오기', cat: 'family', note: '엄마네', done: false },
    { id: 's18', date: '2027-02-10', endDate: '2027-02-23', allDay: true, title: '호주 여행 (멜버른·시드니)', short: '호주 여행', cat: 'travel', note: '2월 10일 ~ 23일 · BTS 콘서트', done: false }
  ],

  reminders: [
    { id: 'r1', due: '2026-11-30', time: '15:00', title: '업비트 BLUR 거래지원 종료', short: '오늘 15:00 업비트 종료', detail: '오늘 15:00에 BLUR 거래지원이 끝나요. 필요하면 미리 정리하세요.', done: false },
    { id: 'r2', due: '2026-12-07', title: '건강검진 시각 확인 & 금식', short: '건강검진 시각 확인', detail: '12/14 오전 검진 — 병원에 정확한 시각을 확인하고, 전날 저녁부터 금식 준비.', done: false },
    { id: 'r3', due: '2026-12-27', time: '05:00', title: '인천공항 장기주차장 예약', short: '12/27 05:00 주차장 예약', detail: '출국 45일 전 오전 5시에 열려요. 알람 맞춰 두고 바로 예약.', done: false },
    { id: 'r4', due: '2026-12-01', title: 'Claude Pro 결제수단 · Google One 환불 점검', short: 'Claude Pro 결제수단 점검', detail: 'Claude Pro 결제수단을 확인하고, Google One 환불(₩20,173)이 들어왔는지 확인하세요.', done: false }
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
    { id: 'c2', text: '언니생일(12/17) 연락 · 선물', done: false },
    { id: 'c3', text: '건강검진 전날 금식 준비', done: false },
    { id: 'c4', text: '호주 여행 짐 목록 초안 잡기', done: false }
  ],

  au: [
    { id: 'a1', text: '여권 유효기간 확인 (6개월 이상)', done: false },
    { id: 'a2', text: '호주 ETA(전자비자) 신청', done: false },
    { id: 'a3', text: '12/27 05:00 인천공항 장기주차장 예약', done: false },
    { id: 'a4', text: '멜버른 → 시드니 국내선 예약 확인 (2/17)', done: false },
    { id: 'a5', text: 'BTS 콘서트 티켓 · 좌석 확인', done: false },
    { id: 'a6', text: '여행자보험 가입', done: false },
    { id: 'a7', text: '환전 · 해외결제 카드 확인', done: false },
    { id: 'a8', text: '유심 · 로밍 준비', done: false },
    { id: 'a9', text: '상비약 · 충전기 챙기기', done: false }
  ],

  memos: [
    { id: 'm1', title: '호주 여행 메모', body: '확정된 항공권 · 숙소 정보를 여기에 적어 두세요.\n2/10 08:00 인천 출국 → 20:30 멜버른 도착\n2/22 21:55 시드니 출발 → 2/23 06:35 입국', createdAt: '2026-11-30T09:00:00' }
  ]
};

/* 호주 여행 확정 타임라인 (표시 전용) */
window.SOAustralia = {
  departDate: '2027-02-10',
  returnDate: '2027-02-23',
  timeline: [
    { date: '2/10 (수)', time: '08:00', title: '인천공항 출국', detail: '멜버른까지 이동' },
    { date: '2/10 (수)', time: '20:30', title: '멜버른 도착', detail: '숙소 체크인' },
    { date: '2/17 (수)', time: '', title: '시드니로 이동', detail: '멜버른 → 시드니' },
    { date: '2/18 (목)', time: '', title: '제이홉 생일', detail: '축하 메시지 · 콘서트' },
    { date: '2/22 (월)', time: '21:55', title: '시드니 출발', detail: '인천으로' },
    { date: '2/23 (화)', time: '06:35', title: '인천공항 입국', detail: '여행 마무리' }
  ]
};
