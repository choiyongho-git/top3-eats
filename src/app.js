import {
  SELECTION_SIZE,
  AXIS_LABELS,
  axesOf,
  axisVerificationLabel,
  filterRestaurants,
  listAreas,
  listCuisineGroups,
  listRegions,
  parseBookmarks,
  relaxationOptions,
  savedRestaurants,
  selectTop3,
  sourcesOf,
  toggleBookmarkIds,
} from './select-top3.js';
import {
  MAP_CHECK_KEY,
  MAP_PAGE,
  buildMyPlacesCsv,
  filterMapItems,
  linkKindLabel,
  mapListByKey,
  myPlaceItems,
  parseMapChecked,
  progressLabel,
  regionProgress,
  toggleMapChecked,
} from './map-lists.js';

const SITUATION_TAGS = ['혼밥', '데이트', '모임', '노포', '가성비', '특별한 날'];
const SAVED_KEY = 'top3-saved';
const REVIEW_KEY = 'georeusam-reviews';
const REVIEW_SUMMARY_MIN = 3; // 리뷰 3개 이상일 때만 평균 별점·개수 노출
const REVIEW_LOW_TEXT = '소중한 피드백을 기다리고 있어요.';
/* 관리자 이메일은 HTML·소스에 평문으로 두지 않고, 버튼 클릭 시에만 조합해요 */
const adminEmail = () => ['cyh050404', 'naver.com'].join('@');
const LIST_PAGE = 24;
const ALL_SIDO = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];

const PROGRAM_SHORT = {
  '성시경의 먹을텐데': '먹을텐데',
  '풍자 또간집': '또간집',
  '놀면 뭐하니': '놀면 뭐하니',
  '맵하니 Maphany': '맵하니',
  '백종원 님아 그 시장을 가오': '님아 그 시장',
  'SBS 생활의 달인': '생활의 달인',
  'TV조선 식객 허영만의 백반기행': '백반기행',
  'Netflix 흑백요리사': '흑백요리사',
};

const AWARD_ORDER = [
  ['미쉐린 3스타', 1], ['미쉐린 2스타', 2], ['미쉐린 1스타', 3], ['빕 구르망', 4], ['미쉐린 그린 스타', 5],
  ['블루리본 3개', 6], ['블루리본 2개', 7], ['아시아 50 베스트', 8], ['식신 3스타', 9], ['백년가게', 10],
  ['블루리본 새 맛집', 11], ['블루리본 1개', 12], ['블루리본 수록', 13], ['식신 2스타', 14], ['식신 1스타', 15],
  ['코릿 TOP 50', 16], ['코릿 제주 TOP 30', 17], ['코릿 스타트업 TOP 10', 18], ['캐치테이블 어워즈', 19],
  ['다이닝코드 랭킹', 20], ['세종사랑맛집', 21], ['서부내륙권 맛집', 22], ['광주미식주간 참여매장', 23],
  ['네이버 예약 인기', 24], ['식신 더 테이블', 25], ['흑백요리사 출연', 26], ['방송·유튜브 출연', 27],
];

const $ = (sel) => document.querySelector(sel);

const els = {
  home: $('#home'),
  results: $('#results'),
  loading: $('#loadingState'),
  error: $('#errorState'),
  errorDetail: $('#errorDetail'),
  offlineNote: $('#offlineNote'),
  offlineNoteText: $('#offlineNoteText'),
  offlineRetry: $('#offlineRetry'),
  retryBtn: $('#retryBtn'),
  regionBtn: $('#regionBtn'),
  tagBtn: $('#tagBtn'),
  regionValue: $('#regionValue'),
  tagValue: $('#tagValue'),
  goBtn: $('#goBtn'),
  homeHint: $('#homeHint'),
  crossChip: $('#crossChip'),
  brChip: $('#brChip'),
  cuisineChip: $('#cuisineChip'),
  cuisineChipValue: $('#cuisineChipValue'),
  hoursChip: $('#hoursChip'),
  resultScope: $('#resultScope'),
  changeBtn: $('#changeBtn'),
  emptyNotice: $('#emptyNotice'),
  cards: $('#cards'),
  moreBtn: $('#moreBtn'),
  moreHint: $('#moreHint'),
  listBtn: $('#listBtn'),
  listView: $('#listView'),
  listTitle: $('#listTitle'),
  listCount: $('#listCount'),
  listSearch: $('#listSearch'),
  listRegion: $('#listRegion'),
  listCuisine: $('#listCuisine'),
  listAwardChips: $('#listAwardChips'),
  listAwardMore: $('#listAwardMore'),
  listFilterMoreBtn: $('#listFilterMoreBtn'),
  listItems: $('#listItems'),
  listMore: $('#listMore'),
  listEmpty: $('#listEmpty'),
  savedView: $('#savedView'),
  savedItems: $('#savedItems'),
  savedEmpty: $('#savedEmpty'),
  savedGoList: $('#savedGoList'),
  savedTitleCount: $('#savedTitleCount'),
  mapsView: $('#mapsView'),
  mapsTotalCount: $('#mapsTotalCount'),
  mapsRegions: $('#mapsRegions'),
  mapsProgressText: $('#mapsProgressText'),
  mapsProgressFill: $('#mapsProgressFill'),
  mapsFilterCount: $('#mapsFilterCount'),
  mapsSearch: $('#mapsSearch'),
  mapsUnsavedChip: $('#mapsUnsavedChip'),
  mapsMyOnlyChip: $('#mapsMyOnlyChip'),
  mapsMyOnlyCount: $('#mapsMyOnlyCount'),
  mapsCsvMine: $('#mapsCsvMine'),
  mapsState: $('#mapsState'),
  mapsStateTitle: $('#mapsStateTitle'),
  mapsRetry: $('#mapsRetry'),
  mapsEmpty: $('#mapsEmpty'),
  mapsItems: $('#mapsItems'),
  mapsMore: $('#mapsMore'),
  tabHome: $('#tabHome'),
  tabList: $('#tabList'),
  tabMaps: $('#tabMaps'),
  tabSaved: $('#tabSaved'),
  savedCount: $('#savedCount'),
  backdrop: $('#backdrop'),
  sheet: $('#sheet'),
  sheetTitle: $('#sheetTitle'),
  sheetClose: $('#sheetClose'),
  sheetBody: $('#sheetBody'),
  reviewForm: $('#reviewForm'),
  reviewNick: $('#reviewNick'),
  reviewText: $('#reviewText'),
  reviewSummary: $('#reviewSummary'),
  reviewList: $('#reviewList'),
  reviewCountBadge: $('#reviewCountBadge'),
  reviewMailBtn: $('#reviewMailBtn'),
  copyEmailBtn: $('#copyEmailBtn'),
  mailAdminBtn: $('#mailAdminBtn'),
  themeBtn: $('#themeBtn'),
  themeIcon: $('#themeIcon'),
  themeColorMeta: $('#themeColorMeta'),
  toast: $('#toast'),
};

const state = {
  restaurants: [],
  region: '서울',
  area: null,
  tag: null,
  page: 0,
  view: 'home', // home | results | list | maps | saved
  filters: { crossOnly: false, blueRibbonOnly: false, cuisineGroup: null, hasHours: false },
  list: { q: '', region: 'all', cuisine: 'all', award: 'all', limit: LIST_PAGE },
  map: { doc: null, loading: false, region: null, q: '', unsavedOnly: false, myOnly: false, limit: MAP_PAGE, checked: [] },
  saved: [],
  reviews: [],
  rendered: { home: false, list: false, saved: false },
};

