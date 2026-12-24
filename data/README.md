# 식당 데이터 (`restaurants.json`)

Top 3 Eats에 나오는 모든 식당은 **실제 공개 출처로 확인한 인증만** 담습니다.
확인되지 않은 주소·영업시간·연도는 지어내지 않고 `null`로 둡니다.

## 규칙

1. **실제 식당만** — 공개 목록·기사·영상으로 확인한 식당만 추가합니다.
2. **인증마다 6개 필드 필수** — `source`, `category`, `year`, `verified`, `sourceUrl`, `lastChecked`.
   `verified`는 직접 확인한 경우에만 `true`로 둡니다.
3. **인증 종류(task의 A안 기준)**
   - 미쉐린 가이드 (스타·빕 구르망·그린 스타)
   - 블루리본 서베이 (블루리본 3개)
   - 중소벤처기업부·소상공인시장진흥공단 백년가게
   - 주요 방송·유튜브 (성시경의 먹을텐데, 풍자 또간집, 놀면 뭐하니?, 맵하니, 할명수, 비밀이야, 정준하하하, 백종원 님아 그 시장을 가오 등) — 영상 URL 필수
4. **`hours`·`closedDays`·`address`·`phone`은 확인된 경우에만**, 아니면 `null`.
5. **`tags`는 고정 목록에서만** — `혼밥`, `데이트`, `모임`, `노포`, `가성비`, `특별한 날` (1개 이상).
6. **폐업이 확인된 식당은 삭제**합니다. 영업 상태가 불확실하면 `status`에 표기합니다.
7. **`awards`가 2개 이상(교차 검증)이면 선별 시 우선** 순위가 됩니다.
8. `id`는 영문 소문자·하이픈 슬러그, 전체에서 유일해야 합니다.
9. `naverMapUrl`은 네이버지도 플레이스 URL 또는 검색 URL(`https://map.naver.com/p/search/<식당+지역>`)입니다.

## 템플릿

```json
{
  "id": "yonggeumok",
  "name": "용금옥",
  "region": "서울",
  "area": "종로구",
  "cuisine": "추어탕",
  "summary": "1982년 창업한 서촌 골목의 서울식 추어탕 노포. 빕 구르망·백년가게·방송 3중 검증.",
  "tags": ["혼밥", "노포", "가성비"],
  "address": "서울 종로구 자하문로 41-2 1층",
  "hours": null,
  "closedDays": null,
  "phone": "02-777-4749",
  "awards": [
    {
      "source": "미쉐린 가이드 서울 & 부산 2026",
      "category": "빕 구르망",
      "year": 2026,
      "verified": true,
      "sourceUrl": "https://guide.michelin.com/kr/ko/selection/south-korea/restaurants/bib-gourmand",
      "lastChecked": "2026-12-24"
    },
    {
      "source": "놀면 뭐하니? (YouTube)",
      "category": "방송·유튜브 출연",
      "year": 2026,
      "verified": true,
      "sourceUrl": "https://www.youtube.com/watch?v=cZFKGBJ9pdE&t=653s",
      "lastChecked": "2026-12-24"
    }
  ],
  "status": "영업 중",
  "naverMapUrl": "https://map.naver.com/p/entry/place/12968683"
}
```

## 추가 후 확인

```bash
/workspace/.local/bin/node --test tests/*.test.js
```

`tests/restaurants-data.test.js`가 필수 필드, 인증 6개 필드, 태그 목록, 중복 `id`, 중복 식당명,
`lastChecked` 형식, 네이버지도 URL 형식을 검사합니다. 하나라도 어긋나면 테스트가 실패합니다.

## 데이터 출처

- 미쉐린 가이드 서울 & 부산 2026 — 스타·그린 스타: `guide.michelin.com/kr/ko/article/michelin-guide-ceremony/all-the-stars-michelin-guide-seoul-busan-2026`,
  빕 구르망: `guide.michelin.com/kr/ko/selection/south-korea/restaurants/bib-gourmand`
- 블루리본 서베이 《서울의 맛집 2026》 — `bluer.co.kr/magazine/572`, `bluer.co.kr/magazine/573`
- 백년가게 지정현황(2026-08-20 기준, 소상공인시장진흥공단) — `python-choigosu.com/baeknyeon/11/`
- 방송·유튜브 출연 — 각 `sourceUrl`의 실제 영상 (게시일은 영상 메타데이터로 확인)
