// 단어 데이터 무결성 검사 / 单词数据完整性检查
// 실행: node tests/smoke.mjs  (Node.js 18 이상)
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, '..', 'js', 'data.js');
const source = fs.readFileSync(dataPath, 'utf8');

const sandbox = {};
vm.createContext(sandbox);
// data.js는 브라우저에서 <script>로 실행되는 파일이라 최상위 const가 전역에 붙지 않습니다.
// 실행 후 명시적으로 전역에 노출해 검사합니다.
vm.runInContext(source + '\n;globalThis.WORDS = WORDS; globalThis.CATEGORIES = CATEGORIES;', sandbox);

const { WORDS, CATEGORIES } = sandbox;

const HANGUL = /[가-힣]/;
const HANZI = /[\u4e00-\u9fff]/;
const PINYIN = /^[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ\s]+$/i;

let checks = 0;
function ok(name, fn) {
  fn();
  checks++;
  console.log(`PASS  ${name}`);
}

ok('카테고리 6개 + 전체 / 6 categories plus all', () => {
  assert.equal(CATEGORIES.length, 7);
  assert.equal(CATEGORIES[0].id, 'all');
  CATEGORIES.forEach((c) => {
    assert.ok(c.ko && c.zh && c.icon, `category ${c.id} is bilingual`);
  });
});

ok('단어 48개 / 48 words', () => assert.equal(WORDS.length, 48));

ok('단어 ID 중복 없음 / unique ids', () => {
  const ids = WORDS.map((w) => w.id);
  assert.equal(new Set(ids).size, ids.length);
});

ok('카테고리별 8개씩 / 8 words per category', () => {
  CATEGORIES.filter((c) => c.id !== 'all').forEach((c) => {
    const list = WORDS.filter((w) => w.cat === c.id);
    assert.equal(list.length, 8, `${c.id} has ${list.length}`);
  });
});

ok('모든 필드 채워짐 / all fields populated', () => {
  WORDS.forEach((w) => {
    ['id', 'cat', 'ko', 'zh', 'px', 'exKo', 'exZh'].forEach((key) => {
      assert.ok(typeof w[key] === 'string' && w[key].trim(), `${w.id}.${key} missing`);
    });
  });
});

ok('한국어 필드에 한글 포함 / Korean fields contain Hangul', () => {
  WORDS.forEach((w) => {
    assert.match(w.ko, HANGUL, `${w.id}.ko`);
    assert.match(w.exKo, HANGUL, `${w.id}.exKo`);
  });
});

ok('중국어 필드에 한자 포함 / Chinese fields contain Hanzi', () => {
  WORDS.forEach((w) => {
    assert.match(w.zh, HANZI, `${w.id}.zh`);
    assert.match(w.exZh, HANZI, `${w.id}.exZh`);
  });
});

ok('병음 형식 / pinyin format', () => {
  WORDS.forEach((w) => assert.match(w.px, PINYIN, `${w.id}.px = ${w.px}`));
});

ok('중국어 표기 중복 없음 / no duplicate Chinese terms', () => {
  const zh = WORDS.map((w) => w.zh);
  assert.equal(new Set(zh).size, zh.length);
});

ok('같은 카테고리 안에서 보기 4개 확보 가능 / 4 options per category', () => {
  CATEGORIES.filter((c) => c.id !== 'all').forEach((c) => {
    assert.ok(WORDS.filter((w) => w.cat === c.id).length >= 4);
  });
});

console.log(`\n${checks}/${checks} checks passed`);
