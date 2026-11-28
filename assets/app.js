(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* восстановление правленого текста */
  const sheet = document.getElementById('sheet');
  const DOC_KEY = 'opsec-sheet-v1';
  if (sheet) {
    try {
      const saved = localStorage.getItem(DOC_KEY);
      if (saved) {
        sheet.innerHTML = saved;
        sheet.querySelectorAll('.live,.glitch').forEach(el => el.classList.remove('live', 'glitch'));
        sheet.querySelectorAll('.l').forEach(el => el.style.transform = '');
      }
    } catch (e) {}

    let saveTimer = 0;
    sheet.addEventListener('input', () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        try { localStorage.setItem(DOC_KEY, sheet.innerHTML); } catch (e) {}
      }, 350);
    });

    // ссылки внутри редактируемого текста: ctrl/cmd + клик
    sheet.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (a && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        window.open(a.href, '_blank', 'noopener');
      }
    });
  }

  const mark = document.getElementById('mark');
  const letters = mark ? Array.from(mark.querySelectorAll('.l')) : [];
  const win = document.getElementById('win');
  const wBtn = document.getElementById('w');

  /* счётчик побед */
  let wins = 0;
  try { wins = Number(localStorage.getItem('opsec-wins')) || 0; } catch (e) {}

  /* аура идёт за курсором */
  const aura = document.querySelector('.aura');
  if (aura && fine && !reduce) {
    document.body.classList.add('has-aura');
    let tx = innerWidth / 2, ty = innerHeight * 0.45;
    let cx = tx, cy = ty, raf = 0, prev = 0;
    const paint = () => {
      aura.style.setProperty('--mx', cx.toFixed(1) + 'px');
      aura.style.setProperty('--my', cy.toFixed(1) + 'px');
    };
    paint();
    const tick = t => {
      const dt = Math.min(0.05, (t - prev) / 1000 || 0.016);
      prev = t;
      const k = 1 - Math.exp(-11 * dt);
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      paint();
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.4) {
        raf = requestAnimationFrame(tick);
      } else { cx = tx; cy = ty; paint(); raf = 0; }
    };
    addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY;
      if (!raf) { prev = performance.now(); raf = requestAnimationFrame(tick); }
    }, { passive: true });
  }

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
      try { localStorage.setItem('opsec-wins', String(wins)); } catch (e) {}
      if (!reduce) {
        mark.classList.remove('glitch');
        void mark.offsetWidth;
        mark.classList.add('glitch');
      }
      if (wins % 7 === 0) showWin();
    });
  }

  function showWin() {
    if (win && !win.open) win.showModal();
  }

  if (win) {
    win.addEventListener('click', e => { if (e.target === win) win.close(); });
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

  /* ---------- форма флага ---------- */
  const donate = document.getElementById('donate');
  const flagInput = document.getElementById('flag-input');
  const donateNote = document.getElementById('donate-note');
  const FLAGS_KEY = 'opsec-flags';
  const loadFlags = () => {
    try { return JSON.parse(localStorage.getItem(FLAGS_KEY)) || []; } catch (e) { return []; }
  };
  const paintFlags = () => {
    if (!donateNote) return;
    const arr = loadFlags();
    donateNote.textContent = '';
    if (!arr.length) { donateNote.textContent = 'флагов собрано: 0'; return; }
    donateNote.append('флагов собрано: ' + arr.length + ' · последний: ');
    const b = document.createElement('b');
    b.textContent = arr[arr.length - 1];
    donateNote.append(b);
  };
  if (donate) {
    donate.addEventListener('submit', e => {
      e.preventDefault();
      const v = flagInput.value.trim();
      if (!v) return;
      const arr = loadFlags();
      arr.push(v);
      try { localStorage.setItem(FLAGS_KEY, JSON.stringify(arr.slice(-50))); } catch (err) {}
      flagInput.value = '';
      paintFlags();
    });
    paintFlags();
  }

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
