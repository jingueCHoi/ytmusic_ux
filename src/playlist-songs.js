// 재생목록 상세 화면의 추천 곡·관련 재생목록 후보 (홈, 검색, 재생목록 화면을 만들면서 쓴 곡과 이미지)
// sec: 곡 길이(초). 스크린샷에 길이가 보이는 곡은 그 값, 나머지는 알려진 값으로 채움 — 틀리면 여기서 고치면 됨
window.PL_SONGS = [
  { id: 'englishman', title: 'Englishman In New York', artist: 'Sting', sec: 268, thumb: 'assets/pl/englishman.png' },
  { id: 'thriller', title: 'Thriller', artist: 'Michael Jackson', sec: 358, thumb: 'assets/pl/thriller.png' },
  { id: 'beat-it', title: 'Beat It', artist: 'Michael Jackson', sec: 259, thumb: 'assets/ytm/mix-beat-it.png' },
  { id: 'counting-stars', title: 'Counting Stars', artist: 'OneRepublic', sec: 258, thumb: 'assets/pl/counting-stars.png' },
  { id: 'shape-of-you', title: 'Shape of You', artist: 'Ed Sheeran', sec: 234, thumb: 'assets/ytm/mix-shape-of-you.png' },
  { id: 'animals', title: 'Animals', artist: 'Maroon 5', sec: 232, thumb: 'assets/pl/animals.png' },
  { id: 'bad-ateez', title: 'BAD', artist: 'ATEEZ', sec: 157, thumb: 'assets/pl/bad-ateez.png' },
  { id: 'shape-of-my-heart', title: 'Shape Of My Heart', artist: 'Sting', sec: 280, thumb: 'assets/pl/shape-of-my-heart.png' },
  { id: 'la-isla-bonita', title: 'La Isla Bonita', artist: 'Madonna', sec: 242, thumb: 'assets/pl/la-isla-bonita.png' },
  { id: 'perfect', title: 'Perfect', artist: 'Ed Sheeran', sec: 263, thumb: 'assets/pl/perfect.png' },
  { id: 'bad-mj', title: 'Bad', artist: 'Michael Jackson', sec: 247, thumb: 'assets/pl/bad-mj.png' },
  { id: 'one-more-night', title: 'One More Night', artist: 'Maroon 5', sec: 219, thumb: 'assets/pl/one-more-night.png' },
  { id: 'senorita', title: 'Señorita', artist: 'Shawn Mendes 및 Camila Cabello', sec: 190, thumb: 'assets/pl/senorita.png' },
  { id: 'lazy-song', title: 'The Lazy Song', artist: 'Bruno Mars', sec: 194, thumb: 'assets/pl/lazy-song.png' },
  { id: 'maps', title: 'Maps', artist: 'Maroon 5', sec: 189, thumb: 'assets/ytm/mix-maps.png' },
  { id: 'my-way', title: 'My Way (2008 Remastered)', artist: 'Frank Sinatra', sec: 276, thumb: 'assets/ytm/mix-my-way.png' },
  { id: 'dirty-diana', title: 'Dirty Diana', artist: 'Michael Jackson', sec: 281, thumb: 'assets/ytm/rise-dirty-diana.png' },
  { id: 'dangerously', title: 'Dangerously', artist: 'Charlie Puth', sec: 199, thumb: 'assets/ytm/rise-dangerously.png' },
  { id: 'we-dont-talk-anymore', title: "We Don't Talk Anymore", artist: 'Charlie Puth', sec: 217, thumb: 'assets/ytm/rise-we-dont-talk.png' },
  { id: 'see-you-again', title: 'See You Again', artist: 'Wiz Khalifa', sec: 229, thumb: 'assets/ytm/rise-see-you-again.png' },
  { id: 'last-christmas', title: 'Last Christmas', artist: 'Wham!', sec: 262, thumb: 'assets/ytm/rise-last-christmas.png' },
  { id: 'jingle-bell-rock', title: 'Jingle Bell Rock', artist: 'Bobby Helms', sec: 130, thumb: 'assets/ytm/rise-jingle-bell.png' },
  { id: 'photograph', title: 'Photograph', artist: 'Ed Sheeran', sec: 259, thumb: 'assets/search/ed-photograph.png' },
  { id: 'thinking-out-loud', title: 'Thinking out Loud', artist: 'Ed Sheeran', sec: 281, thumb: 'assets/search/ed-thinking-out-loud.png' },
  { id: 'seishun-sick', title: '青春病 (Fujii Kaze Stadium Live "Feelin\' Good")', artist: 'Fujii Kaze', sec: 331, thumb: 'assets/search/fj-seishun.png' },
  { id: 'hedemo-ne-yo', title: 'へでもねーよ - Hedemo Ne-Yo', artist: 'Fujii Kaze', sec: 191, thumb: 'assets/search/fj-hedemo.png' },
  { id: 'kirari', title: 'きらり - Kirari', artist: 'Fujii Kaze', sec: 228, thumb: 'assets/pl/jpop.png' },
  { id: 'forever-young', title: 'Forever Young', artist: 'Fujii Kaze', sec: 354, thumb: 'assets/search/fj-forever.png' }
];

