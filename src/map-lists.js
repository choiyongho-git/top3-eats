/* 거르삼 — 권역별 네이버지도 모음 순수 로직 (DOM 없음 · 단위 테스트 대상) */

export const MAP_CHECK_KEY = 'georeusam-map-checked';
export const MAP_PAGE = 40;

const CHECKED_ID = /^[a-z0-9-]+$/;

/** localStorage 문자열 → 저장 체크한 식당 id 배열 (중복·잘못된 값 제거) */
export function parseMapChecked(raw) {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    const out = [];
    for (const id of list) {
      if (typeof id === 'string' && CHECKED_ID.test(id) && !out.includes(id)) out.push(id);
    }
    return out;
  } catch {
    return [];
  }
}

/** 저장 체크 토글 — 새 배열 반환 (원본 불변) */
export function toggleMapChecked(ids, id) {
  if (!CHECKED_ID.test(String(id ?? ''))) return Array.isArray(ids) ? ids.slice() : [];
  const list = Array.isArray(ids) ? ids : [];
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

const norm = (value) => String(value ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

/** 검색어(q)·저장 안 한 곳만(unsavedOnly) 필터 — 이름·세부지역·시도·음식으로 매칭 */
export function filterMapItems(items, { q = '', unsavedOnly = false, checked = [] } = {}) {
  const list = Array.isArray(items) ? items : [];
  const needle = norm(q);
  const checkedSet = checked instanceof Set ? checked : new Set(Array.isArray(checked) ? checked : []);
  return list.filter((item) => {
    if (unsavedOnly && checkedSet.has(item.id)) return false;
    if (!needle) return true;
    const hay = norm([item.name, item.area, item.region, item.cuisine].join(' '));
    return hay.includes(needle);
  });
}

/** 권역 하나의 저장 진행률 — { saved, total, percent } */
export function regionProgress(list, checked = []) {
  const items = Array.isArray(list?.items) ? list.items : [];
  const checkedSet = checked instanceof Set ? checked : new Set(Array.isArray(checked) ? checked : []);
  const total = items.length;
  const saved = items.reduce((n, item) => n + (checkedSet.has(item.id) ? 1 : 0), 0);
  const percent = total === 0 ? 0 : Math.round((saved / total) * 100);
  return { saved, total, percent };
}

/** 진행률 문구 — 예: "3 / 37 저장함" */
export function progressLabel(saved, total) {
  return `${saved} / ${total} 저장함`;
}

/** 링크 유형 표시 — placeId 직통(장소) vs 검색 */
export function linkKindLabel(kind) {
  return kind === 'place' ? '장소' : '검색';
}

/** 권역 key에 해당하는 목록 (없으면 첫 권역) */
export function mapListByKey(doc, key) {
  const lists = Array.isArray(doc?.lists) ? doc.lists : [];
  return lists.find((l) => l.key === key) ?? lists[0] ?? null;
}
