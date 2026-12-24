/* 선정 비서실 — 오프라인 캐시 (서비스 워커)
   홈 화면에 추가한 뒤 인터넷이 잠깐 끊겨도 열리도록 정적 파일만 저장합니다. */
var CACHE = 'seonjeong-office-v34';

var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './js/data.js',
  './js/store.js',
  './js/lock.js',
  './js/app.js',
  './assets/office-map.png',
  './assets/sunnyk-icon.png',
  './assets/bts-marvel-seats.png',
  './assets/bts-accor-seats.png',
  './assets/bts-japan-apply-plan.jpg',
  './assets/fonts/NanumSquareRound.woff2',
  './assets/fonts/NanumSquareRoundB.woff',
  './assets/fonts/NanumSquareRoundEB.woff',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      var fresh = ASSETS.map(function (p) { return p + (p.indexOf('?') === -1 ? '?' : '&') + 'v=' + CACHE; });
      return cache.addAll(fresh).catch(function () { /* 일부 파일이 없어도 설치는 계속 */ });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || req.url.indexOf('http') !== 0) return;

  /* 다른 곳(Supabase 등)으로 가는 요청은 이 오피스의 캐시를 타지 않고 네트워크로 바로 갑니다.
     (일정·알림의 Google 캘린더 자동 동기화가 매번 새 값을 받도록) */
  var here = self.location.origin;
  if (req.url.indexOf(here + '/') !== 0) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504 });
      });
    })
  );
});
