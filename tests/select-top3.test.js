import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  SELECTION_SIZE,
  awardCount,
  isCrossVerified,
  crossVerificationCount,
  qualityTierOf,
  compareRank,
  filterRestaurants,
  selectTop3,
  relaxationOptions,
  listRegions,
  listAreas,
  listCuisineGroups,
  parseBookmarks,
  toggleBookmarkIds,
  savedRestaurants,
  matchesQuery,
  matchesAward,
} from '../src/select-top3.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data/restaurants.json'), 'utf8'));
const ALL = data.restaurants;

/** 테스트용 최소 식당 객체 */
function fake(id, {
  region = '서울', area = '종로구', tags = [], awards = 1, status = '영업 중',
  qualityTier, crossVerifiedCount, hours = null, cuisineGroup = '한식', rating = null,
  signatureMenus = [],
} = {}) {
  const r = {
    id,
    name: id,
    region,
    area,
    cuisine: '한식',
    cuisineGroup,
    summary: '테스트',
    tags,
    hours,
    rating,
    signatureMenus,
    awards: Array.from({ length: awards }, (_, i) => ({
      source: `s${i}`,
      category: 'c',
      year: 2026,
      verified: true,
      sourceUrl: 'https://example.com',
      lastChecked: '2026-12-24',
    })),
    status,
    naverMapUrl: 'https://map.naver.com/p/search/test',
  };
  if (qualityTier !== undefined) r.qualityTier = qualityTier;
  if (crossVerifiedCount !== undefined) r.crossVerifiedCount = crossVerifiedCount;
  return r;
}

test('교차 검증(인증 2개 이상) 식당이 단일 인증 식당보다 먼저 온다', () => {
  const list = [
    fake('aaa', { awards: 1 }),
    fake('bbb', { awards: 2 }),
    fake('ccc', { awards: 3 }),
    fake('ddd', { awards: 1 }),
    fake('eee', { awards: 2 }),
    fake('fff', { awards: 1 }),
  ];
  const ranked = filterRestaurants(list, { region: '서울' });
  assert.deepEqual(ranked.slice(0, 3).map((r) => r.id), ['ccc', 'bbb', 'eee']);
  assert.equal(isCrossVerified(ranked[0]), true);
  assert.equal(isCrossVerified(ranked[3]), false);
  assert.equal(awardCount(ranked[0]), 3);
});

test('엄선 등급(qualityTier)이 낮을수록 먼저, 같은 등급이면 교차 검증 수 → 매일 가기 좋은 곳 → id 순', () => {
  const list = [
    fake('t2-a', { qualityTier: 2, crossVerifiedCount: 1 }),
    fake('t1-c', { qualityTier: 1, crossVerifiedCount: 3 }),
    fake('t3-a', { qualityTier: 3, crossVerifiedCount: 1 }),
    fake('t1-b', { qualityTier: 1, crossVerifiedCount: 2, tags: ['특별한 날'] }),
    fake('t1-a', { qualityTier: 1, crossVerifiedCount: 2, tags: ['혼밥'] }),
  ];
  const ranked = filterRestaurants(list, { region: '서울' });
  assert.deepEqual(ranked.map((r) => r.id), ['t1-c', 't1-a', 't1-b', 't2-a', 't3-a']);
  assert.equal(qualityTierOf(ranked[0]), 1);
  assert.equal(crossVerificationCount(ranked[0]), 3);
  assert.ok(compareRank(ranked[0], ranked[4]) < 0);
});

test('같은 등급·인증 수면 매일 가기 좋은 곳(특별한 날 전용이 아님)이 먼저, 그다음 id 순', () => {
  const list = [
    fake('b-special', { awards: 2, tags: ['특별한 날', '데이트'] }),
    fake('c-daily', { awards: 2, tags: ['혼밥'] }),
    fake('a-special', { awards: 2, tags: ['특별한 날'] }),
  ];
  const ranked = filterRestaurants(list, { region: '서울' });
  assert.deepEqual(ranked.map((r) => r.id), ['c-daily', 'a-special', 'b-special']);
  assert.ok(compareRank(ranked[0], ranked[2]) < 0);
});

