/* 선정 비서실 — 화면 그리기와 동작
   오피스(허브) · 일정·알림 · 강의·업무 · 집·생활 · 호주 · 일본 · 디지털 */
(function () {
  'use strict';

  var state = window.SOStore.load();
  var tab = 'office';
  var workFilter = 'all';
  /* 📅 일정·알림 탭 달력 — 보여 줄 달(YYYY-MM)과 고른 날짜(YYYY-MM-DD). 기본은 오늘. */
  var calMonth = todayStr().slice(0, 7);
  var calPick = todayStr();

  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];
  var CATS = {
    lecture: { label: '강의', cls: 'tag-lecture' },
    work: { label: '업무', cls: 'tag-work' },
    family: { label: '가족', cls: 'tag-family' },
    personal: { label: '개인', cls: 'tag-personal' },
    travel: { label: '여행', cls: 'tag-travel' }
  };

  /* ---------- 작은 도우미 ---------- */
  function el(id) { return document.getElementById(id); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function parseYmd(s) {
    var a = String(s).split('-');
    return new Date(+a[0], +a[1] - 1, +a[2]);
  }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  var TODAY = startOfDay(new Date());
  function todayStr() { return ymd(new Date()); }
  function daysUntil(s) { return Math.round((parseYmd(s) - TODAY) / 86400000); }
  function md(s) { var d = parseYmd(s); return (d.getMonth() + 1) + '/' + d.getDate(); }
  function dot(s) { var d = parseYmd(s); return p2(d.getMonth() + 1) + '.' + p2(d.getDate()); }
  function dateLong(s) { var d = parseYmd(s); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + WEEK[d.getDay()] + ')'; }
  function dateShort(s) { var d = parseYmd(s); return (d.getMonth() + 1) + '.' + p2(d.getDate()) + ' (' + WEEK[d.getDay()] + ')'; }
  function ddayText(s) {
    var n = daysUntil(s);
    if (n === 0) return 'D-DAY';
    if (n > 0) return 'D-' + n;
    return 'D+' + (-n);
  }
  function ddayCls(s) {
    var n = daysUntil(s);
    if (n === 0) return 'dday is-today';
    if (n > 0 && n <= 7) return 'dday is-soon';
    if (n < 0) return 'dday is-past';
    return 'dday';
  }
  function timeText(it) {
    if (it.timeLabel) return it.timeLabel;
    if (it.allDay || !it.time) return '종일';
    return it.time + (it.endTime ? '–' + it.endTime : '');
  }
  function uid(p) { return (p || 'u') + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function sortSched(a, b) {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    var at = a.allDay ? '00:00' : (a.time || '99:99');
    var bt = b.allDay ? '00:00' : (b.time || '99:99');
    return at < bt ? -1 : at > bt ? 1 : 0;
  }
  function pendSchedules() {
    return state.schedules.filter(function (s) { return !s.done; }).sort(sortSched);
  }
  function isCat(s, c) { return s.cat === c; }

  /* ---------- 💻 디지털 도우미 ---------- */
  /* 'youtube.checklist'처럼 점으로 이어진 경로의 배열을 읽습니다. */
  function digListAt(path) {
    var keys = String(path).split('.');
    var node = state.digital;
    for (var i = 0; i < keys.length - 1; i++) {
      if (!node || typeof node !== 'object') return [];
      node = node[keys[i]];
    }
    var last = keys[keys.length - 1];
    if (!node || typeof node !== 'object') return [];
    if (!Array.isArray(node[last])) node[last] = [];
    return node[last];
  }

  var DIG_CHECK_LISTS = ['photos', 'shorts'];

  /* 🎤 강의·업무 탭의 업무 할 일 (2026-12-15 추가) */
  function worksLeft() {
    return (state.works || []).filter(function (w) { return !w.done; }).length;
  }
  function worksCount() {
    var list = state.works || [];
    return {
      done: list.filter(function (w) { return w.done; }).length,
      total: list.length,
      left: list.filter(function (w) { return !w.done; }).length
    };
  }

  function digCount(list) {
    var items = digListAt(list);
    return {
      done: items.filter(function (x) { return x.done; }).length,
      total: items.length,
      left: items.filter(function (x) { return !x.done; }).length
    };
  }

  function digLeft() {
    return DIG_CHECK_LISTS.reduce(function (n, p) { return n + digCount(p).left; }, 0);
  }

  /* ---------- 금액 표기 ---------- */
  /* 금액은 ₩ 기호로 (예: ₩257,657) */
  function wonSym(n) {
    return '₩' + String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* 📖 KBS 한국어능력시험 공부 — 날짜별 체크 · 매일 한 페이지라도 풀기 */
  function kbsStore() {
    if (!state.study || typeof state.study !== 'object') state.study = {};
    var s = state.study.kbs;
    if (!s || typeof s !== 'object') { state.study.kbs = { days: {} }; s = state.study.kbs; }
    if (!s.days || typeof s.days !== 'object') s.days = {};
    return s;
  }
  function kbsDone(key) { return !!(kbsStore().days[key]); }
  function kbsTotal() {
    var days = kbsStore().days;
    return Object.keys(days).filter(function (k) { return days[k]; }).length;
  }
  /* 오늘 아직 안 했으면 어제까지의 연속 일수로 보여 줍니다. */
  function kbsStreak() {
    var d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
    if (!kbsDone(ymd(d))) d.setDate(d.getDate() - 1);
    var n = 0;
    while (kbsDone(ymd(d)) && n < 3650) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function kbsWeekDone() {
    var n = 0;
    for (var k = 0; k < 7; k++) {
      var d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - k);
      if (kbsDone(ymd(d))) n++;
    }
    return n;
  }

  /* 이번 달(=오늘 기준 YYYY-MM)에 걸치는 일정인지 — 기간 일정은 시작월·종료월 중 하나만 겹쳐도 포함 */
  function thisMonth() { return todayStr().slice(0, 7); }
  function inThisMonth(s) {
    if (!s || !s.date) return false;
    var m = thisMonth();
    var start = s.date.slice(0, 7);
    var end = (s.endDate || s.date).slice(0, 7);
    return start <= m && m <= end;
  }

  /* ---------- 오피스 화면 ---------- */
  function todayItems(pend) {
    var t = todayStr();
    return pend.filter(function (s) {
      return s.date === t || (s.endDate && s.date <= t && t <= s.endDate);
    });
  }

  function officeView() {
    var pend = pendSchedules();
    var todays = todayItems(pend);
    var next = pend.filter(function (s) { return daysUntil(s.date) > 0; })[0];

    var chipToday = todays.length ? ('오늘 ' + todays[0].short) : '오늘 일정 없음';
    var chipNext = next ? (md(next.date) + ' ' + next.short) : '다음 일정 없음';

    var schedCount = pend.filter(inThisMonth).length;   /* 오피스 칩은 이번 달 남은 일정 기준 */
    var lectureCount = pend.filter(function (s) {
      return (isCat(s, 'lecture') || isCat(s, 'work')) && daysUntil(s.endDate || s.date) >= 0;
    }).length + worksLeft();   /* 남은 강의·업무 일정 + 교안 정리 할 일 */
    var homeCount = state.chores.filter(function (c) { return !c.done; }).length + (kbsDone(todayStr()) ? 0 : 1);   /* 생활 할 일 + 오늘 공부 */
    var digitalCount = digLeft();   /* 디지털 탭의 남은 체크 (사진·영상 정리 + 쇼츠) */
    var auCount = state.au.filter(function (a) { return !a.done; }).length + state.memos.length;
    var jpCount = jpStepCount().left;   /* 일본 티켓팅 단계 중 남은 체크 */

    var parts = [
      { key: 'work', ico: '🎤', label: '강의·업무', cnt: lectureCount, cls: 'lav' },
      { key: 'schedule', ico: '🔔', label: '일정·알림', cnt: schedCount, cls: 'yel' },
      { key: 'home', ico: '🏠', label: '집·생활', cnt: homeCount, cls: 'grn' },
      { key: 'au', ico: '✈️', label: '호주', cnt: auCount, cls: 'blu' },
      { key: 'jp', ico: '🗼', label: '일본', cnt: jpCount, cls: 'pnk' },
      { key: 'digital', ico: '💻', label: '디지털', cnt: digitalCount, cls: 'sky' }
    ];

    var nextRem = state.reminders.filter(function (r) { return !r.done; })
      .sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0];
    var noteHtml = nextRem
      ? '<div class="hero-note">' +
          '<span class="hn-ico">🔔</span><span class="hn-label">가장 가까운 알림</span>' +
          '<strong class="hn-text">' + esc(nextRem.title) + '</strong>' +
          '<span class="' + ddayCls(nextRem.due) + '">' + ddayText(nextRem.due) + '</span>' +
        '</div>'
      : '';

    return '' +
      '<div class="office-grid">' +
        '<section class="hero">' +
          '<p class="eyebrow">WORKSPACE</p>' +
          '<h2>선정 님, 오늘 챙길<br><span class="mark">6개 파트</span>가 준비돼 있어요</h2>' +
          '<p class="sub">지도 위 핀을 누르면 그 자리의 파트가 바로 열려요.</p>' +
          '<div class="chips">' +
            '<span class="chip"><i class="c-green"></i>가동 6파트</span>' +
            '<span class="chip"><i class="c-amber"></i>' + esc(chipToday) + '</span>' +
            '<span class="chip"><i class="c-red"></i>' + esc(chipNext) + '</span>' +
          '</div>' +
          noteHtml +
          '<div class="grid2">' +
            parts.map(function (p) {
              return '<button type="button" class="part-btn' + (p.wide ? ' wide' : '') + '" data-act="go" data-tab="' + p.key + '">' +
                '<span class="pi ' + p.cls + '">' + p.ico + '</span>' +
                '<span class="pl">' + p.label + '</span>' +
                '<span class="cnt">' + p.cnt + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</section>' +

        '<section class="card map-card">' +
          '<div class="card-head">' +
            '<span class="card-title">OFFICE MAP · 6 ROOMS</span>' +
            '<span class="card-hint">핀을 눌러 이동</span>' +
          '</div>' +
          '<div class="map-wrap">' +
            '<img src="assets/office-map.png" alt="써니크가 앉아 있는 3D 오피스">' +
            '<button type="button" class="pin pin-bell" data-act="go" data-tab="schedule" style="left:22%;top:27%">' +
              '<span class="pin-ico">🔔</span><span class="pin-tx">일정·알림</span><i class="pin-dot c-red"></i>' +
            '</button>' +
            '<button type="button" class="pin pin-mic" data-act="go" data-tab="work" style="left:72%;top:34%">' +
              '<span class="pin-ico">🎤</span><span class="pin-tx">강의·업무</span><i class="pin-dot c-amber"></i>' +
            '</button>' +
            '<button type="button" class="pin pin-plane" data-act="go" data-tab="au" style="left:21%;top:53%">' +
              '<span class="pin-ico">✈️</span><span class="pin-tx">호주</span><i class="pin-dot c-teal"></i>' +
            '</button>' +
            '<button type="button" class="pin pin-jp" data-act="go" data-tab="jp" style="left:41%;top:87%">' +
              '<span class="pin-ico">🗼</span><span class="pin-tx">일본</span><i class="pin-dot c-pink"></i>' +
            '</button>' +
            '<button type="button" class="pin pin-home" data-act="go" data-tab="home" style="left:73%;top:63%">' +
              '<span class="pin-ico">🏠</span><span class="pin-tx">집·생활</span><i class="pin-dot c-green"></i>' +
            '</button>' +
            '<button type="button" class="pin pin-digital" data-act="go" data-tab="digital" style="left:46%;top:21%">' +
              '<span class="pin-ico">💻</span><span class="pin-tx">디지털</span><i class="pin-dot c-sky"></i>' +
            '</button>' +
          '</div>' +
          '<p class="map-foot">6개 방 모두 오늘 열려 있어요 · 비서 써니크</p>' +
        '</section>' +
      '</div>' +

      '<section class="card today-card">' +
        '<div class="card-head">' +
          '<span class="card-title">TODAY · ' + dot(todayStr()) + '</span>' +
          '<span class="card-hint">' + esc(dateLong(todayStr())) + '</span>' +
        '</div>' +
        (todays.length
          ? todays.map(function (s) { return miniRow(s); }).join('')
          : '<p class="empty-line">오늘은 비어 있어요. 여유로운 하루 보내세요.</p>') +
        kbsMini() +
      '</section>';
  }

  function kbsMini() {
    var done = kbsDone(todayStr());
    return '<div class="mini-row study-mini' + (done ? ' is-done' : '') + '">' +
      '<button type="button" class="check sm" data-act="toggle-kbs" aria-label="KBS 한국어능력시험 오늘 공부 체크">✓</button>' +
      '<span class="mini-time">📖</span>' +
      '<span class="mini-title">KBS 한국어능력시험 공부</span>' +
      '<span class="kbs-badge' + (done ? ' done' : '') + '">' + (done ? '완료' : '오늘 할 일') + '</span>' +
    '</div>';
  }

  function miniRow(s) {
    return '<div class="mini-row">' +
      '<span class="mini-time">' + esc(timeText(s)) + '</span>' +
      '<span class="mini-title">' + esc(s.title) + '</span>' +
      '<span class="' + ddayCls(s.date) + '">' + ddayText(s.date) + '</span>' +
    '</div>';
  }

  /* ---------- 일정·알림 화면 ---------- */
  function schedRow(s) {
    var cat = CATS[s.cat] || CATS.personal;
    var range = s.endDate ? (dateShort(s.date) + ' ~ ' + dateShort(s.endDate)) : dateShort(s.date);
    return '<div class="row' + (s.done ? ' is-done' : '') + '">' +
      '<button type="button" class="check" data-act="toggle-sched" data-id="' + s.id + '" aria-label="완료 체크">✓</button>' +
      '<div class="r-main">' +
        '<div class="r-top">' +
          '<span class="r-title">' + esc(s.title) + '</span>' +
          '<span class="' + ddayCls(s.date) + '">' + ddayText(s.date) + '</span>' +
        '</div>' +
        '<div class="r-meta">' +
          '<span class="tag ' + cat.cls + '">' + cat.label + '</span>' +
          '<span class="r-date">' + esc(range) + ' · ' + esc(timeText(s)) + '</span>' +
        '</div>' +
        (s.note ? '<p class="r-note">' + esc(s.note) + '</p>' : '') +
      '</div>' +
      '<button type="button" class="del" data-act="del-sched" data-id="' + s.id + '" aria-label="삭제">✕</button>' +
    '</div>';
  }

  function remindRow(r) {
    return '<div class="row remind' + (r.done ? ' is-done' : '') + '">' +
      '<button type="button" class="check" data-act="toggle-rem" data-id="' + r.id + '" aria-label="확인 완료">✓</button>' +
      '<div class="r-main">' +
        '<div class="r-top">' +
          '<span class="r-title">' + esc(r.title) + '</span>' +
          '<span class="' + ddayCls(r.due) + '">' + ddayText(r.due) + '</span>' +
        '</div>' +
        '<div class="r-meta"><span class="r-date">' + esc(dateShort(r.due)) + (r.time ? ' · ' + esc(r.time) : '') + '</span></div>' +
        (r.detail ? '<p class="r-note">' + esc(r.detail) + '</p>' : '') +
      '</div>' +
      '<button type="button" class="del" data-act="del-rem" data-id="' + r.id + '" aria-label="삭제">✕</button>' +
    '</div>';
  }

  /* 📅 Google 캘린더 동기화 — 앱을 열 때 1회, 일정·알림 탭으로 올 때와 앱으로 돌아올 때
     마지막 확인에서 60초가 지났으면 다시 읽어 옵니다. 실패해도 이 기기 일정은 그대로 씁니다. */
  var gcalBusy = false;
  var gcalLastTry = 0;

  function syncLine() {
    var at = state.gcalSyncedAt ? new Date(state.gcalSyncedAt) : null;
    if (!at) return '🗓 Google 캘린더 자동 반영 · 확인 중…';
    return '🗓 Google 캘린더 자동 반영 · 마지막 확인 ' + p2(at.getHours()) + ':' + p2(at.getMinutes());
  }

  function syncGcal(force) {
    if (!window.SOStore || !window.SOStore.syncSchedules) return;
    var now = Date.now();
    if (gcalBusy) return;
    if (!force && gcalLastTry && now - gcalLastTry < 60000) return;
    gcalBusy = true;
    gcalLastTry = now;
    window.SOStore.syncSchedules(state).then(function (res) {
      gcalBusy = false;
      if (res && res.changed) render();
      else if (tab === 'schedule') { var line = document.querySelector('.cal-sync'); if (line) line.textContent = syncLine(); }
    }, function () {
      gcalBusy = false;
    });
  }

  /* 📅 달력 도우미 — 그 날짜에 걸치는 일정(기간 일정 포함)을 읽습니다. */
  function schedOn(dateStr) {
    return state.schedules.filter(function (s) {
      if (!s || !s.date) return false;
      return s.date <= dateStr && dateStr <= (s.endDate || s.date);
    }).sort(sortSched);
  }

  function calLabel(monthKey) {
    var d = parseYmd(monthKey + '-01');
    return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월';
  }

  /* 달을 옮기면 고른 날짜도 그 달 1일로 옮겨, 아래 목록이 빈 달을 가리키지 않게 합니다. */
  function shiftMonth(step) {
    var d = parseYmd(calMonth + '-01');
    d.setMonth(d.getMonth() + step);
    calMonth = ymd(d).slice(0, 7);
    if (calPick.slice(0, 7) !== calMonth) calPick = calMonth + '-01';
  }

  function calDots(items) {
    var seen = {};
    var out = '';
    items.forEach(function (s) {
      var cat = CATS[s.cat] || CATS.personal;
      if (seen[cat.cls]) return;
      seen[cat.cls] = 1;
      out += '<i class="cal-dot ' + cat.cls.replace('tag-', 'dot-') + '"></i>';
    });
    return out;
  }

  function calGrid() {
    var first = parseYmd(calMonth + '-01');
    var y = first.getFullYear();
    var mo = first.getMonth();
    var daysIn = new Date(y, mo + 1, 0).getDate();
    var cells = [];
    var i;
    for (i = 0; i < first.getDay(); i++) cells.push('<span class="cal-cell is-blank" aria-hidden="true"></span>');
    for (var d = 1; d <= daysIn; d++) {
      var key = calMonth + '-' + p2(d);
      var items = schedOn(key);
      var cls = 'cal-cell' +
        (key === todayStr() ? ' is-today' : '') +
        (key === calPick ? ' is-sel' : '') +
        (items.length ? ' has' : '');
      cells.push('<button type="button" class="' + cls + '" data-act="cal-pick" data-date="' + key + '"' +
        ' aria-label="' + esc(dateShort(key) + (items.length ? ' 일정 ' + items.length + '개' : ' 일정 없음')) + '"' +
        (key === calPick ? ' aria-current="date"' : '') + '>' +
        '<span class="cal-day">' + d + '</span>' +
        (items.length
          ? '<span class="cal-dots">' + calDots(items) + '</span>' +
            (items.length > 1 ? '<span class="cal-n">' + items.length + '</span>' : '')
          : '') +
        '</button>');
    }
    return '<div class="cal-week">' + WEEK.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>' +
      '<div class="cal-grid">' + cells.join('') + '</div>';
  }

  function calDayList() {
    var items = schedOn(calPick);
    var pending = items.filter(function (s) { return !s.done; });
    var done = items.filter(function (s) { return s.done; });
    return '<div class="cal-sel-head">' +
        '<span class="cal-sel-date">' + esc(dateLong(calPick)) + '</span>' +
        '<span class="cal-sel-n">' + (items.length ? items.length + '개' : '일정 없음') + '</span>' +
      '</div>' +
      (items.length
        ? '<div class="list">' +
            pending.map(schedRow).join('') +
            (done.length ? '<p class="month-line muted">완료한 일정 ' + done.length + '개</p>' + done.map(schedRow).join('') : '') +
          '</div>'
        : '<p class="empty-line">이 날은 일정이 없어요. 아래에서 바로 추가할 수 있어요.</p>');
  }

  function scheduleView() {
    var left = state.reminders.filter(function (r) { return !r.done; }).length;
    var monthCount = state.schedules.filter(function (s) {
      return !s.done && s.date.slice(0, 7) <= calMonth && calMonth <= (s.endDate || s.date).slice(0, 7);
    }).length;

    return '<div class="split">' +
      '<section class="card cal-card">' +
        '<div class="card-head">' +
          '<span class="card-title">SCHEDULE · 달력</span>' +
          '<span class="card-hint">' + (monthCount ? '이 달 일정 ' + monthCount + '개' : '이 달 일정 없음') + '</span>' +
        '</div>' +
        '<div class="cal-bar">' +
          '<button type="button" class="cal-nav" data-act="cal-prev" aria-label="이전 달">‹</button>' +
          '<span class="cal-now">' + esc(calLabel(calMonth)) + '</span>' +
          '<button type="button" class="cal-nav" data-act="cal-next" aria-label="다음 달">›</button>' +
          '<button type="button" class="cal-today" data-act="cal-today">오늘</button>' +
        '</div>' +
        calGrid() +
        '<p class="cal-sync">' + syncLine() + '</p>' +
        '<div class="cal-sel">' + calDayList() + '</div>' +
        '<form class="addform" data-form="sched">' +
          '<div class="addform-row">' +
            '<input type="date" name="date" value="' + esc(calPick) + '" required aria-label="날짜">' +
            '<input type="time" name="time" aria-label="시각 (비우면 종일)">' +
            '<select name="cat" aria-label="구분">' +
              '<option value="lecture">강의</option>' +
              '<option value="work">업무</option>' +
              '<option value="family">가족</option>' +
              '<option value="personal" selected>개인</option>' +
              '<option value="travel">여행</option>' +
            '</select>' +
          '</div>' +
          '<div class="addform-row">' +
            '<input type="text" name="title" placeholder="일정 제목을 적어 주세요" required maxlength="60">' +
            '<button type="submit" class="btn-add">추가</button>' +
          '</div>' +
        '</form>' +
      '</section>' +

      '<section class="card">' +
        '<div class="card-head">' +
          '<span class="card-title">CHECK · 챙겨야 할 알림</span>' +
          '<span class="card-hint">' + left + '개 남음</span>' +
        '</div>' +
        '<div class="list">' +
          state.reminders.slice().sort(function (a, b) { return a.due < b.due ? -1 : 1; }).map(remindRow).join('') +
        '</div>' +
        '<form class="addform" data-form="rem">' +
          '<div class="addform-row">' +
            '<input type="date" name="due" value="' + todayStr() + '" required aria-label="날짜">' +
            '<input type="time" name="time" aria-label="시각">' +
          '</div>' +
          '<div class="addform-row">' +
            '<input type="text" name="title" placeholder="챙길 알림을 적어 주세요" required maxlength="60">' +
            '<button type="submit" class="btn-add">추가</button>' +
          '</div>' +
        '</form>' +
      '</section>' +
    '</div>';
  }

  /* ---------- 강의·업무 화면 ---------- */
  function ensureLecture(id, title) {
    if (state.lectureChecks[id]) return state.lectureChecks[id];
    var base = /비대면|온라인|줌|zoom/i.test(title)
      ? ['화상회의 링크 · 접속 테스트', '교안 최종 확인', '화면 공유 · 음성 점검']
      : ['교안 최종 확인', '유인물 · 자료 준비', '노트북 · 프로젝터 · 장비 점검'];
    state.lectureChecks[id] = base.map(function (t) { return { id: uid('l'), text: t, done: false }; });
    window.SOStore.save(state);
    return state.lectureChecks[id];
  }

  function lecCard(s) {
    var items = ensureLecture(s.id, s.title);
    var doneN = items.filter(function (i) { return i.done; }).length;
    var pct = items.length ? Math.round((doneN / items.length) * 100) : 0;
    var cat = CATS[s.cat] || CATS.lecture;
    return '<article class="lec-card">' +
      '<div class="lec-top">' +
        '<div>' +
          '<span class="tag ' + cat.cls + '">' + cat.label + '</span>' +
          '<h3 class="lec-title">' + esc(s.title) + '</h3>' +
        '</div>' +
        '<span class="' + ddayCls(s.date) + '">' + ddayText(s.date) + '</span>' +
      '</div>' +
      '<p class="lec-meta">' + esc(dateShort(s.date)) + ' · ' + esc(timeText(s)) +
        (s.note ? ' · ' + esc(s.note) : '') + '</p>' +
      '<div class="lec-progress"><span class="bar"><i style="width:' + pct + '%"></i></span><span class="pct">' + doneN + '/' + items.length + '</span></div>' +
      '<ul class="checklist">' +
        items.map(function (i) {
          return '<li class="' + (i.done ? 'is-done' : '') + '">' +
            '<button type="button" class="check sm" data-act="toggle-lec" data-lec="' + s.id + '" data-item="' + i.id + '" aria-label="체크">✓</button>' +
            '<span class="ci-text">' + esc(i.text) + '</span>' +
            '<button type="button" class="del" data-act="del-lec" data-lec="' + s.id + '" data-item="' + i.id + '" aria-label="삭제">✕</button>' +
          '</li>';
        }).join('') +
      '</ul>' +
      '<form class="inline-add" data-form="lec" data-lec="' + s.id + '">' +
        '<input type="text" name="text" placeholder="준비 항목 추가 (예: 명단 출력)" maxlength="50" required>' +
        '<button type="submit" aria-label="추가">+</button>' +
      '</form>' +
    '</article>';
  }

  function worksChecks() {
    var list = state.works || [];
    return (list.length
      ? '<ul class="checklist">' + list.map(function (it) {
          return '<li class="' + (it.done ? 'is-done' : '') + '">' +
            '<button type="button" class="check sm" data-act="toggle-work" data-id="' + esc(it.id) + '" aria-label="체크">✓</button>' +
            '<span class="ci-text">' + esc(it.text) + '</span>' +
            '<button type="button" class="del" data-act="del-work" data-id="' + esc(it.id) + '" aria-label="삭제">✕</button>' +
          '</li>';
        }).join('') + '</ul>'
      : '<p class="empty-line">아직 항목이 없어요. 아래에서 적어 보세요.</p>') +
      '<form class="inline-add" data-form="work">' +
        '<input type="text" name="text" placeholder="교안 정리 항목 추가 (예: 2026년 교안만 남기기)" maxlength="60" required>' +
        '<button type="submit" aria-label="추가">+</button>' +
      '</form>';
  }

  function workView() {
    /* 지난 강의·업무 일정은 종료일이 지나면 이 카드에서 뺍니다(일정·알림 달력에는 그대로 남아요).
       2026-12-15 선정 님 말대로 12/9 이후 강의 일정이 없어 교안 정리가 메인으로 보이게 하려는 것입니다. */
    var all = pendSchedules().filter(function (s) {
      return (isCat(s, 'lecture') || isCat(s, 'work')) && daysUntil(s.endDate || s.date) >= 0;
    });
    var list = all.filter(function (s) { return workFilter === 'all' || s.cat === workFilter; });
    var wc = worksCount();

    var filters = [
      { key: 'all', label: '전체' },
      { key: 'lecture', label: '강의' },
      { key: 'work', label: '업무' }
    ];

    var emptyMsg = workFilter === 'work'
      ? '업무 일정은 아직 없어요. 일정·알림 탭 달력에서 구분을 ‘업무’로 골라 추가하면 여기에 모여요.'
      : '지금은 잡힌 강의 일정이 없어요. 새 일정은 일정·알림 탭 달력에서 추가하면 여기에 모여요. (지난 강의는 달력에서 볼 수 있어요)';

    return '<section class="card prio-card is-next work-focus">' +
        '<div class="card-head">' +
          '<span class="card-title">WORK · 업무 할 일</span>' +
          '<span class="card-hint">남은 ' + wc.left + '개</span>' +
        '</div>' +
        prioHead('02', '📂', '컴퓨터 교안 정리', { text: '2순위', cls: 'is-next' }, wc.done + '/' + wc.total) +
        '<p class="prio-sub">강의 일정이 없는 동안 챙기는 일 — 연도·기관·주제별로 교안을 정리해 둬요.</p>' +
        digBar(wc.done, wc.total) +
        worksChecks() +
      '</section>' +

      (all.length
        ? '<div class="tabs2 work-filters">' +
            filters.map(function (f) {
              return '<button type="button" class="filter' + (workFilter === f.key ? ' is-active' : '') + '" data-act="filter" data-f="' + f.key + '">' + f.label + '</button>';
            }).join('') +
          '</div>' +
          '<section class="card">' +
            '<div class="card-head">' +
              '<span class="card-title">LECTURES · 강의 준비</span>' +
              '<span class="card-hint">' + list.length + '개</span>' +
            '</div>' +
            (list.length ? '<div class="lec-grid">' + list.map(lecCard).join('') + '</div>' : '<p class="empty-line">' + esc(emptyMsg) + '</p>') +
          '</section>'
        : '<p class="empty-line work-none">' + esc(emptyMsg) + '</p>');
  }

  /* ---------- 집·생활 화면 ---------- */
  function familyEvent(s) {
    var isBirthday = /생일/.test(s.title);
    return '<div class="event' + (isBirthday ? ' is-bday' : '') + '">' +
      '<span class="event-ico">' + (isBirthday ? '🎂' : '🗓️') + '</span>' +
      '<div class="event-main">' +
        '<p class="event-title">' + esc(s.title) + '</p>' +
        '<p class="event-meta">' + esc(s.endDate ? (dateShort(s.date) + ' ~ ' + dateShort(s.endDate)) : dateShort(s.date)) + '</p>' +
      '</div>' +
      '<span class="' + ddayCls(s.date) + '">' + ddayText(s.date) + '</span>' +
    '</div>';
  }

  /* ---------- 겨울방학 캠프 공고 카드 (표시 전용) ---------- */
  function campItem(it) {
    return '<article class="camp">' +
      '<div class="camp-top">' +
        '<a class="camp-name" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.name) +
          ' <span class="camp-out">↗</span></a>' +
        '<span class="camp-badge b-' + esc(it.tone || 'wait') + '">' + esc(it.badge) + '</span>' +
      '</div>' +
      '<p class="camp-line"><span class="camp-k">일정</span>' + esc(it.when) + '</p>' +
      '<p class="camp-line"><span class="camp-k">비용</span>' + esc(it.cost) + '</p>' +
      (it.note ? '<p class="camp-note">' + esc(it.note) + '</p>' : '') +
    '</article>';
  }

  function campCard() {
    var camps = window.SOCamps;
    if (!camps || !Array.isArray(camps.kids)) return '';

    return '<section class="card camp-card">' +
      '<div class="card-head">' +
        '<span class="card-title">🏕️ 겨울방학 캠프 공고</span>' +
        '<span class="card-hint">' + (camps.checkedAt ? esc(md(camps.checkedAt)) + ' 기준' : '') + '</span>' +
      '</div>' +
      '<p class="camp-sub">혁진(초3) · 나은(중1) · 매일 09:30 자동 확인</p>' +
      '<div class="camp-grid">' +
        camps.kids.map(function (kid) {
          return '<div class="camp-kid">' +
            '<div class="camp-kid-head">' +
              '<span class="camp-kid-name">' + esc(kid.name) + '</span>' +
              '<span class="camp-kid-tag">' + esc(kid.tag) + '</span>' +
            '</div>' +
            (kid.items || []).map(campItem).join('') +
            (kid.waiting && kid.waiting.length
              ? '<div class="camp-wait">' +
                  '<span class="camp-badge b-wait">대기중</span>' +
                  '<span class="camp-wait-list">' +
                    kid.waiting.map(function (w) { return esc(w); }).join(' · ') +
                  '</span>' +
                '</div>'
              : '') +
          '</div>';
        }).join('') +
      '</div>' +
      '<p class="camp-foot">링크는 새 창에서 열려요 · 매일 09:30에 새 공고를 확인해요</p>' +
    '</section>';
  }

  /* ---------- 🍽️ 동탄 쓰레드 저장 맛집 카드 (집·생활 · 표시 전용) ---------- */
  function eatItem(it) {
    return '<article class="eat">' +
      '<div class="eat-top">' +
        '<a class="eat-name" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(it.name) +
          ' <span class="eat-out">↗</span></a>' +
        (it.badge ? '<span class="eat-badge b-' + esc(it.tone || 'wait') + '">' + esc(it.badge) + '</span>' : '') +
      '</div>' +
      '<p class="eat-line"><span class="eat-k">영업</span>' + esc(it.hours) + '</p>' +
      '<p class="eat-line"><span class="eat-k">메뉴</span>' + esc(it.menu) + '</p>' +
      '<p class="eat-line eat-addr"><span class="eat-k">주소</span>' + esc(it.addr) +
        ' <a class="map-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">지도 ↗</a></p>' +
      ((it.note || it.phone)
        ? '<p class="eat-note">' +
            (it.note ? esc(it.note) : '') +
            (it.note && it.phone ? ' · ' : '') +
            (it.phone
              ? (it.phoneHref ? '<a class="eat-tel" href="' + esc(it.phoneHref) + '">' + esc(it.phone) + '</a>' : esc(it.phone))
              : '') +
          '</p>'
        : '') +
    '</article>';
  }

  function eatsCard() {
    var eats = window.SOEats;
    if (!eats || !Array.isArray(eats.groups)) return '';

    var total = 0;
    eats.groups.forEach(function (g) { total += (g.items || []).length; });
    if (!total) return '';

    return '<section class="card eat-card">' +
      '<div class="card-head">' +
        '<span class="card-title">🍽️ 동탄 쓰레드 저장 맛집</span>' +
        '<span class="card-hint">' + total + '곳' + (eats.checkedAt ? ' · ' + esc(md(eats.checkedAt)) + ' 기준' : '') + '</span>' +
      '</div>' +
      '<p class="eat-sub">스레드에서 모은 동탄 맛집 · 이름이나 지도 링크를 누르면 지도로 열려요</p>' +
      '<div class="eat-grid">' +
        eats.groups.map(function (g) {
          return '<div class="eat-group">' +
            '<div class="eat-group-head">' +
              '<span class="eat-group-name">' + esc(g.name) + '</span>' +
              (g.tag ? '<span class="eat-group-tag">' + esc(g.tag) + '</span>' : '') +
            '</div>' +
            (g.items || []).map(eatItem).join('') +
          '</div>';
        }).join('') +
      '</div>' +
      '<p class="eat-foot">영업시간은 바뀔 수 있어요 · 링크는 새 창에서 열려요</p>' +
    '</section>';
  }

  /* ---------- 📚 읽을 책 카드 (집·생활 · 표시 전용) ---------- */
  /* 2026-12-18 선정 님이 "서늘한대화 책읽어보기" → "메모"라고 해 《서늘한 대화》를 읽을 책으로 적어 뒀습니다.
     책 내용은 data.js의 window.SOBooks(표시 전용)에서 그립니다. */
  function bookItem(b) {
    return '<article class="book">' +
      '<div class="book-top">' +
        '<h3 class="book-name">《' + esc(b.title) + '》</h3>' +
        (b.addedAt ? '<span class="book-badge">' + esc(md(b.addedAt)) + ' 메모</span>' : '') +
      '</div>' +
      (b.sub ? '<p class="book-sub">' + esc(b.sub) + '</p>' : '') +
      '<p class="book-line"><span class="book-k">지은이</span>' + esc(b.author) +
        (b.publisher ? ' · ' + esc(b.publisher) : '') +
        (b.pubDate ? ' · ' + esc(b.pubDate) + ' 출간' : '') +
        (b.pages ? ' · ' + esc(b.pages) : '') +
      '</p>' +
      ((b.listPrice || b.salePrice)
        ? '<p class="book-line"><span class="book-k">가격</span>' +
            (b.listPrice ? '정가 ' + esc(b.listPrice) : '') +
            (b.listPrice && b.salePrice ? ' → ' : '') +
            (b.salePrice ? '<b class="book-sale">' + esc(b.salePrice) + '</b>' : '') +
          '</p>'
        : '') +
      (b.summary ? '<p class="book-sum">' + esc(b.summary) + '</p>' : '') +
    '</article>';
  }

  function booksCard() {
    var books = window.SOBooks;
    if (!books || !Array.isArray(books.items) || !books.items.length) return '';

    return '<section class="card book-card">' +
      '<div class="card-head">' +
        '<span class="card-title">📚 읽을 책</span>' +
        '<span class="card-hint">' + books.items.length + '권</span>' +
      '</div>' +
      '<p class="book-lead">읽고 싶어 적어 둔 책 메모예요</p>' +
      '<div class="book-grid">' + books.items.map(bookItem).join('') + '</div>' +
      '<p class="book-foot">' + (books.checkedAt ? esc(md(books.checkedAt)) + ' 기준 · ' : '') + '서점 정보는 바뀔 수 있어요</p>' +
    '</section>';
  }

  /* ---------- 📖 KBS 한국어능력시험 공부 카드 (집·생활) ---------- */
  function kbsCard() {
    var today = todayStr();
    var done = kbsDone(today);
    var total = kbsTotal();
    var streak = kbsStreak();
    var wk = kbsWeekDone();

    var strip = '';
    for (var k = 6; k >= 0; k--) {
      var dd = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - k);
      var kk = ymd(dd);
      var on = kbsDone(kk);
      strip += '<div class="cp-day' + (kk === today ? ' is-today' : '') + (on ? ' is-full' : '') + '">' +
        '<span class="cp-w">' + WEEK[dd.getDay()] + '</span>' +
        '<span class="cp-dots"><i class="' + (on ? 'on' : '') + '"></i></span>' +
      '</div>';
    }

    return '<section class="card kbs-card">' +
      '<div class="card-head">' +
        '<span class="card-title">📖 KBS 한국어능력시험</span>' +
        '<span class="card-hint">누적 ' + total + '일</span>' +
      '</div>' +
      '<p class="dig-sub">매일 한 페이지라도 풀기 · 에듀윌 2027 한권끝장</p>' +
      '<button type="button" class="kbs-today' + (done ? ' is-done' : '') + '" data-act="toggle-kbs" aria-pressed="' + (done ? 'true' : 'false') + '">' +
        '<span class="kbs-check">✓</span>' +
        '<span class="kbs-info">' +
          '<b>오늘 한 페이지 풀기</b>' +
          '<small>' + esc(dateLong(today)) + ' · ' + (done ? '완료했어요' : '아직이에요') + '</small>' +
        '</span>' +
        '<span class="kbs-state">' + (done ? '완료' : '체크') + '</span>' +
      '</button>' +
      '<div class="kbs-stats">' +
        '<span>🔥 연속 <b>' + streak + '일</b></span>' +
        '<span>이번 주 <b>' + wk + '/7</b></span>' +
        '<span>누적 <b>' + total + '일</b></span>' +
      '</div>' +
      '<div class="cp-week kbs-week">' + strip + '</div>' +
    '</section>';
  }

  /* ---------- 📖 KBS 한권끝장 · 전 영역 순환 플랜 카드 (집·생활 · 표시 전용) ---------- */
  /* 2026-12-20 선정 님이 "내 비서실 앱에도 넣어 주고"라고 해 집·생활 탭 KBS 공부 카드
     바로 아래에 접힘 없이 펼쳐 보여 줍니다. 내용은 data.js의 window.SOKbsPlan에서 그립니다. */
  function kbsPlanCard() {
    var plan = window.SOKbsPlan;
    if (!plan || !Array.isArray(plan.days) || !plan.days.length) return '';

    var w = plan.warmup || {};
    var f = plan.finish || {};
    var days = plan.days.map(function (d) {
      return '<li class="kp-day' + (d.rest ? ' is-rest' : '') + '">' +
        '<div class="kp-day-top">' +
          '<span class="kp-day-badge">' + esc(d.day) + '</span>' +
          '<span class="kp-day-name">' + esc(d.name) + '</span>' +
          '<span class="kp-day-range">' + esc(d.range) + '</span>' +
        '</div>' +
        (d.note ? '<p class="kp-day-note">' + esc(d.note) + '</p>' : '') +
      '</li>';
    }).join('');

    return '<section class="card kbs-plan-card" aria-label="KBS 한권끝장 전 영역 순환 플랜">' +
      '<div class="card-head">' +
        '<span class="card-title">📖 KBS 한권끝장 · 전 영역 순환 플랜</span>' +
        '<span class="card-hint">7일 순환</span>' +
      '</div>' +
      (plan.target ? '<p class="kp-target">' + esc(plan.target) + '</p>' : '') +
      (plan.status ? '<p class="kp-status">' + esc(plan.status) + '</p>' : '') +
      '<div class="kp-warm">' +
        '<span class="kp-warm-label">' + esc(w.label || '') + '</span>' +
        '<p class="kp-warm-main">' + esc(w.main || '') + '</p>' +
        (w.detail ? '<p class="kp-warm-detail">' + esc(w.detail) + '</p>' : '') +
      '</div>' +
      '<p class="kp-sec">7일 순환 루틴</p>' +
      '<ol class="kp-days">' + days + '</ol>' +
      (f.text
        ? '<div class="kp-finish">' +
            '<span class="kp-finish-label">' + esc(f.label || '') + '</span>' +
            '<p class="kp-finish-text">' + esc(f.text) + '</p>' +
          '</div>'
        : '') +
    '</section>';
  }

  function homeView() {
    var events = pendSchedules().filter(function (s) { return isCat(s, 'family'); }).slice(0, 6);
    var choresLeft = state.chores.filter(function (c) { return !c.done; }).length;

    return '<div class="split">' +
      '<section class="card">' +
        '<div class="card-head">' +
          '<span class="card-title">FAMILY · 다가오는 가족 행사</span>' +
          '<span class="card-hint">생일 · 행사</span>' +
        '</div>' +
        (events.length ? events.map(familyEvent).join('') : '<p class="empty-line">가족 행사가 없어요.</p>') +
        '<a class="jjini-link" href="https://suniquekim84-gif.github.io/jjini/" target="_blank" rel="noopener">' +
          '<span class="jjini-ico">🧸</span>' +
          '<span><strong>찌니 대시보드 바로가기</strong><small>혁진이 준비 · 할 일 · 보상</small></span>' +
          '<span class="arrow">↗</span>' +
        '</a>' +
      '</section>' +

      '<div class="stack">' +
        kbsCard() +
        kbsPlanCard() +
        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">HOME · 생활 할 일</span>' +
            '<span class="card-hint">' + choresLeft + '개 남음</span>' +
          '</div>' +
          '<ul class="checklist lg">' +
            state.chores.map(function (c) {
              return '<li class="' + (c.done ? 'is-done' : '') + '">' +
                '<button type="button" class="check sm" data-act="toggle-chore" data-id="' + c.id + '" aria-label="체크">✓</button>' +
                '<span class="ci-text">' + esc(c.text) + '</span>' +
                '<button type="button" class="del" data-act="del-chore" data-id="' + c.id + '" aria-label="삭제">✕</button>' +
              '</li>';
            }).join('') +
          '</ul>' +
          '<form class="inline-add" data-form="chore">' +
            '<input type="text" name="text" placeholder="생활 할 일 추가" maxlength="50" required>' +
            '<button type="submit" aria-label="추가">+</button>' +
          '</form>' +
        '</section>' +
      '</div>' +
    '</div>' +
    booksCard() +
    campCard() +
    eatsCard();
  }

  /* ---------- ✈️ 항공권 · 🏨 숙소 · 💜 콘서트 정보 카드 (호주·메모 · 표시 전용) ---------- */
  var PARTY = 3;   /* 숙소 3인 분담 — 1인 금액은 결제 총액 ÷ 3 */

  function portDetail(p) {
    if (!p) return '';
    return esc(p.airport) + ' (' + esc(p.code) + ')' + (p.terminal ? ' · ' + esc(p.terminal) : '');
  }

  function flightRow(f) {
    var chips = [];
    if (f.airline) chips.push('<span class="fl-chip">' + esc(f.airline) + (f.flight ? ' <b>' + esc(f.flight) + '</b>' : '') + '</span>');
    if (f.aircraft) chips.push('<span class="fl-chip is-soft">기종 <b>' + esc(f.aircraft) + '</b></span>');
    if (f.pnr) chips.push('<span class="fl-chip is-key">예약번호 <b>' + esc(f.pnr) + '</b></span>');
    if (f.seats) chips.push('<span class="fl-chip">좌석 <b>' + esc(f.seats) + '</b></span>');
    if (f.bags) chips.push('<span class="fl-chip">' + esc(f.bags) + '</span>');
    if (f.note) chips.push('<span class="fl-chip is-soft">' + esc(f.note) + '</span>');

    var money = f.price
      ? '<p class="fl-price"><span class="fl-price-k">금액</span><b>' + esc(f.price) + '</b>' +
          (f.priceNote ? '<span class="fl-price-note">' + esc(f.priceNote) + '</span>' : '') + '</p>'
      : (f.pending ? '<p class="fl-pending">' + esc(f.pending) + '</p>' : '');

    /* 유료좌석비처럼 운임과 따로 결제한 금액은 금액 줄에 섞지 않고 별도 배지로 적습니다. */
    var fee = f.feeNote ? '<p class="fl-fee">💳 ' + esc(f.feeNote) + '</p>' : '';

    return '<article class="flight">' +
      '<div class="fl-top">' +
        '<span class="fl-date">' + esc(f.date) + '</span>' +
        (f.tag ? '<span class="fl-tag">' + esc(f.tag) + '</span>' : '') +
      '</div>' +
      '<div class="fl-route">' +
        '<div class="fl-port">' +
          '<b class="fl-time">' + esc(f.dep) + '</b>' +
          '<span class="fl-name">' + esc(f.from.city) + '</span>' +
          '<span class="fl-code">' + esc(f.from.code) + '</span>' +
        '</div>' +
        '<div class="fl-mid">' +
          '<span class="fl-track"><span class="fl-line"></span><span class="fl-ico">✈</span><span class="fl-line"></span></span>' +
          (f.duration ? '<span class="fl-dur">' + esc(f.duration) + '</span>' : '') +
        '</div>' +
        '<div class="fl-port is-arr">' +
          '<b class="fl-time">' + esc(f.arr) + '</b>' +
          '<span class="fl-name">' + esc(f.to.city) + '</span>' +
          '<span class="fl-code">' + esc(f.to.code) + '</span>' +
          (f.arrDate ? '<span class="fl-day">' + esc(f.arrDate) + ' 도착</span>' : '') +
        '</div>' +
      '</div>' +
      '<ul class="fl-detail">' +
        '<li><span>출발</span>' + portDetail(f.from) + '</li>' +
        '<li><span>도착</span>' + portDetail(f.to) + '</li>' +
      '</ul>' +
      (chips.length ? '<div class="fl-chips">' + chips.join('') + '</div>' : '') +
      money +
      fee +
      (f.url
        ? '<a class="fl-link" href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.linkLabel || '예약 조회') + ' ↗</a>'
        : '') +
    '</article>';
  }

  function flightsCard() {
    var au = window.SOAustralia || {};
    var list = Array.isArray(au.flights) ? au.flights : [];
    if (!list.length) return '';
    return '<section class="card info-card flight-card">' +
      '<div class="card-head">' +
        '<span class="card-title">✈️ FLIGHTS · 항공권</span>' +
        '<span class="card-hint">' + list.length + '구간</span>' +
      '</div>' +
      '<div class="info-list">' + list.map(flightRow).join('') + '</div>' +
      '<p class="info-foot">2/10 · 2/22 대한항공 왕복은 NOL(인터파크)에서 1인 ₩1,195,885로 결제했고, 2/17 멜버른 → 시드니는 버진 오스트레일리아 예약 사이트에서 조회할 수 있어요. 유료좌석비는 운임에 포함되지 않아 2/10 카드에 따로 적었어요</p>' +
    '</section>';
  }

  function stayRow(h) {
    return '<article class="stay">' +
      '<div class="stay-top">' +
        '<span class="stay-date">' + esc(h.from) + ' ~ ' + esc(h.to) + ' <b>' + esc(h.nights) + '</b>' +
          (h.city ? ' · ' + esc(h.city) : '') + '</span>' +
        '<span class="stay-badge">' + esc(h.status || '확정됨') + '</span>' +
      '</div>' +
      '<h4 class="stay-name">' + esc(h.name) + '</h4>' +
      '<p class="stay-addr">📍 ' + esc(h.address || '주소 미입력') +
        (h.mapUrl ? ' <a class="map-link" href="' + esc(h.mapUrl) + '" target="_blank" rel="noopener">지도 ↗</a>' : '') +
      '</p>' +
      ((h.facts && h.facts.length)
        ? '<ul class="info-facts">' + h.facts.map(function (x) {
            return '<li><span class="if-k">' + esc(x.k) + '</span><span class="if-v">' + esc(x.v) + '</span></li>';
          }).join('') + '</ul>'
        : '') +
      ((h.note && (h.note.head || (h.note.lines && h.note.lines.length)))
        ? '<div class="stay-note">' +
            (h.note.head ? '<p class="sn-head">' + esc(h.note.head) + '</p>' : '') +
            ((h.note.lines && h.note.lines.length)
              ? '<ul class="sn-list">' + h.note.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>'
              : '') +
          '</div>'
        : '') +
      '<div class="stay-foot">' +
        (h.price
          ? '<span class="stay-price"><b>1인 약 ' + wonSym(h.price / PARTY) + '</b>' +
              '<small>총 ' + wonSym(h.price) + '</small></span>'
          : '') +
      '</div>' +
    '</article>';
  }

  function staysCard() {
    var au = window.SOAustralia || {};
    var list = Array.isArray(au.stays) ? au.stays : [];
    if (!list.length) return '';
    var nights = list.reduce(function (n, h) { return n + (parseInt(String(h.nights), 10) || 0); }, 0);
    var total = list.reduce(function (n, h) { return n + (Number(h.price) || 0); }, 0);
    return '<section class="card info-card stay-card">' +
      '<div class="card-head">' +
        '<span class="card-title">🏨 STAYS · 숙소</span>' +
        '<span class="card-hint">' + list.length + '곳 · ' + nights + '박</span>' +
      '</div>' +
      '<div class="info-list">' + list.map(stayRow).join('') + '</div>' +
      (total
        ? '<p class="info-total">숙소 ' + list.length + '곳 <b>1인 약 ' + wonSym(total / PARTY) + '</b>' +
            '<small>총 ' + wonSym(total) + ' · ' + PARTY + '인 기준</small></p>'
        : '') +
    '</section>';
  }

  /* 🚌 TRANSIT · 교통 · 셔틀 — 멜버른 공항 셔틀 호출 + 시드니 숙소 왕복 동선 */
  function transitCard() {
    var au = window.SOAustralia || {};
    var t = au.transit || {};
    var mel = t.melbourne;
    var syd = t.sydney;
    if (!mel && !syd) return '';

    var melBlk = mel
      ? '<article class="tr">' +
          '<div class="tr-top">' +
            '<b class="tr-title">' + esc(mel.title) + '</b>' +
            (mel.tag ? '<span class="tr-tag">' + esc(mel.tag) + '</span>' : '') +
          '</div>' +
          '<ol class="tr-steps">' + (mel.steps || []).map(function (s) {
            return '<li>' + esc(s) + '</li>';
          }).join('') + '</ol>' +
          (mel.phone || mel.whatsapp
            ? '<p class="tr-call">' +
                (mel.phone ? '프런트 <a href="' + esc(mel.phoneHref || 'tel:' + String(mel.phone).replace(/[^+\d]/g, '')) + '">' + esc(mel.phone) + '</a>' : '') +
                (mel.phone && mel.whatsapp ? ' · ' : '') +
                (mel.whatsapp ? '왓츠앱 <a href="' + esc(mel.whatsappHref || '') + '" target="_blank" rel="noopener">' + esc(mel.whatsapp) + '</a>' : '') +
              '</p>'
            : '') +
          (mel.message
            ? '<div class="tr-msg">' +
                '<div class="tr-msg-top">' +
                  '<span class="tr-msg-label">왓츠앱에 그대로 보내기</span>' +
                  '<button type="button" class="tr-copy" data-act="copy-transit" aria-label="영어 문구 복사">복사</button>' +
                '</div>' +
                '<p class="tr-msg-body">' + esc(mel.message) + '</p>' +
              '</div>'
            : '') +
          (mel.warn ? '<p class="tr-warn">' + esc(mel.warn) + '</p>' : '') +
        '</article>'
      : '';

    var sydBlk = syd
      ? '<article class="tr">' +
          '<div class="tr-top">' +
            '<b class="tr-title">' + esc(syd.title) + '</b>' +
            (syd.tag ? '<span class="tr-tag">' + esc(syd.tag) + '</span>' : '') +
          '</div>' +
          ((syd.rows && syd.rows.length)
            ? '<ul class="info-facts tr-facts">' + syd.rows.map(function (x) {
                return '<li><span class="if-k">' + esc(x.k) + '</span><span class="if-v">' + esc(x.v) + '</span></li>';
              }).join('') + '</ul>'
            : '') +
        '</article>'
      : '';

    return '<section class="card info-card transit-card">' +
      '<div class="card-head">' +
        '<span class="card-title">🚌 TRANSIT · 교통 · 셔틀</span>' +
        '<span class="card-hint">공항 · 스타디움</span>' +
      '</div>' +
      '<div class="info-list">' + melBlk + sydBlk + '</div>' +
      '<p class="info-foot">멜버른 셔틀은 IHG 공식 안내, 시드니 소요 시간·거리는 Google Maps 경로(2026-12-01) 기준이에요. 우버 요금·소요 시간은 그날 교통 상황에 따라 달라져요</p>' +
    '</section>';
  }

  function concertRow(c) {
    return '<article class="concert">' +
      '<div class="cc-top">' +
        '<span class="cc-date">' + esc(c.dates) + '</span>' +
        '<span class="cc-city">' + esc(c.city) + (c.day ? ' ' + esc(c.day) : '') + '</span>' +
      '</div>' +
      '<h4 class="cc-venue">' + esc(c.venue) + '</h4>' +
      '<p class="cc-addr">📍 ' + esc(c.address || '주소 미입력') +
        (c.mapUrl ? ' <a class="map-link" href="' + esc(c.mapUrl) + '" target="_blank" rel="noopener">지도 ↗</a>' : '') +
      '</p>' +
      ((c.package || c.booking)
        ? '<p class="cc-booking">' + esc([c.package, c.booking].filter(Boolean).join(' · ')) + '</p>'
        : '') +
      ((c.facts && c.facts.length)
        ? '<ul class="info-facts">' + c.facts.map(function (x) {
            return '<li><span class="if-k">' + esc(x.k) + '</span><span class="if-v">' + esc(x.v) + '</span></li>';
          }).join('') + '</ul>'
        : '') +
      (c.amount ? '<p class="cc-amount">' + esc(c.amount) + '</p>' : '') +
      (c.note ? '<p class="cc-note">' + esc(c.note) + '</p>' : '') +
      (c.pending ? '<p class="cc-pending">' + esc(c.pending) + '</p>' : '') +
    '</article>';
  }

  function seatThumb(s) {
    var label = s.city + ' 좌석표';
    return '<button type="button" class="seat-thumb" data-act="open-seat"' +
      ' data-src="' + esc(s.file) + '" data-label="' + esc(label) + '"' +
      ' aria-label="' + esc(label) + ' 크게 보기">' +
      '<span class="seat-frame"><img src="' + esc(s.file) + '" alt="' + esc(label) + '" loading="lazy" decoding="async"></span>' +
      '<span class="seat-meta">' +
        '<b class="seat-city">' + esc(s.city) + '</b>' +
        (s.dates ? '<small class="seat-dates">' + esc(s.dates) + '</small>' : '') +
        '<span class="seat-zoom">🔍 크게 보기</span>' +
      '</span>' +
    '</button>';
  }

  function concertsCard() {
    var au = window.SOAustralia || {};
    var list = Array.isArray(au.concerts) ? au.concerts : [];
    if (!list.length) return '';
    var seats = Array.isArray(au.concertSeats) ? au.concertSeats : [];
    var cities = list.map(function (c) { return c.city; }).filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' · ');
    var count = list.reduce(function (n, c) {
      return n + String(c.dates || '').split('·').filter(function (s) { return s.trim(); }).length;
    }, 0);
    return '<section class="card info-card concert-card">' +
      '<div class="card-head">' +
        '<span class="card-title">💜 CONCERTS · 콘서트</span>' +
        '<span class="card-hint">' + count + '회 · ' + esc(cities) + '</span>' +
      '</div>' +
      '<div class="info-list">' + list.map(concertRow).join('') + '</div>' +
      (seats.length
        ? '<div class="seat-block">' +
            '<p class="seat-head">🗺️ 좌석표 보기<span>탭하면 크게 볼 수 있어요</span></p>' +
            '<div class="seat-grid">' + seats.map(seatThumb).join('') + '</div>' +
          '</div>'
        : '') +
    '</section>';
  }

  /* ---------- 🗺️ 좌석표 크게 보기 (라이트박스) ---------- */
  function openSeat(src, label) {
    var v = el('seat-viewer');
    var img = el('sv-img');
    if (!v || !img || !src) return;
    img.src = src;
    img.alt = (label || '좌석표') + ' 이미지';
    el('sv-label').textContent = label || '좌석표';
    v.hidden = false;
    v.setAttribute('aria-hidden', 'false');
    v.classList.remove('is-zoom');
    var body = el('sv-body');
    if (body) { body.scrollTop = 0; body.scrollLeft = 0; }
    document.documentElement.classList.add('is-seat-open');
  }

  function toggleSeatZoom() {
    var v = el('seat-viewer');
    var body = el('sv-body');
    if (!v) return;
    v.classList.toggle('is-zoom');
    if (body) {
      var zoomed = v.classList.contains('is-zoom');
      body.scrollTop = zoomed ? Math.round(body.scrollHeight * 0.16) : 0;
      body.scrollLeft = zoomed ? Math.round((body.scrollWidth - body.clientWidth) / 2) : 0;
    }
  }

  function closeSeat() {
    var v = el('seat-viewer');
    var img = el('sv-img');
    if (!v) return;
    v.hidden = true;
    v.setAttribute('aria-hidden', 'true');
    v.classList.remove('is-zoom');
    if (img) img.removeAttribute('src');
    document.documentElement.classList.remove('is-seat-open');
  }

  /* ---------- 💰 비용 · 정산 카드 (호주·메모 · 표시 전용) ---------- */
  function budgetRow(x, minus) {
    return '<li class="bg-item">' +
      '<span class="bg-main">' +
        '<span class="bg-name">' + esc(x.label) + '</span>' +
        (x.detail ? '<small>' + esc(x.detail) + '</small>' : '') +
        (x.memo ? '<small class="bg-memo">' + esc(x.memo) + '</small>' : '') +
      '</span>' +
      '<span class="bg-amt">' +
        '<b>' + (minus ? '−' : '') + (x.approx ? '약 ' : '') + wonSym(x.amount) + '</b>' +
        (x.state ? '<em>' + esc(x.state) + '</em>' : '') +
      '</span>' +
    '</li>';
  }

  function budgetCard() {
    var au = window.SOAustralia || {};
    var b = au.budget;
    if (!b || !Array.isArray(b.items) || !b.items.length) return '';
    var recs = Array.isArray(b.recoveries) ? b.recoveries : [];
    var sum = function (arr) {
      return arr.reduce(function (n, x) { return n + (Number(x.amount) || 0); }, 0);
    };
    var itemTotal = sum(b.items), recTotal = sum(recs);
    var final = itemTotal - recTotal;

    return '<section class="card info-card budget-card">' +
      '<div class="card-head">' +
        '<span class="card-title">💰 BUDGET · 비용 · 정산</span>' +
        '<span class="card-hint">1인 기준</span>' +
      '</div>' +
      '<p class="bg-sec">지출 내역 <span>1인</span></p>' +
      '<ul class="bg-list">' + b.items.map(function (x) { return budgetRow(x, false); }).join('') + '</ul>' +
      '<p class="bg-total">지출 합계 <b>' + wonSym(itemTotal) + '</b>' +
        '<small>' + (b.party ? b.party + '인 여행 · 숙소·국내선은 1인분으로 나눈 값' : '') + '</small></p>' +
      (recs.length
        ? '<p class="bg-sec">회수 예정 <span>콘서트</span></p>' +
          '<ul class="bg-list is-minus">' + recs.map(function (x) { return budgetRow(x, true); }).join('') + '</ul>' +
          '<p class="bg-total is-minus">회수 예정 합계 <b>−' + wonSym(recTotal) + '</b></p>'
        : '') +
      '<p class="bg-final">최종 1인 실질 예상 부담액 <b>약 ' + wonSym(final) + '</b>' +
        '<small>회수 후 기준' + (recs.length ? ' · 지출 ' + wonSym(itemTotal) + ' − 회수 ' + wonSym(recTotal) : '') + '</small></p>' +
      (b.note ? '<p class="info-foot">' + esc(b.note) + '</p>' : '') +
    '</section>';
  }

  /* ---------- 호주·메모 화면 ---------- */
  function auView() {
    var au = window.SOAustralia;
    var n = daysUntil(au.departDate);
    var ddayBig = n > 0 ? 'D-' + n : (n === 0 ? 'D-DAY' : 'D+' + (-n));
    var left = state.au.filter(function (a) { return !a.done; }).length;

    return '<div class="split">' +
      '<div class="stack">' +
        '<section class="card au-card">' +
          '<div class="card-head">' +
            '<span class="card-title">AUSTRALIA · 호주 여행</span>' +
            '<span class="card-hint">' + esc(dateShort(au.departDate)) + ' 출국</span>' +
          '</div>' +
          '<div class="au-hero">' +
            '<div class="au-big">' + ddayBig + '</div>' +
            '<div class="au-info">' +
              '<p class="au-title">멜버른 · 시드니</p>' +
              '<p class="au-sub">2027.02.10 – 02.23 · BTS 콘서트 여행</p>' +
            '</div>' +
            '<span class="au-plane">✈️</span>' +
          '</div>' +
          '<ul class="timeline">' +
            au.timeline.map(function (t) {
              return '<li>' +
                '<span class="tl-dot"></span>' +
                '<span class="tl-date">' + esc(t.date) + '</span>' +
                '<span class="tl-main"><strong>' + esc(t.title) + '</strong>' + (t.time ? ' <em>' + esc(t.time) + '</em>' : '') +
                  '<small>' + esc(t.detail) + '</small></span>' +
              '</li>';
            }).join('') +
          '</ul>' +
        '</section>' +

        flightsCard() +
        staysCard() +
        transitCard() +
        concertsCard() +
        budgetCard() +

        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">MEMO · 자유 메모장</span>' +
            '<span class="card-hint">' + state.memos.length + '개</span>' +
          '</div>' +
          '<div class="memo-list">' +
            (state.memos.length ? state.memos.map(function (m) {
              return '<article class="memo">' +
                '<div class="memo-top"><h4>' + esc(m.title) + '</h4>' +
                  '<button type="button" class="del" data-act="del-memo" data-id="' + m.id + '" aria-label="삭제">✕</button></div>' +
                '<p class="memo-body">' + esc(m.body).replace(/\n/g, '<br>') + '</p>' +
              '</article>';
            }).join('') : '<p class="empty-line">항공권 · 숙소 · 콘서트는 위 카드에서 보고, 여기에는 자유롭게 메모를 남겨 보세요.</p>') +
          '</div>' +
          '<form class="addform memo-form" data-form="memo">' +
            '<input type="text" name="title" placeholder="메모 제목" maxlength="40" required>' +
            '<textarea name="body" rows="3" placeholder="내용을 적어 주세요"></textarea>' +
            '<button type="submit" class="btn-add full">메모 저장</button>' +
          '</form>' +
        '</section>' +
      '</div>' +

      '<section class="card">' +
        '<div class="card-head">' +
          '<span class="card-title">PREP · 호주 준비 체크</span>' +
          '<span class="card-hint">' + left + '개 남음</span>' +
        '</div>' +
        '<ul class="checklist lg">' +
          state.au.map(function (a) {
            return '<li class="' + (a.done ? 'is-done' : '') + '">' +
              '<button type="button" class="check sm" data-act="toggle-au" data-id="' + a.id + '" aria-label="체크">✓</button>' +
              '<span class="ci-text">' + esc(a.text) + '</span>' +
              '<button type="button" class="del" data-act="del-au" data-id="' + a.id + '" aria-label="삭제">✕</button>' +
            '</li>';
          }).join('') +
        '</ul>' +
        '<form class="inline-add" data-form="au">' +
          '<input type="text" name="text" placeholder="준비할 일 추가" maxlength="50" required>' +
          '<button type="submit" aria-label="추가">+</button>' +
        '</form>' +
      '</section>' +
    '</div>';
  }

  /* ---------- 🇯🇵 일본 콘서트 티켓팅 플래너 (2026-12-14 추가) ----------
     선정 님이 만든 인포그래픽을 그대로 옮겨, 목표 공연 · 단계별 응모 일정 · 확보 현황 · 체크포인트를
     한 화면에서 보고 직접 체크합니다. 체크는 기기(state.japan)에 남습니다. */
  function jpStore() {
    if (!state.japan || typeof state.japan !== 'object') state.japan = { steps: {}, status: {} };
    var j = state.japan;
    if (!j.steps || typeof j.steps !== 'object') j.steps = {};
    if (!j.status || typeof j.status !== 'object') j.status = {};
    return j;
  }
  function jpStepDone(id) { return !!jpStore().steps[id]; }
  function jpStatusDone(rowId, tId) { return !!jpStore().status[rowId + ':' + tId]; }

  function jpAllRows() {
    var jp = window.SOJapan || {};
    var out = [];
    (jp.steps || []).forEach(function (st) {
      (st.rows || []).forEach(function (r) { out.push({ step: st, row: r }); });
    });
    return out;
  }
  /* STEP 01 '준비' 체크리스트 — 날짜가 정해진 일정이 아니라 응모 전에 끝낼 일들입니다.
     체크는 일정 줄과 같은 state.japan.steps 에 ID 별로 남습니다. */
  function jpAllPrep() {
    var jp = window.SOJapan || {};
    var out = [];
    (jp.steps || []).forEach(function (st) {
      (st.prep || []).forEach(function (p) { out.push({ step: st, row: p }); });
    });
    return out;
  }
  function jpStepCount() {
    var rows = jpAllRows().concat(jpAllPrep());
    var done = rows.filter(function (x) { return jpStepDone(x.row.id); }).length;
    return { done: done, total: rows.length, left: rows.length - done };
  }
  function jpStatusCount() {
    var jp = window.SOJapan || {};
    var rows = jp.statusRows || [];
    var targets = jp.targets || [];
    var done = 0;
    rows.forEach(function (r) {
      targets.forEach(function (t) { if (jpStatusDone(r.id, t.id)) done++; });
    });
    var secured = targets.filter(function (t) { return jpStatusDone('final', t.id); }).length;
    return { done: done, total: rows.length * targets.length, secured: secured, targets: targets.length };
  }
  /* 다음 할 일 — 아직 체크하지 않은 단계 중 날짜가 가장 가까운 것 (다 지난 단계면 그것을 그대로 보여 줌) */
  function jpNext() {
    var rows = jpAllRows().filter(function (x) { return !jpStepDone(x.row.id); });
    if (!rows.length) return null;
    var today = todayStr();
    var future = rows.filter(function (x) { return x.row.start >= today; });
    var pool = future.length ? future : rows;
    pool.sort(function (a, b) { return a.row.start < b.row.start ? -1 : a.row.start > b.row.start ? 1 : 0; });
    return pool[0];
  }

  function jpTargetCard(t) {
    return '<article class="jp-target">' +
      '<span class="jp-target-no">TARGET No.' + esc(t.no) + '</span>' +
      '<div class="jp-target-top">' +
        '<b class="jp-target-date">' + esc(t.md) + '</b>' +
        '<span class="jp-target-day">' + esc(t.day) + '</span>' +
      '</div>' +
      '<span class="jp-target-ko">' + esc(t.dateKo) + '</span>' +
      '<span class="jp-target-venue">🏟️ ' + esc(t.venue) + '</span>' +
      '<span class="jp-target-venue-en">' + esc(t.venueEn) + '</span>' +
      '<span class="jp-stub" aria-hidden="true">ADMIT ONE</span>' +
    '</article>';
  }

  function jpRow(x) {
    var r = x.row;
    var done = jpStepDone(r.id);
    return '<li class="jp-row' + (done ? ' is-done' : '') + (r.myday ? ' is-myday' : '') + '">' +
      '<button type="button" class="check sm" data-act="jp-step" data-id="' + esc(r.id) + '"' +
        ' aria-pressed="' + (done ? 'true' : 'false') + '" aria-label="' + esc(r.label) + ' 체크">✓</button>' +
      '<div class="jp-row-when"><b>' + esc(r.when) + '</b>' + (r.time ? '<span>' + esc(r.time) + '</span>' : '') + '</div>' +
      '<div class="jp-row-main">' +
        '<span class="jp-row-label">' + esc(r.label) + '</span>' +
        (r.note ? '<span class="jp-note">' + esc(r.note) + '</span>' : '') +
      '</div>' +
      '<span class="jp-tag t-' + esc(r.tone || 'apply') + '">' + esc(r.tag) + '</span>' +
    '</li>';
  }

  function jpStepBlock(st) {
    var prepHtml = (st.prep && st.prep.length)
      ? '<p class="jp-prep-head">' + esc(st.prepTitle || '준비') + '</p>' +
        '<ul class="jp-rows jp-preps">' +
          st.prep.map(function (p) {
            var pDone = jpStepDone(p.id);
            return '<li class="jp-row jp-prep' + (pDone ? ' is-done' : '') + '">' +
              '<button type="button" class="check sm" data-act="jp-step" data-id="' + esc(p.id) + '"' +
                ' aria-pressed="' + (pDone ? 'true' : 'false') + '" aria-label="' + esc(p.text) + ' 체크">✓</button>' +
              '<div class="jp-row-main">' +
                '<span class="jp-row-label">' + esc(p.text) + '</span>' +
                (p.note ? '<span class="jp-note">' + esc(p.note) + '</span>' : '') +
              '</div>' +
            '</li>';
          }).join('') +
        '</ul>'
      : '';
    return '<article class="jp-step t-' + esc(st.tone) + '">' +
      '<div class="jp-step-head">' +
        '<span class="jp-step-no">' + esc(st.no) + '</span>' +
        '<span class="jp-step-title">STEP ' + esc(st.no) + ' · ' + esc(st.title) + '</span>' +
      '</div>' +
      prepHtml +
      '<ul class="jp-rows">' + (st.rows || []).map(function (r) { return jpRow({ step: st, row: r }); }).join('') + '</ul>' +
    '</article>';
  }

  function jpStatusTable() {
    var jp = window.SOJapan;
    var targets = jp.targets || [];
    var rows = jp.statusRows || [];
    var head = '<div class="jp-st-head">' +
      '<span class="jp-st-h-name">응모 구분</span>' +
      targets.map(function (t) {
        return '<span class="jp-st-h-date"><b>' + esc(md(t.date)) + '</b><small>' + esc(t.day) + '</small></span>';
      }).join('') + '</div>';
    var body = rows.map(function (r) {
      var cells = targets.map(function (t) {
        var on = jpStatusDone(r.id, t.id);
        return '<span class="jp-st-cell' + (on ? ' is-done' : '') + '">' +
          '<button type="button" class="check sm' + (r.key ? ' is-key' : '') + '" data-act="jp-status" data-row="' + esc(r.id) + '"' +
            ' data-target="' + esc(t.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '"' +
            ' aria-label="' + esc(r.label) + ' ' + esc(md(t.date)) + ' 체크">✓</button>' +
        '</span>';
      }).join('');
      return '<div class="jp-st-row' + (r.key ? ' is-key' : '') + '">' +
        '<span class="jp-st-name"><i class="jp-dot d-' + esc(r.tone) + '"></i>' + esc(r.label) + '</span>' +
        cells + '</div>';
    }).join('');
    return '<div class="jp-status">' + head + body + '</div>';
  }

  /* 💿 STEP 01 CD 구매 · 배대지 카드 — 주문번호는 길게 누르지 않아도 '복사'로 바로 쓸 수 있게 */
  function jpCdCard() {
    var jp = window.SOJapan || {};
    var cd = jp.cdOrder;
    if (!cd) return '';
    return '<section class="card jp-card jp-cd-card">' +
      '<div class="card-head">' +
        '<span class="card-title">💿 ' + esc(cd.step) + ' · ' + esc(cd.title) + '</span>' +
        '<span class="card-hint">결제 완료</span>' +
      '</div>' +
      '<div class="jp-cd-ord">' +
        '<span class="jp-cd-k">주문번호</span>' +
        '<b class="jp-cd-no">' + esc(cd.orderNo) + '</b>' +
        '<button type="button" class="jp-cd-copy" data-act="copy-text" data-copy="' + esc(cd.orderNo) + '"' +
          ' data-label="복사" aria-label="주문번호 복사">복사</button>' +
      '</div>' +
      '<p class="jp-cd-prod">' + esc(cd.productKo) + '</p>' +
      (cd.product ? '<p class="jp-cd-prod-jp">' + esc(cd.product) + '</p>' : '') +
      ((cd.rows && cd.rows.length)
        ? '<ul class="info-facts">' + cd.rows.map(function (x) {
            return '<li><span class="if-k">' + esc(x.k) + '</span><span class="if-v">' + esc(x.v) + '</span></li>';
          }).join('') + '</ul>'
        : '') +
      (cd.address ? '<p class="jp-cd-addr">🏣 ' + esc(cd.address) + '</p>' : '') +
      ((cd.notes && cd.notes.length)
        ? '<ul class="jp-cd-notes">' + cd.notes.map(function (n) {
            return '<li>' + esc(n) + '</li>';
          }).join('') + '</ul>'
        : '') +
    '</section>';
  }

  /* 🏨 숙소 카드 — 예약 완료(4/24~25)와 미예약(4/10~11)을 한눈에 구분해서 */
  function jpStayCard(s) {
    if (!s) return '';
    var booked = s.tone === 'done';
    return '<article class="jp-stay' + (booked ? ' is-booked' : ' is-todo') + '">' +
      '<div class="jp-stay-top">' +
        '<h3 class="jp-stay-name">' + esc(s.name) + '</h3>' +
        '<span class="jp-stay-badge">' + esc(s.status) + '</span>' +
      '</div>' +
      '<p class="jp-stay-when">🗓️ ' + esc(s.dates) + ' · ' + esc(s.nights) +
        (s.bookedAt ? ' · ' + esc(s.bookedAt) : '') + '</p>' +
      (s.address
        ? '<p class="jp-stay-addr">📍 ' + esc(s.address) +
            (s.mapUrl ? ' <a class="map-link" href="' + esc(s.mapUrl) + '" target="_blank" rel="noopener">지도 ↗</a>' : '') +
          '</p>'
        : '') +
      ((s.facts && s.facts.length)
        ? '<ul class="info-facts">' + s.facts.map(function (x) {
            return '<li><span class="if-k">' + esc(x.k) + '</span><span class="if-v">' + esc(x.v) + '</span></li>';
          }).join('') + '</ul>'
        : '') +
      (s.note ? '<p class="jp-stay-note">' + esc(s.note) + '</p>' : '') +
    '</article>';
  }

  function jpStayList() {
    var jp = window.SOJapan || {};
    var list = jp.stays || (jp.stay ? [jp.stay] : []);
    if (!list.length) return '';
    var booked = list.filter(function (s) { return s && s.tone === 'done'; }).length;
    return '<section class="card jp-card jp-stays-card">' +
      '<div class="card-head">' +
        '<span class="card-title">🏨 ' + esc(jp.stayTitle || '숙소') + '</span>' +
        '<span class="card-hint">예약 ' + booked + '/' + list.length + '</span>' +
      '</div>' +
      list.map(jpStayCard).join('') +
    '</section>';
  }

  /* 🎯 응모 전략 플랜 카드 (2026-12-22 추가 · 표시 전용)
     이미지는 탭하면 기존 좌석표 라이트박스로 크게 보고(210% 확대), 아래에는 좌석별 예상 수량과
     ① CD 구매자 선행 · ② JPFC 선행 응모 표를 요약해 둡니다. 체크·입력 없이 그대로 보입니다. */
  function jpApplyPlanCard() {
    var jp = window.SOJapan || {};
    var ap = jp.applyPlan;
    if (!ap) return '';
    var img = ap.image || {};
    var label = img.label || ap.title;

    var thumb = img.file
      ? '<button type="button" class="jp-plan-thumb" data-act="open-seat"' +
          ' data-src="' + esc(img.file) + '" data-label="' + esc(label) + '"' +
          ' aria-label="' + esc(label) + ' 크게 보기">' +
          '<span class="jp-plan-frame"><img src="' + esc(img.file) + '" alt="' + esc(label) + '"' +
            (img.w ? ' width="' + img.w + '" height="' + img.h + '"' : '') + ' decoding="async"></span>' +
          '<span class="jp-plan-zoom">🔍 크게 보기</span>' +
        '</button>'
      : '';

    var seats = '<div class="jp-plan-seats">' +
      '<div class="jp-plan-sec-head">' +
        '<span class="jp-plan-sec-t">' + esc(ap.seatsTitle) + '</span>' +
        '<span class="jp-plan-sec-total">' + esc(ap.seatsTotal) + '</span>' +
      '</div>' +
      '<div class="jp-plan-seat-grid">' +
        (ap.seats || []).map(function (s) {
          return '<div class="jp-plan-seat t-' + esc(s.tone) + '">' +
            '<b class="jp-plan-seat-g">' + esc(s.grade) + '</b>' +
            '<span class="jp-plan-seat-n">' + esc(s.count) + '</span>' +
            '<span class="jp-plan-seat-p">' + esc(s.pct) + '</span>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';

    function apGroup(g) {
      var prefCount = (g.rows && g.rows[0] && g.rows[0].prefs) ? g.rows[0].prefs.length : 0;
      var cols = [g.dateHead || '날짜', '신청자'];
      for (var i = 1; i <= prefCount; i++) cols.push(i + '지망');
      cols.push('매수');
      return '<div class="jp-ap-group t-' + esc(g.tone) + '">' +
        '<p class="jp-ap-gname"><b>' + esc(g.key) + '.</b> ' + esc(g.name) + '</p>' +
        '<div class="jp-ap-table c' + cols.length + '">' +
          '<div class="jp-ap-tr jp-ap-head">' + cols.map(function (c) {
            return '<span>' + esc(c) + '</span>';
          }).join('') + '</div>' +
          (g.rows || []).map(function (r) {
            return '<div class="jp-ap-tr">' +
              '<span class="jp-ap-date">' + esc(r.date) + '</span>' +
              '<span class="jp-ap-who">' + esc(r.who) + '</span>' +
              (r.prefs || []).map(function (p) { return '<span class="jp-ap-pref">' + esc(p) + '</span>'; }).join('') +
              '<span class="jp-ap-qty">' + esc(r.qty) + '</span>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    var roundsHtml = '';
    (ap.rounds || []).forEach(function (rd, idx) {
      if (idx > 0 && ap.between) {
        roundsHtml += '<p class="jp-plan-between">' + esc(ap.between) + '</p>';
      }
      roundsHtml += '<div class="jp-ap-round">' +
        '<div class="jp-ap-round-head">' +
          '<span class="jp-ap-round-no">' + esc(rd.no) + '</span>' +
          '<span class="jp-ap-round-name">' + esc(rd.name) +
            (rd.sub ? ' <em>— ' + esc(rd.sub) + '</em>' : '') + '</span>' +
        '</div>' +
        (rd.groups || []).map(apGroup).join('') +
        (rd.foot ? '<p class="jp-ap-foot">' + esc(rd.foot) + '</p>' : '') +
      '</div>';
    });

    return '<section class="card jp-card jp-plan-card">' +
      '<div class="card-head">' +
        '<span class="card-title">🎯 ' + esc(ap.title) + '</span>' +
        '<span class="card-hint">2단계 · 8건</span>' +
      '</div>' +
      '<p class="jp-plan-event"><b>' + esc(ap.eventTitle) + '</b>' +
        '<span>📅 공연 응모 날짜 ' + esc(ap.dates) + '</span></p>' +
      thumb +
      seats +
      roundsHtml +
    '</section>';
  }

  function jpView() {
    var jp = window.SOJapan;
    if (!jp) return '<p class="empty-line">일본 플래너 데이터를 찾지 못했어요.</p>';
    var sc = jpStepCount();
    var stc = jpStatusCount();
    var next = jpNext();

    var nextHtml = next
      ? '<div class="jp-next">' +
          '<div class="jp-next-dday">' + esc(ddayText(next.row.start)) + '</div>' +
          '<div class="jp-next-main">' +
            '<span class="jp-next-k">다음 할 일 · STEP ' + esc(next.step.no) + '</span>' +
            '<b class="jp-next-t">' + esc(next.row.label) + '</b>' +
            '<span class="jp-next-when">' + esc(next.row.when) + (next.row.time ? ' ' + esc(next.row.time) : '') + '</span>' +
          '</div>' +
        '</div>'
      : '<div class="jp-next is-done">' +
          '<div class="jp-next-dday">완료</div>' +
          '<div class="jp-next-main">' +
            '<span class="jp-next-k">티켓팅 일정</span>' +
            '<b class="jp-next-t">모든 단계를 체크했어요</b>' +
          '</div>' +
        '</div>';

    return '<section class="card jp-card jp-hero">' +
        '<p class="jp-kicker">🗼 ' + esc(jp.tour) + '</p>' +
        '<h2 class="jp-h2">' + esc(jp.plannerTitle) + '</h2>' +
        '<p class="jp-sub">' + esc(jp.plannerSub) + ' · 목표 4/10 · 4/24 도쿄 국립경기장</p>' +
        nextHtml +
        '<p class="jp-sec">' + esc(jp.targetsTitle) + ' <span>💜 ' + esc(jp.targetsNote) + '</span></p>' +
        '<div class="jp-targets">' + jp.targets.map(jpTargetCard).join('') + '</div>' +
      '</section>' +

      jpApplyPlanCard() +

      '<section class="card jp-card">' +
        '<div class="card-head">' +
          '<span class="card-title">📅 나의 티켓팅 일정</span>' +
          '<span class="card-hint">' + sc.done + '/' + sc.total + ' 체크</span>' +
        '</div>' +
        jp.steps.map(jpStepBlock).join('') +
      '</section>' +

      jpCdCard() +

      '<section class="card jp-card">' +
        '<div class="card-head">' +
          '<span class="card-title">✅ ' + esc(jp.statusTitle) + '</span>' +
          '<span class="card-hint">확보 ' + stc.secured + '/' + stc.targets + '</span>' +
        '</div>' +
        '<p class="jp-sub">응모마다 결과가 나오면 그 날짜 칸을 눌러 체크해 두세요.</p>' +
        jpStatusTable() +
      '</section>' +

      '<section class="card jp-card">' +
        '<div class="card-head">' +
          '<span class="card-title">💡 ' + esc(jp.checkpointTitle) + '</span>' +
          '<span class="card-hint">' + (jp.checkpoints || []).length + '가지</span>' +
        '</div>' +
        '<ul class="jp-cp-list">' +
          (jp.checkpoints || []).map(function (text, i) {
            return '<li class="jp-cp"><span class="jp-cp-no">' + p2(i + 1) + '</span><span class="jp-cp-text">' + esc(text) + '</span></li>';
          }).join('') +
        '</ul>' +
      '</section>' +

      jpStayList();
  }

  /* ---------- 💻 디지털 화면 ---------- */
  function digBar(done, total) {
    var pct = total ? Math.round(done / total * 100) : 0;
    return '<div class="dig-progress"><div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<span class="pct">' + done + '/' + total + '</span></div>';
  }

  function digChecks(path, placeholder) {
    var items = digListAt(path);
    return (items.length
      ? '<ul class="checklist">' + items.map(function (it) {
          return '<li class="' + (it.done ? 'is-done' : '') + '">' +
            '<button type="button" class="check sm" data-act="toggle-dig" data-list="' + path +
              '" data-id="' + esc(it.id) + '" aria-label="체크">✓</button>' +
            '<span class="ci-text">' + esc(it.text) + '</span>' +
            '<button type="button" class="del" data-act="del-dig" data-list="' + path +
              '" data-id="' + esc(it.id) + '" aria-label="삭제">✕</button>' +
          '</li>';
        }).join('') + '</ul>'
      : '<p class="empty-line">아직 항목이 없어요. 아래에서 적어 보세요.</p>') +
      '<form class="inline-add" data-form="dig" data-list="' + path + '">' +
        '<input type="text" name="text" placeholder="' + esc(placeholder) + '" maxlength="60" required>' +
        '<button type="submit" aria-label="추가">+</button>' +
      '</form>';
  }

  function digNotes(path, placeholder, emptyText) {
    var items = digListAt(path);
    return (items.length
      ? '<ul class="checklist">' + items.map(function (it) {
          return '<li>' +
            '<span class="ci-text">' + esc(it.text) + '</span>' +
            '<button type="button" class="del" data-act="del-dig" data-list="' + path +
              '" data-id="' + esc(it.id) + '" aria-label="삭제">✕</button>' +
          '</li>';
        }).join('') + '</ul>'
      : '<p class="empty-line">' + esc(emptyText) + '</p>') +
      '<form class="inline-add" data-form="dig-note" data-list="' + path + '">' +
        '<input type="text" name="text" placeholder="' + esc(placeholder) + '" maxlength="80" required>' +
        '<button type="submit" aria-label="추가">+</button>' +
      '</form>';
  }

  /* ---------- 💻 디지털 화면 (2026-12-15) ----------
     선정 님이 정한 두 가지만 둡니다: 1순위 휴대폰 사진 & 영상 정리 · 2순위 BTS · 진 유튜브 쇼츠.
     "나머지는 내가 시작할 때 그냥 하는 게 좋고"라 해 클립·쿠파스·노마드 카드는 뺐습니다. */
  function prioHead(no, ico, title, badge, hint) {
    return '<div class="prio-head">' +
        '<span class="prio-no">' + no + '</span>' +
        '<span class="prio-ico">' + ico + '</span>' +
        '<span class="prio-title">' + esc(title) + '</span>' +
        (badge ? '<span class="prio-badge ' + badge.cls + '">' + esc(badge.text) + '</span>' : '') +
        (hint ? '<span class="card-hint prio-hint">' + esc(hint) + '</span>' : '') +
      '</div>';
  }

  function digitalView() {
    var ph = digCount('photos');
    var sh = digCount('shorts');
    var ideas = digListAt('shortsIdeas');

    return '<div class="dig-focus">' +
        '<section class="card prio-card is-urgent">' +
          '<div class="card-head">' +
            '<span class="card-title">DIGITAL · 디지털</span>' +
            '<span class="card-hint">남은 ' + ph.left + '개</span>' +
          '</div>' +
          prioHead('01', '📸', '휴대폰 사진 & 영상 정리', { text: '시급', cls: 'is-urgent' }, ph.done + '/' + ph.total) +
          '<p class="prio-sub">먼저 비울 것부터 — 사진·영상만 정리해도 저장공간이 크게 비어요.</p>' +
          digBar(ph.done, ph.total) +
          digChecks('photos', '정리할 일 추가 (예: 카톡 받은 사진 지우기)') +
        '</section>' +

        '<section class="card prio-card is-next">' +
          '<div class="card-head">' +
            '<span class="card-title">SHORTS · 유튜브 쇼츠</span>' +
            '<span class="card-hint">남은 ' + sh.left + '개</span>' +
          '</div>' +
          prioHead('02', '🎬', 'BTS · 진 유튜브 쇼츠 올리기', { text: '2순위', cls: 'is-next' }, sh.done + '/' + sh.total) +
          '<p class="prio-sub">정리를 마치면 모아 둔 BTS · 진 영상으로 쇼츠를 올려요.</p>' +
          digBar(sh.done, sh.total) +
          digChecks('shorts', '올릴 일 추가 (예: 12월 무대 직캠 올리기)') +
          '<p class="prio-sec">🎥 쇼츠 아이디어 · 영상 메모</p>' +
          digNotes('shortsIdeas', '아이디어 · 올릴 영상 메모 추가', '떠오른 쇼츠 아이디어를 여기에 적어 두세요.') +
          '<p class="prio-foot">' + (ideas.length ? ideas.length + '개 적어 둠 · ' : '') + '지금은 이 두 가지만, 나머지는 시작할 때 하나씩</p>' +
        '</section>' +
      '</div>';
  }

  /* ---------- 그리기 ---------- */
  var views = {
    office: officeView,
    schedule: scheduleView,
    work: workView,
    home: homeView,
    au: auView,
    jp: jpView,
    digital: digitalView
  };

  function render() {
    el('snap-date').textContent = dot(todayStr());
    el('view').innerHTML = views[tab]();
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === tab);
    });
    renderedDay = todayStr();
    window.SOStore.save(state);
  }

  function setTab(next) {
    tab = next;
    if (history.replaceState) history.replaceState(null, '', '#' + next);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (tab === 'schedule') syncGcal(false);
  }

  /* 주소 뒤 #schedule 처럼 파트가 붙어 있으면 그 파트로 바로 엽니다 */
  (function initialTab() {
    var h = (location.hash || '').replace('#', '');
    if (views[h]) tab = h;
  })();

  /* ---------- 동작 ---------- */
  function copyTransitMessage(btn) {
    var au = window.SOAustralia || {};
    var msg = (au.transit && au.transit.melbourne && au.transit.melbourne.message) || '';
    if (!msg || !btn) return;
    copyToClipboard(msg, btn);
  }

  /* 글자 하나(주문번호 등)를 눌러서 바로 복사 — 클립보드 API가 막힌 화면에서는 예전 방식으로 */
  function copyTextValue(btn) {
    var text = btn ? btn.getAttribute('data-copy') : '';
    if (!text || !btn) return;
    copyToClipboard(text, btn);
  }

  function copyToClipboard(msg, btn) {
    function done() {
      var label = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', label);
      btn.textContent = '복사됨 ✓';
      btn.classList.add('is-done');
      setTimeout(function () {
        btn.textContent = label;
        btn.classList.remove('is-done');
      }, 1600);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = msg;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(done, function () { if (fallback()) done(); });
    } else if (fallback()) {
      done();
    }
  }

  function find(arr, id) {
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (t) {
      var act = t.getAttribute('data-act');
      var id = t.getAttribute('data-id');

      if (act === 'go') { setTab(t.getAttribute('data-tab')); return; }
      if (act === 'filter') { workFilter = t.getAttribute('data-f'); render(); return; }
      if (act === 'cal-prev') { shiftMonth(-1); render(); return; }
      if (act === 'cal-next') { shiftMonth(1); render(); return; }
      if (act === 'cal-today') { calMonth = todayStr().slice(0, 7); calPick = todayStr(); render(); return; }
      if (act === 'cal-pick') {
        var pick = t.getAttribute('data-date');
        if (pick) { calPick = pick; calMonth = pick.slice(0, 7); render(); }
        return;
      }
      if (act === 'lock') { if (window.SOLock) window.SOLock.lock(); return; }
      if (act === 'copy-transit') { copyTransitMessage(t); return; }
      if (act === 'copy-text') { copyTextValue(t); return; }
      if (act === 'open-seat') { openSeat(t.getAttribute('data-src'), t.getAttribute('data-label')); return; }
      if (act === 'close-seat') { closeSeat(); return; }
      if (act === 'seat-zoom') { toggleSeatZoom(); return; }

      var s;
      switch (act) {
        case 'toggle-sched':
          s = find(state.schedules, id); if (s) s.done = !s.done;
          break;
        case 'del-sched':
          window.SOStore.forgetGcal(id, state);   /* 캘린더 일정은 지운 기록을 남겨 다시 살아나지 않게 */
          state.schedules = state.schedules.filter(function (x) { return x.id !== id; });
          break;
        case 'toggle-rem':
          s = find(state.reminders, id); if (s) s.done = !s.done;
          break;
        case 'del-rem':
          state.reminders = state.reminders.filter(function (x) { return x.id !== id; });
          break;
        case 'toggle-lec': {
          var list = state.lectureChecks[t.getAttribute('data-lec')] || [];
          s = find(list, t.getAttribute('data-item')); if (s) s.done = !s.done;
          break;
        }
        case 'del-lec': {
          var key = t.getAttribute('data-lec');
          state.lectureChecks[key] = (state.lectureChecks[key] || []).filter(function (x) {
            return x.id !== t.getAttribute('data-item');
          });
          break;
        }
        case 'toggle-work':
          s = find(state.works || [], id); if (s) s.done = !s.done;
          break;
        case 'del-work':
          state.works = (state.works || []).filter(function (x) { return x.id !== id; });
          break;
        case 'toggle-chore':
          s = find(state.chores, id); if (s) s.done = !s.done;
          break;
        case 'del-chore':
          state.chores = state.chores.filter(function (x) { return x.id !== id; });
          break;
        case 'toggle-au':
          s = find(state.au, id); if (s) s.done = !s.done;
          break;
        case 'jp-step': {
          var js = jpStore();
          if (js.steps[id]) delete js.steps[id]; else js.steps[id] = true;
          break;
        }
        case 'jp-status': {
          var jst = jpStore();
          var key = t.getAttribute('data-row') + ':' + t.getAttribute('data-target');
          if (jst.status[key]) delete jst.status[key]; else jst.status[key] = true;
          break;
        }
        case 'del-au':
          state.au = state.au.filter(function (x) { return x.id !== id; });
          break;
        case 'del-memo':
          state.memos = state.memos.filter(function (x) { return x.id !== id; });
          break;
        case 'toggle-dig': {
          var digItems = digListAt(t.getAttribute('data-list'));
          s = find(digItems, id); if (s) s.done = !s.done;
          break;
        }
        case 'toggle-kbs': {
          var kbsKey = todayStr();
          var days = kbsStore().days;
          if (days[kbsKey]) delete days[kbsKey];
          else days[kbsKey] = true;
          break;
        }
        case 'del-dig': {
          var digPath = String(t.getAttribute('data-list') || '');
          var keys = digPath.split('.');
          var parent = state.digital;
          for (var i = 0; i < keys.length - 1; i++) parent = parent && parent[keys[i]];
          var leaf = keys[keys.length - 1];
          if (parent && Array.isArray(parent[leaf])) {
            parent[leaf] = parent[leaf].filter(function (x) { return x.id !== id; });
          }
          break;
        }
        default:
          return;
      }
      e.preventDefault();
      render();
      return;
    }

    var navTab = e.target.closest('.tab[data-tab]');
    if (navTab) { setTab(navTab.getAttribute('data-tab')); }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.matches('form[data-form]')) return;
    e.preventDefault();
    var kind = form.getAttribute('data-form');
    var fd = new FormData(form);

    if (kind === 'sched') {
      var title = String(fd.get('title') || '').trim();
      if (!title) return;
      var time = String(fd.get('time') || '');
      var schedDate = String(fd.get('date') || calPick || todayStr());
      /* 추가한 날짜로 달력과 아래 목록을 바로 맞춥니다. */
      calPick = schedDate;
      calMonth = schedDate.slice(0, 7);
      state.schedules.push({
        id: uid('s'),
        date: schedDate,
        time: time,
        allDay: !time,
        title: title,
        short: title + (time ? ' ' + time : ''),
        cat: String(fd.get('cat') || 'personal'),
        note: '',
        done: false
      });
    } else if (kind === 'rem') {
      var rTitle = String(fd.get('title') || '').trim();
      if (!rTitle) return;
      state.reminders.push({
        id: uid('r'),
        due: String(fd.get('due') || todayStr()),
        time: String(fd.get('time') || ''),
        title: rTitle,
        short: rTitle,
        detail: '',
        done: false
      });
    } else if (kind === 'lec') {
      var lecId = form.getAttribute('data-lec');
      var txt = String(fd.get('text') || '').trim();
      if (!txt) return;
      ensureLecture(lecId, '');
      state.lectureChecks[lecId].push({ id: uid('l'), text: txt, done: false });
    } else if (kind === 'chore') {
      var cText = String(fd.get('text') || '').trim();
      if (!cText) return;
      state.chores.push({ id: uid('c'), text: cText, done: false });
    } else if (kind === 'au') {
      var aText = String(fd.get('text') || '').trim();
      if (!aText) return;
      state.au.push({ id: uid('a'), text: aText, done: false });
    } else if (kind === 'memo') {
      var mTitle = String(fd.get('title') || '').trim();
      if (!mTitle) return;
      state.memos.unshift({
        id: uid('m'),
        title: mTitle,
        body: String(fd.get('body') || '').trim(),
        createdAt: new Date().toISOString()
      });
    } else if (kind === 'dig') {
      var digText = String(fd.get('text') || '').trim();
      if (!digText) return;
      digListAt(form.getAttribute('data-list')).push({ id: uid('d'), text: digText, done: false });
    } else if (kind === 'dig-note') {
      var noteText = String(fd.get('text') || '').trim();
      if (!noteText) return;
      digListAt(form.getAttribute('data-list')).unshift({ id: uid('d'), text: noteText });
    } else if (kind === 'work') {
      var wText = String(fd.get('text') || '').trim();
      if (!wText) return;
      if (!Array.isArray(state.works)) state.works = [];
      state.works.push({ id: uid('cw'), text: wText, done: false });
    }
    render();
    form.reset();
    if (kind === 'sched' || kind === 'rem' || kind === 'memo') {
      // 날짜 기본값을 고른 날로 되돌립니다 (일정은 달력에서 고른 날짜)
      var d = form.querySelector('input[name="date"], input[name="due"]');
      if (d) d.value = kind === 'sched' ? calPick : todayStr();
    }
  });

  /* 좌석표 라이트박스 — 바깥을 누르거나 esc 로 닫습니다. */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeSeat();
  });
  document.addEventListener('click', function (e) {
    var v = el('seat-viewer');
    if (!v || v.hidden) return;
    if (e.target.closest('.sv-img') || e.target.closest('[data-act]')) return;
    closeSeat();
  });

  document.addEventListener('DOMContentLoaded', render);

  /* 날짜가 바뀌 뒤에 앱을 다시 열면 오늘 체크(KBS 공부)와 달력의 '오늘' 표시가 새 날짜로 바뀝게 합니다. */
  var renderedDay = todayStr();
  function refreshIfNewDay() {
    if (todayStr() === renderedDay) return;
    if (calPick === renderedDay) { calPick = todayStr(); calMonth = todayStr().slice(0, 7); }
    render();
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { refreshIfNewDay(); syncGcal(false); }
  });
  window.addEventListener('focus', function () { refreshIfNewDay(); syncGcal(false); });

  if (document.readyState !== 'loading') render();

  /* 앱을 열면 한 번 캘린더를 읽어 옵니다 (PIN 을 풀기 전이어도 됩니다). */
  syncGcal(true);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
