/* 선정 비서실 — 이 기기에 저장하기 (localStorage)
   처음 열면 기본 데이터(SOSeed)를 복사해 두고, 그 뒤로는 저장된 내용을 씁니다. */
(function () {
  'use strict';

  var KEY = 'seonjeong.office.v1';

  /* 2026-11-30: 메일(Gmail)에서 온 기본 알림 2건을 기본값에서 뺐습니다.
     이미 열어 둔 기기의 저장본에도 남아 있으므로, 이 ID 2개만 한 번 정리합니다.
     사용자가 직접 추가한 알림·체크 상태·메모는 그대로 둡니다. */
  var DROP_REMINDER_IDS = ['r1', 'r4'];

  /* 2026-11-30: 언니 생일(12/17)은 작년에 돌아가셔서 챙기는 생일이 아니고,
     생일 전날인 12/16(수)에 어머님과 함께 납골당에 다녀오기로 했습니다.
     이미 저장된 '언니생일' 일정·생활 할 일을 조용한 납골당 방문으로 한 번 바꿔 둡니다. */
  var MEMORIAL_NOTE = '12/16(수) · 어머님과 함께 · 12/17은 언니 생일이라 조용히 기억하는 날';
  var SISTER_BDAY = /언니\s*생일/;

  function toMemorialVisit(s) {
    s.date = '2026-12-16';
    delete s.endDate;
    s.allDay = true;
    s.time = '';
    s.title = '납골당 방문';
    s.short = '납골당 방문 (엄마와)';
    s.cat = 'family';
    s.note = MEMORIAL_NOTE;
  }

  function dropMailReminders(saved) {
    if (Array.isArray(saved.reminders)) {
      saved.reminders = saved.reminders.filter(function (r) {
        return !r || DROP_REMINDER_IDS.indexOf(r.id) === -1;
      });
    }
  }

  function sisterBirthdayToMemorial(saved) {
    if (Array.isArray(saved.schedules)) {
      var hasVisit = saved.schedules.some(function (x) { return x && /납골당/.test(String(x.title || '')); });
      saved.schedules = saved.schedules.filter(function (x) {
        if (!x || !SISTER_BDAY.test(String(x.title || ''))) return true;
        if (hasVisit) return false;   /* 이미 12/16 납골당 일정이 있으면 생일 항목만 정리 */
        toMemorialVisit(x);
        hasVisit = true;
        return true;
      });
    }
    if (Array.isArray(saved.chores)) {
      saved.chores.forEach(function (c) {
        if (!c || !SISTER_BDAY.test(String(c.text || ''))) return;
        c.text = '납골당 방문 준비 (12/16 · 엄마와)';
      });
    }
  }

  /* 2026-12-01: 12/14 건강검진을 12/7(월)이나 12/11(금)로 옮기는 전화를 12/1 09:00에 걸기로 했습니다.
     기본 데이터에 넣은 일정·알림이 이미 열어 둔 기기의 저장본에도 한 번씩 들어가도록 합니다.
     이미 있는 항목·사용자가 추가한 일정·메모·체크는 그대로 둡니다. */
  var CHECKUP_CALL_RE = /건강검진\s*예약\s*변경/;
  var CHECKUP_CALL_SCHED = {
    id: 's19', date: '2026-12-01', time: '09:00',
    title: '건강검진 예약 변경 전화 (12/7 또는 12/11)',
    short: '건강검진 변경 전화 09:00', cat: 'personal',
    note: '12/14 예정 건강검진을 12/7(월)이나 12/11(금)로 변경 전화하기', done: false
  };
  var CHECKUP_CALL_REM = {
    id: 'r5', due: '2026-12-01', time: '09:00',
    title: '건강검진 예약 변경 전화 (12/7 또는 12/11)',
    short: '건강검진 변경 전화',
    detail: '12/14 예정 건강검진을 12/7(월)이나 12/11(금)로 변경 전화하기', done: false
  };

  function addCheckupCall(saved) {
    if (!Array.isArray(saved.schedules)) saved.schedules = [];
    if (!Array.isArray(saved.reminders)) saved.reminders = [];
    var sched = saved.schedules.some(function (x) {
      return x && (x.id === CHECKUP_CALL_SCHED.id || CHECKUP_CALL_RE.test(String(x.title || '')));
    });
    if (!sched) saved.schedules.push(clone(CHECKUP_CALL_SCHED));
    var rem = saved.reminders.some(function (x) {
      return x && (x.id === CHECKUP_CALL_REM.id || CHECKUP_CALL_RE.test(String(x.title || '')));
    });
    if (!rem) saved.reminders.push(clone(CHECKUP_CALL_REM));
  }

  /* 2026-12-01: 💻 디지털 탭에 🎬 오늘 클립 챌린지 · 🧵 스레드 쿠파스를 추가했습니다.
     이미 열어 둔 기기의 저장본에는 이 두 묶음이 없으므로 기본값({ weeks:{}, days:{} })만 채우고,
     youtube·nomad·일정·알림·메모 등 기존 저장 내용은 그대로 둡니다.
     쿠파스 날짜별 체크는 최근 60일만 남기고 오래된 날짜 키를 정리합니다. */
  var COUPAS_KEEP_DAYS = 60;

  function fillDigitalExtras(saved, seed) {
    var d = saved.digital;
    if (!d || typeof d !== 'object') return;
    if (!d.clip || typeof d.clip !== 'object') d.clip = clone(seed.digital.clip);
    if (!d.clip.weeks || typeof d.clip.weeks !== 'object') d.clip.weeks = {};
    if (!d.coupas || typeof d.coupas !== 'object') d.coupas = clone(seed.digital.coupas);
    if (!d.coupas.days || typeof d.coupas.days !== 'object') d.coupas.days = {};

    var days = d.coupas.days;
    Object.keys(days).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) delete days[k];
    });
    var cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - COUPAS_KEEP_DAYS);
    var cut = cutoff.getFullYear() + '-' + ('0' + (cutoff.getMonth() + 1)).slice(-2) + '-' + ('0' + cutoff.getDate()).slice(-2);
    Object.keys(days).forEach(function (k) {
      if (k < cut) delete days[k];
    });
  }

  /* 2026-12-01: 유튜브는 팬튜브 · 취미 채널이라 수익화 목표를 두지 않습니다.
     그래서 기본 파이프라인의 '유튜브 수익화 조건 확인'(p1)을 빼고, 수익화는 쿠파스 루틴과
     네이버 오늘 클립 챌린지로 시작하는 자리를 새로 넣습니다. 이미 열어 둔 기기에도 한 번 반영합니다. */
  var NOMAD_DROP_IDS = ['p1'];
  var NOMAD_NEW_ITEMS = [
    { id: 'p5', text: '쿠파스 루틴 자리잡기 (스레드 다이어트 · 하루 3회)', done: false },
    { id: 'p6', text: '네이버 오늘 클립 챌린지 주간 미션 채우기 (동영상 3+2 · 게시물 5+4)', done: false }
  ];

  function nomadMonetizationRoutine(saved) {
    var d = saved.digital;
    if (!d || !d.nomad) return;
    if (!Array.isArray(d.nomad.pipeline)) d.nomad.pipeline = [];
    var pipeline = d.nomad.pipeline.filter(function (x) {
      return !x || NOMAD_DROP_IDS.indexOf(x.id) === -1;
    });
    NOMAD_NEW_ITEMS.forEach(function (it) {
      var exists = pipeline.some(function (x) {
        return x && (x.id === it.id || String(x.text || '').indexOf(it.text.slice(0, 8)) === 0);
      });
      if (!exists) pipeline.push(clone(it));
    });
    d.nomad.pipeline = pipeline;
  }

  /* 2026-12-01: 호주 여행 중 2/17 멜버른 → 시드니 이동 비행기를 '예약하는' 일로 분명히 하려고
     기본 문구를 '국내선 예약 확인'에서 '이동 비행기 예약'으로 바꿨고, 같은 일을 🏠 집·생활 탭
     할 일 목록에도 넣었습니다. 이미 열어 둔 기기의 저장본에도 한 번 반영합니다
     (체크 상태·사용자가 추가한 항목은 그대로). */
  var AU_FLIGHT_AU_TEXT = '멜버른 → 시드니 이동 비행기 예약 (2/17)';
  var AU_FLIGHT_CHORE_TEXT = '호주 멜버른 → 시드니 이동 비행기 예약 (2/17)';
  var AU_FLIGHT_OLD_RE = /국내선\s*예약\s*확인|멜버른\s*→\s*시드니.*국내선/;
  var AU_FLIGHT_RE = /멜버른\s*→\s*시드니/;

  function addAuFlightTodo(saved) {
    if (!Array.isArray(saved.au)) saved.au = [];
    var found = null;
    saved.au.forEach(function (x) { if (x && x.id === 'a4') found = x; });
    if (found) {
      if (AU_FLIGHT_OLD_RE.test(String(found.text || ''))) found.text = AU_FLIGHT_AU_TEXT;
    } else {
      saved.au.push({ id: 'a4', text: AU_FLIGHT_AU_TEXT, done: false });
    }

    if (!Array.isArray(saved.chores)) saved.chores = [];
    var has = saved.chores.some(function (x) {
      return x && (x.id === 'c5' || AU_FLIGHT_RE.test(String(x.text || '')));
    });
    if (!has) saved.chores.push({ id: 'c5', text: AU_FLIGHT_CHORE_TEXT, done: false });
  }

  /* 2026-12-01: 2/17 멜버른 → 시드니 버진 오스트레일리아 VA 849 (PNR URZHAL) 예약을 마쳤습니다.
     이미 열어 둔 기기의 저장본에서도 그 두 할 일(🏠 집·생활 c5 · 호주 a4)을 '완료'로 체크하고,
     호주 여행 메모(m1)에 예약 내용을 덧붙입니다(기존 메모는 그대로 두고, URZHAL이 이미 있으면 건너뜁니다). */
  var AU_FLIGHT_BOOKED_LINE = '2/17 14:00 멜버른 → 15:25 시드니 (버진 VA 849 · PNR URZHAL · 좌석 21A/B/C · 위탁 23kg)';
  var AU_FLIGHT_MEMO_BEFORE = '2/22 21:55 시드니 출발';

  function markAuFlightBooked(saved) {
    function tick(list, id) {
      if (!Array.isArray(list)) return;
      list.forEach(function (x) { if (x && x.id === id) x.done = true; });
    }
    tick(saved.chores, 'c5');
    tick(saved.au, 'a4');

    if (!Array.isArray(saved.memos)) return;
    var memo = null;
    saved.memos.forEach(function (m) { if (m && m.id === 'm1') memo = m; });
    if (!memo) return;
    var body = String(memo.body || '');
    if (body.indexOf('URZHAL') !== -1) return;

    /* 날짜 순서대로 읽히도록 2/22 시드니 출발 줄 바로 앞에 넣고, 그 줄이 없으면 끝에 붙입니다. */
    var at = body.indexOf(AU_FLIGHT_MEMO_BEFORE);
    if (at > 0 && body.charAt(at - 1) === '\n') {
      memo.body = body.slice(0, at) + AU_FLIGHT_BOOKED_LINE + '\n' + body.slice(at);
    } else {
      memo.body = body + (body ? '\n' : '') + AU_FLIGHT_BOOKED_LINE;
    }
  }

  /* 2026-12-01: BTS 콘서트(멜버른 2/12·13, 시드니 2/20·21)와 확정 숙소 3곳이 정해졌습니다.
     이미 열어 둔 기기의 저장본에서도 호주 여행 메모(m1)에 날짜 순서대로 한 번만 들어가게 합니다.
     사용자가 고친 다른 줄·다른 메모는 그대로 둡니다. */
  var AU_TRIP_MEMO_HEADER = '확정된 항공권 · 숙소 · 콘서트 정보';
  var AU_TRIP_MEMO_OLD_HEADERS = ['확정된 항공권 · 숙소 정보를 여기에 적어 두세요.'];
  var AU_TRIP_MEMO_LINES = [
    '2/10 08:00 인천 출국 → 20:30 멜버른 도착',
    '숙소 2/10~11 홀리데이 인 멜버른 에어포트',
    '숙소 2/11~17 Stylish Apt in West Side Place (발코니 · 수영장)',
    'BTS 콘서트 2/12 · 2/13 멜버른 (2/12 AFPR-13308)',
    '2/17 14:00 멜버른 → 15:25 시드니 (버진 VA 849 · PNR URZHAL · 좌석 21A/B/C · 위탁 23kg)',
    '숙소 2/17~22 2BR Apt in Strathfield Sleeps 6',
    'BTS 콘서트 2/20 · 2/21 시드니',
    '2/22 21:55 시드니 출발 → 2/23 06:35 입국'
  ];

  function mergeTripMemo(saved) {
    if (!Array.isArray(saved.memos)) return;
    var memo = null;
    saved.memos.forEach(function (m) { if (m && m.id === 'm1') memo = m; });
    if (!memo) return;

    var body = String(memo.body || '');
    var lines = body.trim() ? body.split('\n') : [AU_TRIP_MEMO_HEADER];
    lines = lines.map(function (l) {
      return AU_TRIP_MEMO_OLD_HEADERS.indexOf(String(l).trim()) !== -1 ? AU_TRIP_MEMO_HEADER : l;
    });

    AU_TRIP_MEMO_LINES.forEach(function (line) {
      var mine = AU_TRIP_MEMO_LINES.indexOf(line);
      var exists = lines.some(function (l) { return String(l).trim() === line; });
      if (exists) return;
      /* 뒤에 와야 할 줄이 이미 있으면 그 앞에, 없으면 맨 뒤에 넣습니다. */
      var at = -1;
      for (var i = 0; i < lines.length; i++) {
        var pos = AU_TRIP_MEMO_LINES.indexOf(String(lines[i]).trim());
        if (pos > mine) { at = i; break; }
      }
      if (at === -1) lines.push(line); else lines.splice(at, 0, line);
    });

    memo.body = lines.join('\n');
  }

  /* 2026-12-01: 2027-02-12 멜버른 1일차 BTS 콘서트 예약번호 AFPR-13308(AFL Event Office)을
     호주 여행 메모(m1)의 콘서트 줄에 한 번만 덧붙입니다. 이미 열어 둔 기기의 저장본에서도
     같은 줄이 두 개로 늘지 않게 줄을 바꿔 넣고, 사용자가 고친 다른 줄은 그대로 둡니다. */
  var AU_CONCERT_OLD_LINE = 'BTS 콘서트 2/12 · 2/13 멜버른';
  var AU_CONCERT_NEW_LINE = 'BTS 콘서트 2/12 · 2/13 멜버른 (2/12 AFPR-13308)';

  function addAuConcertBookingNo(saved) {
    if (!Array.isArray(saved.memos)) return;
    var memo = null;
    saved.memos.forEach(function (m) { if (m && m.id === 'm1') memo = m; });
    if (!memo) return;

    var body = String(memo.body || '');
    if (body.indexOf('AFPR-13308') !== -1) return;
    if (body.indexOf(AU_CONCERT_OLD_LINE) === -1) return;
    memo.body = body.split(AU_CONCERT_OLD_LINE).join(AU_CONCERT_NEW_LINE);
  }

  /* 2026-12-01: 호주·메모 탭의 항공권 · 숙소 · 콘서트를 전용 카드(FLIGHTS · STAYS · CONCERTS)로 나눠
     보여 주면서, 시스템이 채워 두었던 '호주 여행 메모'(m1)의 장문은 자유 메모장에서 뺐습니다.
     m1 내용이 시스템 기본 문구 그대로(머리글 + 9줄, 순서까지 같음)일 때만 한 번 지우고,
     사용자가 직접 고친 · 덧붙인 메모는 그대로 둡니다. */
  var AU_TRIP_DEFAULT_LINES = [AU_TRIP_MEMO_HEADER].concat(AU_TRIP_MEMO_LINES);

  function isDefaultTripMemo(body) {
    var lines = String(body || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
    if (lines.length !== AU_TRIP_DEFAULT_LINES.length) return false;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i] !== AU_TRIP_DEFAULT_LINES[i]) return false;
    }
    return true;
  }

  function dropDefaultTripMemo(saved) {
    if (!Array.isArray(saved.memos)) return;
    saved.memos = saved.memos.filter(function (m) {
      return !(m && m.id === 'm1' && isDefaultTripMemo(m.body));
    });
  }

  /* 2026-12-14: 호주·메모 탭을 '호주'와 '일본'으로 나누고 🇯🇵 일본 탭에 티켓팅 플래너를 넣었습니다.
     이미 열어 둔 기기의 저장본에는 이 체크 묶음이 없으므로 빈 상태({ steps:{}, status:{} })만 채웁니다.
     다른 탭의 일정·알림·메모·체크 상태는 그대로 둡니다. */
  function addJapanPlanner(saved) {
    if (!saved.japan || typeof saved.japan !== 'object') saved.japan = {};
    if (!saved.japan.steps || typeof saved.japan.steps !== 'object') saved.japan.steps = {};
    if (!saved.japan.status || typeof saved.japan.status !== 'object') saved.japan.status = {};
  }

  /* 2026-12-14: 🇯🇵 일본 탭에 새로 확정된 숙소·CD 주문을 반영했습니다.
     · 아파트먼트 호텔 신주쿠 4/24(토)~4/25(일) 1박 예약 완료(12/13) · 4/10~11은 미예약
     · 유니버설 뮤직 스토어 CD 구매 완료 — 주문번호 3-6771245 · 3,410엔 · 출하 예정 2027-01-29
     숙소·주문 정보는 data.js 표시 내용이라 저장본과 상관없이 보이고,
     이미 열어 둔 기기에는 STEP 01 '준비' 체크 중 CD 구매(st1-0a)만 새로 체크해 둡니다.
     사용자가 직접 체크·해제한 다른 항목은 건드리지 않습니다. */
  function markJapanCdBought(saved) {
    if (!saved.japan || typeof saved.japan !== 'object') saved.japan = {};
    if (!saved.japan.steps || typeof saved.japan.steps !== 'object') saved.japan.steps = {};
    if (!saved.japan.status || typeof saved.japan.status !== 'object') saved.japan.status = {};
    if (!Object.prototype.hasOwnProperty.call(saved.japan.steps, 'st1-0a')) {
      saved.japan.steps['st1-0a'] = true;
    }
  }

  var MIGRATIONS = [
    { id: 'drop-mail-reminders-2026-11-30', run: dropMailReminders },
    { id: 'sister-birthday-to-memorial-2026-11-30', run: sisterBirthdayToMemorial },
    { id: 'add-checkup-call-2026-12-01', run: addCheckupCall },
    { id: 'nomad-monetization-routine-2026-12-01', run: nomadMonetizationRoutine },
    { id: 'add-au-flight-todo-2026-12-01', run: addAuFlightTodo },
    { id: 'au-flight-booked-urhzal-2026-12-01', run: markAuFlightBooked },
    { id: 'au-concerts-hotels-2026-12-01', run: mergeTripMemo },
    { id: 'au-afpr-13308-2026-12-01', run: addAuConcertBookingNo },
    { id: 'au-memo-to-cards-2026-12-01', run: dropDefaultTripMemo },
    { id: 'add-japan-planner-2026-12-14', run: addJapanPlanner },
    { id: 'japan-cd-bought-2026-12-14', run: markJapanCdBought }
  ];

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function migrate(saved) {
    var applied = Array.isArray(saved.migrations) ? saved.migrations.slice() : [];
    MIGRATIONS.forEach(function (m) {
      if (applied.indexOf(m.id) !== -1) return;
      m.run(saved);
      applied.push(m.id);
    });
    saved.migrations = applied;
  }

  function load() {
    var saved = null;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) { saved = null; }

    if (!saved || typeof saved !== 'object') {
      saved = clone(window.SOSeed);
    } else {
      // 빠진 묶음이 있으면 기본값으로 채워 둡니다 (구버전 저장본 보호)
      var seed = window.SOSeed;
      ['schedules', 'reminders', 'kids', 'chores', 'au', 'memos'].forEach(function (k) {
        if (!Array.isArray(saved[k])) saved[k] = clone(seed[k]);
      });
      if (!saved.lectureChecks || typeof saved.lectureChecks !== 'object') saved.lectureChecks = {};

      /* 2026-11-30: 💻 디지털 탭 추가 — 예전 저장본에는 이 묶음이 없으므로 기본값으로 채웁니다. */
      if (!saved.digital || typeof saved.digital !== 'object') {
        saved.digital = clone(seed.digital);
      } else {
        ['youtube', 'nomad'].forEach(function (g) {
          if (!saved.digital[g] || typeof saved.digital[g] !== 'object') saved.digital[g] = clone(seed.digital[g]);
        });
        ['checklist', 'log', 'ideas'].forEach(function (k) {
          if (!Array.isArray(saved.digital.youtube[k])) saved.digital.youtube[k] = clone(seed.digital.youtube[k]);
        });
        ['prep', 'pipeline', 'workspace', 'memos'].forEach(function (k) {
          if (!Array.isArray(saved.digital.nomad[k])) saved.digital.nomad[k] = clone(seed.digital.nomad[k]);
        });
        if (typeof saved.digital.youtube.goal !== 'string') saved.digital.youtube.goal = '';
      }
      /* 2026-12-01: 클립 챌린지 · 쿠파스 묶음이 없으면 채웁니다 (기존 값은 유지). */
      fillDigitalExtras(saved, seed);

      /* 2026-12-14: 🇯🇵 일본 콘서트 티켓팅 플래너 체크 묶음. */
      if (!saved.japan || typeof saved.japan !== 'object') saved.japan = clone(seed.japan);

      /* 2026-12-01: 📖 KBS 한국어능력시험 공부 — 날짜별 체크만 있으면 됩니다. */
      if (!saved.study || typeof saved.study !== 'object') saved.study = clone(seed.study);
      if (!saved.study.kbs || typeof saved.study.kbs !== 'object') saved.study.kbs = clone(seed.study.kbs);
      if (!saved.study.kbs.days || typeof saved.study.kbs.days !== 'object') saved.study.kbs.days = {};
    }
    migrate(saved);
    save(saved);
    return saved;
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 사생활 보호 모드 등 */ }
  }

  window.SOStore = { load: load, save: save, KEY: KEY };
})();
