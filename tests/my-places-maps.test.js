import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  MAP_CSV_HEADER,
  allMapItems,
  buildMyPlacesCsv,
  filterMapItems,
  myPlaceItems,
} from '../src/map-lists.js';
import { parseBookmarks, savedRestaurants, toggleBookmarkIds } from '../src/select-top3.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const maps = JSON.parse(read('data/georeusam-naver-maps.json'));
const restaurants = JSON.parse(read('data/restaurants.json')).restaurants;
const html = read('index.html');
const css = read('styles.css');
const app = read('src/app.js');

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

test('allMapItems · myPlaceItems: 899곳 권역 문서 순서 · 저장함 id와 1:1 교집합', () => {
  const flat = allMapItems(maps);
  assert.equal(flat.length, 899);
  assert.equal(flat[0].id, 'gaggen');
  assert.equal(flat[0].listLabel, '서울');
  assert.equal(flat[0].listKey, 'seoul');
  assert.equal(flat[flat.length - 1].listLabel, '강원');
  // 모든 지도 항목 id가 restaurants.json 저장함(북마크) 규칙(비어 있지 않은 문자열)으로 파싱된다
  const ids = flat.map((i) => i.id);
  assert.deepEqual(parseBookmarks(JSON.stringify(ids)), ids);
  // restaurants.json 899곳 전부가 지도 모음에도 있다 → 지도 모음에서 저장하면 저장함에 그대로 뜬다
  const mapIdSet = new Set(ids);
  assert.equal(restaurants.filter((r) => mapIdSet.has(r.id)).length, 899);

  assert.deepEqual(myPlaceItems(maps, []), []);
  assert.deepEqual(myPlaceItems(maps, undefined), []);
  assert.deepEqual(myPlaceItems(maps, ['no-such-id']), []);

  // 다른 권역끼리 저장해도 권역 문서 순서(서울 → … → 강원)로 모인다 · 중복·없는 id 무시
  const busan = maps.lists.find((l) => l.key === 'busan').items[0];
  const gangwon = maps.lists.find((l) => l.key === 'gangwon').items[1];
  const mine = myPlaceItems(maps, [gangwon.id, 'ghost-id', 'gaggen', gangwon.id, busan.id]);
  assert.deepEqual(mine.map((i) => i.id), ['gaggen', busan.id, gangwon.id]);
  assert.deepEqual(mine.map((i) => i.listLabel), ['서울', '부산', '강원']);

  // 검색어(q) 필터와 함께 내 장소만 좁히기
  assert.equal(filterMapItems(mine, { q: busan.name }).some((i) => i.id === busan.id), true);
  assert.equal(filterMapItems(mine, { q: 'zzzz-no-match' }).length, 0);
});

test('지도 모음 ↔ 저장함 양방향 동기화: 같은 id · 같은 localStorage(top3-saved) 저장소', () => {
  // 처음엔 빈 상태
  let saved = parseBookmarks(null);
  assert.deepEqual(saved, []);
  assert.equal(myPlaceItems(maps, saved).length, 0);

  // ① 지도 모음에서 서울 2곳을 '내 장소'로 저장 → 저장함과 같은 배열이 된다
  saved = toggleBookmarkIds(saved, 'gaggen');
  saved = toggleBookmarkIds(saved, 'mingles');
  assert.deepEqual(JSON.parse(JSON.stringify(saved)), ['gaggen', 'mingles']);
  assert.deepEqual(myPlaceItems(maps, saved).map((i) => i.id), ['gaggen', 'mingles']);
  // ② 저장함 탭에 정확히 그 2곳이 노출된다(최신 저장순)
  assert.deepEqual(savedRestaurants(restaurants, saved).map((r) => r.id), ['mingles', 'gaggen']);
  // ③ 지도 모음 '내 장소 (N)' 필터 결과 수 = 저장함 개수
  assert.equal(myPlaceItems(maps, saved).length, savedRestaurants(restaurants, saved).length);

  // ④ 저장함에서 1곳 삭제 → 지도 모음 쪽 내 장소도 즉시 1곳
  saved = toggleBookmarkIds(saved, 'mingles');
  assert.deepEqual(myPlaceItems(maps, saved).map((i) => i.id), ['gaggen']);
  assert.deepEqual(savedRestaurants(restaurants, saved).map((r) => r.id), ['gaggen']);
  assert.equal(filterMapItems(myPlaceItems(maps, saved), { q: '밍글스' }).length, 0);

  // ⑤ 지도 모음에서 남은 1곳 해제 → 양쪽 0곳(빈 상태)
  saved = toggleBookmarkIds(saved, 'gaggen');
  assert.equal(myPlaceItems(maps, saved).length, 0);
  assert.equal(savedRestaurants(restaurants, saved).length, 0);
});