test('지역 + 상황 태그 + 빠른 필터(교차검증만·영업시간·음식 종류)로 정확히 거른다', () => {
  const list = [
    fake('seoul-date', { region: '서울', area: '강남구', tags: ['데이트'], awards: 2, hours: '12:00~22:00', cuisineGroup: '양식' }),
    fake('seoul-solo', { region: '서울', area: '강남구', tags: ['혼밥'], awards: 2, hours: null, cuisineGroup: '한식' }),
    fake('busan-date', { region: '부산', area: '중구', tags: ['데이트'], awards: 2, hours: '10:00~20:00', cuisineGroup: '양식' }),
    fake('seoul-jongno-solo-2', { region: '서울', area: '종로구', tags: ['혼밥'], awards: 1, hours: '10:00~20:00', cuisineGroup: '한식' }),
  ];
  const dateSeoul = filterRestaurants(list, { region: '서울', tag: '데이트' });
  assert.deepEqual(dateSeoul.map((r) => r.id), ['seoul-date']);
  const soloSeoul = filterRestaurants(list, { region: '서울', tag: '혼밥' });
  assert.deepEqual(soloSeoul.map((r) => r.id), ['seoul-solo', 'seoul-jongno-solo-2']);
  const gangnamOnly = filterRestaurants(list, { region: '서울', area: '강남구' });
  assert.equal(gangnamOnly.length, 2);
  const crossOnly = filterRestaurants(list, { region: '서울', crossVerifiedOnly: true });
  assert.deepEqual(crossOnly.map((r) => r.id), ['seoul-date', 'seoul-solo']);
  const withHours = filterRestaurants(list, { region: '서울', hasHours: true });
  assert.deepEqual(withHours.map((r) => r.id).sort(), ['seoul-date', 'seoul-jongno-solo-2']);
  const western = filterRestaurants(list, { cuisineGroup: '양식' });
  assert.deepEqual(western.map((r) => r.id).sort(), ['busan-date', 'seoul-date']);
});

test('검색어(q)는 이름·지역·음식·메뉴를 공백 무시하고, 여러 단어는 모두 포함해야 통과한다', () => {
  const r = fake('검색식당', { region: '부산', area: '해운대구', cuisineGroup: '해산물' });
  r.name = '바다회집';
  r.cuisine = '생선회';
  r.signatureMenus = [{ name: '모둠회', price: '40,000원' }];
  assert.equal(matchesQuery(r, '바다회집'), true);
  assert.equal(matchesQuery(r, '바다 회집'), true);
  assert.equal(matchesQuery(r, '해운대 모둠회'), true);
  assert.equal(matchesQuery(r, '부산 생선회'), true);
  assert.equal(matchesQuery(r, '서울'), false);
  assert.equal(matchesQuery(r, ''), true);
  const list = [r, fake('다른식당', { region: '서울' })];
  assert.deepEqual(filterRestaurants(list, { q: '모둠회' }).map((x) => x.id), ['검색식당']);
});

test('인증 필터(award)는 교차검증·미쉐린·블루리본·백년가게·방송·유튜브를 구분한다', () => {
  const mk = (id, awards) => ({ ...fake(id), awards });
  const A = (category, source) => ({ category, source, year: 2026, verified: true, sourceUrl: 'https://example.com', lastChecked: '2026-12-24' });
  const list = [
    mk('michelin', [A('미쉐린 1스타', '미쉐린 가이드 서울 & 부산 2026')]),
    mk('blueribbon', [A('블루리본 2개', '블루리본 서베이 2027')]),
    mk('baek', [A('백년가게', '중소벤처기업부·소상공인시장진흥공단')]),
    mk('media', [A('방송·유튜브 출연', '쯔양 (YouTube)')]),
    mk('cross', [A('빕 구르망', '미쉐린 가이드 서울 & 부산 2026'), A('방송·유튜브 출연', '또간집 (YouTube)')]),
  ];
  assert.deepEqual(filterRestaurants(list, { award: 'michelin' }).map((r) => r.id).sort(), ['cross', 'michelin']);
  assert.deepEqual(filterRestaurants(list, { award: 'blueribbon' }).map((r) => r.id), ['blueribbon']);
  assert.deepEqual(filterRestaurants(list, { award: 'baeknyeon' }).map((r) => r.id), ['baek']);
  assert.deepEqual(filterRestaurants(list, { award: 'media' }).map((r) => r.id).sort(), ['cross', 'media']);
  assert.deepEqual(filterRestaurants(list, { award: 'cross' }).map((r) => r.id), ['cross']);
  assert.equal(matchesAward(list[0], 'all'), true);
});

