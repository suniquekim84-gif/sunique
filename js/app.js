/* 선정 비서실 — 화면 그리기와 동작
   오피스(허브) · 일정·알림 · 강의·업무 · 집·생활 · 호주 · 일본 · 디지털 */
(function () {
  'use strict';

  var state = window.SOStore.load();
  var tab = 'office';
  var workFilter = 'all';
  var schedRange = 'month';   /* 일정 카드: 이번 달만(기본) / 전체 */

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

  var DIG_CHECK_LISTS = ['youtube.checklist', 'nomad.prep', 'nomad.pipeline', 'nomad.workspace'];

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

  /* ---------- 🎬 오늘 클립 챌린지 · 🧵 스레드 쿠파스 도우미 ---------- */
  function won(n) {
    return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '원';
  }
  /* 예약 금액은 ₩ 기호로 (예: ₩257,657) */
  function wonSym(n) {
    return '₩' + String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* 네이버 오늘 클립 챌린지 — 주간 미션: 동영상 3개(+2개) · 게시물 5개(+4개), 단계마다 2,000원 */
  var CLIP_KINDS = {
    video: { label: '동영상', ico: '🎬', base: 3, max: 5, pts: 2000 },
    post:  { label: '게시물', ico: '📝', base: 5, max: 9, pts: 2000 }
  };
  var CLIP_WEEK_MAX_PTS = 8000;   /* 동영상 4,000 + 게시물 4,000 */

  function clipStore() {
    if (!state.digital || typeof state.digital !== 'object') state.digital = {};
    var c = state.digital.clip;
    if (!c || typeof c !== 'object') { state.digital.clip = { weeks: {} }; c = state.digital.clip; }
    if (!c.weeks || typeof c.weeks !== 'object') c.weeks = {};
    return c;
  }
  function clipCount(n) {
    n = Math.round(+n);
    return (!isFinite(n) || n < 0) ? 0 : n;
  }
  /* 네이버 주차는 일~토 기준이라 주 시작을 일요일로 잡습니다. */
  function weekKey(d) {
    var x = startOfDay(d || new Date());
    x.setDate(x.getDate() - x.getDay());
    return ymd(x);
  }
  function weekRange(key) {
    var s = parseYmd(key);
    var e = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6);
    return { start: s, end: e };
  }
  function weekLabel(key) {
    var r = weekRange(key);
    return (r.start.getMonth() + 1) + '/' + r.start.getDate() + ' ~ ' + (r.end.getMonth() + 1) + '/' + r.end.getDate();
  }
  function clipWeek(key) {
    var weeks = clipStore().weeks;
    var w = weeks[key];
    if (!w || typeof w !== 'object') { w = { video: 0, post: 0 }; weeks[key] = w; }
    w.video = clipCount(w.video);
    w.post = clipCount(w.post);
    if (typeof w.memo !== 'string') w.memo = '';
    return w;
  }
  function clipPts(kind, n) {
    var cfg = CLIP_KINDS[kind];
    if (!cfg) return 0;
    n = clipCount(n);
    return (n >= cfg.base ? cfg.pts : 0) + (n >= cfg.max ? cfg.pts : 0);
  }
  function clipWeekPts(w) { return clipPts('video', w.video) + clipPts('post', w.post); }
  /* 이번 달에 걸치는 주(주 시작~토요일이 이번 달과 겹침)를 이번 달 기록으로 봅니다. */
  function clipMonthKeys() {
    var m = thisMonth();
    return Object.keys(clipStore().weeks).filter(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return false;
      return k.slice(0, 7) <= m && ymd(weekRange(k).end).slice(0, 7) >= m;
    }).sort();
  }
  function clipMonthPts() {
    return clipMonthKeys().reduce(function (n, k) { return n + clipWeekPts(clipWeek(k)); }, 0);
  }

  /* 스레드 다이어트 쿠파스 — 하루 3번 */
  var COUPAS_SLOTS = [
    { time: '09:00', name: '아침 · 식단·간식', ico: '🍳' },
    { time: '13:30', name: '낮 · 운동기구', ico: '🏋️' },
    { time: '20:00', name: '저녁 · 미용·보조', ico: '🧴' }
  ];

  function coupasStore() {
    if (!state.digital || typeof state.digital !== 'object') state.digital = {};
    var c = state.digital.coupas;
    if (!c || typeof c !== 'object') { state.digital.coupas = { days: {} }; c = state.digital.coupas; }
    if (!c.days || typeof c.days !== 'object') c.days = {};
    return c;
  }
  /* 날짜별 3칸 체크 — 날짜가 바뀌면 새 날짜 키로 오늘 체크가 새로 시작됩니다. */
  function coupasDay(key) {
    var c = coupasStore();
    var src = c.days[key];
    var out = [];
    for (var i = 0; i < COUPAS_SLOTS.length; i++) out.push(!!(src && src[i]));
    if (!Array.isArray(src) || src.length !== out.length) c.days[key] = out;
    return out;
  }
  function coupasLeftToday() {
    return coupasDay(todayStr()).filter(function (v) { return !v; }).length;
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

  /* 업로드 기록 사이 간격(최근 3회 평균) */
  function uploadGap(log) {
    if (log.length < 2) return '';
    var ds = log.map(function (x) { return x.date; }).filter(Boolean).sort();
    var gaps = [];
    for (var i = 1; i < ds.length; i++) {
      var g = Math.round((parseYmd(ds[i]) - parseYmd(ds[i - 1])) / 86400000);
      if (g > 0) gaps.push(g);
    }
    if (!gaps.length) return '';
    var recent = gaps.slice(-3);
    var avg = Math.round(recent.reduce(function (a, b) { return a + b; }, 0) / recent.length);
    return '최근 간격 평균 ' + avg + '일';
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
    var lectureCount = pend.filter(function (s) { return isCat(s, 'lecture') || isCat(s, 'work'); }).length;
    var homeCount = state.chores.filter(function (c) { return !c.done; }).length + (kbsDone(todayStr()) ? 0 : 1);   /* 생활 할 일 + 오늘 공부 */
    var digitalCount = digLeft() + coupasLeftToday();   /* 디지털 체크 + 오늘 남은 쿠파스 */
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

  function scheduleView() {
    var monthOnly = schedRange === 'month';
    var all = state.schedules.slice().sort(sortSched);
    if (monthOnly) all = all.filter(inThisMonth);
    var pending = all.filter(function (s) { return !s.done; });
    var done = all.filter(function (s) { return s.done; });
    var left = state.reminders.filter(function (r) { return !r.done; }).length;
    var monthNo = parseYmd(todayStr()).getMonth() + 1;
    var hint = monthOnly ? (monthNo + '월 ' + pending.length + '개') : (pending.length + '개 남음');
    var emptyMsg = monthOnly
      ? '이번 달 남은 일정이 없어요. 아래에서 바로 추가하거나 ‘전체’로 이후 일정을 볼 수 있어요.'
      : '남은 일정이 없어요. 아래에서 바로 추가할 수 있어요.';

    var out = [];
    var lastMonth = '';
    pending.forEach(function (s) {
      var m = s.date.slice(0, 7);
      if (m !== lastMonth) {
        var d = parseYmd(s.date);
        out.push('<p class="month-line">' + d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월</p>');
        lastMonth = m;
      }
      out.push(schedRow(s));
    });
    if (!pending.length) out.push('<p class="empty-line">' + esc(emptyMsg) + '</p>');
    if (done.length) {
      out.push('<p class="month-line muted">완료한 일정 ' + done.length + '개</p>');
      out.push(done.map(schedRow).join(''));
    }

    return '<div class="tabs2 range-row" role="group" aria-label="일정 범위">' +
        '<button type="button" class="filter' + (monthOnly ? ' is-active' : '') + '" data-act="sched-range" data-r="month">이번 달</button>' +
        '<button type="button" class="filter' + (schedRange === 'all' ? ' is-active' : '') + '" data-act="sched-range" data-r="all">전체</button>' +
      '</div>' +
      '<div class="split">' +
      '<section class="card">' +
        '<div class="card-head">' +
          '<span class="card-title">SCHEDULE · 일정</span>' +
          '<span class="card-hint">' + esc(hint) + '</span>' +
        '</div>' +
        '<div class="list">' + out.join('') + '</div>' +
        '<form class="addform" data-form="sched">' +
          '<div class="addform-row">' +
            '<input type="date" name="date" value="' + todayStr() + '" required aria-label="날짜">' +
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

  function workView() {
    var all = pendSchedules().filter(function (s) { return isCat(s, 'lecture') || isCat(s, 'work'); });
    var list = all.filter(function (s) { return workFilter === 'all' || s.cat === workFilter; });

    var filters = [
      { key: 'all', label: '전체' },
      { key: 'lecture', label: '강의' },
      { key: 'work', label: '업무' }
    ];

    var emptyMsg = workFilter === 'work'
      ? '업무 일정은 아직 없어요. 일정·알림 탭에서 구분을 ‘업무’로 골라 추가하면 여기에 모여요.'
      : '다가오는 강의가 없어요. 일정·알림 탭에서 구분을 ‘강의’로 골라 추가해 보세요.';

    return '<div class="tabs2">' +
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
      '</section>';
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

  /* ---------- 🎬 오늘 클립 챌린지 카드 ---------- */
  function clipRow(kind) {
    var cfg = CLIP_KINDS[kind];
    var n = clipWeek(weekKey())[kind];
    var extra = cfg.max - cfg.base;
    var tone = n >= cfg.max ? 'done' : (n >= cfg.base ? 'base' : 'todo');
    var stateText = tone === 'done'
      ? '주간 미션 + 추가혜택 완료'
      : (tone === 'base'
          ? cfg.base + '개 달성 · ' + (cfg.max - n) + '개 더 올리면 +2,000원'
          : (cfg.base - n) + '개 더 올리면 2,000원');
    var segs = '';
    for (var i = 1; i <= cfg.max; i++) segs += '<i class="cs' + (i <= n ? ' on' : '') + '"></i>';

    return '<div class="clip-row tone-' + tone + '">' +
      '<div class="clip-top">' +
        '<span class="clip-name">' + cfg.ico + ' ' + cfg.label + '</span>' +
        '<span class="clip-num"><b>' + n + '</b> / ' + cfg.max + '</span>' +
      '</div>' +
      '<p class="clip-state">' + esc(stateText) + '</p>' +
      '<div class="clip-bar">' + segs + '</div>' +
      '<div class="clip-marks">' +
        '<span class="clip-pill' + (n >= cfg.base ? ' on' : '') + '">기본 ' + cfg.base + '개 · 2,000원</span>' +
        '<span class="clip-pill' + (n >= cfg.max ? ' on' : '') + '">추가 ' + extra + '개 · +2,000원</span>' +
      '</div>' +
      '<div class="clip-ctrl">' +
        '<button type="button" class="clip-step" data-act="clip-step" data-kind="' + kind + '" data-step="-1" aria-label="' + cfg.label + ' 하나 줄이기">−</button>' +
        '<span class="clip-count">' + n + '</span>' +
        '<button type="button" class="clip-step plus" data-act="clip-step" data-kind="' + kind + '" data-step="1" aria-label="' + cfg.label + ' 하나 늘리기">+</button>' +
      '</div>' +
    '</div>';
  }

  function clipCard() {
    var key = weekKey();
    var w = clipWeek(key);
    var nowPts = clipWeekPts(w);
    var monthPts = clipMonthPts();
    var r = weekRange(key);
    var rangeText = (r.start.getMonth() + 1) + '/' + r.start.getDate() + ' (' + WEEK[r.start.getDay()] + ') ~ ' +
      (r.end.getMonth() + 1) + '/' + r.end.getDate() + ' (' + WEEK[r.end.getDay()] + ')';

    var hist = clipMonthKeys().slice().reverse().map(function (k) {
      var ww = clipWeek(k);
      var pts = clipWeekPts(ww);
      return '<div class="clip-hist' + (k === key ? ' is-now' : '') + '">' +
        '<span class="ch-when">' + esc(weekLabel(k)) + (k === key ? '<b>이번 주</b>' : '') + '</span>' +
        '<span class="ch-num">🎬 ' + ww.video + ' · 📝 ' + ww.post + '</span>' +
        '<span class="ch-pts">' + (pts ? won(pts) : '–') + '</span>' +
        (ww.memo ? '<p class="ch-memo">' + esc(ww.memo) + '</p>' : '') +
      '</div>';
    }).join('');

    return '<section class="card clip-card">' +
      '<div class="card-head">' +
        '<span class="card-title">CLIP · 오늘 클립 챌린지</span>' +
        '<span class="card-hint">월 최대 2.4만원</span>' +
      '</div>' +
      '<div class="clip-guide">' +
        '<p class="cg-a">주간 미션 + 추가혜택 완료 시</p>' +
        '<p class="cg-b">ⓝ pay 포인트 <b>월 최대 2.4만원</b></p>' +
        '<p class="cg-c">익월 말 지급 · 주차별 예산 소진 주의</p>' +
      '</div>' +
      '<div class="clip-week">' +
        '<span class="cw-label">이번 주 <b>' + esc(rangeText) + '</b></span>' +
        '<button type="button" class="clip-reset" data-act="clip-reset">🔄 새 주 시작(초기화)</button>' +
      '</div>' +
      clipRow('video') +
      clipRow('post') +
      '<div class="clip-total">' +
        '<span>이번 주 <b>' + won(nowPts) + '</b> / ' + won(CLIP_WEEK_MAX_PTS) + '</span>' +
        '<span>이번 달 누적 <b>' + won(monthPts) + '</b></span>' +
      '</div>' +
      '<p class="clip-sec">이번 달 주차 기록</p>' +
      (hist || '<p class="empty-line">아직 기록이 없어요. 개수를 올리면 주차별로 남아요.</p>') +
      '<form class="inline-add" data-form="clip-memo">' +
        '<input type="text" name="memo" placeholder="이번 주 메모 (선택 · 예: 게시물만 채움)" maxlength="60" value="' + esc(w.memo) + '">' +
        '<button type="submit" aria-label="메모 저장">💾</button>' +
      '</form>' +
      '<p class="clip-foot">네이버 앱의 주차(일~토) 기준 · 올린 개수를 직접 세어 +/- 로 맞춰 주세요</p>' +
    '</section>';
  }

  /* ---------- 🧵 스레드 다이어트 쿠파스 카드 ---------- */
  function coupasCard() {
    var today = todayStr();
    var d = coupasDay(today);
    var done = d.filter(Boolean).length;

    var rows = COUPAS_SLOTS.map(function (s, i) {
      return '<li class="' + (d[i] ? 'is-done' : '') + '">' +
        '<button type="button" class="check sm" data-act="coupas-toggle" data-i="' + i + '" aria-label="' + esc(s.name) + ' 게시 완료 체크">✓</button>' +
        '<span class="cp-time">' + s.time + '</span>' +
        '<span class="cp-name">' + s.ico + ' ' + esc(s.name) + '</span>' +
        '<span class="cp-tag' + (d[i] ? ' done' : '') + '">' + (d[i] ? '게시 완료' : '확인 후 게시') + '</span>' +
      '</li>';
    }).join('');

    var strip = '';
    for (var k = 6; k >= 0; k--) {
      var dd = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - k);
      var kk = ymd(dd);
      var arr = coupasDay(kk);
      strip += '<div class="cp-day' + (kk === today ? ' is-today' : '') + (arr.filter(Boolean).length === arr.length ? ' is-full' : '') + '">' +
        '<span class="cp-w">' + WEEK[dd.getDay()] + '</span>' +
        '<span class="cp-dots">' + arr.map(function (v) { return '<i class="' + (v ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
      '</div>';
    }

    return '<section class="card coupas-card">' +
      '<div class="card-head">' +
        '<span class="card-title">THREAD · 다이어트 쿠파스</span>' +
        '<span class="card-hint">오늘 ' + done + '/' + COUPAS_SLOTS.length + '</span>' +
      '</div>' +
      '<p class="dig-sub">하루 3번 · 초안·단축링크 확인 후 게시 · 대가성 문구 포함</p>' +
      '<p class="cp-topic">주제 · 식단·간식 · 운동기구 · 미용·보조</p>' +
      '<ul class="cp-list">' + rows + '</ul>' +
      '<div class="cp-week">' + strip + '</div>' +
      '<p class="cp-foot">날짜가 바뀌면 오늘 체크가 새로 시작돼요</p>' +
    '</section>';
  }

  function digitalView() {
    var y = state.digital.youtube;
    var log = y.log.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    var last = log[0] ? log[0].date : '';
    var gap = uploadGap(log);
    var goal = y.goal || '';
    var goalTitle = goal ? ('다음 업로드 ' + dateShort(goal)) : '다음 업로드 목표일을 정해 두세요';
    var goalSub = last ? ('지난 업로드 ' + dateShort(last)) : '업로드를 기록하면 간격을 함께 볼 수 있어요';
    if (gap) goalSub += ' · ' + gap;

    var yc = digCount('youtube.checklist');
    var np = digCount('nomad.prep');
    var npl = digCount('nomad.pipeline');
    var nw = digCount('nomad.workspace');
    var nomadDone = np.done + npl.done + nw.done;
    var nomadTotal = np.total + npl.total + nw.total;

    return '<div class="dig-top">' + clipCard() + coupasCard() + '</div>' +
      '<div class="split">' +
      '<div class="stack">' +
        '<section class="card dig-card">' +
          '<div class="card-head">' +
            '<span class="card-title">YOUTUBE · 업로드 관리</span>' +
            '<span class="card-hint">' + (goal ? esc(dateShort(goal)) + ' 목표' : '목표일 미정') + '</span>' +
          '</div>' +
          '<div class="dig-hero">' +
            '<div class="dig-big' + (goal ? '' : ' soft') + '">' + (goal ? esc(ddayText(goal)) : '미정') + '</div>' +
            '<div class="dig-info">' +
              '<p class="dig-title">' + esc(goalTitle) + '</p>' +
              '<p class="dig-sub">' + esc(goalSub) + '</p>' +
            '</div>' +
            '<span class="dig-ico">🎬</span>' +
          '</div>' +
          '<form class="addform" data-form="dig-goal">' +
            '<div class="addform-row">' +
              '<input type="date" name="goal" value="' + esc(goal) + '" required aria-label="다음 업로드 목표일">' +
              '<button type="submit" class="btn-add">목표일 저장</button>' +
            '</div>' +
          '</form>' +
          '<p class="dig-sub">팬튜브 · 취미 채널 — 수익화 목표는 두지 않아요</p>' +
        '</section>' +

        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">UPLOAD · 올리기 전 체크</span>' +
            '<span class="card-hint">' + yc.done + '/' + yc.total + '</span>' +
          '</div>' +
          digChecks('youtube.checklist', '준비 항목 추가 (예: 자막 검수)') +
        '</section>' +

        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">LOG · 업로드 기록</span>' +
            '<span class="card-hint">' + log.length + '개</span>' +
          '</div>' +
          (log.length
            ? log.map(function (it) {
                return '<div class="mini-row">' +
                  '<span class="mini-time">' + esc(dot(it.date)) + '</span>' +
                  '<span class="mini-title">' + esc(it.title) + '</span>' +
                  '<button type="button" class="del" data-act="del-dig" data-list="youtube.log" data-id="' +
                    esc(it.id) + '" aria-label="삭제">✕</button>' +
                '</div>';
              }).join('')
            : '<p class="empty-line">올린 영상을 기록해 두면 다음 업로드 간격을 함께 보여 드려요.</p>') +
          '<form class="addform" data-form="dig-log">' +
            '<div class="addform-row">' +
              '<input type="date" name="date" value="' + todayStr() + '" required aria-label="업로드 날짜">' +
            '</div>' +
            '<div class="addform-row">' +
              '<input type="text" name="title" placeholder="영상 제목 (예: 12월 브이로그)" maxlength="60" required>' +
              '<button type="submit" class="btn-add">기록</button>' +
            '</div>' +
          '</form>' +
        '</section>' +

        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">IDEA · 영상 아이디어 · 쇼츠 메모</span>' +
            '<span class="card-hint">' + digListAt('youtube.ideas').length + '개</span>' +
          '</div>' +
          digNotes('youtube.ideas', '아이디어 · 쇼츠 메모 추가', '아이디어가 떠오르면 여기에 적어 두세요.') +
        '</section>' +
      '</div>' +

      '<div class="stack">' +
        '<section class="card dig-card">' +
          '<div class="card-head">' +
            '<span class="card-title">NOMAD · 디지털 노마드</span>' +
            '<span class="card-hint">준비 ' + nomadDone + '/' + nomadTotal + '</span>' +
          '</div>' +
          digBar(nomadDone, nomadTotal) +
          '<p class="dig-sub">일하는 곳이 어디든 이어지는 하루 — 준비 · 콘텐츠 · 환경을 나눠서 챙겨요.</p>' +
        '</section>' +

        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">PREP · 노마드 준비</span>' +
            '<span class="card-hint">' + np.done + '/' + np.total + '</span>' +
          '</div>' +
          digChecks('nomad.prep', '준비할 일 추가 (예: 비자 서류)') +
        '</section>' +

        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">PIPELINE · 수익화 시작</span>' +
            '<span class="card-hint">' + npl.done + '/' + npl.total + '</span>' +
          '</div>' +
          '<p class="dig-sub">유튜브는 팬튜브 · 수익화는 쿠파스 루틴과 오늘 클립 챌린지로 시작해요</p>' +
          digChecks('nomad.pipeline', '수익화 · 콘텐츠 할 일 추가') +
        '</section>' +

        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">SETUP · 원격 작업 환경</span>' +
            '<span class="card-hint">' + nw.done + '/' + nw.total + '</span>' +
          '</div>' +
          digChecks('nomad.workspace', '작업 환경 항목 추가 (예: VPN)') +
        '</section>' +

        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">MEMO · 노마드 메모</span>' +
            '<span class="card-hint">' + digListAt('nomad.memos').length + '개</span>' +
          '</div>' +
          digNotes('nomad.memos', '노마드 메모 추가', '가보고 싶은 도시, 원격 일감, 일정 아이디어를 적어 두세요.') +
        '</section>' +
      '</div>' +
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
      if (act === 'sched-range') { schedRange = t.getAttribute('data-r') === 'all' ? 'all' : 'month'; render(); return; }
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
        case 'clip-step': {
          var kind = t.getAttribute('data-kind');
          var cfg = CLIP_KINDS[kind];
          if (!cfg) return;
          var wk = clipWeek(weekKey());
          var step = Math.round(+t.getAttribute('data-step')) || 0;
          var next = clipCount(wk[kind]) + step;
          wk[kind] = next < 0 ? 0 : (next > cfg.max ? cfg.max : next);
          break;
        }
        case 'clip-reset': {
          if (!window.confirm('이번 주 동영상·게시물 개수를 0으로 초기화할까요?\n지난 주 기록은 그대로 남아요.')) {
            e.preventDefault();
            return;
          }
          var w0 = clipWeek(weekKey());
          w0.video = 0;
          w0.post = 0;
          break;
        }
        case 'coupas-toggle': {
          var slot = Math.round(+t.getAttribute('data-i'));
          if (!(slot >= 0 && slot < COUPAS_SLOTS.length)) return;
          var todayKey = todayStr();
          var boxes = coupasDay(todayKey);
          boxes[slot] = !boxes[slot];
          coupasStore().days[todayKey] = boxes;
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
      state.schedules.push({
        id: uid('s'),
        date: String(fd.get('date') || todayStr()),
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
    } else if (kind === 'dig-goal') {
      state.digital.youtube.goal = String(fd.get('goal') || '').trim();
    } else if (kind === 'clip-memo') {
      clipWeek(weekKey()).memo = String(fd.get('memo') || '').trim().slice(0, 60);
    } else if (kind === 'dig-log') {
      var logTitle = String(fd.get('title') || '').trim();
      if (!logTitle) return;
      state.digital.youtube.log.push({
        id: uid('d'),
        date: String(fd.get('date') || todayStr()),
        title: logTitle
      });
    }
    render();
    form.reset();
    if (kind === 'sched' || kind === 'rem' || kind === 'memo') {
      // 날짜 기본값을 오늘로 되돌립니다
      var d = form.querySelector('input[name="date"], input[name="due"]');
      if (d) d.value = todayStr();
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

  /* 날짜가 바뀐 뒤에 앱을 다시 열면 오늘 체크(쿠파스 · KBS 공부)가 새 날짜로 시작되게 합니다. */
  var renderedDay = todayStr();
  function refreshIfNewDay() {
    if (todayStr() === renderedDay) return;
    render();
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refreshIfNewDay();
  });
  window.addEventListener('focus', refreshIfNewDay);

  if (document.readyState !== 'loading') render();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
