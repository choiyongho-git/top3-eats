import {
  SELECTION_SIZE,
  filterRestaurants,
  listAreas,
  listRegions,
  relaxationOptions,
  selectTop3,
} from './select-top3.js';

const SITUATION_TAGS = ['혼밥', '데이트', '모임', '노포', '가성비', '특별한 날'];

const PROGRAM_BADGES = {
  '성시경의 먹을텐데 (YouTube)': '먹을텐데',
  '풍자 또간집 (YouTube)': '또간집',
  '놀면 뭐하니? (YouTube)': '놀면 뭐하니',
  '맵하니 Maphany (YouTube)': '맵하니',
  '할명수 (YouTube)': '할명수',
  '비밀이야 (YouTube)': '비밀이야',
  '정준하하하 (YouTube)': '정준하하하',
  '와썹맨 (YouTube)': '와썹맨',
  '백종원 님아 그 시장을 가오 (YouTube)': '님아 그 시장',
  '간절한입 (스튜디오 수제)': '간절한입',
};

const $ = (sel) => document.querySelector(sel);

const els = {
  home: $('#home'),
  results: $('#results'),
  loading: $('#loadingState'),
  error: $('#errorState'),
  retryBtn: $('#retryBtn'),
  regionBtn: $('#regionBtn'),
  tagBtn: $('#tagBtn'),
  regionValue: $('#regionValue'),
  tagValue: $('#tagValue'),
  goBtn: $('#goBtn'),
  homeHint: $('#homeHint'),
  resultScope: $('#resultScope'),
  changeBtn: $('#changeBtn'),
  emptyNotice: $('#emptyNotice'),
  cards: $('#cards'),
  moreBtn: $('#moreBtn'),
  moreHint: $('#moreHint'),
  listBtn: $('#listBtn'),
  backdrop: $('#backdrop'),
  sheet: $('#sheet'),
  sheetTitle: $('#sheetTitle'),
  sheetClose: $('#sheetClose'),
  sheetBody: $('#sheetBody'),
  themeBtn: $('#themeBtn'),
  themeIcon: $('#themeIcon'),
  themeColorMeta: $('#themeColorMeta'),
};

const state = {
  restaurants: [],
  region: '서울',
  area: null,
  tag: null,
  page: 0,
  view: 'home',
};

let pendingRegion = '서울';
let pendingArea = null;
let lastRelaxOptions = [];
let lastFocus = null;
let sheetKind = null;
let hideTimer = 0;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

function filters() {
  return { region: state.region, area: state.area, tag: state.tag };
}

function scopeLabel() {
  return [state.region, state.area ?? '전체', state.tag ?? '상황 무관'].join(' · ');
}

function badgeLabel(award) {
  if (award.category === '방송·유튜브 출연') {
    return PROGRAM_BADGES[award.source] ?? award.source.replace(/\s*\(YouTube\)/, '');
  }
  if (award.category === '미쉐린 그린 스타') return '그린 스타';
  if (award.category === '빕 구르망') return '미쉐린 빕 구르망';
  return award.category;
}

/* ── 데이터 로드 ─────────────────────────── */

async function loadData() {
  els.home.hidden = true;
  els.results.hidden = true;
  els.error.hidden = true;
  els.loading.hidden = false;

  try {
    const res = await fetch('data/restaurants.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!Array.isArray(json.restaurants) || json.restaurants.length === 0) {
      throw new Error('empty data');
    }
    state.restaurants = json.restaurants;
    const regions = listRegions(state.restaurants);
    if (!regions.some((r) => r.region === state.region)) {
      state.region = regions[0].region;
      state.area = null;
    }
    els.loading.hidden = true;
    showHome();
  } catch {
    els.loading.hidden = true;
    els.error.hidden = false;
  }
}

/* ── 홈 화면 ─────────────────────────────── */

function showHome() {
  state.view = 'home';
  els.home.hidden = false;
  els.results.hidden = true;
  els.loading.hidden = true;
  els.error.hidden = true;
  updateHome();
}

function updateHome() {
  els.regionValue.textContent = state.area ? `${state.region} · ${state.area}` : state.region;
  els.tagValue.textContent = state.tag ?? '상관없음';
  const count = filterRestaurants(state.restaurants, filters()).length;
  const scope = state.area ? `${state.region} ${state.area}` : state.region;
  els.homeHint.textContent =
    count > 0
      ? `${scope}에서 검증된 식당 ${count}곳 · 교차 검증 식당을 먼저 보여드려요`
      : `${scope}에서 고른 조건의 검증 식당이 아직 없어요`;
}

