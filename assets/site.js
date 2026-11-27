/* xayna.dev, shared script: mode toggle, theme palette, mobile menu, image slots, polaroid stack */
{
  const root = document.documentElement;
  const tc = document.getElementById('tc');
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const paintMeta = () => { if (tc) tc.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim()); };

  /* light / dark */
  const modeBtn = document.getElementById('mode');
  const mode = () => { const t = root.getAttribute('data-theme'); return (t === 'dark' || t === 'light') ? t : (mq.matches ? 'dark' : 'light'); };
  const labelMode = () => { if (modeBtn) modeBtn.setAttribute('aria-label', mode() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); };
  if (modeBtn) modeBtn.addEventListener('click', () => {
    const next = mode() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); save('theme', next); labelMode(); paintMeta();
  });
  if (mq.addEventListener) mq.addEventListener('change', () => { labelMode(); paintMeta(); });

  /* accents + themes */
  const pal = document.querySelector('.pal');
  const paintBtn = document.getElementById('paint');
  const accentBtns = document.querySelectorAll('button[data-accent]');
  const lookBtns = document.querySelectorAll('button[data-look]');
  const cur = (attr, dflt) => root.getAttribute(attr) || dflt;
  const mark = () => {
    accentBtns.forEach(s => s.setAttribute('aria-checked', String(s.dataset.accent === cur('data-accent', 'ocean'))));
    lookBtns.forEach(s => s.setAttribute('aria-checked', String(s.dataset.look === cur('data-look', 'default'))));
  };
  const closePal = () => { if (pal) { pal.classList.remove('open'); paintBtn.setAttribute('aria-expanded', 'false'); } };
  const pick = (attr, val, dflt, key) => {
    if (val === dflt) root.removeAttribute(attr); else root.setAttribute(attr, val);
    save(key, val); mark(); labelMode(); paintMeta();
  };
  accentBtns.forEach(s => s.addEventListener('click', e => { e.stopPropagation(); pick('data-accent', s.dataset.accent, 'ocean', 'accent'); }));
  // each theme comes with a matching accent; people can still pick another afterwards
  const pairs = { midnight:'stars', lavender:'periwinkle', rose:'rose', blush:'rose', pearl:'lilac', sky:'sky', sage:'sage', void:'forest' };
  lookBtns.forEach(s => s.addEventListener('click', e => {
    e.stopPropagation();
    const look = s.dataset.look;
    pick('data-look', look, 'default', 'look');
    if (pairs[look]) pick('data-accent', pairs[look], 'ocean', 'accent');
  }));
  if (pal) {
    paintBtn.addEventListener('click', e => {
      e.stopPropagation();
      const open = !pal.classList.contains('open');
      pal.classList.toggle('open', open); paintBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', e => { if (!pal.contains(e.target)) closePal(); });
    const red = pal.querySelector('.light.red'); if (red) red.addEventListener('click', e => { e.stopPropagation(); closePal(); paintBtn.focus(); });
  }
  mark();

  /* mobile menu */
  const menuBtn = document.getElementById('menu');
  const sheet = document.getElementById('sheet');
  const setMenu = open => {
    if (!menuBtn) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.classList.toggle('open', open);
    sheet.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('locked', open);
  };
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closePal(); } });
  window.matchMedia('(min-width: 721px)').addEventListener?.('change', ev => { if (ev.matches) setMenu(false); });

  /* image slots: show the photo once its file exists, otherwise keep the tinted placeholder */
  document.querySelectorAll('.ph img, .shot img, .banner img, .pfp img').forEach(img => {
    const gone = () => { if (img.parentNode) img.parentNode.removeChild(img); };
    if (img.complete) { if (!img.naturalWidth) gone(); } else img.addEventListener('error', gone);
  });

  /* polaroid stack: tap the top one and it slides to the back */
  const stack = document.querySelector('.stack');
  if (stack) {
    const cards = [...stack.querySelectorAll('.pola')];
    const poses = [['0px','0px','-1.5deg'], ['10px','8px','2.5deg'], ['-12px','14px','-4deg'], ['6px','20px','4deg']];
    let order = cards.slice(); // order[0] is on top
    const lay = () => order.forEach((c, i) => {
      const p = poses[i] || poses[poses.length - 1];
      c.style.setProperty('--x', p[0]); c.style.setProperty('--y', p[1]); c.style.setProperty('--r', p[2]);
      c.style.zIndex = String(order.length - i);
      c.setAttribute('aria-hidden', String(i !== 0));
      c.classList.toggle('deep', i > 3);
    });
    let busy = false;
    const next = () => {
      if (busy) return; busy = true;
      const top = order[0];
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      top.classList.add('out');
      setTimeout(() => {
        order = order.slice(1).concat(top);
        top.style.transition = 'none'; lay(); top.classList.remove('out');
        void top.offsetWidth; top.style.transition = '';
        busy = false;
      }, still ? 0 : 380);
    };
    lay();
    stack.addEventListener('click', next);
    const nb = document.getElementById('next');
    if (nb) nb.addEventListener('click', next);
  }

  labelMode(); paintMeta();
}
