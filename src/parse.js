/* 글 → 카드 목록. 빈 줄이 카드의 경계입니다. */
(function (root) {
  const sentences = s => s.split(/(?<=[.!?。])\s+/).map(x => x.trim()).filter(Boolean);

  function block(text) {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.every(l => l.startsWith('>'))) {
      return { kind: 'quote', title: lines.map(l => l.replace(/^>\s*/, '')).join('\n'), body: '' };
    }
    const isItem = l => /^([-*•]|\d+[.)])\s+/.test(l);
    if (lines.some(isItem)) {
      const first = lines.findIndex(isItem);
      return {
        kind: 'list',
        title: lines.slice(0, first).join(' '),
        body: lines.slice(first).map(l => l.replace(/^([-*•]|\d+[.)])\s+/, '')).join('\n')
      };
    }
    if (lines.length === 1 && lines[0].length > 45) {
      const [head, ...rest] = sentences(lines[0]);
      if (rest.length) return { kind: 'body', title: head, body: rest.join(' ') };
      return { kind: 'body', title: '', body: head };
    }
    return { kind: 'body', title: lines[0].replace(/^#+\s*/, ''), body: lines.slice(1).join('\n') };
  }

  // 첫 줄의 [이름표]를 떼어 카드의 작은 이름표로 씁니다.
  function labeled(text) {
    const m = text.trim().match(/^\[([^\]\n]{1,20})\]\s*/);
    const card = block(m && text.trim().length > m[0].length ? text.trim().slice(m[0].length) : text);
    if (m && text.trim().length > m[0].length) card.label = m[1];
    return card;
  }

  function parse(text, closing) {
    const clean = String(text || '').replace(/\r\n?/g, '\n').trim();
    if (!clean) return [];
    let blocks = clean.split(/\n\s*\n/);
    // 빈 줄 없는 긴 글은 첫 문장을 표지로, 나머지는 두 문장씩 나눕니다.
    if (blocks.length === 1 && !clean.includes('\n') && clean.length > 90) {
      const s = sentences(clean);
      blocks = [s[0]];
      for (let i = 1; i < s.length; i += 2) blocks.push(s.slice(i, i + 2).join('\n'));
    }
    const cards = blocks.map(labeled);
    if (cards[0].kind === 'body') {
      cards[0].kind = 'cover';
      if (!cards[0].title) { cards[0].title = cards[0].body; cards[0].body = ''; }
    }
    if (closing) cards.push({ kind: 'closing', title: closing.title, body: closing.body });
    return cards;
  }

  if (typeof module !== 'undefined') module.exports = { parse };
  else root.parseCards = parse;
})(this);