/* ── 결과 화면 ───────────────────────────── */

function enterResults() {
  state.page = 0;
  state.view = 'results';
  els.home.hidden = true;
  els.error.hidden = true;
  els.loading.hidden = true;
  els.results.hidden = false;
  renderResults();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function renderResults({ scrollToTop = false } = {}) {
  const result = selectTop3(state.restaurants, { ...filters(), page: state.page });
  state.page = result.page;
  state.view = 'results';

  els.resultScope.textContent = scopeLabel();
  els.cards.innerHTML = result.items
    .map((r, i) => cardHTML(r, i))
    .join('');

  els.listBtn.textContent = `전체 리스트 보기 (${result.total})`;
  els.listBtn.hidden = result.total === 0;
  els.listBtn.setAttribute('aria-expanded', 'false');

  els.moreBtn.hidden = !result.hasMore;
  els.moreBtn.disabled = !result.hasMore;

  if (result.total === 0) {
    els.moreHint.textContent = '';
    showNotice('조건에 맞는 검증 식당이 없어요.', '조건을 조금 넓혀 보세요.', true);
  } else if (result.isPartial) {
    els.moreHint.textContent = '';
    showNotice(
      `조건에 맞는 검증 식당이 ${result.total}곳뿐이에요.`,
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

  if (scrollToTop) {
    els.results.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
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
  const canReset = Boolean(state.area || state.tag);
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

function cardHTML(r, index) {
  const badges = r.awards.slice(0, 2).map((a, i) => badgeHTML(a, i === 0)).join('');
  const extra = r.awards.length - 2;
  const more = extra > 0 ? `<span class="badge more">+${extra}</span>` : '';
  return `
    <li class="card">
      <button class="card-main" type="button" data-action="open-detail" data-id="${esc(r.id)}" aria-label="${esc(r.name)} 상세 출처 보기">
        <span class="card-rank">${String(index + 1).padStart(2, '0')} / 03</span>
        <span class="card-name" role="heading" aria-level="3">${esc(r.name)}</span>
        <span class="card-summary">${esc(r.summary)}</span>
        <span class="badges">${badges}${more}</span>
      </button>
      <div class="card-foot">
        <a class="map-btn" href="${esc(r.naverMapUrl)}" target="_blank" rel="noopener">네이버지도 열기 <span aria-hidden="true">↗</span></a>
      </div>
    </li>`;
}

function badgeHTML(award, strong) {
  return `<span class="badge${strong ? ' strong' : ''}">${esc(badgeLabel(award))}</span>`;
}

/* ── 상세 시트 ───────────────────────────── */

function openDetail(id) {
  const r = state.restaurants.find((x) => x.id === id);
  if (!r) return;
  const awards = r.awards
    .map(
      (a) => `
      <li class="award-item">
        <div class="award-top">
          <span class="award-cat">${esc(a.category)}</span>
          <span class="award-year">${esc(a.year)}</span>
        </div>
        <p class="award-source">${esc(a.source)}</p>
        <div class="award-foot">
          <a class="award-link" href="${esc(a.sourceUrl)}" target="_blank" rel="noopener">출처 보기 <span aria-hidden="true">↗</span></a>
          <p class="award-checked">확인 ${esc(a.lastChecked)}</p>
        </div>
      </li>`,
    )
    .join('');

  const facts = [
    r.address ? ['주소', esc(r.address)] : null,
    r.hours ? ['영업시간', esc(r.hours)] : null,
    r.closedDays ? ['휴무', esc(r.closedDays)] : null,
    r.phone
      ? ['전화', `<a href="tel:${esc(r.phone.replace(/[^0-9+]/g, ''))}">${esc(r.phone)}</a>`]
      : null,
  ].filter(Boolean);

  const factsHTML = facts.length
    ? `<div class="detail-block">
        <p class="sheet-label">확인된 정보</p>
        <dl class="facts">
          ${facts.map(([k, v]) => `<div class="fact"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
        </dl>
      </div>`
    : '';

  const html = `
    <p class="detail-meta">${esc(r.region)} · ${esc(r.area)} · ${esc(r.cuisine)}</p>
    <h3 class="detail-name">${esc(r.name)}</h3>
    <p class="detail-summary">${esc(r.summary)}</p>
    <div class="detail-block">
      <p class="sheet-label">인증 출처 ${r.awards.length}건</p>
      <ul class="award-list">${awards}</ul>
    </div>
    ${factsHTML}
    <a class="cta detail-map" href="${esc(r.naverMapUrl)}" target="_blank" rel="noopener">네이버지도 열기 <span aria-hidden="true">↗</span></a>`;

  openSheet('상세 출처', html, 'detail');
}

/* ── 전체 리스트 시트 ─────────────────────── */

function openListSheet() {
  const items = filterRestaurants(state.restaurants, filters());
  const html = `
    <p class="detail-meta">${esc(scopeLabel())} · ${items.length}곳 · 교차 검증 우선</p>
    <ol class="list">
      ${items
        .map((r, i) => {
          const cross = r.awards.length >= 2;
          return `
          <li class="list-item">
            <button class="list-btn" type="button" data-action="open-detail" data-id="${esc(r.id)}">
              <span class="list-rank">${i + 1}</span>
              <span class="list-main">
                <span class="list-name">${esc(r.name)}</span>
                <span class="list-sub">${esc(r.area)} · ${esc(r.cuisine)}</span>
              </span>
              <span class="list-count${cross ? ' cross' : ''}">${cross ? `교차 ${r.awards.length}` : '인증 1'}</span>
            </button>
          </li>`;
        })
        .join('')}
    </ol>`;
  openSheet('전체 리스트', html, 'list');
  els.listBtn.setAttribute('aria-expanded', 'true');
}

/* ── 지역·상황 시트 ───────────────────────── */

function openRegionSheet() {
  pendingRegion = state.region;
  pendingArea = state.area;
  renderRegionSheet();
  openSheet('지역 선택', '', 'region');
  els.sheetBody.innerHTML = regionSheetHTML();
}

function regionSheetHTML() {
  const regions = listRegions(state.restaurants);
  const regionChips = regions
    .map(
      (r) =>
        `<button class="chip" type="button" data-action="pick-region" data-region="${esc(r.region)}" aria-pressed="${r.region === pendingRegion}">${esc(r.region)} <small>${r.count}</small></button>`,
    )
    .join('');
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
  const base = { region: state.region, area: state.area };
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
  // force reflow so the slide-up transition runs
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
  const closingKind = sheetKind;
  sheetKind = null;
  if (closingKind === 'list') els.listBtn.setAttribute('aria-expanded', 'false');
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
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    // 저장이 막힌 환경(사파리 프라이빗 등)에서는 이번 세션에만 적용
  }
  syncThemeButton();
}

/* ── 이벤트 ─────────────────────────────── */

function applyFilters(next) {
  state.region = next.region ?? state.region;
  state.area = next.area ?? null;
  state.tag = next.tag ?? null;
  state.page = 0;
  updateHome();
  if (state.view === 'results' && !els.results.hidden) renderResults();
}

function onClick(event) {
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
    if (state.view === 'results' && !els.results.hidden) renderResults();
  } else if (action === 'open-detail') {
    openDetail(target.dataset.id);
  } else if (action === 'relax') {
    const opt = lastRelaxOptions[Number(target.dataset.index)];
    if (opt) applyFilters(opt.filters);
  } else if (action === 'reset') {
    applyFilters({ region: state.region, area: null, tag: null });
  } else if (action === 'reset-all') {
    applyFilters({ region: '서울', area: null, tag: null });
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
  els.regionBtn.addEventListener('click', openRegionSheet);
  els.tagBtn.addEventListener('click', openTagSheet);
  els.goBtn.addEventListener('click', enterResults);
  els.changeBtn.addEventListener('click', () => {
    showHome();
    window.scrollTo({ top: 0, behavior: 'auto' });
  });
  els.moreBtn.addEventListener('click', () => {
    state.page += 1;
    renderResults({ scrollToTop: true });
  });
  els.listBtn.addEventListener('click', openListSheet);
  els.retryBtn.addEventListener('click', loadData);
  els.sheetClose.addEventListener('click', closeSheet);
  els.backdrop.addEventListener('click', closeSheet);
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