let pendingRegion = '서울';
let pendingArea = null;
let lastRelaxOptions = [];
let lastFocus = null;
let sheetKind = null;
let hideTimer = 0;
let toastTimer = 0;
let searchTimer = 0;
let mapSearchTimer = 0;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

function filters() {
  return {
    region: state.region,
    area: state.area,
    tag: state.tag,
    crossVerifiedOnly: state.filters.crossOnly,
    blueRibbonOnly: state.filters.blueRibbonOnly,
    hasHours: state.filters.hasHours,
    cuisineGroup: state.filters.cuisineGroup,
  };
}

function scopeLabel() {
  const parts = [state.region, state.area ?? '전체', state.tag ?? '상황 무관'];
  if (state.filters.cuisineGroup) parts.push(state.filters.cuisineGroup);
  if (state.filters.crossOnly) parts.push('교차검증만');
  if (state.filters.blueRibbonOnly) parts.push('블루리본만');
  if (state.filters.hasHours) parts.push('영업시간 확인됨');
  return parts.join(' · ');
}

function sortedAwards(r) {
  const rank = (a) => {
    const hit = AWARD_ORDER.find(([cat]) => cat === a.category);
    return hit ? hit[1] : 20;
  };
  return (r.awards ?? []).slice().sort((a, b) => rank(a) - rank(b));
}

function badgeLabel(award) {
  const c = award.category ?? '';
  if (c === '방송·유튜브 출연') {
    const base = String(award.source ?? '').replace(/\s*\(YouTube\)\s*$/, '').trim();
    const hit = Object.keys(PROGRAM_SHORT).find((k) => base === k || base.startsWith(k));
    return hit ? PROGRAM_SHORT[hit] : base;
  }
  if (c === '빕 구르망') return '미쉐린 빕 구르망';
  if (c === '미쉐린 그린 스타') return '그린 스타';
  if (c === '흑백요리사 출연') return '흑백요리사';
  if (c === '네이버 예약 인기') return '네이버 예약';
  if (c === '광주미식주간 참여매장') return '광주미식주간';
  if (c === '블루리본 수록') return '블루리본';
  return c;
}

function isSaved(id) {
  return state.saved.includes(id);
}

function ratingText(r) {
  if (r.rating === null || r.rating === undefined) return '';
  const n = r.reviewCount ? ` (${Number(r.reviewCount).toLocaleString('ko-KR')})` : '';
  return `★ ${r.rating}${n}`;
}

/* ── 데이터 로드 ─────────────────────────── */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const FETCH_HEADERS_TIMEOUT_MS = 7000;   // 응답 헤더까지 7초 안에 안 오면 끊고 재시도
const FETCH_BODY_TIMEOUT_MS = 15000;     // 본문 다운로드 15초 타임아웃

/** 상대경로 data/restaurants.json을 가져온다 — 실패 시 3회 재시도(서브패스·커스텀 도메인 모두 ./ 기준 상대경로)
 *  응답 헤더 7초·본문 15초 타임아웃을 두어 연결이 멈춰도 로딩 화면에서 영원히 못 빠져나오지 않는다 */
async function fetchRestaurants() {
  let lastError = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    let timer = null;
    const arm = (ms) => {
      if (!ctrl) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, ms);
    };
    try {
      arm(FETCH_HEADERS_TIMEOUT_MS);
      const opts = { cache: attempt === 0 ? 'default' : 'reload' };
      if (ctrl) opts.signal = ctrl.signal;
      const res = await fetch('data/restaurants.json', opts);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      arm(FETCH_BODY_TIMEOUT_MS);
      const json = await res.json();
      if (!Array.isArray(json.restaurants) || json.restaurants.length === 0) {
        throw new Error('빈 데이터(restaurants[])');
      }
      return json.restaurants;
    } catch (err) {
      lastError = err && err.name === 'AbortError' ? new Error('응답 시간 초과') : err;
      if (attempt < 2) await sleep(250 * (attempt + 1));
    } finally {
      window.clearTimeout(timer);
    }
  }
  throw lastError;
}

/** 네트워크 실패 시 정적 번들(상위 150곳) 폴백 — 화면이 0곳으로 죽지 않게 */
async function loadFallbackRestaurants() {
  const mod = await import('./fallback-data.js');
  if (!Array.isArray(mod.FALLBACK_RESTAURANTS) || mod.FALLBACK_RESTAURANTS.length === 0) {
    throw new Error('폴백 데이터 없음');
  }
  return mod.FALLBACK_RESTAURANTS;
}

function applyRestaurants(list, source) {
  state.restaurants = list;
  const regions = listRegions(state.restaurants);
  if (!regions.some((r) => r.region === state.region)) {
    state.region = regions[0].region;
    state.area = null;
  }
  buildListFilters();
  els.offlineNote.hidden = source !== 'fallback';
  if (source === 'fallback') {
    els.offlineNoteText.textContent = `네트워크 연결이 원활하지 않아 간편 데이터(상위 ${list.length}곳)로 보여드리고 있어요.`;
  }
  els.loading.hidden = true;
  setView('home');
  updateHome();
}

async function loadData() {
  els.home.hidden = true;
  els.results.hidden = true;
  els.listView.hidden = true;
  els.mapsView.hidden = true;
  els.savedView.hidden = true;
  els.error.hidden = true;
  els.errorDetail.hidden = true;
  els.loading.hidden = false;
  els.offlineNote.hidden = true;

  try {
    const list = await fetchRestaurants();
    applyRestaurants(list, 'network');
  } catch (netErr) {
    try {
      const list = await loadFallbackRestaurants();
      applyRestaurants(list, 'fallback');
    } catch (fallbackErr) {
      els.loading.hidden = true;
      els.error.hidden = false;
      els.errorDetail.hidden = false;
      els.errorDetail.textContent = `원인: ${netErr?.message || '네트워크 오류'} · 폴백 ${fallbackErr?.message || '실패'}`;
    }
  }
}

/* ── 화면 전환 ───────────────────────────── */

