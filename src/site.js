const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Footage plays only while it is on screen, and not at all if the visitor asked for less motion or less data
if (!calm && !navigator.connection?.saveData) {
  const seen = new IntersectionObserver((all) => {
    for (const { target: v, isIntersecting } of all) {
      if (!isIntersecting) { v.pause(); continue; }
      v.muted = true;
      if (!v.src) v.src = v.dataset.src;
      v.play().then(() => v.classList.add('on'), () => {});
    }
  }, { rootMargin: '10% 0px' });
  for (const v of document.querySelectorAll('.film video')) seen.observe(v);
}

// Demo: captions appear a word at a time, then the line is marked and moves into the notes
for (const box of document.querySelectorAll('[data-stage]')) {
  const acts = [...box.querySelectorAll('[data-act]')];
  const tabs = [...box.querySelectorAll('[data-job]')];
  const hold = box.querySelector('[data-hold]');
  let run = 0; let timer; let wake; let paused = false; let playing = false; let touched = false;
  const face = { Pause: 'M6 4h4v16H6zM14 4h4v16h-4z', Resume: 'M7 4l13 8-13 8z', 'Play again': 'M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z' };
  const label = (word) => { hold.setAttribute('aria-label', `${word === 'Play again' ? word : `${word} the example`}`); hold.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${face[word]}"/></svg>`; };
  const gone = () => !box.isConnected;
  const wait = async (ms) => {
    for (let left = ms; left > 0; left -= 100) {
      await new Promise((r) => { wake = r; timer = setTimeout(r, Math.min(left, 100)); });
      while (paused && !gone()) await new Promise((r) => setTimeout(r, 120));
    }
  };
  for (const act of acts) {
    act.classList.add('live');
    for (const sub of act.querySelectorAll('.sub')) sub.innerHTML = sub.textContent.split(' ').map((w) => `<i>${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</i>`).join(' ');
  }
  const linesOf = (act) => [...act.querySelectorAll('.cap li')];
  const notesOf = (act) => [...act.querySelectorAll('.paper li')];
  const only = (act, line) => { for (const l of linesOf(act)) l.classList.toggle('now', l === line); };
  const fly = (line, note) => {
    if (calm) return;
    const from = line.querySelector('.sub').getBoundingClientRect();
    const to = note.getBoundingClientRect();
    const ghost = document.createElement('span');
    ghost.className = 'flyer'; ghost.textContent = line.querySelector('.sub').textContent; ghost.setAttribute('aria-hidden', 'true');
    ghost.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px`;
    document.body.append(ghost);
    ghost.animate([
      { transform: 'none', opacity: 1 },
      { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${Math.min(1, to.width / from.width) * 0.75})`, opacity: 0.2 },
    ], { duration: 620, easing: 'cubic-bezier(.3,.1,.2,1)' }).onfinish = () => ghost.remove();
  };
  const finish = (act) => {
    run += 1; clearTimeout(timer); wake?.(); playing = false; paused = false;
    act.classList.add('done');
    for (const n of notesOf(act)) n.classList.add('in');
    for (const w of act.querySelectorAll('.sub i')) w.classList.add('in');
    const last = linesOf(act).at(-1);
    only(act, last);
    label('Play again');
  };
  const play = async (act) => {
    const me = ++run; clearTimeout(timer); wake?.();
    paused = false; playing = true; label('Pause');
    act.classList.remove('done');
    for (const el of act.querySelectorAll('.in,.heard,.from')) el.classList.remove('in', 'heard', 'from');
    const notes = notesOf(act);
    only(act, null);
    await wait(500);
    for (const line of linesOf(act)) {
      if (me !== run || gone()) return;
      only(act, line);
      for (const w of line.querySelectorAll('i')) { if (me !== run || gone()) return; w.classList.add('in'); await wait(120); }
      await wait(650);
      if (me !== run || gone()) return;
      const i = +line.dataset.line;
      const due = notes.filter((n) => Math.max(...n.dataset.from.split(' ').map(Number)) === i);
      if (due.length) {
        line.classList.add('heard');
        await wait(420);
        for (const n of due) { if (me !== run || gone()) return; fly(line, n); await wait(calm ? 0 : 420); n.classList.add('in'); }
        await wait(500);
      }
    }
    if (me === run && !gone()) finish(act);
  };
  const current = () => acts.find((a) => !a.hidden);
  hold.hidden = false;
  hold.addEventListener('click', () => {
    if (!playing) return play(current());
    paused = !paused; label(paused ? 'Resume' : 'Pause');
  });
  for (const t of tabs) t.addEventListener('click', () => {
    touched = true;
    for (const x of tabs) x.setAttribute('aria-pressed', x === t);
    for (const a of acts) a.hidden = a.dataset.act !== t.dataset.job;
    for (const f of box.querySelectorAll('.film')) f.hidden = f.dataset.film !== t.dataset.job;
    calm ? finish(current()) : play(current());
  });
  for (const act of acts) for (const n of notesOf(act)) n.querySelector('button').addEventListener('click', () => {
    finish(act);
    const from = n.dataset.from.split(' ').map(Number);
    for (const x of notesOf(act)) x.classList.toggle('from', x === n);
    for (const l of linesOf(act)) { const hit = from.includes(+l.dataset.line); l.classList.toggle('now', hit); l.classList.toggle('heard', hit); }
  });
  if (calm) finish(current());
  else {
    const start = new IntersectionObserver(([e]) => { if (e.isIntersecting) { start.disconnect(); if (!touched) play(current()); } }, { threshold: 0.15 });
    start.observe(box);
  }
}

