import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const html = read('index.html');
const css = read('styles.css');
const app = read('src/app.js');
const select = read('src/select-top3.js');

test('첫 화면은 지역·상황 선택 + 주 CTA + 간결한 빠른 필터 칩만 있다', () => {
  for (const id of ['regionBtn', 'tagBtn', 'goBtn', 'regionValue', 'tagValue', 'homeHint', 'crossChip', 'brChip', 'cuisineChip', 'hoursChip']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} 없음`);
  }
  assert.match(html, /3곳 추천받기/);
  assert.match(html, /<span class="field-label">지역<\/span>/);
  assert.match(html, /상황 <em>선택<\/em>/);
  assert.match(html, /교차검증만/);
  assert.match(html, /블루리본만/);
  assert.match(html, /영업시간 확인됨/);
  assert.match(html, /음식 종류/);
  assert.match(app, /els\.crossChip\.addEventListener\('click'/);
  assert.match(app, /els\.brChip\.addEventListener\('click'/);
  assert.match(app, /els\.hoursChip\.addEventListener\('click'/);
  assert.match(app, /els\.cuisineChip\.addEventListener\('click', openCuisineSheet\)/);
  assert.match(app, /data-action="pick-cuisine"/);
});

test('상단/하단 탭 3개(추천·전체 목록·저장함)와 각 화면이 있다', () => {
  assert.match(html, /role="tablist"/);
  for (const id of ['tabHome', 'tabList', 'tabSaved', 'savedCount']) assert.match(html, new RegExp(`id="${id}"`));
  for (const tab of ['home', 'list', 'saved']) assert.match(html, new RegExp(`data-tab="${tab}"`));
  assert.match(html, /id="listView"[^>]*hidden/);
  assert.match(html, /id="savedView"[^>]*hidden/);
  assert.match(app, /function switchTab\(tab\)/);
  assert.match(app, /tabBtn\.dataset\.tab/);
});

test('결과 카드는 초간결: 이름·요약·교차축 배지+출처 2개(+N)·지도 버튼만 (나머지는 상세 시트·목록으로)', () => {
  for (const id of ['results', 'resultScope', 'resultTitle', 'cards', 'emptyNotice', 'moreBtn', 'listBtn', 'moreHint', 'changeBtn']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} 없음`);
  }
  assert.match(html, /id="sheet"[^>]*role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="sheetTitle"/);
  assert.match(html, /id="backdrop"/);
  assert.match(html, /다른 3곳 보기/);
  assert.match(app, /class="card-name"/);
  assert.match(app, /class="card-summary"/);
  assert.match(app, /class="card-axis"/);
  assert.match(app, /axisVerificationLabel\(r\)/);
  assert.match(app, /axis-badge/);
  assert.match(app, /class="src-chips"/);
  assert.match(app, /slice\(0, 2\)/);
  assert.match(app, /\+\$\{extra\}/);
  assert.match(app, /class="map-btn"/);
  assert.match(app, /네이버지도/);
  assert.match(app, /data-action="open-detail"/);
  // 카드에는 메뉴·영업시간·평점·저장 버튼을 더 이상 싣지 않는다(상세 시트·목록으로 이동)
  assert.doesNotMatch(app, /card-menus|card-hours|card-meta/);
  const cardStart = app.indexOf('function cardHTML(');
  const cardEnd = app.indexOf('function ', cardStart + 10);
  const cardFn = app.slice(cardStart, cardEnd > 0 ? cardEnd : undefined);
  assert.ok(cardFn.includes('cardAxisHTML') && cardFn.includes('cardSourcesHTML'));
  assert.ok(!cardFn.includes('toggle-save'), '카드에 저장 버튼 없음');
  assert.ok(!cardFn.includes('card-rating'), '카드에 평점 없음');
});

