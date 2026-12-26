/**
 * Top 3 Eats — 데이터 타입 정의
 * data/restaurants.json의 각 식당은 이 스키마를 따른다.
 * 확인되지 않은 값은 지어내지 않고 null 로 둔다.
 */

/** 상황·목적 태그 (고정 목록) */
export type SituationTag = '혼밥' | '데이트' | '모임' | '노포' | '가성비' | '특별한 날';

/** 목록 UI 필터용 음식 종류 묶음 */
export type CuisineGroup =
  | '한식'
  | '일식'
  | '중식·아시안'
  | '양식'
  | '면·국밥'
  | '고기·구이'
  | '해산물'
  | '분식'
  | '카페·디저트'
  | '주점'
  | '기타';

/** 3축 검증 축 */
export type SourceAxis = 'guide' | 'public' | 'trend';

/** 3축 스키마의 검증 출처 1건 (awards와 호환 유지) */
export interface VerificationSource {
  /** guide(미쉐린·블루리본·아시아 50·코릿) · public(백년가게·지자체 명단) · trend(캐치테이블·식신·다이닝코드·네이버 예약·방송/유튜브·흑백요리사) */
  axis: SourceAxis;
  /** 출처명. 예: "블루리본 서베이 2026", "식신 별 인증 맛집 2026" */
  name: string;
  /** 인증 연도 */
  year: number;
  /** 공개 출처로 직접 확인했는지 */
  verified: boolean;
  /** 확인한 공개 URL */
  sourceUrl: string;
}

/** 인증 1건 — 실제로 확인한 출처만 담는다 */
export interface Award {
  /** 인증 주체 또는 프로그램명. 예: "미쉐린 가이드 서울 & 부산 2026", "성시경의 먹을텐데 (YouTube)" */
  source: string;
  /** 인증 종류. 예: "미쉐린 2스타", "빕 구르망", "블루리본 3개", "식신 3스타", "캐치테이블 어워즈", "다이닝코드 랭킹", "코릿 TOP 50", "흑백요리사 출연", "백년가게", "방송·유튜브 출연" */
  category: string;
  /** 인증·방영 연도 (정수, 4자리 — 2027 블루리본까지) */
  year: number;
  /** 공개 출처로 직접 확인했는지 여부. 항상 true인 항목만 싣는다 */
  verified: boolean;
  /** 확인한 공개 URL (공식 목록·기사·영상 URL) */
  sourceUrl: string;
  /** 마지막으로 확인한 날짜 (ISO YYYY-MM-DD) */
  lastChecked: string;
  /** 같은 인증을 받은 연도 전체 (선택). 예: [2024, 2026, 2027] */
  years?: number[];
  /** 방송 회차·셰프명 등 추가 표기 (선택). 예: "1002회" */
  note?: string;
}

/** 대표 메뉴 1개 (네이버지도 메뉴판 또는 유튜브 영상 소개 메뉴에서 확인된 것만) */
export interface SignatureMenu {
  name: string;
  /** 메뉴판 표시 가격 문자열. 예: "25,000원" — 확인 안 되면 null */
  price: string | null;
  /** 출처 메모. 예: "유튜브 영상 소개 메뉴" */
  note?: string;
}

/** 공식 출처 링크 1개 (미쉐린·블루리본·백년가게·유튜브 등) */
export interface OfficialUrl {
  label: string;
  url: string;
}

