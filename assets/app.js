(() => {
  const clock = document.getElementById('clock');
  const fmt = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    hour: '2-digit', minute: '2-digit',
    hour12: false
  });
  const tick = () => { if (clock) clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 20000);

  const btn = document.getElementById('check');
  const out = document.getElementById('out');
  if (!btn || !out) return;

  const reports = [
    ['> ./opsec --check', '[ ok ] ты не бот', '[ ok ] но это не точно'],
    ['> ./opsec --check', '[ !! ] победа не найдена', '[ ok ] зато дети в безопасности'],
    ['> ./opsec --check', '[ ok ] опсек на месте', '[ !! ] терминал выключен'],
    ['> ./opsec --check', '[ ok ] всё хорошо', '[ ok ] ничего не делает']
  ];

  let n = 0;
  btn.addEventListener('click', () => {
    const lines = reports[n++ % reports.length];
    out.replaceChildren();
    lines.forEach((line, i) => {
      const el = document.createElement('div');
      el.className = line.startsWith('[ ok ]') ? 'ok' : line.startsWith('[ !! ]') ? 'bad' : '';
      el.style.animationDelay = (i * 90) + 'ms';
      el.textContent = line;
      out.appendChild(el);
    });
  });
})();