test('상세 시트: 대표 메뉴·영업시간·브레이크·라스트오더·휴무·주소 복사·전화(tel:)·주차·예약·저장·출처', () => {
  for (const re of [
    /r\.signatureMenus/, /r\.breakTime/, /r\.lastOrder/, /r\.closedDays/, /r\.hours/, /r\.parking/, /r\.reservation/,
    /r\.officialUrls/, /r\.address/, /r\.phone/, /class="tel-link"/, /href="tel:/,
    /data-action="copy-address"/, /navigator\.clipboard/, /data-action="toggle-save"/,
    /네이버지도 열기/, /a\.sourceUrl/, /a\.lastChecked/, /a\.source/, /a\.year/, /출처 보기/, /엄선 기준/,
  ]) {
    assert.match(app, re, `상세 시트 요소 누락: ${re}`);
  }
  assert.match(html, /id="toast"/);
  assert.match(app, /주소를 복사했어요/);
  assert.match(app, /function legacyCopy\(text\)/);
});

test('전체 목록: 검색 입력 + 지역·음식·인증 필터 + 더 보기 + 엄선 기준 안내', () => {
  for (const id of ['listSearch', 'listRegion', 'listCuisine', 'listAwardChips', 'listAwardMore', 'listFilterMoreBtn', 'listItems', 'listMore', 'listEmpty', 'listCount']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} 없음`);
  }
  for (const opt of ['all', 'cross', 'guide', 'baeknyeon']) {
    assert.match(html, new RegExp(`data-action="list-award" data-award="${opt}"`), `핵심 인증 필터칩 ${opt}`);
  }
  for (const opt of ['michelin', 'blueribbon', 'catchtable', 'siksin', 'diningcode', 'koreat', 'naverreserve', 'asia50', 'blackwhite', 'localgov', 'media']) {
    assert.match(html, new RegExp(`data-action="list-award" data-award="${opt}"`), `상세 인증 필터칩 ${opt}`);
  }
  assert.match(html, /id="listAwardMore"[^>]*hidden/);
  assert.match(html, /필터 더보기/);
  assert.match(app, /els\.listFilterMoreBtn\.addEventListener\('click'/);
  assert.match(html, /블루리본 공식 사이트/);
  assert.match(html, /bluer\.co\.kr\/search\?searchMode=ribbonType/);
  assert.match(html, /공개 명단 기준/);
  assert.match(html, /placeholder="이름 · 지역 · 음식 · 메뉴로 검색"/);
  assert.match(html, /엄선 기준 보기/);
  assert.match(app, /els\.listSearch\.addEventListener\('input'/);
  assert.match(app, /els\.listRegion\.addEventListener\('change'/);
  assert.match(app, /els\.listCuisine\.addEventListener\('change'/);
  assert.match(app, /els\.listMore\.addEventListener\('click'/);
  assert.match(select, /export function listCuisineGroups/);
  assert.match(select, /export function matchesQuery/);
  assert.match(select, /export function matchesAward/);
});

test('저장함: localStorage 키 top3-saved 로 저장/해제, 빈 상태 안내, 저장 개수 배지', () => {
  assert.match(app, /SAVED_KEY = 'top3-saved'/);
  assert.match(app, /localStorage\.getItem\(SAVED_KEY\)/);
  assert.match(app, /localStorage\.setItem\(SAVED_KEY/);
  assert.match(app, /toggleBookmarkIds/);
  assert.match(app, /savedRestaurants/);
  assert.match(html, /id="savedEmpty"/);
  assert.match(html, /저장한 식당이 없어요/);
  assert.match(html, /id="savedGoList"/);
  assert.match(app, /els\.savedGoList\.addEventListener\('click', \(\) => switchTab\('list'\)\)/);
  assert.match(app, /updateSavedBadge/);
});

test('로딩·에러·다시 불러오기 상태가 있다', () => {
  assert.match(html, /id="loadingState"/);
  assert.match(html, /id="errorState"[^>]*hidden/);
  assert.match(html, /id="retryBtn"/);
  assert.match(html, /다시 불러오기/);
  assert.match(app, /els\.retryBtn\.addEventListener\('click', loadData\)/);
  assert.match(app, /fetch\('data\/restaurants\.json'/);
});

test('모바일 CSS: 16px 입력, 가로 오버플로 차단, 오버스크롤 격리, 세이프 에어리어, 하단 탭', () => {
  assert.match(css, /@media \(max-width: 768px\)\s*\{[\s\S]*?font-size: 16px;/);
  assert.match(css, /overflow-x: clip/);
  assert.match(css, /overscroll-behavior-x: none/);
  assert.match(css, /overscroll-behavior: contain/);
  assert.match(css, /env\(safe-area-inset-top\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /env\(safe-area-inset-left\)/);
  assert.match(css, /100dvh|dvh/);
  assert.match(css, /\.tabbar\s*\{[^}]*position: fixed;[^}]*bottom: 0;/);
});

test('터치 타깃은 44px 이상이다', () => {
  const blockFor = (selector) => {
    const re = new RegExp(`${selector}\\s*\\{[^}]*\\}`, 'g');
    return [...css.matchAll(re)].map((m) => m[0]).join('\n');
  };
  for (const sel of ['\\.field', '\\.cta', '\\.ghost', '\\.chip', '\\.map-btn', '\\.list-btn', '\\.award-link', '\\.tab', '\\.official-link', '\\.copy-btn', '\\.wordmark', '\\.star', '\\.review-del', '\\.extra summary']) {
    const block = blockFor(sel);
    assert.ok(block.length > 0, `${sel} 규칙 없음`);
    const mins = [...block.matchAll(/min-height:\s*(\d+)px/g)].map((m) => Number(m[1]));
    assert.ok(mins.length > 0, `${sel} min-height 없음`);
    assert.ok(Math.max(...mins) >= 44, `${sel} 터치 타깃이 ${mins}px`);
  }
  assert.match(css, /\.icon-btn\s*\{[^}]*width: 44px;[^}]*height: 44px;/);
});

test('다크·라이트 모드와 테마 토글을 지원한다', () => {
  assert.match(css, /@media \(prefers-color-scheme: dark\)/);
  assert.match(css, /\[data-theme="dark"\]/);
  assert.match(css, /:root:not\(\[data-theme="light"\]\)/);
  assert.match(html, /id="themeBtn"/);
  assert.match(app, /localStorage\.setItem\('top3-theme'/);
  assert.match(app, /aria-pressed/);
});

test('접근성: 포커스 링, Esc 닫기, 포커스 트랩, 모션 최소화, 탭 aria-selected', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(app, /event\.key === 'Escape'/);
  assert.match(app, /function trapFocus/);
  assert.match(app, /event\.key === 'Tab'/);
  assert.match(app, /lastFocus\.focus/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(app, /setAttribute\('aria-selected'/);
  assert.match(html, /aria-label="화면 전환"/);
});

test('빈 결과·조건 완화·초기화 버튼이 있다', () => {
  assert.match(app, /relaxationOptions/);
  assert.match(app, /data-action="relax"/);
  assert.match(app, /data-action="reset"/);
  assert.match(app, /조건 초기화/);
  assert.match(app, /isPartial/);
  // 3곳 미만 결과 알림(2곳뿐이에요 / 없어요) + 조건 초기화 버튼
  assert.match(app, /곳뿐이에요/);
  assert.match(app, /조건에 맞는 엄선 식당이 없어요/);
  assert.match(app, /canReset \? '<button class="ghost" type="button" data-action="reset">조건 초기화<\/button>'/);
  // 카드 축 배지·출처 칩 스타일
  assert.match(css, /\.axis-badge\s*\{/);
  assert.match(css, /\.axis-badge\.axis-1\s*\{/);
  assert.match(css, /\.src-chip\s*\{/);
  assert.match(css, /\.card-axis\s*\{/);
});

test('프로덕션 코드에 console.log와 외부 스크립트가 없다', () => {
  for (const f of ['index.html', ...readdirSync(join(root, 'src')).map((n) => `src/${n}`)]) {
    assert.doesNotMatch(read(f), /console\.log\(/, `${f}`);
  }
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
  // canonical 링크(SEO)는 외부 리소스 요청이 아니므로 제외 — 외부 스타일시트·프리커넥트 등만 금지
  assert.doesNotMatch(html.replace(/<link[^>]+rel="canonical"[^>]*>/g, ''), /<link[^>]+href="https?:/);
});

test('정적 파일과 배포 설정이 갖춰져 있다', () => {
  for (const f of ['favicon.svg', 'robots.txt', 'sitemap.xml', 'vercel.json']) {
    assert.ok(existsSync(join(root, f)), `${f} 없음`);
  }
  const vercel = JSON.parse(read('vercel.json'));
  assert.ok(Array.isArray(vercel.headers) && vercel.headers.length >= 2);
  // 2026-12-26: 커스텀 도메인으로 이전 — sitemap.xml·og:url 모두 rjfm3.choiyongho.kr 기준
  assert.match(read('sitemap.xml'), /<loc>https:\/\/rjfm3\.choiyongho\.kr\/<\/loc>/);
  assert.match(read('sitemap.xml'), /<lastmod>2026-12-31<\/lastmod>/);
  assert.doesNotMatch(read('sitemap.xml'), /choiyongho-git\.github\.io/);
  assert.match(html, /property="og:url" content="https:\/\/rjfm3\.choiyongho\.kr\/"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/rjfm3\.choiyongho\.kr\/">/);
  assert.match(html, /<script type="application\/ld\+json">/);
  assert.equal(read('index.html').match(/<h1/g)?.length, 1, 'h1은 하나');
});

test('로딩 실패 대비: 재시도 3회 · 정적 폴백 번들 · 실패 원인 표시(0곳 방지)', () => {
  assert.match(html, /id="errorDetail"/);
  assert.match(html, /id="offlineNote"/);
  assert.match(app, /async function fetchRestaurants\(/);
  assert.match(app, /attempt < 3/);
  assert.match(app, /async function loadFallbackRestaurants\(/);
  assert.match(app, /import\('\.\/fallback-data\.js'\)/);
  assert.match(app, /FALLBACK_RESTAURANTS/);
  assert.match(app, /원인: \$\{netErr/);
  assert.match(app, /state\.restaurants\.length === 0/);
  assert.doesNotMatch(app, /cache: 'no-store'/);
  // 연결이 멈춰도 영원히 로딩에 머물지 않도록 타임아웃(AbortController) + 폴백 안내의 다시 불러오기 버튼
  assert.match(app, /FETCH_HEADERS_TIMEOUT_MS/);
  assert.match(app, /FETCH_BODY_TIMEOUT_MS/);
  assert.match(app, /new AbortController\(\)/);
  assert.match(app, /응답 시간 초과/);
  assert.match(html, /id="offlineNoteText"/);
  assert.match(html, /id="offlineRetry"/);
  assert.match(app, /els\.offlineRetry\.addEventListener\('click', loadData\)/);
  assert.match(css, /\.offline-note\[hidden\]\s*\{\s*display: none;\s*\}/);
  assert.ok(existsSync(join(root, 'src/fallback-data.js')), 'src/fallback-data.js 없음');
  const fb = read('src/fallback-data.js');
  assert.match(fb, /export const FALLBACK_RESTAURANTS = \[/);
  const n = JSON.parse(fb.slice(fb.indexOf('['), fb.lastIndexOf(']') + 1)).length;
  assert.ok(n >= 100, `폴백 식당 ${n}곳 — 100곳 이상`);
});


test('전체 목록 간소화: 핵심 인증칩 4개 + 필터 더보기 토글, 24곳씩 더 보기', () => {
  assert.match(app, /const LIST_PAGE = 24;/);
  assert.match(app, /function syncListAwardChips\(\)/);
  assert.match(app, /els\.listAwardMore\.hidden = !open/);
  assert.match(app, /aria-expanded/);
  assert.match(select, /case 'guide':/);
  // 0곳 지역은 드롭다운에서 disabled · 지역 시트에서도 비활성
  assert.match(app, /const ALL_SIDO = \[/);
  assert.match(app, /count === 0 \? ' disabled' : ''/);
  assert.match(app, /count === 0\) \{\n\s+return `<button class="chip" type="button" disabled/);
  // 엄선 기준 4구분
  for (const k of ['교차 검증 2+', '전문가·가이드', '공공 인증', '방송·트렌드']) {
    assert.ok(html.includes(`<strong>${k}</strong>`), `엄선 기준 4구분: ${k}`);
  }
});

