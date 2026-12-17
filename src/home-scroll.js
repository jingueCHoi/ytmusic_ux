// 홈 스크롤 동작
// - 아래로 스크롤: 상단(로고 줄 + 칩)이 위로 올라가 사라짐 / 위로 스크롤: 다시 내려옴
// - 맨 위가 아니면: 맨 위에 1px 선(#333)이 생기고, 그라데이션 배경은 0.3초 동안 사라짐 / 맨 위로 돌아오면 반대로
(function () {
  var top = document.querySelector('.home-top');
  var bg = document.querySelector('.app-bg');
  var line = document.querySelector('.home-line');
  if (!top) return;

  // 상단은 fixed라 자리를 차지하지 않으므로, 같은 높이의 빈 칸으로 아래 내용을 밀어 둠
  var space = document.querySelector('.home-top-space');
  function fit() { if (space) space.style.height = top.offsetHeight + 'px'; }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);

  var lastY = window.pageYOffset || 0;
  var STEP = 1; // 방향이 바뀌면 바로 반응 (위로 조금만 올려도 상단이 나타남)

  function update() {
    var y = Math.max(0, window.pageYOffset || document.documentElement.scrollTop || 0);
    var away = y > 0;
    top.classList.toggle('is-scrolled', away);
    if (bg) bg.classList.toggle('is-off', away);
    if (line) line.classList.toggle('is-on', away);
    document.documentElement.classList.toggle('home-away', away);

    if (!away) {
      top.classList.remove('is-hidden');
    } else if (y > lastY + STEP) {
      top.classList.add('is-hidden');      // 아래로
    } else if (y < lastY - STEP) {
      top.classList.remove('is-hidden');   // 위로
    } else {
      return; // 방향을 바꿀 만큼 움직이지 않았으면 기준 위치를 갱신하지 않음
    }
    lastY = y;
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
})();
