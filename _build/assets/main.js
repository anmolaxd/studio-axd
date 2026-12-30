// Studio AXD. The page is complete without this file; it adds the menu, the live demo, the form and light motion.
(() => {
  const root = document.documentElement;
  const motion = root.classList.contains('motion');
  const nav = document.querySelector('.nav');
  const WA = 'https://wa.me/918762553585';

  // WhatsApp links open with a message that fits the page (set on <body data-wa>), so we know what they came for.
  const waMsg = document.body.dataset.wa;
  if (waMsg) document.querySelectorAll('a[href="' + WA + '"]').forEach((a) => { a.href = WA + '?text=' + encodeURIComponent(waMsg); });

  // Top bar: frosts after 10px; on phones it slides away going down and comes back going up.
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 10);
    if (!nav.classList.contains('open')) {
      if (y > 200 && y > lastY + 4) nav.classList.add('hide');
      else if (y < lastY - 4 || y <= 200) nav.classList.remove('hide');
    }
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Phone menu
  const menuBtn = document.querySelector('.menu-btn');
  const mnav = document.getElementById('mnav');
  if (menuBtn && mnav) {
    const setMenu = (open) => {
      root.classList.toggle('menu-open', open);
      nav.classList.toggle('open', open);
      if (open) nav.classList.remove('hide');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menuBtn.querySelector('.menu-txt').textContent = open ? 'Close' : 'Menu';
      mnav.inert = !open;
    };
    setMenu(false);
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    mnav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
    matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  // Services drop-down: hover shows it (CSS); click pins it; Escape, click outside or leaving closes it.
  const dd = document.querySelector('.dd');
  if (dd) {
    const btn = dd.querySelector('.dd-btn');
    const setDd = (open) => { dd.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => { const open = !dd.classList.contains('open'); dd.classList.toggle('shut', !open); setDd(open); });
    dd.addEventListener('mouseleave', () => { dd.classList.remove('shut'); setDd(false); });
    dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget)) setDd(false); });
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) setDd(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && dd.contains(document.activeElement)) { dd.classList.add('shut'); setDd(false); btn.focus(); } });
  }

  // Project form: posts to /api/enquiry (Cloudflare function -> Telegram). If that fails, WhatsApp opens with the message so nothing is lost.
  const form = document.getElementById('projectForm');
  if (form) {
    const err = form.querySelector('.form-err'), ok = form.querySelector('.form-ok');
    const say = (el, text) => { err.hidden = ok.hidden = true; el.textContent = text; el.hidden = false; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = form.elements;
      const problem = f.problem.value.trim();
      const need = (form.querySelector('input[name="need"]:checked') || {}).value;
      const msg = 'Hi Studio AXD,' + (need ? '\nI need: ' + need : '') + (problem ? '\n\n' + problem : '')
        + (f.name.value.trim() ? '\n\nName: ' + f.name.value.trim() : '')
        + (f.biz.value.trim() ? '\nBusiness: ' + f.biz.value.trim() : '');
      const openWa = () => {
        const url = WA + '?text=' + encodeURIComponent(msg);
        const win = window.open(url, '_blank'); // 'noopener' would return null, so clear opener by hand
        if (win) win.opener = null; else location.href = url;
      };
      const via = (e.submitter && e.submitter.value) || 'send';
      if (window.gtag) gtag('event', 'build_request', { method: via, need: need || 'none' });
      if (via === 'wa') { openWa(); return; }
      if (!f.reply_to.value.trim()) { say(err, 'Please add your WhatsApp number or email so we can reply.'); f.reply_to.focus(); return; }
      const btn = e.submitter; if (btn) btn.disabled = true;
      try {
        const r = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say(ok, 'Thank you. Your message reached us, and we will reply today.');
      } catch (_) {
        say(err, 'Our form could not send just now, so we opened WhatsApp with your message. Press send there.');
        openWa();
      } finally { if (btn) btn.disabled = false; }
    });
  }

  // Phone contact bar: show after the first screen, hide while the contact section is on screen.
  const mbar = document.querySelector('.mbar');
  const contact = document.getElementById('contact');
  if (mbar && 'IntersectionObserver' in window) {
    let past = false, atContact = false;
    const upd = () => mbar.classList.toggle('show', past && !atContact);
    addEventListener('scroll', () => { past = scrollY > innerHeight * .7; upd(); }, { passive: true });
    if (contact) new IntersectionObserver(([en]) => { atContact = en.isIntersecting; upd(); }).observe(contact);
  }

  // Scroll reveal, once per element.
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.rv').forEach((el) => io.observe(el));
  } else document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));

  // Workflow diagram draws itself once when it comes into view (CSS does the drawing).
  const graph = document.getElementById('graph');
  if (graph) {
    if (motion && 'IntersectionObserver' in window) {
      const gio = new IntersectionObserver(([en]) => { if (en.isIntersecting) { graph.classList.add('drawn'); gio.disconnect(); } }, { threshold: .4 });
      gio.observe(graph);
    } else graph.classList.add('drawn');
  }

  // Phones: the four services on the homepage are short rows that open when tapped.
  document.querySelectorAll('.cap').forEach((cap) => {
    const h = cap.querySelector('h3'), b = document.createElement('button');
    b.type = 'button'; b.className = 'cap-t'; b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', 'Show details: ' + h.textContent.trim());
    b.addEventListener('click', () => b.setAttribute('aria-expanded', String(cap.classList.toggle('open'))));
    h.after(b);
  });

  /* ---------- CONSULTING BOARD (homepage hero) ----------
     Each business type is one invented example: what we found, what we recommended, and what we built.
     found = [problem, detail]; the first one is the one to fix first. plan = [when, step, detail, 1 if we build it]. */
  const board = document.getElementById('board');
  if (!board) return;
  const S = {
    clinic: {
      name: 'Demo Dental Clinic', av: 'DC', status: 'Closed · assistant on',
      found: [['Evening messages wait until morning', 'By then some patients have booked elsewhere.'], ['Bookings live in two places', 'A diary at the desk and one phone.'], ['Missed visits are not counted', 'Nobody can say how many, or why.']],
      plan: [['First', 'One number, one booking list', 'Everyone works from the same calendar.'], ['Next', 'One person owns call-backs', 'Medical questions always go to staff.'], ['Then', 'Replies and booking after hours', 'In English, Hindi and Kannada, with a reminder the day before.', 1], ['After', 'Check it every week', 'Reply time, bookings and missed visits.']],
      chat: [['in', 'Namaskara, teeth cleaning ge appointment beku. Saturday sigutha?', '10:42 pm'], ['out', 'Namaskara! Saturday 11:00 am or 4:30 pm free ide. Yavudu beku?', '10:42 pm'], ['in', '4:30 please', '10:43 pm'], ['out', 'Done. Saturday 4:30 pm booked. Friday evening reminder kalisthivi.', '10:43 pm']],
    },
    coaching: {
      name: 'Demo Coaching Centre', av: 'CC', status: 'Closed · assistant on',
      found: [['Parents ask at night, answers come next day', 'Whoever has the phone replies.'], ['No list of who enquired', 'So nobody follows up after the first call.'], ['Staff quote different fees', 'There is no single approved answer.']],
      plan: [['First', 'One approved sheet of facts', 'Batches, timings and fees, checked by the owner.'], ['Next', 'One enquiry list with an owner', 'Every parent gets a call back.'], ['Then', 'Instant answers and visit booking', 'Uses only the approved facts.', 1], ['After', 'Check it every week', 'Enquiries, visits and admissions.']],
      chat: [['in', 'Hi, is there a NEET long-term batch? What are the timings?', '9:15 pm'], ['out', 'Yes. Morning batch 7 to 10 am, evening batch 4 to 7 pm. Would you like to visit for a counselling session?', '9:15 pm'], ['in', 'Yes, Sunday morning', '9:16 pm'], ['out', 'Booked: Sunday 11:00 am. Please bring the latest marks card.', '9:16 pm']],
    },
    gym: {
      name: 'Demo Fitness Studio', av: 'FS', status: 'Renewal reminder',
      found: [['Memberships lapse and nobody calls', 'Renewal dates sit in a register.'], ['Leaving members are not asked why', 'The same reasons keep coming back.'], ['Payments and visits do not match up', 'Two lists, kept by two people.']],
      plan: [['First', 'One member list with end dates', 'Moved from the register and checked.'], ['Next', 'A call for quiet members', 'The trainer rings anyone who stops coming.'], ['Then', 'Automatic renewal reminders', 'Sent before the end date, with a payment link.', 1], ['After', 'Check it every month', 'Renewals, lapses and reasons for leaving.']],
      chat: [['out', 'Hi! Your quarterly plan ends on Friday. Would you like to renew it?', '10:00 am'], ['in', 'Yes, same plan', '10:12 am'], ['out', 'Here is your payment link. Your new plan starts on Saturday.', '10:12 am'], ['in', 'Paid, thanks', '10:15 am']],
    },
    salon: {
      name: 'Demo Salon', av: 'DS', status: 'Assistant on',
      found: [['Messages wait while staff cut hair', 'Nobody is free to reply at busy times.'], ['Two customers, one chair', 'Phone and walk-in bookings are written separately.'], ['Weekends are full, weekdays are quiet', 'Regulars are never invited on slow days.']],
      plan: [['First', 'One booking sheet for every chair', 'Walk-ins go on it too.'], ['Next', 'Set times for each service', 'So the gaps in the day are real.'], ['Then', 'Booking on WhatsApp', 'Offers only the chairs that are free.', 1], ['After', 'Check it every week', 'Full chairs, empty hours and no-shows.']],
      chat: [['in', 'Haircut and beard trim on Sunday morning?', '8:50 am'], ['out', 'Sunday 10:00 am or 11:30 am with our senior stylist. Which one?', '8:50 am'], ['in', '10 am', '8:51 am'], ['out', 'Booked: Sunday 10:00 am, haircut and beard trim. See you then.', '8:51 am']],
    },
  };
  /* ORBIT: chips ride the sphere's ring around the business: the four stages of a consulting job.
     Ring = circle of radius 0.64 x sphere width tilted 74deg, so on screen it is an ellipse with height factor cos(74deg). */
  const orbWrap = document.querySelector('.orb-wrap'), chips = orbWrap ? [...orbWrap.querySelectorAll('.orb-chip')] : [];
  const moments = ['Problem found', 'Plan agreed', 'Fix running', 'Results checked'];
  if (motion && chips.length && getComputedStyle(orbWrap).display !== 'none') {
    const K = Math.cos(74 * Math.PI / 180), R = 64, lap = 30000, t0 = performance.now();
    const state = chips.map((c, i) => ({ c, n: i, last: -1 }));
    const tick = (now) => {
      state.forEach((s, i) => {
        const turn = (now - t0) / lap + i / chips.length + 0.08; // 0.08 starts the first chip on the front
        const a = turn * 2 * Math.PI, sin = Math.sin(a), d = (sin + 1) / 2; // d: 0 at the back, 1 at the front
        const round = Math.floor(turn + 0.25); // changes when the chip is hidden behind the sphere (sin = -1)
        if (round !== s.last) { if (s.last !== -1) s.n += chips.length; s.last = round; s.c.textContent = moments[s.n % 4]; }
        s.c.style.setProperty('--x', (50 + R * Math.cos(a)) + '%');
        s.c.style.setProperty('--y', (50 + R * K * sin) + '%');
        s.c.style.setProperty('--s', (0.82 + 0.18 * d).toFixed(3));
        s.c.style.setProperty('--o', (0.35 + 0.65 * d).toFixed(3));
        s.c.classList.toggle('behind', sin < 0);
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const chat = board.querySelector('.chat-body'), log = board.querySelector('.log'), found = board.querySelector('.owner-list');
  const nameEl = board.querySelector('.chat-bar b'), avEl = board.querySelector('.chat-bar .av'), stEl = board.querySelector('.chat-bar small');
  const tabs = [...board.querySelectorAll('.board-tabs button')];
  let timers = [], current = 'clinic', started = false;

  // hold the panel at the height of its tallest example, so nothing below it moves while the steps play in
  const grid = board.querySelector('.board-grid');
  let heldAt = 0;
  function holdHeight() {
    if (heldAt === innerWidth) return;
    heldAt = innerWidth;
    grid.style.minHeight = '';
    const h = Math.max(...Object.keys(S).map((k) => { render(k, false); return grid.offsetHeight; }));
    grid.style.minHeight = Math.ceil(h) + 'px';
  }
  addEventListener('resize', () => { if (heldAt && heldAt !== innerWidth) { grid.style.minHeight = ''; heldAt = 0; } });

  function render(key, animate) {
    timers.forEach(clearTimeout); timers = [];
    const s = S[key];
    nameEl.textContent = s.name; avEl.textContent = s.av; stEl.textContent = s.status;
    chat.replaceChildren(); log.replaceChildren(); found.replaceChildren();
    const steps = [];
    s.found.forEach(([b, d], i) => {
      const row = el('div', 'lead-row step' + (i ? '' : ' new')); row.append(el('b', null, b), el('span', null, d));
      if (!i) row.append(el('span', 'next', 'Fix this first'));
      steps.push([row, found]);
    });
    s.plan.forEach((x) => steps.push([planItem(x), log]));
    s.chat.forEach(([side, text, t]) => {
      const b = el('p', 'b step b-' + side, text); b.append(el('time', null, t));
      if (side === 'out' && animate) { const ty = el('div', 'b b-typing step'); ty.innerHTML = '<i></i><i></i><i></i>'; steps.push([ty, chat, 'typing']); }
      steps.push([b, chat]);
    });
    if (!animate) { steps.forEach(([n, p, k]) => { if (k !== 'typing') p.append(n); }); return; }
    let t = 300;
    steps.forEach(([n, p, k]) => {
      timers.push(setTimeout(() => {
        chat.querySelectorAll('.b-typing').forEach((x) => x.remove());
        n.classList.add('pending'); p.append(n);
        requestAnimationFrame(() => requestAnimationFrame(() => n.classList.remove('pending')));
      }, t));
      t += k === 'typing' ? 900 : (p === chat ? 700 : 450);
    });
  }
  function planItem([when, b, sub, build]) {
    const li = el('li', 'step' + (build ? ' ai' : '')); li.append(el('span', 'when', when));
    const d = el('div'); d.append(el('b', null, b), el('span', null, sub));
    const tg = el('div', 'tags'); tg.append(el('span', null, build ? 'We build this' : 'No new software')); d.append(tg);
    li.append(d); return li;
  }
  // phones show one part at a time (Found, Recommended, Built), so nothing needs to play in order
  const phone = matchMedia('(max-width: 760px)');
  const stages = [...board.querySelectorAll('.stages button')];
  stages.forEach((b) => b.addEventListener('click', () => {
    board.dataset.stage = b.dataset.s;
    stages.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  const select = (key, animate) => {
    current = key;
    tabs.forEach((t) => { const on = t.dataset.k === key; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    if (!phone.matches) holdHeight();
    render(key, animate && motion && !phone.matches);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.dataset.k, true));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n.dataset.k, true);
    });
  });
  board.querySelector('.replay').addEventListener('click', () => select(current, true));
  // first play when the board scrolls into view
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting && !started) { started = true; select('clinic', true); io.disconnect(); } }, { threshold: .35 });
    io.observe(board);
  }
})();
