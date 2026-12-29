(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const S = window.STYLE, KEY = 'hanjang-cards-v1';
  const KIND = { cover: '표지', body: '본문', list: '목록', quote: '인용', closing: '끝' };
  const TEXT = { label: '이름표', title: '제목', body: '내용' };
  const images = new Map(); // dataURL → 불러온 이미지
  let past = [], future = [], lastEdit = '', drawId = 0, editing = null, regions = [], ready = false;

  /* ---------- 상태 ---------- */
  let state = {
    cards: [], at: 0, source: '', addClosing: true, palette: S.defaultPalette, mix: false, custom: '#7A5CFF',
    font: S.defaultFont, ratio: S.defaultRatio, design: S.defaultDesign, handle: S.handle
  };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Array.isArray(saved.cards)) state = { ...state, ...saved };
  } catch (e) { /* 저장된 내용이 없으면 시작 화면부터 */ }
  if (state.palette !== 'custom' && !S.palettes[state.palette]) state.palette = S.defaultPalette;
  if (!S.fonts[state.font]) state.font = S.defaultFont;
  if (!RATIOS[state.ratio]) state.ratio = S.defaultRatio;
  // 예전 버전에서 저장한 디자인 이름을 지금 이름으로 바꿉니다.
  state.design = { index: 'poster', frame: 'invite', binder: 'note', side: 'vertical', blocks: 'mosaic' }[state.design] || state.design;
  if (!DESIGNS[state.design]) state.design = 'fold';
  state.at = Math.max(0, Math.min(state.at, state.cards.length - 1));

  const card = () => state.cards[state.at];
  const colors = (s = state) => s.palette === 'custom' ? customPalette(s.custom) : S.palettes[s.palette];
  const say = text => { $('notice').textContent = text; };
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }

  // tag가 같은 연속 입력은 되돌리기 한 번으로 묶습니다.
  function change(fn, tag = '') {
    if (!tag || tag !== lastEdit) {
      past.push(JSON.stringify(state));
      if (past.length > 40) past.shift();
    }
    future = []; lastEdit = tag;
    fn();
    say(save() ? '' : '브라우저 저장 공간이 가득 찼어요. 창을 닫기 전에 이미지를 저장하세요.');
    fillForm();
    draw();
  }
  function travel(from, to, text) {
    if (!from.length) return;
    to.push(JSON.stringify(state));
    state = JSON.parse(from.pop()); lastEdit = '';
    save(); fillForm(); show(state.cards.length ? 'editor' : 'home'); say(text);
  }

  /* ---------- 그리기 ---------- */
  function loadImage(src) {
    if (!src) return null;
    if (!images.has(src)) images.set(src, new Promise((ok, no) => {
      const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src;
    }));
    return images.get(src);
  }
  // 한글 글꼴은 글자별로 나뉘어 있어, 실제로 쓰는 글자를 먼저 불러와야 합니다.
  function loadFonts(s = state) {
    const picked = S.fonts[s.font], faces = picked.auto ? Object.values(DESIGNS).map(d => d.type) : [picked];
    const text = '0123456789/입장권제목.txt소식나' + s.handle + s.cards.map(c => (c.label || '') + c.title + c.body).join('');
    const names = new Set(['400 40px "Black Han Sans"']);
    for (const f of faces) for (const w of [400, 500, 700]) { names.add(`${w} 40px "${f.title}"`); names.add(`${w} 40px "${f.body}"`); }
    return Promise.all([...names].map(n => document.fonts.load(n, text))).catch(() => {});
  }
  async function paint(canvas, i, s = state, extra = {}) {
    const c = s.cards[i];
    const image = await Promise.resolve(loadImage(c.photo)).catch(() => null);
    return renderCard(canvas, c, {
      index: i, total: s.cards.length, palette: colors(s), mix: s.mix, font: S.fonts[s.font],
      ratio: s.ratio, design: s.design, handle: s.handle, image, ...extra
    });
  }
  // 카드를 그려 원하는 폭으로 줄여 담습니다.
  async function snap(target, width, i, s = state, extra = {}) {
    const full = el('canvas');
    await paint(full, i, s, extra);
    target.width = width; target.height = Math.round(width * full.height / full.width);
    const c = target.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(full, 0, 0, target.width, target.height);
    return target;
  }

  function theme() {
    const p = chrome(colors()), css = document.documentElement.style;
    css.setProperty('--stage', p.stage); css.setProperty('--floor', p.floor);
  }

  async function draw() {
    if ($('editor').hidden || !card()) return;
    const id = ++drawId, last = state.cards.length - 1, c = card();
    theme();
    document.querySelectorAll('[data-key]').forEach(b => b.setAttribute('aria-pressed', state[b.dataset.key] === b.dataset.value));
    document.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', c.kind === b.dataset.kind));
    document.querySelectorAll('[data-pos]').forEach(b => b.setAttribute('aria-pressed', !!c.photo && (c.photoPos || 'full') === b.dataset.pos));
    $('photo-tools').hidden = !c.photo;
    $('undo').disabled = !past.length; $('redo').disabled = !future.length;
    $('prev').disabled = $('left').disabled = state.at === 0;
    $('next').disabled = $('right').disabled = state.at === last;
    $('remove').disabled = last === 0;
    $('body-label').textContent = c.kind === 'list' ? '내용 (한 줄에 하나씩)' : '내용';
    $('preview').setAttribute('aria-label', `${state.at + 1}번째 카드: ${c.title}`);

    await loadFonts();
    if (id !== drawId) return;
    const buffer = el('canvas');
    const result = await paint(buffer, state.at, state, { hide: editing && editing.key });
    if (id !== drawId) return;
    const view = $('preview');
    view.width = buffer.width; view.height = buffer.height;
    view.getContext('2d').drawImage(buffer, 0, 0);
    regions = result.regions;
    if (result.over) say('글이 카드보다 길어요. 줄이거나 두 장으로 나눠 주세요.');
    place();

    const strip = $('strip');
    while (strip.children.length > state.cards.length) strip.lastChild.remove();
    while (strip.children.length < state.cards.length) strip.append(thumb(strip.children.length));
    for (let i = 0; i <= last; i++) {
      if (id !== drawId) return;
      const b = strip.children[i];
      b.setAttribute('aria-label', `${i + 1}번째 카드, ${KIND[state.cards[i].kind]}`);
      b.setAttribute('aria-current', i === state.at);
      await snap(b.firstChild, 220, i);
    }
    if ($('pane-look').hidden) return; // 디자인 미리보기는 보일 때만 그립니다.
    for (const b of $('designs').children) {
      if (id !== drawId) return;
      await snap(b.firstChild, 200, state.at, state, { design: b.dataset.value });
    }
  }

  function thumb(i) {
    const b = el('button', { draggable: true, onclick: () => go(i) });
    b.append(el('canvas'));
    b.ondragstart = e => e.dataTransfer.setData('text/card', i);
    b.ondragover = e => { if (e.dataTransfer.types.includes('text/card')) { e.preventDefault(); b.classList.add('over'); } };
    b.ondragleave = () => b.classList.remove('over');
    b.ondrop = e => {
      b.classList.remove('over');
      if (!e.dataTransfer.types.includes('text/card')) return;
      e.preventDefault();
      const from = +e.dataTransfer.getData('text/card');
      if (from !== i) move(from, i);
    };
    return b;
  }

  /* ---------- 카드 위에서 바로 고치기 ---------- */
  // 카드 크기를 화면에 맞추고, 글 자리마다 누를 수 있는 영역을 얹습니다.
  function place() {
    const { w: W, h: H } = RATIOS[state.ratio], view = document.querySelector('.view');
    const side = matchMedia('(max-width:1000px)').matches ? 0 : 128;
    const k = Math.max(0.1, Math.min((view.clientWidth - side) / W, view.clientHeight / H));
    $('card').style.width = W * k + 'px'; $('card').style.height = H * k + 'px';
    const box = (node, r) => Object.assign(node.style, { left: r.x * k + 'px', top: r.y * k + 'px', width: r.w * k + 'px', height: r.h * k + 'px' });
    if (editing) {
      const r = regions.find(v => v.key === editing.key) || editing.region;
      editing.region = r;
      box(editing.node, r);
      Object.assign(editing.node.style, {
        font: `${r.weight} ${r.size * k}px/${r.lh} "${r.family}", sans-serif`, color: r.ink, background: r.back, textAlign: r.center ? 'center' : 'left'
      });
      editing.node.style.setProperty('--hot', r.ink);
      editing.node.style.height = 'auto';
      editing.node.style.height = editing.node.scrollHeight + 'px';
      return;
    }
    $('hot').replaceChildren(...regions.map(r => {
      const b = el('button', { title: '눌러서 고치기', onclick: () => edit(r) });
      b.setAttribute('aria-label', `${TEXT[r.key]} 고치기`);
      b.style.setProperty('--hot', r.ink);
      box(b, r);
      return b;
    }));
  }
  function edit(region) {
    const { key } = region, at = state.at;
    const node = el('textarea', { value: card()[key] || '', spellcheck: false });
    node.setAttribute('aria-label', TEXT[key]);
    editing = { key, region, node };
    $('hot').replaceChildren(node);
    place();
    node.focus(); node.select();
    node.oninput = () => change(() => { state.cards[at][key] = node.value; }, key + at);
    node.onkeydown = e => { if (e.key === 'Escape') node.blur(); };
    node.onblur = () => { editing = null; draw(); };
    draw();
  }
  const watcher = new ResizeObserver(() => { if (!$('editor').hidden && regions.length) place(); });
  watcher.observe(document.querySelector('.view'));

  /* ---------- 화면 이동 ---------- */
  const HASH = { home: '', demo: '#scene', editor: '#edit' };
  let screen = '';
  function show(name) {
    if (name === 'editor' && !state.cards.length) name = 'home';
    const before = screen; screen = name;
    for (const k of Object.keys(HASH)) $(k).hidden = k !== name;
    if (location.hash !== HASH[name]) history.pushState(null, '', HASH[name] || location.pathname + location.search);
    $('resume').hidden = !state.cards.length;
    ring.run(name === 'home');
    if (before === 'demo' && name !== 'demo') demo.close();
    if (name === 'demo' && before !== 'demo') demo.open();
    if (name === 'home') { count(); drawTopics(); drawRing(); }
    if (name === 'editor') draw();
    if (before && before !== name) scrollTo(0, 0);
  }
  addEventListener('popstate', () => {
    const name = Object.keys(HASH).find(k => HASH[k] === location.hash) || 'home';
    if (name !== screen) show(name);
  });

  /* ---------- 랜딩 ---------- */
  // 고리에서 디자인마다 입힐 색 묶음. 이웃한 카드의 분위기가 겹치지 않게 골랐습니다.
  const SHOW = ['sunset', 'cobalt', 'butter', 'mint', 'news', 'sky', 'lemon', 'gum', 'pine', 'dawn', 'apricot', 'indigo'];
  const looks = Object.keys(DESIGNS).map((design, i) => {
    const t = S.topics[i % S.topics.length];
    return { design, palette: SHOW[i], text: t.text, at: i < S.topics.length ? 0 : 1, topic: t };
  });
  let picked = looks[1];
  const ring = createRing($('ring'), {
    onFront(i) {
      const p = S.palettes[looks[i].palette], css = $('home').style;
      css.setProperty('--air', chrome(p).floor); css.setProperty('--button', chrome(p).stage);
      picked = looks[i];
      $('look-name').textContent = `맨 위에서 고른 '${DESIGNS[picked.design].name}' 모양으로 만들어요. 나중에 바꿀 수 있어요.`;
      $('ring-name').textContent = DESIGNS[looks[i].design].name;
    },
    onPick(i) { if ($('try-title').value.trim()) $('try').requestSubmit(); else build(parseCards(looks[i].text, S.closing), looks[i]); }
  });
  $('ring-prev').onclick = () => ring.turn(1);
  $('ring-next').onclick = () => ring.turn(-1);
  const wear = (k, title) => {
    const cards = parseCards(k.text, S.closing);
    if (title) cards[0] = { kind: 'cover', title, body: '' };
    return { ...state, mix: false, cards, palette: k.palette, design: k.design, font: S.defaultFont, ratio: '4:5' };
  };
  const faces = [];
  let ringReady = false, tries = 0;
  async function drawRing() {
    if (ringReady) return;
    ringReady = true;
    for (const k of looks) {
      const s = wear(k), c = el('canvas');
      await loadFonts(s);
      faces.push(c);
      ring.add(await snap(c, 640, k.at, s), `${DESIGNS[k.design].name} 디자인`, S.palettes[k.palette].accent);
    }
    if ($('try-title').value) dressRing();
  }
  // 쓴 제목을 앞에 있는 카드부터 차례로 입힙니다.
  async function dressRing() {
    const id = ++tries, title = $('try-title').value.trim(), at = looks.indexOf(picked), n = looks.length;
    const order = faces.map((_, i) => i).sort((a, b) => Math.min((a - at + n) % n, (at - a + n) % n) - Math.min((b - at + n) % n, (at - b + n) % n));
    await loadFonts(wear(looks[at], title));
    for (const i of order) {
      if (id !== tries) return;
      await snap(faces[i], 640, title ? 0 : looks[i].at, wear(looks[i], title));
      await new Promise(requestAnimationFrame);
    }
  }
  $('try-title').oninput = dressRing;
  $('try').onsubmit = e => {
    e.preventDefault();
    const title = $('try-title').value.trim();
    if (!title) return $('try-title').focus();
    build([
      { kind: 'cover', title, body: '' },
      { kind: 'body', title: '첫 번째 이야기', body: '여기를 눌러 하고 싶은 말을 적어 보세요.' },
      { kind: 'list', title: '기억할 것', body: '짧게 하나\n짧게 둘\n짧게 셋' },
      { kind: 'closing', ...S.closing }
    ], picked);
  };
  $('ring').addEventListener('pointerdown', () => $('nudge').classList.add('gone'), { once: true });

  /* 색 입혀 보기 */
  const CLOSET = [{ design: 'mosaic', topic: 0, at: 0 }, { design: 'number', topic: 3, at: 1 }, { design: 'talk', topic: 2, at: 1 }];
  let color = 'aurora';
  async function drawCloset(name) {
    color = name;
    const p = S.palettes[name], c = chrome(p);
    $('closet').style.setProperty('--floor', c.floor); $('closet').style.setProperty('--button', c.stage);
    $('closet-go').textContent = `'${p.name}' 색으로 시작하기`;
    $('closet').querySelectorAll('[data-dye]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dye === name));
    for (let i = 0; i < CLOSET.length; i++) {
      const k = CLOSET[i], old = $('closet-cards').children[i], s = wear({ text: S.topics[k.topic].text, palette: name, design: k.design });
      await loadFonts(s);
      const next = await snap(el('canvas'), 640, k.at, s);
      if (color !== name) return;
      old.append(next);
      const grow = next.animate([{ clipPath: 'circle(0% at 0% 100%)' }, { clipPath: 'circle(150% at 0% 100%)' }], { duration: calm() ? 1 : 650, delay: i * 70, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' });
      grow.onfinish = () => { while (old.firstChild !== next) old.firstChild.remove(); };
    }
  }
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  $('closet-cards').append(...CLOSET.map(() => el('div')));
  for (const mood of new Set(Object.values(S.palettes).map(p => p.mood))) {
    const row = el('div');
    for (const [k, p] of Object.entries(S.palettes)) if (p.mood === mood) {
      const b = el('button', { title: p.name, onclick: () => drawCloset(k) });
      b.dataset.dye = k; b.setAttribute('aria-label', `${mood}, ${p.name}`);
      b.style.background = `linear-gradient(135deg,${p.bg} 45%,${p.accent} 45% 72%,${p.pop} 72%)`;
      row.append(b);
    }
    $('closet-moods').append(el('span', { textContent: mood }), row);
  }
  $('closet-go').onclick = () => build(parseCards(S.topics[0].text, S.closing), { design: 'mosaic', palette: color });
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); drawCloset(color); } }, { rootMargin: '300px' }).observe($('closet'));

  const demo = createDemo($('demo'), { snap, loadFonts, onFinish: d => begin(d.cards, { palette: d.palette, design: d.design, font: 'auto', mix: false }) });

  /* ---------- 조립 장면 ---------- */
  // 바탕, 제목, 내용 순서로 카드가 한 장씩 지어집니다. 장수가 많아도 4초 안팎에 끝납니다.
  let making = 0;
  async function build(cards, look = {}) {
    const next = { ...state, palette: look.palette || state.palette, design: look.design || state.design, font: look.design ? 'auto' : state.font, mix: false, cards };
    const finish = () => { $('making').hidden = true; begin(cards, { palette: next.palette, design: next.design, font: next.font, mix: false }); };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return finish();
    const id = ++making, live = () => id === making, p = chrome(colors(next));
    const rest = ms => new Promise(ok => setTimeout(ok, ms));
    $('making').style.background = p.floor; $('making').hidden = false;
    $('making-row').replaceChildren(); $('making-text').textContent = '';
    $('making-skip').onclick = () => { making++; finish(); };
    $('making-skip').focus();
    await loadFonts(next);
    const main = $('making-card'), pace = Math.min(1, 6 / cards.length), steps = Math.max(3, Math.round(9 * pace));
    for (let i = 0; i < cards.length && live(); i++) {
      $('making-text').textContent = `${cards.length}장 중 ${i + 1}장째 만드는 중`;
      await snap(main, 720, i, next, { reveal: {} });
      if (!live()) return;
      main.animate([{ transform: 'translateY(70px) rotate(3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 * pace, easing: 'cubic-bezier(.2,.8,.3,1)' });
      await rest(170 * pace);
      for (let k = 1; k <= steps && live(); k++) {
        const t = k / steps * 1.6;
        await snap(main, 720, i, next, { reveal: { label: 1, title: Math.min(1, t), body: Math.max(0, Math.min(1, t - 0.6)) } });
        await rest(24);
      }
      if (!live()) return;
      const small = el('canvas');
      await snap(small, 200, i, next);
      const from = main.getBoundingClientRect();
      $('making-row').append(small);
      const to = small.getBoundingClientRect();
      small.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width})` }, { transform: 'none' }],
        { duration: 380 * pace, easing: 'cubic-bezier(.5,0,.2,1)' });
      await rest(160 * pace);
    }
    await rest(320);
    if (live()) finish();
  }

  function tab(name) {
    for (const t of ['text', 'look']) {
      $('tab-' + t).setAttribute('aria-selected', t === name);
      $('pane-' + t).hidden = t !== name;
    }
  }
  function fillForm() {
    const c = card();
    if (c) for (const k of Object.keys(TEXT)) if ($(k).value !== (c[k] || '')) $(k).value = c[k] || '';
    if ($('handle').value !== state.handle) $('handle').value = state.handle;
    $('source').value = state.source; $('add-closing').checked = state.addClosing;
    $('mix').checked = state.mix;
    $('custom').value = state.custom.toLowerCase();
  }
  const motion = (frames, duration) => {
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) $('card').animate(frames, { duration, easing: 'cubic-bezier(.2,.8,.3,1)' });
  };
  function go(i) {
    if (i < 0 || i >= state.cards.length) return;
    const way = i > state.at ? 1 : -1;
    state.at = i; lastEdit = '';
    motion([{ transform: `translateX(${way * 60}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], 240);
    say(''); save(); fillForm(); draw();
    const b = $('strip').children[i];
    if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  const move = (from, to) => change(() => {
    const [c] = state.cards.splice(from, 1);
    state.cards.splice(to, 0, c); state.at = to;
  });

  async function drawTopics() {
    if (ready) return;
    ready = true;
    for (const t of S.topics) {
      const s = { ...state, mix: false, cards: parseCards(t.text, S.closing), palette: t.palette, design: t.design, font: S.defaultFont, ratio: '4:5' };
      const b = el('button', { onclick: () => build(s.cards, t) }), c = el('canvas');
      b.append(c, `${t.name}, ${s.cards.length}장`);
      $('topics').append(b);
      await loadFonts(s);
      await snap(c, 440, 0, s);
    }
  }
  function begin(cards, look = {}) {
    change(() => { Object.assign(state, look, { cards: JSON.parse(JSON.stringify(cards)), at: 0 }); });
    tab('text'); show('editor'); scrollTo(0, 0);
    say('카드의 글자를 누르면 바로 고칠 수 있어요.');
  }
  const fromSource = () => parseCards($('source').value, $('add-closing').checked ? S.closing : null);
  // 입력하는 동안 카드가 어떻게 나뉘는지 작은 종이로 보여 줍니다.
  function count() {
    const cards = $('source').value.trim() ? fromSource() : [];
    $('count').textContent = cards.length ? `카드 ${cards.length}장이 만들어져요.` : '';
    const box = $('split');
    while (box.children.length > cards.length) box.lastChild.remove();
    cards.forEach((c, i) => {
      if (!box.children[i]) box.append(el('span'));
      box.children[i].textContent = (c.title || c.body).replace(/\*/g, '');
      box.children[i].className = c.kind;
    });
  }

  /* ---------- 사진 ---------- */
  async function setPhoto(file) {
    const target = state.at, url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = el('canvas');
      c.width = img.width * k; c.height = img.height * k;
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', 0.82);
      change(() => { state.cards[target].photo = data; });
    } catch (e) { say('이 파일은 사진으로 열 수 없어요. JPG나 PNG를 골라 주세요.'); }
    URL.revokeObjectURL(url);
  }
  const hasFile = e => [...e.dataTransfer.types].includes('Files');
  addEventListener('dragover', e => {
    if (!hasFile(e)) return;
    e.preventDefault(); $('card').classList.add('drag');
  });
  addEventListener('dragleave', e => { if (!e.relatedTarget) $('card').classList.remove('drag'); });
  addEventListener('drop', e => {
    if (!hasFile(e)) return;
    e.preventDefault(); $('card').classList.remove('drag');
    if (!$('editor').hidden) setPhoto(e.dataTransfer.files[0]);
  });

  /* ---------- 저장 ---------- */
  const toBlob = (c, type) => new Promise((ok, no) =>
    c.toBlob(b => b ? ok(b) : no(new Error('이미지 생성 실패')), type, 0.93));
  const fileName = (i, ext) => `card-${String(i + 1).padStart(2, '0')}.${ext}`;
  function download(blob, name) {
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  async function exporting(fn, done) {
    const buttons = ['save-all', 'save-png', 'save-jpg'].map($);
    buttons.forEach(b => { b.disabled = true; });
    say('이미지를 만드는 중이에요.');
    try { await loadFonts(); await fn(); say(done); }
    catch (e) { console.error(e); say('저장하지 못했어요. 사진을 빼거나 다시 시도해 주세요.'); }
    buttons.forEach(b => { b.disabled = false; });
  }
  const saveOne = (type, ext) => exporting(async () => {
    const c = el('canvas'), i = state.at;
    await paint(c, i);
    download(await toBlob(c, type), fileName(i, ext));
  }, `${ext.toUpperCase()} 한 장을 저장했어요.`);

  /* ---------- 버튼 만들기 ---------- */
  function options(id, key, entries, fill) {
    for (const [value, o] of entries) {
      const b = el('button', { type: 'button', onclick: () => {
        change(() => { state[key] = value; });
        if (key === 'design') motion([{ transform: 'perspective(1400px) rotateY(-75deg)' }, { transform: 'perspective(1400px) rotateY(0)' }], 420);
      } });
      b.dataset.key = key; b.dataset.value = value;
      fill(b, o, value);
      $(id).append(b);
    }
  }
  document.querySelectorAll('.logo').forEach(n => { n.textContent = S.appName; });
  $('hero-title').textContent = S.hero.title; $('hero-body').textContent = S.hero.body;
  document.title = `${S.appName} 카드뉴스`;
  options('designs', 'design', Object.entries(DESIGNS), (b, o) => b.append(el('canvas'), o.name));
  for (const mood of new Set(Object.values(S.palettes).map(p => p.mood))) {
    const group = el('div', { id: 'mood-' + $('palettes').children.length, className: 'mood' });
    $('palettes').append(el('p', { textContent: mood }), group);
    options(group.id, 'palette', Object.entries(S.palettes).filter(([, p]) => p.mood === mood), (b, o) => {
      const d = el('span', { className: 'dots' });
      for (const c of [o.to ? `linear-gradient(135deg,${o.bg},${o.to})` : o.bg, o.accent, o.pop, o.ink]) { const i = el('i'); i.style.background = c; d.append(i); }
      b.append(d, o.name);
    });
  }
  $('mix').onchange = e => change(() => { state.mix = e.target.checked; });
  options('fonts', 'font', Object.entries(S.fonts), (b, o) => { b.textContent = o.name; if (o.title) b.style.fontFamily = `"${o.title}", sans-serif`; });
  options('ratios', 'ratio', Object.entries(RATIOS), (b, o, v) => b.append(o.name, el('small', { textContent: v })));
  for (const [k, name] of Object.entries(KIND)) {
    const b = el('button', { type: 'button', textContent: name, onclick: () => change(() => { card().kind = k; }) });
    b.dataset.kind = k;
    $('kinds').append(b);
  }

  /* ---------- 연결 ---------- */
  $('start-form').onsubmit = e => {
    e.preventDefault();
    const cards = fromSource();
    if (!cards.length) { $('count').textContent = '카드로 만들 글을 먼저 넣어 주세요.'; return $('source').focus(); }
    build(cards, picked);
  };
  $('source').oninput = e => { state.source = e.target.value; save(); count(); };
  $('add-closing').onchange = e => { state.addClosing = e.target.checked; save(); count(); };
  $('new').onclick = () => show('home');
  $('to-start').onclick = () => { $('start').scrollIntoView({ behavior: 'smooth' }); $('source').focus({ preventScroll: true }); };
  $('to-demo').onclick = $('see-demo').onclick = () => show('demo');
  $('demo-exit').onclick = () => show('home');
  $('resume').onclick = () => show('editor');
  $('tab-text').onclick = () => tab('text');
  $('tab-look').onclick = () => { tab('look'); draw(); };

  let field = $('title');
  $('pane-text').onsubmit = e => e.preventDefault();
  for (const k of Object.keys(TEXT)) $(k).oninput = e => change(() => { card()[k] = e.target.value; }, k + state.at);
  for (const k of ['title', 'body']) $(k).onfocus = e => { field = e.target; };
  $('mark').onclick = () => {
    const { selectionStart: a, selectionEnd: b, value: v } = field;
    const word = v.slice(a, b).trim();
    if (!word || /[*\n]/.test(word)) return say('제목이나 내용에서 강조할 글을 한 줄 안에서 먼저 선택하세요.');
    change(() => { card()[field.id] = v.slice(0, a) + v.slice(a, b).replace(word, () => `*${word}*`) + v.slice(b); });
  };
  $('handle').oninput = e => change(() => { state.handle = e.target.value; }, 'handle');
  $('custom').oninput = e => change(() => { state.custom = e.target.value; state.palette = 'custom'; }, 'custom');
  $('photo').onchange = e => { if (e.target.files[0]) setPhoto(e.target.files[0]); e.target.value = ''; };
  $('photo-off').onclick = () => change(() => { delete card().photo; });
  document.querySelectorAll('[data-pos]').forEach(b => { b.onclick = () => change(() => { card().photoPos = b.dataset.pos; }); });

  $('undo').onclick = () => travel(past, future, '되돌렸어요.');
  $('redo').onclick = () => travel(future, past, '다시 했어요.');
  $('prev').onclick = () => go(state.at - 1);
  $('next').onclick = () => go(state.at + 1);
  $('left').onclick = () => move(state.at, state.at - 1);
  $('right').onclick = () => move(state.at, state.at + 1);
  $('copy').onclick = () => change(() => { state.cards.splice(state.at + 1, 0, { ...card() }); state.at++; });
  $('add').onclick = () => change(() => {
    state.cards.splice(state.at + 1, 0, { kind: 'body', title: '새 카드 제목', body: '여기에 내용을 적으세요.' }); state.at++;
  });
  $('remove').onclick = () => {
    change(() => { state.cards.splice(state.at, 1); state.at = Math.min(state.at, state.cards.length - 1); });
    say('카드를 지웠어요. 되돌리기로 복구할 수 있어요.');
  };
  $('save-png').onclick = () => saveOne('image/png', 'png');
  $('save-jpg').onclick = () => saveOne('image/jpeg', 'jpg');
  $('save-all').onclick = () => exporting(async () => {
    const c = el('canvas'), files = [];
    for (let i = 0; i < state.cards.length; i++) {
      await paint(c, i);
      files.push({ name: fileName(i, 'png'), data: new Uint8Array(await (await toBlob(c, 'image/png')).arrayBuffer()) });
    }
    download(new Blob([makeZip(files)], { type: 'application/zip' }), 'cardnews.zip');
  }, `전체 카드를 ZIP으로 저장했어요.`);

  $('gather').onclick = async () => {
    const grid = $('gather-grid');
    grid.replaceChildren(...state.cards.map((c, i) => {
      const b = el('button', { onclick: () => { $('gather-view').close(); go(i); } });
      b.setAttribute('aria-label', `${i + 1}번째 카드 고치기`);
      b.append(el('canvas'));
      return b;
    }));
    $('gather-view').showModal();
    for (let i = 0; i < grid.children.length; i++) await snap(grid.children[i].firstChild, 640, i);
  };
  $('gather-close').onclick = () => $('gather-view').close();

  const swipe = $('swipe');
  const phoneAt = () => Math.round(swipe.scrollLeft / swipe.clientWidth);
  swipe.onscroll = () => { $('phone-at').textContent = `${phoneAt() + 1} / ${state.cards.length}`; };
  swipe.onkeydown = e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); swipe.scrollTo({ left: (phoneAt() + d) * swipe.clientWidth, behavior: 'smooth' }); }
  };
  $('phone').onclick = async () => {
    $('phone-name').textContent = state.handle;
    const list = state.cards.map(() => el('canvas'));
    for (let i = 0; i < list.length; i++) await paint(list[i], i);
    swipe.replaceChildren(...list);
    $('phone-view').showModal();
    swipe.scrollLeft = state.at * swipe.clientWidth;
    swipe.onscroll(); swipe.focus();
  };
  $('phone-close').onclick = () => $('phone-view').close();
  $('phone-view').onclick = e => { if (e.target === $('phone-view')) $('phone-view').close(); };

  addEventListener('keydown', e => {
    if ($('editor').hidden || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      return e.shiftKey ? $('redo').click() : $('undo').click();
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowLeft') go(state.at - 1);
    if (e.key === 'ArrowRight') go(state.at + 1);
  });

  tab('text');
  fillForm();
  show(Object.keys(HASH).find(k => HASH[k] && HASH[k] === location.hash) || 'home');
})();
