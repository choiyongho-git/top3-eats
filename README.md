# DIT — Decision in Three

> **실패 없는 맛집 3곳, 10초 만에.**
> 지역과 상황만 고르면 공개 출처로 **교차 검증된** 맛집 3곳을 보여 주는 정적 웹사이트입니다.
> 가입 없음 · 광고 없음 · 추적 없음 · 빌드 도구 없음(순수 HTML/CSS/ESM JS).

- 라이브: https://choiyongho-git.github.io/top3-eats/ (GitHub Pages — `redesign-top3` 브랜치 루트)
- 저장소: https://github.com/choiyongho-git/top3-eats
- 저장소 이름(`top3-eats`)과 Pages 주소는 기존 링크 보호를 위해 **그대로 둡니다.** 제품 이름만 **DIT (Decision in Three)** 입니다.
- 다른 AI 코딩 도구(Codex · Claude Code · Gemini 등)용 인수인계는 **`AGENTS.md`** · **`CLAUDE.md`** 를 보세요.

---

## 프로젝트 목적

- "지금 어디 가지?" 고민을 줄인다: **지역(시·도 + 시·군·구) + 상황(혼밥·데이트·모임·노포·가성비·특별한 날)** → 3곳 추천.
- 실패 없는 선택: 미쉐린·블루리본 같은 가이드, 지자체 공인, 캐치테이블·식신·다이닝코드 같은 트렌드 출처를 **교차 검증**한 식당만.
- 추측 금지: 확인되지 않은 평점·영업시간·메뉴·가격은 비워 둔다(`null`). 확인한 값에는 출처 URL과 확인일을 남긴다.
- 오늘 날짜 기준 데이터: **2026-12-26**, 엄선 **899곳**(17개 시·도).

---

## 무엇을 믿고 고르나 (출처)

| 구분 | 출처 |
| --- | --- |
| 가이드 | 미쉐린 가이드(스타·빕 구르망·그린 스타) · 블루리본 서베이 공개 매거진(2026 전국, 2027 서울, 2025·2024·2023 공개 명단) · 아시아 50 베스트 · 코릿(KOREAT) 2017 |
| 공공 | 백년가게 · 지자체 공식 명단(세종사랑맛집 · 서부내륙권맛집 · 광주미식주간 — 블루리본 서베이 협업) |
| 트렌드 | 캐치테이블 2025 미식 연말 결산 · 식신 별 인증 맛집 2026 · 다이닝코드 지역 맛집 Top 100 2026 · 네이버 예약 식당 어워즈 2024 · 방송/유튜브 출연 · Netflix 흑백요리사 |

## 3축 검증 (redesign-top3-v2)

각 식당 `sources[]`에는 `{ axis, name, year, verified, sourceUrl }`가 들어 있고, `awards[]`도 함께 유지합니다.

| 축 | 의미 | 3축 검증 | 2축 검증 | 단일 검증 |
| --- | --- | --- | --- | --- |
| `guide` 가이드 | 전문가·가이드 | 세 축 모두 (1곳) | 두 축 (68곳) | 한 축 (830곳) |
| `public` 공공 | 정부·지자체 | | | |
| `trend` 트렌드 | 요즘 사람들이 찾는 | | | |

카드에는 **축 배지(3축/2축/단일 검증) + 대표 출처 2개(+N) + 네이버지도 버튼**만 보이고,
평점·메뉴·영업시간·주소·전화·저장은 **상세 시트**(카드 누르기)와 **전체 목록 탭**에 있습니다.

---

## 폴더 · 데이터 구조

```
index.html               화면 한 장 (추천 홈 / 결과 / 전체 목록 / 저장함 + 바텀시트 + 하단 탭)
styles.css               스타일 (라이트·다크, 모바일 우선, 44px 터치 타깃, 16px 입력)
src/app.js               데이터 로드·렌더·이벤트 (탭·필터·시트·저장함·테마)
src/select-top3.js       선별 로직 (순수 함수: 등급·3축 정렬, 필터·검색, 3곳 순환, 저장함 유틸)
data/restaurants.json    식당 데이터 899곳 + meta (counts · byRegion · subRegions · sources)
data/types.d.ts          데이터 타입 정의
data/README.md           엄선 기준 · 3축 스키마 · 출처 기록 규칙 · 식당 추가 가이드
tests/*.test.js          node:test 단위·정적 검증 (50개)
AUDIT_LOG.md             단계별 작업 기록 (최신이 맨 위)
AGENTS.md / CLAUDE.md    다른 AI 코딩 도구용 인수인계 문서
favicon.svg robots.txt sitemap.xml vercel.json   (메타·정적 배포 설정)
```

