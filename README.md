# 거르삼 — 광고 없이 거른 맛집 3곳

> **광고·체험단 다 거르고, 실패 없는 3곳만.**
> 지역과 상황만 고르면 공개 출처로 **교차 검증된** 맛집 3곳을 보여 주는 정적 웹사이트입니다.
> 가입 없음 · 광고 없음 · 추적 없음 · 빌드 도구 없음(순수 HTML/CSS/ESM JS).

- 라이브: https://choiyongho-git.github.io/top3-eats/ · https://rjfm3.choiyongho.kr/ (GitHub Pages — `georeusam-final` 브랜치 루트, 상대경로라 두 주소 모두 동작)
- 저장소: https://github.com/choiyongho-git/top3-eats
- 저장소 이름(`top3-eats`)과 Pages URL은 기존 링크 보호를 위해 **그대로**. 제품 이름은 **거르삼**(구 DIT · Top 3 Eats).
- 다른 AI 코딩 도구용 인수인계는 **`AGENTS.md`** · **`CLAUDE.md`**.

---

## 프로젝트 목적

- "지금 어디 가지?" 고민을 줄인다: **지역(시·도 + 시·군·구) + 상황(혼밥·데이트·모임·노포·가성비·특별한 날)** → 3곳 추천.
- 실패 없는 선택: 미쉐린·블루리본 같은 가이드, 지자체 공인, 캐치테이블·식신·다이닝코드 같은 트렌드 출처를 **교차 검증**한 식당만.
- 추측 금지: 확인되지 않은 평점·영업시간·메뉴·가격은 비워 둔다(`null`). 확인한 값에는 출처 URL과 확인일을 남긴다.
- 기준일 **2026-12-26**, 엄선 **899곳**(17개 시·도 · 세부지역 2026년 행정구역 전수 교정).

---

## 엄선 기준 4구분

| 구분 | 내용 |
| --- | --- |
| **교차 검증 2+** | 서로 다른 2개 이상 출처가 겹치는 식당 (미쉐린·블루리본·백년가게·방송 등) |
| **전문가·가이드** | 미쉐린 가이드(스타·빕 구르망·그린 스타) · 블루리본 서베이 공개 매거진 · 아시아 50 베스트 · 코릿(KOREAT) 2017 |
| **공공 인증** | 백년가게 · 지자체 공식 명단(세종사랑맛집 · 서부내륙권맛집 · 광주미식주간) |
| **방송·트렌드** | 캐치테이블 · 식신 · 다이닝코드 · 네이버 예약 · 방송/유튜브 출연 · Netflix 흑백요리사 |

- 카드에는 **축 배지(3축/2축/단일 검증) + 대표 출처 2개(+N) + 네이버지도 버튼**만.
- 평점·메뉴·영업시간·주소·전화·저장은 **상세 시트**(카드 누르기)와 **전체 목록 탭**에 있습니다.
- 전체 목록 필터칩: 기본 **4개**(`전체` · `교차검증 2+` · `미쉐린·블루리본` · `백년가게`) + **`필터 더보기`** 안에 세부 출처 필터.
- 전체 목록은 **24곳씩** 렌더링하고 `더 보기`로 이어서 로드합니다.

---

## 폴더 · 데이터 구조

