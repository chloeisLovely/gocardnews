/* 카드 한 장을 캔버스에 그립니다. 미리보기와 저장 이미지가 같은 함수를 씁니다. */
(function (root) {
  const RATIOS = {
    '1:1': { name: '정사각', w: 1080, h: 1080 },
    '4:5': { name: '피드', w: 1080, h: 1350 },
    '9:16': { name: '스토리', w: 1080, h: 1920 }
  };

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

  function fit(ctx, text, { family, weight, size, min, maxW, maxH, lh }) {
    if (!text) return { lines: [], size, step: 0, height: 0 };
    for (let s = size; ; s -= 2) {
      ctx.font = `${weight} ${s}px "${family}", sans-serif`;
      const lines = wrap(t => ctx.measureText(t).width, text, maxW);
      const height = lines.length * s * lh;
      if (height <= maxH || s <= min) {
        return { lines, size: s, step: s * lh, height, font: ctx.font, over: height > maxH };
      }
    }
  }

  function write(ctx, block, x, top) {
    if (!block.lines.length) return top;
    ctx.font = block.font;
    ctx.textBaseline = 'middle';
    block.lines.forEach((l, i) => ctx.fillText(l, x, top + block.step * (i + 0.5)));
    return top + block.height;
  }

  function photo(ctx, img, W, H, shade) {
    const k = Math.max(W / img.width, H / img.height);
    ctx.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k);
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
  }

  /* 반환값 over: 가장 작은 글자로도 넘치면 true */
  function renderCard(canvas, card, { index, total, palette, font, ratio, handle, image }) {
    const { w: W, h: H } = RATIOS[ratio];
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    let { bg, ink, accent } = palette;
    if (card.kind === 'closing') [bg, ink] = [ink, bg];
    const M = 92, inner = W - M * 2;
    const top = ratio === '9:16' ? 300 : 190, bottom = H - (ratio === '9:16' ? 340 : 210);
    const room = bottom - top;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    if (image) { photo(ctx, image, W, H, 'rgba(10,10,14,.58)'); ink = '#FFFFFF'; accent = '#FFFFFF'; }

    // 위쪽 눈금: 전체 장수와 지금 위치
    const gap = 10, tick = (inner - gap * (total - 1)) / total;
    for (let i = 0; i < total; i++) {
      ctx.globalAlpha = i <= index ? 1 : 0.22;
      ctx.fillStyle = ink;
      ctx.fillRect(M + i * (tick + gap), top - 104, tick, 8);
    }
    ctx.globalAlpha = 1;

    // 접힌 모서리: 다음 장이 있다는 표시
    if (index < total - 1) {
      const f = 150;
      ctx.fillStyle = palette.accent;
      ctx.beginPath(); ctx.moveTo(W, H - f); ctx.lineTo(W, H); ctx.lineTo(W - f, H); ctx.fill();
      ctx.fillStyle = palette.ink;
      ctx.beginPath(); ctx.moveTo(W, H - f); ctx.lineTo(W - f, H - f); ctx.lineTo(W - f, H); ctx.fill();
    }

    ctx.fillStyle = ink;
    const T = { family: font.title, weight: font.titleWeight, maxW: inner };
    const B = { family: font.body, weight: 400, maxW: inner };
    let over = false;

    if (card.kind === 'cover' || card.kind === 'closing') {
      const b = fit(ctx, card.body, { ...B, size: 46, min: 28, maxH: room * 0.28, lh: 1.5 });
      const t = fit(ctx, card.title, { ...T, size: card.kind === 'cover' ? 128 : 100, min: 44, maxH: room - b.height - 48, lh: 1.2 });
      const y = write(ctx, t, M, bottom - b.height - (b.lines.length ? 48 : 0) - t.height);
      write(ctx, b, M, y + 48);
      over = t.over || b.over;
    } else if (card.kind === 'quote') {
      const t = fit(ctx, card.title, { ...T, size: 84, min: 36, maxH: room - 190, lh: 1.4 });
      const b = fit(ctx, card.body, { ...B, size: 38, min: 26, maxH: 110, lh: 1.4 });
      const y = top + (room - t.height - b.height) / 2;
      ctx.fillStyle = accent;
      ctx.fillRect(M, y - 60, 96, 14);
      ctx.fillStyle = ink;
      write(ctx, b, M, write(ctx, t, M, y) + 36);
      over = t.over || b.over;
    } else {
      const t = fit(ctx, card.title, { ...T, size: 84, min: 40, maxH: room * 0.4, lh: 1.25 });
      let y = write(ctx, t, M, top) + (t.lines.length ? 64 : 0);
      over = t.over;
      if (card.kind === 'list') {
        const items = card.body.split('\n').filter(s => s.trim());
        const each = (bottom - y) / Math.max(items.length, 1);
        const rows = size => items.map(s => fit(ctx, s, { ...B, weight: 500, maxW: inner - 84, size, min: size, maxH: 1e9, lh: 1.35 }));
        let size = 50, r = rows(size);
        const tall = () => r.reduce((s, x) => s + x.height + 56, 0);
        while (tall() > bottom - y && size > 26) r = rows(size -= 2);
        over = over || tall() > bottom - y;
        const pad = Math.min(56, Math.max(28, each - 80));
        r.forEach(x => {
          ctx.fillStyle = accent;
          ctx.fillRect(M, y + pad / 2 + x.step / 2 - 13, 26, 26);
          ctx.fillStyle = ink;
          y = write(ctx, x, M + 84, y + pad / 2) + pad / 2;
          ctx.globalAlpha = 0.22; ctx.fillRect(M, y, inner, 3); ctx.globalAlpha = 1;
        });
      } else {
        const b = fit(ctx, card.body, { ...B, size: 52, min: 28, maxH: bottom - y, lh: 1.6 });
        write(ctx, b, M, y);
        over = over || b.over;
      }
    }

    ctx.fillStyle = ink;
    ctx.font = `500 32px "${font.body}", sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText(handle || '', M, bottom + 116, inner - 100);
    return { over };
  }

  if (typeof module !== 'undefined') module.exports = { wrap, RATIOS };
  else Object.assign(root, { renderCard, RATIOS });
})(this);
