/**
 * Top 3 Eats — 선별 로직
 *
 * - 교차 검증(인증 2개 이상)을 먼저 보여 준다.
 * - 같은 등급 안에서는 인증 수가 많은 순 → '특별한 날' 전용이 아닌 곳(매일 가기 좋은 곳) 순 → id 순으로 정렬해
 *   결과가 항상 같도록(결정적) 만든다.
 * - '다른 3곳 보기'는 정렬된 목록을 3개씩 원형으로 잘라 보여 준다.
 *   후보가 6곳 이상이면 직전 3곳과 절대 겹치지 않는다.
 */

export const SELECTION_SIZE = 3;

/** @typedef {import('../data/types.js').Restaurant} Restaurant */
/** @typedef {import('../data/types.js').Filters} Filters */
/** @typedef {import('../data/types.js').SelectionResult} SelectionResult */
/** @typedef {import('../data/types.js').RelaxationOption} RelaxationOption */

/**
 * 인증 개수 (교차 검증 판단 기준).
 * @param {Restaurant} restaurant
 * @returns {number}
 */
export function awardCount(restaurant) {
  return Array.isArray(restaurant?.awards) ? restaurant.awards.length : 0;
}

/**
 * 인증이 2개 이상이면 교차 검증된 식당.
 * @param {Restaurant} restaurant
 * @returns {boolean}
 */
export function isCrossVerified(restaurant) {
  return awardCount(restaurant) >= 2;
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
 * 정렬 비교자. 음수면 a가 먼저.
 * @param {Restaurant} a
 * @param {Restaurant} b
 * @returns {number}
 */
export function compareRank(a, b) {
  const cross = Number(isCrossVerified(b)) - Number(isCrossVerified(a));
  if (cross !== 0) return cross;

  const awards = awardCount(b) - awardCount(a);
  if (awards !== 0) return awards;

  const special = Number(isSpecialOccasion(a)) - Number(isSpecialOccasion(b));
  if (special !== 0) return special;

  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * 필터 조건에 맞는지.
 * @param {Restaurant} restaurant
 * @param {Filters} [filters]
 * @returns {boolean}
 */
export function matchesFilters(restaurant, filters = {}) {
  const { region, area, tag } = filters;
  if (region && restaurant.region !== region) return false;
  if (area && restaurant.area !== area) return false;
  if (tag && !(restaurant.tags ?? []).includes(tag)) return false;
  return true;
}

/**
 * 지역·세부지역·상황으로 거른 뒤 순위대로 정렬한 새 배열.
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
    const next = { region, area, tag, ...patch };
    const count = rankRestaurants(restaurants, next).length;
    options.push({ label, filters: next, count });
  };

  if (tag) push({ tag: null }, `‘${tag}’ 조건 빼기`);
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
    if (!isOpen(r) || r.region !== region) continue;
    counts.set(r.area, (counts.get(r.area) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([area, count]) => ({ area, count }))
    .sort((a, b) => b.count - a.count || a.area.localeCompare(b.area, 'ko'));
}
