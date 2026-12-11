// 곡 옆의 ⋮ 버튼을 누르면 아래에서 위로 올라오는 노래 메뉴(토스트 팝업)
// 왼쪽 위 제목·아티스트는 누른 곡의 제목·아티스트와 같음. 빈 곳을 누르면 다시 아래로 내려감 (0.3초)
(function () {
  var TRIGGERS = '.more, .ps-more, .pp-song-more, .r-more';
  var TITLES = '.song-title, .ps-title, .pp-song-title, .r-title, .r-item-title';
  var SUBS = '.song-sub, .ps-sub, .pp-song-sub, .r-sub, .r-item-sub';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // 부제목("OneRepublic · 57억회 재생", "노래 · Fujii Kaze · 275만회 재생" 등)에서 아티스트만 뽑음
  function artistFrom(sub, fallback) {
    var parts = String(sub || '').split(/\s*[·•]\s*/).filter(Boolean);
    var KIND = /^(노래|앨범|싱글|EP|재생목록|동영상|에피소드|아티스트)$/;
    var STAT = /(회 재생|조회수|^\d+:\d+$|^\d+분|^\d{4}년$)/;
    for (var i = 0; i < parts.length; i++) {
      if (KIND.test(parts[i]) || STAT.test(parts[i])) continue;
      return parts[i];
    }
    return fallback || '';
  }

  var dim = document.createElement('div');
  dim.className = 'modal-dim';
  dim.setAttribute('aria-hidden', 'true');

  var sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'sheet-title');
  sheet.innerHTML =
    '<div class="sheet-head">' +
      '<div class="sheet-info"><h2 class="sheet-title" id="sheet-title"></h2><p class="sheet-sub"></p></div>' +
      '<button class="icon-btn sheet-like" type="button" aria-label="좋아요"><img src="assets/thumbs-up.svg" alt=""></button>' +
      '<button class="icon-btn sheet-close" type="button" aria-label="닫기"><img src="assets/close.svg" alt=""></button>' +
    '</div>' +
    '<div class="quick-actions">' +
      '<button class="qa" type="button"><span class="qa-btn"><img src="assets/list-end.svg" alt="" class="qa-icon"></span><span class="qa-label">다음에 재생</span></button>' +
      '<button class="qa" type="button"><span class="qa-btn"><img src="assets/playlist-add.svg" alt="" class="qa-icon sm"></span><span class="qa-label">재생목록에 저장</span></button>' +
      '<button class="qa" type="button"><span class="qa-btn"><img class="qa-share" src="assets/share-button.svg" alt=""></span><span class="qa-label">공유</span></button>' +
    '</div>' +
    '<ul class="menu">' +
      '<li><button class="mi" type="button"><span class="mi-icon"><img src="assets/radio.svg" alt=""></span><span class="mi-text">믹스 시작</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon"><img src="assets/list-end.svg" alt=""></span><span class="mi-text">현재 재생목록에 추가</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon"><img src="assets/menu-bookmark.svg" alt=""></span><span class="mi-text">보관함에 저장</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon sm"><img src="assets/download.svg" alt="" style="width:23px;height:23.4px;margin-top:-0.4px"></span><span class="mi-text">오프라인 저장</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon"><img src="assets/disc.svg" alt=""></span><span class="mi-text">앨범으로 이동</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon sm artist"><img src="assets/user-round.svg" alt="" style="width:19.55px;height:22.08px"><span class="note">♪</span></span><span class="mi-text">아티스트 페이지로 이동</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon"><img src="assets/users-round.svg" alt=""></span><span class="mi-text">노래 크레딧 보기</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon sm"><img src="assets/pin.svg" alt="" style="width:17.89px;height:21.9px;margin-top:1.1px"></span><span class="mi-text">빠른 선곡에 고정</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon"><img src="assets/ban.svg" alt=""></span><span class="mi-text">관심 없음</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon sm artist"><img src="assets/user-round.svg" alt="" style="width:19.55px;height:22.08px"><span class="note">♪</span></span><span class="mi-text">아티스트 추천 안 함</span></button></li>' +
    '</ul>';

  document.body.appendChild(dim);
  document.body.appendChild(sheet);

  var titleEl = sheet.querySelector('.sheet-title');
  var subEl = sheet.querySelector('.sheet-sub');
  var opener = null;

  function open(trigger) {
    var row = trigger.closest('li');
    if (!row) return;
    var t = row.querySelector(TITLES);
    var s = row.querySelector(SUBS);
    // 아티스트 카드 안의 곡은 부제목에 아티스트가 없어서 카드의 아티스트 이름을 씀
    var cardArtist = document.querySelector('.r-artist-name');
    var fallback = row.closest('.r-card') && cardArtist ? cardArtist.textContent : '';
    titleEl.textContent = t ? t.textContent.trim() : '';
    subEl.textContent = artistFrom(s ? s.textContent : '', fallback);
    sheet.scrollTop = 0;
    opener = trigger;
    dim.classList.add('is-open');
    sheet.classList.add('is-open');
    document.documentElement.classList.add('sheet-open');
  }

  function close() {
    if (!sheet.classList.contains('is-open')) return;
    dim.classList.remove('is-open');
    sheet.classList.remove('is-open');
    document.documentElement.classList.remove('sheet-open');
    if (opener) { try { opener.focus({ preventScroll: true }); } catch (err) { /* 무시 */ } }
  }

  document.addEventListener('click', function (e) {
    if (sheet.classList.contains('is-open')) {
      // 열려 있을 때: 시트 밖(빈 공간)이나 닫기 버튼을 누르면 내려감
      if (e.target.closest('.sheet-close') || !e.target.closest('.sheet')) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
      return;
    }
    var trigger = e.target.closest(TRIGGERS);
    if (!trigger || trigger.hasAttribute('data-pl-add') || trigger.closest('.s-artist')) return;
    e.preventDefault();
    open(trigger);
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
})();
