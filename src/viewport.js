// 앱으로 설치해서 열었을 때만 화면 끝까지(노치·홈 바 영역 포함) 쓰도록 viewport-fit=cover를 켬
// 브라우저(Safari, Chrome)로 열었을 때는 켜지 않아서 아래쪽 탭 바가 브라우저 하단 UI 뒤로 가려지지 않음
(function () {
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (!standalone) return;
  var meta = document.querySelector('meta[name="viewport"]');
  if (meta) meta.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
})();

// 확대·축소 막기: 메타 설정을 무시하는 iOS에서도 두 손가락 확대와 두 번 탭 확대를 막음
(function () {
  function stop(e) { e.preventDefault(); }
  document.addEventListener('gesturestart', stop);
  document.addEventListener('gesturechange', stop);
  document.addEventListener('gestureend', stop);
  document.addEventListener('touchmove', function (e) {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  var lastTouchEnd = 0;
  document.addEventListener('touchend', function (e) {
    var now = Date.now();
    if (now - lastTouchEnd <= 300) e.preventDefault(); // 두 번 탭 확대 방지
    lastTouchEnd = now;
  }, { passive: false });
})();
