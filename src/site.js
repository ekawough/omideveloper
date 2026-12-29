// Example tabs on the home page
for (const list of document.querySelectorAll('[role=tablist]')) {
  const tabs = [...list.querySelectorAll('[role=tab]')];
  const pick = (tab, focus) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
    if (focus) tab.focus();
  };
  list.addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) pick(t); });
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(tabs[(to + tabs.length) % tabs.length], true);
  });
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
