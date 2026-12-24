/**
 * Top 3 Eats — 데이터 타입 정의
 * data/restaurants.json의 각 식당은 이 스키마를 따른다.
 */

/** 상황·목적 태그 (고정 목록) */
export type SituationTag = '혼밥' | '데이트' | '모임' | '노포' | '가성비' | '특별한 날';

/** 인증 1건 — 실제로 확인한 출처만 담는다 */
export interface Award {
  /** 인증 주체 또는 프로그램명. 예: "미쉐린 가이드 서울 & 부산 2026", "성시경의 먹을텐데 (YouTube)" */
  source: string;
  /** 인증 종류. 예: "미쉐린 2스타", "빕 구르망", "블루리본 3개", "백년가게", "방송·유튜브 출연" */
  category: string;
  /** 인증·방영 연도 (정수, 4자리) */
  year: number;
  /** 공개 출처로 직접 확인했는지 여부. 항상 true인 항목만 싣는다 */
  verified: boolean;
  /** 확인한 공개 URL (공식 목록·기사·영상 URL) */
  sourceUrl: string;
  /** 마지막으로 확인한 날짜 (ISO YYYY-MM-DD) */
  lastChecked: string;
}

/** 식당 1곳 */
export interface Restaurant {
  /** 영문 소문자·하이픈 슬러그, 전체에서 유일 */
  id: string;
  /** 식당 이름 */
  name: string;
  /** 시·도 (예: "서울", "부산", "강원") */
  region: string;
  /** 시·군·구 (예: "종로구", "강릉시", "철원군") */
  area: string;
  /** 대표 음식 종류 (예: "평양냉면", "가이세키") */
  cuisine: string;
  /** 한 줄 요약 — 검증된 사실만으로 */
  summary: string;
  /** 상황·목적 태그 (1개 이상) */
  tags: SituationTag[];
  /** 도로명 주소. 확인된 경우에만, 아니면 null */
  address: string | null;
  /** 영업시간(영업시간 원문). 확인된 경우에만, 아니면 null */
  hours: string | null;
  /** 휴무일. 확인된 경우에만, 아니면 null */
  closedDays: string | null;
  /** 전화번호. 확인된 경우에만, 아니면 null */
  phone: string | null;
  /** 인증·출처 목록 (1개 이상) */
  awards: Award[];
  /** 영업 상태 (예: "영업 중") */
  status: string;
  /** 네이버 지도에서 여는 URL */
  naverMapUrl: string;
}

/** data/restaurants.json 전체 구조 */
export interface RestaurantDataFile {
  meta: {
    title: string;
    generatedAt: string;
    count: number;
    criteria: string;
    tags: SituationTag[];
  };
  restaurants: Restaurant[];
}

/** 선별 필터 */
export interface Filters {
  /** 시·도. null/undefined이면 전체 */
  region?: string | null;
  /** 시·군·구. null/undefined이면 해당 시·도 전체 */
  area?: string | null;
  /** 상황·목적 태그. null/undefined이면 전체 */
  tag?: SituationTag | null;
}

/** selectTop3 반환값 */
export interface SelectionResult {
  /** 화면에 보여 줄 최대 3곳 */
  items: Restaurant[];
  /** 현재 페이지(0부터) */
  page: number;
  /** 필터에 맞는 전체 후보 수 */
  total: number;
  /** '다른 3곳 보기'로 더 볼 후보가 있는지 */
  hasMore: boolean;
  /** 후보가 3곳 미만이면 true */
  isPartial: boolean;
  /** 페이지가 처음으로 돌아오기까지의 페이지 수 */
  maxPage: number;
}

/** 조건 완화 제안 1건 */
export interface RelaxationOption {
  label: string;
  filters: Filters;
  count: number;
}
