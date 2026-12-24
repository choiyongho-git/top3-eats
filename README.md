# Top 3 Eats

지역과 상황만 고르면 **교차 검증된 실패 없는 식당 3곳**을 10초 만에 보여 주는 정적 웹사이트입니다.
가입 없음, 광고 없음, 추적 없음.

- 사이트: https://choiyongho-git.github.io/top3-eats/
- 저장소: https://github.com/choiyongho-git/top3-eats (작업 브랜치 `redesign-top3`)

## 무엇을 믿고 고르나

모든 식당은 실제 공개 목록·영상으로 확인한 인증만 `awards`/`sources`에 담습니다.

- 미쉐린 가이드 서울 & 부산 2026 (스타·빕 구르망·그린 스타)
- 블루리본 서베이 《서울의 맛집 2026》 (블루리본 3개)
- 중소벤처기업부·소상공인시장진흥공단 백년가게 지정현황 (2026-08-20 기준)
- 방송·유튜브 출연 (성시경의 먹을텐데, 풍자 또간집, 놀면 뭐하니?, 맵하니, 할명수, 비밀이야, 정준하하하, 백종원 님아 그 시장을 가오 등 — 실제 영상 URL 포함)

각 인증에는 `source`, `category`, `year`, `verified`, `sourceUrl`, `lastChecked`가 반드시 들어갑니다.
2개 이상 인증(교차 검증)을 받은 식당을 먼저 보여 줍니다.

## 구조

```
index.html            화면 한 장
styles.css            스타일 (다크·라이트, 모바일 우선)
src/app.js            데이터 로드·렌더·이벤트
src/select-top3.js    선별 로직 (교차 검증 정렬, 필터, 3곳 순환)
data/restaurants.json 검증된 식당 데이터
data/types.d.ts       데이터 타입 정의
data/README.md        식당 추가 가이드 + 템플릿
tests/                node --test 단위·정적 검증
AUDIT_LOG.md          단계별 작업 기록
```

## 실행

```bash
# 정적 서버
npm run preview   # http://localhost:4173

# 테스트
/workspace/.local/bin/node --test tests/*.test.js
```

## 페이지

GitHub Pages(`redesign-top3` 브랜치 루트)로 서빙합니다. 빌드 도구는 쓰지 않습니다.
