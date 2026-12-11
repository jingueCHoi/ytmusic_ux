// 앱처럼 설치해서 쓸 수 있게 서비스 워커를 등록 (https 또는 localhost에서만 동작)
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () { /* 등록 실패해도 화면은 그대로 동작 */ });
  });
}
