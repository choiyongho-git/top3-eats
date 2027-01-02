import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  MAP_CHECK_KEY,
  MAP_PAGE,
  filterMapItems,
  linkKindLabel,
  mapListByKey,
  parseMapChecked,
  progressLabel,
  regionProgress,
  toggleMapChecked,
} from '../src/map-lists.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const maps = JSON.parse(read('data/georeusam-naver-maps.json'));
const restaurants = JSON.parse(read('data/restaurants.json')).restaurants;
const byId = new Map(restaurants.map((r) => [r.id, r]));
const html = read('index.html');
const css = read('styles.css');
const app = read('src/app.js');

const EXPECTED = [
  ['seoul', '서울', 354, 242, 112],
  ['busan', '부산', 140, 112, 28],
  ['chungcheong', '충청·대전·세종', 110, 96, 14],
  ['jeolla', '전라·광주', 103, 71, 32],
  ['jeju', '제주', 55, 36, 19],
  ['gyeongsang', '경상·대구·울산', 51, 37, 14],
  ['gyeonggi', '경기·인천', 49, 32, 17],
  ['gangwon', '강원', 37, 19, 18],
];

/** 따옴표·줄바꿈을 처리하는 최소 CSV 파서 */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuote = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuote) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 1; } else inQuote = false;
      } else field += ch;
    } else if (ch === '"') inQuote = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') {
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else if (ch !== '\r') field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