test('폐업한 식당은 결과에서 빠진다', () => {
  const list = [
    fake('open-1', { awards: 2 }),
    fake('closed', { awards: 3, status: '폐업' }),
    fake('open-2', { awards: 1 }),
    fake('open-3', { awards: 1 }),
  ];
  const result = selectTop3(list, { region: '서울' });
  assert.equal(result.total, 3);
  assert.ok(result.items.every((r) => r.id !== 'closed'));
});

test('후보가 3곳 미만이면 있는 만큼만 돌려주고 isPartial=true로 알린다', () => {
  const list = [fake('only-1', { awards: 2 }), fake('only-2', { awards: 1 }), fake('other-region', { region: '부산' })];
  const result = selectTop3(list, { region: '서울' });
  assert.equal(result.total, 2);
  assert.equal(result.items.length, 2);
  assert.equal(result.isPartial, true);
  assert.equal(result.hasMore, false);
  assert.equal(result.maxPage, 1);
});

test('후보가 없으면 빈 결과를 돌려준다', () => {
  const result = selectTop3(ALL, { region: '없는지역' });
  assert.deepEqual(result.items, []);
  assert.equal(result.total, 0);
  assert.equal(result.maxPage, 0);
  assert.equal(result.isPartial, true);
  assert.equal(result.hasMore, false);
});

test('실제 데이터: 서울에서 "다른 3곳 보기"를 반복해도 직전 3곳과 겹치지 않는다', () => {
  const first = selectTop3(ALL, { region: '서울', page: 0 });
  assert.equal(first.items.length, SELECTION_SIZE);
  assert.equal(first.hasMore, true);
  assert.ok(first.total >= 6);

  let prev = new Set(first.items.map((r) => r.id));
  for (let page = 1; page < first.maxPage; page += 1) {
    const next = selectTop3(ALL, { region: '서울', page });
    assert.equal(next.items.length, SELECTION_SIZE, `page ${page}`);
    const ids = next.items.map((r) => r.id);
    assert.equal(new Set(ids).size, SELECTION_SIZE, '한 페이지 안에 중복 없음');
    for (const id of ids) {
      assert.ok(!prev.has(id), `page ${page}: ${id}가 직전 페이지와 겹침`);
    }
    prev = new Set(ids);
  }
});

test('실제 데이터: 모든 시·도 × 상황 조합에서 직전 페이지와 0겹침 (후보 6곳 이상일 때)', () => {
  const tags = [null, '혼밥', '데이트', '모임', '노포', '가성비', '특별한 날'];
  for (const { region } of listRegions(ALL)) {
    for (const tag of tags) {
      const probe = selectTop3(ALL, { region, tag, page: 0 });
      if (probe.total < 6) continue;
      let prev = new Set(probe.items.map((r) => r.id));
      for (let page = 1; page < Math.min(probe.maxPage, 12); page += 1) {
        const next = selectTop3(ALL, { region, tag, page });
        for (const r of next.items) {
          assert.ok(!prev.has(r.id), `${region}/${tag}/page${page}: ${r.id} 겹침`);
        }
        prev = new Set(next.items.map((r) => r.id));
      }
    }
  }
});

test('실제 데이터: 모든 시·도 × 빠른 필터 조합에서도 직전 페이지와 0겹침', () => {
  const combos = [
    { crossVerifiedOnly: true },
    { hasHours: true },
    { cuisineGroup: '한식' },
    { cuisineGroup: '일식' },
    { cuisineGroup: '면·국밥' },
    { crossVerifiedOnly: true, hasHours: true },
  ];
  for (const { region } of listRegions(ALL)) {
    for (const f of combos) {
      const probe = selectTop3(ALL, { region, ...f, page: 0 });
      if (probe.total < 6) continue;
      let prev = new Set(probe.items.map((r) => r.id));
      for (let page = 1; page < Math.min(probe.maxPage, 6); page += 1) {
        const next = selectTop3(ALL, { region, ...f, page });
        for (const r of next.items) assert.ok(!prev.has(r.id), `${region}/${JSON.stringify(f)}/${page}: 겹침`);
        prev = new Set(next.items.map((r) => r.id));
      }
    }
  }
});

test('페이지는 maxPage를 지나면 처음으로 돌아온다', () => {
  const p0 = selectTop3(ALL, { region: '서울', page: 0 });
  const wrap = selectTop3(ALL, { region: '서울', page: p0.maxPage });
  assert.deepEqual(wrap.items.map((r) => r.id), p0.items.map((r) => r.id));
  assert.equal(wrap.page, 0);
  const negative = selectTop3(ALL, { region: '서울', page: -1 });
  assert.equal(negative.page, p0.maxPage - 1);
});