// 노래 메뉴에서 "재생목록에 저장"한, 위 목록에 없던 곡 (브라우저에 저장해 둔 것)
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('pl-custom-songs') || '[]');
    saved.forEach(function (s) {
      var dup = window.PL_SONGS.some(function (x) { return x.id === s.id; });
      if (!dup) window.PL_SONGS.push(s);
    });
  } catch (err) { /* 저장값이 없거나 깨졌으면 무시 */ }
})();

// 관련 재생목록 후보 (홈 화면에 있는 재생목록들)
window.PL_RELATED = [
  { title: '최신음악 믹스', thumb: 'assets/ytm/new-mix.png' },
  { title: '감성적인 팝 클래식', thumb: 'assets/ytm/winter-mellow-pop.png' },
  { title: '국내 겨울 음악', thumb: 'assets/ytm/winter-korean-winter.png' },
  { title: '편안한 분위기의 재즈', thumb: 'assets/ytm/winter-cozy-jazz.png' },
  { title: '겨울에 듣기 좋은 J-Pop', thumb: 'assets/ytm/winter-winter-jpop.png' },
  { title: '크리스마스 K-Pop', thumb: 'assets/ytm/winter-xmas-kpop.png' },
  { title: '말랑한 케이팝 발라드', thumb: 'assets/ytm/winter-kpop-ballad.png' },
  { title: '기분 좋은 팝과 록', thumb: 'assets/ytm/rec-feel-good.png' },
  { title: '한국 인기곡 Top100', thumb: 'assets/ytm/rec-top100.png' },
  { title: 'Presenting Ed Sheeran', thumb: 'assets/ytm/rec-presenting-ed.png' },
  { title: '스윙 재즈 파티', thumb: 'assets/ytm/rec-swing.png' },
  { title: 'Presenting ATEEZ (에이티즈)', thumb: 'assets/ytm/rec-presenting-ateez.png' },
  { title: 'Attack on Titan', thumb: 'assets/ytm/rec-attack-titan.png' }
];

// 재생목록 대표 썸네일 규칙 (곡 id를 재생목록 순서대로 넣으면 타일 순서대로 이미지 경로를 돌려줌)
// 0곡: 없음(기본 썸네일 유지) / 1곡: 그 곡 한 장 / 2~3곡: 첫째·둘째 곡을 바둑판처럼(kpop 모양) / 4곡 이상: 첫째~넷째 곡(pop song 모양)
window.PL_THUMBS_FOR = function (ids) {
  var thumbs = [];
  (ids || []).forEach(function (id) {
    for (var i = 0; i < window.PL_SONGS.length; i++) {
      if (window.PL_SONGS[i].id === id) { thumbs.push(window.PL_SONGS[i].thumb); break; }
    }
  });
  if (thumbs.length === 0) return [];
  if (thumbs.length === 1) return [thumbs[0]];
  if (thumbs.length <= 3) return [thumbs[0], thumbs[1], thumbs[1], thumbs[0]];
  return [thumbs[0], thumbs[1], thumbs[2], thumbs[3]];
};
