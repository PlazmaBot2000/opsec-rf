(() => {
  const clock = document.getElementById('clock');
  const fmt = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false
  });
  const tick = () => { if (clock) clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 1000);

  const term = document.getElementById('term');
  if (!term) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  const lines = [
    { text: '$ cat /etc/motd', cls: 'cmd' },
    { text: 'Россия. Путин. Победа.', cls: 'out' },
    { text: '' },
    { text: '$ ./opsec --status', cls: 'cmd' },
    { text: '[ ok ] ', cls: 'ok', rest: 'теневая сборная www' },
    { text: '[ ok ] ', cls: 'ok', rest: 'larp spoofing: on' },
    { text: '[ ok ] ', cls: 'ok', rest: 'дети: в безопасности' },
    { text: '' },
    { text: '$ ', cls: 'cmd', caret: true }
  ];

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  async function type() {
    term.textContent = '';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const span = document.createElement('span');
      if (line.cls) span.className = line.cls;
      term.appendChild(span);

      if (line.caret) {
        span.textContent = line.text;
        const caret = document.createElement('span');
        caret.className = 'caret';
        caret.setAttribute('aria-hidden', 'true');
        span.appendChild(caret);
        break;
      }

      for (const ch of line.text) {
        span.textContent += ch;
        await sleep(ch === ' ' ? 12 : 19);
      }
      if (line.rest) {
        const rest = document.createElement('span');
        rest.className = 'out';
        span.after(rest);
        for (const ch of line.rest) {
          rest.textContent += ch;
          await sleep(13);
        }
      }
      term.appendChild(document.createTextNode('\n'));
      await sleep(140);
    }
  }

  // start after the hero entrance has begun
  setTimeout(type, 550);
})();
