# 거르삼 — 작업 감사 로그 (구 DIT · Top 3 Eats)

---

## 📍 지도 모음 `내 장소` 저장 · 저장함 연동 · 내 장소 필터/CSV (2027-01-02 · `georeusam-final`)

> 코드 커밋 `c5a349f` → 이 AUDIT_LOG 커밋 · 라이브 https://rjfm3.choiyongho.kr/ 자동 반영 확인
> 테스트 `/workspace/.local/bin/node --test tests/*.test.js` **67/67 PASS** (기존 63 + 내 장소 4) · Playwright 로컬·라이브 **14/14 checks · 0 failures**

### 1) 확인한 기존 상태
- **저장함** 탭: `localStorage` 키 **`top3-saved`** (`parseBookmarks`·`toggleBookmarkIds`·`savedRestaurants`) — 식당 id 문자열 배열. `updateSavedBadge()`가 하단 탭 배지(`#savedCount`)를 그림.
- **지도 모음** 탭: `localStorage` 키 **`georeusam-map-checked`** (`parseMapChecked`·`toggleMapChecked`) — 지도 체크(진행률) 전용. 데이터 `data/georeusam-naver-maps.json` 899곳 id가 `restaurants.json` 899곳과 **1:1 일치**함을 확인(테스트로 고정) → 지도 모음에서 저장한 id를 저장함이 그대로 읽는다.
- 혼동 지점: 지도 모음 진행률 문구가 `0 / 354 저장함`이라 저장함 탭과 같은 말을 써서, 지도 체크를 **`지도 체크 0 / 354`** 로 바꿔 구분.

### 2) 추가한 것
- **지도 모음 각 행 `♡ 내 장소` / `♥ 내 장소 ✓` 토글 버튼** — 저장함과 **같은 `top3-saved` 저장소**를 쓰는 `data-action="toggle-save"` 재사용. 저장/해제 시 토스트(`내 장소에 담았어요 · 저장함에서 모아 볼 수 있어요` / `내 장소에서 뺐어요`).
- **양방향 즉시 동기화** — `toggleSave()`: 저장함 배지 · 상세/목록/저장함/지도 모음 버튼(`refreshSaveButtons`) · `내 장소 (N)` 칩 개수 · CSV 버튼을 같은 `state.saved`로 갱신. 추천/전체 목록/상세 시트/저장함에서 저장·삭제해도 지도 모음 행 버튼과 칩이 즉시 반영.
- **`내 장소 (N)` 필터 칩** (`#mapsMyOnlyChip`, `저장 안 한 곳만` 옆) — 전 권역에서 저장해 둔 곳만 문서 순서(서울→…→강원)로 모아 보기, 각 행에 `네이버지도 ↗` + `♥ 내 장소 ✓`(해제) 그대로. 검색어(q)와 함께 동작, `저장 안 한 곳만`과는 상호 배타(하나를 켜면 다른 쪽 해제), 권역 칩을 누르면 필터가 풀리고 그 권역으로 이동.
- **빈 상태 안내** — 내 장소 0곳에서 `내 장소 (0)` 필터를 누르면 `아직 저장한 내 장소가 없어요 · 마음에 드는 곳의 ‘내 장소’ 버튼을 눌러 보세요`. 필터 중에는 진행률 자리에 `내 장소 N곳` 표시.
- **`내 장소만 CSV로 받기 (N곳)`** (`#mapsCsvMine`, `buildMyPlacesCsv`) — 저장한 곳만 기존 지도 CSV와 같은 7열(권역·시도·세부지역·식당명·카테고리·링크유형·네이버지도URL) · UTF-8 BOM · 파일명 `거르삼_내_장소_N곳.csv`. 0곳이면 비활성.
- **개인정보 격리** — 새 `localStorage` 키 없음(기존 `top3-saved`만), 기본값 `[]`, 서버 전송 없음. 내 장소 CSV도 브라우저에서 Blob으로만 생성.
- 라벨 정리: 지도 모음 안내문에 `지도 체크`(왼쪽 네모)와 `♡ 내 장소`(저장함) 구분 설명, 저장함 빈 상태 문구에 지도 모음 `♡ 내 장소` 안내 추가.
- 파일: `src/map-lists.js`(`allMapItems`·`myPlaceItems`·`buildMyPlacesCsv`·`progressLabel` 변경) · `src/app.js` · `index.html` · `styles.css`(`.my-place-btn` 44px·`.maps-csv-mine`) · `tests/my-places-maps.test.js`(신규 4) · `tests/map-lists.test.js`(진행률 라벨 기대값 1건 갱신) · `AGENTS.md`/`CLAUDE.md`/`README.md`(테스트 67개·내 장소 반영)

### 3) 검증
- 단위·정적 **67/67 PASS**: 899곳 id 1:1·문서 순서·중복/없는 id 무시 · 지도 모음↔저장함 양방향 토글 시뮬레이션 · CSV BOM/헤더/행/따옴표 이스케이프 · UI 배선(`data-action="toggle-save"`·같은 `SAVED_KEY`만 사용·상호 배타·`updateMyPlacesUi`·44px).
- 로컬·라이브 Playwright `/workspace/_scratch/georeusam_maps_myplaces_verify.py` **PASS · 14 checks · 0 failures**:
  - 새 컨텍스트 `저장함 0곳`·`내 장소 (0)`·빈 상태 문구·CSV 비활성 → 지도 체크 2곳(`지도 체크 2 / 354`) → 서울 가겐·밍글스 `내 장소` 저장 → `내 장소 (2)` → 필터 2행 + 네이버지도 링크·해제 버튼 → 권역 왕복 → 내 장소 CSV 다운로드(`거르삼_내_장소_2곳.csv`, BOM, 헤더+2행) → `저장함` 탭에 정확히 밍글스·가겐(최신순) → 새로고침 유지(배지 2·지도 체크 2/354 유지) → 저장함에서 1곳 삭제 → 지도 모음 `내 장소 (1)`·밍글스 버튼 해제로 즉시 동기화 → 필터에서 마지막 1곳 해제 → 빈 상태 → 전체 목록 저장(♡)·상세 시트 저장 → 지도 모음 `내 장소 (2)` 동기화.
  - 별도 새 컨텍스트: 저장함 0곳·내 장소 (0)·눌린 버튼 0 (격리 확인).
  - 390 다크 · PC 1280: 가로 스크롤 0 · 콘솔/페이지 에러 0 · 평문 이메일 0건 · `robots.txt`/`privacy.html`/`guide.html` 무변경.
- 라이브 `https://rjfm3.choiyongho.kr/` Pages 반영 확인 후 `MODE=live` 재검증 PASS.
- 스크린샷: `/workspace/screenshots/georeusam-maps/my-places-maps-mobile-390.png` · `/workspace/screenshots/georeusam-maps/my-places-saved-mobile-390.png` (+ `live/` 폴더에 필터 화면·390 다크·1280 PC)

### 4) 한계
- 지도 모음 행이 이름·요약·`내 장소` 버튼 3줄이 되어 기존(약 58px)보다 높다(약 107px). 40곳씩 `더 보기`는 그대로.
- `내 장소만 CSV로 받기`는 검색어로 좁힌 결과가 아니라 저장한 내 장소 전체를 내려받는다.
- 기존 지도 체크 진행률 문구를 `N / M 저장함` → `지도 체크 N / M`으로 바꿨다 — 옛 문구를 기대값으로 둔 스크래치 스크립트(`georeusam_maps_verify.py`)는 진행률 문구 18건만 실패(기능 실패 0).
- Playwright Chromium으로만 검증(실기기 iOS Safari 미검증).

---

## 📈 SEO 보강 — canonical · OG/Twitter 카드 · JSON-LD · sitemap lastmod (2026-12-31 · `georeusam-final`)

> 기존 기능·레이아웃·디자인 변경 없음 (head의 메타·구조화 데이터와 정적 파일만 추가)
> 테스트 `/workspace/.local/bin/node --test tests/*.test.js` **63/63 PASS** · 라이브 https://rjfm3.choiyongho.kr/ 반영 확인

- `index.html` `<head>`: `<link rel="canonical" href="https://rjfm3.choiyongho.kr/">` · `meta[name=robots]` · `meta[name=keywords]` 추가
- OG/Twitter: `og:site_name`·`og:locale`·`og:image`(`/og.png`, 1200×630)·`og:image:type/width/height/alt` · `twitter:card=summary_large_image`·`twitter:title/description/image/image:alt` 보강
- `og.png` 신규 (1200×630, 검/크림 모노크롬 — 기존 `og:title`/`og:description` 문구 유지)
- JSON-LD `WebSite` + `WebApplication` (`@graph`, 한국어 설명 · 전국 899곳 검증 맛집 큐레이션 · 무료 · `inLanguage: ko-KR`)
- `sitemap.xml`에 `<lastmod>2026-12-31</lastmod>` 추가 · `robots.txt`(Google-Extended Allow · Sitemap) 무변경 유지
- `tests/ui-static.test.js`: 외부 리소스 금지 검사에서 canonical 링크만 예외 처리 + canonical/lastmod/JSON-LD 회귀 검사 2건 추가

---

## 🗺️ 권역별 네이버지도 모음 탭 — 8권역 899곳 · 저장 체크 · CSV 다운로드 (2026-12-30 · `georeusam-final`)

> 커밋 `3de96f8` (코드·데이터·테스트) → 이 AUDIT_LOG 커밋 · 라이브 https://rjfm3.choiyongho.kr/ 자동 배포 완료
> 테스트 `/workspace/.local/bin/node --test tests/*.test.js` **63/63 PASS** · Playwright 로컬·라이브 **0 failures**

### 1) 추가한 것
- 하단 탭 4번째 **`지도 모음`** (`#tabMaps` → `#mapsView`) — 기존 검흰/크림 토큰만 사용, 탭 56px · 모든 터치 타깃 44px↑
- 8개 권역 가로 스크롤 칩(권역별 개수 포함) + `899곳` 표시
- 각 행: 저장 체크 토글(44px) · 이름 · 세부지역/카테고리 · `장소`(placeId 직통)/`검색` 배지 · `네이버지도 ↗` (`target="_blank"` · `rel="noopener noreferrer"`)
- 진행률 `N / M 저장함` + 진행 바 — `localStorage` 키 `georeusam-map-checked` (기기별 저장, 새로고침해도 유지)
- 검색(이름·세부지역·시도·음식) · `저장 안 한 곳만` 토글 · 40곳씩 더 보기
- `지도 목록 파일 받기 (CSV)` → `data/georeusam-naver-maps.csv` (UTF-8 BOM · 7열 · 899행 · 114,701 B)
- 데이터 `data/georeusam-naver-maps.json` (175,225 B) — `restaurants.json` 899곳과 id·이름·지역·세부지역·음식·URL 1:1 일치 확인(테스트가 검사)
- 파일: `src/map-lists.js` (순수 로직) · `tests/map-lists.test.js` (4 tests) · 데이터 로드 실패 시 `지도 목록을 불러오지 못했어요.` + `다시 불러오기`

### 2) 권역별 개수 (총 899곳 · 장소 645 · 검색 254)

| 권역 | 전체 | 장소(placeId) | 검색 |
|---|---:|---:|---:|
| 서울 | 354 | 242 | 112 |
| 부산 | 140 | 112 | 28 |
| 충청·대전·세종 | 110 | 96 | 14 |
| 전라·광주 | 103 | 71 | 32 |
| 제주 | 55 | 36 | 19 |
| 경상·대구·울산 | 51 | 37 | 14 |
| 경기·인천 | 49 | 32 | 17 |
| 강원 | 37 | 19 | 18 |

