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
const CUISINE_GROUPS = ['한식', '일식', '중식·아시안', '양식', '면·국밥', '고기·구이', '해산물', '분식', '카페·디저트', '주점', '기타'];
const SOURCE_DOMAINS = /^https:\/\/(guide\.michelin\.com|www\.michelin\.co\.kr|www\.bluer\.co\.kr|python-choigosu\.com|www\.data\.go\.kr|www\.youtube\.com|programs\.sbs\.co\.kr|broadcast\.tvchosun\.com|www\.culinarywar\.com|www\.newswire\.co\.kr)\//;

const norm = (s) => String(s ?? '').replace(/\s+/g, '').toLowerCase();

test('데이터 파일과 스키마 문서가 있고, 엄선 규모(350~500곳)를 지킨다', () => {
  assert.ok(existsSync(join(root, 'data/types.d.ts')));
  assert.ok(existsSync(join(root, 'data/README.md')));
  assert.equal(data.meta.count, rows.length);
  assert.deepEqual(data.meta.tags, ALLOWED_TAGS);
  assert.ok(rows.length >= 350 && rows.length <= 500, `전체 ${rows.length}곳 — 엄선 규모(350~500) 밖`);
  assert.equal(data.meta.counts.total, rows.length);
});

test('모든 식당은 필수 필드를 갖추고 id·이름이 중복되지 않는다 (정규화 이름 중복 0)', () => {
  const ids = new Set();
  const names = new Set();
  const normNames = new Set();
  const REQUIRED = [
    'id', 'name', 'region', 'area', 'cuisine', 'cuisineGroup', 'summary', 'tags', 'address', 'hours',
    'breakTime', 'lastOrder', 'closedDays', 'phone', 'priceRange', 'signatureMenus', 'parking', 'reservation',
    'rating', 'reviewCount', 'ratingSource', 'ratingCheckedAt', 'awards', 'officialUrls',
    'qualityTier', 'crossVerifiedCount', 'status', 'statusCheckedAt', 'naverMapUrl',
  ];
  for (const r of rows) {
    for (const key of REQUIRED) assert.ok(key in r, `${r.id}: ${key} 없음`);
    assert.match(r.id, /^[a-z0-9-]+$/, `${r.id}: id는 영문 소문자·숫자·하이픈`);
    assert.ok(!ids.has(r.id), `중복 id: ${r.id}`);
    ids.add(r.id);
    const nameKey = `${r.region}/${r.name}`;
    assert.ok(!names.has(nameKey), `중복 식당명: ${nameKey}`);
    names.add(nameKey);
    const nk = norm(r.name);
    assert.ok(!normNames.has(nk), `정규화 이름 중복: ${r.name}`);
    normNames.add(nk);
    assert.ok(r.summary.length >= 8, `${r.id}: 요약이 너무 짧음`);
    assert.ok(r.tags.length >= 1, `${r.id}: 태그 없음`);
    for (const t of r.tags) assert.ok(ALLOWED_TAGS.includes(t), `${r.id}: 알 수 없는 태그 ${t}`);
    assert.equal(new Set(r.tags).size, r.tags.length, `${r.id}: 태그 중복`);
    assert.ok(CUISINE_GROUPS.includes(r.cuisineGroup), `${r.id}: cuisineGroup ${r.cuisineGroup}`);
    assert.match(r.naverMapUrl, /^https:\/\/map\.naver\.com\//, `${r.id}: 네이버지도 URL`);
    assert.ok(typeof r.area === 'string', `${r.id}: area는 문자열`);
  }
});

test('모든 인증은 6개 필수 필드를 갖추고 verified=true·실제 URL·확인일자를 포함한다', () => {
  for (const r of rows) {
    assert.ok(Array.isArray(r.awards) && r.awards.length >= 1, `${r.id}: 인증 없음`);
    for (const a of r.awards) {
      for (const key of AWARD_KEYS) assert.ok(key in a, `${r.id}: 인증에 ${key} 없음`);
      assert.equal(a.verified, true, `${r.id}: verified는 true여야 함`);
      assert.ok(Number.isInteger(a.year) && a.year >= 2000 && a.year <= 2027, `${r.id}: year=${a.year}`);
      assert.match(a.sourceUrl, /^https:\/\//, `${r.id}: sourceUrl`);
      assert.match(a.lastChecked, /^2026-\d{2}-\d{2}$/, `${r.id}: lastChecked`);
      assert.ok(a.source.length >= 2 && a.category.length >= 2, `${r.id}: source/category`);
      if (a.years !== undefined) {
        assert.ok(Array.isArray(a.years) && a.years.every((y) => Number.isInteger(y)), `${r.id}: years`);
      }
    }
  }
});

test('인증 출처는 허용된 공개 출처(미쉐린·블루리본·백년가게·방송·유튜브)만 쓴다', () => {
  const allowed = [
    /미쉐린 가이드/, /블루리본 서베이/, /중소벤처기업부/, /YouTube/, /SBS 생활의 달인/, /TV조선/, /Netflix 흑백요리사/, /간절한입/,
  ];
  for (const r of rows) {
    for (const a of r.awards) {
      assert.ok(allowed.some((re) => re.test(a.source)), `${r.id}: 출처 ${a.source}`);
      assert.match(a.sourceUrl, SOURCE_DOMAINS, `${r.id}: ${a.sourceUrl}`);
    }
  }
});

test('확인되지 않은 값은 null 로 두고, 타입이 어긋나지 않는다 (지어낸 값 금지)', () => {
  const nullableStr = ['address', 'hours', 'breakTime', 'lastOrder', 'closedDays', 'phone', 'priceRange', 'parking', 'reservation'];
  for (const r of rows) {
    for (const key of nullableStr) {
      const v = r[key];
      assert.ok(v === null || (typeof v === 'string' && v.trim().length > 0), `${r.id}: ${key} 형식`);
    }
    if (r.phone !== null) assert.match(r.phone, /^[0-9+\-() ]{7,20}$/, `${r.id}: 전화번호 ${r.phone}`);
    assert.ok(r.rating === null || (typeof r.rating === 'number' && r.rating >= 0 && r.rating <= 5), `${r.id}: rating`);
    if (r.rating === null) {
      assert.equal(r.ratingSource, null, `${r.id}: rating null 이면 ratingSource 도 null`);
      assert.equal(r.ratingCheckedAt, null, `${r.id}: rating null 이면 ratingCheckedAt 도 null`);
    } else {
      assert.ok(typeof r.ratingSource === 'string' && r.ratingSource.length >= 2, `${r.id}: ratingSource`);
      assert.match(r.ratingCheckedAt, /^2026-\d{2}-\d{2}$/, `${r.id}: ratingCheckedAt`);
      assert.ok(Number.isInteger(r.reviewCount) && r.reviewCount >= 0, `${r.id}: reviewCount`);
    }
    assert.ok(Array.isArray(r.signatureMenus), `${r.id}: signatureMenus`);
    for (const m of r.signatureMenus) {
      assert.ok(typeof m.name === 'string' && m.name.trim().length > 0, `${r.id}: 메뉴 이름`);
      assert.ok(m.price === null || (typeof m.price === 'string' && m.price.length > 0), `${r.id}: 메뉴 가격 형식`);
      if (m.note !== undefined) assert.ok(typeof m.note === 'string' && m.note.length > 0, `${r.id}: 메뉴 note`);
    }
    assert.ok(Array.isArray(r.officialUrls), `${r.id}: officialUrls`);
    for (const u of r.officialUrls) {
      assert.ok(typeof u.label === 'string' && u.label.length > 0, `${r.id}: officialUrls label`);
      assert.match(u.url, /^https:\/\//, `${r.id}: officialUrls url`);
    }
    assert.ok(['영업 중'].includes(r.status), `${r.id}: status=${r.status}`);
    assert.ok(r.statusCheckedAt === null || /^2026-\d{2}-\d{2}$/.test(r.statusCheckedAt), `${r.id}: statusCheckedAt`);
  }
});

test('교차 검증 수(crossVerifiedCount)와 엄선 등급(qualityTier)이 인증과 일치한다', () => {
  const familyCount = (r) => {
    const keys = new Set();
    for (const a of r.awards) {
      const c = a.category ?? '';
      const s = a.source ?? '';
      if (c.includes('미쉐린') || c === '빕 구르망' || s.includes('미쉐린')) keys.add('michelin');
      else if (c.includes('블루리본') || s.includes('블루리본')) keys.add('blueribbon');
      else if (c.includes('백년가게') || s.includes('백년가게')) keys.add('baeknyeon');
      else keys.add('media:' + s.replace(/\s*\(YouTube\)\s*/, '').toLowerCase());
    }
    return keys.size;
  };
  for (const r of rows) {
    assert.ok(Number.isInteger(r.crossVerifiedCount) && r.crossVerifiedCount >= 1, `${r.id}: crossVerifiedCount`);
    assert.equal(r.crossVerifiedCount, familyCount(r), `${r.id}: crossVerifiedCount 불일치`);
    assert.ok([1, 2, 3].includes(r.qualityTier), `${r.id}: qualityTier=${r.qualityTier}`);
    const topAward = r.awards.some(
      (a) => /미쉐린 [123]스타/.test(a.category) || a.category === '빕 구르망' || a.category === '미쉐린 그린 스타' || a.category === '블루리본 3개',
    );
    assert.equal(r.qualityTier === 1, topAward || r.crossVerifiedCount >= 2, `${r.id}: tier1 조건 불일치`);
    if (r.qualityTier === 3) assert.equal(r.provenance?.origin, 'existing-115', `${r.id}: tier3는 기존 수록 단일 인증만`);
  }
});

test('전국 커버리지: 17개 시·도, 6개 상황 태그, 철원 식당 포함 · 폐업 0곳', () => {
  const regions = new Set(rows.map((r) => r.region));
  for (const region of ['서울', '부산', '강원', '경기', '인천', '대전', '대구', '광주', '울산', '제주', '충남', '세종', '전북', '전남', '경남', '경북', '충북']) {
    assert.ok(regions.has(region), `${region} 없음`);
  }
  for (const t of ALLOWED_TAGS) assert.ok(rows.some((r) => r.tags.includes(t)), `태그 ${t} 사용하는 식당 없음`);
  assert.ok(rows.filter((r) => r.region === '강원' && r.area === '철원군').length >= 1, '철원 식당 포함');
  for (const r of rows) {
    assert.ok(!String(r.status).includes('폐업') && !String(r.status).includes('영업 종료'), `${r.name}: 폐업 상태`);
    assert.ok(r.name !== '다이닝인스페이스', '폐업 확인 식당(다이닝인스페이스)이 남아 있음');
  }
});

test('엄선 데이터가 충분히 채워졌다: 교차 검증·영업시간·메뉴·평점·전화', () => {
  assert.ok(rows.filter((r) => r.crossVerifiedCount >= 2).length >= 60, '교차 검증 60곳 이상');
  assert.ok(rows.filter((r) => r.qualityTier === 1).length >= 150, 'tier1 150곳 이상');
  assert.ok(rows.filter((r) => r.signatureMenus.length > 0).length >= 300, '메뉴 보유 300곳 이상');
  assert.ok(rows.filter((r) => r.hours).length >= 300, '영업시간 보유 300곳 이상');
  assert.ok(rows.filter((r) => r.rating !== null).length >= 200, '평점 보유 200곳 이상');
  assert.ok(rows.filter((r) => r.phone).length >= 300, '전화 보유 300곳 이상');
  assert.ok(rows.filter((r) => r.breakTime).length >= 100, '브레이크타임 보유 100곳 이상');
  assert.ok(rows.filter((r) => r.closedDays).length >= 150, '휴무일 보유 150곳 이상');
});

test('기존 115곳은 그대로 유지되고, 폐업·약한 단발성 언급·백년가게 단독은 새로 늘리지 않았다', () => {
  const existing = rows.filter((r) => r.provenance?.origin === 'existing-115');
  assert.equal(existing.length, 115);
  // 백년가게 단독(다른 인증 없음) 신규 추가 없음
  const baekOnlyNew = rows.filter(
    (r) => r.provenance?.origin !== 'existing-115' && r.awards.length === 1 && r.awards[0].category === '백년가게',
  );
  assert.equal(baekOnlyNew.length, 0, '백년가게 단독 신규 항목이 있음');
  // 방송·유튜브 단독 신규 항목은 모두 평점 4.0 이상 (선정 기준: 원본 평점 4.2 이상, 네이버/카카오 평점 차이 허용)
  const mediaOnlyNew = rows.filter(
    (r) => r.provenance?.origin !== 'existing-115' && r.crossVerifiedCount === 1 && r.awards.every((a) => a.category === '방송·유튜브 출연'),
  );
  assert.ok(mediaOnlyNew.length > 0);
  for (const r of mediaOnlyNew) {
    assert.ok(r.rating !== null && r.rating >= 4.0, `${r.name}: 단독 미디어 신규인데 평점 ${r.rating}`);
  }
});
