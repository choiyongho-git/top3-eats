import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  SELECTION_SIZE,
  awardCount,
  isCrossVerified,
  compareRank,
  filterRestaurants,
  selectTop3,
  relaxationOptions,
  listRegions,
  listAreas,
} from '../src/select-top3.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data/restaurants.json'), 'utf8'));
const ALL = data.restaurants;

/** 테스트용 최소 식당 객체 */
function fake(id, { region = '서울', area = '종로구', tags = [], awards = 1, status = '영업 중' } = {}) {
  return {
    id,
    name: id,
    region,
    area,
    cuisine: '한식',
    summary: '테스트',
    tags,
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

test('지역 + 상황 태그로 정확히 거른다', () => {
  const list = [
    fake('seoul-date', { region: '서울', area: '강남구', tags: ['데이트'], awards: 2 }),
    fake('seoul-solo', { region: '서울', area: '강남구', tags: ['혼밥'], awards: 2 }),
    fake('busan-date', { region: '부산', area: '중구', tags: ['데이트'], awards: 2 }),
    fake('seoul-gangnam-solo-2', { region: '서울', area: '종로구', tags: ['혼밥'], awards: 1 }),
  ];
  const dateSeoul = filterRestaurants(list, { region: '서울', tag: '데이트' });
  assert.deepEqual(dateSeoul.map((r) => r.id), ['seoul-date']);
  const soloSeoul = filterRestaurants(list, { region: '서울', tag: '혼밥' });
  assert.deepEqual(soloSeoul.map((r) => r.id), ['seoul-solo', 'seoul-gangnam-solo-2']);
  const gangnamOnly = filterRestaurants(list, { region: '서울', area: '강남구' });
  assert.equal(gangnamOnly.length, 2);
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

test('페이지는 maxPage를 지나면 처음으로 돌아온다', () => {
  const p0 = selectTop3(ALL, { region: '서울', page: 0 });
  const wrap = selectTop3(ALL, { region: '서울', page: p0.maxPage });
  assert.deepEqual(wrap.items.map((r) => r.id), p0.items.map((r) => r.id));
  assert.equal(wrap.page, 0);
  const negative = selectTop3(ALL, { region: '서울', page: -1 });
  assert.equal(negative.page, p0.maxPage - 1);
});

test('교차 검증 결과가 1개뿐이 아닌 실제 데이터에서 서울 1페이지에 교차 검증 식당이 먼저 나온다', () => {
  const first = selectTop3(ALL, { region: '서울', page: 0 });
  for (const r of first.items) {
    assert.ok(isCrossVerified(r), `${r.name}은 교차 검증이 아니다`);
  }
  const crossCount = ALL.filter((r) => isCrossVerified(r)).length;
  assert.ok(crossCount >= 20, `crossVerified=${crossCount}`);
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
});

test('지역·세부지역 목록은 후보 수 순으로 돌려준다', () => {
  const regions = listRegions(ALL);
  assert.equal(regions[0].region, '서울');
  assert.ok(regions.some((r) => r.region === '부산'));
  const seoulAreas = listAreas(ALL, '서울');
  assert.ok(seoulAreas.length >= 5);
  assert.equal(seoulAreas.reduce((s, a) => s + a.count, 0), regions[0].count);
});
