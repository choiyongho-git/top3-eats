/**
 * 거르삼 — 선별·필터·정렬 로직
 *
 * - 엄선 등급(qualityTier: 1 미쉐린·블루리본 3개·교차검증 / 2 블루리본 2개·단독 엄선 / 3 기존 단일 인증) 순
 * - 같은 등급에서는 3축 검증 수(가이드·공공·트렌드) 많은 순 → 가이드 출처 많은 순 → 교차 검증 수 많은 순 → 인증 수 많은 순 → '특별한 날' 전용이 아닌 곳 → id 순(결정적)
 * - '다른 3곳 보기'는 정렬된 목록을 3개씩 원형으로 잘라 보여 준다.
 *   후보가 6곳 이상이면 직전 3곳과 절대 겹치지 않는다.
 */

export const SELECTION_SIZE = 3;

/** 3축 검증: 가이드(guide) · 공공(public) · 트렌드(trend) */
export const AXES = ['guide', 'public', 'trend'];
export const AXIS_LABELS = { guide: '가이드', public: '공공', trend: '트렌드' };

/** @typedef {import('../data/types.js').Restaurant} Restaurant */
/** @typedef {import('../data/types.js').Filters} Filters */
/** @typedef {import('../data/types.js').SelectionResult} SelectionResult */
/** @typedef {import('../data/types.js').RelaxationOption} RelaxationOption */

/**
 * 인증 1건이 어느 축에 속하는지.
 * - guide(가이드): 미쉐린 · 블루리본 · 아시아 50 베스트 · 라 리스트 · 코릿
 * - public(공공): 백년가게 · 서울미래유산 · 착한가격업소 · 지자체 공식 명단(세종사랑맛집·서부내륙권맛집·광주미식주간)
 * - trend(트렌드): 캐치테이블 · 식신 · 다이닝코드 · 네이버 예약 · 방송/유튜브 · 흑백요리사
 * @param {{source?: string, category?: string, name?: string}} award
 * @returns {'guide' | 'public' | 'trend'}
 */
export function axisOfAward(award) {
  const src = String(award?.source ?? award?.name ?? '');
  const cat = String(award?.category ?? '');
  // 지자체 명단의 source에는 '블루리본 서베이' 협업 문구가 포함되므로 public을 먼저 판별한다.
  if (/백년가게|중소벤처기업부|서울미래유산|착한가격|세종사랑맛집|서부내륙권|광주미식주간|지자체/.test(src) || cat === '백년가게') {
    return 'public';
  }
  if (/미쉐린|블루리본|아시아 50|코릿|라 리스트|La Liste/i.test(src) || cat.startsWith('블루리본') || cat.includes('미쉐린')) {
    return 'guide';
  }
  return 'trend';
}

/**
 * 식당의 검증 출처 목록. 데이터에 `sources`가 있으면 그대로, 없으면 `awards`에서 파생한다.
 * @param {Restaurant} restaurant
 * @returns {{axis: 'guide'|'public'|'trend', name: string, year: number, verified: boolean, sourceUrl: string}[]}
 */
export function sourcesOf(restaurant) {
  if (Array.isArray(restaurant?.sources)) return restaurant.sources;
  return (Array.isArray(restaurant?.awards) ? restaurant.awards : []).map((a) => ({
    axis: axisOfAward(a), name: String(a.source ?? ''), year: Number(a.year ?? 0),
    verified: a.verified === true, sourceUrl: String(a.sourceUrl ?? ''),
  }));
}

/**
 * 식당이 충족하는 축 목록 (guide → public → trend 순).
 * @param {Restaurant} restaurant
 * @returns {('guide'|'public'|'trend')[]}
 */
export function axesOf(restaurant) {
  const set = new Set(sourcesOf(restaurant).map((s) => s.axis));
  return AXES.filter((a) => set.has(a));
}

/** 축 수 (1~3) */
export function axisVerificationCount(restaurant) {
  return axesOf(restaurant).length;
}

/** '3축 검증' | '2축 검증' | '단일 검증' */
export function axisVerificationLabel(restaurant) {
  const n = axisVerificationCount(restaurant);
  return n >= 3 ? '3축 검증' : n === 2 ? '2축 검증' : '단일 검증';
}

/** 축별 출처 그룹 */
export function sourcesByAxis(restaurant) {
  const out = { guide: [], public: [], trend: [] };
  for (const s of sourcesOf(restaurant)) {
    if (out[s.axis]) out[s.axis].push(s);
  }
  return out;
}

/**
 * 인증 개수 (배지 수).
 * @param {Restaurant} restaurant
 * @returns {number}
 */
