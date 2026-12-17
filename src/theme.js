// 상태바 색 (홈은 스크롤 시작과 함께 0.3초 만에 검정으로): 페이지 맨 위 배경색에서 시작해, 스크롤로 상단 배경(그라데이션)이 올라가 사라지는 만큼 검정으로 바뀜
// (유튜브 뮤직처럼 상태바가 지금 화면 맨 위의 배경색과 같게 보임). 상단 배경이 없는 페이지(보관함·검색)는 그대로 검정
(function () {
  var meta = document.querySelector('meta[name="theme-color"]');
  var bg = document.querySelector('.app-bg, .pd-bg, .pp-top-bg');
  if (!meta || !bg) return;

  var START = meta.getAttribute('content') || '#000000';
  function parse(hex) {
    var h = hex.replace('#', '');
    return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) || 0; });
  }
  var from = parse(START);

  // 홈: 스크롤이 시작되면 그라데이션 배경이 0.3초 동안 사라지므로 상태바 색도 같은 0.3초 동안 검정으로(맨 위로 오면 반대로)
  var isHome = !!document.querySelector('.home-top');
  var shown = from.slice();
  var tween = 0;
  function tweenTo(target) {
    clearInterval(tween);
    var begin = shown.slice();
    var t0 = Date.now();
    tween = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / 300);
      shown = begin.map(function (v, i) { return Math.round(v + (target[i] - v) * k); });
      meta.setAttribute('content', 'rgb(' + shown.join(',') + ')');
      if (k >= 1) clearInterval(tween);
    }, 16);
  }
  var wasAway = null;

  function update() {
    if (isHome) {
      var away = (window.pageYOffset || document.documentElement.scrollTop || 0) > 0;
      if (away !== wasAway) { wasAway = away; tweenTo(away ? [0, 0, 0] : from); }
      return;
    }
    var fade = (bg.offsetHeight || 300) * 0.9; // 그라데이션이 검정이 되는 지점
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var t = Math.min(1, Math.max(0, y / fade));
    var c = from.map(function (v) { return Math.round(v * (1 - t)); });
    meta.setAttribute('content', 'rgb(' + c.join(',') + ')');
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
