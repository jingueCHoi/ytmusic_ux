// 재생목록 상세 화면 동작 (kpop-pli.html, popsong-pli.html 공용)
// - 편집: 곡마다 체크박스·오른쪽 순서 핸들이 나타나고, 선택 곡 삭제로 곡을 지움
// - 순서 바꾸기: = 핸들을 끌어서 순서 변경
// - 추천: 무작위 7곡을 보여 주고 + 버튼으로 재생목록에 추가
// - 관련 재생목록: 열 때마다 무작위 3개
// 곡 추가·삭제·순서는 브라우저에 저장되어 새로고침해도 유지됨
(function () {
  var root = document.querySelector('[data-pl-root]');
  if (!root) return;

  var STYLE = root.getAttribute('data-pl-style') || 'pp'; // 곡 줄 모양: pp(pop song) / ps(kpop)
  var PAGE = location.pathname.split('/').pop() || 'index';
  var REC_COUNT = 7;
  var REL_COUNT = 3;

  var btn = root.querySelector('[data-pl-edit]');
  var countEl = root.querySelector('[data-pl-count]');
  var durEl = root.querySelector('[data-pl-dur]');
  var agoEl = root.querySelector('[data-pl-ago]');
  var recList = root.querySelector('[data-pl-rec-list]');
  var relList = root.querySelector('[data-pl-rel-list]');
  var refreshBtn = root.querySelector('[data-pl-refresh]');
  var collageArt = root.querySelector('[data-pl-collage-art]');
  var list = root.querySelector('[data-pl-row]') ? root.querySelector('[data-pl-row]').parentNode : root.querySelector('[data-pl-list]');
  var editing = false;

  var SONGS = window.PL_SONGS || [];
  var RELATED = window.PL_RELATED || [];

  // ---------- 공통 도구 ----------
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function clock(sec) {
    var s = sec % 60;
    return Math.floor(sec / 60) + ':' + (s < 10 ? '0' : '') + s;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function songById(id) {
    for (var i = 0; i < SONGS.length; i++) if (SONGS[i].id === id) return SONGS[i];
    return null;
  }

  function rows() {
    return Array.prototype.slice.call(root.querySelectorAll('[data-pl-row]:not(.pl-removing)'));
  }
  function checked() {
    return rows().filter(function (r) {
      return r.querySelector('.pl-check').getAttribute('aria-checked') === 'true';
    });
  }
  function rowId(r) {
    return r.getAttribute('data-id') || '';
  }
  function playlistRows() {
    return list ? Array.prototype.slice.call(list.children).filter(function (r) {
      return r.hasAttribute('data-pl-row') && !r.classList.contains('pl-removing');
    }) : [];
  }

  // ---------- 재생목록 전체 시간·트랙 수 ----------
  // 전체 시간 표기: 10분 미만은 "7분 5초", 10분 이상은 초를 생략해 "26분"
  function duration(total) {
    if (total === 0) return '0분 0초';
    var m = Math.floor(total / 60);
    var s = total % 60;
    if (m >= 10) return m + '분';
    if (m > 0 && s > 0) return m + '분 ' + s + '초';
    if (m > 0) return m + '분';
    return s + '초';
  }

  function refreshSummary() {
    var current = rows();
    var total = current.reduce(function (sum, r) { return sum + Number(r.getAttribute('data-sec')); }, 0);
    var d = duration(total);
    if (countEl) {
      countEl.textContent = countEl.textContent.replace(/트랙 \d+개(\s*[•·]\s*).*/, function (all, sep) {
        return '트랙 ' + current.length + '개' + sep + d;
      });
    }
    if (durEl) durEl.textContent = d;
  }

  // ---------- 마지막 편집 시각 표시 ----------
  // 곡을 추가·삭제하거나 순서를 바꾼 시각을 저장해 두고, 페이지를 열거나 새로고침할 때(와 편집을 마친 때)만 "N분 전"을 다시 계산
  var storeKey = 'pl-last-edit:' + PAGE;
  var lastEdit = 0;
  try { lastEdit = Number(localStorage.getItem(storeKey)) || 0; } catch (err) { lastEdit = 0; }
  if (!lastEdit) {
    lastEdit = Date.now() - Number(agoEl ? agoEl.getAttribute('data-pl-ago-seed') : 0) * 1000;
    saveLastEdit();
  }

  function saveLastEdit() {
    try { localStorage.setItem(storeKey, String(lastEdit)); } catch (err) { /* 저장 못 해도 화면은 동작 */ }
  }

  // 5분 미만 "방금 전" / 5~59분 "N분 전" / 1~23시간 "N시간 전" / 1~29일 "N일 전" / 30일~11개월 "N개월 전" / 1년 이상 "N년 전"
  function agoText(ms) {
    var minutes = Math.max(0, Math.floor(ms / 60000));
    if (minutes < 5) return '방금 전';
    if (minutes < 60) return minutes + '분 전';
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + '시간 전';
    var days = Math.floor(hours / 24);
    if (days < 30) return days + '일 전';
    if (days < 365) return Math.floor(days / 30) + '개월 전';
    return Math.floor(days / 365) + '년 전';
  }

  function renderAgo() {
    if (agoEl) agoEl.textContent = agoText(Date.now() - lastEdit);
  }

  function touchEdited() {
    lastEdit = Date.now();
    saveLastEdit();
    // 보관함에서 "가장 최근에 수정한 재생목록"을 맨 앞에 두기 위한 기록 (처음 열 때 넣는 시안 값과는 따로 저장)
    try { localStorage.setItem('pl-edited-at:' + PAGE, String(lastEdit)); } catch (err) { /* 저장 못 해도 동작 */ }
    renderAgo();
  }

  // ---------- 재생목록 곡 줄 만들기 / 저장 ----------
  var CHECK = '<button class="pl-check" type="button" role="checkbox" aria-checked="false" aria-label="곡 선택" tabindex="-1"><img class="pl-check-off" src="assets/check-box-off.svg" alt=""><img class="pl-check-on" src="assets/check-box-on.svg" alt=""></button>';
  var DRAGR = '<span class="pl-drag-r" aria-hidden="true"><i></i><i></i></span>';

  function buildRow(song) {
    var li = document.createElement('li');
    li.setAttribute('data-pl-row', '');
    li.setAttribute('data-added', 'true');
    li.setAttribute('data-id', song.id);
    li.setAttribute('data-sec', String(song.sec));
    if (STYLE === 'ps') {
      li.className = 'ps pl-row';
      li.innerHTML = CHECK +
        '<span class="ps-handle" aria-hidden="true"><i></i><i></i></span>' +
        '<span class="ps-thumb pl-img"><img src="' + esc(song.thumb) + '" alt=""></span>' +
        '<div class="ps-text"><p class="ps-title">' + esc(song.title) + '</p>' +
        '<p class="ps-sub">' + esc(song.artist) + ' • ' + clock(song.sec) + '</p></div>' +
        '<button class="icon-btn ps-more" type="button" aria-label="더보기"><img src="assets/song-options.svg" alt=""></button>' +
        DRAGR;
    } else {
      li.className = 'pp-song pl-row';
      li.innerHTML = CHECK +
        '<span class="pp-drag" aria-hidden="true"><i></i><i></i></span>' +
        '<span class="pp-thumb pl-img"><img src="' + esc(song.thumb) + '" alt=""></span>' +
        '<div class="pp-song-text"><p class="pp-song-title">' + esc(song.title) + '</p>' +
        '<p class="pp-song-sub">' + esc(song.artist) + ' · ' + clock(song.sec) + '</p></div>' +
        '<button class="icon-btn pp-song-more" type="button" aria-label="더보기"><img src="assets/popsong-pli/song-more.svg" alt=""></button>' +
        DRAGR;
    }
    li.querySelector('.pl-check').tabIndex = editing ? 0 : -1;
    return li;
  }

  // 저장 내용: 현재 곡 순서(items), 지운 원래 곡(removed). 추가한 곡은 id로 곡 목록에서 다시 만듦
  var stateKey = 'pl-state:' + PAGE;
  var removedOriginals = [];

  // 상단 대표 썸네일(곡 순서대로 1장 / 2~3곡은 바둑판 2장 / 4곡 이상은 4장). 곡이 없으면 기본 썸네일
  function renderCollage() {
    if (!collageArt) return;
    var thumbs = window.PL_THUMBS_FOR ? window.PL_THUMBS_FOR(playlistRows().map(rowId)) : [];
    collageArt.classList.toggle('is-empty', thumbs.length === 0);
    if (thumbs.length === 0) {
      collageArt.innerHTML = '<img class="pd-collage-icon" src="assets/playlist-default.svg" alt="">';
    } else if (thumbs.length === 1) {
      collageArt.innerHTML = '<span class="pd-tile-full"><img src="' + esc(thumbs[0]) + '" alt=""></span>';
    } else {
      collageArt.innerHTML = thumbs.map(function (t, i) {
        return '<span class="pd-tile pd-t' + (i + 1) + '"><img src="' + esc(t) + '" alt=""></span>';
      }).join('');
    }
  }

  function saveState() {
    renderCollage();
    var state = {
      items: playlistRows().map(function (r) { return { id: rowId(r), added: r.hasAttribute('data-added') }; }),
      removed: removedOriginals
    };
    try { localStorage.setItem(stateKey, JSON.stringify(state)); } catch (err) { /* 저장 못 해도 동작 */ }
  }

  function restoreState() {
    var state = null;
    try { state = JSON.parse(localStorage.getItem(stateKey) || 'null'); } catch (err) { state = null; }
    if (!state || !list) return;

    removedOriginals = Array.isArray(state.removed) ? state.removed : [];
    var byId = {};
    playlistRows().forEach(function (r) {
      if (removedOriginals.indexOf(rowId(r)) !== -1) { r.parentNode.removeChild(r); return; }
      byId[rowId(r)] = r;
    });

    var ordered = [];
    (state.items || []).forEach(function (it) {
      if (byId[it.id]) { ordered.push(byId[it.id]); delete byId[it.id]; return; }
      if (it.added) {
        var song = songById(it.id);
        if (song) ordered.push(buildRow(song));
      }
    });
    Object.keys(byId).forEach(function (id) { ordered.push(byId[id]); }); // 저장에 없던 곡은 뒤에
    ordered.forEach(function (r) { list.appendChild(r); });
  }

  // ---------- 추천 곡 ----------
  function recRowHtml(song) {
    return '<li class="pp-song pp-rec" data-pl-rec data-id="' + esc(song.id) + '" data-sec="' + song.sec + '">' +
      '<span class="pp-thumb pl-img"><img src="' + esc(song.thumb) + '" alt=""></span>' +
      '<div class="pp-song-text"><p class="pp-song-title">' + esc(song.title) + '</p>' +
      '<p class="pp-song-sub">' + esc(song.artist) + '</p></div>' +
      '<button class="icon-btn pp-song-more" type="button" aria-label="재생목록에 추가" data-pl-add><img src="assets/popsong-pli/playlist-add.svg" alt=""></button>' +
      '</li>';
  }

  // 재생목록에 이미 있는 곡과 지금 보이는 추천 곡을 뺀 나머지에서 무작위로 고름
  function pickSongs(n, avoidShown) {
    var inList = playlistRows().map(rowId);
    var shown = avoidShown && recList ? Array.prototype.slice.call(recList.children).map(rowId) : [];
    var fresh = SONGS.filter(function (s) { return inList.indexOf(s.id) === -1 && shown.indexOf(s.id) === -1; });
    var pool = shuffle(fresh);
    if (pool.length < n) { // 후보가 모자라면 보이던 곡도 다시 섞어서 채움
      var rest = shuffle(SONGS.filter(function (s) { return inList.indexOf(s.id) === -1 && fresh.indexOf(s) === -1; }));
      pool = pool.concat(rest);
    }
    return pool.slice(0, n);
  }

  function renderRecs() {
    if (!recList) return;
    recList.innerHTML = pickSongs(REC_COUNT, true).map(recRowHtml).join('');
  }

  // ---------- 관련 재생목록 ----------
  function renderRelated() {
    if (!relList) return;
    relList.innerHTML = shuffle(RELATED).slice(0, REL_COUNT).map(function (p) {
      return '<li class="pp-rel-card"><a href="#rel">' +
        '<span class="pp-rel-art pp-rel-img"><img src="' + esc(p.thumb) + '" alt=""></span>' +
        '<span class="pp-rel-title">' + esc(p.title) + '</span>' +
        '<span class="pp-rel-sub">재생목록 · YouTube Music</span></a></li>';
    }).join('');
  }

  // 새로고침 버튼: 추천 7곡을 새로 뽑음 (잠깐 흐려졌다가 나타남)
  var pendingRefresh = false; // 곡 추가 애니메이션 중에 눌렀다면 끝난 뒤에 실행

  function refreshRecs() {
    if (!recList) return;
    if (recBusy) { pendingRefresh = true; return; }
    recList.classList.add('pl-rec-fading');
    setTimeout(function () {
      renderRecs();
      void recList.offsetHeight;
      recList.classList.remove('pl-rec-fading');
    }, 300);
  }

  // + 버튼: 재생목록 맨 아래에 곡을 추가
  function addSong(recRow) {
    if (!list || recBusy || recRow.getAttribute('data-added')) return;
    var song = songById(rowIdOf(recRow));
    if (!song) return;

    var li = buildRow(song);
    li.classList.add('pl-entering');
    list.appendChild(li);
    // 새 줄이 0.5초 동안 서서히 나타나며 높이가 늘어남 (아래 영역이 갑자기 밀리지 않게)
    void li.offsetHeight; // 시작 상태(높이 0)를 먼저 반영한 뒤 풀어야 transition이 동작함
    li.classList.add('pl-growing');
    li.classList.remove('pl-entering');
    setTimeout(function () { li.classList.remove('pl-growing'); }, 500);

    recRow.setAttribute('data-added', 'true');
    refreshSummary();
    saveState();
    touchEdited();
    slideOutRec(recRow);
  }

  function rowIdOf(el) {
    return el.getAttribute('data-id');
  }

  // 추가된 추천 곡은 먼저 왼쪽으로 밀려 나가며 사라지고(0.5초), 그다음에 그 아래 곡들(과 새로고침 버튼, 관련 재생목록)이 위로 올라옴(0.5초)
  // 올라온 뒤에는 새 추천 곡이 맨 아래에 나타나 항상 7곡을 유지
  var recBusy = false;

  function slideOutRec(recRow) {
    var rl = recRow.parentNode;
    var next = recRow.nextElementSibling;
    var rowRect = recRow.getBoundingClientRect();
    var pitch = next ? next.getBoundingClientRect().top - rowRect.top : rowRect.height;

    // 올라와야 하는 요소: 아래 곡들, 목록 뒤의 버튼, 추천 영역 뒤의 영역들
    var shifters = [];
    var el;
    for (el = recRow.nextElementSibling; el; el = el.nextElementSibling) shifters.push(el);
    for (el = rl.nextElementSibling; el; el = el.nextElementSibling) shifters.push(el);
    var section = rl.parentNode;
    for (el = section.nextElementSibling; el; el = el.nextElementSibling) shifters.push(el);

    recBusy = true;
    root.classList.add('pl-rec-busy');

    // 1단계: 왼쪽으로 슬라이드
    recRow.classList.add('pl-rec-out');

    // 2단계: 슬라이드가 끝나면 아래 요소들이 위로 올라옴
    setTimeout(function () {
      shifters.forEach(function (s) {
        s.classList.add('pl-rec-shift');
        s.style.transform = 'translateY(' + (-pitch) + 'px)';
      });

      // 3단계: 올라오기가 끝나면 애니메이션 없이 실제로 지우고 transform 정리 (이미 올라가 있어서 화면이 튀지 않음)
      setTimeout(function () {
        root.classList.add('pl-no-anim');
        recRow.parentNode.removeChild(recRow);
        shifters.forEach(function (s) {
          s.style.transform = '';
          s.classList.remove('pl-rec-shift');
        });
        void root.offsetHeight;
        root.classList.remove('pl-no-anim');

        // 4단계: 7곡을 유지하도록 새 추천 곡이 맨 아래에 나타남
        var more = pickSongs(REC_COUNT - rl.children.length, true);
        more.forEach(function (song) {
          rl.insertAdjacentHTML('beforeend', recRowHtml(song));
          var added = rl.lastElementChild;
          added.classList.add('pl-entering');
          void added.offsetHeight;
          added.classList.add('pl-growing');
          added.classList.remove('pl-entering');
          setTimeout(function () { added.classList.remove('pl-growing'); }, 500);
        });
        setTimeout(function () {
          root.classList.remove('pl-rec-busy');
          recBusy = false;
          if (pendingRefresh) { pendingRefresh = false; refreshRecs(); }
        }, more.length ? 500 : 0);
      }, 500);
    }, 500);
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pl-add]');
    if (!b) return;
    addSong(b.closest('[data-pl-rec]'));
  });

  if (refreshBtn) refreshBtn.addEventListener('click', refreshRecs);

  // ---------- 편집 모드 ----------
  function setEditing(on) {
    editing = on;
    root.classList.toggle('is-editing', on);
    btn.textContent = on ? '선택 곡 삭제' : '편집';
    rows().forEach(function (r) {
      var c = r.querySelector('.pl-check');
      c.tabIndex = on ? 0 : -1;
      if (!on) c.setAttribute('aria-checked', 'false');
    });
  }

  function deleteChecked() {
    var targets = checked();
    if (!targets.length) { setEditing(false); return; } // 선택한 곡이 없으면 편집 종료
    // 실행취소를 위해 원래 자리(순서)와 이전 편집 시각을 기억
    var all = playlistRows();
    var slots = targets.map(function (r) { return { row: r, index: all.indexOf(r) }; })
      .sort(function (a, b) { return a.index - b.index; });
    var prevAt = null, prevLast = null;
    try { prevAt = localStorage.getItem('pl-edited-at:' + PAGE); prevLast = localStorage.getItem(storeKey); } catch (err) { /* 무시 */ }
    var prevLastEdit = lastEdit;
    var prevRemoved = removedOriginals.slice();
    targets.forEach(function (r) { r.classList.add('pl-removing'); });
    // 위의 곡부터 0.1초 간격으로 왼쪽으로 밀려 나감(각 0.5초) → 마지막 곡이 다 나간 뒤 실제로 지움
    var order = slots.map(function (s) { return s.row; });
    order.forEach(function (r, i) {
      setTimeout(function () { r.classList.add('pl-slide-out'); }, i * 100);
    });
    setTimeout(function () {
      targets.forEach(function (r) {
        // 원래 있던 곡을 지우면 기록해 두어 새로고침해도 다시 나타나지 않게 함
        if (!r.hasAttribute('data-added') && removedOriginals.indexOf(rowId(r)) === -1) removedOriginals.push(rowId(r));
        r.parentNode.removeChild(r);
      });
      refreshSummary();
      saveState();
      touchEdited();
      setEditing(false);
      showDeleteToast();
    }, (order.length - 1) * 100 + 500);

    // "OO에서 삭제되었습니다. 실행취소": 실행취소하면 지운 곡이 원래 자리로 돌아옴
    function showDeleteToast() {
      if (!window.PL_TOAST) return;
      var titleEl = root.querySelector('.pd-title, .pp-pl-title');
      var name = titleEl ? titleEl.textContent.trim() : '재생목록';
      window.PL_TOAST.show({
        text: name + '에서 삭제되었습니다.',
        undo: function () {
          slots.forEach(function (s) { // 앞 순서부터 넣으면 원래 번호가 그대로 맞음
            var r = s.row;
            r.classList.remove('pl-removing', 'pl-slide-out');
            var c = r.querySelector('.pl-check');
            if (c) c.setAttribute('aria-checked', 'false');
            var ref = list.children[s.index] || null;
            r.classList.add('pl-entering');
            list.insertBefore(r, ref);
            void r.offsetHeight;
            r.classList.add('pl-growing');
            r.classList.remove('pl-entering');
            setTimeout(function () { r.classList.remove('pl-growing'); }, 500);
          });
          removedOriginals = prevRemoved;
          refreshSummary();
          saveState();
          // 되돌렸으니 편집 시각도 삭제 전으로
          lastEdit = prevLastEdit;
          try {
            if (prevAt === null) localStorage.removeItem('pl-edited-at:' + PAGE); else localStorage.setItem('pl-edited-at:' + PAGE, prevAt);
            if (prevLast === null) localStorage.removeItem(storeKey); else localStorage.setItem(storeKey, prevLast);
          } catch (err) { /* 무시 */ }
          renderAgo();
        }
      });
    }
  }

  btn.addEventListener('click', function () {
    if (editing) deleteChecked(); else setEditing(true);
  });

  // 편집 중에는 곡 줄 어디를 눌러도 체크가 켜지고 꺼짐 (체크박스를 눌러도 같은 동작, 한 번만 바뀜)
  root.addEventListener('click', function (e) {
    if (e.target.closest('.ps-handle, .pp-drag, .pl-drag-r')) return; // 순서 변경 핸들은 체크와 무관
    var row = e.target.closest('[data-pl-row]');
    if (!row || !editing || row.classList.contains('pl-removing')) return;
    var c = row.querySelector('.pl-check');
    c.setAttribute('aria-checked', c.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && editing) setEditing(false);
  });

  // 왼쪽 위 뒤로가기: 편집 중이면 보관함으로 가지 않고 편집 이전 상태로 되돌림(선택은 풀리고 곡은 그대로)
  var backBtn = root.querySelector('[data-pl-back]');
  if (backBtn) {
    backBtn.addEventListener('click', function (e) {
      if (!editing) return; // 평소에는 링크대로 보관함으로 이동
      e.preventDefault();
      setEditing(false);
    });
  }

  // ---------- 곡 순서 바꾸기 (= 핸들을 누른 채 위·아래로 끌기) ----------
  // 끌고 있는 곡은 반투명해지고 손가락을 따라 움직임. 위·아래 곡과 자리가 바뀌면 그 곡들이 0.3초 동안 부드럽게 옮겨 감
  // 놓으면 바뀐 자리로 0.3초 동안 들어가고, 순서는 브라우저에 저장되어 새로고침해도 유지됨
  var drag = null;

  function startDrag(e) {
    var handle = e.target.closest('.ps-handle, .pp-drag, .pl-drag-r');
    if (!handle || drag) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var row = handle.closest('[data-pl-row]');
    if (!row || row.classList.contains('pl-removing')) return;
    var all = playlistRows();
    var from = all.indexOf(row);
    if (from < 0) return;
    e.preventDefault();
    drag = {
      row: row, rows: all, from: from, to: from, pointerId: e.pointerId,
      startY: e.pageY,
      tops: all.map(function (r) { return r.getBoundingClientRect().top + window.pageYOffset; })
    };
    try { handle.setPointerCapture(e.pointerId); } catch (err) { /* 일부 환경은 지원 안 함 */ }
    row.classList.add('pl-dragging');
    document.body.classList.add('pl-is-dragging');
    document.addEventListener('pointermove', moveDrag);
    document.addEventListener('pointerup', endDrag);
    document.addEventListener('pointercancel', cancelDrag);
  }

  function moveDrag(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    var dy = e.pageY - drag.startY;
    var top = drag.tops[drag.from] + dy;
    // 끌고 있는 곡 위쪽이 가장 가까운 자리로 이동
    var to = 0, best = Infinity;
    drag.tops.forEach(function (t, i) {
      var diff = Math.abs(top - t);
      if (diff < best) { best = diff; to = i; }
    });
    drag.to = to;
    drag.row.style.transform = 'translateY(' + dy + 'px)';
    drag.rows.forEach(function (r, i) {
      if (i === drag.from) return;
      var slot = i;
      if (drag.from < to && i > drag.from && i <= to) slot = i - 1;
      else if (drag.from > to && i >= to && i < drag.from) slot = i + 1;
      r.style.transform = slot === i ? '' : 'translateY(' + (drag.tops[slot] - drag.tops[i]) + 'px)';
    });
  }

  function finishLayout(d) {
    // 애니메이션 없이 실제 순서로 바꾸고 transform 정리
    list.classList.add('pl-no-anim');
    var moved = d.rows.slice();
    moved.splice(d.from, 1);
    moved.splice(d.to, 0, d.row);
    moved.forEach(function (r) { list.appendChild(r); });
    d.rows.forEach(function (r) { r.style.transform = ''; });
    d.row.classList.remove('pl-dragging', 'pl-settling');
    void list.offsetHeight; // 강제 reflow
    list.classList.remove('pl-no-anim');
    document.body.classList.remove('pl-is-dragging');
  }

  function endDrag(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    var d = drag;
    drag = null;
    document.removeEventListener('pointermove', moveDrag);
    document.removeEventListener('pointerup', endDrag);
    document.removeEventListener('pointercancel', cancelDrag);
    // 놓은 자리에서 정해진 자리로 0.3초 동안 들어감
    d.row.classList.add('pl-settling');
    d.row.style.transform = d.to === d.from ? '' : 'translateY(' + (d.tops[d.to] - d.tops[d.from]) + 'px)';
    setTimeout(function () {
      finishLayout(d);
      if (d.to !== d.from) {
        saveState();
        touchEdited();
      }
    }, 300);
  }

  function cancelDrag(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    drag.to = drag.from;
    endDrag(e);
  }

  root.addEventListener('pointerdown', startDrag);

  // 노래 메뉴(song-menu.js)에서 지금 열려 있는 재생목록에 곡을 넣거나 되돌릴 때 씀
  window.PL_EXTERNAL = {
    key: PAGE,
    add: function (song) {
      if (!list || playlistRows().some(function (r) { return rowId(r) === song.id; })) return false;
      list.appendChild(buildRow(song));
      refreshSummary();
      saveState();
      touchEdited();
      return true;
    },
    remove: function (id) {
      var row = playlistRows().filter(function (r) { return rowId(r) === id; })[0];
      if (!row) return;
      row.parentNode.removeChild(row);
      refreshSummary();
      saveState();
      touchEdited();
    }
  };

  // ---------- 시작 ----------
  restoreState();   // 저장된 곡 목록(추가·삭제·순서) 되살리기
  refreshSummary(); // 트랙 수·시간 다시 계산
  renderCollage();
  renderAgo();
  renderRecs();     // 추천 7곡, 관련 재생목록 3개는 열 때마다 무작위
  renderRelated();
})();