export function awardCount(restaurant) {
  return Array.isArray(restaurant?.awards) ? restaurant.awards.length : 0;
}

/**
 * 서로 다른 검증 출처 수. 데이터에 crossVerifiedCount가 있으면 그 값을 쓴다.
 * @param {Restaurant} restaurant
 * @returns {number}
 */
export function crossVerificationCount(restaurant) {
  if (Number.isInteger(restaurant?.crossVerifiedCount)) return restaurant.crossVerifiedCount;
  const keys = new Set();
  for (const a of restaurant?.awards ?? []) {
    const cat = String(a.category ?? '');
    const src = String(a.source ?? '');
    if (cat.includes('미쉐린') || cat === '빕 구르망' || src.includes('미쉐린')) keys.add('michelin');
    else if (cat.includes('블루리본') || src.includes('블루리본')) keys.add('blueribbon');
    else if (cat.includes('백년가게') || src.includes('백년가게')) keys.add('baeknyeon');
    else keys.add('media:' + src.replace(/\s*\(YouTube\)\s*/, '').toLowerCase());
  }
  return keys.size;
}

/**
 * 인증이 2개 이상의 서로 다른 출처(교차 검증)인 식당.
 * @param {Restaurant} restaurant
 * @returns {boolean}
 */
export function isCrossVerified(restaurant) {
  if (Number.isInteger(restaurant?.crossVerifiedCount)) return restaurant.crossVerifiedCount >= 2;
  return crossVerificationCount(restaurant) >= 2;
}

/**
 * '특별한 날' 전용 태그가 붙은 식당인지.
 * @param {Restaurant} restaurant
 * @returns {boolean}
 */
export function isSpecialOccasion(restaurant) {
  return Array.isArray(restaurant?.tags) && restaurant.tags.includes('특별한 날');
}

/**
 * 영업 중으로 볼 수 있는 식당인지 (폐업·영업 종료는 제외).
 * @param {Restaurant} restaurant
 * @returns {boolean}
 */
export function isOpen(restaurant) {
  const status = String(restaurant?.status ?? '');
  return !status.includes('폐업') && !status.includes('영업 종료');
}

/**
 * 엄선 등급. 데이터에 qualityTier가 없으면 교차 검증 여부로 추정한다.
 * @param {Restaurant} restaurant
 * @returns {number}
 */
export function qualityTierOf(restaurant) {
  if (Number.isInteger(restaurant?.qualityTier)) return restaurant.qualityTier;
  return isCrossVerified(restaurant) ? 1 : 2;
}

/**
 * 정렬 비교자. 음수면 a가 먼저.
 * @param {Restaurant} a
 * @param {Restaurant} b
 * @returns {number}
 */