### 식당 1곳의 주요 필드

`id · name · region · area · subRegion · cuisine · cuisineGroup · summary · tags[6종] · address · hours · breakTime · lastOrder · closedDays · phone · priceRange · signatureMenus[] · parking · reservation · rating · reviewCount · ratingSource · ratingCheckedAt · awards[] · sources[] · officialUrls[] · qualityTier(1|2|3) · crossVerifiedCount · status · statusCheckedAt · lastChecked · naverMapUrl · provenance`

- `awards[]` 항목 필수: `source · category · year · verified · sourceUrl · lastChecked` (선택: `years[]`, `note`)
- `sources[]` 항목: `axis(guide|public|trend) · name · year · verified · sourceUrl`
- `qualityTier`: 1 = 미쉐린 스타·빕·그린·블루리본 3개·교차검증(2개+ 출처) / 2 = 그 외 엄선 / 3 = 기존 115곳 단일 인증
- 규칙·템플릿·축 분류표는 **`data/README.md`** 에 있습니다.

---

## 로컬 실행 · 테스트

```bash
cd /workspace/top3-eats

# 1) 정적 서버 (빌드 없음)
python3 -m http.server 4173        # → http://localhost:4173  (npm run preview 와 동일)

# 2) 단위·정적 테스트 (전원 통과 필수)
/workspace/.local/bin/node --test tests/*.test.js     # 이 환경은 node가 PATH에 없어 전체 경로 사용
#   npm test  (node가 PATH에 있으면)

# 3) 문법 점검
/workspace/.local/bin/node --check src/app.js && /workspace/.local/bin/node --check src/select-top3.js

# 4) Playwright 모바일 검증 (375 / 390 / 430 × light / dark)
LD_LIBRARY_PATH=/workspace/_scratch/shlibs:/workspace/.local/sysroot/usr/lib/x86_64-linux-gnu \
  python3 /workspace/_scratch/top3v3/verify_v2.py      # MODE=local(기본) | MODE=live
```

검증 항목: HTTP 200 · 콘솔/페이지 에러 0 · 가로 오버플로 0 · 입력 16px↑ · 터치 타깃 44px↑ · 카드/상세/목록/부분 결과 실제 클릭.

---

## 배포 흐름 · 브랜치

| 브랜치 | 역할 |
| --- | --- |
| `main` | 초기 빈 커밋만 있는 기준 브랜치 — **수정 금지** |
| `redesign-top3` | **현재 GitHub Pages 라이브 브랜치** (v3: 899곳 · 블루리본 381 · 세부지역 · 블루리본 필터 · 흑백요리사) |
| `redesign-top3-v2` | 3축 스키마 · 초간결 카드 · DIT 브랜딩 리팩터 (아직 Pages 미연결) |

1. 테스트 50개 + 로컬 Playwright 통과 → `AUDIT_LOG.md` 기록 → 커밋.
2. `git push origin redesign-top3` → GitHub Pages 자동 재배포(1~2분). 실험은 `redesign-top3-v2`에 푸시(라이브 영향 없음).
3. 배포 확인: `curl -s https://choiyongho-git.github.io/top3-eats/data/restaurants.json | head` 의 `meta.count` 와 `index.html` 새 요소 확인 → `MODE=live`로 Playwright 재검증.
4. Pages 브랜치를 바꾸는 일은 **사용자 결정**입니다(임의로 바꾸지 않습니다).

---

## 변경 이력 (요약 · 자세한 건 `AUDIT_LOG.md`)

- **v4 (redesign-top3-v2, 2026-12-26)** — 제품명 **DIT (Decision in Three)** · 3축 스키마(guide/public/trend + `sources[]`·`subRegion`·`lastChecked`) · 초간결 Top 3 카드(이름·요약·축 배지·출처 2개+N·지도 버튼) · 미사용 코드 정리 · 모바일 검증 · `AGENTS.md`/`CLAUDE.md` 인수인계 문서.
- **v3 (redesign-top3, 2026-12-26)** — 899곳(17개 시·도) · 블루리본 381곳 · 지자체 공식 명단 116곳 · 캐치테이블·식신·다이닝코드·코릿·네이버 예약·아시아 50·흑백요리사 49곳 · 세부 지역 선택 · `블루리본만` 필터.
- **v2 (2026-12-25)** — 458곳 엄선 · 세부 메뉴·영업시간·평점 보강 · 전체 목록·저장함 탭 · 상세 시트.
