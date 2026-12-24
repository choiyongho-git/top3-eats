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

test('첫 화면은 지역·상황 선택과 주 CTA만 있다', () => {
  for (const id of ['regionBtn', 'tagBtn', 'goBtn', 'regionValue', 'tagValue', 'homeHint']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} 없음`);
  }
  assert.match(html, /3곳 추천받기/);
  assert.match(html, /<span class="field-label">지역<\/span>/);
  assert.match(html, /상황 <em>선택<\/em>/);
});

test('결과 화면 요소가 모두 있고 바텀시트는 모달 다이얼로그로 선언되어 있다', () => {
  for (const id of ['results', 'resultScope', 'resultTitle', 'cards', 'emptyNotice', 'moreBtn', 'listBtn', 'moreHint']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} 없음`);
  }
  assert.match(html, /id="sheet"[^>]*role="dialog"[^>]*aria-modal="true"[^>]*aria-labelledby="sheetTitle"/);
  assert.match(html, /aria-haspopup="dialog"/);
  assert.match(html, /id="backdrop"/);
  assert.match(html, /다른 3곳 보기/);
  assert.match(html, /전체 리스트 보기/);
});

test('로딩·에러·다시 불러오기 상태가 있다', () => {
  assert.match(html, /id="loadingState"/);
  assert.match(html, /id="errorState"[^>]*hidden/);
  assert.match(html, /id="retryBtn"/);
  assert.match(html, /다시 불러오기/);
  assert.match(app, /els\.retryBtn\.addEventListener\('click', loadData\)/);
  assert.match(app, /fetch\('data\/restaurants\.json'/);
});

test('카드에는 식당명·요약·배지·네이버지도 버튼만 렌더링한다', () => {
  assert.match(app, /class="card-name"/);
  assert.match(app, /class="card-summary"/);
  assert.match(app, /class="badges"/);
  assert.match(app, /slice\(0, 2\)/);
  assert.match(app, /\+/);
  assert.match(app, /네이버지도 열기/);
  assert.match(app, /class="map-btn"/);
  assert.match(app, /data-action="open-detail"/);
});

test('상세 시트에는 모든 인증의 출처·연도·링크·확인일이 나온다', () => {
  assert.match(app, /a\.source/);
  assert.match(app, /a\.year/);
  assert.match(app, /a\.sourceUrl/);
  assert.match(app, /a\.lastChecked/);
  assert.match(app, /출처 보기/);
  assert.match(app, /상세 출처/);
});

test('모바일 CSS: 16px 입력, 가로 오버플로 차단, 오버스크롤 격리, 세이프 에어리어', () => {
  assert.match(css, /@media \(max-width: 768px\)\s*\{[\s\S]*?font-size: 16px;/);
  assert.match(css, /overflow-x: clip/);
  assert.match(css, /overscroll-behavior-x: none/);
  assert.match(css, /overscroll-behavior: contain/);
  assert.match(css, /env\(safe-area-inset-top\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /env\(safe-area-inset-left\)/);
  assert.match(css, /100dvh|dvh/);
});

test('터치 타깃은 44px 이상이다', () => {
  const blockFor = (selector) => {
    const re = new RegExp(`${selector}\\s*\\{[^}]*\\}`, 'g');
    return [...css.matchAll(re)].map((m) => m[0]).join('\n');
  };
  for (const sel of ['\\.field', '\\.cta', '\\.ghost', '\\.chip', '\\.map-btn', '\\.list-btn', '\\.award-link']) {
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

test('접근성: 포커스 링, Esc 닫기, 포커스 트랩, 모션 최소화', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(app, /event\.key === 'Escape'/);
  assert.match(app, /function trapFocus/);
  assert.match(app, /event\.key === 'Tab'/);
  assert.match(app, /lastFocus\.focus/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /aria-live="polite"/);
});

test('빈 결과·조건 완화·초기화 버튼이 있다', () => {
  assert.match(app, /relaxationOptions/);
  assert.match(app, /data-action="relax"/);
  assert.match(app, /data-action="reset"/);
  assert.match(app, /조건 초기화/);
  assert.match(app, /isPartial/);
});

test('프로덕션 코드에 console.log와 외부 스크립트가 없다', () => {
  for (const f of ['index.html', ...readdirSync(join(root, 'src')).map((n) => `src/${n}`)]) {
    assert.doesNotMatch(read(f), /console\.log\(/, `${f}`);
  }
  assert.doesNotMatch(html, /<script[^>]+src="https?:/);
  assert.doesNotMatch(html, /<link[^>]+href="https?:/);
});

test('정적 파일과 배포 설정이 갖춰져 있다', () => {
  for (const f of ['favicon.svg', 'robots.txt', 'sitemap.xml', 'vercel.json']) {
    assert.ok(existsSync(join(root, f)), `${f} 없음`);
  }
  const vercel = JSON.parse(read('vercel.json'));
  assert.ok(Array.isArray(vercel.headers) && vercel.headers.length >= 2);
  assert.match(read('sitemap.xml'), /choiyongho-git\.github\.io\/top3-eats/);
  assert.equal(read('index.html').match(/<h1/g)?.length, 1, 'h1은 하나');
});