export function compareRank(a, b) {
  const tier = qualityTierOf(a) - qualityTierOf(b);
  if (tier !== 0) return tier;

  // 3축(가이드·공공·트렌드) 검증 수 → 가이드 우선
  const axes = axisVerificationCount(b) - axisVerificationCount(a);
  if (axes !== 0) return axes;

  const guide = sourcesOf(b).filter((s) => s.axis === 'guide').length - sourcesOf(a).filter((s) => s.axis === 'guide').length;
  if (guide !== 0) return guide;

  const cross = crossVerificationCount(b) - crossVerificationCount(a);
  if (cross !== 0) return cross;

  const awards = awardCount(b) - awardCount(a);
  if (awards !== 0) return awards;

  const special = Number(isSpecialOccasion(a)) - Number(isSpecialOccasion(b));
  if (special !== 0) return special;

  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * 인증 필터 값에 맞는지.
 * @param {Restaurant} restaurant
 * @param {string | null | undefined} award
 * @returns {boolean}
 */
export function matchesAward(restaurant, award) {
  if (!award || award === 'all') return true;
  const awards = Array.isArray(restaurant?.awards) ? restaurant.awards : [];
  const cats = awards.map((a) => String(a.category ?? ''));
  const srcs = awards.map((a) => String(a.source ?? ''));
  switch (award) {
    case 'cross':
      return isCrossVerified(restaurant);
    case 'michelin':
      return cats.some((c) => c.includes('미쉐린') || c === '빕 구르망') || srcs.some((s) => s.includes('미쉐린'));
    case 'guide':
      return (
        cats.some((c) => c.includes('미쉐린') || c === '빕 구르망' || c.includes('블루리본')) ||
        srcs.some((s) => s.includes('미쉐린') || s.includes('블루리본'))
      );
    case 'blueribbon':
      return cats.some((c) => c.includes('블루리본'));
    case 'catchtable':
      return srcs.some((s) => s.includes('캐치테이블'));
    case 'siksin':
      return srcs.some((s) => s.includes('식신'));
    case 'diningcode':
      return srcs.some((s) => s.includes('다이닝코드'));
    case 'koreat':
      return srcs.some((s) => s.includes('코릿'));
    case 'naverreserve':
      return srcs.some((s) => s.includes('네이버 예약'));
    case 'localgov':
      return srcs.some((s) => /세종사랑맛집|서부내륙권|광주미식주간|지자체/.test(s));
    case 'blackwhite':
      return srcs.some((s) => s.includes('흑백요리사'));
    case 'asia50':
      return srcs.some((s) => s.includes('아시아 50'));
    case 'baeknyeon':
      return cats.some((c) => c.includes('백년가게'));
    case 'media':
      return cats.some((c) => c.includes('방송·유튜브'));
    default:
      return true;
  }
}

/**
 * 검색어(q)가 식당 정보 어딘가에 모두 포함되는지 (공백 무시, 여러 단어는 AND).
 * @param {Restaurant} restaurant
 * @param {string | null | undefined} q
 * @returns {boolean}
 */
export function matchesQuery(restaurant, q) {
  const query = String(q ?? '').trim().toLowerCase();
  if (!query) return true;
  const hay = [
    restaurant.name,
    restaurant.region,
    restaurant.area,
    restaurant.cuisine,
    restaurant.cuisineGroup,
    restaurant.summary,
    ...(restaurant.tags ?? []),
    ...(restaurant.signatureMenus ?? []).map((m) => m.name),
  ]
    .join(' ')
    .toLowerCase()
    .replace(/\s+/g, '');
  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((tok) => hay.includes(tok.replace(/\s+/g, '')));
}

/**
 * 필터 조건에 맞는지.
 * @param {Restaurant} restaurant
 * @param {Filters} [filters]
 * @returns {boolean}
 */
export function matchesFilters(restaurant, filters = {}) {
  const {
    region,
    area,
    tag,
    crossVerifiedOnly,
    blueRibbonOnly,
    hasHours,
    cuisineGroup,
    award,
    q,
  } = filters;
  if (region && region !== 'all' && restaurant.region !== region) return false;
  if (area && restaurant.area !== area) return false;
  if (tag && !(restaurant.tags ?? []).includes(tag)) return false;
  if (crossVerifiedOnly && !isCrossVerified(restaurant)) return false;
  if (blueRibbonOnly && !(restaurant.awards ?? []).some((a) => String(a.category ?? '').includes('블루리본'))) return false;
  if (hasHours && !restaurant.hours) return false;
  if (cuisineGroup && cuisineGroup !== 'all' && restaurant.cuisineGroup !== cuisineGroup) return false;
  if (!matchesAward(restaurant, award)) return false;
  if (!matchesQuery(restaurant, q)) return false;
  return true;
}

/**
 * 필터로 거른 뒤 순위대로 정렬한 새 배열.
 * @param {Restaurant[]} restaurants
 * @param {Filters} [filters]
 * @returns {Restaurant[]}
 */
export function rankRestaurants(restaurants, filters = {}) {
  return (restaurants ?? [])
    .filter((r) => isOpen(r) && matchesFilters(r, filters))
    .slice()
    .sort(compareRank);
}

/**
 * 필터에 맞는 식당 목록(정렬 포함).
 * @param {Restaurant[]} restaurants
 * @param {Filters} [filters]
 * @returns {Restaurant[]}
 */
export function filterRestaurants(restaurants, filters = {}) {
  return rankRestaurants(restaurants, filters);
}

/** 두 정수의 최대공약수 */
function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

/**
 * 원형 3곳 선택.
 * @param {Restaurant[]} restaurants 전체 식당 목록
 * @param {Filters & { page?: number }} [options]
 * @returns {SelectionResult}
 */
export function selectTop3(restaurants, options = {}) {
  const { page = 0, ...filters } = options;
  const ranked = rankRestaurants(restaurants, filters);
  const total = ranked.length;

  if (total === 0) {
    return { items: [], page: 0, total: 0, hasMore: false, isPartial: true, maxPage: 0 };
  }

  const maxPage = total <= SELECTION_SIZE ? 1 : total / gcd(total, SELECTION_SIZE);
  const safePage = ((Math.trunc(page) % maxPage) + maxPage) % maxPage;
  const start = (safePage * SELECTION_SIZE) % total;
  const items = [];
  for (let i = 0; i < Math.min(SELECTION_SIZE, total); i += 1) {
    items.push(ranked[(start + i) % total]);
  }

  return {
    items,
    page: safePage,
    total,
    hasMore: total > SELECTION_SIZE,
    isPartial: total < SELECTION_SIZE,
    maxPage,
  };
}

/**
 * 후보가 부족할 때 보여 줄 조건 완화 제안.
 * @param {Restaurant[]} restaurants
 * @param {Filters} [filters]
 * @returns {RelaxationOption[]}
 */
export function relaxationOptions(restaurants, filters = {}) {
  const { region = null, area = null, tag = null } = filters;
  const options = [];
  const push = (patch, label) => {
    const next = { ...filters, region, area, tag, ...patch };
    const count = rankRestaurants(restaurants, next).length;
    options.push({ label, filters: next, count });
  };

  if (tag) push({ tag: null }, `‘${tag}’ 조건 빼기`);
  if (filters.cuisineGroup) push({ cuisineGroup: null }, `‘${filters.cuisineGroup}’ 종류 빼기`);
  if (filters.crossVerifiedOnly) push({ crossVerifiedOnly: false }, '교차검증만 빼기');
  if (filters.blueRibbonOnly) push({ blueRibbonOnly: false }, '블루리본만 빼기');
  if (filters.hasHours) push({ hasHours: false }, '영업시간 확인됨 빼기');
  if (area) push({ area: null }, `${area} 말고 ${region} 전체`);
  if (tag && area) push({ tag: null, area: null }, `상황·세부지역 모두 빼고 ${region} 전체`);

  return options.filter((o) => o.count > 0);
}

/**
 * 데이터에 등장하는 시·도 목록 (후보 수 많은 순).
 * @param {Restaurant[]} restaurants
 * @returns {{ region: string, count: number }[]}
 */
export function listRegions(restaurants) {
  const counts = new Map();
  for (const r of restaurants ?? []) {
    if (!isOpen(r)) continue;
    counts.set(r.region, (counts.get(r.region) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([region, count]) => ({ region, count }))
    .sort((a, b) => b.count - a.count || a.region.localeCompare(b.region, 'ko'));
}

/**
 * 한 시·도 안의 시·군·구 목록 (후보 수 많은 순).
 * @param {Restaurant[]} restaurants
 * @param {string} region
 * @returns {{ area: string, count: number }[]}
 */
export function listAreas(restaurants, region) {
  const counts = new Map();
  for (const r of restaurants ?? []) {
    if (!isOpen(r) || r.region !== region || !r.area) continue;
    counts.set(r.area, (counts.get(r.area) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([area, count]) => ({ area, count }))
    .sort((a, b) => b.count - a.count || a.area.localeCompare(b.area, 'ko'));
}

/**
 * 음식 종류(cuisineGroup) 목록 (후보 수 많은 순).
 * @param {Restaurant[]} restaurants
 * @param {Filters} [filters] cuisineGroup 외 필터를 적용한 후보 수
 * @returns {{ group: string, count: number }[]}
 */
export function listCuisineGroups(restaurants, filters = {}) {
  const base = { ...filters, cuisineGroup: null };
  const counts = new Map();
  for (const r of restaurants ?? []) {
    if (!isOpen(r) || !r.cuisineGroup) continue;
    if (!matchesFilters(r, base)) continue;
    counts.set(r.cuisineGroup, (counts.get(r.cuisineGroup) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([group, count]) => ({ group, count }))
    .sort((a, b) => b.count - a.count || a.group.localeCompare(b.group, 'ko'));
}

/**
 * 저장함(localStorage 문자열) 파싱 — 잘못된 값은 빈 배열.
 * @param {string | null | undefined} raw
 * @returns {string[]}
 */
export function parseBookmarks(raw) {
  try {
    const v = JSON.parse(raw ?? '[]');
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((x) => typeof x === 'string' && x.length > 0))];
  } catch {
    return [];
  }
}

/**
 * 저장함 토글 — 새 배열 반환(불변).
 * @param {string[]} ids
 * @param {string} id
 * @returns {string[]}
 */
export function toggleBookmarkIds(ids, id) {
  const list = Array.isArray(ids) ? ids : [];
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

/**
 * 저장한 식당을 저장한 순서(최근 저장이 앞)로 정렬해 돌려준다.
 * @param {Restaurant[]} restaurants
 * @param {string[]} ids
 * @returns {Restaurant[]}
 */
export function savedRestaurants(restaurants, ids) {
  const byId = new Map((restaurants ?? []).map((r) => [r.id, r]));
  return (ids ?? [])
    .slice()
    .reverse()
    .map((id) => byId.get(id))
    .filter((r) => r && isOpen(r));
}