function setView(view) {
  state.view = view;
  els.home.hidden = view !== 'home';
  els.results.hidden = view !== 'results';
  els.listView.hidden = view !== 'list';
  els.mapsView.hidden = view !== 'maps';
  els.savedView.hidden = view !== 'saved';
  els.loading.hidden = true;
  els.error.hidden = true;
  const tab = view === 'results' ? 'home' : view;
  for (const [id, el] of [['home', els.tabHome], ['list', els.tabList], ['maps', els.tabMaps], ['saved', els.tabSaved]]) {
    el.setAttribute('aria-selected', String(id === tab));
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function switchTab(tab) {
  if (tab === 'maps') {
    // 지도 모음은 식당 데이터와 별도 파일(권역별 네이버지도 링크)을 쓴다
    setView('maps');
    ensureMapsLoaded();
    return;
  }
  if (state.restaurants.length === 0) {
    // 데이터 로드 실패 상태에서 목록 탭을 눌러 '0곳'으로 보이는 것을 막는다
    if (!els.error.hidden) els.error.scrollIntoView({ behavior: 'auto', block: 'center' });
    return;
  }
  if (tab === 'list') {
    setView('list');
    renderList();
  } else if (tab === 'saved') {
    setView('saved');
    renderSaved();
  } else {
    setView('home');
    updateHome();
  }
}

/* ── 홈 화면 ─────────────────────────────── */

function updateHome() {
  els.regionValue.textContent = state.area ? `${state.region} · ${state.area}` : state.region;
  els.tagValue.textContent = state.tag ?? '상관없음';
  els.cuisineChipValue.textContent = state.filters.cuisineGroup ?? '전체';
  els.crossChip.setAttribute('aria-pressed', String(state.filters.crossOnly));
  els.brChip.setAttribute('aria-pressed', String(state.filters.blueRibbonOnly));
  els.hoursChip.setAttribute('aria-pressed', String(state.filters.hasHours));
  const count = filterRestaurants(state.restaurants, filters()).length;
  const scope = state.area ? `${state.region} ${state.area}` : state.region;
  const filtered = state.filters.crossOnly || state.filters.blueRibbonOnly || state.filters.hasHours || state.filters.cuisineGroup;
  els.homeHint.textContent =
    count > 0
      ? `${scope}에서 엄선된 식당 ${count}곳${filtered ? ' (필터 적용)' : ''} · 교차 검증·엄선 등급 순으로 보여드려요`
      : `${scope}에서 고른 조건의 엄선 식당이 아직 없어요`;
}

/* ── 결과 화면 ───────────────────────────── */

function enterResults() {
  state.page = 0;
  setView('results');
  renderResults();
}

function renderResults() {
  const result = selectTop3(state.restaurants, { ...filters(), page: state.page });
  state.page = result.page;

  els.resultScope.textContent = scopeLabel();
  els.cards.innerHTML = result.items.map((r, i) => cardHTML(r, i)).join('');

  els.listBtn.textContent = `전체 목록 보기 (${result.total})`;
  els.listBtn.hidden = result.total === 0;

  els.moreBtn.hidden = !result.hasMore;
  els.moreBtn.disabled = !result.hasMore;

  if (result.total === 0) {
    els.moreHint.textContent = '';
    showNotice('조건에 맞는 엄선 식당이 없어요.', '조건을 조금 넓혀 보세요.', true);
  } else if (result.isPartial) {
    els.moreHint.textContent = '';
    showNotice(
      `조건에 맞는 엄선 식당이 ${result.total}곳뿐이에요.`,
      '조건을 완화하면 더 많은 선택지를 볼 수 있어요.',
      true,
    );
  } else {
    els.emptyNotice.hidden = true;
    els.emptyNotice.innerHTML = '';
    const from = result.page * SELECTION_SIZE + 1;
    const to = from + result.items.length - 1;
    els.moreHint.textContent = `${result.total}곳 중 ${from}–${to}번째 · ‘다른 3곳 보기’는 직전 3곳과 겹치지 않아요`;
  }
}

function showNotice(title, desc, withRelax) {
  const options = withRelax ? relaxationOptions(state.restaurants, filters()).slice(0, 3) : [];
  lastRelaxOptions = options;
  const buttons = options
    .map(
      (opt, i) =>
        `<button class="ghost" type="button" data-action="relax" data-index="${i}">${esc(opt.label)} · ${opt.count}곳</button>`,
    )
    .join('');
  const canReset = Boolean(state.area || state.tag || state.filters.crossOnly || state.filters.blueRibbonOnly || state.filters.hasHours || state.filters.cuisineGroup);
  const canGoSeoul = state.region !== '서울';
  const fallback =
    options.length === 0 && !canReset && canGoSeoul
      ? '<button class="ghost" type="button" data-action="reset-all">서울 전체로 보기</button>'
      : '';
  els.emptyNotice.innerHTML = `
    <p class="notice-title">${esc(title)}</p>
    <p class="notice-desc">${esc(desc)}</p>
    <div class="notice-actions">
      ${buttons}
      ${canReset ? '<button class="ghost" type="button" data-action="reset">조건 초기화</button>' : ''}
      ${fallback}
    </div>`;
  els.emptyNotice.hidden = false;
}

/* ── 상세 시트 ───────────────────────────── */

/** 카드의 출처 칩용 짧은 이름 */
function sourceShortName(name) {
  const s = String(name ?? '');
  if (s.includes('중소벤처기업부')) return '백년가게';
  if (s.includes('블루리본 서베이')) {
    const y = s.match(/(20\d\d)/);
    return y ? `블루리본 ${y[1]}` : '블루리본';
  }
  if (s.includes('미쉐린')) {
    const y = s.match(/(20\d\d)/);
    return y ? `미쉐린 ${y[1]}` : '미쉐린';
  }
  if (s.includes('아시아 50')) return '아시아 50';
  if (s.includes('코릿')) return '코릿';
  if (s.includes('세종사랑맛집')) return '세종사랑맛집';
  if (s.includes('서부내륙권')) return '서부내륙권맛집';
  if (s.includes('광주미식주간')) return '광주미식주간';
  if (s.includes('캐치테이블')) return '캐치테이블';
  if (s.includes('식신')) return '식신';
  if (s.includes('다이닝코드')) return '다이닝코드';
  if (s.includes('네이버 예약')) return '네이버 예약';
  if (s.includes('흑백요리사')) return '흑백요리사';
  return s.replace(/\s*\(YouTube\)\s*$/, '').replace(/\s*\d{4}.*$/, '').trim().slice(0, 10);
}

/** 카드: 교차축 배지 + 대표 출처 2개(+N) */
function cardAxisHTML(r) {
  const axes = axesOf(r);
  const label = axisVerificationLabel(r);
  return `<span class="axis-badge axis-${axes.length}" title="${esc(axes.map((a) => AXIS_LABELS[a]).join(' · '))}"><span class="axis-dots" aria-hidden="true">${axes.map(() => '<i></i>').join('')}</span>${esc(label)}</span>`;
}

function cardSourcesHTML(r) {
  const ordered = sourcesOf(r).slice().sort((a, b) => ['guide', 'public', 'trend'].indexOf(a.axis) - ['guide', 'public', 'trend'].indexOf(b.axis));
  const shown = ordered.slice(0, 2).map((s) => `<span class="src-chip">${esc(sourceShortName(s.name))}</span>`);
  const extra = ordered.length - 2;
  if (extra > 0) shown.push(`<span class="src-chip more">+${extra}</span>`);
  return `<span class="src-chips">${shown.join('')}</span>`;
}

function cardHTML(r, index) {
  return `
    <li class="card">
      <button class="card-main" type="button" data-action="open-detail" data-id="${esc(r.id)}" aria-label="${esc(r.name)} 상세 보기">
        <span class="card-rank">${String(index + 1).padStart(2, '0')} / 03</span>
        <span class="card-name" role="heading" aria-level="3">${esc(r.name)}</span>
        <span class="card-summary">${esc(r.summary)}</span>
        <span class="card-axis">${cardAxisHTML(r)}${cardSourcesHTML(r)}</span>
      </button>
      <div class="card-foot">
        <a class="map-btn" href="${esc(r.naverMapUrl)}" target="_blank" rel="noopener">네이버지도 <span aria-hidden="true">↗</span></a>
      </div>
    </li>`;
}

function awardItemsHTML(r) {
  return sortedAwards(r)
    .map((a) => {
      const note = a.note ? `<span class="award-note">${esc(a.note)}</span>` : '';
      const extra = Array.isArray(a.years) && a.years.length > 1 ? `<p class="award-allyears">${esc(a.years.join(' · '))}</p>` : '';
      return `
      <li class="award-item">
        <div class="award-top">
          <span class="award-cat">${esc(a.category)}</span>
          <span class="award-year">${esc(a.year)}</span>
        </div>
        <p class="award-source">${esc(a.source)} ${note}</p>
        ${extra}
        <div class="award-foot">
          <a class="award-link" href="${esc(a.sourceUrl)}" target="_blank" rel="noopener">출처 보기 <span aria-hidden="true">↗</span></a>
          <p class="award-checked">확인 ${esc(a.lastChecked)}</p>
        </div>
      </li>`;
    })
    .join('');
}

function menusHTML(r) {
  const menus = r.signatureMenus ?? [];
  if (menus.length === 0) return '';
  const items = menus
    .map(
      (m) => `
      <li class="menu-item">
        <span class="menu-name">${esc(m.name)}</span>
        <span class="menu-price">${esc(m.price ?? '')}</span>
        ${m.note ? `<span class="menu-note">${esc(m.note)}</span>` : ''}
      </li>`,
    )
    .join('');
  return `
    <div class="detail-block">
      <p class="sheet-label">대표 메뉴${r.priceRange ? ` <span class="label-extra">가격대 ${esc(r.priceRange)}</span>` : ''}</p>
      <ul class="menu-list">${items}</ul>
    </div>`;
}

function factsHTML(r) {
  const rows = [];
  if (r.rating !== null && r.rating !== undefined) {
    const src = [r.ratingSource, r.ratingCheckedAt ? `${r.ratingCheckedAt} 확인` : null].filter(Boolean).join(' · ');
    rows.push(['평점', `<strong>★ ${esc(r.rating)}</strong>${r.reviewCount ? ` <span class="muted">리뷰 ${Number(r.reviewCount).toLocaleString('ko-KR')}개</span>` : ''}${src ? `<span class="fact-sub">${esc(src)}</span>` : ''}`]);
  }
  if (r.hours) rows.push(['영업시간', esc(r.hours)]);
  if (r.breakTime) rows.push(['브레이크', esc(r.breakTime)]);
  if (r.lastOrder) rows.push(['라스트오더', esc(r.lastOrder)]);
  if (r.closedDays) rows.push(['휴무일', esc(r.closedDays)]);
  if (r.parking) rows.push(['주차', esc(r.parking)]);
  if (r.reservation) rows.push(['예약', esc(r.reservation)]);
  if (r.address) {
    rows.push([
      '주소',
      `<span class="addr-text">${esc(r.address)}</span> <button class="copy-btn" type="button" data-action="copy-address" data-id="${esc(r.id)}">주소 복사</button>`,
    ]);
  }
  if (r.phone) {
    rows.push(['전화', `<a class="tel-link" href="tel:${esc(String(r.phone).replace(/[^0-9+]/g, ''))}">${esc(r.phone)}</a>`]);
  }
  if (rows.length === 0) return '';
  return `
    <div class="detail-block">
      <p class="sheet-label">확인된 정보</p>
      <dl class="facts">
        ${rows.map(([k, v]) => `<div class="fact"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
      </dl>
    </div>`;
}

function officialUrlsHTML(r) {
  const list = r.officialUrls ?? [];
  if (list.length === 0) return '';
  return `
    <div class="detail-block">
      <p class="sheet-label">공식 출처</p>
      <ul class="official-list">
        ${list
          .map(
            (u) =>
              `<li><a class="official-link" href="${esc(u.url)}" target="_blank" rel="noopener"><span>${esc(u.label)}</span><span aria-hidden="true">↗</span></a></li>`,
          )
          .join('')}
      </ul>
    </div>`;
}

function openDetail(id) {
  const r = state.restaurants.find((x) => x.id === id);
  if (!r) return;
  const saved = isSaved(r.id);
  const tel = r.phone ? `<a class="ghost sm detail-tel" href="tel:${esc(String(r.phone).replace(/[^0-9+]/g, ''))}">전화 걸기</a>` : '';
  const axes = axesOf(r);
  const axisLine = `${axisVerificationLabel(r)}${axes.length > 1 ? ` (${axes.map((a) => AXIS_LABELS[a]).join('·')})` : ''}`;
  const html = `
    <p class="detail-meta">${esc([r.region, r.area, r.cuisine].filter(Boolean).join(' · '))}${r.qualityTier ? ` · 엄선 ${r.qualityTier}등급` : ''} · ${esc(axisLine)}</p>
    <h3 class="detail-name">${esc(r.name)}</h3>
    <p class="detail-summary">${esc(r.summary)}</p>
    <div class="detail-actions">
      <button class="cta secondary detail-save" type="button" data-action="toggle-save" data-id="${esc(r.id)}" aria-pressed="${saved}">${saved ? '저장됨 ♥' : '저장 ♡'}</button>
      ${tel}
    </div>
    ${menusHTML(r)}
    ${factsHTML(r)}
    <div class="detail-block">
      <p class="sheet-label">인증 출처 ${r.awards.length}건${r.crossVerifiedCount >= 2 ? ` · 교차 검증 ${r.crossVerifiedCount}개 출처` : ''}</p>
      <ul class="award-list">${awardItemsHTML(r)}</ul>
    </div>
    ${officialUrlsHTML(r)}
    <a class="cta detail-map" href="${esc(r.naverMapUrl)}" target="_blank" rel="noopener">네이버지도 열기 <span aria-hidden="true">↗</span></a>
    <details class="criteria sheet-criteria">
      <summary>엄선 기준</summary>
      <div class="criteria-body">
        <p><strong>교차 검증 2+</strong> — 서로 다른 2개 이상 출처가 겹치는 식당</p>
        <p><strong>전문가·가이드</strong> — 미쉐린 가이드 · 블루리본 서베이 · 아시아 50 베스트 · 코릿</p>
        <p><strong>공공 인증</strong> — 백년가게 · 세종사랑맛집 · 서부내륙권맛집 · 광주미식주간</p>
        <p><strong>방송·트렌드</strong> — 캐치테이블 · 식신 · 다이닝코드 · 네이버 예약 · 방송/유튜브 · Netflix 흑백요리사</p>
        <p>평점·영업시간·메뉴·가격은 블루리본 공식 매거진이나 네이버지도 공개 페이지(2026-12-26 확인)에서 실제로 확인된 값만 싣고, 확인되지 않은 값은 비워 둡니다(추측 금지).</p>
      </div>
    </details>`;

  openSheet('상세 정보', html, 'detail');
}

/* ── 전체 목록 · 저장함 ───────────────────── */

function buildListFilters() {
  const regions = listRegions(state.restaurants);
  const counts = new Map(regions.map((r) => [r.region, r.count]));
  els.listRegion.innerHTML =
    `<option value="all">지역 전체</option>` +
    ALL_SIDO.map((region) => {
      const count = counts.get(region) ?? 0;
      const label = count === 0 ? `${region} (0곳 · 준비 중)` : `${region} (${count})`;
      return `<option value="${esc(region)}"${count === 0 ? ' disabled' : ''}>${esc(label)}</option>`;
    }).join('');
  const groups = listCuisineGroups(state.restaurants, {});
  els.listCuisine.innerHTML =
    `<option value="all">음식 전체</option>` +
    groups.map((g) => `<option value="${esc(g.group)}">${esc(g.group)} (${g.count})</option>`).join('');
  els.listRegion.value = state.list.region;
  els.listCuisine.value = state.list.cuisine;
  syncListAwardChips();
}

function syncListAwardChips() {
  els.listAwardChips.querySelectorAll('[data-action="list-award"]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.award === state.list.award));
  });
  els.listAwardMore.querySelectorAll('[data-action="list-award"]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.award === state.list.award));
  });
}

function listFilters() {
  return {
    region: state.list.region === 'all' ? null : state.list.region,
    cuisineGroup: state.list.cuisine === 'all' ? null : state.list.cuisine,
    award: state.list.award,
    q: state.list.q,
  };
}

function listRowHTML(r, index) {
  const awards = sortedAwards(r);
  const first = awards[0] ? badgeLabel(awards[0]) : '';
  const extra = awards.length > 1 ? `+${awards.length - 1}` : '';
  const rating = ratingText(r);
  const sub = [r.region, r.area, r.cuisine].filter(Boolean).join(' · ') + (rating ? ` · ${rating}` : '');
  const saved = isSaved(r.id);
  return `
    <li class="list-item">
      <button class="list-btn" type="button" data-action="open-detail" data-id="${esc(r.id)}" aria-label="${esc(r.name)} 상세 보기">
        <span class="list-rank">${index}</span>
        <span class="list-main">
          <span class="list-name">${esc(r.name)}</span>
          <span class="list-sub">${esc(sub)}</span>
          <span class="list-badges"><span class="list-count${r.crossVerifiedCount >= 2 ? ' cross' : ''}">${esc(first)}${extra ? ` ${esc(extra)}` : ''}</span></span>
        </span>
      </button>
      <button class="icon-btn save-icon" type="button" data-action="toggle-save" data-id="${esc(r.id)}" aria-pressed="${saved}" aria-label="${saved ? '저장 해제' : '저장'}">${saved ? '♥' : '♡'}</button>
    </li>`;
}

function renderList() {
  const all = filterRestaurants(state.restaurants, listFilters());
  els.listCount.textContent = `${all.length}곳`;
  const shown = all.slice(0, state.list.limit);
  els.listItems.innerHTML = shown.map((r, i) => listRowHTML(r, i + 1)).join('');
  els.listEmpty.hidden = all.length !== 0;
  const remain = all.length - shown.length;
  els.listMore.hidden = remain <= 0;
  els.listMore.textContent = `더 보기 (${remain}곳 남음)`;
}

function renderSaved() {
  const items = savedRestaurants(state.restaurants, state.saved);
  els.savedTitleCount.textContent = `${items.length}곳`;
  els.savedEmpty.hidden = items.length !== 0;
  els.savedItems.hidden = items.length === 0;
  els.savedItems.innerHTML = items.map((r, i) => listRowHTML(r, i + 1)).join('');
}

/* ── 지도 모음 (권역별 네이버지도 링크) ─── */

function loadMapChecked() {
  try {
    state.map.checked = parseMapChecked(localStorage.getItem(MAP_CHECK_KEY));
  } catch {
    state.map.checked = [];
  }
}

function persistMapChecked() {
  try {
    localStorage.setItem(MAP_CHECK_KEY, JSON.stringify(state.map.checked));
  } catch {
    // 저장이 막힌 환경(사파리 프라이빗 등)에서는 이번 세션에만 적용
  }
}

async function fetchMapLists() {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  let timer = 0;
  const arm = (ms) => {
    if (!ctrl) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, ms);
  };
  try {
    arm(FETCH_HEADERS_TIMEOUT_MS);
    const opts = {};
    if (ctrl) opts.signal = ctrl.signal;
    const res = await fetch('data/georeusam-naver-maps.json', opts);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    arm(FETCH_BODY_TIMEOUT_MS);
    const json = await res.json();
    if (!Array.isArray(json.lists) || json.lists.length === 0) throw new Error('빈 지도 목록');
    return json;
  } finally {
    window.clearTimeout(timer);
  }
}

async function ensureMapsLoaded(force = false) {
  if (state.map.loading) return;
  if (state.map.doc && !force) {
    renderMaps();
    return;
  }
  state.map.loading = true;
  els.mapsState.hidden = false;
  els.mapsStateTitle.textContent = '지도 목록을 불러오는 중…';
  els.mapsRetry.hidden = true;
  els.mapsItems.hidden = true;
  els.mapsMore.hidden = true;
  els.mapsEmpty.hidden = true;
  try {
    const doc = await fetchMapLists();
    state.map.doc = doc;
    state.map.region = mapListByKey(doc, state.map.region)?.key ?? null;
    els.mapsState.hidden = true;
    els.mapsItems.hidden = false;
    els.mapsTotalCount.textContent = `${doc.total}곳`;
    renderMaps();
  } catch {
    els.mapsState.hidden = false;
    els.mapsStateTitle.textContent = '지도 목록을 불러오지 못했어요.';
    els.mapsRetry.hidden = false;
  } finally {
    state.map.loading = false;
  }
}

function mapRowHTML(item) {
  const on = state.map.checked.includes(item.id);
  const mine = isSaved(item.id);
  const kind = item.kind === 'place' ? 'place' : 'search';
  const subParts = state.map.myOnly ? [item.region, item.area, item.cuisine] : [item.area, item.cuisine];
  const sub = subParts.filter(Boolean).map(esc).join(' · ');
  const name = esc(item.name);
  return `
    <li class="map-row">
      <button class="map-check" type="button" data-action="toggle-map-check" data-id="${esc(item.id)}" aria-pressed="${on}" aria-label="${name} 지도 체크"><span class="map-check-box" aria-hidden="true">✓</span></button>
      <div class="map-main">
        <span class="map-name">${name}</span>
        <span class="map-sub">${sub}${sub ? ' ' : ''}<span class="lk lk-${kind}">${linkKindLabel(kind)}</span></span>
        <button class="my-place-btn" type="button" data-action="toggle-save" data-id="${esc(item.id)}" data-name="${name}" aria-pressed="${mine}" aria-label="${name} 내 장소 ${mine ? '해제' : '저장'}">${mine ? '♥ 내 장소 ✓' : '♡ 내 장소'}</button>
      </div>
      <a class="map-btn" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="${name} 네이버지도 열기">네이버지도 <span aria-hidden="true">↗</span></a>
    </li>`;
}

function updateMapProgress(list = mapListByKey(state.map.doc, state.map.region)) {
  if (!list) return;
  const { saved, total, percent } = regionProgress(list, state.map.checked);
  els.mapsProgressText.textContent = progressLabel(saved, total);
  els.mapsProgressFill.style.width = `${percent}%`;
}

/** 내 장소(저장함) 개수 — 지도 문서가 있으면 899곳과 교집합, 없으면 저장 id 수 */
function myPlaceCount() {
  if (state.map.doc) return myPlaceItems(state.map.doc, state.saved).length;
  return state.saved.length;
}

/** 내 장소 관련 UI(필터 칩 개수·CSV 버튼)를 state.saved에 맞춘다 */
function updateMyPlacesUi() {
  const n = myPlaceCount();
  if (els.mapsMyOnlyCount) els.mapsMyOnlyCount.textContent = `(${n})`;
  if (els.mapsMyOnlyChip) els.mapsMyOnlyChip.setAttribute('aria-pressed', String(state.map.myOnly));
  if (els.mapsCsvMine) {
    els.mapsCsvMine.disabled = n === 0;
    els.mapsCsvMine.textContent = `내 장소만 CSV로 받기 (${n}곳) ↓`;
  }
}

function renderMaps() {
  const doc = state.map.doc;
  if (!doc) return;
  const list = mapListByKey(doc, state.map.region);
  if (!list) return;
  state.map.region = list.key;
  const myOnly = state.map.myOnly;

  els.mapsRegions.innerHTML = doc.lists
    .map(
      (l) =>
        `<button class="chip sm" type="button" data-action="pick-map-region" data-key="${esc(l.key)}" aria-pressed="${!myOnly && l.key === list.key}">${esc(l.label)} <small>${l.total}</small></button>`,
    )
    .join('');
  els.mapsTotalCount.textContent = `${doc.total}곳`;
  els.mapsUnsavedChip.setAttribute('aria-pressed', String(state.map.unsavedOnly));
  updateMyPlacesUi();

  let baseTotal;
  let filtered;
  if (myOnly) {
    const mine = myPlaceItems(doc, state.saved);
    baseTotal = mine.length;
    filtered = filterMapItems(mine, { q: state.map.q });
  } else {
    baseTotal = list.total;
    filtered = filterMapItems(list.items, { q: state.map.q, unsavedOnly: state.map.unsavedOnly, checked: state.map.checked });
  }
  const shown = filtered.slice(0, state.map.limit);
  els.mapsItems.innerHTML = shown.map(mapRowHTML).join('');
  els.mapsEmpty.textContent =
    myOnly && baseTotal === 0
      ? '아직 저장한 내 장소가 없어요 · 마음에 드는 곳의 ‘내 장소’ 버튼을 눌러 보세요'
      : '조건에 맞는 식당이 없어요. 검색어나 권역을 바꿔 보세요.';
  els.mapsEmpty.hidden = filtered.length !== 0;
  const remain = filtered.length - shown.length;
  els.mapsMore.hidden = remain <= 0;
  els.mapsMore.textContent = `더 보기 (${remain}곳 남음)`;
  if (myOnly) {
    els.mapsProgressText.textContent = `내 장소 ${baseTotal}곳`;
    els.mapsProgressFill.style.width = baseTotal > 0 ? '100%' : '0%';
    els.mapsFilterCount.textContent = state.map.q ? `${filtered.length}곳 표시` : '';
  } else {
    updateMapProgress(list);
    els.mapsFilterCount.textContent = filtered.length === list.total ? '' : `${filtered.length}곳 표시`;
  }
}

function toggleMapCheck(id) {
  state.map.checked = toggleMapChecked(state.map.checked, id);
  persistMapChecked();
  const on = state.map.checked.includes(id);
  document.querySelectorAll(`[data-action="toggle-map-check"][data-id="${id}"]`).forEach((btn) => {
    btn.setAttribute('aria-pressed', String(on));
  });
  updateMapProgress();
  if (state.map.unsavedOnly) renderMaps();
}

/* ── 음식 종류 · 지역 · 상황 시트 ────────── */

function openCuisineSheet() {
  const groups = listCuisineGroups(state.restaurants, filters());
  const total = groups.reduce((s, g) => s + g.count, 0);
  const chips =
    `<button class="chip" type="button" data-action="pick-cuisine" data-cuisine="" aria-pressed="${!state.filters.cuisineGroup}">전체 <small>${total}</small></button>` +
    groups
      .map(
        (g) =>
          `<button class="chip" type="button" data-action="pick-cuisine" data-cuisine="${esc(g.group)}" aria-pressed="${state.filters.cuisineGroup === g.group}">${esc(g.group)} <small>${g.count}</small></button>`,
      )
      .join('');
  const html = `
    <div class="sheet-section">
      <p class="sheet-label">음식 종류 (하나 선택)</p>
      <div class="chips">${chips}</div>
    </div>`;
  openSheet('음식 종류', html, 'cuisine');
}

function openRegionSheet() {
  pendingRegion = state.region;
  pendingArea = state.area;
  openSheet('지역 선택', '', 'region');
  renderRegionSheet();
}

function regionSheetHTML() {
  const regions = listRegions(state.restaurants);
  const countByRegion = new Map(regions.map((r) => [r.region, r.count]));
  const regionChips = ALL_SIDO.map((region) => {
    const count = countByRegion.get(region) ?? 0;
    if (count === 0) {
      return `<button class="chip" type="button" disabled aria-disabled="true" title="아직 등록된 식당이 없어요">${esc(region)} <small>준비 중</small></button>`;
    }
    return `<button class="chip" type="button" data-action="pick-region" data-region="${esc(region)}" aria-pressed="${region === pendingRegion}">${esc(region)} <small>${count}</small></button>`;
  }).join('');
  const areas = listAreas(state.restaurants, pendingRegion);
  const areaChips =
    `<button class="chip" type="button" data-action="pick-area" data-area="" aria-pressed="${pendingArea === null}">전체 <small>${areas.reduce((s, a) => s + a.count, 0)}</small></button>` +
    areas
      .map(
        (a) =>
          `<button class="chip" type="button" data-action="pick-area" data-area="${esc(a.area)}" aria-pressed="${a.area === pendingArea}">${esc(a.area)} <small>${a.count}</small></button>`,
      )
      .join('');
  return `
    <div class="sheet-section">
      <p class="sheet-label">시·도</p>
      <div class="chips">${regionChips}</div>
    </div>
    <div class="sheet-section">
      <p class="sheet-label">세부지역 (선택)</p>
      <div class="chips">${areaChips}</div>
    </div>
    <button class="cta sheet-apply" type="button" data-action="apply-region">${esc(pendingRegion)}${pendingArea ? ` ${esc(pendingArea)}` : ''}으로 보기</button>`;
}

function renderRegionSheet() {
  els.sheetBody.innerHTML = regionSheetHTML();
  els.sheetBody.scrollTop = 0;
}

function openTagSheet() {
  const base = filters();
  const countOf = (tag) => filterRestaurants(state.restaurants, { ...base, tag }).length;
  const chips =
    `<button class="chip" type="button" data-action="pick-tag" data-tag="" aria-pressed="${state.tag === null}">상관없음 <small>${countOf(null)}</small></button>` +
    SITUATION_TAGS.map(
      (t) =>
        `<button class="chip" type="button" data-action="pick-tag" data-tag="${esc(t)}" aria-pressed="${state.tag === t}">${esc(t)} <small>${countOf(t)}</small></button>`,
    ).join('');
  const html = `
    <div class="sheet-section">
      <p class="sheet-label">상황 · 목적 (선택)</p>
      <div class="chips">${chips}</div>
    </div>`;
  openSheet('상황 선택', html, 'tag');
}

/* ── 시트 공통 ───────────────────────────── */

function openSheet(title, html, kind) {
  window.clearTimeout(hideTimer);
  sheetKind = kind;
  lastFocus = document.activeElement;
  els.sheetTitle.textContent = title;
  els.sheetBody.innerHTML = html;
  els.sheet.hidden = false;
  els.backdrop.hidden = false;
  document.body.classList.add('no-scroll');
  void els.sheet.offsetHeight;
  els.sheet.classList.add('open');
  els.backdrop.classList.add('open');
  els.sheetBody.scrollTop = 0;
  els.sheetClose.focus({ preventScroll: true });
}

function closeSheet() {
  if (els.sheet.hidden) return;
  els.sheet.classList.remove('open');
  els.backdrop.classList.remove('open');
  document.body.classList.remove('no-scroll');
  sheetKind = null;
  const finish = () => {
    els.sheet.hidden = true;
    els.backdrop.hidden = true;
    els.sheetBody.innerHTML = '';
  };
  if (prefersReducedMotion()) finish();
  else hideTimer = window.setTimeout(finish, 280);
  if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
}

function trapFocus(event) {
  const focusables = els.sheet.querySelectorAll(
    'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
  );
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ── 저장(북마크) · 토스트 ─────────────────── */

function loadSaved() {
  try {
    state.saved = parseBookmarks(localStorage.getItem(SAVED_KEY));
  } catch {
    state.saved = [];
  }
}

function persistSaved() {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(state.saved));
  } catch {
    // 저장이 막힌 환경(사파리 프라이빗 등)에서는 이번 세션에만 적용
  }
}

function updateSavedBadge() {
  const n = state.saved.length;
  els.savedCount.hidden = n === 0;
  els.savedCount.textContent = String(n);
}

function refreshSaveButtons() {
  document.querySelectorAll('[data-action="toggle-save"]').forEach((btn) => {
    const id = btn.dataset.id;
    const on = isSaved(id);
    btn.setAttribute('aria-pressed', String(on));
    if (btn.classList.contains('detail-save')) btn.textContent = on ? '저장됨 ♥' : '저장 ♡';
    else if (btn.classList.contains('save-icon')) {
      btn.textContent = on ? '♥' : '♡';
      btn.setAttribute('aria-label', on ? '저장 해제' : '저장');
    } else if (btn.classList.contains('my-place-btn')) {
      btn.textContent = on ? '♥ 내 장소 ✓' : '♡ 내 장소';
      const name = btn.dataset.name ? `${btn.dataset.name} ` : '';
      btn.setAttribute('aria-label', `${name}내 장소 ${on ? '해제' : '저장'}`);
    } else btn.textContent = on ? '저장됨' : '저장';
  });
}

/** 저장함(top3-saved) 토글 — 상세·목록·저장함·지도 모음의 '내 장소'가 같은 저장소를 쓴다 */
function toggleSave(id, from = '') {
  const was = isSaved(id);
  state.saved = toggleBookmarkIds(state.saved, id);
  persistSaved();
  updateSavedBadge();
  refreshSaveButtons();
  updateMyPlacesUi();
  if (state.view === 'saved') renderSaved();
  if (state.view === 'maps' && state.map.myOnly) renderMaps();
  if (from === 'maps') showToast(was ? '내 장소에서 뺐어요' : '내 장소에 담았어요 · 저장함에서 모아 볼 수 있어요');
}

function downloadCsv(text, filename) {
  try {
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

function downloadMyPlacesCsv() {
  if (!state.map.doc) return;
  const mine = myPlaceItems(state.map.doc, state.saved);
  if (mine.length === 0) {
    showToast('저장한 내 장소가 없어요');
    return;
  }
  const ok = downloadCsv(buildMyPlacesCsv(state.map.doc, state.saved), `거르삼_내_장소_${mine.length}곳.csv`);
  showToast(ok ? `내 장소 ${mine.length}곳을 CSV로 받았어요` : 'CSV를 만들지 못했어요');
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.hidden = false;
  els.toast.classList.add('show');
  toastTimer = window.setTimeout(() => {
    els.toast.classList.remove('show');
    els.toast.hidden = true;
  }, 1800);
}

function legacyCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

async function copyAddress(id) {
  const r = state.restaurants.find((x) => x.id === id);
  if (!r || !r.address) return;
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(r.address);
      ok = true;
    }
  } catch {
    ok = false;
  }
  if (!ok) ok = legacyCopy(r.address);
  showToast(ok ? '주소를 복사했어요' : '주소를 복사하지 못했어요');
}

/* ── 리뷰(localStorage) · 관리자 문의 ─────── */

function loadReviews() {
  try {
    const raw = JSON.parse(localStorage.getItem(REVIEW_KEY) || '[]');
    state.reviews = Array.isArray(raw) ? raw.filter((x) => x && typeof x.text === 'string') : [];
  } catch {
    state.reviews = [];
  }
}

function persistReviews() {
  try {
    localStorage.setItem(REVIEW_KEY, JSON.stringify(state.reviews));
  } catch {
    // 저장이 막힌 환경(사파리 프라이빗 등)에서는 이번 세션에만 적용
  }
}

function reviewRowHTML(r) {
  const stars = Math.min(5, Math.max(1, Number(r.stars) || 5));
  const nick = r.nick ? esc(r.nick) : '익명';
  const when = r.ts ? new Date(r.ts).toLocaleDateString('ko-KR') : '';
  return `
    <li class="review-item">
      <div class="review-top">
        <span class="review-stars" aria-label="별점 ${stars}점">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span>
        <span class="review-meta">${nick}${when ? ` · ${esc(when)}` : ''}</span>
        <button class="review-del" type="button" data-action="review-delete" data-id="${esc(r.id)}" aria-label="리뷰 삭제">삭제</button>
      </div>
      <p class="review-text">${esc(r.text)}</p>
    </li>`;
}

function renderReviews() {
  const sorted = state.reviews.slice().sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0));
  if (sorted.length >= REVIEW_SUMMARY_MIN) {
    const avg = sorted.reduce((sum, r) => sum + (Number(r.stars) || 0), 0) / sorted.length;
    els.reviewCountBadge.textContent = String(sorted.length);
    els.reviewCountBadge.hidden = false;
    els.reviewSummary.textContent = `평균 ★ ${avg.toFixed(1)} · 리뷰 ${sorted.length}개 (최신순)`;
  } else {
    /* 리뷰 3개 미만: 평균 별점·개수는 숨기고 안내 문구 + 등록된 리뷰 목록만 */
    els.reviewCountBadge.textContent = '';
    els.reviewCountBadge.hidden = true;
    els.reviewSummary.textContent = REVIEW_LOW_TEXT;
  }
  els.reviewList.innerHTML = sorted.map(reviewRowHTML).join('');
}

function selectedStars() {
  const checked = els.reviewForm.querySelector('input[name="stars"]:checked');
  return checked ? Number(checked.value) : 5;
}

function submitReview(event) {
  event.preventDefault();
  const text = els.reviewText.value.trim();
  if (!text) {
    showToast('한줄 리뷰를 입력해 주세요');
    els.reviewText.focus();
    return;
  }
  const review = {
    id: `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    stars: selectedStars(),
    nick: els.reviewNick.value.trim().slice(0, 20),
    text: text.slice(0, 120),
    ts: Date.now(),
  };
  state.reviews.push(review);
  persistReviews();
  renderReviews();
  els.reviewText.value = '';
  showToast('리뷰를 저장했어요');
}

function mailReview() {
  const text = els.reviewText.value.trim();
  const stars = selectedStars();
  const nick = els.reviewNick.value.trim() || '익명';
  const body = text
    ? `별점: ${stars}/5\n닉네임: ${nick}\n리뷰: ${text}`
    : '별점: ' + stars + '/5\n리뷰: (내용 없음)';
  window.location.href = `mailto:${adminEmail()}?subject=${encodeURIComponent('[거르삼] 리뷰')}&body=${encodeURIComponent(body)}`;
}

function mailAdmin() {
  window.location.href = 'mailto:' + adminEmail();
}

async function copyEmail() {
  const addr = adminEmail();
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(addr);
      ok = true;
    }
  } catch {
    ok = false;
  }
  if (!ok) ok = legacyCopy(addr);
  showToast(ok ? '복사했어요' : '이메일 주소를 복사하지 못했어요');
}