test('지도 모음 데이터: 8개 권역 · 899곳이 restaurants.json과 1:1로 맞는다', () => {
  assert.equal(maps.total, 899);
  assert.equal(maps.placeCount, 645);
  assert.equal(maps.searchCount, 254);
  assert.equal(maps.lists.length, 8);
  assert.deepEqual(
    maps.lists.map((l) => [l.key, l.label, l.total, l.placeCount, l.searchCount]),
    EXPECTED,
  );

  const seen = new Set();
  let place = 0;
  let search = 0;
  for (const list of maps.lists) {
    assert.equal(list.items.length, list.total, `${list.key}: total 불일치`);
    for (const item of list.items) {
      assert.ok(!seen.has(item.id), `중복 id: ${item.id}`);
      seen.add(item.id);
      const r = byId.get(item.id);
      assert.ok(r, `restaurants.json에 없는 id: ${item.id}`);
      assert.equal(item.name, r.name);
      assert.equal(item.region, r.region);
      assert.equal(item.area, r.area);
      assert.equal(item.cuisine, r.cuisine);
      assert.ok(list.regions.includes(item.region), `${item.id}: 권역 밖 시도 ${item.region}`);
      assert.equal(item.url, r.naverMapUrl, `${item.id}: URL 불일치`);
      assert.match(item.url, /^https:\/\/map\.naver\.com\/p\//);
      if (item.kind === 'place') {
        assert.match(item.url, /\/p\/entry\/place\/\d+/, `${item.id}: 장소 링크 아님`);
        place += 1;
      } else {
        assert.equal(item.kind, 'search');
        assert.match(item.url, /\/p\/search\//, `${item.id}: 검색 링크 아님`);
        search += 1;
      }
    }
    assert.equal(list.placeCount, list.items.filter((i) => i.kind === 'place').length, `${list.key}: placeCount`);
    assert.equal(list.searchCount, list.items.filter((i) => i.kind === 'search').length, `${list.key}: searchCount`);
  }
  assert.equal(seen.size, 899);
  assert.equal(place, 645);
  assert.equal(search, 254);
});

test('지도 모음 CSV: UTF-8 BOM + 헤더 7열 + 899행, JSON과 같은 순서·내용이다', () => {
  assert.ok(existsSync(join(root, 'data/georeusam-naver-maps.csv')));
  const buf = readFileSync(join(root, 'data/georeusam-naver-maps.csv'));
  assert.deepEqual([...buf.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'UTF-8 BOM 없음');
  const rows = parseCsv(buf.subarray(3).toString('utf8'));
  assert.deepEqual(rows[0], ['권역', '시도', '세부지역', '식당명', '카테고리', '링크유형', '네이버지도URL']);
  assert.equal(rows.length, 900);
  const flat = maps.lists.flatMap((l) => l.items.map((i) => ({ label: l.label, ...i })));
  for (let n = 0; n < flat.length; n += 1) {
    const [label, region, area, name, cuisine, kindLabel, url] = rows[n + 1];
    const item = flat[n];
    assert.equal(rows[n + 1].length, 7, `${name}: 열 개수`);
    assert.equal(label, item.label);
    assert.equal(region, item.region);
    assert.equal(area, item.area);
    assert.equal(name, item.name);
    assert.equal(cuisine, item.cuisine);
    assert.equal(kindLabel, item.kind === 'place' ? '장소' : '검색');
    assert.equal(url, item.url);
  }
  assert.equal(rows.filter((r) => r[5] === '장소').length, 645);
  assert.equal(rows.filter((r) => r[5] === '검색').length, 254);
  assert.equal(rows[1][0], '서울');
  assert.equal(rows[rows.length - 1][0], '강원');
});

test('지도 모음 순수 로직: 저장 체크 파싱·토글·진행률·필터', () => {
  assert.equal(MAP_CHECK_KEY, 'georeusam-map-checked');
  assert.ok(MAP_PAGE >= 24);
  assert.deepEqual(parseMapChecked(null), []);
  assert.deepEqual(parseMapChecked('not json'), []);
  assert.deepEqual(parseMapChecked('{"a":1}'), []);
  assert.deepEqual(parseMapChecked('["gaggen","gaggen","BAD ID",7,"mitou"]'), ['gaggen', 'mitou']);

  const a = ['gaggen'];
  const b = toggleMapChecked(a, 'mitou');
  assert.deepEqual(b, ['gaggen', 'mitou']);
  assert.deepEqual(a, ['gaggen'], '원본 배열 불변');
  assert.deepEqual(toggleMapChecked(b, 'gaggen'), ['mitou']);
  assert.deepEqual(toggleMapChecked(b, 'INVALID'), ['gaggen', 'mitou']);

  const gangwon = mapListByKey(maps, 'gangwon');
  assert.equal(gangwon.key, 'gangwon');
  assert.equal(mapListByKey(maps, 'nope').key, 'seoul');
  assert.deepEqual(regionProgress(gangwon, []), { saved: 0, total: 37, percent: 0 });
  const two = [gangwon.items[0].id, gangwon.items[3].id];
  assert.deepEqual(regionProgress(gangwon, two), { saved: 2, total: 37, percent: 5 });
  assert.deepEqual(regionProgress(gangwon, [...two, 'gaggen']), { saved: 2, total: 37, percent: 5 });
  assert.equal(progressLabel(3, 37), '지도 체크 3 / 37');

  assert.equal(linkKindLabel('place'), '장소');
  assert.equal(linkKindLabel('search'), '검색');

  const items = gangwon.items;
  const first = items[0];
  assert.deepEqual(filterMapItems(items, { q: first.name }), items.filter((i) => [i.name, i.area, i.region, i.cuisine].join(' ').includes(first.name)));
  assert.ok(filterMapItems(items, { q: '  강원  ' }).length === 37, '시도로 검색');
  assert.ok(filterMapItems(items, { q: first.area }).length >= 1, '세부지역으로 검색');
  assert.ok(filterMapItems(items, { q: 'zzzz-no-match' }).length === 0);
  assert.equal(filterMapItems(items, { unsavedOnly: true, checked: two }).length, 35);
  assert.equal(filterMapItems(items, { q: first.name, unsavedOnly: true, checked: [first.id] }).length, 0);
});

test('지도 모음 UI·스크립트·스타일이 요구 사항을 갖춘다', () => {
  // 진입점: 하단 탭 '지도 모음' + 숨김 화면
  assert.match(html, /id="tabMaps"[^>]*role="tab"[^>]*data-tab="maps"[^>]*aria-controls="mapsView"/);
  assert.match(html, /id="mapsView"[^>]*hidden/);
  for (const id of ['mapsTitle', 'mapsTotalCount', 'mapsRegions', 'mapsProgressText', 'mapsProgressFill', 'mapsFilterCount', 'mapsSearch', 'mapsUnsavedChip', 'mapsState', 'mapsRetry', 'mapsEmpty', 'mapsItems', 'mapsMore', 'mapsCsv']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} 없음`);
  }
  assert.match(html, /지도 모음/);
  assert.match(html, /저장 안 한 곳만/);
  assert.match(html, /id="mapsCsv"[^>]*href="data\/georeusam-naver-maps\.csv"[^>]*download="거르삼_네이버지도_모음_899곳\.csv"/);
  assert.match(html, /지도 목록 파일 받기 \(CSV\)/);
  assert.match(html, /class="lk lk-place">장소</);
  assert.match(html, /class="lk lk-search">검색</);

  // 스크립트: 데이터 fetch · localStorage 저장 체크 · 새 탭 링크
  assert.match(app, /from '\.\/map-lists\.js'/);
  assert.match(app, /fetch\('data\/georeusam-naver-maps\.json'/);
  assert.match(app, /localStorage\.getItem\(MAP_CHECK_KEY\)/);
  assert.match(app, /localStorage\.setItem\(MAP_CHECK_KEY/);
  assert.match(app, /target="_blank" rel="noopener noreferrer"/);
  assert.match(app, /data-action="toggle-map-check"/);
  assert.match(app, /data-action="pick-map-region"/);
  assert.match(app, /function renderMaps\(\)/);
  assert.match(app, /function toggleMapCheck\(id\)/);
  assert.match(app, /tab === 'maps'/);
  assert.match(app, /els\.mapsUnsavedChip\.addEventListener\('click'/);
  assert.match(app, /els\.mapsSearch\.addEventListener\('input'/);
  assert.match(app, /els\.mapsRetry\.addEventListener\('click'/);

  // 스타일: 44px 터치 타깃 · 가로 스크롤 권역 칩 · 모노크롬 토큰만 사용
  assert.match(css, /\.map-check\s*\{[^}]*min-height: 44px;/);
  assert.match(css, /\.map-check\s*\{[^}]*min-width: 44px;/);
  assert.match(css, /\.map-row \.map-btn\s*\{[^}]*min-height: 44px;/);
  assert.match(css, /\.maps-regions\s*\{[^}]*overflow-x: auto;/);
  assert.match(css, /\.maps-progress-bar\s*\{/);
  assert.match(css, /\.lk-place\s*\{/);
  assert.match(css, /\.lk-search\s*\{/);
});
