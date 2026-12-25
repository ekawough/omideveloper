// The Tesla sign-in sends people back here with ?status=...&uid=...&vehicle=...&msg=...
const q = new URLSearchParams(location.search);
const box = document.querySelector('[data-tesla]');
const uid = q.get('uid');
const status = q.get('status');
const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text, ...props });
const connect = (label) => el('a', label, { className: 'btn', href: `https://connect.omideveloper.com/auth/tesla?uid=${encodeURIComponent(uid)}` });
const show = (title, text, link) => {
  const acts = el('div', '', { className: 'acts' });
  if (link) acts.append(link);
  box.replaceChildren(el('h1', title), el('p', text, { className: 'lead' }), acts);
};
if (status === 'success') show(`${q.get('vehicle') || 'Your Tesla'} is connected`, 'Say “Tesla” and a command, like “Tesla, open the trunk.”');
else if (status === 'error') show('Your Tesla didn’t connect', q.get('msg') || 'Tesla didn’t finish the sign-in.', uid && connect('Try again'));
else if (uid) show('Connect your Tesla', 'You’ll sign in on Tesla’s site and choose what to allow. We never see your Tesla password.', connect('Connect your Tesla'));
