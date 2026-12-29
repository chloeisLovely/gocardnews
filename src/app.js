(function () {
  const $ = id => document.getElementById(id);
  const S = window.STYLE, KEY = 'hanjang-cards-v1';
  const KIND = { cover: '표지', body: '본문', list: '목록', quote: '인용', closing: '마무리' };
  const images = new Map(); // dataURL → 불러온 이미지
  let history = [], lastEdit = '', drawId = 0;

  const fresh = () => ({
    cards: parseCards(S.sample, S.closing), at: 0, source: S.sample, addClosing: true,
    palette: S.defaultPalette, font: S.defaultFont, ratio: S.defaultRatio, handle: S.handle
  });
  let state = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.cards && saved.cards.length) state = { ...state, ...saved };
  } catch (e) { /* 저장된 내용이 없거나 읽을 수 없으면 예시로 시작 */ }
  if (!S.palettes[state.palette]) state.palette = S.defaultPalette;
  if (!S.fonts[state.font]) state.font = S.defaultFont;
  if (!RATIOS[state.ratio]) state.ratio = S.defaultRatio;
  state.at = Math.min(state.at, state.cards.length - 1);

  const card = () => state.cards[state.at];
  const say = text => { $('notice').textContent = text; };

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; }
  }

  // tag가 같은 연속 입력은 되돌리기 한 번으로 묶습니다.
  function change(fn, tag = '') {
    if (!tag || tag !== lastEdit) {
      history.push(JSON.stringify(state));
      if (history.length > 40) history.shift();
    }
    lastEdit = tag;
    fn();
    say(save() ? '' : '브라우저 저장 공간이 가득 찼어요. 새로고침하기 전에 이미지를 저장하세요.');
    if (!tag) fillForm();
    draw();
  }

  function loadImage(src) {
    if (!src) return null;
    if (!images.has(src)) images.set(src, new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i); i.onerror = no; i.src = src;
    }));
    return images.get(src);
  }

  // 한글 글꼴은 글자별로 나뉘어 있어, 실제로 쓰는 글자를 먼저 불러와야 합니다.
  function loadFonts() {
    const f = S.fonts[state.font];
    const text = state.handle + state.cards.map(c => c.title + c.body).join('');
    return Promise.all([
      document.fonts.load(`${f.titleWeight} 40px "${f.title}"`, text),
      ...[400, 500].map(w => document.fonts.load(`${w} 40px "${f.body}"`, text))
    ]).catch(() => {});
  }

  async function paint(canvas, i) {
    const c = state.cards[i];
    const image = await Promise.resolve(loadImage(c.photo)).catch(() => null);
    return renderCard(canvas, c, {
      index: i, total: state.cards.length, palette: S.palettes[state.palette],
      font: S.fonts[state.font], ratio: state.ratio, handle: state.handle, image
    });
  }

  async function draw() {
    const id = ++drawId;
    const p = S.palettes[state.palette], css = document.documentElement.style;
    css.setProperty('--bg', p.bg); css.setProperty('--ink', p.ink); css.setProperty('--stage', p.stage);
    document.querySelectorAll('fieldset button').forEach(b =>
      b.setAttribute('aria-pressed', state[b.dataset.key] === b.dataset.value));
    const last = state.cards.length - 1;
    $('undo').disabled = !history.length;
    $('prev').disabled = $('left').disabled = state.at === 0;
    $('next').disabled = $('right').disabled = state.at === last;
    $('remove').disabled = last === 0;
    $('photo-off').disabled = !card().photo;
    $('card-heading').textContent = `${state.at + 1}번째 카드 고치기`;
    $('body-label').textContent = card().kind === 'list' ? '내용 (한 줄에 하나씩)' : '내용';
    $('preview').setAttribute('aria-label', `${state.at + 1}번째 카드: ${card().title}`);

    await loadFonts();
    if (id !== drawId) return;
    const { over } = await paint($('preview'), state.at);
    if (id !== drawId) return;
    if (over) say('글이 카드보다 길어요. 줄이거나 두 장으로 나눠 주세요.');

    const strip = $('strip');
    while (strip.children.length > state.cards.length) strip.lastChild.remove();
    while (strip.children.length < state.cards.length) {
      const b = document.createElement('button'), n = strip.children.length;
      b.append(document.createElement('canvas'));
      b.onclick = () => go(n);
      strip.append(b);
    }
    const big = document.createElement('canvas');
    for (let i = 0; i <= last; i++) {
      await paint(big, i);
      if (id !== drawId) return;
      const b = strip.children[i], t = b.firstChild;
      b.setAttribute('aria-label', `${i + 1}번째 카드, ${KIND[state.cards[i].kind]}`);
      b.setAttribute('aria-current', i === state.at);
      t.height = 224; t.width = Math.round(224 * big.width / big.height);
      t.getContext('2d').drawImage(big, 0, 0, t.width, t.height);
    }
  }

  function fillForm() {
    const c = card();
    $('kind').value = c.kind; $('title').value = c.title; $('body').value = c.body;
    $('source').value = state.source; $('add-closing').checked = state.addClosing;
    $('handle').value = state.handle; $('photo').value = '';
  }

  function go(i) {
    if (i < 0 || i >= state.cards.length) return;
    state.at = i; lastEdit = '';
    say(''); save(); fillForm(); draw();
    const b = $('strip').children[i];
    if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function options(id, key, entries, html) {
    for (const [value, o] of entries) {
      const b = document.createElement('button');
      b.dataset.key = key; b.dataset.value = value;
      html(b, o, value);
      b.onclick = () => change(() => { state[key] = value; });
      $(id).append(b);
    }
  }

  const toBlob = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('이미지 생성 실패')), 'image/png'));
  const fileName = i => `card-${String(i + 1).padStart(2, '0')}.png`;
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  async function exporting(fn, done) {
    $('save-one').disabled = $('save-all').disabled = true;
    say('이미지를 만드는 중이에요.');
    try { await loadFonts(); await fn(); say(done); }
    catch (e) { console.error(e); say('저장하지 못했어요. 사진을 빼거나 다시 시도해 주세요.'); }
    $('save-one').disabled = $('save-all').disabled = false;
  }

  $('app-name').textContent = S.appName;
  $('tagline').textContent = S.tagline;
  document.title = `${S.appName} 카드뉴스`;

  options('palettes', 'palette', Object.entries(S.palettes), (b, o) => {
    const d = document.createElement('span'); d.className = 'dots';
    for (const c of [o.bg, o.ink, o.accent]) { const i = document.createElement('i'); i.style.background = c; d.append(i); }
    b.append(d, o.name);
  });
  options('fonts', 'font', Object.entries(S.fonts), (b, o) => {
    b.textContent = o.name; b.style.fontFamily = `"${o.title}", sans-serif`;
  });
  options('ratios', 'ratio', Object.entries(RATIOS), (b, o, v) => {
    const s = document.createElement('small'); s.textContent = v; b.append(o.name, s);
  });

  $('make').onclick = () => {
    const cards = parseCards($('source').value, $('add-closing').checked ? S.closing : null);
    if (!cards.length) return say('카드로 만들 글을 먼저 넣어 주세요.');
    change(() => { state.cards = cards; state.at = 0; });
    say(`카드 ${cards.length}장을 만들었어요. 이전 카드는 되돌리기로 복구할 수 있어요.`);
  };
  $('source').oninput = e => { state.source = e.target.value; save(); };
  $('add-closing').onchange = e => { state.addClosing = e.target.checked; save(); };
  $('card-form').onsubmit = e => e.preventDefault();
  $('kind').onchange = e => change(() => { card().kind = e.target.value; });
  for (const k of ['title', 'body']) $(k).oninput = e => change(() => { card()[k] = e.target.value; }, k + state.at);
  $('handle').oninput = e => change(() => { state.handle = e.target.value; }, 'handle');

  $('photo').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    const target = card(), url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', 0.82);
      change(() => { target.photo = data; });
    } catch (err) { say('이 파일은 사진으로 열 수 없어요. JPG나 PNG를 골라 주세요.'); }
    URL.revokeObjectURL(url);
  };
  $('photo-off').onclick = () => change(() => { delete card().photo; });

  $('undo').onclick = () => {
    state = JSON.parse(history.pop()); lastEdit = '';
    save(); say('되돌렸어요.'); fillForm(); draw();
  };
  $('prev').onclick = () => go(state.at - 1);
  $('next').onclick = () => go(state.at + 1);
  const move = d => change(() => {
    const [c] = state.cards.splice(state.at, 1);
    state.at += d; state.cards.splice(state.at, 0, c);
  });
  $('left').onclick = () => move(-1);
  $('right').onclick = () => move(1);
  $('copy').onclick = () => change(() => { state.cards.splice(state.at + 1, 0, { ...card() }); state.at++; });
  $('remove').onclick = () => change(() => {
    state.cards.splice(state.at, 1); state.at = Math.min(state.at, state.cards.length - 1);
  });
  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowLeft') go(state.at - 1);
    if (e.key === 'ArrowRight') go(state.at + 1);
  });

  $('save-one').onclick = () => exporting(async () => {
    const c = document.createElement('canvas'), i = state.at;
    await paint(c, i);
    download(await toBlob(c), fileName(i));
  }, 'PNG 한 장을 저장했어요.');
  $('save-all').onclick = () => exporting(async () => {
    const c = document.createElement('canvas'), files = [];
    for (let i = 0; i < state.cards.length; i++) {
      await paint(c, i);
      files.push({ name: fileName(i), data: new Uint8Array(await (await toBlob(c)).arrayBuffer()) });
    }
    download(new Blob([makeZip(files)], { type: 'application/zip' }), 'cardnews.zip');
  }, '전체 카드를 ZIP으로 저장했어요.');

  fillForm();
  draw();
})();
