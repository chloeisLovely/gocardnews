const test = require('node:test');
const assert = require('node:assert');
const { parse } = require('../src/parse.js');
const { makeZip, crc32 } = require('../src/zip.js');
const { wrap, emphasis, customPalette, turnPalette, chrome, contrast, DESIGNS } = require('../src/render.js');
const S = require('../style.config.js');

test('예시 글이 종류별 카드가 된다', () => {
  assert.deepEqual(parse(S.topics[0].text, S.closing).map(c => c.kind), ['cover', 'body', 'list', 'quote', 'closing']);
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
test('이름표를 떼어 낸다', () => {
  const [c] = parse('[공지] 쉽니다\n내일 만나요');
  assert.deepEqual([c.label, c.title, c.body], ['공지', '쉽니다', '내일 만나요']);
});
test('별표로 감싼 글만 강조한다', () => {
  assert.deepEqual(emphasis('가 *나 다* 라'), { text: '가 나 다 라', marks: [false, true, true, false] });
  assert.equal(emphasis('별 * 하나').text, '별 * 하나');
});
test('어떤 색을 골라도 글자가 읽힌다', () => {
  for (const c of ['#000000', '#ffffff', '#777777', '#ffe600', '#1f5bff', '#e5341f', '#00a05a']) {
    const p = customPalette(c);
    assert.ok(contrast(p.bg, p.ink) >= 4.5, c);
    assert.ok(contrast(chrome(p).stage, '#ffffff') >= 4.5, c);
  }
});
test('예시 주제의 색이 모두 있다', () => {
  for (const t of S.topics) assert.ok(S.palettes[t.palette] && parse(t.text).length >= 3, t.name);
});
test('디자인 12가지가 모두 갖춰져 있다', () => {
  assert.equal(Object.keys(DESIGNS).length, 12);
  for (const t of S.topics) assert.ok(DESIGNS[t.design], t.name);
  for (const d of Object.values(DESIGNS)) assert.ok(d.name && d.type.title && d.type.body && d.draw);
});
test('색 묶음 36가지 모두 글자가 읽힌다', () => {
  assert.equal(Object.keys(S.palettes).length, 36);
  for (const p of Object.values(S.palettes)) {
    assert.ok(contrast(p.bg, p.ink) >= 4.5, p.name);
    if (p.to) assert.ok(contrast(p.to, p.ink) >= 4.5, p.name + ' 끝 색');
    assert.ok(contrast(chrome(p).stage, '#ffffff') >= 4.5, p.name + ' 단추');
    assert.ok(contrast(chrome(p).floor, '#1c1a1b') >= 4.5, p.name + ' 바탕');
    for (let i = 0; i < 3; i++) { const t = turnPalette(p, i); assert.ok(contrast(t.bg, t.ink) >= 4.5, p.name + ' 섞은 색 ' + i); }
  }
});
