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

  var MIGRATIONS = [
    { id: 'drop-mail-reminders-2026-11-30', run: dropMailReminders },
    { id: 'sister-birthday-to-memorial-2026-11-30', run: sisterBirthdayToMemorial },
    { id: 'add-checkup-call-2026-12-01', run: addCheckupCall }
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
