const nav = document.getElementById('nav');
const links = document.getElementById('navLinks');
const toggle = document.getElementById('navToggle');

addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 50), { passive: true });

const setMenu = (open) => {
  links.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  document.body.classList.toggle('menu-open', open);
  document.querySelector('main').inert = open;
  document.querySelector('.footer').inert = open;
};
toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); toggle.focus(); }
});
matchMedia('(min-width: 901px)').addEventListener('change', () => setMenu(false));
// persisted = restored by the Back button; plain pageshow also fires when slow images finish loading
addEventListener('pageshow', (e) => { if (e.persisted) setMenu(false); });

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

const form = document.getElementById('quoteForm');
if (form) {
  const MAX_PHOTOS = 4;
  const MAX_BYTES = 9.5 * 1024 * 1024; // FormSubmit rejects more than 10 MB per request
  const picker = document.getElementById('photos');
  const note = document.getElementById('photoNote');
  const button = form.querySelector('button[type="submit"]');

  form.elements._next.value = new URL('thanks.html', location.href).href;
  form.elements['Town or postcode'].value = new URLSearchParams(location.search).get('place') || '';

  const shrink = async (file) => {
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(bmp.width * scale);
      canvas.height = Math.round(bmp.height * scale);
      canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.8));
      return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
    } catch {
      return file; // formats the browser can't decode, such as HEIC, go as they are
    }
  };

  picker.addEventListener('change', async () => {
    form.querySelectorAll('.photo-field').forEach((el) => el.remove());
    const chosen = [...picker.files];
    if (!chosen.length) { note.textContent = ''; return; }
    button.disabled = true;
    note.textContent = 'Preparing photos…';
    const photos = await Promise.all(chosen.slice(0, MAX_PHOTOS).map(shrink));
    button.disabled = false;
    if (photos.reduce((sum, f) => sum + f.size, 0) > MAX_BYTES) {
      picker.value = '';
      note.textContent = 'Those photos are too large to send. Please choose fewer.';
      return;
    }
    photos.forEach((photo, i) => {
      const field = document.createElement('input');
      const data = new DataTransfer();
      data.items.add(photo);
      Object.assign(field, { type: 'file', name: `attachment${i || ''}`, className: 'photo-field', hidden: true, files: data.files });
      form.append(field);
    });
    note.textContent = `${photos.length} photo${photos.length > 1 ? 's' : ''} ready to send.` + (chosen.length > MAX_PHOTOS ? ` Only the first ${MAX_PHOTOS} are included.` : '');
  });

  // The address is only added here, so bots that read the HTML find nothing to post to
  form.addEventListener('submit', () => {
    form.action = ['https://formsubmit.co', ['aws.ironwork', 'gmail.com'].join('@')].join('/');
    form.elements._subject.value = `Quote request: ${form.elements.Service.value}, ${form.elements['Town or postcode'].value}`;
  });
}
