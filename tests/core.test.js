const test = require('node:test');
const assert = require('node:assert');
const { parse } = require('../src/parse.js');
const { makeZip, crc32 } = require('../src/zip.js');
const { wrap } = require('../src/render.js');
const S = require('../style.config.js');

test('예시 글이 종류별 카드가 된다', () => {
  assert.deepEqual(parse(S.sample, S.closing).map(c => c.kind), ['cover', 'body', 'list', 'quote', 'closing']);
});
test('목록 기호를 떼고 항목을 나눈다', () => {
  const [, c] = parse('표지\n\n순서\n- 하나\n2. 둘');
  assert.equal(c.title, '순서');
  assert.equal(c.body, '하나\n둘');
});
test('빈 글은 카드를 만들지 않는다', () => assert.deepEqual(parse('  \n ', S.closing), []));
test('빈 줄 없는 긴 글도 빠짐없이 나눈다', () => {
  const text = Array.from({ length: 6 }, (_, i) => `${i + 1}번 문장은 1.5배 정도 길게 쓴 예시 문장입니다.`).join(' ');
  const cards = parse(text);
  assert.equal(cards.length, 4);
  assert.equal(cards.map(c => `${c.title} ${c.body}`.trim()).join(' '), text);
});
test('줄바꿈은 단어를 지키고 긴 단어만 자른다', () => {
  assert.deepEqual(wrap(s => s.length, '가나 다라 마바사아자', 5), ['가나 다라', '마바사아자']);
  assert.deepEqual(wrap(s => s.length, '가나다라마바', 4), ['가나다라', '마바']);
});
test('CRC32와 ZIP 구조', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const z = makeZip([{ name: 'a.txt', data: new Uint8Array([1, 2]) }]);
  assert.equal(z.length, 30 + 5 + 2 + 46 + 5 + 22);
});
test('설정의 기본값이 실제로 있다', () => {
  assert.ok(S.palettes[S.defaultPalette] && S.fonts[S.defaultFont]);
});
