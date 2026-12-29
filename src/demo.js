/* 만드는 장면 7단계. 저절로 흘러가다가, 보는 사람이 만지면 그 순간부터 직접 조작하게 됩니다.
   장면에서 만든 카드는 그대로 편집 화면으로 이어집니다. */
(function (root) {
  const STOP = {};
  const PAINTS = ['berry', 'butter', 'mint', 'lilac', 'cobalt', 'gum', 'lime', 'tomato', 'pine', 'indigo', 'news', 'sunset'];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  // 예시 사진 대신 코드로 그린 저녁 골목 그림
  function drawStreet() {
    const c = make('canvas'), g = c.getContext('2d'); c.width = 900; c.height = 700;
    const sky = g.createLinearGradient(0, 0, 0, 520);
    sky.addColorStop(0, '#3E4C8C'); sky.addColorStop(1, '#FFB07A');
    g.fillStyle = sky; g.fillRect(0, 0, 900, 700);
    g.fillStyle = '#FFE9C2'; g.beginPath(); g.arc(610, 330, 74, 0, 7); g.fill();
    [[0, 300, 170, '#6C5B8E'], [150, 360, 150, '#7F6796'], [640, 290, 260, '#5D4F82']].forEach(([x, y, w, k]) => { g.fillStyle = k; g.fillRect(x, y, w, 400); });
    [[0, 170, 210, '#2D2A55'], [700, 130, 200, '#28254D']].forEach(([x, y, w, k]) => {
      g.fillStyle = k; g.fillRect(x, y, w, 600);
      for (let i = 0; i < 12; i++) if (i % 3 !== 1) { g.fillStyle = i % 2 ? '#FFD27A' : '#4A467E'; g.fillRect(x + 26 + (i % 3) * 58, y + 40 + Math.floor(i / 3) * 90, 36, 50); }
    });
    g.fillStyle = '#4B3F6B'; g.beginPath(); g.moveTo(330, 520); g.lineTo(580, 520); g.lineTo(900, 700); g.lineTo(0, 700); g.fill();
    g.fillStyle = '#FFCF9A'; for (let i = 0; i < 4; i++) g.fillRect(448 - i * 4, 540 + i * 40, 10 + i * 8, 20 + i * 3);
    g.fillStyle = '#1D1B3A'; g.fillRect(268, 250, 10, 330); g.fillRect(268, 250, 70, 8);
    g.fillStyle = '#FFF0B8'; g.beginPath(); g.moveTo(316, 258); g.lineTo(352, 258); g.lineTo(362, 290); g.lineTo(306, 290); g.fill();
    return c;
  }

  root.createDemo = function (node, api) {
    const { STYLE: S } = root;
    const $ = s => node.querySelector(s);
    const stage = $('.scene'), tools = $('.scene-tools'), list = $('.steps');
    let run = 0, paused = false, auto = true, now = 0, clock = 0, frame = 0, spent = 0;
    let s, leaves = [], sheet, photo, folder, wash, places = [];

    /* ---------- 시간 ---------- */
    const waits = new Set();
    function tick(t) {
      const dt = Math.min(60, t - clock); clock = t;
      if (!paused) {
        spent += dt;
        for (const w of [...waits]) if ((w.left -= dt) <= 0 || w.id !== run) { waits.delete(w); w.id === run ? w.ok() : w.no(STOP); }
        const bar = list.children[now] && list.children[now].querySelector('b');
        if (bar) bar.style.transform = `scaleX(${auto ? Math.min(1, spent / SCENES[now].ms) : 1})`;
      }
      frame = requestAnimationFrame(tick);
    }
    const wait = (ms, id) => new Promise((ok, no) => waits.add({ left: calm ? 0 : ms, id, ok, no }));
    // 보는 사람이 만지면 자동 진행을 멈추고 넘겨줍니다.
    function take() { run++; auto = false; label(); $('.hint').textContent = '직접 해 보는 중이에요. 다 되면 다음을 누르세요.'; }

    /* ---------- 카드 놓기 ---------- */
    const BASE = 300, RATIO = 1.25;
    const size = () => ({ W: stage.clientWidth, H: stage.clientHeight, top: 96 });
    function put(i, p, delay = 0) {
      places[i] = p;
      const st = leaves[i].style;
      st.transitionDelay = delay + 'ms';
      st.zIndex = p.z || 1; st.opacity = p.o === undefined ? 1 : p.o;
      st.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r || 0}deg) scale(${p.w / BASE})`;
    }
    function spread(step = 60) {
      const { W, H, top } = size(), n = leaves.length, gap = 18;
      let best = { w: 0 };
      for (let cols = 2; cols <= n; cols++) {
        const rows = Math.ceil(n / cols);
        const w = Math.min((W - 40 - gap * (cols - 1)) / cols, (H - top - 24 - gap * (rows - 1)) / rows / RATIO, 330);
        if (w > best.w) best = { w, cols, rows };
      }
      const { w, cols, rows } = best, h = w * RATIO;
      const x0 = (W - cols * w - (cols - 1) * gap) / 2, y0 = top + (H - top - rows * h - (rows - 1) * gap) / 2;
      leaves.forEach((_, i) => put(i, { x: x0 + (i % cols) * (w + gap), y: y0 + Math.floor(i / cols) * (h + gap), w }, i * step));
    }
    // 첫 장을 크게, 나머지는 바로 뒤에 겹쳐 둡니다.
    function focus() {
      const { W, H, top } = size(), h = Math.min(H - top - 50, (W - 90) * RATIO, 620), w = h / RATIO;
      const x = (W - w) / 2, y = top + (H - top - h) / 2 - 6;
      leaves.forEach((_, i) => put(i, i ? { x: x + i * 9, y: y + i * 9, w, z: 9 - i } : { x, y, w, z: 10 }));
    }

    async function repaint(only) {
      const ids = only === undefined ? leaves.map((_, i) => i) : [only];
      await api.loadFonts(s);
      for (const i of ids) await api.snap(leaves[i].firstChild, 640, i, s);
    }
    // 종이를 뒤집듯 한 장씩 돌리며 새 디자인을 입힙니다.
    async function dress(design) {
      s.design = design;
      await api.loadFonts(s);
      leaves.forEach((leaf, i) => {
        const c = leaf.firstChild, look = { ...s };
        const paintNow = () => { if (s.design === design) api.snap(c, 640, i, look); };
        if (calm) return paintNow();
        c.animate([{ transform: 'perspective(900px) rotateX(0)' }, { transform: 'perspective(900px) rotateX(-90deg)' }],
          { duration: 170, delay: i * 55, easing: 'ease-in', fill: 'forwards' }).onfinish = async () => {
          await paintNow();
          c.animate([{ transform: 'perspective(900px) rotateX(90deg)' }, { transform: 'perspective(900px) rotateX(0)' }],
            { duration: 230, easing: 'ease-out', fill: 'forwards' });
        };
      });
      press('[data-design]', b => b.dataset.design === design);
    }
    // 누른 물감에서 색이 원으로 번집니다.
    async function pour(name, from) {
      s.palette = name;
      press('[data-color]', b => b.dataset.color === name);
      const box = stage.getBoundingClientRect(), b = from.getBoundingClientRect();
      const x = b.left + b.width / 2 - box.left, y = b.top + b.height / 2 - box.top;
      const far = Math.hypot(box.width, box.height), look = { ...s };
      const over = await Promise.all(leaves.map((_, i) => api.snap(make('canvas', 'pour'), 640, i, look)));
      if (s.palette !== name) return;
      const { floor: color, stage: button } = root.chrome(S.palettes[name]);
      const grow = (el, px, py, r) => el.animate(
        [{ clipPath: `circle(0px at ${px}px ${py}px)` }, { clipPath: `circle(${r}px at ${px}px ${py}px)` }],
        { duration: calm ? 1 : 900, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
      wash.style.background = color;
      grow(wash, x, y, far).onfinish = () => { if (s.palette === name) paintUI(color, button); };
      over.forEach((c, i) => {
        const p = places[i], k = p.w / BASE;
        leaves[i].append(c);
        grow(c, (x - p.x) / k, (y - p.y) / k, far / k).onfinish = () => {
          const base = leaves[i].firstChild;
          if (s.palette === name) base.getContext('2d').drawImage(c, 0, 0, base.width, base.height);
          c.remove();
        };
      });
    }
    const paintUI = (floor, button) => { node.style.setProperty('--floor', floor); node.style.setProperty('--tone', button); };
    const press = (sel, on) => tools.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', on(b)));

    /* ---------- 사진 ---------- */
    async function stick() {
      s.cards[0].photo = api.street; s.cards[0].photoPos = 'top';
      photo.hidden = true;
      await repaint(0);
      if (!calm) leaves[0].firstChild.animate([{ transform: 'scale(1.045)' }, { transform: 'scale(.99)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
    }
    function photoHome() {
      const { W, H } = size(), w = Math.min(230, W * 0.36);
      photo.style.width = w + 'px';
      return { x: Math.max(8, W * 0.05), y: H - w * 0.9 - 24 };
    }
    const movePhoto = (x, y, r = -5) => { photo.dataset.x = x; photo.dataset.y = y; photo.style.transform = `translate(${x}px,${y}px) rotate(${r}deg)`; };
    function onPhotoDown(e) {
      take();
      e.preventDefault(); photo.setPointerCapture(e.pointerId); photo.classList.add('held');
      const sx = e.clientX - photo.dataset.x, sy = e.clientY - photo.dataset.y;
      photo.onpointermove = m => movePhoto(m.clientX - sx, m.clientY - sy, 2);
      photo.onpointerup = photo.onpointercancel = m => {
        photo.onpointermove = photo.onpointerup = photo.onpointercancel = null; photo.classList.remove('held');
        const r = leaves[0].getBoundingClientRect();
        if (m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom) stick();
        else { const h = photoHome(); movePhoto(h.x, h.y); }
      };
    }

    /* ---------- 장면 ---------- */
    const SCENES = [
      { name: '붙여 넣기', say: '쓰던 글을 그대로 가져와요', ms: 4300, async play(id) {
        leaves.forEach((l, i) => put(i, { x: size().W / 2, y: size().H, w: 60, o: 0 }));
        sheet.hidden = false; sheet.classList.remove('cut', 'gone');
        const parts = [...sheet.children], all = parts.map(p => p.dataset.text);
        parts.forEach(p => { p.textContent = ''; });
        for (let i = 0; i < parts.length; i++) {
          for (let k = 0; k <= all[i].length; k += 3) { parts[i].textContent = all[i].slice(0, k); await wait(26, id); }
          parts[i].textContent = all[i];
        }
      } },
      { name: '나누기', say: '빈 줄마다 한 장씩 떨어져요', ms: 3600, async play(id) {
        const parts = [...sheet.children];
        parts.forEach(p => { p.textContent = p.dataset.text; });
        sheet.hidden = false; sheet.classList.remove('gone'); sheet.classList.add('cut');
        await wait(900, id);
        const box = stage.getBoundingClientRect();
        leaves.forEach((l, i) => {
          const r = parts[Math.min(i, parts.length - 1)].getBoundingClientRect();
          l.classList.add('still'); put(i, { x: r.left - box.left, y: r.top - box.top, w: Math.min(120, r.width), o: 0 });
        });
        stage.offsetWidth; leaves.forEach(l => l.classList.remove('still'));
        sheet.classList.add('gone'); spread(130);
        await wait(1700, id);
        sheet.hidden = true;
      } },
      { name: '입히기', say: '열두 가지 옷을 갈아입혀 보세요', ms: 5200, async play(id) {
        spread(0);
        const wrap = make('div', 'chips');
        for (const [k, d] of Object.entries(root.DESIGNS)) {
          const b = make('button', '', d.name); b.dataset.design = k;
          b.onclick = () => { take(); dress(k); };
          wrap.append(b);
        }
        tools.replaceChildren(wrap);
        press('[data-design]', b => b.dataset.design === s.design);
        for (const d of ['poster', 'note', 'vertical', 'mosaic']) { await wait(1000, id); await dress(d); }
      } },
      { name: '고치기', say: '제목을 써 보세요. 카드가 바로 따라와요', ms: 4600, async play(id) {
        const box = make('input', 'line'); box.id = 'demo-title'; box.setAttribute('aria-label', '표지 제목'); box.maxLength = 60;
        box.value = s.cards[0].title;
        box.oninput = () => { s.cards[0].title = box.value; repaint(0); };
        box.onfocus = take;
        tools.replaceChildren(box); focus();
        await wait(1100, id);
        const next = '한 정거장 먼저 내리면 *저녁이 길어져요*';
        for (let k = 0; k <= next.length; k++) {
          box.value = next.slice(0, k); s.cards[0].title = box.value;
          if (k % 2 === 0 || k === next.length) await repaint(0);
          await wait(70, id);
        }
      } },
      { name: '사진 놓기', say: '사진을 잡아서 카드 위에 놓아요', ms: 3300, async play(id) {
        focus();
        delete s.cards[0].photo; await repaint(0);
        photo.hidden = false;
        const h = photoHome(); movePhoto(h.x, h.y);
        await wait(1300, id);
        const p = places[0];
        photo.classList.add('fly'); movePhoto(p.x + p.w * 0.2, p.y + p.w * 0.12, 3);
        await wait(800, id);
        photo.classList.remove('fly'); await stick();
      } },
      { name: '물들이기', say: '물감을 누르면 모든 카드에 번져요', ms: 5200, async play(id) {
        spread(40);
        const wrap = make('div', 'paints');
        for (const k of PAINTS) {
          const p = S.palettes[k];
          const b = make('button'); b.dataset.color = k; b.title = p.name; b.setAttribute('aria-label', p.name);
          b.style.background = `linear-gradient(135deg,${p.bg} 40%,${p.accent} 40% 70%,${p.pop} 70%)`;
          b.onclick = () => { take(); pour(k, b); };
          wrap.append(b);
        }
        tools.replaceChildren(wrap);
        press('[data-color]', b => b.dataset.color === s.palette);
        await wait(700, id);
        for (const k of ['mint', 'cobalt', 'sunset']) { await wait(1250, id); await pour(k, wrap.querySelector(`[data-color=${k}]`)); }
        await wait(700, id);
      } },
      { name: '담아 가기', say: '한 묶음으로 저장하거나, 이어서 고쳐요', ms: 2600, async play(id) {
        spread(0); folder.hidden = false; folder.classList.remove('full');
        await wait(500, id);
        const { W, H } = size(), w = Math.min(190, W * 0.4), y = H * 0.5 - w * 0.75;
        leaves.forEach((_, i) => put(i, { x: W / 2 - w / 2 + (i - 2.5) * 5, y: y + i * 5, w, z: 3, r: 0 }, i * 90));
        await wait(1200, id);
        folder.classList.add('full');
        leaves.forEach((_, i) => put(i, { x: W / 2 - w / 2 + (i - 2.5) * 5, y: y + w * 0.62 + i * 3, w, z: 3 }, i * 30));
        await wait(700, id);
        auto = false; label();
      } }
    ];

    /* ---------- 진행 ---------- */
    function label() {
      const end = now === SCENES.length - 1;
      $('.pause').textContent = !auto ? '자동으로 보기' : paused ? '이어서 재생' : '잠깐 멈춤';
      $('.pause').hidden = end;
      $('.go').textContent = end ? '이 카드로 이어서 만들기' : `다음: ${SCENES[now + 1].name}`;
      $('.again').hidden = !end;
    }
    async function scene(i) {
      const id = ++run;
      now = i; spent = 0; paused = false;
      [...list.children].forEach((li, k) => {
        li.className = k < i ? 'done' : k === i ? 'on' : '';
        li.querySelector('button').setAttribute('aria-current', k === i ? 'step' : 'false');
        li.querySelector('b').style.transform = `scaleX(${k < i ? 1 : 0})`;
      });
      $('.now').textContent = SCENES[i].say; $('.hint').textContent = i < 2 ? '' : '직접 눌러 봐도 돼요';
      tools.replaceChildren(); photo.hidden = true; folder.hidden = true;
      if (i > 1) sheet.hidden = true;
      label();
      try {
        // 건너뛰어 와도 앞 장면이 끝난 상태에서 시작합니다.
        if (i < 2 && s.touched) { fresh(); }
        if (i > 2 && s.design === 'fold') { s.design = 'mosaic'; await repaint(); }
        if (i > 4 && !s.cards[0].photo) { s.cards[0].photo = api.street; s.cards[0].photoPos = 'top'; await repaint(0); }
        if (i >= 2) s.touched = true;
        if (id !== run) return;
        await SCENES[i].play(id);
        await wait(900, id);
        if (auto && i < SCENES.length - 1) scene(i + 1);
      } catch (e) { if (e !== STOP) throw e; }
    }
    function fresh() {
      s = { cards: root.parseCards(S.demo, S.closing), palette: 'paper', design: 'fold', font: S.defaultFont, ratio: '4:5', handle: S.handle, touched: false };
      stage.querySelectorAll('.leaf-card').forEach(l => l.remove());
      leaves = s.cards.map(() => { const l = make('div', 'leaf-card'); l.append(make('canvas')); stage.append(l); return l; });
      const c = root.chrome(S.palettes.sky); paintUI(c.floor, c.stage);
      wash.getAnimations().forEach(a => a.cancel()); wash.style.background = 'none';
      return repaint();
    }

    wash = make('div', 'wash'); sheet = make('div', 'sheet'); photo = make('div', 'print'); folder = make('div', 'folder');
    S.demo.split(/\n\n/).forEach(t => { const p = make('p'); p.dataset.text = t; sheet.append(p); });
    const pic = drawStreet(); api.street = pic.toDataURL('image/jpeg', 0.85);
    photo.append(pic); photo.onpointerdown = onPhotoDown;
    folder.append(make('span', '', 'cardnews.zip'));
    [wash, sheet, photo, folder].forEach(n => stage.append(n));
    SCENES.forEach((sc, i) => {
      const li = make('li'), b = make('button', '', sc.name);
      b.onclick = () => { auto = !calm; scene(i); };
      li.append(b, make('b')); list.append(li);
    });
    $('.go').onclick = () => now === SCENES.length - 1 ? api.onFinish({ cards: s.cards, palette: s.palette, design: s.design }) : scene(now + 1);
    $('.pause').onclick = () => {
      if (!auto) { auto = true; return scene(Math.min(now + 1, SCENES.length - 1)); }
      paused = !paused; label();
    };
    $('.again').onclick = () => { auto = !calm; scene(0); };
    let size0 = '';
    new ResizeObserver(() => {
      const z = stage.clientWidth + 'x' + stage.clientHeight;
      if (!s || node.hidden || z === size0) return;
      const first = !size0; size0 = z;
      if (first) return;
      if (now === 3 || now === 4) focus(); else if (now > 1 && now < 6) spread(0);
      if (!photo.hidden) { const h = photoHome(); movePhoto(h.x, h.y); }
    }).observe(stage);

    return {
      async open() { auto = !calm; cancelAnimationFrame(frame); clock = performance.now(); frame = requestAnimationFrame(tick); await fresh(); if (!node.hidden) scene(0); },
      close() { run++; waits.clear(); cancelAnimationFrame(frame); }
    };
  };
})(this);
