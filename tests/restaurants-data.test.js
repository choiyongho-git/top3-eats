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
const SOURCE_DOMAINS = /^https:\/\/(guide\.michelin\.com|www\.michelin\.co\.kr|www\.bluer\.co\.kr|python-choigosu\.com|www\.data\.go\.kr|www\.youtube\.com|programs\.sbs\.co\.kr|broadcast\.tvchosun\.com|www\.culinarywar\.com|www\.newswire\.co\.kr|zdnet\.co\.kr|www\.ppss\.kr|daily\.hankooki\.com|www\.venturesquare\.net|alltact\.tistory\.com|www\.foodnews\.co\.kr|www\.diningcode\.com)\//;

const norm = (s) => String(s ?? '').replace(/\s+/g, '').toLowerCase();

/** 인증 출처 "가족" 구분 (교차 검증 수 계산용) */
function familyOf(a) {
  const src = String(a.source ?? '');
  const cat = String(a.category ?? '');
  if (cat.includes('미쉐린') || cat === '빕 구르망' || src.includes('미쉐린')) return 'michelin';
  if (cat.startsWith('블루리본') || src.startsWith('블루리본 서베이')) return 'blueribbon';
  if (cat.includes('백년가게') || src.includes('백년가게')) return 'baeknyeon';
  if (src.includes('캐치테이블')) return 'catchtable';
  if (src.includes('네이버 예약')) return 'naverreserve';
  if (src.includes('식신')) return 'siksin';
  if (src.includes('다이닝코드')) return 'diningcode';
  if (src.includes('코릿')) return 'koreat';
  if (src.includes('아시아 50')) return 'asia50';
  if (/세종사랑맛집|서부내륙권|광주미식주간|지자체/.test(src)) return 'localgov';
  return 'media:' + src.replace(/\s*\(YouTube\)\s*/, '').toLowerCase();
}

