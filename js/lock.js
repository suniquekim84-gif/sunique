/* 선정 비서실 — 잠금 화면 (PIN 4자리)
   ------------------------------------------------------------------
   앱을 열면 비밀번호 4자리를 먼저 물어봅니다.
   한 번 맞추면 이 기기(localStorage)에 '열림' 표시가 남아 다음부터는 바로 열립니다.
   비밀번호는 코드에 그대로 쓰지 않고 소금(salt)을 섞은 SHA-256 해시와 견줍니다.
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  var FLAG_KEY = 'seonjeong.office.lock.v1';
  var FLAG_OK = 'ok';
  var SALT = 'seonjeong-office';
  var PIN_LEN = 4;
  var PIN_SHA256 = 'c499e3bf05c897d5741bcc59e6a6ab44fcc23b770f14ade74718c99f15bcb107';
  var PIN_FALLBACK = '2f51b2d0';

  var input = '';
  var busy = false;
  var shakeTimer = null;

  function el(id) { return document.getElementById(id); }
  function storageGet() { try { return localStorage.getItem(FLAG_KEY); } catch (e) { return null; } }
  function storageSet(v) {
    try { if (v == null) localStorage.removeItem(FLAG_KEY); else localStorage.setItem(FLAG_KEY, v); } catch (e) {}
  }
  function unlocked() { return storageGet() === FLAG_OK; }

  function toHex(buf) {
    var bytes = new Uint8Array(buf), out = '';
    for (var i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    return out;
  }
  function djb2(text) {
    var h = 5381;
    for (var i = 0; i < text.length; i++) h = ((h * 33) + text.charCodeAt(i)) >>> 0;
    var hex = h.toString(16);
    while (hex.length < 8) hex = '0' + hex;
    return hex;
  }
  function verify(pin) {
    var text = SALT + ':' + pin;
    if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
        .then(function (buf) { return toHex(buf) === PIN_SHA256; })
        .catch(function () { return djb2(text) === PIN_FALLBACK; });
    }
    return Promise.resolve(djb2(text) === PIN_FALLBACK);
  }

  function paintDots() {
    var dots = el('lock-dots');
    if (!dots) return;
    Array.prototype.forEach.call(dots.children, function (dot, i) {
      dot.className = i < input.length ? 'on' : '';
    });
  }
  function message(text) { var n = el('lock-msg'); if (n) n.textContent = text || ''; }
  function shake() {
    var dots = el('lock-dots');
    if (!dots) return;
    dots.classList.remove('is-wrong');
    void dots.offsetWidth;
    dots.classList.add('is-wrong');
    clearTimeout(shakeTimer);
    shakeTimer = setTimeout(function () { dots.classList.remove('is-wrong'); }, 520);
  }
  function showLock() {
    document.documentElement.classList.add('is-locked');
    input = ''; paintDots(); message('');
  }
  function hideLock() {
    document.documentElement.classList.remove('is-locked');
    input = ''; paintDots(); message('');
  }

  function submit() {
    if (busy || input.length !== PIN_LEN) return;
    busy = true;
    message('확인 중…');
    verify(input).then(function (ok) {
      busy = false;
      if (ok) { storageSet(FLAG_OK); hideLock(); }
      else {
        shake();
        message('비밀번호가 맞지 않아요');
        input = '';
        setTimeout(paintDots, 220);
      }
    });
  }

  function press(key) {
    if (busy) return;
    if (key === 'clear') { input = ''; message(''); paintDots(); return; }
    if (key === 'del') { input = input.slice(0, -1); message(''); paintDots(); return; }
    if (!/^[0-9]$/.test(key) || input.length >= PIN_LEN) return;
    input += key; message(''); paintDots();
    if (input.length === PIN_LEN) submit();
  }

  function mount() {
    var pad = el('lock-pad');
    if (pad) {
      pad.addEventListener('click', function (e) {
        var b = e.target.closest('[data-key]');
        if (b) press(b.getAttribute('data-key'));
      });
    }
    document.addEventListener('keydown', function (e) {
      if (!document.documentElement.classList.contains('is-locked')) return;
      if (/^[0-9]$/.test(e.key)) { press(e.key); return; }
      if (e.key === 'Backspace') { press('del'); return; }
      if (e.key === 'Enter') submit();
    });
    if (unlocked()) hideLock(); else showLock();
  }

  window.SOLock = {
    isUnlocked: unlocked,
    lock: function () { storageSet(null); showLock(); },
    unlock: function () { storageSet(FLAG_OK); hideLock(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
