/* Petals By Emily. One script for every page: each part runs only where its section exists. */
(() => {
const $ = (id) => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Phone menu ---------- */
function setMenu(open) { $('menu').hidden = !open; $('menuBtn').setAttribute('aria-expanded', open); }
$('menuBtn').addEventListener('click', () => setMenu($('menu').hidden));
document.addEventListener('click', (e) => { if (!e.target.closest('header')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('menu').hidden) { setMenu(false); $('menuBtn').focus(); }
});

/* ---------- Home: days until Valentine's ---------- */
if ($('days')) {
  const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let day = new Date(today.getFullYear(), 1, 14);
  if (day < today) day = new Date(today.getFullYear() + 1, 1, 14);
  $('days').textContent = Math.round((day - today) / 86400000);
}

/* ---------- Home: reviews (swipe, or tap a dot) ---------- */
if ($('revRail')) {
  const rail = $('revRail');
  let settle;
  [...rail.children].forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Review ${i + 1} of ${rail.children.length}`);
    dot.setAttribute('aria-current', i === 0);
    dot.addEventListener('click', () => rail.scrollTo({ left: i * rail.clientWidth, behavior: still.matches ? 'instant' : 'smooth' }));
    $('dots').append(dot);
  });
  rail.addEventListener('scroll', () => {
    const at = Math.round(rail.scrollLeft / rail.clientWidth);
    [...$('dots').children].forEach((dot, i) => dot.setAttribute('aria-current', i === at));
    clearTimeout(settle);
    settle = setTimeout(() => {
      if (Math.abs(rail.scrollLeft - at * rail.clientWidth) > 2) rail.scrollTo({ left: at * rail.clientWidth, behavior: 'instant' });
    }, 400);
  });
}

/* ---------- Order: message builder. Edit the choices here. ---------- */
if ($('sizes')) {
  const pick = { sizes: '50', occasions: 'Birthday', ways: 'Pickup' };
  const lists = {
    sizes: ['25', '50', '75', '100', '125', '150', '200', '200+'],
    occasions: ['Birthday', 'Anniversary', "Valentine's", 'Wedding', 'Just because', 'Other'],
    ways: ['Pickup', 'Delivery'],
  };
  const mostLoved = ['50', '100'];
  const showMessage = () => {
    const way = pick.ways === 'Pickup' ? 'Pickup' : 'Delivery to: [your address]';
    const occasion = pick.occasions === 'Other' ? $('otherText').value.trim() || '[your occasion]' : pick.occasions;
    $('otherBox').hidden = pick.occasions !== 'Other';
    $('msg').textContent = `Hi Emily! I'd like to order a bouquet.\nSize: ${pick.sizes} roses\nOccasion: ${occasion}\n${way}\nNeeded by: [date and time]`;
    $('copy').textContent = 'Copy message';
  };
  for (const id in lists) {
    for (const label of lists[id]) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill pick';
      btn.textContent = label;
      if (id === 'sizes' && mostLoved.includes(label)) {
        const tag = document.createElement('small');
        tag.textContent = 'Most loved';
        btn.append(tag);
      }
      btn.setAttribute('aria-pressed', label === pick[id]);
      btn.addEventListener('click', () => {
        pick[id] = label;
        for (const other of $(id).children) other.setAttribute('aria-pressed', other === btn);
        showMessage();
        if (label === 'Other') $('otherText').focus();
      });
      $(id).append(btn);
    }
  }
  $('otherText').addEventListener('input', showMessage);
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('msg').textContent); $('copy').textContent = 'Copied'; }
    catch { $('copy').textContent = 'Select the text to copy'; }
  });
  showMessage();
}

/* ---------- Gallery: filters and full-screen photos ---------- */
if ($('grid')) {
  const tiles = [...$('grid').children], view = $('view'), rail = $('rail');
  let shown = tiles, at = 0;
  for (const btn of $('filters').children) {
    btn.addEventListener('click', () => {
      const all = btn.textContent === 'All';
      for (const other of $('filters').children) other.setAttribute('aria-pressed', other === btn);
      for (const tile of tiles) {
        tile.hidden = !all && tile.dataset.group !== btn.textContent;
        tile.classList.toggle('big', all && 'big' in tile.dataset);
      }
      shown = tiles.filter((tile) => !tile.hidden);
    });
  }
  const label = () => {
    $('count').textContent = `${at + 1} of ${shown.length}`;
    $('cap').textContent = shown[at].firstElementChild.alt;
    $('prev').disabled = at === 0;
    $('next').disabled = at === shown.length - 1;
  };
  const jump = (i, smooth) => rail.scrollTo({ left: i * rail.clientWidth, behavior: smooth && !still.matches ? 'smooth' : 'instant' });
  const go = (step) => jump(Math.max(0, Math.min(shown.length - 1, at + step)), true);
  for (const tile of tiles) {
    tile.addEventListener('click', () => {
      at = shown.indexOf(tile);
      rail.replaceChildren(...shown.map((s) => {
        const fig = document.createElement('figure'), img = new Image();
        img.loading = 'lazy';
        img.alt = s.firstElementChild.alt;
        img.src = s.dataset.full;
        fig.append(img);
        return fig;
      }));
      view.showModal();
      document.documentElement.style.overflow = 'hidden';
      jump(at);
      label();
    });
  }
  rail.addEventListener('scroll', () => {
    const i = Math.round(rail.scrollLeft / rail.clientWidth);
    if (shown[i] && i !== at) { at = i; label(); }
  });
  addEventListener('resize', () => { if (view.open) jump(at); });
  $('prev').addEventListener('click', () => go(-1));
  $('next').addEventListener('click', () => go(1));
  $('shut').addEventListener('click', () => view.close());
  view.addEventListener('close', () => { document.documentElement.style.overflow = ''; shown[at]?.focus(); });
  view.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
}
})();
