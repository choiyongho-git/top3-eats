# AGENTS.md — 거르삼 인수인계 문서 (AI 코딩 도구 공통)

> 이 문서는 **Codex / Claude Code / Gemini / Cursor 등 어떤 AI 코딩 도구**가 이 저장소를 맥락 없이 열어도
> 안전하게 수정·검증·배포할 수 있도록 쓴 인수인계 문서입니다. 작업을 시작하기 전에 끝까지 읽어 주세요.
> 사람이 읽는 요약은 `README.md`, 상세 작업 기록은 `AUDIT_LOG.md`, 데이터 규칙은 `data/README.md`에 있습니다.

---

## 1. 프로젝트 한 줄 설명

**거르삼** ("광고 없이 거른 맛집 3곳", 구 DIT · Top 3 Eats) — 지역(시·도 + 시·군·구)과 상황(혼밥·데이트·모임·노포·가성비·특별한 날)만 고르면,
공개 출처로 **교차 검증된 실패 없는 맛집 3곳**을 보여 주는 정적 웹사이트.
가입 없음 · 광고 없음 · 추적 없음 · 빌드 도구 없음(순수 HTML/CSS/ESM JS).

- 라이브: https://choiyongho-git.github.io/top3-eats/ · https://rjfm3.choiyongho.kr/ (GitHub Pages, **`georeusam-final`** 브랜치 루트 + 커스텀 도메인. 모든 경로는 상대경로 `./data/...` 로 두 주소 모두 동작)
- 저장소: https://github.com/choiyongho-git/top3-eats
- 지도 모음 탭의 **`내 장소`** 버튼은 저장함과 같은 `localStorage` 키(`top3-saved`)를 쓰고, 지도 체크는 `georeusam-map-checked`로 분리된다.
- 제품명: **거르삼** — 2026-12-26 최종 전환(구 DIT · Top 3 Eats). 저장소 이름(`top3-eats`)과 Pages URL은 기존 링크 보호를 위해 바꾸지 않는다. `localStorage` 키(`top3-saved`·`top3-theme`)도 호환을 위해 그대로 둔다.
- 사용자: **용호** (용호가 직접 폰으로 써 보고 피드백을 준다. 한국어로 소통한다.)

---

## 2. 저장소 구조

```
index.html               첫 화면 한 장 (추천 홈 / 결과 / 전체 목록 / 저장함 + 바텀시트 + 하단 탭)
styles.css               스타일 (라이트·다크, 모바일 우선, 44px 터치 타깃, 16px 입력)
src/app.js               데이터 로드·렌더·이벤트 (탭·필터·시트·저장함·지도 모음·테마·토스트)
src/select-top3.js       선별 로직 (등급·3축 검증 정렬, 필터·검색, 3곳 순환, 저장함 유틸) — 순수 함수, DOM 없음
src/map-lists.js         지도 모음 순수 로직 (권역 진행률·지도 체크·검색/미저장 필터·내 장소(저장함) 모음·CSV) — DOM 없음
data/restaurants.json    식당 데이터 899곳 + meta (1.9MB)
data/georeusam-naver-maps.json  권역별 네이버지도 모음 8권역 899곳 (장소 645 · 검색 254)
data/georeusam-naver-maps.csv   같은 내용 CSV (UTF-8 BOM · 지도 모음 탭 다운로드)
data/types.d.ts          데이터 타입 정의 (JSDoc용)
data/README.md           엄선 기준 · 3축 스키마 · 출처 기록 규칙 · 식당 추가 가이드
tests/*.test.js          node:test 단위·정적 검증 (67개)
AUDIT_LOG.md             단계별 작업 기록 (최신 기록이 맨 위)
AGENTS.md / CLAUDE.md    이 문서 (다른 AI용 인수인계)
vercel.json              (대비용) Vercel 정적 배포 헤더 설정 — 현재 실사용 안 함
```

외부 의존성: **없음** (npm install 불필요, CDN·외부 스크립트·폰트 없음 — `tests/ui-static.test.js`가 강제).

---

## 3. 브랜치 규칙 (꼭 지킬 것)

| 브랜치 | 역할 | 규칙 |
| --- | --- | --- |
| `main` | 초기 빈 커밋만 있는 기준 브랜치 | **절대 직접 수정·커밋·푸시하지 않는다.** 복구용 앵커일 뿐이다. |
| `redesign-top3` | 구 v3 라이브 (Pages가 더 이상 바라보지 않음) | 참고용. 수정하지 않는다. |
| `redesign-top3-v2` | 3축 스키마·초간결 카드 리팩터 + 17개 시·도 세부지역 전수 교정(`adbc3c7`) | `georeusam-final`의 기반 브랜치. |
| `georeusam-final` | **현재 GitHub Pages 라이브 브랜치** — 거르삼 브랜드 · 로딩 안전망 · 경량화 · UI 단순화 · 리뷰/관리자 문의 | 라이브에 바로 반영. 검증·테스트 통과 후에만 커밋·푸시. |