/* ── 테마 ─────────────────────────────── */

function currentTheme() {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === 'dark' || explicit === 'light') return explicit;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function syncThemeButton() {
  const dark = currentTheme() === 'dark';
  els.themeBtn.setAttribute('aria-pressed', String(dark));
  els.themeBtn.setAttribute('aria-label', dark ? '라이트 모드로 바꾸기' : '다크 모드로 바꾸기');
  els.themeIcon.textContent = dark ? '☀' : '☾';
  if (els.themeColorMeta) els.themeColorMeta.setAttribute('content', dark ? '#101010' : '#faf9f6');
}

function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('top3-theme', next);
  } catch {
    // 저장이 막힌 환경에서는 이번 세션에만 적용
  }
  syncThemeButton();
}

/* ── 필터 반영 ───────────────────────────── */

function applyFilters(next) {
  if (next.region !== undefined) state.region = next.region;
  if ('area' in next) state.area = next.area;
  if ('tag' in next) state.tag = next.tag;
  if ('crossVerifiedOnly' in next) state.filters.crossOnly = Boolean(next.crossVerifiedOnly);
  if ('blueRibbonOnly' in next) state.filters.blueRibbonOnly = Boolean(next.blueRibbonOnly);
  if ('hasHours' in next) state.filters.hasHours = Boolean(next.hasHours);
  if ('cuisineGroup' in next) state.filters.cuisineGroup = next.cuisineGroup || null;
  state.page = 0;
  updateHome();
  if (state.view === 'results') renderResults();
}

