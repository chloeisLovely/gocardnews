/* 랜딩의 카드 고리. 끌거나 화살표 키로 돌리고, 앞에 온 카드의 색이 화면 전체로 번집니다. */
(function (root) {
  root.createRing = function (node, { onFront, onPick }) {
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const drum = document.createElement('div');
    drum.className = 'drum';
    node.append(drum);
    let n = 0, angle = -30, speed = 0, target = null, front = -1, held = null, moved = 0, alive = false, idle = 0, last = 0;

    const nearest = () => ((Math.round(-angle / (360 / n)) % n) + n) % n;
    function apply() {
      if (!n) return;
      drum.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(-5deg) rotateY(${angle}deg)`;
      const f = nearest();
      if (f === front) return;
      front = f;
      [...drum.children].forEach((c, i) => c.classList.toggle('front', i === f));
      onFront(f);
    }
    function tick(t) {
      if (!alive) return;
      const dt = Math.min(40, t - last) / 16.7; last = t;
      if (n && held === null) {
        if (target !== null) {
          const d = target - angle;
          angle += d * (1 - Math.pow(0.86, dt));
          if (Math.abs(d) < 0.05) { angle = target; target = null; }
        } else if (Math.abs(speed) > 0.12) {
          angle += speed * dt; speed *= Math.pow(0.95, dt);
          if (Math.abs(speed) <= 0.12) snap(0);
        } else if (!calm && t - idle > 3200) { idle = t; snap(-1); }
      }
      apply();
      requestAnimationFrame(tick);
    }
    function snap(by) {
      const s = 360 / n;
      target = (Math.round((target === null ? angle : target) / s) + by) * s;
      speed = 0;
    }
    const turn = by => { idle = performance.now() + 5000; snap(by); };

    node.onpointerdown = e => {
      held = e.clientX; moved = 0; speed = 0; target = null;
      idle = performance.now() + 5000;
    };
    addEventListener('pointermove', e => {
      if (held === null) return;
      const d = e.clientX - held; held = e.clientX; moved += Math.abs(d);
      speed = d * 0.16; angle += speed;
    });
    const drop = () => { if (held === null) return; held = null; if (Math.abs(speed) <= 0.12) snap(0); };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    node.onkeydown = e => {
      if (e.key === 'ArrowLeft') turn(1); else if (e.key === 'ArrowRight') turn(-1); else return;
      e.preventDefault();
    };

    return {
      add(canvas, label, back) {
        const b = document.createElement('button');
        b.className = 'leaf'; b.setAttribute('aria-label', label);
        const rear = document.createElement('i'); rear.style.background = back;
        b.append(canvas, rear);
        const i = n++;
        b.onclick = () => {
          if (moved > 6) return;
          if (i === front) return onPick(i);
          let d = i - front; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
          turn(-d);
        };
        b.onfocus = () => { if (moved <= 6 && i !== front && b.matches(':focus-visible')) b.onclick(); };
        drum.append(b);
        [...drum.children].forEach((c, k) => { c.style.transform = `rotateY(${k * 360 / n}deg) translateZ(var(--r))`; });
        apply();
      },
      turn,
      run(on) {
        if (on === alive) return;
        alive = on;
        if (on) { last = idle = performance.now(); requestAnimationFrame(tick); }
      }
    };
  };
})(this);
