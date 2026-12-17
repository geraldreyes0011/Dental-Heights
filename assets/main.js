(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const CLINIC = {
    sms: '+639270348411',
    email: 'dentalheightscompany@gmail.com',
    messenger: 'https://m.me/dentalheightscebu',
  };

  /* Header and mobile menu */
  const head = $('.site-head'), nav = $('#nav'), menuBtn = $('.menu-btn');
  const onScroll = () => head.classList.toggle('is-stuck', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 1041px)').addEventListener('change', () => setMenu(false));

  /* Highlight the section in view */
  const navLinks = $$('a[href^="#"]:not(.btn)', nav);
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.hash === '#' + en.target.id
      ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-40% 0px -55%' });
  navLinks.forEach((a) => { const t = $(a.hash); if (t) spy.observe(t); });

  /* Gentle reveal */
  const seen = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); seen.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8%' });
  $$('.rise').forEach((el) => seen.observe(el));

  /* Services: one open at a time. On desktop one always stays open. */
  const desktop = matchMedia('(min-width: 1041px)');
  const svc = $$('.svc-btn');
  const openService = (btn) => svc.forEach((b) => {
    const on = b === btn;
    b.setAttribute('aria-expanded', on);
    document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
  });
  svc.forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-expanded') === 'true') { if (!desktop.matches) openService(null); return; }
    const before = b.getBoundingClientRect().top;
    openService(b);
    if (!desktop.matches) scrollBy({ top: b.getBoundingClientRect().top - before, behavior: 'instant' });
  }));
  openService(svc[0]);
  desktop.addEventListener('change', () => {
    if (desktop.matches && !svc.some((b) => b.getAttribute('aria-expanded') === 'true')) openService(svc[0]);
  });

  /* Footer links open the matching service */
  $$('[data-service]').forEach((a) => a.addEventListener('click', () =>
    openService(svc.find((b) => b.getAttribute('aria-controls') === a.dataset.service))));

  /* Gallery lightbox */
  const box = $('.lightbox'), shots = $$('.gallery button');
  let at = 0;
  const show = (i) => {
    at = (i + shots.length) % shots.length;
    const img = $('img', shots[at]);
    $('img', box).src = shots[at].dataset.full;
    $('img', box).alt = img.alt;
    $('figcaption', box).textContent = `${$('span', shots[at]).textContent} (${at + 1} of ${shots.length})`;
  };
  shots.forEach((b, i) => b.addEventListener('click', () => { show(i); box.showModal(); }));
  $('.lb-close').addEventListener('click', () => box.close());
  $('.lb-prev').addEventListener('click', () => show(at - 1));
  $('.lb-next').addEventListener('click', () => show(at + 1));
  box.addEventListener('click', (e) => { if (e.target.matches('figure')) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

  /* Booking form. There is no server: it writes the message, the patient sends it. */
  const form = $('#book-form'), done = $('#book-done');
  const f = form.elements;
  const manilaToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());
  f.date.min = manilaToday;

  $$('[data-treatment]').forEach((a) => a.addEventListener('click', () => {
    f.treatment.value = a.dataset.treatment;
    reset();
  }));

  const rules = {
    name: (v) => v.trim().length > 1 ? '' : 'Please enter your name.',
    phone: (v) => /^\+?\d{10,15}$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'Please enter a full mobile number, for example 0917 123 4567.',
    date: (v) => f.date.validity.badInput ? 'Please enter a complete date.'
      : v && v < manilaToday ? 'Please choose today or a later date.' : '',
  };
  const check = (key) => {
    const msg = rules[key](f[key].value);
    $('#err-' + key).textContent = msg;
    f[key].setAttribute('aria-invalid', !!msg);
    return !msg;
  };
  Object.keys(rules).forEach((k) => {
    f[k].addEventListener('blur', () => f[k].value && check(k));
    f[k].addEventListener('input', () => f[k].getAttribute('aria-invalid') === 'true' && check(k));
  });

  let message = '';
  const status = $('#copy-status');
  function reset() { done.hidden = true; form.hidden = false; status.textContent = ''; }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((k) => !check(k));
    if (bad.length) { f[bad[0]].focus(); return; }
    const date = f.date.value
      ? new Date(f.date.value + 'T12:00:00').toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      : 'Any day';
    message = [
      'Hi Dental Heights! I would like to book an appointment.',
      '',
      `Name: ${f.name.value.trim()}`,
      `Mobile: ${f.phone.value.trim()}`,
      `Treatment: ${f.treatment.value}`,
      `Preferred date: ${date}`,
      `Preferred time: ${f.time.value}`,
      ...(f.note.value.trim() ? [`Note: ${f.note.value.trim()}`] : []),
    ].join('\n');
    $('pre', done).textContent = message;
    const enc = encodeURIComponent(message);
    $('#send-messenger').href = `${CLINIC.messenger}?text=${enc}`;
    $('#send-sms').href = `sms:${CLINIC.sms}?&body=${enc}`;
    $('#send-email').href = `mailto:${CLINIC.email}?subject=${encodeURIComponent('Appointment request: ' + f.name.value.trim())}&body=${enc}`;
    form.hidden = true;
    done.hidden = false;
    $('h3', done).focus();
  });

  const copy = async () => {
    try { await navigator.clipboard.writeText(message); status.textContent = 'Message copied. Paste it into the chat if it is not already there.'; }
    catch { status.textContent = 'If the chat opens empty, select the message above and copy it.'; }
  };
  $('#send-messenger').addEventListener('click', copy);
  $('#copy-msg').addEventListener('click', copy);
  $('#edit-msg').addEventListener('click', () => { reset(); f.name.focus(); });

  $('#year').textContent = new Date().getFullYear();
})();