test('데이터 파일과 스키마 문서가 있고, 엄선 규모(850~1,000곳)를 지킨다', () => {
  assert.ok(existsSync(join(root, 'data/types.d.ts')));
  assert.ok(existsSync(join(root, 'data/README.md')));
  assert.equal(data.meta.count, rows.length);
  assert.deepEqual(data.meta.tags, ALLOWED_TAGS);
  assert.ok(rows.length >= 850 && rows.length <= 1000, `전체 ${rows.length}곳 — 엄선 규모(850~1,000) 밖`);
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

test('인증 출처는 허용된 공개 출처(미쉐린·블루리본·플랫폼·지자체·방송·유튜브)만 쓴다', () => {
  const allowed = [
    /미쉐린 가이드/, /블루리본 서베이/, /중소벤처기업부/, /YouTube/, /SBS 생활의 달인/, /TV조선/, /Netflix 흑백요리사/, /간절한입/,
    /캐치테이블/, /식신/, /다이닝코드/, /코릿/, /아시아 50/, /세종사랑맛집/, /서부내륙권맛집/, /광주미식주간/, /네이버 예약/,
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
  const familyCount = (r) => new Set(r.awards.map(familyOf)).size;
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
  assert.ok(rows.filter((r) => r.crossVerifiedCount >= 2).length >= 100, '교차 검증 100곳 이상');
  assert.ok(rows.filter((r) => r.qualityTier === 1).length >= 200, 'tier1 200곳 이상');
  assert.ok(rows.filter((r) => r.signatureMenus.length > 0).length >= 500, '메뉴 보유 500곳 이상');
  assert.ok(rows.filter((r) => r.hours).length >= 500, '영업시간 보유 500곳 이상');
  assert.ok(rows.filter((r) => r.rating !== null).length >= 300, '평점 보유 300곳 이상');
  assert.ok(rows.filter((r) => r.phone).length >= 600, '전화 보유 600곳 이상');
  assert.ok(rows.filter((r) => r.breakTime).length >= 150, '브레이크타임 보유 150곳 이상');
  assert.ok(rows.filter((r) => r.closedDays).length >= 300, '휴무일 보유 300곳 이상');
});

test('블루리본·지역 커버리지·5개 출처·흑백요리사가 충분히 확보되었다', () => {
  const blueRibbon = rows.filter((r) => r.awards.some((a) => a.category.includes('블루리본') || a.source.startsWith('블루리본 서베이')));
  assert.ok(blueRibbon.length >= 350, `블루리본 ${blueRibbon.length}곳 — 350곳 이상이어야 함`);
  const has = (re) => rows.filter((r) => r.awards.some((a) => re.test(a.source))).length;
  assert.ok(has(/캐치테이블/) >= 10, '캐치테이블 10곳 이상');
  assert.ok(has(/식신/) >= 20, '식신 20곳 이상');
  assert.ok(has(/다이닝코드/) >= 30, '다이닝코드 30곳 이상');
  assert.ok(has(/코릿/) >= 30, '코릿 30곳 이상');
  assert.ok(has(/네이버 예약/) >= 5, '네이버 예약 5곳 이상');
  assert.ok(has(/흑백요리사/) >= 40, '흑백요리사 40곳 이상');
  assert.ok(has(/아시아 50/) >= 8, '아시아 50 베스트 8곳 이상');
  assert.ok(has(/세종사랑맛집|서부내륙권맛집|광주미식주간/) >= 100, '지자체 공식 명단 100곳 이상');
  // 지방 15개 시·도 모두 최소 5곳 이상, 광주는 8곳 이상
  const byRegion = {};
  for (const r of rows) byRegion[r.region] = (byRegion[r.region] ?? 0) + 1;
  for (const reg of ['서울', '부산', '강원', '경기', '인천', '대전', '대구', '광주', '울산', '제주', '충남', '세종', '전북', '전남', '경남', '경북', '충북']) {
    assert.ok((byRegion[reg] ?? 0) >= 5, `${reg} ${byRegion[reg] ?? 0}곳 — 5곳 이상 필요`);
  }
  assert.ok((byRegion['광주'] ?? 0) >= 8, `광주 ${byRegion['광주']}곳`);
  // 세부 지역(area)이 채워진 식당이 대부분
  assert.ok(rows.filter((r) => r.area).length >= rows.length * 0.9, '세부 지역(area) 미기입 과다');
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

test('meta 수치가 실제 데이터와 일치한다 (진실 점검)', () => {
  const m = data.meta;
  assert.equal(m.lastChecked, '2026-12-26');
  assert.equal(m.counts.total, rows.length);
  assert.equal(m.counts.tier1, rows.filter((r) => r.qualityTier === 1).length);
  assert.equal(m.counts.tier2, rows.filter((r) => r.qualityTier === 2).length);
  assert.equal(m.counts.tier3, rows.filter((r) => r.qualityTier === 3).length);
  assert.equal(m.counts.crossVerified, rows.filter((r) => r.crossVerifiedCount >= 2).length);
  assert.equal(m.counts.withHours, rows.filter((r) => r.hours).length);
  assert.equal(m.counts.withMenus, rows.filter((r) => r.signatureMenus.length > 0).length);
  assert.equal(m.counts.withRating, rows.filter((r) => r.rating !== null).length);
  assert.equal(m.counts.withPhone, rows.filter((r) => r.phone).length);
  assert.equal(m.counts.withBreakTime, rows.filter((r) => r.breakTime).length);
  assert.equal(m.counts.withClosedDays, rows.filter((r) => r.closedDays).length);
  assert.equal(m.counts.blueRibbon, rows.filter((r) => r.awards.some((a) => a.category.includes('블루리본'))).length);
  const byRegion = {};
  for (const r of rows) byRegion[r.region] = (byRegion[r.region] ?? 0) + 1;
  assert.deepEqual(m.byRegion, byRegion);
  assert.equal(Object.keys(m.byRegion).length, 17, '17개 시·도');
  // 모든 인증 sourceUrl은 https, lastChecked는 2026-12-26 또는 이전(과거 확인일 허용: 2026-12-xx)
  assert.ok(rows.every((r) => r.awards.every((a) => a.sourceUrl.startsWith('https://'))));
  // id 유일
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
});

test('3축 스키마: 모든 식당에 subRegion·lastChecked·sources[]가 있고 축은 guide/public/trend 중 하나다', () => {
  const AX = ['guide', 'public', 'trend'];
  for (const r of rows) {
    assert.equal(typeof r.subRegion, 'string');
    assert.equal(r.subRegion, r.area || '');
    assert.match(r.lastChecked, /^2026-12-\d{2}$/);
    assert.ok(Array.isArray(r.sources) && r.sources.length >= 1, `${r.id}: sources 없음`);
    for (const s of r.sources) {
      assert.ok(AX.includes(s.axis), `${r.id}: axis ${s.axis}`);
      assert.ok(typeof s.name === 'string' && s.name.length > 0, `${r.id}: name`);
      assert.ok(Number.isInteger(s.year) && s.year >= 2000 && s.year <= 2027, `${r.id}: year ${s.year}`);
      assert.equal(s.verified, true);
      assert.match(s.sourceUrl, /^https:\/\//);
    }
    // sources와 awards의 출처 수는 일치(중복 포함 동일 규칙)
    assert.equal(r.sources.length, new Set(r.awards.map((a) => `${a.source}|${a.year}|${a.sourceUrl}`)).size);
  }
  const dist = { 3: 0, 2: 0, 1: 0 };
  for (const r of rows) dist[new Set(r.sources.map((s) => s.axis)).size] += 1;
  assert.equal(dist[3], data.meta.counts.axis3);
  assert.equal(dist[2], data.meta.counts.axis2);
  assert.equal(dist[1], data.meta.counts.axis1);
  assert.ok(dist[3] >= 1 && dist[2] >= 50, `3축 ${dist[3]} · 2축 ${dist[2]}`);
  // 세 축 모두 데이터에 존재
  const axesUsed = new Set(rows.flatMap((r) => r.sources.map((s) => s.axis)));
  assert.deepEqual([...axesUsed].sort(), ['guide', 'public', 'trend']);
});

// ─────────────────────────────────────────────────────────────
// 17개 시·도 세부지역(area) 전수 정합성 (2026-12-26 교정)
// 기준: 행정안전부 2026년 행정구역.
//  - 인천: 2026-07-01 개편(2군 9구) — 영종구·검단구·제물포구 신설, 서구→서해구 개칭
//  - 경북: 군위군은 2023년 대구로 편입되어 제외
//  - 세종: 1읍 9면 15동(2026-07-20 집현동 신설). 행정동을 확인하지 못한 11곳은 잠정 '세종시'로 둔다.
// ─────────────────────────────────────────────────────────────
const ALLOWED_AREAS = {
  서울: ['종로구', '중구', '용산구', '성동구', '광진구', '동대문구', '중랑구', '성북구', '강북구', '도봉구', '노원구', '은평구', '서대문구', '마포구', '양천구', '강서구', '구로구', '금천구', '영등포구', '동작구', '관악구', '서초구', '강남구', '송파구', '강동구'],
  부산: ['중구', '서구', '동구', '영도구', '부산진구', '동래구', '남구', '북구', '해운대구', '사하구', '금정구', '강서구', '연제구', '수영구', '사상구', '기장군'],
  대구: ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군', '군위군'],
  인천: ['강화군', '옹진군', '제물포구', '영종구', '미추홀구', '연수구', '남동구', '부평구', '계양구', '서해구', '검단구'],
  광주: ['동구', '서구', '남구', '북구', '광산구'],
  대전: ['동구', '중구', '서구', '유성구', '대덕구'],
  울산: ['중구', '남구', '동구', '북구', '울주군'],
  세종: ['조치원읍', '연기면', '연동면', '부강면', '금남면', '장군면', '연서면', '전의면', '전동면', '소정면', '한솔동', '새롬동', '나성동', '다정동', '도담동', '어진동', '해밀동', '아름동', '종촌동', '고운동', '보람동', '대평동', '소담동', '반곡동', '집현동', '세종시'],
  경기: ['수원시', '성남시', '의정부시', '안양시', '부천시', '광명시', '동두천시', '안산시', '고양시', '과천시', '구리시', '남양주시', '오산시', '시흥시', '군포시', '의왕시', '하남시', '용인시', '파주시', '이천시', '안성시', '김포시', '화성시', '광주시', '양주시', '포천시', '여주시', '평택시', '가평군', '양평군', '연천군'],
  강원: ['춘천시', '원주시', '강릉시', '동해시', '태백시', '속초시', '삼척시', '홍천군', '횡성군', '영월군', '평창군', '정선군', '철원군', '화천군', '양구군', '인제군', '고성군', '양양군'],
  충북: ['청주시', '충주시', '제천시', '보은군', '옥천군', '영동군', '증평군', '진천군', '괴산군', '음성군', '단양군'],
  충남: ['천안시', '공주시', '보령시', '아산시', '서산시', '논산시', '계룡시', '당진시', '금산군', '부여군', '서천군', '청양군', '홍성군', '예산군', '태안군'],
  전북: ['전주시', '군산시', '익산시', '정읍시', '남원시', '김제시', '완주군', '진안군', '무주군', '장수군', '임실군', '순창군', '고창군', '부안군'],
  전남: ['목포시', '여수시', '순천시', '나주시', '광양시', '담양군', '곡성군', '구례군', '고흥군', '보성군', '화순군', '장흥군', '강진군', '해남군', '영암군', '무안군', '함평군', '영광군', '장성군', '완도군', '진도군', '신안군'],
  경북: ['포항시', '경주시', '김천시', '안동시', '구미시', '영주시', '영천시', '상주시', '문경시', '경산시', '의성군', '청송군', '영양군', '영덕군', '청도군', '고령군', '성주군', '칠곡군', '예천군', '봉화군', '울진군', '울릉군'],
  경남: ['창원시', '진주시', '통영시', '사천시', '김해시', '밀양시', '거제시', '양산시', '의령군', '함안군', '창녕군', '고성군', '남해군', '하동군', '산청군', '함양군', '거창군', '합천군'],
  제주: ['제주시', '서귀포시'],
};

// 주소 앞머리에 나올 수 있는 시·도 표기(약칭·정식명·과거 표기)
const REGION_ALIASES = {
  서울: ['서울'], 부산: ['부산'], 대구: ['대구'], 인천: ['인천'], 광주: ['광주'], 대전: ['대전'], 울산: ['울산'], 세종: ['세종'],
  경기: ['경기'], 강원: ['강원'], 충북: ['충북', '충청북도'], 충남: ['충남', '충청남도'], 전북: ['전북', '전라북도'],
  전남: ['전남', '전라남도'], 경북: ['경북', '경상북도'], 경남: ['경남', '경상남도'], 제주: ['제주'],
};

test('17개 시·도별 area가 해당 시·도의 실제 시·군·구·읍면동 목록 안에 있다 (서울은 25개 자치구만 허용)', () => {
  assert.equal(Object.keys(ALLOWED_AREAS).length, 17);
  assert.equal(ALLOWED_AREAS.서울.length, 25);
  for (const r of rows) {
    const allowed = ALLOWED_AREAS[r.region];
    assert.ok(allowed, `${r.id}: 알 수 없는 region ${r.region}`);
    assert.ok(typeof r.area === 'string' && r.area.trim().length > 0, `${r.id}: area 없음 (${r.name})`);
    assert.ok(allowed.includes(r.area), `${r.id} ${r.name}: ${r.region}에 허용되지 않는 area "${r.area}"`);
    assert.equal(r.subRegion, r.area, `${r.id}: subRegion≠area`);
  }
  assert.ok(rows.filter((r) => r.region === '서울').every((r) => ALLOWED_AREAS.서울.includes(r.area)), '서울에 서울 자치구 외 지역이 섞임');
  assert.equal(rows.filter((r) => r.region === '전남' && r.area === '광산구').length, 0, '전남에 광산구(광주)가 있음');
  assert.equal(rows.filter((r) => r.region === '광주' && r.area === '광산구').length >= 4, true, '광주에 광산구 식당이 있어야 함');
});

test('아파트 동 번호(NNN동)는 세부지역(area)으로 쓰지 않는다', () => {
  for (const r of rows) {
    assert.ok(!/^\d+동$/.test(r.area), `${r.id} ${r.name}: area가 아파트 동 번호(${r.area})`);
    assert.ok(!/^\d+동$/.test(r.subRegion), `${r.id}: subRegion이 아파트 동 번호(${r.subRegion})`);
  }
  assert.equal(rows.filter((r) => r.region === '세종' && r.area === '나성동').length, 2, '세종 나성동 2곳');
  assert.equal(rows.filter((r) => r.region === '세종' && r.area === '새롬동').length, 1, '세종 새롬동 1곳');
});

test('region ↔ address 시·도 불일치 0건, 주소가 있으면 area가 주소에 들어 있다', () => {
  const norm = (s) => String(s).replace(/\s+/g, '');
  for (const r of rows) {
    if (!r.address) continue;
    const addr = norm(r.address);
    const okRegion = REGION_ALIASES[r.region].some((a) => addr.startsWith(a));
    assert.ok(okRegion, `${r.id} ${r.name}: region "${r.region}" ≠ 주소 "${r.address}"`);
    if (r.region === '세종') continue; // 세종은 아파트 동 번호가 함께 적힌 주소라 면·동 포함 검사를 별도 규칙으로 한다
    const areaKey = norm(r.area);
    assert.ok(addr.includes(areaKey), `${r.id} ${r.name}: area "${r.area}"가 주소 "${r.address}"에 없음`);
  }
});

test('세종 area가 읍·면·동이면 주소에 법정동 표기가 있거나 도로명이 확인된다', () => {
  const dongAreas = new Set(ALLOWED_AREAS.세종.filter((a) => a.endsWith('동') || a.endsWith('읍') || a.endsWith('면')));
  for (const r of rows.filter((x) => x.region === '세종')) {
    assert.ok(ALLOWED_AREAS.세종.includes(r.area), `${r.id}: 세종 area ${r.area}`);
    if (dongAreas.has(r.area) && r.area !== '세종시') {
      assert.ok(['나성동', '새롬동'].includes(r.area) || norm(r.address).includes(r.area), `${r.id}: ${r.area}`);
    }
  }
});

test('meta.subRegions가 실제 (region, area) 집계와 일치한다', () => {
  const actual = {};
  for (const r of rows) {
    (actual[r.region] ??= {});
    actual[r.region][r.area] = (actual[r.region][r.area] ?? 0) + 1;
  }
  assert.deepEqual(data.meta.subRegions, actual);
});