/* ── 이벤트 ─────────────────────────────── */

function onClick(event) {
  const tabBtn = event.target.closest('.tab');
  if (tabBtn) {
    switchTab(tabBtn.dataset.tab);
    return;
  }
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const { action } = target.dataset;

  if (action === 'pick-region') {
    pendingRegion = target.dataset.region;
    pendingArea = null;
    renderRegionSheet();
  } else if (action === 'pick-area') {
    pendingArea = target.dataset.area || null;
    renderRegionSheet();
  } else if (action === 'apply-region') {
    applyFilters({ region: pendingRegion, area: pendingArea, tag: state.tag });
    closeSheet();
  } else if (action === 'pick-tag') {
    state.tag = target.dataset.tag || null;
    state.page = 0;
    closeSheet();
    updateHome();
    if (state.view === 'results') renderResults();
  } else if (action === 'pick-cuisine') {
    state.filters.cuisineGroup = target.dataset.cuisine || null;
    state.page = 0;
    closeSheet();
    updateHome();
    if (state.view === 'results') renderResults();
  } else if (action === 'open-detail') {
    openDetail(target.dataset.id);
  } else if (action === 'toggle-save') {
    toggleSave(target.dataset.id, target.classList.contains('my-place-btn') ? 'maps' : '');
  } else if (action === 'toggle-map-check') {
    toggleMapCheck(target.dataset.id);
  } else if (action === 'pick-map-region') {
    state.map.myOnly = false;
    state.map.region = target.dataset.key || state.map.region;
    state.map.limit = MAP_PAGE;
    renderMaps();
  } else if (action === 'copy-address') {
    copyAddress(target.dataset.id);
  } else if (action === 'list-award') {
    state.list.award = target.dataset.award || 'all';
    state.list.limit = LIST_PAGE;
    syncListAwardChips();
    renderList();
  } else if (action === 'review-delete') {
    state.reviews = state.reviews.filter((r) => r.id !== target.dataset.id);
    persistReviews();
    renderReviews();
    showToast('리뷰를 삭제했어요');
  } else if (action === 'copy-email') {
    copyEmail();
  } else if (action === 'relax') {
    const opt = lastRelaxOptions[Number(target.dataset.index)];
    if (opt) applyFilters(opt.filters);
  } else if (action === 'reset') {
    applyFilters({ region: state.region, area: null, tag: null, crossVerifiedOnly: false, blueRibbonOnly: false, hasHours: false, cuisineGroup: null });
  } else if (action === 'reset-all') {
    applyFilters({ region: '서울', area: null, tag: null, crossVerifiedOnly: false, blueRibbonOnly: false, hasHours: false, cuisineGroup: null });
  } else if (action === 'close') {
    closeSheet();
  }
}