test('교차 검증 결과가 1개뿐이 아닌 실제 데이터에서 서울 1페이지에 엄선 등급 1 식당이 먼저 나온다', () => {
  const first = selectTop3(ALL, { region: '서울', page: 0 });
  for (const r of first.items) {
    assert.equal(qualityTierOf(r), 1, `${r.name}은 tier1이 아니다`);
  }
  const crossCount = ALL.filter((r) => isCrossVerified(r)).length;
  assert.ok(crossCount >= 60, `crossVerified=${crossCount}`);
});

test('조건 완화 제안은 후보가 늘어나는 순서의 대안을 돌려준다', () => {
  const options = relaxationOptions(ALL, { region: '서울', area: '종로구', tag: '데이트' });
  assert.ok(options.length >= 2);
  const dropTag = options.find((o) => o.label.includes('데이트'));
  assert.ok(dropTag);
  assert.equal(dropTag.filters.tag, null);
  assert.equal(dropTag.filters.area, '종로구');
  assert.ok(dropTag.count > 0);
  const dropArea = options.find((o) => o.label.includes('종로구'));
  assert.ok(dropArea);
  assert.equal(dropArea.filters.area, null);

  const withQuick = relaxationOptions(ALL, { region: '서울', cuisineGroup: '양식', crossVerifiedOnly: true });
  assert.ok(withQuick.some((o) => o.label.includes('양식') && o.filters.cuisineGroup === null));
  assert.ok(withQuick.some((o) => o.label.includes('교차검증') && o.filters.crossVerifiedOnly === false));
});

test('지역·세부지역·음식 종류 목록은 후보 수 순으로 돌려준다', () => {
  const regions = listRegions(ALL);
  assert.equal(regions[0].region, '서울');
  assert.ok(regions.some((r) => r.region === '부산'));
  const seoulAreas = listAreas(ALL, '서울');
  assert.ok(seoulAreas.length >= 5);
  const seoulWithArea = ALL.filter((r) => r.region === '서울' && r.area).length;
  assert.equal(seoulAreas.reduce((s, a) => s + a.count, 0), seoulWithArea);
  assert.ok(seoulWithArea >= regions[0].count - 20, '세부지역 미확인 식당은 소수');
  assert.ok(seoulAreas.every((a) => a.area && a.area.length > 0), '빈 세부지역 없음');

  const groups = listCuisineGroups(ALL, { region: '서울' });
  assert.ok(groups.length >= 8);
  assert.ok(groups.some((g) => g.group === '한식'));
  const seoulTotal = filterRestaurants(ALL, { region: '서울' }).length;
  assert.equal(groups.reduce((s, g) => s + g.count, 0), seoulTotal);
});

test('저장함: localStorage 파싱·토글·정렬이 안전하게 동작한다', () => {
  assert.deepEqual(parseBookmarks(null), []);
  assert.deepEqual(parseBookmarks('not json'), []);
  assert.deepEqual(parseBookmarks('{"a":1}'), []);
  assert.deepEqual(parseBookmarks('["a","b","a",3,""]'), ['a', 'b']);

  let ids = [];
  ids = toggleBookmarkIds(ids, 'x');
  assert.deepEqual(ids, ['x']);
  ids = toggleBookmarkIds(ids, 'y');
  assert.deepEqual(ids, ['x', 'y']);
  ids = toggleBookmarkIds(ids, 'x');
  assert.deepEqual(ids, ['y']);
  // 불변성
  const before = ['a'];
  toggleBookmarkIds(before, 'b');
  assert.deepEqual(before, ['a']);

  // 최근 저장이 앞으로
  const saved = savedRestaurants(ALL, [ALL[0].id, ALL[1].id]);
  assert.equal(saved[0].id, ALL[1].id);
  assert.equal(saved[1].id, ALL[0].id);
  assert.equal(saved.length, 2);
  // 없는 id 와 폐업 식당은 제외
  const fakeList = [fake('ok-1', {}), fake('closed-1', { status: '폐업' })];
  assert.deepEqual(savedRestaurants(fakeList, ['ok-1', 'closed-1', 'missing']).map((r) => r.id), ['ok-1']);
});
