# {{PROJECT_NAME}}

프로젝트 문서와 구현 작업을 함께 관리하는 작업 공간입니다. 현재 문서 구조를 초기화한 상태이며, 서비스 범위와 기술 스택은 미정입니다.

## 시작하기
1. [AGENTS.md](AGENTS.md)에서 문서 운영 원칙과 AI 작업 규칙을 확인합니다.
2. [현재 작업 상태](memory-bank/handoff.md)와 [Task Index](tasks/index.md)를 확인합니다.

## 디렉터리
- `docs/rules/`: 분야별 규칙([md](docs/rules/md_규칙.md), [용어](docs/rules/용어_규칙.md), [기획](docs/rules/기획_규칙.md), [흐름](docs/rules/흐름_규칙.md), [개발](docs/rules/개발_규칙.md), [퍼블리싱](docs/rules/퍼블리싱_규칙.md)). [목차](docs/rules/00-index.md). `AGENTS.md`가 모두 불러와 AI가 항상 읽습니다
- `docs/business/`: 비즈니스 원본
- `docs/design-system/`: 공통 UI 규격
- `docs/architecture/`: ERD, DB, API, 인프라 설계
- `docs/project-info/`: [팀](docs/project-info/팀.md)(GitHub 아이디), [저장소](docs/project-info/저장소.md), [서버](docs/project-info/서버.md) 정보. 비밀값은 적지 않고 보관 위치만 적습니다
- `docs/meetings/`: 날짜별 회의 기록
- `tasks/`: 기획 기준(페이지별 요구·기능·정책), [IA](tasks/IA.md)(메뉴·페이지 구조), `tasks/flow/`(흐름 도식), 구현 현황
- `memory-bank/`: 핵심 맥락과 최신 작업 상태
- `.claude/`: Claude Code 자동 실행 설정(프로젝트 규칙 적용, caveman 말투, `.DS_Store` 삭제)
- `src/`: 구현 소스코드

## 실행 방법
애플리케이션과 의존성은 아직 설정하지 않았습니다. 기술 스택 확정 후 실행·빌드·테스트 방법을 추가합니다.

테스트 도구의 설치·설정은 [개발 규칙](docs/rules/개발_규칙.md)의 ‘테스트 환경’, 실행 시점은 ‘기능 완료 기준’을 따릅니다. 테스트는 자동으로 돌지 않고 AI가 정해진 시점에 직접 실행합니다.