```
index.html               화면 한 장 (추천 홈 / 결과 / 전체 목록 / 지도 모음 / 저장함 + 리뷰·관리자 문의 + 바텀시트 + 하단 탭)
styles.css               스타일 (라이트·다크, 모바일 우선, 44px 터치 타깃, 16px 입력)
src/app.js               데이터 로드·렌더·이벤트 (탭·필터·시트·저장함·지도 모음·테마·리뷰)
src/select-top3.js       선별 로직 (순수 함수: 등급·3축 정렬, 필터·검색, 3곳 순환, 저장함 유틸)
src/map-lists.js         지도 모음 순수 로직 (권역 진행률·지도 체크·검색/미저장 필터·내 장소(저장함) 모음·CSV)
src/fallback-data.js     네트워크 실패 시 폴백 — 상위 150곳 간편 데이터(동적 import, 정상 로드 때 안 받음)
data/restaurants.json    식당 데이터 899곳 + meta (minify · 1.72MB)
data/georeusam-naver-maps.json  권역별 네이버지도 모음 8권역 899곳 (장소 645 · 검색 254)
data/georeusam-naver-maps.csv   같은 내용 CSV (UTF-8 BOM · 지도 모음 탭 다운로드 버튼)
data/types.d.ts          데이터 타입 정의
data/README.md           엄선 기준 · 3축 스키마 · 출처 기록 규칙
tests/*.test.js          node:test 단위·정적 검증 (67개)
AUDIT_LOG.md             단계별 작업 기록 (최신이 맨 위) — 최상단 요약 참고
AGENTS.md / CLAUDE.md    다른 AI 코딩 도구용 인수인계 문서
favicon.svg robots.txt sitemap.xml vercel.json   (메타·정적 배포 설정)
```

### 식당 1곳의 주요 필드

`id · name · region · area · subRegion · cuisine · cuisineGroup · summary · tags[6종] · address · hours · breakTime · lastOrder · closedDays · phone · priceRange · signatureMenus[] · parking · reservation · rating · reviewCount · ratingSource · ratingCheckedAt · awards[] · sources[] · officialUrls[] · qualityTier(1|2|3) · crossVerifiedCount · status · statusCheckedAt · lastChecked · naverMapUrl · provenance`

- `region`은 17개 시·도, `area`는 해당 시·도의 실제 시·군·구(서울은 25개 자치구만 · 세종은 읍·면·동) — 테스트가 2026년 행정구역 기준으로 전수 검사합니다.
- `awards[]` 항목 필수: `source · category · year · verified · sourceUrl · lastChecked` (선택: `years[]`, `note`)
- `sources[]` 항목: `axis(guide|public|trend) · name · year · verified · sourceUrl`

---

## 로컬 실행 · 테스트

```bash
cd /workspace/top3-eats

# 1) 정적 서버 (빌드 없음)
python3 -m http.server 4173        # → http://localhost:4173

# 2) 단위·정적 테스트 (전원 통과 필수)
/workspace/.local/bin/node --test tests/*.test.js

# 3) 문법 점검
/workspace/.local/bin/node --check src/app.js && /workspace/.local/bin/node --check src/select-top3.js
```

---

## 브랜치

| 브랜치 | 역할 |
| --- | --- |
| `main` | 초기 빈 커밋만 있는 기준 브랜치 — **수정 금지** |
| `georeusam-final` | **현재 GitHub Pages 라이브 브랜치** — 거르삼 · 로딩 안전망 · 경량화 · UI 단순화 · 리뷰/관리자 문의 |
| `redesign-top3-v2` | 3축 스키마·초간결 카드·DIT 리팩터 + 17개 시·도 세부지역 교정 (`adbc3c7`) |
| `redesign-top3` | 구 v3 라이브(더 이상 Pages가 바라보지 않음) |

## 변경 이력 (요약)

- **거르삼 (georeusam-final, 2026-12-26)** — `거르삼` 브랜드 · `0곳` 로딩 실패 수정(재시도·폴백 번들·원인 표시) · `restaurants.json` minify · 탭 Lazy Render · 목록 필터칩 4개+`필터 더보기` · 24곳씩 `더 보기` · 리뷰(localStorage `georeusam-reviews`, 3개 미만이면 평균·개수 숨기고 `소중한 피드백을 기다리고 있어요.` + 목록만) · 관리자 문의(`관리자 문의` 라벨 + `이메일 복사`/`메일 보내기` 버튼만, 이메일은 클릭 시에만 `['cyh050404', 'naver.com'].join('@')`로 조합).
- **v4 (redesign-top3-v2)** — DIT 리팩터 · 3축 스키마 · 초간결 카드 · 17개 시·도 세부지역 전수 교정(30건).
- **v3 (redesign-top3)** — 899곳(17개 시·도) · 블루리본 381곳 · 세부 지역 선택.
- **v2 (2026-12-25)** — 458곳 엄선 · 전체 목록·저장함·상세 시트.
