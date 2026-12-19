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

  /* volunteering fold: slide open and closed instead of snapping */
  document.querySelectorAll('details.fold').forEach(d => {
    const sum = d.querySelector('summary');
    const body = d.querySelector('.foldbody');
    sum.addEventListener('click', e => {
      e.preventDefault();
      if (d.classList.contains('is-open')) {
        d.classList.remove('is-open');
        const done = () => { d.open = false; body.removeEventListener('transitionend', done); };
        body.addEventListener('transitionend', done);
        setTimeout(done, 600);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
      }
    });
  });

  /* cv: one line per role with its own "see more", plus one button that opens or closes them all (#detailed opens all) */
  const cvItems = [];
  const detailBtn = document.getElementById('detail');
  const syncAll = () => {
    if (!detailBtn) return;
    const allOpen = cvItems.length && cvItems.every(i => i.classList.contains('is-open'));
    detailBtn.setAttribute('aria-pressed', String(allOpen));
    detailBtn.firstChild.textContent = allOpen ? 'Show minimal version' : 'Show detailed version';
  };
  document.querySelectorAll('.cv .item').forEach(item => {
    const ul = item.querySelector(':scope > ul');
    if (!ul) return;
    let one = item.querySelector(':scope > .one');
    if (!one) {
      const first = ul.children[0];
      one = document.createElement('p'); one.className = 'one'; one.textContent = first.textContent;
      ul.before(one); first.remove();
      if (!ul.children.length) { ul.remove(); return; }
    }
    const slide = document.createElement('div'); slide.className = 'slide';
    const inner = document.createElement('div'); slide.appendChild(inner);
    ul.replaceWith(slide); inner.appendChild(ul);
    const sub = item.querySelector(':scope > .sub'); if (sub) inner.prepend(sub);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'more-btn'; btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span>see more</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    slide.after(btn);
    item._set = open => {
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.firstChild.textContent = open ? 'see less' : 'see more';
    };
    btn.addEventListener('click', () => { item._set(!item.classList.contains('is-open')); syncAll(); });
    cvItems.push(item);
  });
  const setAll = on => { cvItems.forEach(i => i._set(on)); syncAll(); };
  if (detailBtn) {
    detailBtn.addEventListener('click', () => {
      const on = detailBtn.getAttribute('aria-pressed') !== 'true';
      setAll(on);
      try { history.replaceState(null, '', on ? '#detailed' : location.pathname); } catch (e) {}
    });
    if (location.hash === '#detailed') setAll(true);
    window.addEventListener('hashchange', () => setAll(location.hash === '#detailed'));
  }

  labelMode(); paintMeta();
}

/* launch marquee: days left until January 1, 2027 (Lahore time) */
{
  const left = document.querySelectorAll('.mq-left');
  if (left.length) {
    const launch = Date.parse('2027-01-01T00:00:00+05:00');
    const days = Math.ceil((launch - Date.now()) / 864e5);
    const text = days > 1 ? `${days} days` : days === 1 ? '1 day' : null;
    if (text) left.forEach((el) => { el.textContent = text; });
    else document.querySelector('.marquee')?.remove();
  }
}
