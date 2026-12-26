import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

test('package.json은 ESM 프로젝트로 설정되어 있다', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.type, 'module');
  assert.match(pkg.scripts.test, /node --test tests\/\*\.test\.js/);
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
});

test('기본 문서와 화면 파일이 존재한다', () => {
  for (const f of ['index.html', 'README.md', 'AUDIT_LOG.md', '.gitignore']) {
    assert.ok(existsSync(join(root, f)), `${f} is missing`);
  }
});

test('index.html은 한국어 문서이고 모바일 뷰포트를 선언한다', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="ko">/);
  assert.match(html, /name="viewport"[^>]*width=device-width/);
  assert.match(html, /<title>거르삼 — 광고 없이 거른 맛집 3곳<\/title>/);
  assert.match(html, /광고·체험단 다 거르고/);
});

test('프로덕션 코드에 console.log가 없다', () => {
  assert.doesNotMatch(read('index.html'), /console\.log\(/);
});