### 3) 검증
- 단위·정적 테스트 **63/63 PASS** (기존 59 + 지도 모음 4): 데이터 1:1 대조 · CSV BOM/헤더/899행 · 순수 로직 · UI/스타일 요구사항
- 로컬 Playwright `/workspace/_scratch/georeusam_maps_verify.py` PASS · 390 light/dark + 375 light + 430 dark: 권역 칩 8개·개수, 기본 서울 `0 / 354 저장함`, 강원 37곳 `0 / 37 저장함`, 저장 체크 2곳 → `2 / 37 저장함`, 새로고침 뒤 유지, `저장 안 한 곳만` 35곳, 검색 `국수`/빈 결과, CSV 클릭 다운로드 파일명 `거르삼_네이버지도_모음_899곳.csv`·BOM·900행, CSV HTTP 200, 데이터 차단 → 오류 → `다시 불러오기` 복구, 가로 overflow 0, 콘솔/페이지 에러 0
- 라이브 Playwright `MODE=live`(https://rjfm3.choiyongho.kr/) **PASS · 0 failures** · 라이브 `data/georeusam-naver-maps.json` 200 (175,225 B) · `.csv` 200 (`text/csv; charset=utf-8`, 114,701 B)
- 스크린샷: `/workspace/screenshots/georeusam-maps/live/` (390 light 01~05 · 390 dark 01~04 · 375 · 430) · 로컬분 `/workspace/screenshots/georeusam-maps/local/`

### 4) 한계
- 지도 목록은 `restaurants.json`과 별도 파일(`georeusam-naver-maps.json`)을 탭을 열 때 1회 불러온다 — 실패 시 안내 + 다시 불러오기(검증됨).
- 링크는 2026-12-28 조사분 그대로이며 개별 장소의 영업 상태를 새로 확인하지 않았다(검색 링크 254곳은 placeId 미확보로 이름·지역 검색 결과로 열림).
- 기존 서비스(`/workspace/_scratch/georeusam_verify.py`)는 2026-12-26 리뷰/문의 개편 이전 기대값(리뷰 요약·이메일 평문)으로 인해 리뷰 관련 24건만 실패 — 이번 변경과 무관(나머지 흐름은 통과).

---

## 🛡️ polish-hub-and-fix-georeusam — 로딩 실패(`0곳`) 실측 점검 · 타임아웃·폴백 버튼·도메인 교정 (2026-12-26 · `polish-hub-and-fix-georeusam` 브랜치, `georeusam-final`·`main` 미변경)

> 브랜치: `georeusam-final`(`4d9fa31`)에서 분기한 `polish-hub-and-fix-georeusam` (origin에 푸시) · 코드 변경 `f2c3747` · 이 AUDIT_LOG 커밋이 마지막
> 테스트: `/workspace/.local/bin/node --test tests/*.test.js` **59/59 PASS** · `node --check` OK · 로컬 Playwright **84/84 PASS**

### 1) `0곳` 버그 — 라이브 실측 결과와 정확한 원인

**실측(2026-12-26 저녁, Playwright 390×844 · curl)**
- `https://rjfm3.choiyongho.kr/` → HTTP 200, 콘솔 에러 0 · 홈 안내 `서울에서 엄선된 식당 354곳` · `3곳 추천받기`→카드 3장 · `전체 목록`→**`899곳`**, 목록 안 `0곳` 0건.
- `https://choiyongho-git.github.io/top3-eats/` → **301 → `https://rjfm3.choiyongho.kr/`** → 같은 정상 화면(899곳).
- `data/restaurants.json` HTTP 200 (1,721,281 B) · `src/fallback-data.js` 200 · `src/app.js` 200.
- `fetch('data/restaurants.json')` **차단(abort)** → **폴백 150곳(서울 111곳)**·안내 배너·카드 3장·목록 150곳. **404 응답**도 동일 폴백. **데이터+폴백 모두 차단** → 에러 화면 + `원인: … 폴백 …` 문구, `0곳` 문구 없음, 목록 탭 가드 동작.
- 폴백에서 `0곳` 문자열은 비활성 지역 `<option>`의 의도된 `(0곳 · 준비 중)` 12건에만 등장 — 화면에 `0곳` 오류 값은 없음.

**결론**: 제보된 `0곳` 오류는 현재 라이브에서 **재현되지 않는다**. 2단계(`4bf9f23`) 수정이 이미 `georeusam-final`에 들어가 있다.
**원인(기록 확정)**: ① `fetch('data/restaurants.json')`가 한 번이라도 실패하면 catch가 에러 화면만 띄우고 `state.restaurants=[]`로 남김 ② `#listCount` 초기값이 `0곳`이고 하단 탭은 눌리므로 `전체 목록` 탭 → `renderList()`가 `0곳`을 렌더 ③ v2 코드의 `cache:'no-store'`가 매 방문 1.9MB를 강제 재다운로드 ④ 실패 원인·재시도·폴백 없음. **Vite 등 빌드 도구 없음 → `base`/`public/` 이슈 아님**. 경로 점검: `index.html`의 `styles.css`·`favicon.svg`·`src/app.js`는 상대경로, `fetch('data/restaurants.json')`는 문서 URL 기준 상대경로, `import('./fallback-data.js')`는 모듈 URL 기준 → 루트(`/`)·서브패스(`/top3-eats/`) 모두 동작(로컬 서브패스 Playwright로도 확인).

### 2) 이번 브랜치에서 추가로 막은 취약점

| 발견 | 수정 |
|---|---|
| **타임아웃 없음** — 연결이 응답 헤더 없이 멈추면 `검증된 식당을 불러오는 중…`에서 영원히 못 빠져나옴 | `fetchRestaurants()`에 `AbortController` 타임아웃: **응답 헤더 7초**(`FETCH_HEADERS_TIMEOUT_MS`) · **본문 15초**(`FETCH_BODY_TIMEOUT_MS`) · 3회 재시도 후 폴백. 타임아웃 사유는 `응답 시간 초과`로 표시. Playwright 멈춘 연결 모의 → 약 22초 뒤 폴백 홈(서울 111곳) 전환 확인 |
| **폴백 안내에 다시 불러오기 버튼이 없었음** — 문구는 `다시 불러오기를 누르면…`인데 그 버튼(`#retryBtn`)은 `#errorState` 안에 있어 폴백 상태에선 보이지 않음 | `#offlineNote` 안에 `#offlineNoteText` + **`#offlineRetry`(`다시 불러오기`, 44px↑)** 추가 → 누르면 `loadData()` → 차단 해제 후 **전체 899곳 복구** 확인. `loadData()` 시작 시 안내 배너 숨김 · `.offline-note[hidden]{display:none}` |
| `sitemap.xml` `<loc>`가 옛 `https://choiyongho-git.github.io/top3-eats/` | **`https://rjfm3.choiyongho.kr/`** 로 교정 (`robots.txt` Sitemap과 일치). `tests/ui-static.test.js` 갱신 |
| `index.html` `og:url`도 옛 github.io 주소 | **`https://rjfm3.choiyongho.kr/`** 로 교정 |

### 3) 검증 기록
- 단위·정적 테스트 59/59 PASS · `node --check src/app.js`·`src/select-top3.js` OK (ui-static에 타임아웃·offlineRetry·sitemap/og:url 검사 추가)
- 로컬 Playwright 84/84 PASS: 정상 로드 `375/390/430 × light/dark` + `1280` · 서브패스 `/top3-eats/` · 가로 overflow 0 · 콘솔/페이지 에러 0 · 터치 44px↑ · **abort 폴백 → 재시도 복구** · **404 폴백** · **둘 다 차단 → 원인 표시 + 0곳 없음** · **멈춘 연결 타임아웃 폴백**
- 스크린샷: `/workspace/screenshots/polish-hub-georeusam/georeusam-390-fallback.png`(abort 폴백 + 다시 불러오기 버튼) · `georeusam-390-light.png` · `georeusam-390-error.png`
- 리포트: `/workspace/_scratch/polish/georeusam_local_report.json` · 라이브 실측 `/workspace/_scratch/polish/live_georeusam_report.json`
- 라이브 사이트(`georeusam-final` 배포분)는 이번에도 정상(899곳) — 이 브랜치 변경은 **아직 라이브 미반영**(프리뷰/머지 대기).

### 4) 커밋 · 복구
- `f2c3747` 🛡️ 거르삼: 로딩 타임아웃(헤더 7s·본문 15s) + 폴백 안내 다시 불러오기 버튼 · sitemap/og:url rjfm3 도메인 교정 → `AUDIT_LOG` 기록 커밋(이 커밋)
- `georeusam-final`·`main` 모두 그대로(변경/머지/푸시 없음).
```bash
cd /workspace/top3-eats
git checkout georeusam-final            # 현재 라이브 브랜치로 복구 (그대로 유지됨)
git checkout main                      # 초기 빈 커밋 앵커 (손대지 않음)
git checkout polish-hub-and-fix-georeusam && git log --oneline -3
```

---

> 저장소: `choiyongho-git/top3-eats` · **라이브 브랜치: `georeusam-final`** (GitHub Pages `/` + 커스텀 도메인 `rjfm3.choiyongho.kr`, HTTPS 강제) · 기반: `redesign-top3-v2` · `main`은 초기 빈 커밋만 유지(수정 금지)
> 라이브: **https://rjfm3.choiyongho.kr/** · https://choiyongho-git.github.io/top3-eats/ (→ 커스텀 도메인으로 301) · 2026-12-26 제품명 **거르삼** 최종 전환.

---

## 🤖 robots.txt — Google-Extended 허용 · Sitemap 도메인 교정 (georeusam-final, 2026-12-26)

- `robots.txt`에 `User-agent: Google-Extended` / `Allow: /` 블록 추가, `Sitemap` URL을 `https://choiyongho-git.github.io/top3-eats/sitemap.xml` → **`https://rjfm3.choiyongho.kr/sitemap.xml`**로 교정(용호님 승인 · 다른 코드·`sitemap.xml`은 그대로) — 라이브 `https://rjfm3.choiyongho.kr/robots.txt` HTTP 200 · `Google-Extended` 포함 확인.

---

## ✨ 6단계 — 히어로 위계 개편: `거르삼` 크게 · 뜻풀이 1줄 · 기존 문구는 작은 서브 카피 (georeusam-final, 2026-12-26)

- 요청: “광고 체험단 없이 저거 문구는 크기 줄이고 거르삼을 크게 만들어 그 풀이를 써”
- `index.html` 히어로:
  - `h1#heroTitle` → **`거르삼`** (기존 `광고·체험단 다 거르고,<br>실패 없는 3곳만.` 자리 교체)
  - 바로 아래 뜻풀이 1줄 `.hero-tagline` → **`거르고, 또 거른 세 곳`** (거르다 + 삼(三·세 곳) 풀이)
  - 기존 문구는 삭제하지 않고 `.hero-sub` 작은 서브 카피로 축소: **`광고·체험단 다 거르고, 실패 없는 3곳만.`**
  - 중복되던 히어로 eyebrow(`광고 없이, 거른 3곳`) 제거 · 상단 워드마크 보조문구(`거른 맛집 3곳`) 제거 → 헤더는 `거르삼`만
  - `.lede` · picker · 빠른 필터 · 리뷰/문의 · 데이터 · `CNAME` 등 나머지 그대로
- `styles.css`:
  - `.hero h1` `clamp(34px, 9.4vw, 48px)` → **`clamp(56px, 16vw, 76px)`** (375px=60 · 390px=62.4 · 430px=68.8 · 820px=76px), line-height 1
  - `.hero-tagline` `clamp(18px, 5vw, 22px)` / 700 · `.hero-sub` 13px `--ink-3`
  - 미사용 `.wordmark .wordmark-sub` 규칙 제거
- `tests/ui-static.test.js` 거르삼 브랜딩 테스트를 새 위계에 맞게 갱신(h1=`거르삼` · 풀이 1줄 · 서브 카피 13px · h1 ≥ 50px · h1 > 풀이 > 서브 크기) — **59개 전원 통과**
- 로컬 Playwright(375·390·430 × light/dark + 820 데스크톱): h1 60/62.4/68.8/76px · 풀이 18.75~21.5px · 서브 13px 위계 확인, CTA(`3곳 추천받기`) 첫 화면 안(390: y 437~493 < 844), 가로 오버플로 0, 콘솔/페이지 에러 0, `3곳 추천` 카드 3장 · 목록 탭 · 리뷰/문의 섹션 정상. 스크린샷 `/workspace/screenshots/georeusam-hero/local-*.png`
- **라이브 검증** (`https://rjfm3.choiyongho.kr/`, 커밋 `efba1c9` 배포 후 · 375·390·430 × light/dark + 820 데스크톱, 모두 PASS): 라이브 `index.html`에 `<h1 id="heroTitle">거르삼</h1>` · `.hero-tagline` · `.hero-sub` · `styles.css` `.hero h1 clamp(56px, 16vw, 76px)` 반영 확인 · `CNAME` = `rjfm3.choiyongho.kr` 그대로 · h1 62.4px(390) / 풀이 19.5px / 서브 13px · CTA 첫 화면 안(390: bottom 493 < 844) · 가로 오버플로 0 · 콘솔/페이지 에러 0 · 카드 3장·목록 탭·리뷰/문의 정상. 스크린샷 `/workspace/screenshots/georeusam-hero/live-390-light.png` · `live-390-dark.png` (등 live-*.png), 리포트 `/workspace/_scratch/georeusam_hero/live_report.json`

---

## 🏁 거르삼 최종 요약 (2026-12-26, `georeusam-final` · 라이브)

### 1) `0곳` 로딩 실패 — 정확한 원인과 수정
- **실측**: 당시 라이브(GitHub Pages `redesign-top3`)는 HTTP 200, `data/restaurants.json` 200(raw 1,889,166 B · gzip 249,650 B), Playwright에서 서울 355곳 정상 로드 — 서버·경로 자체의 지속 장애는 없었다(빌드 `built`, `b970f55`).
- **원인**: ① `fetch('data/restaurants.json')`가 한 번이라도 실패하면 catch가 에러 화면만 띄우고 `state.restaurants=[]`로 남김 ② `#listCount` 초기값이 `0곳`이고 하단 탭은 눌리므로 `전체 목록` 탭 → `renderList()`가 **`0곳`** 을 렌더 ③ v2 코드의 `fetch(..., { cache: 'no-store' })`가 매 방문 1.9MB 원본을 강제 재다운로드 ④ 실패 원인 표시·자동 재시도·폴백 없음. (Vite 등 빌드 도구 없음 → `base`/`public/` 이슈 해당 없음. `data/restaurants.json` 상대경로는 루트 `/`·서브패스 `/top3-eats/` 모두 동작.)
- **수정**: `fetchRestaurants()` 3회 재시도(250/500ms) + `cache:'no-store'` 제거 → 실패 시 정적 폴백 번들 `src/fallback-data.js`(상위 150곳, 동적 import, 정상 로드 땐 미전송) → 둘 다 실패 시 `#errorDetail`에 원인 표시 + `switchTab()` 가드로 빈 상태 목록 탭 차단. 로컬에서 데이터 차단 → 폴백 150곳(서울 111곳)·Top3 3장·안내 배너, 데이터+폴백 모두 차단 → 원인 문구·`0곳` 미출력 확인.

### 2) 실제 로드 식당 수 · 분포 · 교정 세부지역
- **총 899곳** (라이브 `meta.count` 899 · `restaurants.length` 899 · 2026-12-26).
- **17개 시·도**: 서울 **354** · 부산 **140** · 전북 63 · 제주 55 · 충남 42 · 세종 41 · 강원 37 · 경기 37 · 전남 **31** · 경북 20 · 충북 **14** · 대전 13 · 대구 13 · 인천 12 · 경남 12 · 광주 **9** · 울산 6.
- **교정(30건)**: 서울 동명이인 오매칭 10곳을 서울 실제 주소로 복원(태극당·주옥·한식공간·소울다이닝·무궁화·계월곰탕·정육면체·묘미·떼레노·오통영) · 담미옥→부산 중구, 종가집식당→충북 보은군, 트웰브키친→대구 수성구 주소 복원, 영읍식광→광주 광산구 · 세종 `603동/1419동/601동`→`나성동/새롬동/나성동` · 서울 area 공란 13곳 → 실제 자치구+주소.
- **서울 세부지역(20개, 모두 25개 자치구 안)**: 강남구 112 · 중구 49 · 종로구 45 · 마포구 34 · 용산구 33 · 서초구 21 · 영등포구 15 · 송파구 12 · 성동구 11 · 서대문구 5 · 강서구 3 · 광진구 3 · 성북구 2 · 중랑구 2 · 도봉구 2 · 양천구 1 · 강동구 1 · 동대문구 1 · 은평구 1 · 동작구 1. (`남해군·대구·제주시·유성구·동구·통영시` **0**)
- **세종**: 세종시 11(행정동 미확인 잠정) · 연서면 5 · 조치원읍 5 · 금남면 4 · 연동면 3 · 부강면 3 · 고운동 2 · 장군면 2 · 나성동 2 · 소정면 1 · 연기면 1 · 전동면 1 · 새롬동 1 — `NNN동` **0**.
- **전남**: 여수시 7 · 목포시 6 · 광양시 3 · 강진군 2 · 나주시 2 · 담양군 2 · 순천시 2 · 그 외 1곳씩 — `광산구` **0**.
- 테스트 **59개 전원 통과** (17개 시·도 허용 area·NNN동 금지·region↔address 일치·meta.subRegions·로딩 안전망·거르삼 브랜딩·리뷰/문의 등).

### 3) 최적화 전/후 용량
| 항목 | 전 (adbc3c7) | 후 (georeusam-final) | 변화 |
| --- | --- | --- | --- |
| 사이트 전체(`.git` 제외) | 2,425,166 B (2.42 MB) | **2,277,170 B (2.28 MB)** | −147,996 B (−6.1%) |
| 정상 로드 시 받는 파일 합(index+css+JS+data) | 2,269,887 B | **1,830,371 B** | **−439,516 B (−19.4%)** |
| `data/restaurants.json` raw | 2,177,685 B | **1,721,281 B** | **−456,404 B (−21.0%)** |
| `data/restaurants.json` gzip | 249,631 B | **233,416 B** | −16,215 B (−6.5%) |
| `src/app.js` / `select-top3.js` | 37,523 / 16,497 B | 45,153 / 16,713 B | 리뷰·문의·안전망 추가(+7.8KB) |
| `styles.css` | 26,070 B | 30,657 B | 칩·기준 그리드·리뷰 CSS |
| `index.html` | 12,112 B | 16,567 B | 리뷰/문의·칩 마크업 |
| `src/fallback-data.js`(신규, 실패 시에만) | – | 278,193 B (gzip 48,991 B) | 오프라인 폴백 150곳 |
| `favicon.svg` | 269 B | 291 B | `거` |

### 4) 단계별 커밋 · 라이브 전환 · 복구
| 단계 | 브랜치 | 커밋 |
| --- | --- | --- |
| 0단계 — 17개 시·도 세부지역 오분류 전수 교정(30건)+테스트 5개 | `redesign-top3-v2` | `adbc3c7` |
| 1단계 — 기준선 측정 기록 | `georeusam-final` | `60873b9` |
| 2단계 — `0곳` 로딩 실패 수정 + minify | 〃 | `4bf9f23` |
| 3단계 — `거르삼` 브랜딩 통일 | 〃 | `50a2fa0` |
| 4단계 — UI 단순화 · 리뷰/관리자 문의 | 〃 | `751afc7` |
| CNAME `rjfm3.choiyongho.kr` | 〃 | `75dff18` |
| 5단계 — 최종 요약·검증 기록 | 〃 | 이 커밋 |

- **GitHub Pages**: source `georeusam-final` `/`, custom domain `rjfm3.choiyongho.kr`(DNS check successful), TLS cert `approved`, **`https_enforced: true`**. `https://choiyongho-git.github.io/top3-eats/` 301 → 커스텀 도메인, 상대경로라 두 주소 모두 정상.
- **라이브 Playwright 검증**(375·390·430 × light·dark = 6회 × 2 도메인, 모두 **PASS**): `거르삼` 헤더·타이틀 · `서울에서 엄선된 식당 354곳` · Top 3 카드 3장 · 서울 자치구 20개만(남해군·대구·제주시·유성구·동구·통영시 0) · 세종 NNN동 0 · 전남 광산구 0 · 전체 목록 899곳/초기 24 → 더 보기 48 · 필터 더보기 열림 · 교차검증 2+ 121곳·캐치테이블 14곳 · 리뷰 저장/삭제 · 관리자 이메일 복사·토스트 · 콘솔/페이지 에러 0 · 가로 오버플로 0 · **`0곳` 오류 0건**.
- **스크린샷**: `/workspace/screenshots/georeusam/live/` (24장) · `/workspace/screenshots/georeusam/local/` (24장) · 리포트 `/workspace/_scratch/georeusam_{local,live_custom,live_githubio}_report.json`.
- **복구 방법**
```bash
cd /workspace/top3-eats
git checkout main                    # 초기 빈 커밋 앵커(작업물 없음·손대지 않음)
git checkout georeusam-final         # 현재 라이브 브랜치 (거르삼)
git log --oneline -8                 # 단계별 커밋 확인 (75dff18 ← 751afc7 ← 50a2fa0 ← 4bf9f23 ← 60873b9 ← adbc3c7)
git checkout redesign-top3-v2        # 0단계 교정까지 (DIT 시점)
git checkout redesign-top3           # 구 v3 (Pages 미연결)
# Pages 되돌리기: GitHub Settings → Pages → Branch를 되돌릴 브랜치로 변경 · Custom domain 제거 시 rjfm3 해제
```

### 5) 용호님이 직접 검수할 항목
- **엄선 기준 문구 4구분**: `교차 검증 2+` / `전문가·가이드` / `공공 인증` / `방송·트렌드` (목록 탭·상세 시트). 문구가 실제 데이터 규칙과 맞는지 한 번 봐 주세요.
- **연도 표기**: `코릿(KOREAT) 2017` **37곳**, `블루리본 서베이 2027` **110곳**(2026-10 출간 차기 연도판), `블루리본 2026` 222곳, 블루리본 2025 이전 125곳, `미쉐린 가이드 서울 2020~2023` 21곳, 다이닝코드 2026 36곳 · 식신 2026 23곳 · 캐치테이블 2025 14곳 · 네이버 예약 2024 7곳 — 상세 표는 4단계 절 참고.
- **유사 매칭 10곳**(동명이인 오매칭 12건은 0단계에서 교정): 덕인집→덕인홍어집 · 전통식당→전주전통식당 · 수아빈로스터리카페→로스터리카페 수아빈 · 아티스트 베이커리→아티스트베이커리 안국 · 제주 자매국수→자매국수 · 빕스 은평롯데점→빕스 은평점 · 오가네전복설렁탕→오가네전복설렁탕 서귀포본점 · 소코 바→소코 · 광양불고기금목서→금목서 광양불고기 (+섬모라→섬모라빌(주택)은 제외).
- **서울 복원 10곳의 현 영업 여부**: 주옥(더 플라자)·한식공간·묘미·정육면체·떼레노는 공개 페이지에 폐점·휴업·이전 표기가 있어 과거 인증(tier1-historical)으로만 유지 — 삭제할지 판단 필요.
- **세종 `세종시` 11곳**: 행정동 미확인이라 잠정 유지(추정 금지).
- **데이터 0곳 시·도**: 없음(최소 울산 6곳).
- **리뷰 저장**: 현재 브라우저 `localStorage['georeusam-reviews']`(기기별) + `mailto:cyh050404@naver.com` 수동 발송만 지원(서버 DB 없음).

---

## 🧼 4단계 — UI 단순화 · 초기 렌더링 경량화 · 리뷰/관리자 문의 (georeusam-final, 2026-12-26)

### UI 단순화
- **탭 Lazy Render**: 첫 진입에는 홈(지역·상황 선택 → Top 3)만 그린다. `전체 목록`은 목록 탭을 눌렀을 때, `저장함`은 저장함 탭을 눌렀을 때, 결과 카드는 `3곳 추천받기`를 눌렀을 때만 렌더한다(다른 탭 DOM은 비어 있음).
- **전체 목록 인증 필터칩**: 14개 select → 기본 노출 **4개**(`전체` · `교차검증 2+` · `미쉐린·블루리본` · `백년가게`) + **`필터 더보기 ▾`** 토글(`#listAwardMore`, 기본 hidden) 안에 세부 11개(미쉐린·빕 구르망 / 블루리본 / 캐치테이블 / 식신 / 다이닝코드 / 코릿 / 네이버 예약 / 아시아 50 베스트 / 흑백요리사 / 지자체 공인 / 방송·유튜브). `matchesAward('guide')` 추가.
- **목록 더 보기**: `LIST_PAGE` 60 → **24**. 처음 24곳만 렌더, `더 보기` 버튼으로 24곳씩 추가.
- **0곳 지역 처리**: `ALL_SIDO` 17개 기준으로 지역 드롭다운·지역 선택 시트를 만들고, 데이터가 0곳인 시·도는 `<option disabled>` / 비활성 칩(`준비 중`)으로 표시(현재 17개 모두 1곳 이상 → 비활성 0개).
- **엄선 기준 4구분**: `교차 검증 2+` / `전문가·가이드` / `공공 인증` / `방송·트렌드` 카드 그리드로 정리(목록 탭 + 상세 시트).
- 목록 카운트 초기값 `0곳` → `—`(로딩 전 오해 방지). 미사용 CSS 없음(정적 검사 결과 미사용 클래스 0).

### 리뷰 · 관리자 문의 (하단 접이식, 기본 닫힘)
- **리뷰** (`<details id="reviewDetails">`): 별점 1~5 선택(44px)·닉네임(선택)·한줄 리뷰(최대 120자)·`리뷰 저장` → `localStorage['georeusam-reviews']` 저장. 평균 별점·개수·최신순 목록, 각 리뷰 `삭제`(본인 기기 저장분), `메일로 보내기`(mailto). 안내: “현재는 이 기기에 저장되며, 관리자에게 메일로도 보낼 수 있어요”.
- **관리자 문의** (`<details id="contactDetails">`): `cyh050404@naver.com` · `주소 복사`(클립보드 복사 + 토스트 “관리자 이메일 주소를 복사했어요”) · `메일 보내기`(`mailto:cyh050404@naver.com`).
- 모바일 입력칸 `.text-input` 16px(iOS 확대 방지) · 별점/삭제/접이식 터치 타깃 44px 이상.

### 테스트 (56 → **59개**, 전원 통과)
- 목록 칩 4+더보기·24곳 페이지·0곳 지역 disabled·4구분 문구·거르삼 헤더/타이틀/og/히어로·리뷰/문의 섹션 정적 검사 추가.

### 자체 검증 (로컬 Playwright 375·390·430 × light·dark, 6회)
- `거르삼` 헤더 · `거르삼 — 광고 없이 거른 맛집 3곳` 타이틀 · `서울에서 엄선된 식당 354곳` · Top 3 카드 3장
- 서울 세부지역 20개 모두 25개 자치구 안(남해군·대구·제주시·유성구·동구·통영시 0) · 세종 NNN동 0 · 전남 광산구 0
- 전체 목록 `899곳` · 초기 24개 → `더 보기` 48개 · `필터 더보기` 열림/aria-expanded · `교차검증 2+`/캐치테이블 필터 동작
- 리뷰 저장(평균 ★ 4.0 · 1개, localStorage) → 삭제(0개) · 관리자 이메일 복사 → 클립보드 `cyh050404@naver.com` + 토스트 · mailto 링크
- 콘솔/페이지 에러 0 · 가로 오버플로 0. 스크린샷 24장: `/workspace/screenshots/georeusam/local/`

### 🧑‍⚖️ 용호님이 직접 검수할 목록 (오래된·미래 연도 표기 등)
| 항목 | 식당 수 | 출처·표기 | 근거(확인한 공개 출처) |
| --- | --- | --- | --- |
| **코릿(KOREAT) 2017** | 37곳 | `코릿(KOREAT) 2017` (2017년 명단) | foodnews.co.kr 기사(2017 전국 TOP 50·제주 TOP 30) — 9년 전 연도. 현 영업 여부는 네이버지도 공개 페이지로 확인한 곳만 유지 |
| **블루리본 2027 서울** | 110곳 | `블루리본 서베이 2027` (2027년판, 2026-10 발행) | bluer.co.kr 공식 매거진 674·675·677·678·680 (2026-10 공개) — “2027 서울”은 2026년 10월 출간된 차기 연도판 명칭 |
| 블루리본 2026 전국 | 222곳 | `블루리본 서베이 2026` | bluer.co.kr 매거진 634·635·637·638·639·577 등 (2026-05 공개) |
| 블루리본 2025 이전 | 125곳 | `블루리본 서베이 2025/2024/2023` | 매거진 471·524·402·344 등 과거 명단 |
| 미쉐린 가이드 서울 2020~2023 | 21곳 | `미쉐린 가이드 서울 2020~2023` | 미쉐린 공개 기사(2020~2024 빕 구르망·스타 명단) — 과거 인증 |
| 다이닝코드 2026 · 식신 2026 · 캐치테이블 2025 · 네이버 예약 2024 | 36 · 23 · 14 · 7곳 | 각 플랫폼 명단 연도 | 보도·공개 랭킹 페이지 |
| 데이터 0곳인 시·도 | 없음 | 17개 시·도 모두 5곳 이상 (최소 울산 6곳) | `meta.byRegion` |
| 유사 매칭 10건 | 10곳 | fuzzy matchScore<1 (덕인집→덕인홍어집 등) | 이전 v2 AUDIT_LOG “검수 필요 데이터” 참고 — 동명이인 오매칭 12건은 0단계에서 교정 |
| 세종 `세종시` 11곳 | 11곳 | 행정동 미확인(추정 금지 원칙으로 `세종시` 유지) | 추후 확인 시 읍·면·동으로 보강 |

## 🏷️ 3단계 — `거르삼` 브랜딩 통일 (georeusam-final, 2026-12-26)

- 헤더/로고: **`거르삼`** (`wordmark` + 보조 문구 `거른 맛집 3곳`)
- `<title>` · `og:title`: **`거르삼 — 광고 없이 거른 맛집 3곳`**
- 히어로 카피: **`광고·체험단 다 거르고, 실패 없는 3곳만.`** (eyebrow `광고 없이, 거른 3곳`)
- `og:description`: **`로그인·광고 없이 지역만 고르세요. 미쉐린·블루리본·백년가게·주요 방송이 겹치는 검증된 식당 3곳만 10초 만에 뽑아드립니다.`**
- `meta description` · `lede`: 4개 검증 구분(전문가 가이드 / 공공 인증 / 방송·트렌드)이 드러나게 정리
- `favicon.svg`: `DIT` → **`거`** (모노크롬 다크 배지)
- `package.json` description · `data/restaurants.json` `meta.title` · `data/README.md` · `README.md` · `AGENTS.md` · `CLAUDE.md` · `src/select-top3.js` 헤더 주석 → **거르삼** 기준으로 정리
- 저장소 이름 `top3-eats` · GitHub Pages URL `https://choiyongho-git.github.io/top3-eats/` 는 유지(변경 금지 규칙).

## 🚑 2단계 — `0곳` 로딩 실패 완전 해결 & 데이터 경량화 (georeusam-final, 2026-12-26)

### 실측 진단
- 라이브 `https://choiyongho-git.github.io/top3-eats/` (당시 `redesign-top3` 서빙): HTML **200**, `data/restaurants.json` **200** · raw 1,889,166 B · **gzip 249,650 B**. Playwright로 열면 콘솔 에러 0건, `서울에서 엄선된 식당 355곳` 정상 표시 → **현재 라이브에서 지속 재현되는 서버·경로 오류는 없었다**(Pages build `built`, commit `b970f55`).
- 그러나 `0곳`이 나오는 경로는 재현됐다:
  1. `fetch('data/restaurants.json')`가 한 번이라도 실패하면 `loadData()` catch가 에러 화면만 띄우고 `state.restaurants = []`로 남는다.
  2. `index.html`의 `#listCount` 초기값이 **`0곳`** 이고 하단 탭바는 그대로 눌린다 → `전체 목록` 탭을 누르면 `renderList()`가 `state.restaurants`(빈 배열)로 **`0곳`** 을 렌더한다. (실패 원인 문구도 없었고, 폴백도 없었다.)
  3. v2 `app.js`는 `fetch(..., { cache: 'no-store' })`라 매 방문 1.9MB 원본을 강제로 다시 받았다 — 모바일에서 느리거나 끊기면 실패 확률이 커진다.
  4. 빌드 도구(Vite 등) 없음 → `base` 설정·`public/` 이슈는 해당 없음. `fetch` 경로 `data/restaurants.json`은 루트(`/`)와 서브패스(`/top3-eats/`) 모두에서 상대경로로 동작한다.
- 즉 **정확한 원인** = 네트워크 fetch 실패 시 (a) 원인 표시·자동 재시도·폴백이 없고 (b) 빈 상태에서도 목록 탭이 `0곳`을 렌더하는 결함.

### 수정 내역
- `fetchRestaurants()`: `fetch('data/restaurants.json')` **3회 재시도**(250ms·500ms 백오프) → `cache:'no-store'` 제거(기본 캐시 → `max-age=600` 활용).
- `loadFallbackRestaurants()`: 그래도 실패하면 정적 번들 **`src/fallback-data.js`(상위 150곳, 368KB, 동적 import — 정상 로드 때는 받지 않음)** 로 폴백. 상단에 “간편 데이터로 보여드리고 있어요” 안내(`#offlineNote`).
- 둘 다 실패하면 `#errorDetail`에 실제 원인(`원인: HTTP 503 · 폴백 …`)을 표시.
- `switchTab()`: 데이터가 비어 있으면 목록 탭을 눌러도 에러 화면을 유지 → **`0곳` 화면 원천 차단**.
- 데이터 경량화: `data/restaurants.json` **pretty(1-space) → minify**. 2,177,685 B → **1,721,295 B (−20.9%)**, gzip 249,631 → **233,354 B (−6.5%)**.

### 검증 (로컬 Playwright 390×844)
- 정상: `서울에서 엄선된 식당 354곳` · Top 3 카드 3장 · 콘솔 에러 0
- `restaurants.json` 요청 차단: 폴백 모듈 로드 → `서울에서 엄선된 식당 111곳`(150곳 중 서울), Top 3 카드 3장, 오프라인 안내 표시, 에러 0
- 데이터·폴백 모두 차단: 에러 화면 + 원인 문구 표시, 목록 탭 눌러도 `0곳` 안 나옴
- 테스트 **56개 전원 통과** (로딩 안전망 테스트 1개 추가)

## 📏 1단계 — 기준선 측정 (georeusam-final, 2026-12-26)

정적 사이트(빌드 도구 없음, Vite/`npm run build` 없음 → `python3 -m http.server` 프리뷰) — `georeusam-final` 분기 직후(= v2 + 0단계 교정 커밋 `adbc3c7`) 기준.

| 항목 | 크기 |
| --- | --- |
| 사이트 전체(`.git` 제외) | **2,425,166 B (2.42 MB)** |
| `data/restaurants.json` | **2,177,685 B (2.18 MB)** · pretty 1-space · gzip 249,631 B |
| `src/app.js` | 37,523 B (gzip 10,570 B) |
| `src/select-top3.js` | 16,497 B |
| `styles.css` | 26,070 B |
| `index.html` | 12,112 B |
| `favicon.svg` | 269 B |

- 데이터 필드별 원시 크기: `signatureMenus` 321KB · `awards` 238KB · `sources` 169KB · `officialUrls` 117KB · `summary` 76KB · `naverMapUrl` 57KB · `provenance` 45KB · `address` 45KB · `hours` 34KB … (899곳)
- minify만 해도 1,721,295 B(-20.9%)로 줄어든다.
- 라이브 응답 실측: GitHub Pages는 `restaurants.json`을 **gzip(249,650 B)** 으로 내려주지만, `app.js`가 `fetch(..., { cache: 'no-store' })`로 매 방문 전체를 다시 받고 있었다.

## 🧹 0단계 — 전국 17개 시·도 세부지역(region ↔ area) 오분류 전수 교정 (2026-12-26 · redesign-top3-v2)

용호님이 서울 선택 시 세부지역에 `남해군·대구·제주시·유성구·동구·통영시`가 섞여 나온다고 짚어 준 것을 시작으로, 899곳 전체의 `region ↔ address ↔ area`를 전수 검사해 교정했다.

### 원인
- v3 확장 때 이름으로 행정구역을 붙이다 보니 **전국 동명이인 식당의 네이버 플레이스(주소·전화·영업시간·메뉴·평점)가 서울 유명 식당에 잘못 붙은 오매칭**이 12건 있었고, `region`은 서울로 둔 채 `area`만 지방 시·군·구가 들어간 사례가 있었다.
- 세종 아파트 주소의 **동 번호(603동·1419동·601동)**가 `area`로 들어갔고, 광주 광산구 1곳이 `region: 전남`에 있었다.
- 서울 블루리본/미쉐린 신규 12곳은 `area`가 빈 문자열이었다.

### 교정 내역 (총 30건)
| 구분 | 식당 (id) | 교정 |
| --- | --- | --- |
| 서울 복원 (동명이인 오매칭) | 태극당 `taegeukdang` | 경북 영주 태극당 → **서울 중구 동호로24길 7** · 02-2279-3152 · 매일 08:00~21:00(연중무휴). 영주 주소·전화·시간·메뉴·리뷰수 제거. 출처: taegeukdang.com, visitseoul |
| 〃 | 주옥 `aw-cb932f8c` | 대구 주옥 → **서울 중구 소공로 119 더 플라자 3층** · 02-518-9393. 대구 주소·전화·시간·메뉴·평점 5.0(192) 제거. 출처: 마리끌레르·미쉐린·블루리본 |
| 〃 | 한식공간 `aw-641a024b` | 인천 송도 뷔페 '한식공간' → **서울 종로구 율곡로 83 4층** · 02-747-8104. 출처: 식신·미쉐린·블로그 |
| 〃 | 소울다이닝 `aw-313a6b22` | 경남 남해 쏠비치 → **서울 용산구 신흥로26길 35 지하 1층** · 02-318-7685 · 화~토 12:00~22:00(브레이크 15:00~18:00, 화·수 휴무) · 런치 17만/디너 27만. 출처: 블루리본 2027 3리본 공식 매거진(674) |
| 〃 | 무궁화 `aw-499d781b` | 부산 무궁화 → **서울 중구 을지로 30 롯데호텔 서울 본관 38층** · 02-317-7061 · 코스 메뉴 16만~33만. 출처: 블루리본 2025 공식 매거진(475) |
| 〃 | 계월곰탕 `aw-3628441b` | 대구 → **서울 성동구 성덕정3길 8 1층** · 0507-1362-0327 · 11:00~21:00(브레이크 15:00~17:00) · 백곰탕/홍곰탕/닭무침/닭수육 |
| 〃 | 정육면체 `aw-2757a46e` | 제주 구좌 → **서울 서대문구 연세로5다길 22-8 1층** · 070-4179-3819 (중식/우육면) |
| 〃 | 묘미 `aw-032af69b` | 대전 유성구 → **서울 종로구 율곡로 83 아라리오 스페이스 5층** · 02-515-8088 (이노베이티브 한식) |
| 〃 | 떼레노 `aw-c4dfdc63` | 대전 동구 → **서울 종로구 북촌로 69 1층** · 02-332-5525 (스페인) |
| 〃 | 오통영 `aw-3ac8a205` | 경남 통영 → **서울 강남구 선릉로158길 10 지하2층** · 02-544-2377 (미쉐린 2019 강남구 빕 구르망 명단) |
| 지방으로 이동 | 담미옥 `aw-751cd3ac` | 서울 중구 → **부산 중구** (미쉐린 서울&부산 2024 빕 구르망, 부산 중구 해관로 82-1) |
| 〃 | 종가집식당 `aw-8811b9ee` | 전남 목포시 → **충북 보은군** (충북 보은군 보은읍 삼산남로 17-2, 1984년 개업) |
| 〃 | 트웰브키친 `aw-97a94fa0` | 대구 수성구는 맞았으나 서울 강남 주소 오매칭 → **대구 수성구 무학로11길 10 1층** · 0507-1430-8035 · 이탈리안 코스 5.5만~11만 (블루리본 2026 공식 매거진 637) |
| 〃 | 영읍식광 `aw-97292c2d` | 전남 광산구 → **광주 광산구** (주소의 '전남광주' 표기를 '광주'로 정리) |
| 세종 | 뇨끼 온 떨스데이 | `603동` → **나성동** |
| 〃 | 힛유어텅 | `1419동` → **새롬동** |
| 〃 | 라운지 46 | `601동` → **나성동** |
| 서울 area 공란 13곳 | 프레드므아청담(강남구) · JL디저트바(용산구) · 경인미술관전통다원(종로구) · 곰탕랩(강남구) · 다만프레르(중구) · 뛰뚜아멍(성동구, 옛 표기 뚜뚜아멍) · 밀갸또(서초구) · 삐아프(강남구) · 스몰배치서울(강남구) · 스위트에삐(강남구) · 어니언(안국점)(종로구) · 펠트커피(청계천점)(중구) · 스틱윗미(강남구) | 블루리본 2026/2027 공식 매거진(577·677)·미쉐린 공식 페이지의 주소·전화로 area·address·phone 보강 |

### 교정 후 분포
- 서울 **354**(20개 자치구, 25개 자치구 외 0) · 부산 **140** · 전북 63 · 제주 55 · 충남 42 · 세종 41 · 강원 37 · 경기 37 · 전남 **31** · 경북 20 · 충북 **14** · 대전 13 · 대구 13 · 인천 12 · 경남 12 · 광주 **9** · 울산 6
- 서울 세부지역: 강남구 112 · 중구 49 · 종로구 45 · 마포구 34 · 용산구 33 · 서초구 21 · 영등포구 15 · 송파구 12 · 성동구 11 · 서대문구 5 · 강서구 3 · 광진구 3 · 성북구 2 · 중랑구 2 · 도봉구 2 · 양천구 1 · 강동구 1 · 동대문구 1 · 은평구 1 · 동작구 1
- 세종: 세종시 11 · 연서면 5 · 조치원읍 5 · 금남면 4 · 연동면 3 · 부강면 3 · 고운동 2 · 장군면 2 · 나성동 2 · 소정면 1 · 연기면 1 · 전동면 1 · 새롬동 1 (아파트 동 번호 0)
- 전남: 여수시 7 · 목포시 6 · 광양시 3 · 강진군 2 · 나주시 2 · 담양군 2 · 순천시 2 · 그 외 1곳씩 (광산구 0)

### 테스트 (50 → **55개**, 전원 통과)
- `17개 시·도별 area가 실제 시·군·구·읍면동 목록 안에 있다 (서울은 25개 자치구만 허용)` — 2026년 행정구역 기준(인천 2군 9구 개편·경북 군위군 제외·세종 15동)
- `아파트 동 번호(NNN동)는 area로 쓰지 않는다`
- `region ↔ address 시·도 불일치 0건, 주소가 있으면 area가 주소에 들어 있다`
- `meta.subRegions가 실제 (region, area) 집계와 일치한다`

### 한계·검수 필요
- 서울 복원 10곳 중 주옥(더 플라자)·한식공간·묘미·정육면체·떼레노는 공개 페이지에 폐점·휴업·이전 표기가 보인다. 과거 인증(tier1-historical) 기록이라 이번에는 **분류 교정만** 하고 삭제하지 않았다 — 폐업이 확인되면 사용자 판단으로 정리 필요.
- 세종 '세종시' 11곳은 행정동을 확인하지 못해 잠정 유지(추정 금지 원칙).

---

## 🏁 redesign-top3-v2 최종 요약 (2026-12-26) — 3축 검증 · 초간결 카드 · DIT

> 이 브랜치는 `redesign-top3`(b970f55, v3) 위에 5단계 리팩터를 얹은 것. **GitHub Pages는 아직 `redesign-top3`를 서빙**하므로 라이브에는 v3(Top 3 Eats)가 보이고, DIT·3축·초간결 카드는 아직 라이브가 아니다(Pages 브랜치 전환은 사용자 결정).

### 단계별 커밋 (`redesign-top3-v2`)

| 단계 | 내용 | 커밋 |
| --- | --- | --- |
| Stage 1 | 정리·진실 점검 — 미사용 CSS(`.cta.danger-free`) 제거, 헤더 주석, meta 정합성 테스트 | `43ab45b` |
| Stage 2 | **3축 스키마** — `sources[]`(guide/public/trend) · `subRegion` · `lastChecked` + 축 검증 유틸·정렬·테스트 | `0f2e9aa` |
| Stage 3 | **초간결 Top 3 카드** — 이름·요약·축 배지·출처 2개(+N)·네이버지도 버튼 / 나머지는 상세 시트·목록으로 | `b0e063f` |
| Stage 4 | 모바일 375/390/430 × light/dark 검증 · 44px 터치·16px 입력·3곳 미만 알림+초기화 테스트 | `2ba0ced` |
| Stage 5 | **DIT 개명** · `AGENTS.md`·`CLAUDE.md`·`README.md` 인수인계 정비 · 검수 정리(섬모라 제외 900→899) · 최종 검증·기록 | 이 커밋 |

### 전/후 비교 (v3 `redesign-top3` → v2 `redesign-top3-v2`)

| 항목 | v3 (라이브) | v2 (이 브랜치) |
| --- | --- | --- |
| 전체 식당 | 900 | **899** (검수 중 오매칭 1곳 제외: 섬모라→네이버 '섬모라빌'(주택)) |
| 블루리본(리본·수록) | 381 | 381 |
| 지자체 공식 명단(블루리본 협업) | 116 | 116 |
| 플랫폼 5출처 (캐치테이블·식신·다이닝코드·코릿·네이버 예약) | 14 · 23 · 36 · 38 · 7 | 14 · 23 · 36 · **37** · 7 |
| 아시아 50 베스트 / 흑백요리사 | 10 / 49 | 10 / 49 |
| **3축 검증 / 2축 검증 / 단일 검증** | – (스키마 없음) | **1 / 68 / 830** |
| 시·도 | 17개 (제주 56) | 17개 (**제주 55**) — 서울 355·부산 139·전북 63·제주 55·충남 42·세종 41·강원 37·경기 37·전남 33·경북 20·대전 13·대구 13·충북 13·인천 12·경남 12·광주 8·울산 6 |
| 세부 지역(area) 있는 식당 | 888 | 887 (98.7%) · 시·군·구 세부지역 선택 유지 |
| 데이터 필드 | `awards[]` | `awards[]` + **`sources[]` · `subRegion` · `lastChecked`** |
| Top 3 카드 | 이름·메타·평점·배지·요약·메뉴·영업시간·저장·상세·지도 | **이름·요약·축 배지·출처 2개(+N)·네이버지도 버튼** |
| 품질 등급 | Tier1 259 / Tier2 606 / Tier3 35 | 259 / **605** / 35 · 교차 검증 121 |
| 테스트 | 47 | **50** |
| 제품명 | Top 3 Eats | **DIT — Decision in Three** |

### 3축 스키마 요약
- `guide`(가이드): 미쉐린 · 블루리본 · 아시아 50 베스트 · 코릿 — **681건**
- `public`(공공): 백년가게 · 세종사랑맛집 · 서부내륙권맛집 · 광주미식주간 — **141건**
- `trend`(트렌드): 캐치테이블 · 식신 · 다이닝코드 · 네이버 예약 · 방송/유튜브 · 흑백요리사 — **317건** (총 1,139건)
- 3축 검증 1곳: **용금옥**(서울 종로구) — 미쉐린 빕 구르망(guide) + 백년가게(public) + 놀면 뭐하니?(trend)

### 검수 필요 데이터 (사람이 한 번 봐 주면 좋은 것)
- **네이버 상호 유사 매칭 10건**(fuzzy, matchScore<1): 덕인집→덕인홍어집 · 전통식당→전주전통식당 · 수아빈로스터리카페→로스터리카페 수아빈 · 아티스트 베이커리→아티스트베이커리 안국 · 제주 자매국수→자매국수 · 빕스 은평롯데점→빕스 은평점 · 오가네전복설렁탕→오가네전복설렁탕 서귀포본점 · 소코 바→소코 · 광양불고기금목서→금목서 광양불고기 (+섬모라→섬모라빌(주택)은 오매칭으로 **제외**). 나머지는 같은 가게로 보이지만 한 번 확인 권장.
- **평점 출처**: 네이버지도 368 · 카카오맵 39 · 다이닝코드 19 · 없음 474. 다이닝코드 평점은 다코 점수 기반 평점(4.6~4.7 등)이라 네이버 평점과 다를 수 있음.
- **확인 안 된 값(비움)**: 평점 없음 474 · 영업시간 없음 308 · 메뉴 없음 284 · 주소 없음 14 · 전화 없음 84곳.
- **네이버지도 플레이스 개별 확인 없이 공식 매거진만으로 수록**한 2026/2027 블루리본 신규 항목 · 지자체 명단 일부 → `naverMapUrl`이 검색 URL인 식당 **244곳**.
- **얇은 지역**: 광주 8곳(광주미식주간 7 + 기존 1, 블루리본 0) · 울산 6곳 · 인천/경남/충북 등 12~13곳.
- **과거 명단**(코릿 2017 · 부산 100선 2023 · 2025 남부 2리본 등)은 **네이버지도에서 상호·위치가 확인된 곳만** 수록, 확인 안 된 후보 97건은 제외(폐업 단정 아님).

### 복구 방법 (`main` · 되돌리기)
```bash
cd /workspace/top3-eats
git checkout main                         # main은 초기 빈 커밋만 있는 앵커 (작업물 없음, 손대지 않음)
git checkout redesign-top3                # 현재 라이브(v3) 기준으로 돌아가기 — 마지막 커밋 b970f55
git log --oneline redesign-top3..redesign-top3-v2   # 이 브랜치의 5단계 커밋 확인
git checkout redesign-top3-v2             # 리팩터 브랜치
# 라이브 브랜치를 v3 이전으로 되돌릴 일이 있으면(사용자 확인 후):
# git checkout redesign-top3 && git reset --hard b970f55 && git push --force-with-lease origin redesign-top3
```

### 최종 검증 (Stage 5)
- `/workspace/.local/bin/node --test tests/*.test.js` → **50/50 통과** (`node --check` OK, console.log 0, 외부 스크립트 0).
- 로컬 Playwright `_scratch/top3v3/verify_v2.py` (375·390·430 × light·dark) **전부 통과** — HTTP 200 · 콘솔/페이지 에러 0 · 가로 오버플로 0 · 터치 타깃 44px↑ · 목록 입력 16px · 초간결 카드(축 배지·출처 2+N·지도 버튼) · 상세 시트 · 3곳 미만(2곳/0곳) 알림 + 초기화 · `다른 3곳 보기` 0중복 · 부산 해운대구 세부지역.
- DIT 헤더 확인: 375에서 `DIT  Decision in Three` + `가입 없음 · 광고 없음` + 테마 버튼이 한 줄에 깔끔히 들어감(오버플로 0).
- 스크린샷(로컬 서빙 = 이 브랜치): `/workspace/screenshots/top3-eats-v2-refactor/local/` — `375_light_01_home.png`(DIT 헤더) · `375_light_02_results.png` · `390_light_02_results.png` · `390_light_03_detail.png` · `390_light_04b_partial_2.png` · `390_light_04_partial_notice.png` · `390_light_05_list.png` · `390_light_06_busan_haeundae.png` · 375/430 light/dark 각각.
- **라이브(GitHub Pages)는 아직 `redesign-top3`(v3, Top 3 Eats)를 서빙** — v2를 라이브로 올리려면 Pages 브랜치를 `redesign-top3-v2`로 바꾸거나 v2를 `redesign-top3`에 머지하는 **사용자 결정**이 필요함(임의로 하지 않음).

### 새 문서
- `AGENTS.md` — 다른 AI(Codex·Claude Code·Gemini 등)용 인수인계: 저장소 구조, 브랜치·배포 규칙, 3축 스키마, 금지 규칙, 명령어, 체크리스트
- `CLAUDE.md` — `AGENTS.md` 참조 + 핵심 요약
- `README.md` — 프로젝트 목적 · 폴더/데이터 구조 · 로컬 실행·테스트 · 배포 흐름 · DIT 개명 반영
- `data/README.md` — 3축 스키마·출처 기록 규칙·엄선 기준(기존에 있던 문서를 v2 기준으로 갱신)

---

## 🧱 redesign-top3-v2 리팩터 기록 (2026-12-26, 브랜치 `redesign-top3-v2`)

### Stage 5 — DIT 개명 · 인수인계 문서 · 최종 검증 (이 커밋)
- 제품명 **Top 3 Eats → DIT (Decision in Three)**: `<title>DIT — Decision in Three · 실패 없는 맛집 3곳</title>`, 헤더 `DIT Decision in Three`, `meta description` · `og:title` · `og:description`, `favicon.svg`("DIT"), `package.json` description, `data/restaurants.json` meta.title, `src/select-top3.js`·`styles.css` 주석. 저장소 이름·Pages URL·`localStorage` 키는 그대로.
- 문서 추가/정비: `AGENTS.md`(신규) · `CLAUDE.md`(신규) · `README.md`(재작성) · `data/README.md`(v2 3축 스키마 반영).
- 검수에서 `섬모라`(코릿 제주 TOP 30 2017)가 네이버지도에서 주택 '섬모라빌'로 잘못 매칭된 것을 발견 → **제외**(900→899, 제주 56→55, 코릿 38→37). meta 수치·테스트·문서 수치 갱신.
- `node --test` 50/50 · 로컬 Playwright 전 항목 통과 · DIT 헤더 375/390/430 light/dark 스크린샷 확인.
- `redesign-top3-v2` 푸시(origin). GitHub Pages는 `redesign-top3`를 계속 서빙 → 라이브는 v3 그대로.

### Stage 4 — 모바일 최적화·검증 (커밋: Stage4 커밋)
- 로컬 Playwright 검증 `_scratch/top3v3/verify_v2.py` (375/390/430 × light/dark) **전부 통과**:
  - HTTP 200 · 콘솔/페이지 에러 0 · 가로 오버플로 0 (홈·결과·상세 시트·부분 결과·목록)
  - 44px 미만 터치 타깃 0 (홈/결과/시트의 button·a·select·input 전수 검사; 브랜드 링크 `.wordmark` min-height 44px 보정) · 목록 입력 4개(`listSearch`·`listRegion`·`listCuisine`·`listAward`) 모두 16px
  - 3곳 미만 알림: `울산+혼밥` → “조건에 맞는 엄선 식당이 2곳뿐이에요.” + `조건 초기화` 버튼 · `울산+특별한 날+블루리본만` → “조건에 맞는 엄선 식당이 없어요.” + 완화 옵션(`‘특별한 날’ 조건 빼기 · 2곳`) + `조건 초기화`
  - 카드 높이 253px(375/390/430 동일), `다른 3곳 보기` 0중복, 부산 해운대구 세부지역 → 해운대 암소갈비집·해목·나가하마만게츠
- 정적 테스트 보강: `.wordmark` 터치 타깃 44px, 3곳 미만 알림 문구·초기화 버튼, `.axis-badge/.src-chip/.card-axis` 스타일 확인 → **50개 통과**.

### Stage 3 — 초간결 첫 화면 (커밋: Stage3 커밋)
- Top 3 카드를 **이름 · 요약 · 교차축 배지(3축/2축/단일 검증 + 축 점 1~3개) · 대표 출처 2개 + `+N` · `네이버지도 ↗` 버튼**만 남김.
- 평점·메뉴·영업시간·지역 메타·저장 버튼·상세 버튼은 카드에서 제거 → 카드 본문을 누르면 상세 시트(대표 메뉴·확인된 정보·인증 출처·저장·전화·지도)로, 전체 목록 탭에는 요약·평점·인증 칩 유지.
- 상세 시트 상단 메타에 `2축 검증 (가이드·트렌드)`처럼 축 표시. 카드 높이 253px(전 섹션 동일), `다른 3곳 보기` 0중복 유지.
- 정리: 미사용 `menuPreview`·`hoursPreview`·`badgeHTML` 및 관련 CSS(`card-meta/card-menus/card-hours/badge` 등) 제거, `.card-axis/axis-badge/src-chip` 스타일 추가, 브랜드 링크 터치 타깃 44px.
- `tests/ui-static.test.js` 카드 검증을 새 구조로 갱신(카드에 메뉴·영업시간·평점·저장 없음) → **50개 통과**.

### Stage 2 — 3축 스키마 (커밋: 이 커밋 앞선 Stage2 커밋)
- 모든 900곳에 `subRegion`(=area) · `lastChecked` · `sources[]`(`{axis, name, year, verified, sourceUrl}`) 추가. `awards[]`는 그대로 유지(하위 호환).
- 축 분류: `guide`(미쉐린·블루리본·아시아 50·코릿) 681건 · `public`(백년가게·세종사랑맛집·서부내륙권·광주미식주간) 141건 · `trend`(캐치테이블·식신·다이닝코드·네이버 예약·방송/유튜브·흑백요리사) 317건 = 1,139건.
- 검증 등급: **3축 1곳** · **2축 68곳** (guide+trend 46 · guide+public 15 · public+trend 7) · **단일 831곳**.
- `select-top3.js`: `AXES` · `axisOfAward` · `sourcesOf` · `axesOf` · `axisVerificationCount` · `axisVerificationLabel` · `sourcesByAxis` 추가. 정렬은 등급 → 3축 수 → 가이드 출처 수 → 교차 검증 수 → 인증 수 → 특별한 날 아님 → id.
- `types.d.ts`·`data/README.md` 3축 스키마 문서화. 테스트 50개 전원 통과(축 판별·3축/2축/단일·정렬·스키마 검증 추가).

### Stage 1 — 정리·진실 점검 (커밋 해시: 이 커밋)
- 사용하지 않는 CSS 규칙 `.cta.danger-free` 제거, `src/select-top3.js` 헤더 주석 최신화(정렬 규칙 설명).
- 정적 점검: 미사용 CSS 클래스 0 · 미참조 id 0 · 미사용 JS 함수 0 · `console.log` 0 · 외부 스크립트 0 · `h1` 1개.
- 진실 점검 테스트 추가: `meta.counts.*`·`meta.byRegion`·`meta.sources`가 실제 데이터 집계와 일치, 17개 시·도, 모든 `sourceUrl` https, id 유일 → `node --test tests/*.test.js` **48개 전원 통과**.
- 데이터 크기 1.88MB(900곳), `data/README.md`·`README.md` 수치 정합 확인.

---

## 🆕 2026-12-26 v3 — 블루리본·지역 대폭 확장(900곳) · 플랫폼 출처 5종 · 흑백요리사 · 세부 지역 선택

> 사용자 요청(2026-12-26 16:26·16:37): “깔끔해서 너무 좋은데 블루리본 좀 많이 추가하고 지역도 추가하면 안 되냐” · “모든 블루리본 다 추가하” · “흑백요리사도~”
> 작업 브랜치: `redesign-top3` (커밋 **`011fe3f`**) · `main`은 `f1f564f` 무변경

### ✅ 전/후 비교

| 항목 | v2 (2026-12-25) | v3 (2026-12-26) |
| --- | --- | --- |
| 전체 식당 | 458 | **900** (+442) |
| 블루리본(리본·수록) | 173 | **381** (+208) |
| 지자체 공식 명단(블루리본 협업) | 0 | **116** |
| 미쉐린 가이드 | – | 172 |
| Tier 1 / 2 / 3 | 238 / 186 / 34 | **259 / 606 / 35** |
| 교차 검증(2개 이상 출처) | 91 | **121** (2개 97 · 3개 20 · 4개 3 · 5개 1) |
| 영업시간 / 메뉴 / 평점 | 437 / 425 / 276 | **591 / 615 / 426** |
| 전화 / 브레이크타임 / 휴무일 | 417 / 185 / 246 | **816 / 232 / 385** |
| 세부 지역(area) 있음 | – | 888곳 (98.7%) |

### 🎗 블루리본 리본별 (총 381곳)
| 명칭 | 곳 |
| --- | --- |
| 블루리본 2개 | 292 |
| 블루리본 3개 | 66 |
| 블루리본 1개 (2023 부산의 맛집 100선) | 42 |
| 블루리본 새 맛집 | 36 |
| 블루리본 수록 (2024 스키장 인근) | 21 |

출처별: 블루리본 서베이 2026 **222** · 2027 **110** · 2023 부산 100선 **48** · 2025 **38** · 2024 **31** · 기존(2020~2023) 8.
- 2026 전국: 3리본 4 · 2리본 중부 50 + 남부 60 · 새 맛집 9 (매거진 634·638·639·635)
- 2027 서울: 3리본 42 · 2리본(카페·디저트·베이커리) 49 · 새 맛집 19 (매거진 673·674·677·678·680)
- 2025 남부 2리본(524) 53건 후보 중 네이버 확인 35곳 반영, 2024 스키장(402) 21곳, 2023 부산 100선(344) 48곳
- 638·634·635·677·678·680 등 신규 매거진 항목은 이름·주소·전화·영업시간·메뉴·가격·주차를 공식 매거진 그대로 기록(추정 없음)

### 🗺 시·도별 (17개 시·도 전부)
| 시·도 | v2 | v3 | 시·도 | v2 | v3 |
| --- | --- | --- | --- | --- | --- |
| 서울 | 248 | **355** | 전북 | 8 | **63** |
| 부산 | 76 | **139** | 제주 | 12 | **56** |
| 강원 | 12 | **37** | 충남 | 9 | **42** |
| 경기 | 12 | **37** | 세종 | 2 | **41** |
| 인천 | 12 | **12** | 전남 | 12 | **33** |
| 대전 | 12 | **13** | 경북 | 12 | **20** |
| 대구 | 12 | **13** | 충북 | 6 | **13** |
| 울산 | 6 | **6** | 경남 | 6 | **12** |
| 광주 | 1 | **8** | | | |

### 🧭 세부 지역 선택기 (area, 데이터가 있는 만큼 자동 노출)
- 서울(구 26): 강남구 106 · 중구 48 · 종로구 41 · 마포구 34 · 용산구 31 · 서초구 20 · 영등포구 15 · 송파구 12 · 성동구 9 · 서대문구 4 · 강서구 3 · 광진구 3 …
- 부산: 해운대구 45 · 수영구 26 · 부산진구 19 · 중구 8 · 동구 7 · 기장군 7 · 동래구 6 · …
- 경기: 수원시 6 · 광주시 5 · 성남시 4 · 이천시 4 · 양평군 4 · 파주시 2 · 고양시 2 …
- 제주: 제주시 34 · 서귀포시 22 / 전북: 전주시 22 · 익산시 9 · 무주군 6 · 남원시 6 · 군산시 5 · 정읍시 5 · 순창군 5 · 진안군 3 …
- 충남: 천안시 7 · 예산군 7 · 공주시 6 · 논산시 4 · 보령시 3 · 금산군 3 · 청양군 3 … / 세종: 세종시 11 · 연서면 5 · 조치원읍 5 · 금남면 4 · 연동면 3 · 부강면 3 …
- 강원: 춘천시 7 · 평창군 5 · 철원군 4 · 속초시 4 · 강릉시 4 · 영월군 3 · 홍천군 3 · 정선군 3 … / 전남: 여수시 7 · 목포시 7 · 광양시 3 …
- 광주: 광산구 3 · 동구 2 · 북구 2 · 서구 1 / 경북: 경주시 4 · 영주시 3 · 포항시 3 … / 대전: 서구 4 · 동구 3 · 유성구 3
- 대구 중구 5 · 충북 청주시 6 · 인천 영종구 6 · 경남 진주시 3 · 울산 남구 3

### 🔗 플랫폼·가이드 출처 (무료 공개 자료만)
| 출처 | 곳 | 확보 방법 · 원문 |
| --- | --- | --- |
| 캐치테이블 2025 미식 연말 결산 | **14** | 예약·방문 TOP 5 / 웨이팅 TOP 5 / 미식가의 식당 — https://daily.hankooki.com/news/articleView.html?idxno=1314941 |
| 네이버 예약 식당 어워즈 2024 | **7** | 예약·베스트 리뷰·라이징 — https://alltact.tistory.com/693 |
| 식신 별 인증 맛집 2026 | **23** | 보도자료에 이름이 공개된 3·2·1스타·더 테이블 신규 33곳 중 확인 23곳 — https://zdnet.co.kr/view/?no=20260113163519 |
| 다이닝코드 지역 맛집 Top 100 2026 | **36** | 서울·부산 랭킹 페이지 상위 20곳씩 — https://www.diningcode.com/rank/서울 · /부산 |
| 코릿(KOREAT) 2017 | **38** | 전국 TOP 50·제주 TOP 30·스타트업 TOP 10 중 현 영업 확인 — https://www.foodnews.co.kr/news/articleView.html?idxno=64190 |
| 아시아 50 베스트 2025·2026 | **10** (11건) | 기존 식당에 교차 검증으로 추가 — https://www.venturesquare.net/962540/ · https://www.bluer.co.kr/magazine/625 |
| Netflix 흑백요리사 | **49** | 시즌1 22 (기존 17 + 신규 5, https://www.culinarywar.com/chefs) · 시즌2 28 (https://www.ppss.kr/news/articleView.html?idxno=282791) |
| 지자체 공식 명단(블루리본 협업) | **116** | 세종사랑맛집 2025 37 (매거진 586) · 서부내륙권맛집 100선 2025 81 (598, 그린 10곳 제외) · 광주미식주간 2026 7 (676) |
| 방송·유튜브 출연 | 186 | 기존 178 + 신규 |

### 🧮 제외·미확인 (솔직한 한계)
- (2026-12-26 v2 검수 반영) 코릿 2017 제주 TOP 30의 `섬모라`는 네이버지도 매칭 결과가 주택 '섬모라빌'이어서 **제외**(총 900→899곳, 제주 56→55, 코릿 38→37).
- **블루리본 전체 DB(약 2만 곳)는 로그인·유료 프리미엄 뒤** → 우회·무단 크롤링하지 않음. 공식 매거진 20편(2026 전국 3·2·새 맛집, 2027 서울 3·2·새 맛집, 2025·2024·2023 공개 명단, 지자체 협업)만 무료 공개분으로 수록.
- **네이버지도에서 상호·위치를 확인하지 못해 제외한 과거 명단 후보 97건** (+ 이름 중복 3건): 2025 남부 2리본 18 · 스키장 2 · 부산 100선 23 · 세종사랑맛집 6 · 서부내륙권 6 · 광주미식주간 2 · 캐치테이블 7 · 식신 3 · 코릿 23(전국 12·제주 7·스타트업 4) · 흑백요리사 시즌1 2(네기실비·비아톨레도파스타바) · 시즌2 5. (폐업 단정 아님 — 확인 불가로 미수록)
- **폐업 확인 제외: 0건** — 네이버지도에서 확인된 후보 346곳 모두 영업 상태(영업 중·브레이크타임·영업 종료(일일)·휴무 등) 표시. 2017 코릿 등 과거 명단은 현 영업 확인된 곳만 반영. `closedHint` 2건은 오탐(윤가네들깨수제비보쌈=곧 영업 시작, 회현식당=오늘 휴무).
- **매거진 기사 일부 접근 제한**: bluer.co.kr가 요청 과다 후 빈 응답(스로틀) → 2022~2025 서울 명단(522·523·427·430·433 등) 미수거.
- **다이닝코드**: 서울·부산 외 15개 지역은 직접 요청 차단(HTTP 202) → 상위 20곳씩만 반영, 전국 100곳 전체 미수집.
- **식신**: 공식 페이지 캡차(429) → 보도자료에 이름이 공개된 신규 33곳만(전체 5,996곳·3스타 73곳 전수 아님).
- **코릿**: 2017년 이후 사이트 운영 중단 보도 → 2017년 실제 수록 연도로만 표기.
- 광주미식주간 42곳 중 기사에 소개된 7곳만, 전북 100선은 목록 페이지 미접근으로 미수록.
- 평점은 네이버지도(2026-12-26 확인) 또는 다이닝코드만. 미확인은 `null`(추측 없음). 2026·2027 블루리본 신규 항목의 네이버 영업 확인은 생략(현행 공식 명단).

### 🖥 UI 변경 (첫 화면은 그대로 초간결)
- 첫 화면: `[지역] + [상황] + 3곳 추천받기` 유지. 빠른 필터 칩에 **`블루리본만`** 추가(4개: 교차검증만 · 블루리본만 · 음식 종류 · 영업시간 확인됨).
- 세부 지역 선택: 지역 시트에서 시·도를 고르면 시·군·구(해운대구·강남구·수원시·제주시 등)를 바로 고를 수 있음.
- 전체 목록 인증 필터: 교차검증 2+ · 블루리본 · 미쉐린·빕 구르망 · 캐치테이블 · 식신 · 다이닝코드 · 코릿 · 네이버 예약 · 아시아 50 베스트 · 흑백요리사 · 지자체 공인 · 백년가게 · 방송·유튜브.
- 엄선 기준·상세 시트에 **공개 명단 기준 수록** + **블루리본 공식 사이트 검색 링크**(https://www.bluer.co.kr/search?searchMode=ribbonType) 안내.

### 🧪 테스트
- `node --test tests/*.test.js` → **47개 전체 통과** (기존 44 + 신규 3: 블루리본만 필터·신규 출처 필터, 실데이터 블루리본·지역·세부지역 검증, 정적 UI 칩·옵션·링크 검증 / 데이터 테스트에 5개 출처·흑백요리사·지역 커버리지·세부지역 검증 추가).

### 🔎 라이브 검증 (GitHub Pages, 2026-12-26) — 통과
- 커밋 **`011fe3f`** → `origin/redesign-top3` 푸시 → 배포 확인(`restaurants.json` count 900 · blueRibbon 381 · index에 `brChip`).
- `https://choiyongho-git.github.io/top3-eats/` — Playwright 375·390·430 × light·dark 전부 통과 (`_scratch/top3v3/verify_v3_live_report.json`): HTTP 200 · 콘솔 에러 0 · 페이지 에러 0 · 가로 오버플로 0.
  - 390 light: 블루리본만 → 서울 Top 3(카드 3곳·블루리본 배지) · 다른 3곳 보기 0중복 · 상세 시트 출처·확인일 표시 · 지역 광주 → **라이트라이트샵·화정떡갈비·육전명가** · 부산 해운대구 → **빨간떡볶이·해운대 암소갈비집·해목** · 전체 목록 인증 필터(블루리본 381 · 캐치테이블 14 · 식신 23 · 다이닝코드 36 · 코릿 38 · 흑백요리사 49 · 지자체 116).
- 스크린샷: `/workspace/screenshots/top3-eats-v3/live/` (390_light_01_home · 02_results_br · 03_detail_br · 04_results_gwangju · 05_results_busan_haeundae · 06_list_br) · 로컬 동일 파일 `/workspace/screenshots/top3-eats-v3/local/`


## 🆕 2026-12-25 v2 — 엄선 확장(458곳) · 세부 메뉴·영업시간 보강 · 전체 목록/저장함 탭

> 사용자 피드백: “좋은데 식당이 너무 적고 세부사항 메뉴가 그렇게 많지 않아” · “가는중인곳 전부 추가는 하지말고” · “진짜 괜찮은 평점 높은 음식점만 추천”

### ✅ 결과 요약
- **데이터 458곳** (기존 115 + 신규 343) · **17개 시·도** — 서울 248 · 부산 76 · 강원 12 · 경기 12 · 인천 12 · 대전 12 · 대구 12 · 제주 12 · 전남 12 · 경북 12 · 충남 9 · 전북 8 · 울산 6 · 경남 6 · 충북 6 · 세종 2 · 광주 1 (광주는 통합 데이터에 없어 기존 1곳만)
- **등급**: Tier 1 = 238 / Tier 2 = 186 / Tier 3 = 34 · **교차 검증(2개 이상 출처) 91곳**
- **보강 필드**: 영업시간 **437** · 대표 메뉴 **425**(평균 7.1개) · 평점 **276** · 전화 **417** · 휴무일 **246** · 브레이크타임 **185** · 주차 248 · 예약 202 · 공식 출처 링크 전 항목
- **소스**: 가는중인곳 `verified-awards.json`(1,184곳)에서 **343곳만 엄선 추가** (전부 덤프하지 않음) · `youtuber-spots.json`(평점·메뉴) · **네이버지도 공개 모바일 페이지 2026-12-25 확인**(영업시간·브레이크·라스트오더·휴무·메뉴·가격·주차·예약·평점)

### 🧭 엄선 규칙 (자세한 내용은 `data/README.md`)
- Tier 1(전원): 미쉐린 1·2·3스타 / 빕 구르망 / 그린 스타 · 블루리본 3개(2026·2027) · 교차 검증 2개 이상 출처
- Tier 1 과거(2020~2025만): **네이버지도에서 현 영업 확인된 60곳만** 수록 (15곳 제외)
- Tier 2: 블루리본 2개(현행) 전원 / 방송·유튜브 단독은 평점 4.2↑·리뷰 20↑ 지역별 베이지안 상위(시·도 12곳 목표), 서울은 4.6↑·리뷰 1,000↑ 상위 12곳
- 제외: 폐업 확인(다이닝인스페이스 등) · 백년가게 단독(87/88곳 서울·근거 부족) · 약한 단발성 언급 · 중복(정규화 이름 중복 0)
- 평점·메뉴·영업시간은 **확인된 값만** 입력, 확인 안 되면 `null` (추측 금지)

### 🖥 UI 변경 (첫 화면은 그대로 초간결)
- **첫 화면**: `[지역] + [상황] + 3곳 추천받기` 유지 + 그 아래 **빠른 필터 칩 3개**(`교차검증만` 토글 · `음식 종류` 시트 · `영업시간 확인됨` 토글)
- **하단 탭 3개**: `추천` · `전체 목록` · `저장함`
- **Top 3 카드 확장**: 순위/이름 · 지역·음식·★평점 · 배지(최대 2 + `+N`) · 요약 · **대표 메뉴 1~2개(가격)** · **영업시간/휴무 한 줄** · `저장` · `상세 보기` · `네이버지도`
- **상세 시트 확장**: 전체 인증(연도·연도전체·출처 링크·확인일) · **대표 메뉴 & 가격**(가격대 표시) · 영업시간·브레이크타임·라스트오더·휴무일 · **주소 복사 버튼**(토스트) · **전화 걸기(`tel:`)** · 주차/예약(확인된 경우) · **저장(북마크)** · 공식 출처 목록(미쉐린 공식 페이지 등) · `엄선 기준` 접기
- **전체 목록**: 검색(이름·지역·음식·메뉴) + 지역/음식 종류/인증 필터 + 60곳씩 더 보기 + 엄선 기준 안내
- **저장함**: `localStorage`(`top3-saved`)에 저장/해제, 최근 저장 순, 탭 배지에 개수, 빈 상태 안내
- 모바일 입력/선택 컨트롤 16px, 가로 오버플로 0, 다크/라이트, 터치 타깃 44px↑, `overflow-x: clip`, 포커스 트랩·Esc·`aria-selected`.

### 🧪 테스트
- `node --test tests/*.test.js` → **44개 전체 통과** (baseline 4 · select-top3 17 · restaurants-data 11 · ui-static 12)
  - 추가 검증: 정규화 이름 중복 0, `crossVerifiedCount`·`qualityTier` 일치, 평점 null/출처 일관성, 메뉴 형식, 엄선 규모(350~500), 폐업 0, 빠른 필터·검색·인증 필터·저장함 로직.

### 🔎 라이브 검증 (GitHub Pages) — 통과
- 커밋 **`c9fcd71`** → `origin/redesign-top3` 푸시 (`main`은 `f1f564f` 그대로, 손대지 않음) → GitHub Pages 재배포 확인(index에 `crossChip`, 데이터 `count=458`).
- `https://choiyongho-git.github.io/top3-eats/` — Playwright 375·390·430 × light·dark **전부 통과** (`_scratch/top3v2/verify_ui_v2_report.json`):
  - HTTP 200 · 콘솔 에러 0 · 페이지 에러 0 · 가로 오버플로 0 (홈/결과/목록/저장함/시트) · 모바일 입력·선택 컨트롤 16px↑
  - 서울 Top 3: 밍글스·필동면옥·태극당 → 다른 3곳: 용금옥·(aw-2f957c90)·(aw-e9b3a527) (0겹침)
  - 상세 시트: 인증 3건·대표 메뉴 11개·확인 정보 8줄·공식 출처 4개, `주소를 복사했어요` 토스트 확인, 저장 토글 동작
  - 전체 목록 458곳 → 검색 “스시” 14곳 → 교차검증 2+ 91곳 → 더 보기 동작 · 저장함 탭에 저장 1곳·배지 1 · 교차검증만 칩 힌트 “서울에서 엄선된 식당 72곳 (필터 적용)”
- 스크린샷: `/workspace/screenshots/top3-eats-v2/live/`(라이브 30장: 6 viewport × home/results/detail/list/saved) · `/workspace/screenshots/top3-eats-v2/local/`(로컬 30장) — git 미커밋.
  - 핵심 예: `/workspace/screenshots/top3-eats-v2/live/390_light_01_home.png`, `.../live/390_light_02_results.png`, `.../live/390_light_03_detail.png`, `.../live/390_dark_04_list.png`

### ⚠️ 한계
- 네이버지도에서 이름 일치를 찾지 못한 신규 25곳(레스쁘아뒤이부·무오키·이문설농탕 등)은 지도 보강(평점·메뉴·시간) 없이 인증 정보만 수록.
- `확인필요` 과거 인증 15곳은 Naver에서 현 영업을 확인하지 못해 제외(폐업 단정 아님).
- 광주는 통합 데이터에 항목이 없어 기존 1곳뿐 — 향후 보강 필요.
- 일부 평점은 카카오맵(유튜버 원본 2026-12-20) 기준이며, 네이버지도 별점과 다를 수 있음(`ratingSource` 표기).
- 영업시간·메뉴·가격은 2026-12-25 확인 시점 기준 — 방문 전 재확인 안내 문구 유지.

---

## ☀️ Morning Summary (2026-12-24 Stage 5 — 아침에 가장 먼저 볼 것)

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
