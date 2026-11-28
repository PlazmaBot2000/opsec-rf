(() => {
  'use strict';

  const W = 640, H = 360;
  const LANES = [116, 244, 396, 524];
  const COOP_Y = 44;
  const CATCH_Y = 286;
  const FLOOR_Y = 322;

  const cv = document.getElementById('cv');
  const ctx = cv.getContext('2d');
  const ov = document.getElementById('ov');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const INK = '#cfe0c2';
  const EGG = '#f6f7ea';
  const RED = '#d34a33';
  const BUSH = '#2f4030';

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();

  const state = {
    run: false,
    over: false,
    score: 0,
    lives: 3,
    eggs: [],
    lane: 1,
    x: LANES[1],
    spawn: 0.5,
    t: 0,
    flash: 0,
    shake: 0
  };

  /* ---------- helpers ---------- */
  function eggPath(x, y, r) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.78, r, 0, 0, Math.PI * 2);
  }

  function drawEgg(x, y, r, filled) {
    eggPath(x, y, r);
    ctx.fillStyle = filled ? EGG : 'rgba(244,242,230,.35)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }

  function drawCoop(x) {
    // домик
    ctx.fillStyle = '#cfdcc4';
    ctx.beginPath();
    ctx.moveTo(x - 26, COOP_Y + 10);
    ctx.lineTo(x, COOP_Y - 14);
    ctx.lineTo(x + 26, COOP_Y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 18, COOP_Y + 10, 36, 34);
    // дверца
    ctx.fillStyle = '#161d17';
    ctx.beginPath();
    ctx.ellipse(x, COOP_Y + 30, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // курица
    ctx.fillStyle = EGG;
    ctx.beginPath();
    ctx.ellipse(x, COOP_Y + 24, 9, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 7, COOP_Y + 15, 6, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // гребешок
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(x + 6, COOP_Y + 9, 2.4, 0, Math.PI * 2);
    ctx.arc(x + 10, COOP_Y + 9, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // клюв
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.moveTo(x + 13, COOP_Y + 15);
    ctx.lineTo(x + 18, COOP_Y + 16.5);
    ctx.lineTo(x + 13, COOP_Y + 18);
    ctx.closePath();
    ctx.fill();
    // глаз
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x + 8, COOP_Y + 14, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHare() {
    // заяц на перекладине
    const x = W / 2, y = 34;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 66, y + 6);
    ctx.lineTo(x + 66, y + 6);
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(x, y - 2, 15, 11, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // уши
    ctx.beginPath();
    ctx.ellipse(x + 8, y - 22, 4, 12, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 16, y - 20, 4, 11, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // лапы
    ctx.fillRect(x - 12, y + 6, 5, 10);
    ctx.fillRect(x + 6, y + 6, 5, 10);
    // глаз
    ctx.fillStyle = '#161d17';
    ctx.beginPath();
    ctx.arc(x + 3, y - 4, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawWolf(x) {
    const by = FLOOR_Y;
    ctx.save();
    ctx.translate(x, 0);

    // хвост
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(26, by - 44);
    ctx.quadraticCurveTo(58, by - 58, 46, by - 18);
    ctx.quadraticCurveTo(38, by - 36, 24, by - 32);
    ctx.fill();

    // ноги
    ctx.fillRect(-16, by - 30, 7, 30);
    ctx.fillRect(8, by - 30, 7, 30);
    ctx.beginPath();
    ctx.ellipse(-12, by, 9, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(12, by, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // тело
    ctx.beginPath();
    ctx.ellipse(0, by - 62, 22, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // голова
    ctx.beginPath();
    ctx.ellipse(-2, by - 100, 17, 15, -0.1, 0, Math.PI * 2);
    ctx.fill();
    // уши
    ctx.beginPath();
    ctx.moveTo(-14, by - 110);
    ctx.lineTo(-8, by - 130);
    ctx.lineTo(0, by - 112);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, by - 112);
    ctx.lineTo(12, by - 130);
    ctx.lineTo(16, by - 106);
    ctx.closePath();
    ctx.fill();
    // морда
    ctx.beginPath();
    ctx.moveTo(-14, by - 100);
    ctx.quadraticCurveTo(-34, by - 96, -32, by - 88);
    ctx.quadraticCurveTo(-24, by - 84, -10, by - 90);
    ctx.fill();
    // глаз
    ctx.fillStyle = '#161d17';
    ctx.beginPath();
    ctx.arc(-4, by - 104, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // лапы с корзиной
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, by - 70); ctx.lineTo(-34, by - 54);
    ctx.moveTo(14, by - 70); ctx.lineTo(34, by - 54);
    ctx.stroke();

    // корзина
    ctx.fillStyle = '#161d17';
    ctx.beginPath();
    ctx.moveTo(-44, by - 56);
    ctx.lineTo(44, by - 56);
    ctx.lineTo(34, by - 22);
    ctx.lineTo(-34, by - 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-30, by - 50); ctx.lineTo(-24, by - 26);
    ctx.moveTo(-10, by - 42); ctx.lineTo(-8, by - 26);
    ctx.moveTo(10, by - 42); ctx.lineTo(8, by - 26);
    ctx.moveTo(30, by - 50); ctx.lineTo(24, by - 26);
    ctx.stroke();
    // ручка
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, by - 56, 20, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawGrass() {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 70;
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y + 8);
      ctx.lineTo(x + 3, FLOOR_Y - 2);
      ctx.moveTo(x + 8, FLOOR_Y + 8);
      ctx.lineTo(x + 10, FLOOR_Y - 4);
      ctx.stroke();
    }
    ctx.fillStyle = BUSH;
    for (let i = 0; i < 6; i++) {
      const x = 70 + i * 100;
      ctx.beginPath();
      ctx.ellipse(x, FLOOR_Y + 12, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHud() {
    ctx.fillStyle = INK;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(String(state.score).padStart(2, '0'), W - 26, 34);
    ctx.textAlign = 'left';

    // жизни — яйца
    for (let i = 0; i < 3; i++) {
      drawEgg(30 + i * 22, 28, 7, i < state.lives);
    }
  }

  function draw() {
    ctx.save();
    if (state.shake > 0 && !reduce) {
      ctx.translate((Math.random() - 0.5) * 6 * state.shake, (Math.random() - 0.5) * 4 * state.shake);
    }

    // ЖК-фон
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1a221a');
    g.addColorStop(0.55, '#151c16');
    g.addColorStop(1, '#10160f');
    ctx.fillStyle = g;
    ctx.fillRect(-10, -10, W + 20, H + 20);

    // сетка
    ctx.strokeStyle = 'rgba(207,224,194,.055)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    drawHare();
    LANES.forEach(drawCoop);
    drawGrass();

    // дорожки
    ctx.strokeStyle = 'rgba(207,224,194,.16)';
    ctx.setLineDash([4, 8]);
    LANES.forEach(x => {
      ctx.beginPath();
      ctx.moveTo(x, COOP_Y + 44);
      ctx.lineTo(x, CATCH_Y);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    for (const e of state.eggs) drawEgg(e.x, e.y, 12, true);

    drawWolf(state.x);

    if (state.flash > 0) {
      ctx.globalAlpha = state.flash * 0.7;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(state.x, CATCH_Y - 6, 52 + (1 - state.flash) * 14, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  /* ---------- game ---------- */
  function paintLives() {}

  function reset() {
    state.score = 0;
    state.lives = 3;
    state.eggs = [];
    state.lane = 1;
    state.x = LANES[1];
    state.spawn = 0.45;
    state.t = 0;
    state.over = false;
    state.run = true;
    state.flash = 0;
    ov.hidden = true;
  }

  function finish() {
    state.run = false;
    state.over = true;
    ov.hidden = false;
    ov.querySelector('.ov-t').textContent = 'ну, погоди!';
    ov.querySelector('.ov-s').textContent =
      state.score > 0 ? `поймал ${state.score}. волк недоволен.` : 'ни одного яйца. позор.';
    ov.querySelector('.ov-b').textContent = 'тапни, чтобы ещё раз';
  }

  function spawnEgg() {
    const lane = Math.floor(Math.random() * 4);
    state.eggs.push({
      lane,
      x: LANES[lane],
      y: COOP_Y + 48,
      vy: Math.min(250, 118 + state.score * 6),
      rot: (Math.random() - 0.5) * 0.3
    });
  }

  function update(dt) {
    state.t += dt;
    state.flash = Math.max(0, state.flash - dt * 3);
    state.shake = Math.max(0, state.shake - dt * 2.6);

    if (!state.run) return;

    state.x += (LANES[state.lane] - state.x) * Math.min(1, dt * 15);

    state.spawn -= dt;
    if (state.spawn <= 0) {
      spawnEgg();
      state.spawn = Math.max(0.38, 0.9 - state.score * 0.02);
    }

    for (const e of state.eggs) {
      e.y += e.vy * dt;
      if (e.y >= CATCH_Y - 4) {
        if (e.lane === state.lane) {
          e.dead = true;
          state.score++;
          state.flash = 1;
        } else if (e.y > FLOOR_Y + 14) {
          e.dead = true;
          state.lives--;
          state.shake = 1;
          if (state.lives <= 0) finish();
        }
      }
      if (e.y > H + 40) e.dead = true;
    }
    state.eggs = state.eggs.filter(e => !e.dead);
  }

  let last = performance.now();
  function frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    setTimeout(frame, 16);
  }

  /* ---------- input ---------- */
  function setLane(i, btn) {
    state.lane = Math.max(0, Math.min(3, i));
    if (!state.run) reset();
    if (btn) {
      btn.classList.add('hit');
      setTimeout(() => btn.classList.remove('hit'), 110);
    }
  }

  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setLane(Number(btn.dataset.lane), btn);
    });
  });

  addEventListener('keydown', e => {
    const map = { '1': 0, '2': 1, '3': 2, '4': 3 };
    if (e.key in map) setLane(map[e.key]);
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ф') setLane(state.lane - 1);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'в') setLane(state.lane + 1);
    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      if (!state.run) reset();
    }
  });

  ov.addEventListener('click', () => reset());
  cv.addEventListener('pointerdown', e => {
    if (!state.run) return reset();
    const r = cv.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    let best = 0, dist = Infinity;
    LANES.forEach((lx, i) => {
      const d = Math.abs(lx - x);
      if (d < dist) { dist = d; best = i; }
    });
    setLane(best);
  });

  /* ---------- мелочи ---------- */
  const flag = document.getElementById('flag');
  const toast = document.getElementById('toast');
  let toastTimer = 0;
  flag.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('DHCP{idor}');
      toast.textContent = 'флаг скопирован. не говори никому.';
    } catch {
      toast.textContent = 'DHCP{idor} — скопируй руками.';
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  });

  window.__opsec = state;
  frame();
})();