- 작업은 하고 싶은 브랜치에서 한다. `redesign-top3`에서 하면 라이브에 반영되고, `redesign-top3-v2`에서 하면 아직 라이브에 안 나간다.
- Pages 브랜치를 바꾸는 것은 **사용자 결정**이다. 임의로 Pages 설정을 바꾸지 말고, 바꿔야 하면 사용자에게 먼저 확인한다.
- 다른 저장소(`Yongho`, `caumajor-cyh`, `choiyongho-hub`, `all-korea-guide` 등)는 이 작업과 무관하다. 수정하지 않는다.
- 커밋 메시지는 한국어 + 이모지 접두(기존 스타일): `🎀 v3: ...`, `♻️ v2 stage1: ...`, `📝 AUDIT_LOG: ...`, `🏷️ DIT: ...`
- 1단계(의미 있는 변경)마다 커밋하고, `AUDIT_LOG.md`에 그 단계의 결과를 적는다(최신이 위).

---

## 4. 데이터 스키마 (v2 3축 스키마, `redesign-top3-v2`)

`data/restaurants.json` = `{ meta, restaurants: Restaurant[] }`. 각 식당 필수 필드:

```
id, name, region, area, subRegion, cuisine, cuisineGroup, summary, tags,
address, hours, breakTime, lastOrder, closedDays, phone, priceRange,
signatureMenus[{name, price, note?}], parking, reservation,
rating, reviewCount, ratingSource, ratingCheckedAt,
awards[], sources[], officialUrls[], qualityTier(1|2|3), crossVerifiedCount,
status, statusCheckedAt, lastChecked, naverMapUrl, provenance
```

### 3축 (`sources[].axis`) — `redesign-top3-v2`부터

| 축 | 의미 | 포함 출처 |
| --- | --- | --- |
| `guide` (가이드) | 전문가·가이드 | 미쉐린 가이드(스타·빕 구르망·그린 스타) · 블루리본 서베이 · 아시아 50 베스트 · 라 리스트 · 코릿(KOREAT) |
| `public` (공공) | 정부·지자체 공인 | 백년가게 · 서울미래유산 · 착한가격업소 · 지자체 공식 명단(세종사랑맛집 · 서부내륙권맛집 · 광주미식주간) |
| `trend` (트렌드) | 요즘 사람들이 찾는 | 캐치테이블 · 식신 · 다이닝코드 · 네이버 예약 어워즈 · 방송/유튜브 출연 · Netflix 흑백요리사 |

- `sources[]` 항목: `{ axis, name, year, verified, sourceUrl }` — `awards[]`에서 파생, `awards[]`도 그대로 유지(호환).
- **3축 검증** = 세 축 모두 / **2축 검증** = 두 축 / **단일 검증** = 한 축. 유틸: `axisOfAward · sourcesOf · axesOf · axisVerificationCount · axisVerificationLabel · sourcesByAxis` (src/select-top3.js).
- `awards[]` 항목 필수 6필드: `source, category, year, verified, sourceUrl, lastChecked`. 선택: `years[]`, `note`, `officialLabel`.
- 정렬(`compareRank`): `qualityTier` → 3축 수 → 가이드 출처 수 → `crossVerifiedCount` → 인증 수 → `특별한 날` 아님 → `id`.
- `qualityTier`: 1 = 미쉐린 스타·빕·그린·블루리본 3개·교차검증(다른 출처 2+) / 2 = 그 외 엄선 / 3 = 기존 115곳 단일 인증.
- `crossVerifiedCount` = 출처 "가족" 수: michelin · blueribbon · baeknyeon · catchtable · naverreserve · siksin · diningcode · koreat · asia50 · localgov · media:<방송/유튜브 프로그램명>.
- `tags`는 고정 6개(`혼밥·데이트·모임·노포·가성비·특별한 날`)만. `cuisineGroup`도 고정 목록만(`data/types.d.ts`).
- `rating`이 `null`이면 `ratingSource`·`ratingCheckedAt`도 반드시 `null`.

