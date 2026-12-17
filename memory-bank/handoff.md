# Handoff

## 현재 작업
프로젝트 문서 및 폴더 구조 초기화 완료.

현재 단계: 1. 목표 (제작 순서는 `AGENTS.md` ‘제작 순서’)

## 방금 완료
- 루트 안내 및 AI 작업 규칙 구성
- Memory Bank 문서 구성
- 비즈니스, 디자인 시스템, 기술 설계, 회의 기록 폴더 구성
- Task 목록(`tasks/index.md`)과 Task 작성 형식(`docs/rules/기획_규칙.md`) 구성
- 소스코드 폴더 구성
- IA 템플릿(`tasks/IA.md`) 구성
- Figma `18:17 — 음악 홈 빠른 선곡`(1:9332) 정적 웹 제작: `src/index.html`, `src/styles.css`, `src/assets/`. 355~540px 지원, 355·360·540 폭에서 화면 확인. 단위·시나리오 테스트는 미실행
- `src/playlist.html` → `src/kpop-pli.html`, `src/pop-song/` 폴더 해체: `src/popsong-pli.html`, `src/popsong-pli.css`, `src/assets/popsong-pli/`로 이동. `library.html` 링크 수정
- `src/popsong-pli.css`를 `src/styles.css` 끝으로 합치고 삭제. 다른 페이지와 클래스 이름이 겹쳐서 `popsong-pli.html`의 클래스에 `pp-` 접두어를 붙임
- 재생목록 편집 모드 추가: `src/playlist-edit.js`, `src/assets/check-box-*.svg`. `kpop-pli.html`·`popsong-pli.html`의 편집 버튼으로 체크박스·선택 곡 삭제 (보류 사항은 `on-hold.md`)
- 재생목록 곡 순서 바꾸기(= 핸들 끌기, 0.5초 이동, 순서는 `localStorage` 저장): `src/playlist-edit.js`. Figma 기준은 hmzYTbH3dITFVe0GiR3BuT 파일 149:3941
- 모바일 앱처럼 설치(PWA): `src/manifest.webmanifest`, `src/sw.js`(네트워크 우선), `src/pwa.js`, `src/assets/pwa/` 아이콘. 노치·홈 바 여백(`--safe-top`, `--safe-bottom`). GitHub Pages 주소: https://jinguechoi.github.io/ytmusic_ux/src/index.html
- 재생목록 상세 추천(무작위 7곡)·관련 재생목록(무작위 3개): `src/playlist-songs.js`(후보 데이터), `src/playlist-edit.js`. kpop-pli.html에도 추가. 추가·삭제·순서는 localStorage에 저장
- `src/edm-pli.html` 추가(곡 없음 `0분 0초`). 보관함 EDM 카드는 곡 수에 따라 대표 썸네일이 바뀜(1곡 한 장 / 2~3곡 kpop 모양 / 4곡 이상 pop song 모양): `src/library-pl.js`, `src/playlist-songs.js`의 `PL_THUMBS_FOR`
- 노래 메뉴 저장 흐름: `src/song-menu.js`(메뉴 → 재생목록 선택 팝업 → 저장 알림 + 실행취소), `src/styles.css`(`pk-`, `save-toast`), `playlist-songs.js`(저장한 곡 `pl-custom-songs`), `playlist-edit.js`(`PL_EXTERNAL`). 곡 길이를 모르는 곡은 3:30으로 저장

## 진행 중
없음.

## 다음 작업
1. 프로젝트의 비즈니스 맥락을 확인하고 IA(메뉴·페이지 구조)를 한 항목씩 정합니다.
2. 사용자가 페이지별 Task(요구·기능·정책)를 작성하면 그 Task를 기준으로 구현합니다.
3. 기술 스택과 실행 환경을 결정하고 구현을 시작합니다.

## 주의사항
- 기획 기준은 `tasks/*.md` 하나입니다. 요구사항·기능명세·정책 문서를 따로 만들지 않습니다.
- 애플리케이션 코드와 실행 환경은 아직 없습니다.
- 실제 회의 시 날짜별 회의 폴더를 생성합니다.
- 서비스 범위와 페이지별 기획은 아직 미정입니다.
