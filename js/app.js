/* 선정 비서실 — 화면 그리기와 동작
   오피스(허브) · 일정·알림 · 강의·업무 · 집·생활 · 호주·메모 */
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
    var homeCount = state.chores.filter(function (c) { return !c.done; }).length +
      state.kids.filter(function (k) { return !k.done; }).length;
    var auCount = state.au.filter(function (a) { return !a.done; }).length + state.memos.length;

    var parts = [
      { key: 'work', ico: '🎤', label: '강의·업무', cnt: lectureCount, cls: 'lav' },
      { key: 'schedule', ico: '🔔', label: '일정·알림', cnt: schedCount, cls: 'yel' },
      { key: 'home', ico: '🏠', label: '집·생활', cnt: homeCount, cls: 'grn' },
      { key: 'au', ico: '✈️', label: '호주·메모', cnt: auCount, cls: 'blu' }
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
          '<h2>선정 님, 오늘 챙길<br><span class="mark">4개 파트</span>가 준비돼 있어요</h2>' +
          '<p class="sub">지도 위 핀을 누르면 그 자리의 파트가 바로 열려요.</p>' +
          '<div class="chips">' +
            '<span class="chip"><i class="c-green"></i>가동 4파트</span>' +
            '<span class="chip"><i class="c-amber"></i>' + esc(chipToday) + '</span>' +
            '<span class="chip"><i class="c-red"></i>' + esc(chipNext) + '</span>' +
          '</div>' +
          noteHtml +
          '<div class="grid2">' +
            parts.map(function (p) {
              return '<button type="button" class="part-btn" data-act="go" data-tab="' + p.key + '">' +
                '<span class="pi ' + p.cls + '">' + p.ico + '</span>' +
                '<span class="pl">' + p.label + '</span>' +
                '<span class="cnt">' + p.cnt + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</section>' +

        '<section class="card map-card">' +
          '<div class="card-head">' +
            '<span class="card-title">OFFICE MAP · 4 ROOMS</span>' +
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
              '<span class="pin-ico">✈️</span><span class="pin-tx">호주·메모</span><i class="pin-dot c-teal"></i>' +
            '</button>' +
            '<button type="button" class="pin pin-home" data-act="go" data-tab="home" style="left:73%;top:63%">' +
              '<span class="pin-ico">🏠</span><span class="pin-tx">집·생활</span><i class="pin-dot c-green"></i>' +
            '</button>' +
          '</div>' +
          '<p class="map-foot">4개 방 모두 오늘 열려 있어요 · 비서 써니크</p>' +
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
      '</section>';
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

  function homeView() {
    var events = pendSchedules().filter(function (s) { return isCat(s, 'family'); }).slice(0, 6);
    var choresLeft = state.chores.filter(function (c) { return !c.done; }).length;

    var kidGroups = ['혁진', '나은'].map(function (name) {
      var items = state.kids.filter(function (k) { return k.child === name; });
      var doneN = items.filter(function (k) { return k.done; }).length;
      return '<div class="kid-card">' +
        '<div class="kid-head"><span class="kid-name">' + name + '</span><span class="kid-progress">' + doneN + '/' + items.length + '</span></div>' +
        '<ul class="checklist">' +
          items.map(function (k) {
            return '<li class="' + (k.done ? 'is-done' : '') + '">' +
              '<button type="button" class="check sm" data-act="toggle-kid" data-id="' + k.id + '" aria-label="체크">✓</button>' +
              '<span class="ci-text">' + esc(k.text) + '</span>' +
            '</li>';
          }).join('') +
        '</ul>' +
      '</div>';
    }).join('');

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
        '<section class="card">' +
          '<div class="card-head">' +
            '<span class="card-title">KIDS · 오늘 아이들 체크</span>' +
            '<span class="card-hint">' + esc(dateShort(todayStr())) + '</span>' +
          '</div>' +
          '<div class="kid-grid">' + kidGroups + '</div>' +
          '<form class="addform" data-layout="kid" data-form="kid">' +
            '<div class="addform-row">' +
              '<select name="child" aria-label="아이">' +
                '<option value="혁진">혁진</option>' +
                '<option value="나은">나은</option>' +
              '</select>' +
              '<input type="text" name="text" placeholder="챙길 항목 추가" maxlength="50" required>' +
              '<button type="submit" class="btn-add">추가</button>' +
            '</div>' +
          '</form>' +
        '</section>' +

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
    '</div>';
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
            }).join('') : '<p class="empty-line">메모가 없어요. 아래에서 첫 메모를 남겨 보세요.</p>') +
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

  /* ---------- 그리기 ---------- */
  var views = {
    office: officeView,
    schedule: scheduleView,
    work: workView,
    home: homeView,
    au: auView
  };

  function render() {
    el('snap-date').textContent = dot(todayStr());
    el('view').innerHTML = views[tab]();
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-tab') === tab);
    });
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
        case 'toggle-kid':
          s = find(state.kids, id); if (s) s.done = !s.done;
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
        case 'del-au':
          state.au = state.au.filter(function (x) { return x.id !== id; });
          break;
        case 'del-memo':
          state.memos = state.memos.filter(function (x) { return x.id !== id; });
          break;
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
    } else if (kind === 'kid') {
      var kText = String(fd.get('text') || '').trim();
      if (!kText) return;
      state.kids.push({ id: uid('k'), child: String(fd.get('child') || '혁진'), text: kText, done: false });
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
    }
    render();
    form.reset();
    if (kind === 'sched' || kind === 'rem' || kind === 'memo') {
      // 날짜 기본값을 오늘로 되돌립니다
      var d = form.querySelector('input[name="date"], input[name="due"]');
      if (d) d.value = todayStr();
    }
  });

  document.addEventListener('DOMContentLoaded', render);
  if (document.readyState !== 'loading') render();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