`meta`: `count`, `lastChecked`, `criteria`, `tags[]`, `counts{total,tier1,tier2,tier3,crossVerified,axis3,axis2,axis1,withHours,withMenus,withRating,withPhone,withBreakTime,withClosedDays,blueRibbon}`, `sources{}`, `byRegion{}`, `subRegions{}`.
**meta 수치는 실제 집계와 일치해야 한다** (`tests/restaurants-data.test.js`의 '진실 점검' 테스트).

---

## 5. 절대 금지 규칙 (어기면 사용자 신뢰가 깨진다 — 어길 바엔 하지 마라)

1. **할루시네이션·추정 절대 금지** — 확인되지 않은 평점·리뷰 수·영업시간·메뉴·가격·주소·전화·인증을 지어내지 않는다. 모르면 `null` 또는 항목 자체를 넣지 않는다.
2. **유료·로그인 뒤 데이터 우회 금지** — 블루리본 서베이 전체 DB(약 2만 곳)는 로그인·유료 프리미엄 뒤에 있다. **로그인 우회·유료 결제·유료 DB 무단 크롤링·캡차 뚫기 금지.** 공개 기사·보도자료·공식 매거진·공개 목록만 쓴다.
3. **출처 없는 인증 금지** — 모든 `awards[]`/`sources[]`에는 실제로 확인한 공개 `sourceUrl`·`year`·`lastChecked`가 있어야 한다. `verified: true`는 직접 확인한 것만.
4. **폐업 미확인 과거 명단 추가 금지** — 과거 연도 명단(예: 코릿 2017, 부산 100선 2023)은 네이버지도 등 공개 페이지에서 **현 영업이 확인된 곳만** 추가한다. 확인 안 되면 넣지 않는다(폐업 단정 금지 — '확인 불가로 제외'라고 기록).
5. **`main` 브랜치·다른 저장소 수정 금지.** Pages 브랜치 설정 변경도 사용자 확인 없이 금지.
6. **개인정보·비밀정보 금지** — API 키, 토큰, 사용자 개인정보, 쿠키를 코드·데이터·커밋에 넣지 않는다. `.env`·비밀 파일 커밋 금지.
7. **외부 스크립트·추적·광고·CDN 금지** — 가입·광고·추적 없는 정적 사이트 원칙. `tests/ui-static.test.js`가 외부 스크립트/링크와 `console.log`를 막는다.
8. **첫 화면 복잡하게 만들지 마라** — 홈은 `[지역] + [상황] + 3곳 추천받기` + 빠른 필터 칩 4개(`교차검증만·블루리본만·음식 종류·영업시간 확인됨`)로 유지. 나머지는 상세 시트·전체 목록·저장함 탭으로.
9. **거짓 보고 금지** — 검증 안 된 것을 "통과/배포 완료"라고 보고하지 않는다. 못 한 것·미확인은 그대로 적는다.
10. **데이터를 기존 규칙 밖으로 확장하지 마라** — `tags`·`cuisineGroup`·`award.category`가 새 값을 쓰면 앱(`AWARD_ORDER`, `badgeLabel`)과 테스트를 함께 고친다.

---

## 6. 자주 하는 작업 절차

### (A) 식당 데이터 추가·수정
1. `data/README.md`의 규칙·템플릿을 읽는다.
2. 공개 출처로만 확인한다(공식 매거진/기사/지자체/네이버지도 공개 페이지). 확인한 URL·날짜(오늘)를 기록.
3. 이미 있는 식당(정규화 이름: 공백·괄호 제거 소문자)은 **새로 넣지 말고** 기존 레코드에 `awards[]`/`sources[]`를 추가·갱신(`crossVerifiedCount`·`qualityTier`·`officialUrls` 재계산).
4. 신규는 `id`(영문 소문자·숫자·하이픈, 유일)를 붙이고 필수 필드를 모두 채운다(모르는 값은 `null`/빈 배열).
5. `meta.counts`·`meta.byRegion`·`meta.subRegions`·`meta.sources`를 실제 집계로 갱신한다(테스트가 검사).
6. `node --test tests/*.test.js` 통과 후 커밋.

### (B) UI·로직 변경
1. `src/select-top3.js`는 순수 함수(DOM 없음) — 로직·필터·정렬은 여기서, 렌더·이벤트는 `src/app.js`에서.
2. 정적 테스트(`tests/ui-static.test.js`)가 id·문구·터치 타깃·16px 입력 등을 잡는다. 새 id/문구를 넣으면 테스트도 갱신.
3. 로컬에서 띄워 직접 확인(아래 7번).

---

## 7. 로컬 실행 · 테스트 · 검증 명령어

> 이 환경에서는 `node`가 PATH에 없다 → **`/workspace/.local/bin/node`** 사용. (node v22)

