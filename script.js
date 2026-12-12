const nav = document.getElementById('nav');
const menuBtn = document.querySelector('.menu-btn');
const form = document.getElementById('trip');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => { form.elements.service.value = link.dataset.service; });
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(form);
  const fields = [
    ['Name', 'name'], ['Service', 'service'], ['Pick-up', 'from'],
    ['Destination', 'to'], ['Date', 'date'], ['Travellers', 'people'], ['Notes', 'notes']
  ];
  const lines = fields
    .filter(([, key]) => data.get(key))
    .map(([label, key]) => `${label}: ${data.get(key)}`);
  const message = `Hello Terraway, I would like a quote.\n\n${lines.join('\n')}`;

  if (e.submitter && e.submitter.value === 'email') {
    const subject = encodeURIComponent(`Trip request: ${data.get('service')}`);
    location.href = `mailto:kemanyagerson03@gmail.com?subject=${subject}&body=${encodeURIComponent(message)}`;
  } else {
    window.open(`https://wa.me/264815559939?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  }
});

document.getElementById('year').textContent = new Date().getFullYear();

const video = document.querySelector('.hero-video');
// phones held upright get the tall cut; re-pick the file when the screen is rotated
const phone = matchMedia('(max-width: 800px) and (orientation: portrait)');
const play = () => video.play().catch(() => {});
const setPoster = () => { video.poster = `media/hero${phone.matches ? '-mobile' : ''}-poster.jpg`; };
setPoster();
phone.addEventListener('change', () => { setPoster(); video.load(); play(); });
play();
// some phones block autoplay in battery saver mode: start on the first touch instead
document.addEventListener('touchstart', play, { once: true, passive: true });
