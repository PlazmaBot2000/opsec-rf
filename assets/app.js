(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* чистим возможные старые сохранения */
  try {
    ['opsec-sheet-v1', 'opsec-wins', 'opsec-flags', 'opsec-eggs']
      .forEach(k => localStorage.removeItem(k));
  } catch (e) {}

  /* правка текста — только в рамках страницы, без сохранения */
  const sheet = document.getElementById('sheet');
  if (sheet) {
    sheet.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a) return;
      e.preventDefault();
      window.open(a.href, '_blank', 'noopener');
    });
  }

  /* курсор ввода сразу после «опсек.рф» (только на десктопе) */
  if (sheet && fine && !reduce) {
    setTimeout(() => {
      const h1 = sheet.querySelector('h1');
      if (!h1) return;
      sheet.focus({ preventScroll: true });
      const range = document.createRange();
      range.selectNodeContents(h1);
      range.collapse(false);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }, 420);
  }

  const mark = document.getElementById('mark');
  const letters = mark ? Array.from(mark.querySelectorAll('.l')) : [];
  const win = document.getElementById('win');
  const wBtn = document.getElementById('w');

  /* счётчик побед */
  let wins = 0;

  /* буквы отталкиваются от курсора */
  if (mark && fine && !reduce) {
    let rects = [], px = 0, py = 0;
    const measure = () => { rects = letters.map(l => l.getBoundingClientRect()); };
    const apply = () => {
      letters.forEach((l, i) => {
        const r = rects[i];
        if (!r) return;
        const dx = r.left + r.width / 2 - px;
        const dy = r.top + r.height / 2 - py;
        const d = Math.hypot(dx, dy);
        const R = 150;
        if (d > R || d === 0) { l.style.transform = ''; return; }
        const f = (1 - d / R) * 8;
        l.style.transform =
          `translate(${(dx / d * f * 0.18).toFixed(1)}px, ${(-f).toFixed(1)}px)`;
      });
    };
    mark.addEventListener('pointerenter', () => { measure(); mark.classList.add('live'); });
    mark.addEventListener('pointerleave', () => {
      mark.classList.remove('live');
      letters.forEach(l => { l.style.transform = ''; });
    });
    mark.addEventListener('pointermove', e => {
      px = e.clientX; py = e.clientY;
      apply();
    }, { passive: true });
    addEventListener('resize', measure, { passive: true });
  }

  /* клик: глитч, +1 победа, каждые 7 — победа */
  if (mark) {
    mark.addEventListener('click', () => {
      wins += 1;
      if (!reduce) {
        mark.classList.remove('glitch');
        void mark.offsetWidth;
        mark.classList.add('glitch');
      }
      if (wins % 7 === 0) showWin();
    });
  }

  if (win) win.addEventListener('cancel', e => e.preventDefault());

  function showWin() {
    if (win && !win.open) win.showModal();
  }

  /* w → ww → www */
  const forms = ['w', 'ww', 'www'];
  const wLetter = wBtn && wBtn.querySelector('.wletter');
  let wi = 0;
  if (wBtn && wLetter) {
    wBtn.addEventListener('click', () => {
      wi = (wi + 1) % forms.length;
      wLetter.textContent = forms[wi];
    });
  }


  /* ---------- w с клавиатуры: искры и победа ---------- */
  let wPress = 0;
  const sparks = [];

  function spawnSpark(x, y) {
    if (reduce || document.hidden) return;
    if (sparks.length > 14) { const old = sparks.shift(); old.remove(); }
    const el = document.createElement('span');
    el.className = 'spark';
    el.textContent = 'w';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.setProperty('--dx', (Math.random() * 90 - 45).toFixed(0) + 'px');
    el.style.setProperty('--rot', (Math.random() * 40 - 20).toFixed(0) + 'deg');
    el.style.fontSize = (12 + Math.random() * 10).toFixed(0) + 'px';
    document.body.appendChild(el);
    sparks.push(el);
    el.addEventListener('animationend', () => {
      el.remove();
      const i = sparks.indexOf(el);
      if (i > -1) sparks.splice(i, 1);
    });
  }

  addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'w' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (win && win.open) return;
    wPress += 1;
    const r = wBtn ? wBtn.getBoundingClientRect() : null;
    spawnSpark(
      r ? r.left + r.width / 2 : innerWidth / 2,
      r ? r.top + r.height / 2 : innerHeight / 2
    );
    if (wPress % 7 === 0) showWin();
  });

  /* пасхалка закрывается только кнопкой */
  addEventListener('keydown', e => {
    if (win && win.open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* konami */
  const seq = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let ki = 0;
  addEventListener('keydown', e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === seq[ki]) {
      ki += 1;
      if (ki === seq.length) { ki = 0; showWin(); }
    } else {
      ki = key === seq[0] ? 1 : 0;
    }
  });
})();