```bash
# 작업 위치
cd /workspace/top3-eats

# 단위·정적 테스트 (전원 통과 필수 · 67개)
/workspace/.local/bin/node --test tests/*.test.js        # 또는: npm test (node가 PATH에 있으면)

# 로컬 미리보기 (정적 서버)
python3 -m http.server 4173                              # http://localhost:4173

# 문법 점검
/workspace/.local/bin/node --check src/app.js && /workspace/.local/bin/node --check src/select-top3.js
```

### Playwright 모바일 검증 (375 / 390 / 430 × light / dark)

`python3`에 playwright 설치됨. 이 환경의 Chromium은 공유 라이브러리가 있어야 실행된다 → 아래 env 필수:

```bash
LD_LIBRARY_PATH=/workspace/_scratch/shlibs:/workspace/.local/sysroot/usr/lib/x86_64-linux-gnu \
  python3 /workspace/_scratch/top3v3/verify_v2.py     # MODE=local(기본) | MODE=live
```

검증 스크립트(참고, 워크스페이스 스크래치라 영구 아님 — 없으면 새로 작성):
- `/workspace/_scratch/top3v3/verify_v3.py` — v3 기능(블루리본 필터·광주·해운대·목록 인증 필터)
- `/workspace/_scratch/top3v3/verify_v2.py` — v2 리팩터(초간결 카드·축 배지·상세 시트·<3 알림+초기화·목록 16px·44px 터치·오버플로·콘솔 에러)
- 검증 항목: HTTP 200 · 콘솔/페이지 에러 0 · 가로 오버플로 0 · 입력 16px↑ · 터치 타깃 44px↑ · 주요 흐름 실제 클릭.
- 스크린샷: `/workspace/screenshots/top3-eats-v3/{local,live}/`, `/workspace/screenshots/top3-eats-v2-refactor/{local,live}/`

---

## 8. 배포 흐름

1. 테스트 67개 전원 통과 + 로컬 Playwright 통과.
2. `AUDIT_LOG.md`에 결과 기록(전/후 수치, 출처, 한계).
3. 커밋 → 푸시: `git push origin georeusam-final` → GitHub Pages 자동 재배포(1~2분).
4. 배포 확인: `curl -s https://choiyongho-git.github.io/top3-eats/data/restaurants.json` 의 `meta.count`·`index.html`의 새 id 존재 확인 → `MODE=live`로 Playwright 재검증.
5. 푸시가 막히면(권한·훅) `git log origin/redesign-top3..redesign-top3` 로 미반영 여부를 확인한다. 실패한 푸시가 실제로는 반영됐을 수 있으니 다시 밀기 전에 원격 상태를 읽어 본다.

---

## 9. 커밋 전 체크리스트

- [ ] `/workspace/.local/bin/node --test tests/*.test.js` → 전원 통과
- [ ] `node --check` 문법 OK · `console.log` 없음 · 외부 스크립트 없음
- [ ] 데이터 수치(`meta.counts`·`byRegion`)가 실제와 일치하고 `data/README.md`·`README.md` 수치도 맞음
- [ ] 새 인증 모두 `sourceUrl`(https)·`year`·`verified:true`·`lastChecked` 있음, 폐업·미확인 과거 명단 없음
- [ ] Playwright 로컬 검증 통과(모바일 3폭 × 라이트/다크)
- [ ] `AUDIT_LOG.md` 최신 기록 갱신 · 올바른 브랜치(`main` 아님!) 확인
- [ ] `git status` 에 불필요한 파일(스크래치·비밀) 없음

---

## 10. 사용자(용호)와 일하는 방식

- 말이 짧고 직설적이다. 설명보다 **바로 눌러 볼 수 있는 결과·링크**를 좋아한다. 링크는 백틱 없이 그대로 보낸다.
- 그는 폰으로 직접 써 보고 "교양이 아예 안 뜨잖아", "사진 집어넣으면 인식을 못하내"처럼 구멍을 짚어 보낸다. ⇒ **수정 후에는 반드시 실제로 클릭해 검증**한다.
- 원하는 것은 샘플이 아니라 **전수**("빠지는 거 절대로 있으면 안 돼") — 다만 **확인되지 않은 것은 넣지 않는다**는 원칙이 우선이고, 못 채운 범위는 솔직히 보고한다.
- 정보는 많이, 화면은 깔끔하게. 첫 화면이 복잡해지면 싫어한다.
- 그가 결정할 일(유료 결제, 계정 연결, Pages 브랜치 전환, 외부에 공개되는 행동)은 대신 결정하지 말고 물어본다.
