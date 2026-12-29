/* 카드 한 장을 캔버스에 그립니다. 미리보기와 저장 이미지가 같은 함수를 씁니다. */
(function (root) {
  const RATIOS = {
    '1:1': { name: '정사각', w: 1080, h: 1080 },
    '4:5': { name: '피드', w: 1080, h: 1350 },
    '9:16': { name: '스토리', w: 1080, h: 1920 }
  };
  const DESIGNS = { fold: { name: '접은 종이' }, index: { name: '색인 탭' }, frame: { name: '액자' } };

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
  // 색 하나에서 글자, 강조, 편집 화면 색을 만듭니다.
  function customPalette(bg) {
    const dark = contrast(bg, '#000000') >= contrast(bg, '#ffffff');
    const pole = dark ? '#000000' : '#ffffff';
    const until = (to, target, against) => {
      let t = 0.3, c = mix(bg, to, t);
      while (contrast(c, against) < target && t < 1) c = mix(bg, to, t = Math.min(1, t + 0.05));
      return c;
    };
    return { name: '내 색', bg, ink: until(pole, 9, bg), accent: until(pole, 3, bg), stage: until('#000000', 7, '#ffffff') };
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
      const lines = wrap(t => ctx.measureText(t).width, text, maxW);
      const height = lines.length * s * lh;
      if (height <= maxH || s <= min) {
        return { lines, marks, size: s, step: s * lh, height, font: ctx.font, weight, family, over: height > maxH + 1 };
      }
    }
  }

  function write(ctx, b, x, top, { ink, mark, center }) {
    if (!b.lines.length) return top;
    ctx.font = b.font;
    ctx.textBaseline = 'middle';
    let n = 0;
    b.lines.forEach((line, i) => {
      const y = top + b.step * (i + 0.5);
      const left = center ? x - ctx.measureText(line).width / 2 : x;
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

  /* hide: 카드 위에서 고치는 중이라 그리지 않을 항목.
     반환값 over: 글이 넘치면 true, regions: 글이 놓인 자리 */
  function renderCard(canvas, card, o) {
    const { index, total, palette, font, ratio, handle, image, hide } = o;
    const design = DESIGNS[o.design] ? o.design : 'fold';
    const { w: W, h: H } = RATIOS[ratio];
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    let { bg, ink, accent } = palette;
    if (card.kind === 'closing') [bg, ink] = [ink, bg];
    const half = image && card.photoPos === 'top', full = image && !half;
    if (full) { ink = '#FFFFFF'; accent = '#FFFFFF'; }

    const center = design === 'frame';
    const L = center ? 120 : 92, R = design === 'index' ? 170 : L, inner = W - L - R;
    const x = center ? W / 2 : L;
    const tall = ratio === '9:16';
    const photoH = Math.round(H * (ratio === '1:1' ? 0.36 : 0.44));
    const top = half ? photoH + 64 : tall ? 250 : 120, bottom = H - (tall ? 340 : 210);

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (full) { cover(ctx, image, 0, 0, W, H); ctx.fillStyle = 'rgba(10,10,14,.56)'; ctx.fillRect(0, 0, W, H); }
    if (half) cover(ctx, image, 0, 0, W, photoH);

    /* 디자인별 장식. 모두 지금 몇 번째 장인지를 보여 줍니다. */
    ctx.textBaseline = 'middle';
    if (design === 'fold') {
      const gap = 10, tick = (inner - gap * (total - 1)) / total;
      ctx.fillStyle = ink;
      for (let i = 0; i < total; i++) {
        ctx.globalAlpha = i <= index ? 1 : 0.22;
        ctx.fillRect(L + i * (tick + gap), bottom + 44, tick, 8);
      }
      ctx.globalAlpha = 1;
      if (index < total - 1) {
        const f = 142;
        ctx.fillStyle = palette.accent;
        ctx.beginPath(); ctx.moveTo(W, H - f); ctx.lineTo(W, H); ctx.lineTo(W - f, H); ctx.fill();
        ctx.fillStyle = palette.ink;
        ctx.beginPath(); ctx.moveTo(W, H - f); ctx.lineTo(W - f, H - f); ctx.lineTo(W - f, H); ctx.fill();
      }
    } else if (design === 'index') {
      const h = H / total;
      for (let i = 0; i < total; i++) {
        const on = i === index, w = on ? 104 : 52;
        ctx.fillStyle = on ? palette.accent : ink;
        ctx.globalAlpha = on ? 1 : 0.13;
        ctx.fillRect(W - w, i * h + 4, w, h - 8);
        ctx.globalAlpha = 1;
        if (on) {
          ctx.fillStyle = contrast(palette.accent, '#000000') > contrast(palette.accent, '#ffffff') ? '#000000' : '#ffffff';
          ctx.font = `700 44px "${font.body}", sans-serif`;
          ctx.textAlign = 'center'; ctx.fillText(i + 1, W - w / 2, i * h + h / 2); ctx.textAlign = 'left';
        }
      }
    } else {
      ctx.strokeStyle = full ? '#FFFFFF' : palette.accent;
      ctx.lineWidth = 22;
      ctx.strokeRect(35, 35, W - 70, H - 70);
    }

    const T = { family: font.title, weight: font.titleWeight, maxW: inner };
    const B = { family: font.body, weight: 400, maxW: inner };
    const paint = { ink, mark: accent, center };
    const back = full ? 'rgba(10,10,14,.82)' : bg; // 고치는 동안 글 뒤에 까는 색
    const regions = [];
    let over = false;
    const put = (key, b, y) => {
      if (b.lines.length) {
        regions.push({ key, x: L, y, w: inner, h: b.height, size: b.size, lh: b.step / b.size, weight: b.weight, family: b.family, ink, back, center });
        if (b.over) over = true;
      }
      return hide === key ? y + b.height : write(ctx, b, x, y, paint);
    };

    const label = fit(ctx, card.label, { ...B, weight: 700, size: 36, min: 24, maxH: 54, lh: 1.5 });
    const labelH = label.lines.length ? label.height + 18 : 0;
    const room = bottom - top - labelH;

    if (card.kind === 'cover' || card.kind === 'closing') {
      const b = fit(ctx, card.body, { ...B, size: 46, min: 28, maxH: room * 0.3, lh: 1.5 });
      const gap = b.lines.length ? 40 : 0;
      const t = fit(ctx, card.title, { ...T, size: card.kind === 'cover' ? 128 : 100, min: 40, maxH: room - b.height - gap, lh: 1.2 });
      const h = labelH + t.height + gap + b.height;
      let y = center ? top + (bottom - top - h) / 2 : bottom - h;
      put('label', label, y);
      y = put('title', t, y + labelH);
      put('body', b, y + gap);
    } else if (card.kind === 'quote') {
      const b = fit(ctx, card.body, { ...B, size: 38, min: 26, maxH: room * 0.2, lh: 1.4 });
      const t = fit(ctx, card.title, { ...T, size: 84, min: 36, maxH: room - b.height - 110, lh: 1.4 });
      const y = top + Math.max(74, (room - t.height - b.height) / 2);
      ctx.fillStyle = accent;
      ctx.fillRect(center ? x - 48 : x, y - 54, 96, 14);
      put('label', label, y);
      put('body', b, put('title', t, y + labelH) + 32);
    } else {
      put('label', label, top);
      const t = fit(ctx, card.title, { ...T, size: half ? 72 : 88, min: 40, maxH: room * 0.42, lh: 1.25 });
      let y = put('title', t, top + labelH) + (t.lines.length ? (half ? 32 : 60) : 0);
      if (card.kind === 'list') {
        const items = String(card.body || '').split('\n').filter(s => s.trim());
        const indent = center ? 0 : 66;
        const rows = s => items.map(v => fit(ctx, v, { ...B, weight: 500, maxW: inner - indent, size: s, min: s, maxH: 1e9, lh: 1.35 }));
        let size = 50, r = rows(size);
        const pad = () => size * 1.1, need = () => r.reduce((s, v) => s + v.height + pad(), 0);
        while (need() > bottom - y && size > 26) r = rows(size -= 2);
        if (need() > bottom - y) over = true;
        if (items.length) regions.push({ key: 'body', x: L + indent, y, w: inner - indent, h: need(), size, lh: 1.35 + (1.1 * items.length) / Math.max(1, r.reduce((s, v) => s + v.lines.length, 0)), weight: 500, family: font.body, ink, back, center });
        if (hide !== 'body') for (const v of r) {
          if (!center) { ctx.fillStyle = accent; ctx.fillRect(L, y + pad() / 2 + v.step / 2 - 12, 24, 24); }
          y = write(ctx, v, center ? x : L + indent, y + pad() / 2, paint) + pad() / 2;
          ctx.fillStyle = ink; ctx.globalAlpha = 0.22; ctx.fillRect(L, y, inner, 3); ctx.globalAlpha = 1;
        }
      } else {
        put('body', fit(ctx, card.body, { ...B, size: 52, min: 28, maxH: bottom - y, lh: 1.6 }), y);
      }
    }

    ctx.fillStyle = ink;
    ctx.font = `500 32px "${font.body}", sans-serif`;
    if (center) {
      ctx.textAlign = 'center';
      ctx.fillText([handle, `${index + 1}/${total}`].filter(Boolean).join('   '), x, bottom + 84, inner);
      ctx.textAlign = 'left';
    } else ctx.fillText(handle || '', L, bottom + (design === 'fold' ? 112 : 100), inner - 100);
    return { over, regions };
  }

  const api = { renderCard, RATIOS, DESIGNS, customPalette, contrast, emphasis, wrap };
  if (typeof module !== 'undefined') module.exports = api;
  else Object.assign(root, api);
})(this);
