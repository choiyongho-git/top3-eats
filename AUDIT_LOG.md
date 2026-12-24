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
