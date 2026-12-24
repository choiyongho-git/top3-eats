# Top 3 Eats — 작업 감사 로그

> 저장소: `choiyongho-git/top3-eats` · 작업 브랜치: `redesign-top3` (main은 초기 빈 커밋만 유지)

---

## ☀️ Morning Summary (아침에 가장 먼저 볼 것)

### ✅ 라이브
- **https://choiyongho-git.github.io/top3-eats/** — GitHub Pages(`redesign-top3` 루트) 배포 완료. 2026-12-24 밤 라이브 Playwright 검증 통과(375·390·430 × 라이트·다크: HTTP 200, 콘솔 에러 0, 가로 오버플로 0, 카드 3장, 다른 3곳 보기 0겹침, 상세 출처 시트, 전체 리스트 66곳).
- 저장소: https://github.com/choiyongho-git/top3-eats (public · `main`은 초기 빈 커밋 `f1f564f`만 유지 · 사이트 파일은 전부 `redesign-top3`에 있음)

### 📌 단계별 커밋
| 단계 | 커밋 | 내용 |
|---|---|---|
| base | `f1f564f` | main 초기 빈 커밋 |
| Stage 1 | `a15043d` | 최소 정적 스캐폴드 + 기준선 테스트(4) |
| Stage 2 | `275c726` | 데이터 115곳 + 교차 검증·3곳 순환 유틸 + 테스트 |
| Stage 3 | `2231afd` | 초극소 UI (첫 화면·Top 3 카드·상세 출처 바텀시트) |
| Stage 4 | `81a34d0` | 모바일·다크/라이트·빈/에러 상태·접근성 + 정적 UI 테스트 |
| Stage 4 보완 | `593f0e5` | 테마 토글 버튼이 담긴 `index.html` 누락 커밋 반영 + `.nojekyll` |
| Stage 5 | `c265cc8` | 최종 검증 기록·Morning Summary |
| Stage 5 문서 | 이 문서 커밋 (`git log -1`, 코드 변경 없음) | Stage 5 SHA 표기만 갱신 |

### 🖥 바뀐 UI·코드 요약
- **첫 화면**: `[지역]`(시·도 → 세부지역 선택) + `[상황 선택]`(혼밥·데이트·모임·노포·가성비·특별한 날) + `3곳 추천받기` 버튼 하나. 가입·광고·추적 없음.
- **결과**: 정확히 **3장의 큰 카드** — 식당명 · 한 줄 요약 · **인증 배지 최대 2개(`+N` 접기)** · `네이버지도 열기`. 카드 탭 → **상세 출처 바텀시트**(모든 인증의 출처·연도·링크·확인일 + 확인된 주소·영업시간·휴무·전화만).
- **`다른 3곳 보기`**: 정렬된 후보를 3곳씩 원형 순환 — 후보 6곳 이상이면 직전 3곳과 0겹침. `전체 리스트 보기` 시트 별도(메인은 3장 그대로).
- **선별 로직** `src/select-top3.js`: 교차 검증(`awards.length >= 2`) 우선 → 인증 수 → 매일 가기 좋은 곳(`특별한 날` 전용 아님) → id 순(결정적).
- **데이터** `data/restaurants.json`: **115곳 · 교차 검증 31곳 · 16개 시·도**(서울 66 · 부산 21 · 강원 8(철원 3곳 포함) · 제주 4 · 경기 3 · 인천·대전 2 등). 인증 항목마다 `source`·`category`·`year`·`verified`·`sourceUrl`·`lastChecked` 포함, 확인 안 된 주소·시간·휴무는 `null`. 스키마 `data/types.d.ts`, 추가 가이드 `data/README.md`.
- **모바일/iOS**: safe-area 인셋, `overscroll-behavior: contain/-x: none`, `overflow-x: clip`, 터치 타깃 44px 이상, `@media (max-width: 768px)` 입력 16px, 다크/라이트 자동 + `☾/☀` 수동 토글, Esc 닫기·Tab 포커스 트랩·`focus-visible` 링·`prefers-reduced-motion`.
- **빈/에러 상태**: 후보 3곳 미만 → 안내 + 조건 완화(`‘데이트’ 조건 빼기` 등)·`조건 초기화`·`서울 전체로 보기`, 0곳 → 같은 안내. 불러오기 실패 → `다시 불러오기`.
- **테스트**: `node --test tests/*.test.js` → **35개 전체 통과** (baseline 4 · select-top3 12 · restaurants-data 7 · ui-static 12).
- **스크린샷**: `/workspace/screenshots/top3-eats/` (로컬 44장 + 라이브 18장 = 62장, git 미커밋).