// Tesla demo: a pretend car that follows the real app's rules and gives its real replies
for (const demo of document.querySelectorAll('[data-car]')) {
  const grammar = JSON.parse(demo.querySelector('[type="application/json"]').textContent);
  const voice = teslaVoice(grammar);
  const get = (s) => demo.querySelector(s);
  const car = { locked: false, climate: false, temp: 70, limit: 70, port: false, charging: false, windows: false, frunk: false, trunk: false, sentry: false };
  let waiting = false; // "Hey Tesla." on its own, so the command comes next
  const rows = () => ({
    doors: car.locked ? 'Locked' : 'Unlocked',
    climate: car.climate ? `On, ${car.temp}\u00b0` : 'Off',
    battery: car.charging ? '76%, charging' : '76%',
    limit: `${car.limit}%`,
    open: [car.frunk && 'Frunk', car.trunk && 'Trunk', car.windows && 'Windows', car.port && 'Charge port'].filter(Boolean).join(', ') || 'Nothing',
    sentry: car.sentry ? 'On' : 'Off',
  });
  const status = () => {
    const open = [car.trunk && 'trunk', car.frunk && 'frunk', car.windows && 'a window'].filter(Boolean);
    return [`Battery is at 76 percent, about 228 miles${car.charging ? ', and charging' : ''}`, `The car is ${car.locked ? 'locked' : 'unlocked'}`, ...(open.length ? [`Open: ${open.join(', ')}`] : [])].join('. ');
  };
  const run = {
    lock() { car.locked = true; }, unlock() { car.locked = false; }, trunk() { car.trunk = !car.trunk; }, frunk() { car.frunk = true; },
    climate_on() { car.climate = true; }, climate_off() { car.climate = false; }, set_temp(v) { car.temp = v; car.climate = true; },
    defrost() { car.climate = true; }, seat_heat_on() { car.climate = true; },
    charge_start() { if (!car.port) return 'The car says it is not plugged in'; car.charging = true; },
    charge_stop() { car.charging = false; }, charge_limit(v) { car.limit = v; },
    charge_port_open() { car.port = true; }, charge_port_close() { car.port = false; car.charging = false; },
    windows_vent() { car.windows = true; }, windows_close() { car.windows = false; }, sentry_on() { car.sentry = true; }, sentry_off() { car.sentry = false; },
  };
  const say = (text) => {
    const heard = voice.parse(text);
    const acts = !heard.wake && waiting ? voice.parseCommand(text) : heard.actions;
    waiting = heard.open;
    const out = [];
    for (const { name, value } of acts) {
      if (name === 'status') { out.push(status()); continue; }
      const refused = run[name]?.(value);
      if (refused) { out.push(refused); break; }
      out.push(grammar.commands[name].done.replace('%d', value));
    }
    const ignored = heard.open ? 'Tesla Connect is listening. Say a command.'
      : heard.wake ? 'Nothing happens. The app only acts on commands it knows.'
        : /tesla/i.test(text) ? 'Nothing happens. That was talk about the car, not a command to it.'
          : 'Nothing happens. Start with \u201cTesla\u201d or \u201cHey Tesla.\u201d';
    get('[data-you]').textContent = text;
    get('[data-reply]').textContent = out.length ? `${out.join('. ')}.` : ignored;
    get('[data-from]').textContent = out.length ? 'Tesla Connect' : 'What the app does';
    for (const el of demo.querySelectorAll('.talkback .sub')) if (!calm) el.animate([{ opacity: 0, transform: 'translateY(.4rem)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: el.classList.contains('reply') ? 260 : 0, fill: 'backwards', easing: 'ease-out' });
    for (const [k, v] of Object.entries(rows())) {
      const dd = get(`[data-row=${k}]`);
      dd.classList.toggle('new', dd.textContent !== v);
      dd.textContent = v;
    }
  };
  for (const b of demo.querySelectorAll('[data-say]')) b.addEventListener('click', () => say(b.dataset.say));
  get('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.elements.command;
    if (input.value.trim()) say(input.value.trim());
    input.select();
  });
  for (const el of demo.querySelectorAll('[data-live]')) el.hidden = false;
}

// Copy buttons
document.addEventListener('click', async (e) => {
  const button = e.target.closest('[data-copy]');
  if (!button) return;
  const source = document.getElementById(button.dataset.copy);
  let ok = true;
  try {
    await navigator.clipboard.writeText(source.value);
  } catch {
    source.hidden = false;
    source.select();
    ok = document.execCommand('copy');
    source.hidden = true;
    button.focus();
  }
  button.textContent = ok ? 'Copied. Paste it into Omi.' : 'Couldn’t copy. Open the app page.';
  setTimeout(() => { button.textContent = 'Copy the prompt'; }, 4000);
});

// Count taps on buy links: page and spot only, nothing about the visitor
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[data-spot]');
  if (link) navigator.sendBeacon?.('/api/click', JSON.stringify({ page: document.body.dataset.page, spot: link.dataset.spot }));
});

// Email sign-up
for (const form of document.querySelectorAll('form.signup')) {
  const result = form.querySelector('[data-result]');
  const say = (text, cls) => { result.textContent = text; result.className = `fine ${cls}`; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = form.elements.email;
    if (!input.value.trim() || !input.checkValidity()) {
      say('Enter an email address, like name@example.com.', 'bad');
      return input.focus();
    }
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: input.value, company: form.elements.company.value }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      form.reset();
      say('You’re on the list.', 'good');
    } catch {
      say('That didn’t save. Try again in a few minutes.', 'bad');
    }
    button.disabled = false;
  });
}
