// 앱으로 설치해서 열었을 때만 화면 끝까지(노치·홈 바 영역 포함) 쓰도록 viewport-fit=cover를 켬
// 브라우저(Safari, Chrome)로 열었을 때는 켜지 않아서 아래쪽 탭 바가 브라우저 하단 UI 뒤로 가려지지 않음
(function () {
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (!standalone) return;
  var meta = document.querySelector('meta[name="viewport"]');
  if (meta) meta.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
})();
