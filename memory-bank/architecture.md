# 기술 구조 핵심 기억

- 프레임워크 / 언어: 미정
- DB / 인증 / API: 미정
- 인프라 / 배포: 미정
- 테스트: 단위는 vitest(`{대상 이름}.test.ts`), 시나리오는 Playwright(`{대상 이름}.e2e.ts`). 실행은 `npx vitest run`, `npx playwright test`. 파일은 대상 옆에 둔다. 규칙은 `docs/rules/개발_규칙.md` ‘기능 완료 기준’
- 소스코드 위치: `src/`
- 기술 상세 원본: `docs/architecture/`

기술 결정이 확정되면 핵심 상태를 갱신하고 이유는 [decisions.md](decisions.md)에 기록합니다.
