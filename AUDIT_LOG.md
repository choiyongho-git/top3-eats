# Top 3 Eats — 작업 감사 로그

> 저장소: `choiyongho-git/top3-eats` · 작업 브랜치: `redesign-top3` (main은 초기 빈 커밋만 유지)

## 단계 기록

### Stage 1 — 스캐폴드 & 깨끗한 기준선

- 최소 정적 프로젝트 구조 생성: `index.html`, `README.md`, `package.json`, `.gitignore`, `tests/baseline.test.js`.
- 빌드 도구·외부 의존성 0. Node 내장 테스트 러너(`node --test`)만 사용.
- `main`에는 빈 기준 커밋 1개만 두고, 이후 모든 작업은 `redesign-top3` 브랜치에서 진행.
- 검증: `node --test tests/*.test.js` 통과.
