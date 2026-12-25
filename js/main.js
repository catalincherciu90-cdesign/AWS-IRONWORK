const nav = document.getElementById('nav');
const links = document.getElementById('navLinks');
const toggle = document.getElementById('navToggle');

addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 50), { passive: true });
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', links.classList.toggle('open'));
});

const box = document.getElementById('lightbox');
if (box) {
  const items = [...document.querySelectorAll('.gallery-item[data-cat]')];
  const filters = [...document.querySelectorAll('.filters button')];
  const img = box.querySelector('img');
  const caption = box.querySelector('p');
  let current = 0;

  const applyFilter = (cat) => {
    items.forEach((item) => { item.hidden = cat !== 'all' && item.dataset.cat !== cat; });
    filters.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === cat));
  };
  filters.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  const wanted = location.hash.slice(1);
  if (filters.some((b) => b.dataset.filter === wanted)) applyFilter(wanted);

  const show = (i) => {
    const visible = items.filter((item) => !item.hidden);
    current = (i + visible.length) % visible.length;
    const thumb = visible[current].querySelector('img');
    img.src = visible[current].dataset.full;
    img.alt = thumb.alt;
    caption.textContent = thumb.alt;
  };
  items.forEach((item) => item.addEventListener('click', () => {
    show(items.filter((x) => !x.hidden).indexOf(item));
    box.showModal();
  }));
  box.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
}

const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('formNote').hidden = false;
  });
}
