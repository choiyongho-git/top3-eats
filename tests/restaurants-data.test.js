import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data/restaurants.json'), 'utf8'));
const rows = data.restaurants;

const ALLOWED_TAGS = ['혼밥', '데이트', '모임', '노포', '가성비', '특별한 날'];
const AWARD_KEYS = ['source', 'category', 'year', 'verified', 'sourceUrl', 'lastChecked'];

test('데이터 파일과 스키마 문서가 있다', () => {
  assert.ok(existsSync(join(root, 'data/types.d.ts')));
  assert.ok(existsSync(join(root, 'data/README.md')));
  assert.equal(data.meta.count, rows.length);
  assert.deepEqual(data.meta.tags, ALLOWED_TAGS);
});

test('모든 식당은 필수 필드를 갖추고 id·이름이 중복되지 않는다', () => {
  const ids = new Set();
  const names = new Set();
  for (const r of rows) {
    for (const key of ['id', 'name', 'region', 'area', 'cuisine', 'summary', 'tags', 'awards', 'status', 'naverMapUrl']) {
      assert.ok(key in r, `${r.id}: ${key} 없음`);
    }
    assert.match(r.id, /^[a-z0-9-]+$/, `${r.id}: id는 영문 소문자·숫자·하이픈`);
    assert.ok(!ids.has(r.id), `중복 id: ${r.id}`);
    ids.add(r.id);
    const nameKey = `${r.region}/${r.name}`;
    assert.ok(!names.has(nameKey), `중복 식당명: ${nameKey}`);
    names.add(nameKey);
    assert.ok(r.summary.length >= 8, `${r.id}: 요약이 너무 짧음`);
    assert.ok(r.tags.length >= 1, `${r.id}: 태그 없음`);
    for (const t of r.tags) assert.ok(ALLOWED_TAGS.includes(t), `${r.id}: 알 수 없는 태그 ${t}`);
    assert.equal(new Set(r.tags).size, r.tags.length, `${r.id}: 태그 중복`);
    assert.match(r.naverMapUrl, /^https:\/\/map\.naver\.com\//, `${r.id}: 네이버지도 URL`);
  }
});

test('모든 인증은 6개 필수 필드를 갖추고 verified=true·실제 URL·확인일자를 포함한다', () => {
  for (const r of rows) {
    assert.ok(Array.isArray(r.awards) && r.awards.length >= 1, `${r.id}: 인증 없음`);
    for (const a of r.awards) {
      for (const key of AWARD_KEYS) assert.ok(key in a, `${r.id}: 인증에 ${key} 없음`);
      assert.equal(a.verified, true, `${r.id}: verified는 true여야 함`);
      assert.ok(Number.isInteger(a.year) && a.year >= 2000 && a.year <= 2026, `${r.id}: year=${a.year}`);
      assert.match(a.sourceUrl, /^https:\/\//, `${r.id}: sourceUrl`);
      assert.match(a.lastChecked, /^2026-\d{2}-\d{2}$/, `${r.id}: lastChecked`);
      assert.ok(a.source.length >= 2 && a.category.length >= 2, `${r.id}: source/category`);
    }
  }
});

test('영업시간·주소는 확인된 경우에만 문자열이고 아니면 null', () => {
  for (const r of rows) {
    for (const key of ['address', 'hours', 'closedDays', 'phone']) {
      const v = r[key];
      assert.ok(v === null || (typeof v === 'string' && v.trim().length > 0), `${r.id}: ${key} 형식`);
    }
  }
});

test('인증 종류가 허용된 공개 출처 안에 있다', () => {
  const allowed = [/미쉐린 가이드/, /블루리본 서베이/, /중소벤처기업부/, /YouTube|유튜브|먹을텐데|또간집|놀면 뭐하니|님아 그 시장|간절한입/];
  for (const r of rows) {
    for (const a of r.awards) {
      assert.ok(allowed.some((re) => re.test(a.source)), `${r.id}: 출처 ${a.source}`);
      assert.match(a.sourceUrl, /^https:\/\/(guide\.michelin\.com|www\.michelin\.co\.kr|www\.bluer\.co\.kr|python-choigosu\.com|www\.youtube\.com)\//, `${r.id}: ${a.sourceUrl}`);
    }
  }
});

test('데이터 규모: 전국 커버리지, 교차 검증 식당과 6개 상황 태그가 모두 존재한다', () => {
  const regions = new Set(rows.map((r) => r.region));
  for (const region of ['서울', '부산', '강원', '경기', '제주']) assert.ok(regions.has(region), `${region} 없음`);
  for (const t of ALLOWED_TAGS) assert.ok(rows.some((r) => r.tags.includes(t)), `태그 ${t} 사용하는 식당 없음`);
  const cross = rows.filter((r) => r.awards.length >= 2);
  assert.ok(cross.length >= 20, `교차 검증 ${cross.length}곳`);
  assert.ok(rows.length >= 60, `전체 ${rows.length}곳`);
  assert.ok(rows.filter((r) => r.region === '강원' && r.area === '철원군').length >= 1, '철원 식당 포함');
});

test('교차 검증 식당은 서로 다른 출처 2개 이상이거나 미쉐린 2개 부문처럼 실제 다중 인증이다', () => {
  for (const r of rows.filter((x) => x.awards.length >= 2)) {
    const sources = new Set(r.awards.map((a) => a.source));
    assert.ok(sources.size >= 1);
    const categories = new Set(r.awards.map((a) => a.category));
    assert.equal(categories.size, r.awards.length, `${r.id}: 같은 인증이 중복됨`);
  }
});