test('거르삼 브랜딩: 헤더·타이틀·og·히어로 위계(거르삼 크게 · 풀이 1줄 · 서브 카피 작게)', () => {
  assert.match(html, /<title>거르삼 — 광고 없이 거른 맛집 3곳<\/title>/);
  assert.match(html, /property="og:title" content="거르삼 — 광고 없이 거른 맛집 3곳"/);
  assert.match(html, /property="og:description" content="로그인·광고 없이 지역만 고르세요\. 미쉐린·블루리본·백년가게·주요 방송이 겹치는 검증된 식당 3곳만 10초 만에 뽑아드립니다\."/);
  // 히어로: h1 = 거르삼 · 바로 아래 뜻풀이 1줄 · 기존 문구는 작은 서브 카피(삭제 금지)
  assert.match(html, /<h1 id="heroTitle">거르삼<\/h1>/);
  assert.match(html, /<p class="hero-tagline">거르고, 또 거른 세 곳<\/p>/);
  assert.match(html, /<p class="hero-sub">광고·체험단 다 거르고, 실패 없는 3곳만\.<\/p>/);
  assert.doesNotMatch(html, /<h1[^>]*>광고·체험단/);
  // 크기 위계: h1(브랜드) > 풀이(18px+) > 서브 카피(13px)
  const h1Size = css.match(/\.hero h1\s*\{[^}]*font-size:\s*clamp\((\d+)px/);
  assert.ok(h1Size && Number(h1Size[1]) >= 50, 'hero h1은 50px 이상');
  assert.match(css, /\.hero-tagline\s*\{[^}]*font-size:\s*clamp\(18px/);
  assert.match(css, /\.hero-sub\s*\{[^}]*font-size:\s*13px;/);
  assert.match(html, /class="wordmark"[^>]*>거르삼<\/a>/);
  assert.doesNotMatch(html, /Decision in Three/);
  assert.doesNotMatch(html, /TOP 3 EATS/);
});

test('리뷰(localStorage georeusam-reviews) · 관리자 문의 섹션', () => {
  assert.match(app, /REVIEW_KEY = 'georeusam-reviews'/);
  // 이메일 평문 0건 — 클릭 시에만 배열 조합
  assert.doesNotMatch(html, /cyh050404@naver\.com/);
  assert.doesNotMatch(app, /cyh050404@naver\.com/);
  assert.match(app, /\['cyh050404', 'naver\.com'\]\.join\('@'\)/);
  for (const id of ['reviewDetails', 'reviewForm', 'reviewNick', 'reviewText', 'reviewSummary', 'reviewList', 'reviewCountBadge', 'reviewMailBtn', 'contactDetails', 'copyEmailBtn', 'mailAdminBtn']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} 없음`);
  }
  assert.match(html, /<details class="extra" id="reviewDetails">/);
  assert.match(html, /<details class="extra" id="contactDetails">/);
  assert.match(html, /name="stars" value="5"/);
  assert.match(html, /현재는 이 기기에 저장되며, 관리자에게 메일로도 보낼 수 있어요/);
  assert.match(html, /이메일 복사/);
  assert.match(html, /메일 보내기/);
  // 리뷰 3개 미만 → 평균·개수 숨김 + 안내 문구
  assert.match(app, /REVIEW_SUMMARY_MIN = 3/);
  assert.match(app, /소중한 피드백을 기다리고 있어요\./);
  assert.match(app, /els\.reviewCountBadge\.hidden = true/);
  assert.match(app, /function renderReviews\(\)/);
  assert.match(app, /function submitReview\(event\)/);
  assert.match(app, /action === 'review-delete'/);
  assert.match(app, /localStorage\.setItem\(REVIEW_KEY/);
  assert.match(app, /mailto:\$\{adminEmail\(\)\}/);
  assert.match(app, /복사했어요/);
  assert.match(app, /function mailAdmin\(\)/);
  // 기본 닫힘 접이식 + 입력 16px/터치 44px
  assert.match(css, /\.text-input\s*\{[^}]*min-height: 44px;/);
  assert.match(css, /\.text-input \{\s*font-size: 16px;\s*\}/);
  assert.match(css, /\.extra summary\s*\{[^}]*min-height: 44px;/);
});
