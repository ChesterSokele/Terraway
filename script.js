const WHATSAPP = '264815559939';
const EMAIL = 'terrawaybookings@gmail.com';

// menu
const nav = document.getElementById('nav');
const menuBtn = document.querySelector('.menu-btn');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', e => { if (!e.target.closest('.bar')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

document.getElementById('year').textContent = new Date().getFullYear();

// booking form: links elsewhere on the site pre-fill it (?service=...&to=...&tour=...)
const form = document.getElementById('trip');
if (form) {
  const params = new URLSearchParams(location.search);
  const service = params.get('service');
  if (service) {
    const match = [...form.elements.service.options].find(o => o.value === service);
    if (match) form.elements.service.value = match.value;
  }
  if (params.get('to')) form.elements.to.value = params.get('to');
  if (params.get('tour')) form.elements.notes.value = `Tour: ${params.get('tour')}`;

  form.elements.date.min = new Date().toISOString().slice(0, 10);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const fields = [
      ['Name', 'name'], ['Email', 'email'], ['Contact number', 'phone'], ['Service', 'service'],
      ['Pick-up location', 'from'], ['Destination', 'to'], ['Travel date', 'date'], ['Pick-up time', 'time'],
      ['Passengers', 'people'], ['Luggage bags', 'bags'], ['Additional information', 'notes']
    ];
    const lines = fields
      .filter(([, key]) => String(data.get(key) || '').trim())
      .map(([label, key]) => `${label}: ${String(data.get(key)).trim()}`);
    const message = `Hello Terraway, I would like a quote.\n\n${lines.join('\n')}`;

    if (e.submitter && e.submitter.value === 'email') {
      const subject = encodeURIComponent(`Quote request: ${data.get('service')}`);
      location.href = `mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(message)}`;
    } else {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    }
  });
}

// home page video
const video = document.querySelector('.hero-video');
if (video) {
  // phones held upright get the tall cut; re-pick the file when the screen is rotated
  const phone = matchMedia('(max-width: 800px) and (orientation: portrait)');
  const play = () => video.play().catch(() => {});
  phone.addEventListener('change', () => { video.load(); play(); });
  play();
  // some phones block autoplay in battery saver mode: start on the first touch instead
  document.addEventListener('touchstart', play, { once: true, passive: true });
}

// cards fly into place as they scroll into view; skipped for visitors who ask for less motion
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cards = document.querySelectorAll('.cards > li, .why > li, .tour-list > li, .chips > li, .gallery > li, .cta-box');
  const seen = new IntersectionObserver(entries => {
    let order = 0;
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      seen.unobserve(target);
      const delay = order++ * 90;
      target.style.animationDelay = `${delay}ms`;
      target.classList.add('fly-in');
      target.classList.remove('fly-wait');
      // hand the card back to its normal styles once it has landed
      target.addEventListener('animationend', () => {
        target.classList.remove('fly-in', 'fly-left', 'fly-right');
        target.style.animationDelay = '';
      }, { once: true });
    });
  }, { threshold: 0.12 });
  cards.forEach(card => {
    const siblings = [...card.parentElement.children];
    const side = siblings.indexOf(card) % 3;
    if (side === 0) card.classList.add('fly-left');
    if (side === 2) card.classList.add('fly-right');
    card.classList.add('fly-wait');
    seen.observe(card);
  });
}
