/* 선정 비서실 — 이 기기에 저장하기 (localStorage)
   처음 열면 기본 데이터(SOSeed)를 복사해 두고, 그 뒤로는 저장된 내용을 씁니다. */
(function () {
  'use strict';

  var KEY = 'seonjeong.office.v1';

  /* 2026-11-30: 메일(Gmail)에서 온 기본 알림 2건을 기본값에서 뺐습니다.
     이미 열어 둔 기기의 저장본에도 남아 있으므로, 이 ID 2개만 한 번 정리합니다.
     사용자가 직접 추가한 알림·체크 상태·메모는 그대로 둡니다. */
  var DROP_REMINDER_IDS = ['r1', 'r4'];
  var MIGRATION = 'drop-mail-reminders-2026-11-30';

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function migrate(saved) {
    var applied = Array.isArray(saved.migrations) ? saved.migrations : [];
    if (applied.indexOf(MIGRATION) !== -1) return;
    if (Array.isArray(saved.reminders)) {
      saved.reminders = saved.reminders.filter(function (r) {
        return !r || DROP_REMINDER_IDS.indexOf(r.id) === -1;
      });
    }
    saved.migrations = applied.concat(MIGRATION);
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