test('내 장소 CSV: UTF-8 BOM · 기존 지도 CSV와 같은 7열 · 저장한 곳만 · 따옴표 이스케이프', () => {
  const csv = buildMyPlacesCsv(maps, ['mingles', 'gaggen']);
  assert.equal(csv.charCodeAt(0), 0xfeff, 'BOM 없음');
  const rows = parseCsv(csv.slice(1));
  assert.deepEqual(rows[0], MAP_CSV_HEADER);
  assert.deepEqual(rows[0], ['권역', '시도', '세부지역', '식당명', '카테고리', '링크유형', '네이버지도URL']);
  assert.equal(rows.length, 3, '헤더 + 저장한 2곳');
  const seoul = maps.lists.find((l) => l.key === 'seoul');
  const expectRow = (id) => {
    const it = seoul.items.find((i) => i.id === id);
    return ['서울', it.region, it.area, it.name, it.cuisine, it.kind === 'place' ? '장소' : '검색', it.url];
  };
  assert.deepEqual(rows[1], expectRow('gaggen'));
  assert.deepEqual(rows[2], expectRow('mingles'));
  assert.equal(rows[1].length, 7);

  // 저장 0곳 → 헤더만
  const empty = parseCsv(buildMyPlacesCsv(maps, []).slice(1));
  assert.equal(empty.length, 1);
  assert.deepEqual(empty[0], MAP_CSV_HEADER);

  // 콤마·따옴표가 든 이름도 깨지지 않는다
  const synthetic = {
    lists: [{
      key: 'seoul', label: '서울', items: [{
        id: 'q', name: '이름, "따옴표" 집', region: '서울', area: '강남구', cuisine: '한식', kind: 'search', url: 'https://map.naver.com/p/search/x',
      }],
    }],
  };
  const parsed = parseCsv(buildMyPlacesCsv(synthetic, ['q']).slice(1));
  assert.equal(parsed[1][3], '이름, "따옴표" 집');
  assert.equal(parsed[1][6], 'https://map.naver.com/p/search/x');
});

test('지도 모음 내 장소 UI: 행 토글 · 내 장소 (N) 필터 · 빈 상태 · CSV 버튼 · 같은 저장소만 사용', () => {
  // 필터 칩 + 개수 + CSV 버튼 + 빈 상태 문구 자리
  for (const id of ['mapsMyOnlyChip', 'mapsMyOnlyCount', 'mapsCsvMine', 'mapsUnsavedChip', 'mapsEmpty', 'mapsProgressText']) {
    assert.match(html, new RegExp(`id="${id}"`), `#${id} 없음`);
  }
  assert.match(html, /id="mapsUnsavedChip"[^>]*>저장 안 한 곳만<\/button>\s*<button[^>]*id="mapsMyOnlyChip"[^>]*>내 장소 <small id="mapsMyOnlyCount">\(0\)<\/small><\/button>/);
  assert.match(html, /id="mapsCsvMine"[^>]*disabled>내 장소만 CSV로 받기 \(0곳\) ↓<\/button>/);
  assert.match(html, /지도 체크 0 \/ 0/);
  // 저장함 빈 상태 안내가 지도 모음의 '내 장소'도 안내한다
  assert.match(html, /지도 모음의 ‘♡ 내 장소’/);

  // 행: 같은 data-action="toggle-save"(저장함과 같은 state.saved) 를 쓰는 '내 장소' 버튼
  assert.match(app, /class="my-place-btn"[^>]*data-action="toggle-save"/);
  assert.match(app, /data-action="toggle-save"[^>]*data-id="\$\{esc\(item\.id\)\}"/);
  assert.match(app, /♥ 내 장소 ✓/);
  assert.match(app, /♡ 내 장소/);
  // 지도 모음도 저장함과 같은 SAVED_KEY(top3-saved)만 사용 — 내 장소 전용 새 키 없음
  assert.match(app, /SAVED_KEY = 'top3-saved'/);
  const setKeys = [...app.matchAll(/localStorage\.setItem\(\s*([^,]+),/g)].map((m) => m[1].trim());
  assert.deepEqual([...new Set(setKeys)].sort(), ['MAP_CHECK_KEY', 'REVIEW_KEY', 'SAVED_KEY', "'top3-theme'"].sort());

  // 필터·상호 배타·동기화 배선
  assert.match(app, /els\.mapsMyOnlyChip\.addEventListener\('click'/);
  assert.match(app, /state\.map\.myOnly = !state\.map\.myOnly/);
  assert.match(app, /if \(state\.map\.myOnly\) state\.map\.unsavedOnly = false/);
  assert.match(app, /if \(state\.map\.unsavedOnly\) state\.map\.myOnly = false/);
  assert.match(app, /myPlaceItems\(doc, state\.saved\)/);
  assert.match(app, /function updateMyPlacesUi\(\)/);
  assert.match(app, /els\.mapsCsvMine\.addEventListener\('click', downloadMyPlacesCsv\)/);
  assert.match(app, /function downloadMyPlacesCsv\(\)/);
  assert.match(app, /buildMyPlacesCsv\(state\.map\.doc, state\.saved\)/);
  // 다른 화면(상세·목록·저장함)에서 저장/삭제 → 지도 모음 상태도 즉시 갱신
  assert.match(app, /function toggleSave\(id, from = ''\)/);
  assert.match(app, /refreshSaveButtons\(\);\n\s+updateMyPlacesUi\(\);/);
  assert.match(app, /if \(state\.view === 'maps' && state\.map\.myOnly\) renderMaps\(\)/);
  // 내 장소 필터에서 내 장소 0곳일 때 안내
  assert.match(app, /아직 저장한 내 장소가 없어요 · 마음에 드는 곳의 ‘내 장소’ 버튼을 눌러 보세요/);
  // 기본값은 빈 상태 — localStorage 에서만 읽고 서버로 보내지 않는다
  assert.doesNotMatch(app, /fetch\([^)]*(saved|myPlace)/i);
  assert.match(app, /localStorage\.getItem\(SAVED_KEY\)/);

  // 스타일: 모노크롬 토큰 + 44px 터치 타깃
  assert.match(css, /\.my-place-btn\s*\{[^}]*min-height: 44px;/);
  assert.match(css, /\.my-place-btn\[aria-pressed="true"\]\s*\{[^}]*background: var\(--ink\);/);
  assert.match(css, /\.maps-csv-mine\s*\{/);
});
