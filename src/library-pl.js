// 보관함: 재생목록 화면에서 바꾼 내용(곡 수, EDM 대표 썸네일)을 카드에 반영
(function () {
  function readState(page) {
    try { return JSON.parse(localStorage.getItem('pl-state:' + page) || 'null'); } catch (err) { return null; }
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // 순서: 가장 최근에 수정한 재생목록이 맨 앞(왼쪽 위). 수정한 적 없는 재생목록은 원래 순서대로 그 뒤에
  (function sortByRecentEdit() {
    var grid = document.querySelector('.pl-grid');
    if (!grid) return;
    var items = Array.prototype.slice.call(grid.children).map(function (li, index) {
      var link = li.querySelector('a.pl-link');
      var page = link ? (link.getAttribute('data-lib-key') || (link.getAttribute('href') || '').split('/').pop()) : '';
      var at = 0;
      try { at = Number(localStorage.getItem('pl-edited-at:' + page)) || 0; } catch (err) { at = 0; }
      return { li: li, at: at, index: index };
    });
    items.sort(function (a, b) {
      if (a.at !== b.at) return b.at - a.at; // 최근 수정이 앞
      return a.index - b.index;              // 같으면(수정 안 한 것끼리) 원래 순서
    });
    items.forEach(function (it) { grid.appendChild(it.li); });
  })();

  // 곡 수: 재생목록 화면에서 저장한 곡 목록이 있으면 그 개수로 표시
  Array.prototype.forEach.call(document.querySelectorAll('[data-lib-count]'), function (el) {
    var s = readState(el.getAttribute('data-lib-count'));
    if (s && Array.isArray(s.items)) el.textContent = s.items.length + '개';
  });

  // 대표 썸네일(EDM, jpop): 재생목록 화면에서 저장한 곡 목록을 따라 바뀜
  // 1곡 한 장 / 2~3곡 kpop 모양(2장) / 4곡 이상 pop song 모양(4장) / 곡을 모두 지우면 기본 썸네일
  // 재생목록 화면에서 한 번도 편집하지 않았으면(저장된 목록이 없으면) 원래 썸네일 그대로
  Array.prototype.forEach.call(document.querySelectorAll('[data-lib-collage]'), function (art) {
    var s = readState(art.getAttribute('data-lib-collage'));
    if (!s || !Array.isArray(s.items)) return;
    var ids = s.items.map(function (it) { return it.id; });
    var thumbs = window.PL_THUMBS_FOR ? window.PL_THUMBS_FOR(ids) : [];
    art.removeAttribute('style'); // 원래 이미지 잘라 쓰기 값 제거
    if (!thumbs.length) {
      art.classList.add('pl-art-empty');
      art.innerHTML = '<img src="assets/playlist-default.svg" alt="">';
      return;
    }
    art.classList.remove('pl-art-empty');
    if (thumbs.length === 1) {
      art.innerHTML = '<img class="pl-single" src="' + esc(thumbs[0]) + '" alt="">';
    } else {
      art.innerHTML = thumbs.map(function (t, i) {
        return '<span class="pl-tile pl-tile-img t' + (i + 1) + '"><img src="' + esc(t) + '" alt=""></span>';
      }).join('');
    }
  });
})();
