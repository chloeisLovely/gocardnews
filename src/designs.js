/* 디자인 12종. 색을 모두 같게 해도 구분되도록 글꼴, 정렬, 글의 구조, 사진 자리를 종류마다 다르게 잡았습니다.
   type: '디자인에 맞춤'일 때 쓰는 글꼴
   draw: k의 도구로 카드 한 장을 그립니다. (도구 설명은 render.js)
   새 디자인은 DESIGNS에 항목을 하나 더하면 화면에도 자동으로 나타납니다. */
(function (root) {
  const PLEX = 'IBM Plex Sans KR';
  const gothic = { title: PLEX, titleWeight: 700, body: PLEX };
  const isCover = k => k.kind === 'cover' || k.kind === 'closing';

  const DESIGNS = {
    /* 왼쪽 아래에 모인 고딕 제목, 접힌 모서리 */
    fold: {
      name: '접은 종이', type: gothic,
      draw(k) {
        const { W, H, y0, y1 } = k, bottom = y1 - 210, f = 142;
        let top = y0 + 110;
        if (k.half) { k.photo(0, 0, W, y0 + H * 0.38); top = y0 + H * 0.38 + 60; }
        k.flow({ x: 92, y: top, w: W - 184, h: bottom - top }, { size: 128, sub: 88, v: 'bottom' });
        const gap = 10, tick = (W - 184 - gap * (k.total - 1)) / k.total;
        for (let i = 0; i < k.total; i++) k.box(k.ink, 92 + i * (tick + gap), bottom + 44, tick, 8, 0, i <= k.index ? 1 : 0.22);
        k.word(k.handle, 92, bottom + 112, 32);
        if (k.index < k.total - 1) {
          k.poly(k.P.accent, [[W, H - f], [W, H], [W - f, H]]);
          k.poly(k.P.pop, [[W, H - f], [W - f, H - f], [W - f, H]]);
        }
      }
    },

    /* 종이를 꽉 채우는 굵은 활자, 작은 본문 */
    poster: {
      name: '꽉 찬 활자', type: { title: 'Black Han Sans', titleWeight: 400, body: PLEX },
      draw(k) {
        const { W, y0, y1 } = k, swap = k.kind === 'closing';
        const ground = swap ? k.P.ink : k.P.accent, ink = k.full ? '#FFFFFF' : swap ? k.P.bg : k.onAccent;
        if (!k.full) k.box(ground, 0, 0, W, k.H);
        const o = { ink, back: k.full ? k.shade : ground, mark: ink };
        const x = 48, w = W - 96, end = y1 - 120;
        k.box(ink, x, end + 28, w, 12);
        k.word(k.handle, x, end + 78, 32, { color: ink });
        k.word(k.page, x + w, end + 78, 32, { color: ink, align: 'right' });
        let top = y0 + 54;
        if (k.kind === 'list') {
          const y = k.head({ x, y: top, w, h: (end - top) * 0.36 }, { ...o, sub: 170, lh: 1.02 });
          return k.list({ x, y: y + 20, w, h: end - y - 20 }, { ...o, even: true, size: 74, title: true, rule: 6 });
        }
        const b = k.fit(k.card.body, { size: isCover(k) ? 44 : 50, w, h: (end - top) * 0.36, lh: 1.45 });
        const cut = end - (b.height ? b.height + 30 : 0);
        k.text('body', { x, y: cut, w, h: b.height, size: b.size, min: b.size, lh: 1.45, ...o });
        let low = cut - 20;
        if (k.half) { const h = (cut - top) * 0.44; k.photo(0, cut - h - 24, W, h); low = cut - h - 44; }
        top = k.text('label', { x, y: top, w, h: 60, size: 40, weight: 700, ...o }).end;
        k.text('title', { x, y: top + 8, w, h: low - top - 8, size: 330, lh: 1.0, tight: true, v: k.kind === 'quote' ? 'middle' : 'top', ...o });
      }
    },

    /* 가운데 정렬, 작은 바탕체, 넉넉한 여백과 겹선 테두리 */
    invite: {
      name: '초대장', type: { title: 'Gowun Batang', titleWeight: 700, body: 'Gowun Batang' },
      draw(k) {
        const { W, H, y0, y1 } = k, line = k.full ? '#FFFFFF' : k.accent;
        k.frame(line, 44, 44, W - 88, H - 88, 3); k.frame(line, 60, 60, W - 120, H - 120, 3);
        for (const [x, y] of [[60, 60], [W - 60, 60], [60, H - 60], [W - 60, H - 60]]) {
          if (!k.P.to) k.box(k.under, x - 22, y - 22, 44, 44); k.poly(line, [[x, y - 20], [x + 20, y], [x, y + 20], [x - 20, y]]);
        }
        let top = y0 + 170;
        if (k.half) {
          const w = 380, h = (y1 - y0) * (H < 1200 ? 0.3 : 0.36);
          k.photo(W / 2 - w / 2, top - 40, w, h, [w / 2, w / 2, 0, 0]); top += h + 10;
        }
        k.flow({ x: 180, y: top, w: W - 360, h: y1 - 220 - top }, { size: 82, sub: 62, body: 38, align: 'center', v: 'middle', all: true, lh: 1.45, bodyLh: 1.85, gap: k.half ? 26 : 54, list: { mark: null, rule: 0, size: 42 } });
        k.poly(line, [[W / 2, y1 - 178], [W / 2 + 9, y1 - 169], [W / 2, y1 - 160], [W / 2 - 9, y1 - 169]]);
        k.word(k.handle, W / 2, y1 - 122, 28, { align: 'center' });
      }
    },

    /* 제목이 묻고 내용이 말풍선으로 답함 */
    talk: {
      name: '주고받기', type: gothic,
      draw(k) {
        const { W, y0, y1, ctx } = k, top = y0 + 64;
        k.box(k.P.accent, 60, top, 88, 88, 44);
        k.word((k.handle || '나').replace('@', '').slice(0, 1).toUpperCase(), 104, top + 46, 44, { color: k.onAccent, align: 'center', weight: 700 });
        k.word(k.handle, 172, top + 46, 36, { weight: 700 });
        k.word(k.page, W - 60, top + 46, 32, { align: 'right' });
        k.box(k.ink, 0, top + 124, W, 3, 0, 0.2);
        let y = top + 164;
        const end = y1 - 80;
        const answers = k.kind === 'list' ? k.items : String(k.card.body || '').split(/\n|(?<=[.!?])\s+/).filter(t => t.trim());
        const imgH = k.half ? (end - y) * 0.36 : 0, pad = 36, gap = 20, max = W * 0.7;
        let size = isCover(k) || k.kind === 'quote' ? 104 : 72, small = 48, title, label, rest;
        for (;;) {
          title = k.fit(k.card.title, { font: 'title', size, min: size, w: W - 250, lh: 1.25 });
          label = k.fit(k.card.label, { size: 32, w: W - 250, weight: 700 });
          rest = answers.map(a => k.fit(a, { size: small, min: small, w: max - pad * 2, lh: 1.4, weight: 500 }));
          const need = title.height + label.height + pad * 2 + gap + imgH + rest.reduce((s, b) => s + b.height + pad * 1.4 + gap, 0);
          if (need <= end - y || (size <= 40 && small <= 26)) { k.spill(need > end - y + 2); break; }
          if (size > 40) size -= 4;
          if (small > 26) small -= 1;
        }
        const mine = k.full ? '#FFFFFF' : k.ink, mineInk = k.full ? '#111111' : k.bg;
        const width = b => { ctx.font = b.font; return Math.max(0, ...b.lines.map(l => ctx.measureText(l).width)); };
        const qw = Math.max(width(title), label.height ? width(label) : 0) + pad * 2 + 6, qh = title.height + label.height + pad * 2;
        k.box(mine, 60, y, qw, qh, [44, 44, 44, 6]);
        const say = { ink: mineInk, back: mine, mark: k.P.accent };
        k.text('label', { x: 60 + pad, y: y + pad - 6, w: qw - pad * 2, h: label.height, size: 32, weight: 700, ...say });
        k.text('title', { x: 60 + pad, y: y + pad + label.height, w: W - 250, h: title.height + 2, size, min: size, lh: 1.25, ...say });
        y += qh + gap;
        if (imgH) { k.photo(60, y, W * 0.62, imgH, 44); y += imgH + gap; }
        const from = y, part = k.shown('body');
        rest.forEach((b, i) => {
          const w = width(b) + pad * 2 + 4, h = b.height + pad * 1.4;
          if (!k.hidden('body') && i < Math.ceil(rest.length * part)) {
            const c = k.hue(i);
            k.box(c, W - 60 - w, y, w, h, [44, 44, 6, 44]);
            k.write(b, W - 60 - w + pad, y + pad * 0.7, { ink: k.on(c), mark: k.on(c) });
          }
          y += h + gap;
        });
        if (rest.length) k.region('body', { x: W - 60 - max + pad, y: from, w: max - pad * 2, h: y - from, size: small, lh: 1.5, weight: 500, ink: k.onAccent, back: k.P.accent });
      }
    },

    /* 신문처럼 제호, 가운데 명조 제목, 두 단 본문 */
    paper: {
      name: '동네 소식지', type: { title: 'Hahmlet', titleWeight: 700, body: 'Hahmlet' },
      draw(k) {
        const { W, y0, y1, ink } = k, x = 64, w = W - 128;
        let y = y0 + 56;
        k.box(ink, x, y, w, 4);
        k.word((k.handle || '소식').replace('@', ''), W / 2, y + 62, 72, { align: 'center', weight: 700, title: true, max: w - 260 });
        k.word(k.page, x + w, y + 66, 28, { align: 'right' });
        k.word(k.plain(k.card.label), x, y + 66, 28, { weight: 700, max: 200 });
        y += 118; k.box(ink, x, y, w, 10); k.box(ink, x, y + 16, w, 3); y += 60;
        const end = y1 - 90;
        k.box(ink, x, end + 26, w, 3);
        const cover = isCover(k) || k.kind === 'quote';
        const t = k.text('title', { x, y, w, h: (end - y) * (cover ? (k.half ? 0.4 : 0.66) : 0.34), size: cover ? 134 : 82, lh: 1.24, align: 'center', v: cover && !k.half ? 'middle' : 'top', box: cover && !k.half });
        y = t.end + 34;
        if (k.half) { const h = (end - y) * (cover ? 0.68 : 0.42); k.photo(x, y, w, h); y += h + 30; }
        if (cover) {
          if (!k.card.body) return;
          k.box(ink, W / 2 - 60, y, 120, 3);
          return void k.text('body', { x: x + 60, y: y + 26, w: w - 120, h: end - y - 26, size: 42, lh: 1.55, align: 'center' });
        }
        k.box(ink, x, y, w, 3); y += 34;
        if (k.kind === 'list') return void k.list({ x, y, w, h: end - y }, { cols: 2, size: 46, mark: 'num', rule: 0 });
        k.columns('body', { x, y, w, h: end - y, size: 44, lh: 1.7, gap: 56 });
      }
    },

    /* 줄 공책에 손글씨, 테이프로 붙인 사진 */
    note: {
      name: '손글씨 공책', type: { title: 'Nanum Pen Script', titleWeight: 400, body: 'Nanum Pen Script' },
      draw(k) {
        const { W, H, y0, y1 } = k, line = 92, x = 170, w = W - 230;
        const base = y0 + 150;
        for (let y = base % line; y < H; y += line) k.box(k.ink, 0, y, W, 2, 0, 0.18);
        k.box(k.P.accent, 128, 0, 4, H, 0, 0.7);
        for (let i = 0; i < 3; i++) k.box(k.full ? '#FFFFFF' : k.ink, 42, H * (0.18 + i * 0.32), 44, 44, 22, k.full ? 0.8 : 0.85);
        let y = base - line + 6;
        const end = base + Math.floor((y1 - 130 - base) / line) * line;
        if (k.half) {
          const h = line * (k.H < 1200 ? 3.6 : 5), pw = Math.min(w, h * 1.4);
          k.tilt(-2.5, x + pw / 2, y + h / 2, () => {
            k.box('#FFFFFF', x, y + 20, pw, h - 30); k.photo(x + 16, y + 36, pw - 32, h - 62);
            k.box(k.P.pop, x + pw / 2 - 90, y, 180, 44, 0, 0.85);
          });
          y = base + Math.ceil((h - line) / line) * line + 6;
        }
        const cover = isCover(k) || k.kind === 'quote';
        y = k.text('label', { x, y, w, h: line, size: 66, lh: line / 66, ink: k.accent }).end;
        const t = k.text('title', { x, y, w, h: (end - y) * (cover ? 0.75 : 0.45), size: cover ? 178 : 128, lh: 1.04, min: 60 });
        y = base - line + 6 + Math.ceil((t.end - base + line - 10) / line) * line;
        if (!cover) { k.scribble(k.accent, x, y + 2, Math.min(w, 520)); y += k.half ? 20 : line; }
        if (k.kind === 'list') k.list({ x, y, w, h: end - y }, { size: 74, mark: 'dash', rule: 0, pad: 0.24, lh: 1.0 });
        else k.text('body', { x, y, w, h: end - y, size: 74, lh: line / 74 });
        k.word(k.handle, W - 60, end + 44, 48, { align: 'right' });
      }
    },

    /* 머리띠가 있는 표, 칸을 고르게 채운 체크 목록 */
    check: {
      name: '점검표', type: gothic,
      draw(k) {
        const { W, y0, y1, ink, bg } = k, x = 56, w = W - 112, end = y1 - 56;
        let y = y0 + 56;
        const line = 6;
        if (isCover(k) || k.kind === 'quote') {
          k.frame(ink, x, y, w, end - y, line);
          const s = k.half ? 0 : Math.min(330, (end - y) * 0.32);
          if (k.half) { const h = (end - y) * 0.4; k.photo(x + 3, y + 3, w - 6, h); y += h; k.box(ink, x, y, w, line); }
          else {
            k.frame(ink, x + 60, y + 70, s, s, 16);
            k.path(k.accent, 38, [[x + 60 + s * 0.2, y + 70 + s * 0.48], [x + 60 + s * 0.45, y + 70 + s * 0.74], [x + 60 + s * 1.12, y + 70 - s * 0.08]]);
            y += s + 80;
          }
          k.box(ink, x, end - 92, w, line);
          k.word(k.handle, x + 36, end - 42, 32); k.word(k.page, x + w - 36, end - 42, 32, { align: 'right' });
          return void k.flow({ x: x + 60, y: y + 30, w: w - 120, h: end - 130 - y }, { size: 112, v: 'bottom' });
        }
        const band = k.fit(k.card.title, { font: 'title', size: 74, w: w - 72, h: 230, lh: 1.22 });
        const label = k.fit(k.card.label, { size: 32, w: w - 72, weight: 700 });
        const h = band.height + label.height + 60, on = { ink: bg, back: ink, mark: k.P.accent };
        if (band.height) {
          k.box(k.full ? '#FFFFFF' : ink, x, y, w, h);
          if (k.full) Object.assign(on, { ink: '#111111', back: '#FFFFFF' });
          k.text('label', { x: x + 36, y: y + 24, w: w - 72, h: label.height, size: 32, weight: 700, ...on });
          k.text('title', { x: x + 36, y: y + 30 + label.height, w: w - 72, h: band.height + 2, size: band.size, min: band.size, lh: 1.22, ...on });
        }
        const top = y; y += band.height ? h : 0;
        k.frame(ink, x, top, w, end - top, line);
        k.box(ink, x, end - 80, w, line);
        k.word(k.handle, x + 36, end - 36, 30); k.word(k.page, x + w - 36, end - 36, 30, { align: 'right' });
        if (k.half) { const p = (end - y) * 0.36; k.photo(x + 3, y, w - 6, p); y += p; k.box(ink, x, y, w, line); }
        if (k.kind === 'list') {
          k.box(ink, x + 150, y, line, end - 80 - y);
          return void k.list({ x, y, w, h: end - 80 - y }, { mark: 'check', indent: 190, even: true, size: 54, rule: line, full: true, inset: 36 });
        }
        k.text('body', { x: x + 48, y: y + 48, w: w - 96, h: end - 150 - y, size: k.kind === 'quote' ? 44 : 54, lh: 1.65 });
      }
    },

    /* 화면 밖으로 잘린 거대한 숫자 */
    number: {
      name: '거대한 숫자', type: { title: PLEX, titleWeight: 700, body: PLEX },
      draw(k) {
        const { W, y0, y1 } = k, n = String(k.index + 1), end = y1 - 80;
        if (k.kind === 'list') {
          k.word(n, W - 50, y0 + 120, 180, { align: 'right', color: k.accent, family: 'Black Han Sans' });
          let y = k.head({ x: 64, y: y0 + 70, w: W - 330, h: 260 }, { sub: 70, lh: 1.25 });
          y = Math.max(y + 24, y0 + 250);
          if (k.half) { const h = (end - y) * 0.36; k.photo(0, y, W, h); y += h + 10; }
          k.list({ x: 64, y, w: W - 128, h: end - y }, { mark: 'big', even: true, size: 54, rule: 0, indent: 170 });
          return;
        }
        const size = (y1 - y0) * (k.half ? 0.62 : 0.86), low = y0 + (y1 - y0) * (isCover(k) ? 0.56 : 0.5);
        if (k.half) k.photo(0, 0, W * 0.52, low - 50);
        k.clip(0, 0, W, low - 50, () => k.word(n, W + size * 0.03, low - 50 - size * 0.24, size, { align: 'right', color: k.accent, family: 'Black Han Sans' }));
        k.box(k.ink, 0, low - 50, W, 6);
        k.word(k.handle, 64, end + 22, 30);
        k.flow({ x: 64, y: low, w: W - 128, h: end - low - 30 }, { size: 86, sub: 70, body: 44, v: 'top', quote: 66 });
      }
    },

    /* 옆으로 뜯는 표, 간판 글꼴과 바코드 */
    ticket: {
      name: '입장권', type: { title: 'Do Hyeon', titleWeight: 400, body: 'Do Hyeon' },
      draw(k) {
        const { W, H, y0, y1, ctx } = k, x = 44, y = y0 + 60, w = W - 88, h = y1 - y0 - 120, cut = W - 262, r = 34;
        const sheet = k.full ? 'rgba(10,10,14,.5)' : k.bg;
        if (!k.full) k.box(k.kind === 'closing' ? k.P.bg : k.P.ink, 0, 0, W, H);
        ctx.fillStyle = sheet; ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(cut - r, y); ctx.arc(cut, y, r, Math.PI, 0, true); ctx.lineTo(x + w, y);
        ctx.lineTo(x + w, y + h); ctx.lineTo(cut + r, y + h); ctx.arc(cut, y + h, r, 0, Math.PI, true); ctx.lineTo(x, y + h); ctx.fill();
        for (let d = y + 60; d < y + h - 50; d += 34) k.box(k.ink, cut - 3, d, 6, 18);
        k.turn(cut + 78, y + h - 60, () => {
          k.word(k.handle, 0, 0, 40, { max: h * 0.5 });
          k.word(`${k.index + 1} / ${k.total}`, h - 120, 0, 72, { align: 'right', color: k.accent });
        });
        for (let i = 0, d = y + 60; d < y + h - 66; i++) { const t = [6, 14, 4, 10, 20, 6][(i * 7 + k.index) % 6]; k.box(k.ink, cut + 128, d, 62, t); d += t + [8, 5, 12][i % 3]; }
        const tx = x + 48, tw = cut - x - 96;
        let top = y + 48;
        k.box(k.P.pop, tx, top, tw, 70);
        k.word(k.plain(k.card.label) || '입장권', tx + 22, top + 37, 40, { color: k.on(k.P.pop), max: tw - 40 });
        top += 104;
        if (k.half) { const p = h * 0.3; k.photo(tx, top, tw, p); top += p + 30; }
        k.flow({ x: tx, y: top, w: tw, h: y + h - 50 - top }, { size: 138, sub: 100, body: 48, lh: 1.14, v: 'bottom', noLabel: true, list: { mark: 'no', rule: 3, size: 54, even: true } });
      }
    },

    /* 오른쪽에서 왼쪽으로 읽는 세로쓰기와 도장 */
    vertical: {
      name: '세로쓰기', type: { title: 'Hahmlet', titleWeight: 700, body: 'Gowun Batang' },
      draw(k) {
        const { W, y0, y1 } = k, top = y0 + 90, end = y1 - 90, right = W - 80;
        const cover = isCover(k) || k.kind === 'quote';
        const stamp = (x, y, s) => {
          k.box(k.P.accent, x, y, s, s, 10);
          k.frame(k.onAccent, x + 9, y + 9, s - 18, s - 18, 3);
          k.word(k.index + 1, x + s / 2, y + s / 2 + 2, s * 0.5, { align: 'center', color: k.onAccent, title: true, weight: 700 });
        };
        const left = k.vertical('title', { right, y: top, h: (end - top) * (cover ? 0.94 : 0.9), w: W * (k.half ? 0.42 : cover ? 0.62 : 0.34), size: cover ? 128 : 84 });
        k.box(k.ink, left - 34, top, 3, end - top, 0, 0.45);
        const w = left - 34 - 80 - 44;
        k.text('label', { x: 80, y: top, w, h: 60, size: 36, weight: 700 });
        if (k.half) k.photo(0, top + 80, left - 34 - 44, (end - top) * 0.45);
        const bodyTop = k.half ? top + 110 + (end - top) * 0.45 : top + 80;
        if (k.kind === 'list') {
          const n = k.items.length || 1, col = Math.min(170, (w + 20) / n), part = k.shown('body');
          const size = Math.min(56, col * 0.46);
          k.items.forEach((t, i) => {
            const x = left - 34 - 50 - col * i;
            if (!k.hidden('body') && i < Math.ceil(n * part)) {
              k.box(k.accent, x - size * 0.72, bodyTop, size * 0.44, size * 0.44, size);
              k.vertical(null, { raw: t, right: x, y: bodyTop + 50, h: end - bodyTop - (k.half ? 50 : 180), w: col - 10, size, body: true });
            }
          });
          k.region('body', { x: 80, y: bodyTop, w, h: end - bodyTop - 180, size: 40, lh: 1.6, weight: 400 });
          if (!k.half) stamp(80, end - 120, 120);
        } else {
          k.text('body', { x: 80, y: bodyTop, w, h: end - bodyTop - (k.half ? 60 : 180), size: 42, lh: 1.85, v: cover ? 'bottom' : 'top' });
          if (!k.half) stamp(80, end - 120, 120);
        }
        k.word(k.handle, k.half ? 80 : 224, end - 14, 28, { max: Math.max(120, k.half ? w : w - 144) });
      }
    },

    /* 도형 타일이 절반을 덮는 동글동글한 그림판 */
    mosaic: {
      name: '도형 타일', type: { title: 'Jua', titleWeight: 400, body: 'Jua' },
      draw(k) {
        const { W, H, y0, y1, P } = k, big = isCover(k) || k.kind === 'quote', cols = big ? 4 : 6, s = W / cols;
        const rows = Math.max(1, Math.round(((y1 - y0) * (big ? 0.46 : 0.15) + y0) / s));
        const inks = [P.ink, P.accent, P.pop, P.bg];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const x = c * s, y = r * s, q = (c * 3 + r * 5 + k.index * 2) % 7, a = inks[(c + r * 3 + k.index) % 4], b = inks[(c + r * 3 + k.index + 1 + q % 3) % 4];
          k.box(a, x, y, s + 1, s + 1);
          if (q === 0) k.pie(b, x, y + s, s, -0.5, 0);
          else if (q === 1) k.pie(b, x + s / 2, y + s / 2, s * 0.36, 0, 2);
          else if (q === 2) k.poly(b, [[x, y], [x + s, y], [x, y + s]]);
          else if (q === 3) { k.pie(b, x + s / 2, y, s / 2, 0, 1); k.pie(b, x + s / 2, y + s / 2, s / 2, 0, 1); }
          else if (q === 4) for (let j = 0; j < 3; j++) k.box(b, x + s * (j * 2 + 1) / 7, y, s / 7, s);
          else if (q === 5) k.pie(b, x + s, y, s, 0.5, 1);
          else k.poly(b, [[x + s / 2, y + s * 0.1], [x + s * 0.9, y + s / 2], [x + s / 2, y + s * 0.9], [x + s * 0.1, y + s / 2]]);
        }
        let top = rows * s + 50;
        if (k.half) {
          if (big) k.photo(s, 0, s * 2, rows * s);
          else { const h = (y1 - top) * 0.34; k.photo(0, rows * s, W, h); top += h; }
        }
        k.flow({ x: 80, y: top, w: W - 160, h: y1 - 110 - top }, { size: 112, sub: 84, body: 46, align: 'center', v: 'middle', lh: 1.2, quote: 74, list: { mark: 'pill', rule: 0, size: 50 } });
        k.word(k.handle, W / 2, y1 - 56, 32, { align: 'center' });
      }
    },

    /* 겹쳐 놓은 두 개의 창, 고정폭 글꼴과 줄 번호 */
    window: {
      name: '겹친 창', type: { title: 'Nanum Gothic Coding', titleWeight: 700, body: 'Nanum Gothic Coding' },
      draw(k) {
        const { W, H, y0, y1, P } = k, sheet = k.full ? '#111116' : k.bg, ink = k.full ? '#FFFFFF' : k.ink;
        if (!k.full) k.box(P.accent, 0, 0, W, H);
        const o = { ink, back: sheet, mark: k.full ? '#FFFFFF' : k.accent };
        const win = (x, y, w, h, name, bar = ink) => {
          k.box('#000000', x + 14, y + 14, w, h, 0, 0.28);
          k.box(sheet, x, y, w, h); k.box(bar, x, y, w, 62); k.frame(ink, x, y, w, h, 5);
          k.word(name, x + 24, y + 33, 30, { color: bar === ink ? sheet : k.on(bar), weight: 700, max: w - 180 });
          for (let i = 0; i < 2; i++) k.frame(bar === ink ? sheet : k.on(bar), x + w - 56 - i * 44, y + 20, 24, 24, 4);
        };
        const top = y0 + 50, end = y1 - 60, all = end - top;
        const cover = isCover(k) || k.kind === 'quote', hasBody = !!String(k.card.body || '').trim();
        const h1 = all * (cover ? (hasBody ? 0.7 : 0.9) : 0.36);
        win(40, top, W - 150, h1, k.plain(k.card.label) || '제목.txt');
        let y = top + 96;
        if (k.half && cover) { const h = h1 * 0.4; k.photo(43, top + 62, W - 156, h); y += h; }
        k.text('title', { x: 84, y, w: W - 238, h: top + h1 - y - (hasBody ? 76 : 30), size: cover ? 116 : 80, lh: 1.22, font: 'title', ...o });
        if (hasBody) {
          const by = top + h1 - 50, bh = end - by;
          win(cover ? 230 : 110, by, W - (cover ? 270 : 150), bh, k.page, P.pop);
          const x = cover ? 270 : 150, w = W - (cover ? 350 : 230);
          let t = by + 92;
          if (k.half && !cover) { const h = bh * 0.36; k.photo(113, by + 62, W - 156, h); t += h; }
          if (k.kind === 'list') k.list({ x, y: t - 10, w, h: end - t - 10 }, { ...o, mark: 'line', rule: 0, size: 48, weight: 400, pad: 0.7 });
          else k.text('body', { x, y: t, w, h: end - t - 20, size: 46, lh: 1.65, ...o });
        }
        k.word(k.handle, 44, y1 - 24, 28, { color: k.full ? '#FFFFFF' : k.onAccent, weight: 700 });
      }
    }
  };

  if (typeof module !== 'undefined') module.exports = DESIGNS;
  else root.DESIGNS = DESIGNS;
})(this);
