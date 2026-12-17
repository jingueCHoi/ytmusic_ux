// 곡 옆의 ⋮ 버튼을 누르면 아래에서 위로 올라오는 노래 메뉴(토스트 팝업)
// 왼쪽 위 제목·아티스트는 누른 곡의 제목·아티스트와 같음. 빈 곳을 누르면 다시 아래로 내려감 (0.3초)
(function () {
  var TRIGGERS = '.more, .ps-more, .pp-song-more, .r-more';
  var ADD_TRIGGER = '.r-add'; // 검색 결과의 재생목록에 추가 버튼: 메뉴 없이 바로 재생목록 선택 팝업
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
      '<button class="qa" type="button" data-save><span class="qa-btn"><img src="assets/playlist-add.svg" alt="" class="qa-icon sm"></span><span class="qa-label">재생목록에 저장</span></button>' +
      '<button class="qa" type="button"><span class="qa-btn"><img class="qa-share" src="assets/share-button.svg" alt=""></span><span class="qa-label">공유</span></button>' +
    '</div>' +
    '<ul class="menu">' +
      '<li><button class="mi" type="button"><span class="mi-icon"><img src="assets/radio.svg" alt=""></span><span class="mi-text">믹스 시작</span></button></li>' +
      '<li><button class="mi" type="button"><span class="mi-icon"><img src="assets/list-end.svg" alt=""></span><span class="mi-text">현재 재생목록에 추가</span></button></li>' +
      '<li><button class="mi" type="button" data-save><span class="mi-icon"><img src="assets/menu-bookmark.svg" alt=""></span><span class="mi-text">보관함에 저장</span></button></li>' +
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


  // ---------- 재생목록에 저장 ----------
  // 흐름: 노래 메뉴 → (재생목록에 저장 / 보관함에 저장) 메뉴가 내려감 → 0.3초 쉼 → 재생목록 선택 팝업이 올라옴
  //       → 재생목록 선택 → 팝업이 내려감 → 0.5초 쉼 → "OO에 저장되었습니다. 실행취소" 알림이 올라와 5초 뒤 내려감
  var SONGS = window.PL_SONGS || (window.PL_SONGS = []);
  var GAP_AFTER_MENU = 300;   // 메뉴가 내려간 뒤 쉬는 시간
  var GAP_AFTER_PICK = 500;   // 선택 팝업이 내려간 뒤 쉬는 시간
  var SLIDE = 300;            // 올라오고 내려가는 시간 (css transition과 같게)
  var TOAST_HOLD = 5000;      // 알림이 떠 있는 시간

  // 재생목록 정보. 순서는 "최근" 목록의 기본 순서. defaults는 재생목록 화면에 처음부터 들어 있는 곡 id
  var PLS = [
    { name: 'pop song', key: 'popsong-pli.html', defaults: ['englishman', 'thriller', 'beat-it', 'counting-stars', 'shape-of-you', 'animals'],
      art: [['assets/pop-art-sting.png', 329.37, 805.12, -164.96, -76.3], ['assets/pop-art-songs-a.png', 765.96, 1872.34, -35.11, -552.13],
            ['assets/pop-art-songs-a.png', 765.96, 1872.34, -35.11, -688.3], ['assets/pop-art-songs-b.png', 639.43, 1563.06, -28.42, -341.56]] },
    { name: 'classic', key: 'classic', defaults: ['__base'], fixed: true, art: [['assets/playlist-sheet.png', 231.76, 566.52, -121.24, -114.59]] },
    { name: 'jazz', key: 'jazz', defaults: ['__base'], fixed: true, art: [['assets/playlist-sheet.png', 231.76, 566.52, -10.52, -267.17]] },
    { name: 'jpop', key: 'jpop-pli.html', defaults: ['kirari'], art: [['assets/playlist-sheet.png', 231.76, 566.52, -121.24, -267.17]] },
    { name: 'kpop', key: 'kpop-pli.html', defaults: ['bad-ateez', 'englishman'], art: [['assets/playlist-sheet.png', 231.76, 566.52, -10.52, -114.59]] },
    { name: 'EDM', key: 'edm-pli.html', defaults: [], art: [] }
  ];
  var ALL_ORDER = ['classic', 'jazz', 'jpop', 'kpop', 'pop song', 'EDM']; // "모든 재생목록" 순서

  function lsGet(k) { try { return localStorage.getItem(k); } catch (err) { return null; } }
  function lsSet(k, v) { try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (err) { /* 저장 못 해도 동작 */ } }
  function readState(pl) {
    try { var st = JSON.parse(lsGet('pl-state:' + pl.key) || 'null'); return st && Array.isArray(st.items) ? st : null; } catch (err) { return null; }
  }
  function idsOf(pl) {
    var st = readState(pl);
    return st ? st.items.map(function (it) { return it.id; }) : pl.defaults.slice();
  }
  function editedAt(pl) { return Number(lsGet('pl-edited-at:' + pl.key)) || 0; }

  function tilesHtml(list) {
    return list.map(function (t, i) {
      return '<span class="pk-crop pk-t' + (i + 1) + (list.length === 1 ? ' pk-full' : '') + '" style="--w:' + t[1] + '%;--h:' + t[2] + '%;--l:' + t[3] + '%;--t:' + t[4] + '%"><img src="' + t[0] + '" alt=""></span>';
    }).join('');
  }
  function artHtml(pl) {
    var st = pl.fixed ? null : readState(pl);
    if (st) { // 재생목록 화면에서 한 번이라도 바뀐 재생목록: 대표 썸네일 규칙을 따름
      var thumbs = window.PL_THUMBS_FOR ? window.PL_THUMBS_FOR(st.items.map(function (it) { return it.id; })) : [];
      if (!thumbs.length) return '<span class="pk-art pk-empty"><img src="assets/playlist-default.svg" alt=""></span>';
      if (thumbs.length === 1) return '<span class="pk-art"><img class="pk-img" src="' + esc(thumbs[0]) + '" alt=""></span>';
      return '<span class="pk-art">' + thumbs.map(function (t, i) {
        return '<span class="pk-tile pk-t' + (i + 1) + '"><img class="pk-img" src="' + esc(t) + '" alt=""></span>';
      }).join('') + '</span>';
    }
    if (!pl.art.length) return '<span class="pk-art pk-empty"><img src="assets/playlist-default.svg" alt=""></span>';
    return '<span class="pk-art">' + (pl.art.length === 1 ? tilesHtml(pl.art) : tilesHtml(pl.art)) + '</span>';
  }

  var pick = document.createElement('div');
  pick.className = 'sheet pk-sheet';
  pick.setAttribute('role', 'dialog');
  pick.setAttribute('aria-modal', 'true');
  pick.setAttribute('aria-label', '재생목록에 노래 1곡 추가');
  document.body.appendChild(pick);

  var toast = document.createElement('div');
  toast.className = 'save-toast';
  toast.setAttribute('role', 'status');
  toast.innerHTML = '<p class="save-toast-text"></p><button class="save-toast-undo" type="button">실행취소</button>';
  // 알림은 하단 바 위쪽 영역 안에서만 보이게 가려 둔 틀에 넣음: 하단 바 뒤에서 올라오는 것처럼 보이면서 떠 있는 버튼보다 위에 놓임
  var toastClip = document.createElement('div');
  toastClip.className = 'save-toast-clip';
  toastClip.appendChild(toast);
  document.body.appendChild(toastClip);
  var toastText = toast.querySelector('.save-toast-text');

  function buildPick() {
    var recent = PLS.slice().sort(function (a, b) { return editedAt(b) - editedAt(a); }); // 같으면 원래 순서 유지(안정 정렬)
    var all = ALL_ORDER.map(function (n) { return PLS.filter(function (p) { return p.name === n; })[0]; });
    pick.innerHTML =
      '<span class="pk-handle"></span>' +
      '<h2 class="pk-title">재생목록에 노래 1곡 추가</h2>' +
      '<div class="pk-line"></div>' +
      '<p class="pk-label">최근</p>' +
      '<div class="pk-recent">' + recent.map(function (p) {
        return '<button class="pk-card" type="button" data-pk="' + esc(p.name) + '">' + artHtml(p) +
          '<span class="pk-card-name">' + esc(p.name) + '</span><span class="pk-card-sub">트랙 ' + idsOf(p).length + '개</span></button>';
      }).join('') + '</div>' +
      '<div class="pk-line pk-line2"></div>' +
      '<p class="pk-label pk-label2">모든 재생목록</p>' +
      '<div class="pk-all">' +
        '<button class="pk-item" type="button" data-pk-new><span class="pk-art pk-plus"><img src="assets/plus.svg" alt=""></span><span class="pk-item-text pk-new-text">새 재생목록</span></button>' +
        all.map(function (p) {
          return '<button class="pk-item" type="button" data-pk="' + esc(p.name) + '">' + artHtml(p) +
            '<span class="pk-item-text"><span class="pk-item-name">' + esc(p.name) + '</span><span class="pk-item-sub">트랙 ' + idsOf(p).length + '개</span></span></button>';
        }).join('') +
      '</div>';
    pick.scrollTop = 0;
  }

  // 누른 곡 정보: 제목, 아티스트, 길이, 썸네일(잘라 쓴 이미지는 그 부분만 떼어 저장)
  function thumbOf(row) {
    var img = null;
    var imgs = row.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var src = imgs[i].getAttribute('src') || '';
      if (/\.(png|jpe?g|webp)(\?|$)/i.test(src)) { img = imgs[i]; break; }
    }
    if (!img) return 'assets/playlist-default.svg';
    var box = img.parentNode;
    var st = box && box.getAttribute('style') || '';
    var m = st.match(/--w:\s*([\d.]+)%;\s*--h:\s*([\d.]+)%;\s*--l:\s*(-?[\d.]+)%;\s*--t:\s*(-?[\d.]+)%/);
    if (!m) return img.getAttribute('src');
    try { // 큰 이미지에서 이 곡 부분만 잘라 작은 이미지로 저장
      var w = +m[1], h = +m[2], l = +m[3], t = +m[4];
      var c = document.createElement('canvas');
      c.width = c.height = 112;
      c.getContext('2d').drawImage(img, (-l / w) * img.naturalWidth, (-t / h) * img.naturalHeight,
        (100 / w) * img.naturalWidth, (100 / h) * img.naturalHeight, 0, 0, 112, 112);
      return c.toDataURL('image/jpeg', 0.85);
    } catch (err) {
      return img.getAttribute('src');
    }
  }

  function songFromRow(row, title, artist) {
    var sub = row.querySelector(SUBS);
    var sec = Number(row.getAttribute('data-sec')) || 0;
    if (!sec && sub) {
      var tm = sub.textContent.match(/(\d+):(\d{2})/);
      if (tm) sec = Number(tm[1]) * 60 + Number(tm[2]);
    }
    var key = title.toLowerCase().replace(/\s+/g, ' ').trim();
    for (var i = 0; i < SONGS.length; i++) {
      if (SONGS[i].title.toLowerCase().replace(/\s+/g, ' ').trim() === key) return SONGS[i];
    }
    // 곡 목록에 없는 곡은 새로 만들어 브라우저에 저장 (재생목록 화면이 id로 다시 만들 수 있게)
    var song = { id: 'c-' + key.replace(/[^a-z0-9가-힣]+/g, '-').replace(/^-|-$/g, '') + '-' + artist.toLowerCase().replace(/[^a-z0-9가-힣]+/g, '').slice(0, 12),
      title: title, artist: artist || '알 수 없는 아티스트', sec: sec || 210, thumb: thumbOf(row), custom: true };
    SONGS.push(song);
    var saved = [];
    try { saved = JSON.parse(lsGet('pl-custom-songs') || '[]'); } catch (err) { saved = []; }
    saved.push(song);
    lsSet('pl-custom-songs', JSON.stringify(saved));
    return song;
  }

  // 재생목록 맨 아래에 곡을 넣음. 돌려주는 undo()를 부르면 넣기 전으로 되돌림
  function saveTo(pl, song) {
    var ext = window.PL_EXTERNAL;
    if (ext && ext.key === pl.key) { // 지금 열려 있는 재생목록 화면이면 화면에서 바로 추가·삭제
      var did = ext.add(song);
      return function () { if (did) ext.remove(song.id); };
    }
    var prev = { state: lsGet('pl-state:' + pl.key), last: lsGet('pl-last-edit:' + pl.key), at: lsGet('pl-edited-at:' + pl.key) };
    var st = readState(pl) || { items: pl.defaults.map(function (id) { return { id: id, added: false }; }), removed: [] };
    if (st.items.some(function (it) { return it.id === song.id; })) return function () {}; // 이미 있는 곡
    st.items.push({ id: song.id, added: true });
    lsSet('pl-state:' + pl.key, JSON.stringify(st));
    var now = String(Date.now());
    lsSet('pl-last-edit:' + pl.key, now);
    lsSet('pl-edited-at:' + pl.key, now);
    return function () {
      lsSet('pl-state:' + pl.key, prev.state);
      lsSet('pl-last-edit:' + pl.key, prev.last);
      lsSet('pl-edited-at:' + pl.key, prev.at);
    };
  }

  // ---------- 흐름 ----------
  var titleEl = sheet.querySelector('.sheet-title');
  var subEl = sheet.querySelector('.sheet-sub');
  var opener = null;
  var current = null;      // 지금 메뉴가 열려 있는 곡 정보
  var phase = 'idle';      // idle / menu / gap1 / pick / (그 뒤는 알림 단계라 idle과 같이 취급)
  var timers = [];
  var toastTimer = 0;
  var undoFn = null;
  var reopenPick = false;
  var toastHref = ''; // 알림을 누르면 이동할 재생목록 화면 (화면이 없는 재생목록은 빈 값)

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  // 누른 곡 줄에서 제목·아티스트를 읽음
  function readSong(trigger) {
    var row = trigger.closest('li');
    if (!row) return null;
    var t = row.querySelector(TITLES);
    var s = row.querySelector(SUBS);
    // 아티스트 카드 안의 곡은 부제목에 아티스트가 없어서 카드의 아티스트 이름을 씀
    var cardArtist = document.querySelector('.r-artist-name');
    var fallback = row.closest('.r-card') && cardArtist ? cardArtist.textContent : '';
    return { row: row, title: t ? t.textContent.trim() : '', artist: artistFrom(s ? s.textContent : '', fallback) };
  }

  function open(trigger) {
    var song = readSong(trigger);
    if (!song) return;
    titleEl.textContent = song.title;
    subEl.textContent = song.artist;
    current = song;
    sheet.scrollTop = 0;
    opener = trigger;
    clearTimers();
    phase = 'menu';
    dim.classList.add('is-open');
    sheet.classList.add('is-open');
    document.documentElement.classList.add('sheet-open');
  }

  // 재생목록 선택 팝업 올리기 (뒤 배경과 함께)
  function openPick() {
    buildPick();
    phase = 'pick';
    dim.classList.add('is-open');
    pick.classList.add('is-open');
    document.documentElement.classList.add('sheet-open');
  }

  // "+" 버튼: 노래 메뉴 없이 바로 재생목록 선택 팝업
  function openPickFrom(trigger) {
    var song = readSong(trigger);
    if (!song) return;
    current = song;
    opener = trigger;
    clearTimers();
    openPick();
  }

  // 아무것도 저장하지 않고 전부 내림
  function cancelAll() {
    if (phase === 'idle') return;
    clearTimers();
    phase = 'idle';
    dim.classList.remove('is-open');
    sheet.classList.remove('is-open');
    pick.classList.remove('is-open');
    document.documentElement.classList.remove('sheet-open');
    if (opener) { try { opener.focus({ preventScroll: true }); } catch (err) { /* 무시 */ } }
  }

  // 메뉴에서 "재생목록에 저장" / "보관함에 저장": 메뉴가 내려가고 0.3초 뒤 재생목록 선택 팝업이 올라옴
  function startSave() {
    phase = 'gap1';
    sheet.classList.remove('is-open');
    later(openPick, SLIDE + GAP_AFTER_MENU);
  }

  // 재생목록 선택: 팝업이 내려가고 0.5초 뒤 저장 알림이 올라옴
  function choose(name) {
    var pl = PLS.filter(function (p) { return p.name === name; })[0];
    if (!pl || !current) return;
    var song = songFromRow(current.row, current.title, current.artist);
    var undo = saveTo(pl, song);
    phase = 'idle';
    pick.classList.remove('is-open');
    dim.classList.remove('is-open');
    document.documentElement.classList.remove('sheet-open');
    later(function () { showToast({ text: pl.name + '에 저장되었습니다.', undo: undo, href: /\.html$/.test(pl.key) ? pl.key : '', reopenPick: true }); }, SLIDE + GAP_AFTER_PICK);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    toast.classList.remove('is-open');
  }

  // 알림: 올라온 뒤 5초 유지하다가 내려감
  // opts: text(문구), undo(실행취소 때 할 일), href(알림을 누르면 갈 곳), reopenPick(실행취소 뒤 재생목록 선택 팝업을 다시 올릴지)
  function showToast(opts) {
    clearTimeout(toastTimer);
    toastText.textContent = opts.text;
    undoFn = opts.undo;
    reopenPick = !!opts.reopenPick;
    toastHref = opts.href || '';
    toast.style.cursor = toastHref ? 'pointer' : '';
    toast.classList.add('is-open');
    toastTimer = setTimeout(hideToast, SLIDE + TOAST_HOLD);
  }

  // 다른 화면 스크립트(재생목록 곡 삭제 등)에서도 같은 알림을 쓰도록 열어 둠
  window.PL_TOAST = { show: function (opts) { showToast(opts); }, hide: hideToast };

  document.addEventListener('click', function (e) {
    if (phase !== 'idle') {
      var inSheet = e.target.closest('.sheet');
      if (e.target.closest('.sheet-close') || !inSheet) {
        e.preventDefault();
        e.stopPropagation();
        cancelAll();
        return;
      }
      var card = e.target.closest('[data-pk]');
      if (phase === 'pick' && card) { e.preventDefault(); choose(card.getAttribute('data-pk')); return; }
      if (phase === 'menu' && e.target.closest('[data-save]')) { e.preventDefault(); startSave(); }
      return;
    }
    if (e.target.closest('.save-toast-undo')) {
      // 방금 저장한 곡을 그 재생목록에서 지우고, 기다리지 않고 바로 재생목록 선택 팝업을 올림
      // (저장 알림은 z-index가 더 낮아 선택 팝업 뒤에서 내려감)
      if (undoFn) undoFn();
      undoFn = null;
      if (reopenPick) { clearTimers(); openPick(); }
      hideToast();
      return;
    }
    if (e.target.closest('.save-toast') && toast.classList.contains('is-open')) {
      if (toastHref) { e.preventDefault(); location.href = toastHref; } // 알림을 누르면 그 재생목록으로 이동
      return;
    }
    var add = e.target.closest(ADD_TRIGGER);
    if (add) { e.preventDefault(); openPickFrom(add); return; }
    var trigger = e.target.closest(TRIGGERS);
    if (!trigger || trigger.hasAttribute('data-pl-add') || trigger.closest('.s-artist')) return;
    e.preventDefault();
    open(trigger);
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') cancelAll();
  });
})();
