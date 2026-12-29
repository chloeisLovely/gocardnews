/* 디자인 12종. 디자인마다 두 가지를 정합니다.
   layout: 글이 놓일 자리 (L·R 좌우 여백, top·bottom 위아래, foot 계정 이름 높이)
   draw:   배경 장식. e에는 캔버스 크기, 색, 몇 번째 장인지가 들어 있습니다.
   새 디자인은 DESIGNS에 항목을 하나 더하면 화면에도 자동으로 나타납니다. */
(function (root) {
  const box = (ctx, color, x, y, w, h, r = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  };
  const word = (ctx, e, text, x, y, size, color, align = 'left', weight = 700) => {
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.font = `${weight} ${size}px "${e.font.body}", sans-serif`;
    ctx.fillText(text, x, y);
    ctx.textAlign = 'left';
  };
  const faint = (ctx, alpha, fn) => { ctx.globalAlpha = alpha; fn(); ctx.globalAlpha = 1; };
  const start = (e, plain) => e.half ? e.photoY + e.photoH + 60 : e.tall ? plain + 130 : plain;
  const page = e => `${e.index + 1}/${e.total}`;
  // 판 위에 글을 얹는 디자인의 판 색. 사진이 뒤에 깔리면 어둡게 비칩니다.
  const sheet = (e, color) => e.full ? 'rgba(10,10,14,.5)' : color;

  const DESIGNS = {
    fold: {
      name: '접은 종이',
      layout: e => ({ L: 92, R: 92, top: start(e, 120), bottom: e.H - (e.tall ? 340 : 210), foot: e.H - (e.tall ? 228 : 98) }),
      draw(ctx, e, l) {
        const gap = 10, tick = (e.W - 184 - gap * (e.total - 1)) / e.total;
        for (let i = 0; i < e.total; i++) faint(ctx, i <= e.index ? 1 : 0.22, () => box(ctx, e.ink, 92 + i * (tick + gap), l.bottom + 44, tick, 8));
        if (e.index === e.total - 1) return;
        const f = 142, { W, H } = e;
        ctx.fillStyle = e.palette.accent;
        ctx.beginPath(); ctx.moveTo(W, H - f); ctx.lineTo(W, H); ctx.lineTo(W - f, H); ctx.fill();
        ctx.fillStyle = e.palette.ink;
        ctx.beginPath(); ctx.moveTo(W, H - f); ctx.lineTo(W - f, H - f); ctx.lineTo(W - f, H); ctx.fill();
      }
    },

    index: {
      name: '색인 탭',
      layout: e => ({ L: 92, R: 170, top: start(e, 120), bottom: e.H - (e.tall ? 340 : 210), foot: e.H - (e.tall ? 240 : 110) }),
      draw(ctx, e) {
        const h = e.H / e.total;
        for (let i = 0; i < e.total; i++) {
          const on = i === e.index, w = on ? 104 : 52;
          faint(ctx, on ? 1 : 0.13, () => box(ctx, on ? e.palette.accent : e.ink, e.W - w, i * h + 4, w, h - 8));
          if (on) word(ctx, e, i + 1, e.W - w / 2, i * h + h / 2, 44, e.onAccent, 'center');
        }
      }
    },

    frame: {
      name: '액자', center: true,
      layout: e => ({ L: 120, R: 120, top: start(e, 120), bottom: e.H - (e.tall ? 340 : 210), foot: e.H - (e.tall ? 256 : 126), page: true }),
      draw(ctx, e) {
        ctx.strokeStyle = e.full ? '#FFFFFF' : e.palette.accent;
        ctx.lineWidth = 22;
        ctx.strokeRect(35, 35, e.W - 70, e.H - 70);
      }
    },

    talk: {
      name: '말풍선', panel: true,
      colors: e => ({ sheet: sheet(e, e.ink), ink: e.full ? '#FFFFFF' : e.bg }),
      layout: e => ({ L: 136, R: 136, top: start(e, 150), bottom: e.H - (e.tall ? 430 : 290), foot: e.H - (e.tall ? 240 : 96), page: true }),
      draw(ctx, e, l) {
        const y = l.top - 70, h = l.bottom - y + 60, right = e.index % 2, x = right ? e.W - 170 : 170, d = right ? -1 : 1;
        box(ctx, e.sheet, 64, y, e.W - 128, h, 56);
        ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + d * 110, y + h); ctx.lineTo(x - d * 14, y + h + 74); ctx.fill();
      }
    },

    paper: {
      name: '소식지', head: 190,
      layout: e => ({ L: 80, R: 80, top: e.half ? start(e) : 250 + (e.tall ? 60 : 0), bottom: e.H - (e.tall ? 260 : 130) }),
      draw(ctx, e, l) {
        box(ctx, e.ink, 80, 64, e.W - 160, 14);
        word(ctx, e, e.handle || ' ', 80, 126, 44, e.ink);
        word(ctx, e, page(e), e.W - 80, 126, 36, e.ink, 'right', 500);
        box(ctx, e.ink, 80, 170, e.W - 160, 3);
        box(ctx, e.ink, 80, 178, e.W - 160, 3);
        box(ctx, e.ink, 80, l.bottom + 50, e.W - 160, 3);
      }
    },

    binder: {
      name: '스프링 노트',
      layout: e => ({ L: 200, R: 80, top: start(e, 130), bottom: e.H - (e.tall ? 330 : 200), foot: e.H - (e.tall ? 230 : 100), page: true }),
      draw(ctx, e, l) {
        faint(ctx, 0.13, () => { for (let y = l.top; y < e.H - 40; y += 74) box(ctx, e.ink, 150, y, e.W - 150, 3); });
        box(ctx, e.full ? 'rgba(10,10,14,.6)' : e.bg, 0, 0, 148, e.H);
        faint(ctx, 0.5, () => box(ctx, e.accent, 148, 0, 4, e.H));
        const n = Math.round(e.H / 150), step = e.H / n;
        for (let i = 0; i < n; i++) {
          const y = step * (i + 0.5);
          box(ctx, e.ink, 68, y - 20, 40, 40, 20);
          box(ctx, e.accent, 0, y - 8, 90, 16, 8);
        }
      }
    },

    check: {
      name: '할 일표', panel: true, marker: 'check',
      colors: e => ({ sheet: sheet(e, e.bg), outer: e.palette.accent }),
      layout: e => ({ L: 136, R: 136, top: start(e, 210), bottom: e.H - (e.tall ? 330 : 200), foot: e.H - (e.tall ? 250 : 124), page: true }),
      draw(ctx, e, l) {
        const y = e.half ? l.top - 70 : l.top - 110, end = l.foot + 60;
        box(ctx, e.sheet, 64, y, e.W - 128, end - y, 22);
        if (e.half) return;
        box(ctx, e.palette.ink, e.W / 2 - 150, y - 44, 300, 84, 18);
        box(ctx, e.palette.bg, e.W / 2 - 22, y - 26, 44, 44, 22);
      }
    },

    number: {
      name: '큰 숫자',
      layout: e => ({ L: 84, R: 84, top: e.half ? start(e) : (e.H < 1200 ? 330 : 440) + (e.tall ? 130 : 0), bottom: e.H - (e.tall ? 300 : 170), foot: e.H - (e.tall ? 216 : 86) }),
      draw(ctx, e, l) {
        const n = String(e.index + 1);
        if (e.half) {
          box(ctx, e.palette.accent, e.W - 230, e.photoH - 90, 150, 150);
          return word(ctx, e, n, e.W - 155, e.photoH - 11, 104, e.onAccent, 'center');
        }
        const size = l.top - (e.tall ? 200 : 70);
        word(ctx, e, n, 72, l.top - 34 - size * 0.46, size, e.accent);
      }
    },

    ticket: {
      name: '입장권', panel: true,
      colors: e => ({ sheet: sheet(e, e.bg), outer: e.ink }),
      layout: e => ({ L: 128, R: 128, top: start(e, 140), bottom: e.H - (e.tall ? 470 : 330), foot: e.H - (e.tall ? 290 : 150) }),
      draw(ctx, e, l) {
        const y = e.half ? l.top - 60 : l.top - 84, cut = l.bottom + 56, end = l.foot + 90, r = 34, W = e.W;
        ctx.fillStyle = e.sheet;
        ctx.beginPath();
        ctx.moveTo(56, y); ctx.lineTo(W - 56, y); ctx.lineTo(W - 56, cut - r);
        ctx.arc(W - 56, cut, r, -Math.PI / 2, Math.PI / 2, true);
        ctx.lineTo(W - 56, end); ctx.lineTo(56, end); ctx.lineTo(56, cut + r);
        ctx.arc(56, cut, r, Math.PI / 2, -Math.PI / 2, true);
        ctx.fill();
        for (let x = 120; x < W - 120; x += 32) box(ctx, e.ink, x, cut - 2, 16, 4);
        word(ctx, e, page(e), W - 128, l.foot, 64, e.accent, 'right');
      }
    },

    side: {
      name: '옆기둥',
      layout: e => ({ L: 270, R: 72, top: start(e, 120), bottom: e.H - (e.tall ? 250 : 110) }),
      draw(ctx, e) {
        box(ctx, e.palette.accent, 0, 0, 196, e.H);
        word(ctx, e, e.index + 1, 98, e.tall ? 290 : 150, 120, e.onAccent, 'center');
        ctx.save();
        ctx.translate(98, e.H - (e.tall ? 250 : 110)); ctx.rotate(-Math.PI / 2);
        word(ctx, e, e.handle || '', 0, 0, 34, e.onAccent, 'left', 500);
        ctx.restore();
      }
    },

    blocks: {
      name: '색 조각',
      layout: e => ({ L: 84, R: 84, top: start(e, 110), bottom: e.H - (e.tall ? 480 : 350), foot: e.H - (e.tall ? 400 : 272) }),
      draw(ctx, e) {
        const s = e.W / 5, y = e.H - s, P = e.palette;
        for (let i = 0; i < 5; i++) {
          const x = i * s, k = (i * 2 + e.index * 3) % 5;
          box(ctx, i % 2 ? P.accent : P.ink, x, y, s + 1, s);
          ctx.fillStyle = i % 2 ? P.ink : k % 2 ? P.accent : P.bg;
          ctx.beginPath();
          if (k === 0) { ctx.moveTo(x, y + s); ctx.arc(x, y + s, s, -Math.PI / 2, 0); }
          else if (k === 1) { ctx.moveTo(x, y); ctx.lineTo(x + s, y + s); ctx.lineTo(x, y + s); }
          else if (k === 2) ctx.rect(x + s * 0.3, y + s * 0.3, s * 0.4, s * 0.4);
          else if (k === 3) ctx.arc(x + s / 2, y, s / 2, 0, Math.PI);
          else for (let j = 0; j < 3; j++) ctx.rect(x, y + s * (j * 2 + 1) / 7, s, s / 7);
          ctx.fill();
        }
      }
    },

    window: {
      name: '화면 창', panel: true,
      colors: e => ({ sheet: sheet(e, e.bg), outer: e.palette.accent }),
      layout: e => ({ L: 124, R: 124, top: start(e, 240) + (e.half ? 90 : 0), bottom: e.H - (e.tall ? 330 : 200), foot: e.H - (e.tall ? 256 : 126) }),
      draw(ctx, e, l) {
        const y = l.top - 170, end = l.foot + 62, P = e.palette;
        box(ctx, e.sheet, 60, y, e.W - 120, end - y, 26);
        box(ctx, P.ink, 60, y, e.W - 120, 96, [26, 26, 0, 0]);
        word(ctx, e, page(e), 104, y + 50, 34, P.bg);
        ctx.strokeStyle = P.bg; ctx.lineWidth = 6;
        const x = e.W - 126, c = y + 48;
        ctx.beginPath(); ctx.moveTo(x - 15, c - 15); ctx.lineTo(x + 15, c + 15); ctx.moveTo(x + 15, c - 15); ctx.lineTo(x - 15, c + 15); ctx.stroke();
        ctx.strokeRect(x - 86, c - 15, 30, 30);
      }
    }
  };

  if (typeof module !== 'undefined') module.exports = DESIGNS;
  else root.DESIGNS = DESIGNS;
})(this);