### 🔍 아침에 직접 확인해야 할 사항
1. **실제 데이터 검수(가장 중요)**: 115곳 중 84곳은 인증 1개만 있음. 방송·유튜브 43곳은 각 영상 URL·게시일(2026년, 영상 메타데이터)을 확인한 것이니 실제로 그 가게가 소개됐는지 한 번 훑어보길 권장. 특히 `본전돼지국밥`은 원본 데이터의 영상 제목이 다른 가게(여수 나진국밥)를 가리켜 **방송 인증을 빼고 빕 구르망만** 남겼음.
2. **백년가게**: 소상공인시장진흥공단 2026-08-20 지정현황을 정리한 공개 미러(python-choigosu.com)로 확인 → 공식 data.go.kr 표와 대조 권장.
3. **블루리본**: 최고 등급인 **3개만** 수록. 1~2개 리본 식당은 개별 확인이 어려워 제외.
4. **영업시간·휴무·주소**: 확인된 곳만 입력(블루리본 2026 기사, 네이버지도 2026-12-20 기준). 빕 구르망 단독 식당 등은 주소·영업시간 `null` → 방문 전 네이버지도 확인.
5. **지역 편차**: 서울·부산은 촘촘하지만 대구·광주·울산·세종·전북·전남·경북·경남·충남은 1곳뿐 → 지방 방송 출연 편을 계속 추가하면 좋음.
6. **Vercel**: 이번엔 GitHub Pages로만 배포(신규 저장소라 Vercel 연결 여부 미확인). 원하면 `top3.choiyongho.kr` 같은 도메인 연결은 별도 작업.

### ↩️ git checkout main 복구 안내
- `main`은 초기 빈 커밋(`f1f564f`)만 있고 사이트 파일은 전부 `redesign-top3`에 있음 → `git checkout main` 하면 작업 트리가 비어 보임. 되돌릴 땐 `git checkout redesign-top3`.
- GitHub Pages 게시 소스도 `redesign-top3` 루트로 설정되어 있어 `main`으로 바꾸면 사이트가 비게 됨(Settings → Pages).
- 저장소 생성·Pages 설정은 로그인된 GitHub 웹 UI로 했음 — Pickle GitHub 앱 토큰에는 저장소 생성/Pages 설정 권한이 없어 API로는 불가했음.

---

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

### Stage 5 — 최종 검증 · 배포 · 아침 보고

- `node --test tests/*.test.js` → **35개 전체 통과**.
- 새 저장소 `choiyongho-git/top3-eats`(public) 생성 — Pickle GitHub 앱 토큰에는 저장소 생성 권한이 없어 실패 → 로그인된 GitHub 웹 UI로 생성.
- `origin/main` = `f1f564f`(초기 빈 커밋)만 유지, `origin/redesign-top3`에 Stage 1~5 커밋 푸시.
- GitHub Pages: `redesign-top3` 루트로 설정(웹 UI) → https://choiyongho-git.github.io/top3-eats/ 라이브 확인(HTTP 200, favicon·robots·sitemap·data·src 전부 200).
- 첫 라이브 확인에서 `index.html`의 Stage 4 변경(테마 토글 버튼 등)이 커밋에서 빠진 것을 발견 → `593f0e5`로 보완 후 재배포·재검증.
- 라이브 Playwright 검증(375·390·430 × light·dark): 200 · 카드 3장(용금옥·가겐·밍글스) · 다른 3곳 보기 0겹침 · 상세 시트 인증 링크 https · 리스트 66곳 · 콘솔 에러 0 · 가로 오버플로 0. 라이브 스크린샷 18장: `/workspace/screenshots/top3-eats/live_*`.
- 이 문서 맨 위에 **Morning Summary** 작성.