/** 식당 1곳 */
export interface Restaurant {
  /** 영문 소문자·숫자·하이픈 슬러그, 전체에서 유일 */
  id: string;
  /** 식당 이름 */
  name: string;
  /** 시·도 (예: "서울", "부산", "강원") */
  region: string;
  /** 시·군·구 (예: "종로구", "강릉시", "철원군"). 확인 안 되면 "" */
  area: string;
  /** 세부 지역 — area와 같은 값 (3축 스키마 표준 필드) */
  subRegion: string;
  /** 대표 음식 종류 (예: "평양냉면", "가이세키") */
  cuisine: string;
  /** 목록 필터용 음식 묶음 */
  cuisineGroup: CuisineGroup;
  /** 한 줄 요약 — 검증된 사실만으로 */
  summary: string;
  /** 상황·목적 태그 (1개 이상) */
  tags: SituationTag[];
  /** 도로명 주소. 확인된 경우에만, 아니면 null */
  address: string | null;
  /** 영업시간(요일별 요약). 확인된 경우에만, 아니면 null */
  hours: string | null;
  /** 브레이크타임. 확인된 경우에만, 아니면 null */
  breakTime: string | null;
  /** 라스트오더. 확인된 경우에만, 아니면 null */
  lastOrder: string | null;
  /** 휴무일. 확인된 경우에만, 아니면 null */
  closedDays: string | null;
  /** 전화번호. 확인된 경우에만, 아니면 null */
  phone: string | null;
  /** 대표 메뉴 가격대 (메뉴판 가격의 최소~최대). 확인 안 되면 null */
  priceRange: string | null;
  /** 대표 메뉴 목록 (최대 10개) */
  signatureMenus: SignatureMenu[];
  /** 주차 정보. 예: "주차 가능", "발렛파킹" — 확인된 경우에만 */
  parking: string | null;
  /** 예약 정보. 예: "예약 가능" — 확인된 경우에만 */
  reservation: string | null;
  /** 방문자 평점 (0~5). 실제 확인된 경우에만, 아니면 null */
  rating: number | null;
  /** 확인한 리뷰 수. 없으면 null */
  reviewCount: number | null;
  /** 평점 출처. 예: "네이버지도", "카카오맵" — rating이 null 이면 null */
  ratingSource: string | null;
  /** 평점을 확인한 날짜 (YYYY-MM-DD) */
  ratingCheckedAt: string | null;
  /** 인증·출처 목록 (1개 이상) */
  awards: Award[];
  /** 3축 검증 출처 목록 (guide · public · trend) — awards에서 파생, awards와 호환 유지 */
  sources: VerificationSource[];
  /** 공식 출처 링크 목록 */
  officialUrls: OfficialUrl[];
  /** 엄선 등급: 1 최상위(미쉐린 스타·빕·블루리본 3개·교차검증), 2 엄선(블루리본 2개·단독 고평점 등), 3 기존 단일 인증 */
  qualityTier: 1 | 2 | 3;
  /** 서로 다른 검증 출처 "가족" 수 (미쉐린=1 · 블루리본=1 · 백년가게=1 · 캐치테이블=1 · 식신=1 · 다이닝코드=1 · 코릿=1 · 네이버 예약=1 · 아시아 50=1 · 지자체 공인=1 · 방송·유튜브 프로그램 각 1) */
  crossVerifiedCount: number;
  /** 영업 상태 (예: "영업 중") */
  status: string;
  /** 최근 영업 상태를 확인한 날짜 (YYYY-MM-DD) 또는 null */
  statusCheckedAt: string | null;
  /** 이 식당 정보의 마지막 확인일 (상태·평점·인증 lastChecked 중 최신) */
  lastChecked: string;
  /** 네이버 지도에서 여는 URL */
  naverMapUrl: string;
  /** 선정 근거 (내부 추적용) */
  provenance?: { origin: string; basis: string[] };
}

/** data/restaurants.json 전체 구조 */
export interface RestaurantDataFile {
  meta: {
    title: string;
    generatedAt: string;
    lastChecked: string;
    count: number;
    criteria: string;
    tags: SituationTag[];
    counts: Record<string, number>;
    axes?: Record<string, string>;
    sources?: Record<string, number>;
    byRegion?: Record<string, number>;
    subRegions?: Record<string, Record<string, number>>;
  };
  restaurants: Restaurant[];
}

/** 선별 필터 */
export interface Filters {
  /** 시·도. null/undefined/'all'이면 전체 */
  region?: string | null;
  /** 시·군·구. null/undefined이면 해당 시·도 전체 */
  area?: string | null;
  /** 상황·목적 태그. null/undefined이면 전체 */
  tag?: SituationTag | null;
  /** 교차 검증(2개 이상 출처)만 보기 */
  crossVerifiedOnly?: boolean;
  /** 블루리본 인증(2개·3개·새 맛집·1개·수록)만 보기 */
  blueRibbonOnly?: boolean;
  /** 영업시간이 확인된 곳만 보기 */
  hasHours?: boolean;
  /** 음식 종류 묶음. null/undefined/'all'이면 전체 */
  cuisineGroup?: CuisineGroup | string | null;
  /** 인증 필터: all | cross | michelin | blueribbon | catchtable | siksin | diningcode | koreat | naverreserve | asia50 | blackwhite | localgov | baeknyeon | media */
  award?: string | null;
  /** 검색어 (이름·지역·음식·메뉴) */
  q?: string | null;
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
