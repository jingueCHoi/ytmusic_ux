// 검색 결과 화면: 검색어(?q=)에 따라 결과를 그림
// - 후지이 카제 / Ed Sheeran: 스크린샷 기준 결과
// - 그 외 검색어: 홈 화면과 이전 스크린샷에 있던 곡·재생목록에서 무작위 결과
(function () {
  var params = new URLSearchParams(location.search);
  var hasQuery = params.has('q');
  var query = hasQuery ? params.get('q') : 'ed sheeran';

  var input = document.querySelector('.r-input input');
  if (hasQuery) input.value = query;
  document.title = 'Music - ' + (query ? query + ' 검색 결과' : '검색 결과');

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function norm(s) {
    return s.toLowerCase().replace(/\s+/g, '');
  }

  // ---------- 한 줄 만들기 ----------
  var MORE = '<button class="icon-btn r-more" type="button" aria-label="더보기"><img src="assets/r-more.svg" alt=""></button>';
  var ADD = '<button class="icon-btn r-add" type="button" aria-label="재생목록에 추가"><img src="assets/playlist-add-sm.svg" alt=""></button>';

  // 화면 이미지 한 장을 잘라 쓰는 썸네일(Figma 시안 기준 행)
  function cropArt(cls, x, y) {
    return '<span class="r-art ' + cls + '" style="--x:' + x + 'px;--y:' + y + 'px"><img src="assets/search-result-source.png" alt=""></span>';
  }
  // 따로 잘라 둔 썸네일 파일
  function imgArt(src, round) {
    return '<span class="r-art r-art-56 r-art-img' + (round ? ' r-art-round' : '') + '"><img src="' + esc(src) + '" alt=""></span>';
  }

  function item(artHtml, title, sub, opts) {
    opts = opts || {};
    return '<li class="r-item' + (opts.noAdd ? ' r-item-noadd' : '') + '"><a class="r-item-link" href="#item">' + artHtml +
      '<span class="r-item-text"><span class="r-item-title">' + esc(title) + '</span>' +
      '<span class="r-item-sub">' + esc(sub) + '</span></span></a>' +
      MORE + (opts.noAdd ? '' : ADD) + '</li>';
  }

  function section(title, itemsHtml, first) {
    var head = first ? 'r-head-replay' : 'r-head-more';
    var list = first ? 'r-list' : 'r-list r-list-more';
    return '<h2 class="r-head ' + head + '">' + esc(title) + '</h2><ul class="' + list + '">' + itemsHtml + '</ul>';
  }

  function songs(arr, dir, artist) {
    return arr.map(function (s) {
      return item(imgArt(dir + s[0] + '.png'), s[1], '노래 · ' + artist + ' · ' + s[2]);
    }).join('');
  }

  // ---------- 아티스트 카드 ----------
  function card(a) {
    var rows = a.cardSongs.map(function (s) {
      return '<li class="r-song"><a class="r-song-link" href="#song">' + s.art +
        '<span class="r-song-text"><span class="r-title">' + esc(s.title) + '</span>' +
        '<span class="r-sub">' + esc(s.sub) + '</span></span></a>' + MORE + ADD + '</li>';
    }).join('');
    return '<section class="r-card"><div class="r-card-head">' +
      '<a class="r-artist" href="#artist">' + a.photo +
      '<span class="r-artist-text"><span class="r-artist-name">' + esc(a.name) + '</span>' +
      '<span class="r-artist-sub">' + esc(a.monthly) + '</span></span>' +
      '<img class="r-chevron" src="assets/r-chevron.svg" alt=""></a>' +
      '<div class="r-btns">' +
      '<button class="r-btn r-shuffle" type="button"><img src="assets/r-shuffle.svg" alt=""><span>셔플</span></button>' +
      '<button class="r-btn r-mix" type="button"><img src="assets/r-radio.svg" alt=""><span>믹스</span></button>' +
      '</div></div><ul class="r-songs">' + rows + '</ul></section>';
  }

  var S = 'assets/search/';

  // ---------- 후지이 카제 ----------
  var FUJII = {
    keys: ['후지이카제', '후지이', 'fujiikaze', 'fujii', '藤井風', '藤井'],
    html: function () {
      var a = {
        name: '후지이 카제',
        monthly: '월간 시청자 5810만명',
        photo: '<span class="r-art r-photo r-art-img r-art-round"><img src="' + S + 'fj-photo.png" alt=""></span>',
        cardSongs: [
          { art: '<span class="r-art r-art-48 r-art-img"><img src="' + S + 'fj-seishun.png" alt=""></span>', title: '青春病 (Fujii Kaze Stadium Live "Feelin\' Good")', sub: '노래 · 72만회 재생' },
          { art: '<span class="r-art r-art-48 r-art-img"><img src="' + S + 'fj-hedemo.png" alt=""></span>', title: 'へでもねーよ - Hedemo Ne-Yo', sub: '노래 · 2396만회 재생' },
          { art: '<span class="r-art r-art-48 r-art-img"><img src="' + S + 'fj-forever.png" alt=""></span>', title: 'Forever Young', sub: '노래 · 419만회 재생' }
        ]
      };
      var songRows = songs([
        ['fj-my-place', 'My Place', '275만회 재생'],
        ['fj-grace', 'grace', '7005만회 재생'],
        ['fj-shake-it-off', 'Shake It Off', '243만회 재생'],
        ['fj-be-alright', 'Be Alright', '392만회 재생']
      ], S, 'Fujii Kaze');
      var albumRows = [
        ['fj-prema', 'Prema', '2025년'],
        ['fj-help-ever-hurt-never', 'HELP EVER HURT NEVER', '2020년'],
        ['fj-love-all-serve-all', 'LOVE ALL SERVE ALL', '2022년']
      ].map(function (s) {
        return item(imgArt(S + s[0] + '.png'), s[1], '앨범 · Fujii Kaze · ' + s[2], { noAdd: true });
      }).join('');
      return card(a) + section('노래', songRows, true) + section('앨범', albumRows, false);
    }
  };

  // ---------- Ed Sheeran (Figma 시안 + 스크린샷 섹션) ----------
  var ED = {
    keys: ['edsheeran', '에드시런', 'sheeran', '에드'],
    html: function () {
      var a = {
        name: 'Ed Sheeran',
        monthly: '월간 시청자 1.98억명',
        photo: cropArt('r-photo', 32, 160),
        cardSongs: [
          { art: cropArt('r-art-48', 32, 278), title: 'Shape of You (Acoustic)', sub: '노래 · 963만회 재생' },
          { art: cropArt('r-art-48', 32, 342), title: 'Eyes Closed', sub: '노래 · 1.8억회 재생' },
          { art: cropArt('r-art-48', 32, 406), title: 'Perfect', sub: '노래 · 66억회 재생' }
        ]
      };
      var replay = item(cropArt('r-art-56', 16, 527), 'Shape of You', 'Ed Sheeran · 3:54 · 96억회 재생');
      var more = songs([
        ['ed-photograph', 'Photograph', '40억회 재생'],
        ['ed-thinking-out-loud', 'Thinking out Loud', '49억회 재생'],
        ['ed-all-of-the-stars', 'All of the Stars', '3.4억회 재생'],
        ['ed-drive', 'Drive (From F1® The Movie)', '4317만회 재생'],
        ['ed-under-the-tree', 'Under the Tree', '2278만회 재생']
      ], S, 'Ed Sheeran');
      var albums = [
        ['ed-divide-deluxe', '÷ (Deluxe)', '2017년'],
        ['ed-play', 'Play', '2025년']
      ].map(function (s) {
        return item(imgArt(S + s[0] + '.png'), s[1], '앨범 · Ed Sheeran · ' + s[2], { noAdd: true });
      }).join('');
      var artists = [
        ['ed-passenger', 'Passenger', '아티스트 · 월간 시청자 9760만명'],
        ['ed-khalid', 'Khalid(칼리드)', '아티스트 · 월간 시청자 2.13억명'],
        ['ed-piano-covers', 'Ed Sheeran Piano Covers', '아티스트 · 구독자 119명']
      ].map(function (s) {
        return item(imgArt(S + s[0] + '.png', true), s[1], s[2], { noAdd: true });
      }).join('');
      return card(a) +
        section('다시 듣기', replay, true) +
        section('결과 더보기', more, false) +
        section('앨범', albums, false) +
        section('아티스트', artists, false);
    }
  };

  // ---------- 그 외 검색어: 무작위 결과 ----------
  var Y = 'assets/ytm/';
  var SONG_POOL = [
    [Y + 'mix-spitfire.png', 'SPITFIRE MF GHOST VERSION', 'GO2'],
    [Y + 'mix-beat-it.png', 'Beat It', 'Michael Jackson'],
    [Y + 'mix-save-me.png', 'SAVE ME', 'LESLIE PARRISH'],
    [Y + 'mix-bad.png', 'BAD', 'ATEEZ'],
    [Y + 'mix-face-down.png', 'FACE DOWN MF GHOST VERSION', 'HOTBLADE'],
    [Y + 'mix-hana.png', '花 - Hana', 'Fujii Kaze'],
    [Y + 'mix-my-way.png', 'My Way (2008 Remastered)', 'Frank Sinatra'],
    [Y + 'mix-shape-of-you.png', 'Shape of You', 'Ed Sheeran'],
    [Y + 'mix-chemical-love.png', 'CHEMICAL LOVE', 'KEVIN&CHERRY'],
    [Y + 'mix-maps.png', 'Maps', 'Maroon 5'],
    [Y + 'mix-running-90s.png', 'RUNNING IN THE 90S', 'MAX COVERI'],
    [Y + 'mix-beat-rising-sun.png', 'BEAT OF THE RISING SUN', 'DAVE RODGERS'],
    [Y + 'rise-dirty-diana.png', 'Dirty Diana', 'Michael Jackson'],
    [Y + 'rise-love-you.png', 'L♡VE YoU IN VI♡ARIUM', 'Hakui Koyori'],
    [Y + 'rise-dangerously.png', 'Dangerously', 'Charlie Puth'],
    [Y + 'rise-we-dont-talk.png', "We Don't Talk Anymore", 'Charlie Puth'],
    [Y + 'rise-kiss-n-tell.png', 'KISS N TELL', 'aespa'],
    [Y + 'rise-zettai.png', '絶対宣言☆マヨフェスト', 'Hakui Koyori'],
    [Y + 'rise-see-you-again.png', 'See You Again', 'Wiz Khalifa'],
    [Y + 'rise-last-christmas.png', 'Last Christmas', 'Wham!'],
    [Y + 'rise-jingle-bell.png', 'Jingle Bell Rock', 'Bobby Helms'],
    [Y + 'rise-sweet-dreams.png', 'Sweet Dreams (Are Made of This)', '유리믹스'],
    [S + 'fj-my-place.png', 'My Place', 'Fujii Kaze'],
    [S + 'fj-grace.png', 'grace', 'Fujii Kaze'],
    [S + 'fj-shake-it-off.png', 'Shake It Off', 'Fujii Kaze'],
    [S + 'ed-photograph.png', 'Photograph', 'Ed Sheeran'],
    [S + 'ed-thinking-out-loud.png', 'Thinking out Loud', 'Ed Sheeran'],
    [S + 'ed-all-of-the-stars.png', 'All of the Stars', 'Ed Sheeran'],
    [S + 'ed-drive.png', 'Drive (From F1® The Movie)', 'Ed Sheeran'],
    [S + 'ed-under-the-tree.png', 'Under the Tree', 'Ed Sheeran']
  ];
  var LIST_POOL = [
    [Y + 'new-mix.png', '최신음악 믹스', '재생목록 · Novi, PLAVE, Rea Garvey'],
    [Y + 'new-chemical-spark.png', 'Chemical Spark', '앨범 · Hakui Koyori'],
    [Y + 'new-dramaturgy.png', 'ドラマツルギー (Cover)', '싱글 · millsage'],
    [Y + 'new-drip.png', 'Drip (iON Ver.)', '싱글 · ATEEZ'],
    [Y + 'new-brownhouse.png', 'Brownhouse Room 46', '앨범 · BrownHouse'],
    [Y + 'new-legendary.png', 'The LEGENDARY', 'EP · Takane Lui'],
    [Y + 'winter-mellow-pop.png', '감성적인 팝 클래식', '재생목록 · YouTube Music'],
    [Y + 'winter-korean-winter.png', '국내 겨울 음악', '재생목록 · YouTube Music'],
    [Y + 'winter-cozy-jazz.png', '편안한 분위기의 재즈', '재생목록 · YouTube Music'],
    [Y + 'winter-winter-jpop.png', '겨울에 듣기 좋은 J-Pop', '재생목록 · YouTube Music'],
    [Y + 'winter-xmas-kpop.png', '크리스마스 K-Pop', '재생목록 · YouTube Music'],
    [Y + 'winter-kpop-ballad.png', '말랑한 케이팝 발라드', '재생목록 · YouTube Music'],
    [Y + 'rec-feel-good.png', '기분 좋은 팝과 록', '재생목록 · YouTube Music'],
    [Y + 'rec-top100.png', '한국 인기곡 Top100', '차트 · YouTube 차트'],
    [Y + 'rec-presenting-ed.png', 'Presenting Ed Sheeran', '재생목록 · YouTube Music'],
    [Y + 'rec-swing.png', '스윙 재즈 파티', '재생목록 · YouTube Music'],
    [Y + 'rec-presenting-ateez.png', 'Presenting ATEEZ (에이티즈)', '재생목록 · YouTube Music'],
    [Y + 'rec-attack-titan.png', 'Attack on Titan', '재생목록 · YouTube Music'],
    [S + 'fj-prema.png', 'Prema', '앨범 · Fujii Kaze · 2025년'],
    [S + 'ed-divide-deluxe.png', '÷ (Deluxe)', '앨범 · Ed Sheeran · 2017년']
  ];

  function sample(arr, n) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a.slice(0, n);
  }

  var GENERIC = {
    html: function () {
      var songRows = sample(SONG_POOL, 6).map(function (s) {
        return item(imgArt(s[0]), s[1], '노래 · ' + s[2]);
      }).join('');
      var listRows = sample(LIST_POOL, 4).map(function (s) {
        return item(imgArt(s[0]), s[1], s[2], { noAdd: true });
      }).join('');
      return '<div class="r-first-gap"></div>' + section('노래', songRows, true) + section('앨범 및 재생목록', listRows, false);
    }
  };

  // ---------- 검색어 → 결과 고르기 ----------
  function pick() {
    if (!hasQuery) return ED; // 주소에 검색어가 없으면 Figma 시안(Ed Sheeran)
    var q = norm(query);
    if (q.length < 2) return GENERIC;
    var groups = [FUJII, ED];
    for (var i = 0; i < groups.length; i++) {
      var keys = groups[i].keys;
      for (var k = 0; k < keys.length; k++) {
        var key = norm(keys[k]);
        if (q.indexOf(key) !== -1 || key.indexOf(q) === 0) return groups[i];
      }
    }
    return GENERIC;
  }

  document.getElementById('results').innerHTML = pick().html();
})();
