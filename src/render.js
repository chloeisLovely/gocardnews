/* 카드 한 장을 캔버스에 그립니다. 미리보기와 저장 이미지가 같은 함수를 씁니다. */
(function (root) {
  const RATIOS = {
    '1:1': { name: '정사각', w: 1080, h: 1080 },
    '4:5': { name: '피드', w: 1080, h: 1350 },
    '9:16': { name: '스토리', w: 1080, h: 1920 }
  };
  const DESIGNS = typeof module !== 'undefined' ? require('./designs.js') : root.DESIGNS;

  /* ---------- 색 ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => '#' + rgb(a).map((v, i) =>
    Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
  const lum = h => rgb(h).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const best = (on, list) => list.reduce((a, b) => contrast(on, b) > contrast(on, a) ? b : a);
  // 바탕색 위에 얹을 글자색. 묶음의 색을 먼저 쓰고, 잘 안 읽히면 검정이나 흰색을 씁니다.
  const readable = (on, p) => {
    const own = best(on, [p.ink, p.bg]);
    return contrast(on, own) >= 4.5 ? own : best(on, ['#000000', '#ffffff']);
  };
  const until = (from, to, target, against, t = 0) => {
    let c = mix(from, to, t);
    while (contrast(c, against) < target && t < 1) c = mix(from, to, t = Math.min(1, t + 0.05));
    return c;
  };
  // 편집 화면 색: floor 밝은 바탕, stage 흰 글자를 얹는 단추
  const vivid = h => Math.max(...rgb(h)) - Math.min(...rgb(h));
  const chrome = p => {
    // 노랑처럼 밝은 색을 어둡게 누르면 탁해지므로, 묶음 안에서 이미 진하고 선명한 색을 먼저 씁니다.
    const strong = [p.accent, p.bg, p.pop, p.ink].filter(c => contrast(c, '#ffffff') >= 4.5 && vivid(c) > 50);
    return { floor: mix(p.pop, '#ffffff', 0.5), stage: strong[0] || until(p.accent, '#000000', 5, '#ffffff') };
  };

  function spin(hex, deg) { // 색상환에서 돌린 색
    const [r, g, b] = rgb(hex).map(v => v / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
    let h = !d ? 210 : hi === r ? ((g - b) / d) * 60 : hi === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
    h = (h + deg + 720) % 360;
    const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (0.66 - 0.29 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  // 색 하나에서 글자, 강조, 곁들임 색을 만듭니다.
  function customPalette(bg) {
    const pole = best(bg, ['#000000', '#ffffff']);
    return { name: '내 색', bg, ink: until(bg, pole, 9, bg, 0.3), accent: until(spin(bg, 180), pole, 3, bg), pop: spin(bg, 70) };
  }
  // '카드마다 다른 색': 같은 묶음 안에서 바탕색을 돌려 씁니다.
  function turnPalette(p, i) {
    const bg = [p.bg, p.pop, p.accent][i % 3];
    if (bg === p.bg) return p;
    const ink = readable(bg, p), rest = [p.accent, p.pop, p.bg].filter(c => c !== bg);
    const [accent, pop] = contrast(rest[0], bg) >= 1.6 ? rest : [rest[1], rest[0]];
    return { ...p, bg, to: undefined, ink, accent, pop };
  }

  /* ---------- 글 ---------- */
  // *강조* 표시를 떼고, 공백을 뺀 글자마다 강조 여부를 기록합니다.
  function emphasis(raw) {
    const marks = [];
    let text = '';
    String(raw).split(/\*([^*\n]*[^*\s][^*\n]*)\*/).forEach((part, i) => {
      text += part;
      for (const ch of part) if (/\S/.test(ch)) marks.push(i % 2 === 1);
    });
    return { text, marks };
  }

  // 띄어쓰기에서 줄을 바꾸고, 한 단어가 너무 길 때만 글자 단위로 자릅니다.
  function wrap(measure, text, maxW) {
    const lines = [];
    for (const para of String(text).split('\n')) {
      let line = '';
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const next = line ? line + ' ' + word : word;
        if (measure(next) <= maxW) { line = next; continue; }
        if (line) lines.push(line);
        line = '';
        for (const ch of word) {
          if (line && measure(line + ch) > maxW) { lines.push(line); line = ''; }
          line += ch;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  function fit(ctx, raw, { family, weight, size, min, maxW, maxH, lh }) {
    const { text, marks } = emphasis(raw || '');
    if (!text.trim()) return { lines: [], marks, size, step: size * lh, height: 0, weight, family };
    for (let s = size; ; s -= 2) {
      ctx.font = `${weight} ${s}px "${family}", sans-serif`;
      // 낱말이 잘리지 않는 크기를 먼저 찾습니다.
      if (s > min && text.split(/\s+/).some(word => ctx.measureText(word).width > maxW)) continue;
      const lines = wrap(t => ctx.measureText(t).width, text, maxW);
      const height = lines.length * s * lh;
      if (height <= maxH || s <= min) {
        return { lines, marks, size: s, step: s * lh, height, font: ctx.font, weight, family, over: height > maxH + 1 };
      }
    }
  }

  function write(ctx, b, x, top, { ink, mark, center, part = 1 }) {
    if (!b.lines.length || part <= 0) return top + b.height;
    let budget = part >= 1 ? Infinity : Math.ceil(b.lines.join('').length * part);
    ctx.font = b.font;
    ctx.textBaseline = 'middle';
    let n = 0;
    b.lines.forEach((full, i) => {
      const line = full.slice(0, budget); budget -= full.length;
      if (!line || budget + full.length <= 0) return;
      const y = top + b.step * (i + 0.5);
      const left = center ? x - ctx.measureText(full).width / 2 : x;
      const chars = [...line];
      let from = -1;
      const close = to => {
        if (from < 0) return;
        const a = ctx.measureText(chars.slice(0, from).join('')).width;
        const w = ctx.measureText(chars.slice(0, to).join('').trimEnd()).width - a;
        ctx.globalAlpha = 0.34; ctx.fillStyle = mark;
        ctx.fillRect(left + a - 4, y + b.size * 0.08, w + 8, b.size * 0.42);
        ctx.globalAlpha = 1; from = -1;
      };
      chars.forEach((ch, k) => {
        if (/\s/.test(ch)) return;
        if (b.marks[n++]) { if (from < 0) from = k; } else close(k);
      });
      close(chars.length);
      ctx.fillStyle = ink;
      ctx.fillText(line, left, y);
    });
    return top + b.height;
  }

  function cover(ctx, img, x, y, w, h) {
    const k = Math.max(w / img.width, h / img.height);
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k);
    ctx.restore();
  }

  /* 디자인이 쓰는 도구 k를 만들고 카드를 그립니다.
       k.text(항목, 자리)     자리에 맞게 크기를 줄여 글을 씀. 반환값 end는 글의 아래 끝
       k.flow(자리, 모양)     이름표, 제목, 내용을 카드 종류에 맞춰 차례로 놓음
       k.list / k.columns / k.vertical   목록, 두 단, 세로쓰기
       k.photo / k.box / k.frame / k.word ...   사진과 도형, 짧은 글
     hide: 카드 위에서 고치는 중이라 그리지 않을 항목
     reveal: 조립 장면에서 항목별로 드러난 정도(0~1)
     반환값 over: 글이 넘치면 true, regions: 글이 놓인 자리 */
  function renderCard(canvas, card, o) {
    const { index, total, ratio, handle, image, hide } = o;
    const palette = o.mix ? turnPalette(o.palette, index) : o.palette;
    const design = DESIGNS[o.design] || DESIGNS.fold;
    const face = !o.font || o.font.auto ? design.type : o.font;
    const { w: W, h: H } = RATIOS[ratio];
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    let { bg, ink, accent } = palette;
    if (card.kind === 'closing') [bg, ink] = [ink, bg];
    const half = !!image && card.photoPos === 'top', full = !!image && !half;
    if (full) { ink = '#FFFFFF'; accent = '#FFFFFF'; }
    if (contrast(accent, full ? '#333333' : bg) < 1.5) accent = ink; // 배경에 묻히는 강조색은 글자색으로
    const shade = 'rgba(10,10,14,.82)', under = full ? 'rgba(10,10,14,.6)' : bg;
    const regions = [];
    let over = false;

    ctx.fillStyle = bg;
    if (palette.to && bg === palette.bg) {
      const g = ctx.createLinearGradient(0, 0, W * 0.5, H);
      g.addColorStop(0, bg); g.addColorStop(1, palette.to); ctx.fillStyle = g;
    }
    ctx.fillRect(0, 0, W, H);
    if (full) { cover(ctx, image, 0, 0, W, H); ctx.fillStyle = 'rgba(10,10,14,.56)'; ctx.fillRect(0, 0, W, H); }

    const shown = key => o.reveal ? o.reveal[key] || 0 : 1;
    const hidden = key => hide === key;
    const family = f => f === 'title' ? face.title : face.body;
    const spec = v => ({
      family: family(v.font), weight: v.weight || (v.font === 'title' ? face.titleWeight : 400),
      size: Math.round(v.size), min: Math.min(v.size, v.min || (v.font === 'title' ? 38 : 24)), maxW: v.w, maxH: v.h === undefined ? 1e9 : v.h, lh: v.lh || 1.5
    });
    const k = {
      ctx, W, H, card, kind: card.kind, index, total, P: palette, bg, ink, accent, half, full, shade, under, handle: handle || '',
      page: `${index + 1}/${total}`, shown, hidden,
      // 스토리 크기는 위아래가 화면 단추에 가려지므로 글을 안쪽에 둡니다.
      y0: ratio === '9:16' ? 170 : 0, y1: ratio === '9:16' ? H - 230 : H,
      onAccent: readable(palette.accent, palette), on: c => readable(c, palette),
      // 장식을 번갈아 칠할 때 쓰는 색
      hue: i => i % 2 ? palette.pop : palette.accent,
      items: String(card.body || '').split('\n').filter(t => t.trim()),
      plain: t => emphasis(t || '').text,
      spill: v => { if (v) over = true; },
      region: (key, r) => regions.push({ key, family: face.body, weight: 400, ink, back: full ? shade : bg, ...r }),

      /* 도형 */
      box(color, x, y, w, h, r = 0, alpha = 1) {
        ctx.globalAlpha = alpha; ctx.fillStyle = color;
        ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.globalAlpha = 1;
      },
      frame(color, x, y, w, h, line) { ctx.strokeStyle = color; ctx.lineWidth = line; ctx.strokeRect(x, y, w, h); },
      poly(color, pts) { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(p => ctx.lineTo(...p)); ctx.fill(); },
      pie(color, x, y, r, a, b) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a * Math.PI, b * Math.PI); ctx.fill(); },
      path(color, line, pts) { ctx.strokeStyle = color; ctx.lineWidth = line; ctx.beginPath(); pts.forEach(p => ctx.lineTo(...p)); ctx.stroke(); },
      scribble(color, x, y, w) {
        ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y);
        for (let i = 1; i <= 26; i++) ctx.lineTo(x + w * i / 26, y + Math.sin(i * 1.3) * 7);
        ctx.stroke(); ctx.lineCap = 'butt';
      },
      photo(x, y, w, h, r = 0) {
        ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
        cover(ctx, image, x, y, w, h); ctx.restore();
      },
      clip(x, y, w, h, fn) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); },
      tilt(deg, x, y, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(deg * Math.PI / 180); ctx.translate(-x, -y); fn(); ctx.restore(); },
      turn(x, y, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); fn(); ctx.restore(); },
      word(text, x, y, size, v = {}) {
        if (text === '' || text === undefined) return;
        ctx.font = `${v.weight || 400} ${size}px "${v.family || (v.title ? face.title : face.body)}", sans-serif`;
        ctx.fillStyle = v.color || ink; ctx.textAlign = v.align || 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y, v.max); ctx.textAlign = 'left';
      },

      /* 글 */
      fit: (raw, v) => fit(ctx, raw, spec(v)),
      write: (b, x, y, v) => write(ctx, b, x, y, { ink, mark: accent, ...v }),
      text(key, v) {
        v = { font: key === 'title' ? 'title' : 'body', ...v };
        const b = fit(ctx, card[key], spec(v));
        if (!b.lines.length) return { end: v.y, height: 0 };
        if (b.over) over = true;
        const slack = Math.max(0, v.h - b.height);
        const y = v.y + (v.v === 'bottom' ? slack : v.v === 'middle' ? slack / 2 : 0);
        k.region(key, { x: v.x, y, w: v.w, h: b.height, size: b.size, lh: b.step / b.size, weight: b.weight, family: b.family, ink: v.ink || ink, back: v.back || (full ? shade : bg), center: v.align === 'center' });
        if (!hidden(key)) write(ctx, b, v.align === 'center' ? v.x + v.w / 2 : v.x, y, { ink: v.ink || ink, mark: v.mark || accent, center: v.align === 'center', part: shown(key) });
        return { end: v.box ? v.y + v.h : y + b.height, height: b.height };
      },
      head(r, m) {
        const y = m.noLabel ? r.y : k.text('label', { x: r.x, y: r.y, w: r.w, h: 60, size: 36, weight: 700, align: m.align, ink: m.ink, back: m.back }).end;
        return k.text('title', { x: r.x, y: y + (y > r.y ? 10 : 0), w: r.w, h: r.h - (y - r.y) - 10, size: m.sub || 88, lh: m.lh || 1.25, align: m.align, ink: m.ink, back: m.back, mark: m.mark }).end;
      },
      flow(r, m) {
        const gap = m.gap || 40, tone = { align: m.align, ink: m.ink, back: m.back, mark: m.mark };
        if (card.kind === 'list') {
          const y = k.head({ ...r, h: r.h * 0.42 }, m) + gap;
          return k.list({ x: r.x, y, w: r.w, h: r.y + r.h - y }, { ...tone, ...m.list });
        }
        const big = card.kind === 'cover' || card.kind === 'closing', quote = card.kind === 'quote';
        const size = big ? m.size : quote ? m.quote || (m.size + (m.sub || m.size)) / 2 * 0.8 : m.sub || m.size;
        const label = m.noLabel ? { height: 0 } : k.fit(card.label, { size: 36, w: r.w, h: 60, weight: 700 });
        const lift = label.height ? label.height + 10 : 0, room = r.h - lift;
        const lh = m.lh || (quote ? 1.4 : 1.22), body = { size: m.body || (big ? 46 : 52), w: r.w, lh: m.bodyLh || 1.6 };
        const share = big || quote ? 0.32 : 0.6;
        const b0 = k.fit(card.body, { ...body, h: room * share });
        const space = b0.height ? gap : 0;
        const t = k.fit(card.title, { font: 'title', size, w: r.w, h: room - b0.height - space, lh });
        const b = k.fit(card.body, { ...body, h: room - t.height - (t.height ? space : 0) });
        const used = lift + t.height + (t.height ? space : 0) + b.height, slack = Math.max(0, r.h - used);
        const v = big || m.all ? m.v : quote ? 'middle' : 'top';
        let y = r.y + (v === 'bottom' ? slack : v === 'middle' ? slack / 2 : 0);
        if (lift) k.text('label', { x: r.x, y, w: r.w, h: label.height, size: 36, weight: 700, ...tone });
        y += lift;
        if (t.height) { k.text('title', { x: r.x, y, w: r.w, h: t.height + 2, size: t.size, min: t.size, lh, ...tone }); y += t.height + space; }
        if (t.over || b.over) over = true;
        if (b.height) k.text('body', { x: r.x, y, w: r.w, h: b.height + 2, size: b.size, min: b.size, lh: body.lh, ...tone });
      },
      list(r, m = {}) {
        const items = k.items, n = items.length;
        if (!n) return;
        const mark = m.mark === undefined ? 'square' : m.mark, tone = m.ink || ink, point = m.mark && m.mark !== 'square' && m.ink ? tone : accent;
        const cols = m.cols || 1, gapX = 56, colW = (r.w - gapX * (cols - 1)) / cols, lines = Math.ceil(n / cols);
        const side = m.inset || 0, center = m.align === 'center';
        const indentOf = s => m.indent || ({ square: s * 1.3, check: s * 1.6, dash: s * 0.8, line: s * 1.5, no: s * 1.6 }[mark] || 0);
        let size = m.size || 50, rows, pad;
        for (;; size -= 2) {
          pad = size * (m.pad || 1.05) * (mark === 'pill' ? 1.15 : 1);
          const head = mark === 'num' ? size * 1.5 : 0;
          rows = items.map(t => fit(ctx, t, spec({ font: m.title ? 'title' : 'body', size, min: size, w: colW - indentOf(size) - side * 2 - (mark === 'pill' ? 90 : 0), lh: m.lh || 1.35, weight: m.title ? 0 : m.weight || (face.body.includes('Plex') ? 500 : 400) })));
          rows.forEach(b => { b.full = b.height + head; });
          let need = 0;
          for (let i = 0; i < lines; i++) need += Math.max(...rows.filter((_, j) => (cols > 1 ? Math.floor(j / cols) : j) === i).map(b => b.full)) + pad;
          if (need <= r.h || size <= 24) { if (need > r.h + 2) over = true; r.need = need; break; }
        }
        const indent = indentOf(size), cell = m.even ? r.h / lines : 0;
        k.region('body', { x: r.x + side + indent, y: r.y, w: r.w - indent - side * 2, h: m.even ? r.h : r.need, size, lh: 1.6, weight: rows[0].weight, family: rows[0].family, ink: tone, back: m.back || (full ? shade : bg), center });
        if (hidden('body')) return;
        let y = r.y;
        const visible = Math.ceil(n * shown('body'));
        for (let i = 0; i < lines; i++) {
          const row = rows.map((b, j) => ({ b, j })).filter(v => (cols > 1 ? Math.floor(v.j / cols) : v.j) === i);
          const h = m.even ? cell : Math.max(...row.map(v => v.b.full)) + pad;
          for (const { b, j } of row) {
            if (j >= visible) continue;
            const x = r.x + side + (j % cols) * (colW + gapX), mid = y + h / 2;
            let ty = m.even ? mid - b.height / 2 : y + pad / 2, tx = x + indent;
            if (mark === 'num') {
              k.word(j + 1, x, y + size * 0.8, size * 1.5, { color: point, title: true, weight: 700 }); ty = y + size * 1.75; tx = x;
              if (j % cols) k.box(tone, x - gapX / 2, y, 3, h - 10, 0, 0.35);
            } else if (mark === 'square') k.box(point, x, ty + b.step / 2 - size * 0.24, size * 0.48, size * 0.48);
            else if (mark === 'check') {
              const c = x - side + (m.indent ? 78 : 26), s = Math.min(64, size * 1.15);
              k.frame(tone, c - s / 2, mid - s / 2, s, s, 6);
              k.path(accent, 12, [[c - s * 0.3, mid - s * 0.02], [c - s * 0.05, mid + s * 0.25], [c + s * 0.6, mid - s * 0.6]]);
            } else if (mark === 'dash') k.box(point, x, ty + b.step / 2 - 3, size * 0.45, 7, 4);
            else if (mark === 'line') { k.word(j + 1, x, ty + b.step / 2, size, { color: tone, weight: 700 }); k.box(tone, x + size * 1.05, y, 3, h, 0, 0.4); }
            else if (mark === 'no') k.word(String(j + 1).padStart(2, '0'), x, ty + b.step / 2, size, { color: point });
            else if (mark === 'big') k.word(j + 1, x, mid, Math.min(cell * 0.86, 230), { color: !full && contrast(k.hue(j), bg) >= 1.6 ? k.hue(j) : accent, family: 'Black Han Sans' });
            else if (mark === 'pill') {
              ctx.font = b.font;
              const w = Math.max(...b.lines.map(l => ctx.measureText(l).width)) + 90, ph = b.height + size * 0.8, fill = k.hue(j);
              k.box(fill, r.x + r.w / 2 - w / 2, mid - ph / 2, w, ph, ph / 2);
              write(ctx, b, r.x + r.w / 2, mid - b.height / 2, { ink: k.on(fill), mark: k.on(fill), center: true });
              continue;
            }
            write(ctx, b, center ? r.x + r.w / 2 : tx, ty, { ink: tone, mark: accent, center });
          }
          y += h;
          if (m.rule !== 0 && i * cols < visible && !(m.full && i === lines - 1)) k.box(tone, r.x, y - (m.rule || 3) / 2, r.w, m.rule || 3, 0, m.full || m.rule > 4 ? 1 : 0.22);
        }
      },
      columns(key, v) {
        const w = (v.w - v.gap) / 2;
        let b;
        for (let s = v.size; ; s -= 2) {
          b = k.fit(card[key], { size: s, min: s, w, lh: v.lh });
          if (Math.ceil(b.lines.length / 2) * b.step <= v.h || s <= 24) break;
        }
        if (!b.lines.length) return;
        const n = Math.ceil(b.lines.length / 2), count = l => l.join('').replace(/\s/g, '').length;
        if (n * b.step > v.h + 2) over = true;
        const first = b.lines.slice(0, n), rest = b.lines.slice(n), part = shown(key) * 2;
        k.region(key, { x: v.x, y: v.y, w: v.w, h: n * b.step, size: b.size, lh: v.lh, weight: b.weight, family: b.family });
        k.box(ink, v.x + w + v.gap / 2 - 1, v.y, 3, n * b.step, 0, 0.35);
        if (hidden(key)) return;
        write(ctx, { ...b, lines: first, height: n * b.step }, v.x, v.y, { ink, mark: accent, part: Math.min(1, part) });
        write(ctx, { ...b, lines: rest, marks: b.marks.slice(count(first)), height: 0 }, v.x + w + v.gap, v.y, { ink, mark: accent, part: part - 1 });
      },
      // 반환값은 글이 차지한 자리의 왼쪽 끝
      vertical(key, v) {
        const raw = key ? card[key] : v.raw, { text, marks } = emphasis(raw || '');
        const words = text.replace(/\n/g, ' ').split(/\s+/).filter(Boolean);
        if (!words.length) return v.right;
        let size = v.size, cols;
        for (;; size -= 2) {
          const max = Math.max(1, Math.floor(v.h / (size * 1.12)));
          cols = []; let col = [];
          for (const word_ of words) {
            const chars = [...word_];
            if (col.length && col.length + 0.5 + chars.length > max) { cols.push(col); col = []; }
            if (col.length) col.push(' ');
            for (const ch of chars) { if (col.length >= max) { cols.push(col); col = []; } col.push(ch); }
          }
          cols.push(col);
          if (cols.length * size * 1.4 <= v.w || size <= 24) break;
        }
        const step = size * 1.4;
        if (cols.length * step > v.w + 2) over = true;
        const left = v.right - cols.length * step;
        if (key) k.region(key, { x: left, y: v.y, w: v.right - left, h: v.h, size: Math.min(size, 64), lh: 1.3, weight: face.titleWeight, family: face.title });
        if (key && hidden(key)) return left;
        ctx.font = `${v.body ? 400 : face.titleWeight} ${size}px "${v.body ? face.body : face.title}", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        let n = 0, budget = marks.length * (key ? shown(key) : 1);
        cols.forEach((col, i) => {
          const x = v.right - step * (i + 0.5);
          let y = v.y;
          for (const ch of col) {
            if (ch === ' ') { y += size * 0.45; continue; }
            if (n >= budget) break;
            if (marks[n++]) { ctx.globalAlpha = 0.34; ctx.fillStyle = accent; ctx.fillRect(x, y, size * 0.56, size * 1.12); ctx.globalAlpha = 1; }
            ctx.fillStyle = ink;
            const mark = /[,.]/.test(ch), turned = /[~\-()[\]…]/.test(ch);
            if (turned) { ctx.save(); ctx.translate(x, y + size * 0.56); ctx.rotate(Math.PI / 2); ctx.fillText(ch, 0, 0); ctx.restore(); }
            else ctx.fillText(ch, x + (mark ? size * 0.3 : 0), y + size * (mark ? 0.2 : 0.56));
            y += size * (mark ? 0.6 : 1.12);
          }
        });
        ctx.textAlign = 'left';
        return left;
      }
    };
    design.draw(k);
    return { over, regions };
  }

  const api = { renderCard, RATIOS, DESIGNS, customPalette, turnPalette, chrome, contrast, emphasis, wrap };
  if (typeof module !== 'undefined') module.exports = api;
  else Object.assign(root, api);
})(this);
