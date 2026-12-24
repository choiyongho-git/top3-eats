# Top 3 Eats — 작업 감사 로그

> 저장소: `choiyongho-git/top3-eats` · 작업 브랜치: `redesign-top3` (main은 초기 빈 커밋만 유지)

## 단계 기록

### Stage 1 — 스캐폴드 & 깨끗한 기준선

- 최소 정적 프로젝트 구조 생성: `index.html`, `README.md`, `package.json`, `.gitignore`, `tests/baseline.test.js`.
- 빌드 도구·외부 의존성 0. Node 내장 테스트 러너(`node --test`)만 사용.
- `main`에는 빈 기준 커밋 1개만 두고, 이후 모든 작업은 `redesign-top3` 브랜치에서 진행.
- 검증: `node --test tests/*.test.js` 통과.

### Stage 2 — 데이터 스키마 & 교차 검증 유틸 (`data/`, `src/select-top3.js`)

- `data/restaurants.json` **115곳** (교차 검증 31곳) — 전국 16개 시·도.
  - 미쉐린 가이드 서울 & 부산 2026 (3스타 1·2스타 7·1스타 14·그린 스타 3·빕 구르망 46)
  - 블루리본 서베이 《서울의 맛집 2026》 블루리본 3개 27곳
  - 중소벤처기업부·소상공인시장진흥공단 백년가게 9곳 (2026-08-20 지정현황)
  - 방송·유튜브 출연 43곳 (각 영상 URL + 게시연도 2026 확인)
  - 모든 인증에 `source`·`category`·`year`·`verified`·`sourceUrl`·`lastChecked` 포함. 확인 안 된 주소·영업시간·휴무일은 `null`.
  - 폐업 식당 없음(미쉐린/블루리본 2026 목록 + 네이버지도 2026-12-20 영업상태 확인분만 수록).
- `data/types.d.ts` 스키마 정의, `data/README.md` 추가 가이드 + 템플릿.
- `src/select-top3.js`: 교차 검증(`awards.length >= 2`) 우선 정렬, 지역·세부지역·상황 태그 필터, 후보<3개 안내용 `isPartial`, `maxPage`와 원형 3곳 순환(`다른 3곳 보기` 0겹침 — 후보 6곳 이상), `relaxationOptions`, `listRegions`, `listAreas`.
- 테스트: `tests/select-top3.test.js`(13개) + `tests/restaurants-data.test.js`(8개) — **23개 전체 통과**.

### Stage 3 — 초극소 UI (핵심)

- `index.html` + `styles.css` + `src/app.js`: 모노크롬 에디토리얼 카드.
  - 첫 화면: `[지역]` + `[상황·목적 (선택)]` + 주 CTA `3곳 추천받기`.
  - 결과: 정확히 **3장의 큰 카드** — 식당명·한 줄 요약·핵심 인증 배지 최대 2개(+N)·`네이버지도 열기`.
  - 카드 탭 → **상세 출처 바텀시트** (모든 인증의 출처·연도·링크·확인일 + 확인된 주소/영업시간/휴무/전화만).
  - `다른 3곳 보기` — 직전 3곳과 0겹침 순환(후보 6곳 이상).
  - `전체 리스트 보기` 바텀시트로 분리 — 메인 화면은 3장 그대로 유지.
  - 지역 바텀시트: 시·도 → 세부지역(선택), 상황 바텀시트: 6개 태그 + 상관없음.
- 부가 파일: `favicon.svg`, `robots.txt`, `sitemap.xml`, `vercel.json`(보안·캐시 헤더).
- 검증: `node --check` + 로컬 정적 서버 Playwright 스모크 — 서울 1페이지(용금옥·가겐·밍글스) → 다른 3곳(미토우·3대 삼계장인·금돼지식당), 상세 시트 3건 인증, Esc 닫힘, 콘솔 에러 0.

### Stage 4 — 모바일 최적화 · 빈/에러 상태 · 다크·라이트 · 접근성

- iOS Safari 대응: `overscroll-behavior-x: none`, `overflow-x: clip`, 바텀시트 `overscroll-behavior: contain` + `100dvh`, `env(safe-area-inset-top/bottom/left/right)`, 터치 타깃 44px 이상(테마·칩·시트 닫기·출처 링크 포함), `@media (max-width: 768px)` 입력칸 16px.
- 다크·라이트: 시스템 색상 모드 자동 추종 + 상단 `☾/☀` 토글(`data-theme`, `localStorage`, `aria-pressed`).
- 빈 상태: 후보 3곳 미만 → `N곳뿐이에요` 안내 + 조건 완화 버튼(`‘데이트’ 조건 빼기` 등) + `조건 초기화` / `서울 전체로 보기`. 후보 0곳도 동일 안내.
- 불러오기 실패 시 `다시 불러오기` 버튼 → 재요청. 로딩 중 상태 분리.
- 접근성: `:focus-visible` 링·`skip-link`·`role="dialog" aria-modal="true"`·Esc 닫기·Tab 포커스 트랩·닫을 때 이전 포커스 복귀·`prefers-reduced-motion`·`aria-live` 안내.
- 발견·수정된 버그: `.sheet { display: flex }`가 `hidden` 속성을 이겨서 닫은 시트가 화면 밖에 계속 렌더링되던 문제 → `[hidden] { display: none !important }` 추가. 카드 이름/요약이 인라인으로 붙던 레이아웃 수정(`display: block`).
- `tests/ui-static.test.js` 추가 — 정적 검증 12개 늘어 전체 **35개 통과**.
- Playwright 전수 확인(375·390·430 × light·dark): 콘솔 에러 0, 가로 오버플로우 0, 카드 3장·`+N` 접기·다른 3곳 보기 직전 페이지와 0겹침·상세 출처 시트·리스트 시트(서울 66곳)·대구 1곳 부분 상태·대구+데이트 0곳 상태와 초기화·에러 → 재시도 복구·테마 토글·포커스 링 모두 통과. 스크린샷 33장: `/workspace/screenshots/top3-eats/`.
