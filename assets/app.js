(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const mark = document.getElementById('mark');
  const letters = mark ? Array.from(mark.querySelectorAll('.l')) : [];
  const winsEl = document.getElementById('wins');
  const winsBox = document.getElementById('winsBox');
  const win = document.getElementById('win');
  const wBtn = document.getElementById('w');

  /* счётчик побед */
  let wins = 0;
  try { wins = Number(localStorage.getItem('opsec-wins')) || 0; } catch (e) {}
  const paint = () => { if (winsEl) winsEl.textContent = String(wins); };
  paint();

  /* буквы разбегаются под курсором */
  const rnd = n => (Math.random() * 2 - 1) * n;
  if (mark && fine && !reduce) {
    mark.addEventListener('pointerenter', () => {
      letters.forEach(l => {
        l.style.transform =
          `translate(${rnd(2.5).toFixed(1)}px, ${rnd(3).toFixed(1)}px) rotate(${rnd(5).toFixed(1)}deg)`;
      });
    });
    mark.addEventListener('pointerleave', () => {
      letters.forEach(l => { l.style.transform = ''; });
    });
  }

  /* клик: глитч, +1 победа, каждые 7 — победа */
  if (mark) {
    mark.addEventListener('click', () => {
      wins += 1;
      paint();
      try { localStorage.setItem('opsec-wins', String(wins)); } catch (e) {}
      if (winsBox) {
        winsBox.classList.remove('pop');
        void winsBox.offsetWidth;
        winsBox.classList.add('pop');
      }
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
