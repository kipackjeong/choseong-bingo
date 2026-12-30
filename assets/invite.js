/* Invite page: shows the room code from ?code= and opens the app in that room. No network requests. */
(function () {
  'use strict';

  function show(id) {
    var el = document.getElementById(id);
    el.hidden = false;
    return el;
  }

  // The code comes from whoever made the link. Only a real room code (six of A-Z, 0-9) is used,
  // and only as text or inside the app link: anything else is treated as no code at all.
  var given = (new URLSearchParams(window.location.search).get('code') || '').trim();
  var code = /^[A-Za-z0-9]{6}$/.test(given) ? given.toUpperCase() : '';

  var ua = navigator.userAgent;
  var android = /Android/i.test(ua);
  // iPadOS reports itself as a Mac; a Mac has no touch screen
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);

  if (android) show('android-note');
  if (!code) return;

  document.getElementById('no-code').hidden = true;
  var shown = show('room-code');
  shown.textContent = code;

  var status = document.getElementById('copy-status');
  show('copy-code').addEventListener('click', function () {
    function report(copied) {
      status.textContent = copied
        ? '복사했어요 · Copied'
        : '복사하지 못했어요. 코드를 길게 눌러 복사해 주세요 · Couldn\u2019t copy. Press and hold the code to copy it';
    }
    function copySelected() {
      var range = document.createRange();
      range.selectNodeContents(shown);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      var copied = false;
      try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
      report(copied);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(function () { report(true); }, copySelected);
    } else {
      copySelected();
    }
  });

  if (android) return;
  if (!ios) {
    show('phone-hint');
    return;
  }

  show('steps');
  var open = show('open-app');
  open.href = 'choseongbingo://join/' + code;
  // Nothing tells a page whether the app opened: if the page is still in front a moment later, say what to do
  var leftPage = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) leftPage = true;
  });
  open.addEventListener('click', function () {
    leftPage = false;
    window.setTimeout(function () {
      if (!leftPage) show('open-help');
    }, 2500);
  });
})();
