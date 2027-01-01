// Finds car commands in a sentence. The rules come from content/tesla-voice.json, which is
// exported from the real app (omi-connect-tesla, internal/voice). This mirrors its Parse function,
// and `npm run check` compares the two on the app's own test sentences.
const teslaVoice = (g) => {
  const [wake, junk, lead, end, join] = [g.wake, g.junk, g.lead, g.end, g.join].map((s, i) => new RegExp(s, i < 2 ? 'g' : ''));
  const rules = g.rules.map((r) => [r.name, new RegExp(r.re)]);
  const swaps = [['a.c.', 'ac'], ['a/c', 'ac'], ['\u2019', ''], ["'", ''], ['-', ' '], ['\u00b0', ' degrees'], ['%', ' percent']];
  const normalize = (s) => swaps.reduce((t, [a, b]) => t.replaceAll(a, b), s.toLowerCase()).replace(junk, ' ').replace(/\s+/g, ' ').trim();
  const matchOne = (s) => {
    let best = null;
    for (const [name, re] of rules) {
      const m = re.exec(s);
      if (!m || m[0].length <= (best?.n ?? 0)) continue;
      const value = m.slice(1).filter(Boolean).map(Number).pop();
      const { min, max } = g.commands[name];
      if (max && !(value >= min && value <= max)) continue;
      best = { n: m[0].length, act: value === undefined ? { name } : { name, value } };
    }
    return best;
  };
  const commands = (s) => {
    const out = [];
    while (out.length < 4) {
      for (let t; (t = s.replace(lead, '')) !== s;) s = t;
      const hit = matchOne(s);
      if (!hit) return out;
      s = s.slice(hit.n);
      if (end.test(s)) return [...out, hit.act];
      const j = join.exec(s);
      if (!j?.[0]) return out;
      out.push(hit.act);
      s = s.slice(j[0].length);
    }
    return out;
  };
  return {
    parse(text) {
      const s = normalize(text);
      const heard = { wake: false, open: false, actions: [] };
      for (const m of s.matchAll(wake)) {
        heard.wake = true;
        const rest = s.slice(m.index + m[0].length);
        heard.open = !rest.replace(/[ .,!?]/g, '');
        if (!heard.open) heard.actions.push(...commands(rest));
      }
      heard.actions = heard.actions.slice(0, 4);
      return heard;
    },
    parseCommand: (text) => commands(normalize(text)),
  };
};