function onKeydown(event) {
  if (els.sheet.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeSheet();
  } else if (event.key === 'Tab') {
    trapFocus(event);
  }
}

function init() {
  loadSaved();
  loadMapChecked();
  updateSavedBadge();
  updateMyPlacesUi();
  loadReviews();
  renderReviews();

  els.regionBtn.addEventListener('click', openRegionSheet);
  els.tagBtn.addEventListener('click', openTagSheet);
  els.goBtn.addEventListener('click', enterResults);
  els.cuisineChip.addEventListener('click', openCuisineSheet);
  els.crossChip.addEventListener('click', () => {
    state.filters.crossOnly = !state.filters.crossOnly;
    state.page = 0;
    updateHome();
    if (state.view === 'results') renderResults();
  });
  els.brChip.addEventListener('click', () => {
    state.filters.blueRibbonOnly = !state.filters.blueRibbonOnly;
    state.page = 0;
    updateHome();
    if (state.view === 'results') renderResults();
  });
  els.hoursChip.addEventListener('click', () => {
    state.filters.hasHours = !state.filters.hasHours;
    state.page = 0;
    updateHome();
    if (state.view === 'results') renderResults();
  });
  els.changeBtn.addEventListener('click', () => {
    setView('home');
    updateHome();
  });
  els.moreBtn.addEventListener('click', () => {
    state.page += 1;
    renderResults();
    els.results.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  });
  els.listBtn.addEventListener('click', () => switchTab('list'));
  els.savedGoList.addEventListener('click', () => switchTab('list'));
  els.retryBtn.addEventListener('click', loadData);
  els.offlineRetry.addEventListener('click', loadData);
  els.sheetClose.addEventListener('click', closeSheet);
  els.backdrop.addEventListener('click', closeSheet);

  els.listSearch.addEventListener('input', () => {
    state.list.q = els.listSearch.value;
    state.list.limit = LIST_PAGE;
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(renderList, 100);
  });
  els.listRegion.addEventListener('change', () => {
    state.list.region = els.listRegion.value;
    state.list.limit = LIST_PAGE;
    renderList();
  });
  els.listCuisine.addEventListener('change', () => {
    state.list.cuisine = els.listCuisine.value;
    state.list.limit = LIST_PAGE;
    renderList();
  });
  els.listFilterMoreBtn.addEventListener('click', () => {
    const open = els.listAwardMore.hidden;
    els.listAwardMore.hidden = !open;
    els.listFilterMoreBtn.setAttribute('aria-expanded', String(open));
    els.listFilterMoreBtn.textContent = open ? '필터 접기 ▴' : '필터 더보기 ▾';
  });
  els.reviewForm.addEventListener('submit', submitReview);
  els.reviewMailBtn.addEventListener('click', mailReview);
  els.copyEmailBtn.addEventListener('click', copyEmail);
  if (els.mailAdminBtn) els.mailAdminBtn.addEventListener('click', mailAdmin);
  els.listMore.addEventListener('click', () => {
    state.list.limit += LIST_PAGE;
    renderList();
  });

  els.mapsRetry.addEventListener('click', () => ensureMapsLoaded(true));
  els.mapsUnsavedChip.addEventListener('click', () => {
    state.map.unsavedOnly = !state.map.unsavedOnly;
    if (state.map.unsavedOnly) state.map.myOnly = false;
    state.map.limit = MAP_PAGE;
    renderMaps();
  });
  els.mapsMyOnlyChip.addEventListener('click', () => {
    state.map.myOnly = !state.map.myOnly;
    if (state.map.myOnly) state.map.unsavedOnly = false;
    state.map.limit = MAP_PAGE;
    renderMaps();
  });
  els.mapsCsvMine.addEventListener('click', downloadMyPlacesCsv);
  els.mapsSearch.addEventListener('input', () => {
    state.map.q = els.mapsSearch.value;
    state.map.limit = MAP_PAGE;
    window.clearTimeout(mapSearchTimer);
    mapSearchTimer = window.setTimeout(renderMaps, 100);
  });
  els.mapsMore.addEventListener('click', () => {
    state.map.limit += MAP_PAGE;
    renderMaps();
  });

  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKeydown);
  els.themeBtn.addEventListener('click', toggleTheme);
  if (typeof window.matchMedia === 'function') {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', syncThemeButton);
  }
  syncThemeButton();

  loadData();
}

init();
