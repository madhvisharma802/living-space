const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n) || 0);

const money = (p) => (p.purpose === 'rent' ? `${inr(p.price)} <small>/ month</small>` : inr(p.price));

const pricePerSqft = (p) => {
  if (p.purpose === 'rent' || !p.area || p.area <= 0) return '';
  return `${inr(Math.round(p.price / p.area))} / sq ft`;
};

const cap = (s) => (s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : '');

/* Minimal crisp inline SVG icons */
const ICON = {
  pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  bed: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v4"/></svg>',
  bath: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-3zM6 12V5a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v1"/></svg>',
  area: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M9 21V9"/></svg>',
  camera: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  heart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="20 6 9 17 4 12"/></svg>',
  share: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  grid: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>'
};

/* ---------- Toast ---------- */
let toastTimer;
function toast(text) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- Shortlisted / Saved Homes (localStorage) ---------- */
const SAVED_KEY = 'livingSpaceSaved';
function getSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}
function isSaved(id) {
  return getSaved().includes(String(id));
}
function toggleSaved(id) {
  const sid = String(id);
  const list = getSaved();
  const idx = list.indexOf(sid);
  if (idx >= 0) {
    list.splice(idx, 1);
    toast('Removed from saved homes');
  } else {
    list.push(sid);
    toast('Saved to your shortlist');
  }
  localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  updateSavedBadges();
  return idx < 0;
}
function updateSavedBadges() {
  const count = getSaved().length;
  $$('.saved-count').forEach((el) => {
    el.textContent = String(count);
    el.classList.toggle('zero', count === 0);
  });
}

/* ---------- Property Card Component ---------- */
function statusBadge(p) {
  if (p.availability === 'sold') return '<span class="badge sold">Sold</span>';
  if (p.availability === 'rented') return '<span class="badge sold">Rented</span>';
  if (p.availability === 'under offer') return '<span class="badge warn">Under offer</span>';
  return '';
}

function card(p) {
  const imgs = Array.isArray(p.images) && p.images.length ? p.images : [{ url: '/images/living-room.jpg', caption: p.title }];
  const saved = isSaved(p._id);
  const ppsf = pricePerSqft(p);
  const navBtns =
    imgs.length > 1
      ? `<button type="button" class="card-nav prev" data-dir="-1" aria-label="Previous photo">&lsaquo;</button>
         <button type="button" class="card-nav next" data-dir="1" aria-label="Next photo">&rsaquo;</button>`
      : '';
  const dataImgs = esc(JSON.stringify(imgs.map((i) => i.url)));

  return `<article class="card" data-card-id="${esc(p._id)}" data-imgs="${dataImgs}" data-idx="0">
    <div class="card-media">
      <a href="/property.html?id=${esc(p._id)}" aria-label="${esc(p.title)}">
        <img src="${esc(imgs[0].url)}" alt="${esc(imgs[0].caption || p.title)}" loading="lazy">
      </a>
      <div class="card-badges">
        <span class="badge ${p.purpose === 'rent' ? 'dark' : ''}">${p.purpose === 'rent' ? 'For rent' : 'For sale'}</span>
        ${statusBadge(p)}
      </div>
      <button type="button" class="card-save ${saved ? 'saved' : ''}" data-save="${esc(p._id)}" aria-label="${saved ? 'Remove from saved homes' : 'Save home'}">
        ${ICON.heart}
      </button>
      ${navBtns}
      <span class="card-photo-count">${ICON.camera} ${imgs.length}</span>
    </div>
    <a class="card-body" href="/property.html?id=${esc(p._id)}">
      <div class="card-loc">${ICON.pin}<span>${esc(p.location)}</span></div>
      <h3>${esc(p.title)}</h3>
      <div class="card-specs">
        ${p.bedrooms ? `<span>${ICON.bed} ${p.bedrooms} bed</span>` : ''}
        ${p.bathrooms ? `<span>${ICON.bath} ${p.bathrooms} bath</span>` : ''}
        ${p.area ? `<span>${ICON.area} ${Number(p.area).toLocaleString('en-IN')} sq ft</span>` : ''}
        <span>${esc(p.propertyType === 'independent house' ? 'House' : cap(p.propertyType))}</span>
      </div>
      <div class="card-foot">
        <div class="price">${money(p)}</div>
        ${ppsf ? `<div class="ppsf">${ppsf}</div>` : p.furnishing ? `<div class="ppsf">${esc(cap(p.furnishing))}</div>` : ''}
      </div>
    </a>
  </article>`;
}

/* Delegated events for card Save buttons & photo carousel arrows */
document.addEventListener('click', (e) => {
  const saveBtn = e.target.closest('[data-save]');
  if (saveBtn) {
    e.preventDefault();
    e.stopPropagation();
    const id = saveBtn.dataset.save;
    const nowSaved = toggleSaved(id);
    $$(`[data-save="${CSS.escape(id)}"]`).forEach((btn) => {
      btn.classList.toggle('saved', nowSaved);
      btn.setAttribute('aria-label', nowSaved ? 'Remove from saved homes' : 'Save home');
    });
    document.dispatchEvent(new CustomEvent('livingspace:saved-change', { detail: { id, saved: nowSaved } }));
    return;
  }

  const navBtn = e.target.closest('.card-nav');
  if (navBtn) {
    e.preventDefault();
    e.stopPropagation();
    const article = navBtn.closest('.card');
    if (!article) return;
    let urls = [];
    try {
      urls = JSON.parse(article.dataset.imgs || '[]');
    } catch {
      return;
    }
    if (urls.length < 2) return;
    const dir = Number(navBtn.dataset.dir) || 1;
    const nextIdx = (Number(article.dataset.idx) + dir + urls.length) % urls.length;
    article.dataset.idx = String(nextIdx);
    const img = article.querySelector('.card-media img');
    if (img) img.src = urls[nextIdx];
  }
});

/* ---------- Shared Chrome (Nav + Footer) ---------- */
function chrome() {
  const path = location.pathname;
  const q = new URLSearchParams(location.search);
  const isBuy = path.includes('listings') && q.get('purpose') === 'sale';
  const isRent = path.includes('listings') && q.get('purpose') === 'rent';
  const isSavedPage = path.includes('listings') && q.get('saved') === '1';
  const isSell = path.includes('sell');

  const n = $('#nav');
  if (n) {
    n.className = 'nav';
    n.innerHTML = `<div class="nav-inner">
      <a class="logo" href="/">Living Space<span class="logo-mark" aria-hidden="true"></span></a>
      <div class="nav-links">
        <a href="/listings.html?purpose=sale" class="${isBuy ? 'active' : ''}">Buy</a>
        <a href="/listings.html?purpose=rent" class="${isRent ? 'active' : ''}">Rent</a>
        <a href="/listings.html?saved=1" class="nav-saved ${isSavedPage ? 'active' : ''}">Saved <span class="saved-count zero">0</span></a>
        <a href="/sell.html" class="${isSell ? 'active' : ''}">Sell</a>
        <a href="/#contact">Contact</a>
        <a class="cta" href="/sell.html">List your property</a>
      </div>
      <button type="button" class="nav-toggle" id="navToggle" aria-label="Toggle navigation menu" aria-expanded="false">${ICON.menu}</button>
    </div>
    <div class="mobile-drawer" id="mobileDrawer">
      <a href="/listings.html?purpose=sale">Buy homes</a>
      <a href="/listings.html?purpose=rent">Rent homes</a>
      <a href="/listings.html?saved=1">Saved homes (<span class="saved-count zero">0</span>)</a>
      <a href="/sell.html">Sell or rent out</a>
      <a href="/#contact">Contact</a>
      <a class="cta" href="/sell.html">List your property</a>
    </div>`;

    const toggle = $('#navToggle');
    const drawer = $('#mobileDrawer');
    if (toggle && drawer) {
      toggle.onclick = () => {
        const open = drawer.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
      };
    }
  }

  const f = $('#foot');
  if (f) {
    f.innerHTML = `<div class="fcols">
      <div>
        <h3>Living Space</h3>
        <p>Curated, architect-designed apartments, villas, and homes across India — presented with full photo galleries and clear details.</p>
      </div>
      <div>
        <h3>Explore</h3>
        <a href="/listings.html?purpose=sale">Buy a home</a>
        <a href="/listings.html?purpose=rent">Rent a home</a>
        <a href="/listings.html?saved=1">Saved shortlist</a>
        <a href="/listings.html">All listings</a>
      </div>
      <div>
        <h3>Owners</h3>
        <a href="/sell.html">List your property</a>
        <a href="/#contact">Request a valuation</a>
      </div>
      <div>
        <h3>Company</h3>
        <a href="/#contact">Contact our team</a>
        <a href="/admin">Admin console</a>
      </div>
    </div>
    <div class="copy">
      <span>&copy; ${new Date().getFullYear()} Living Space. All rights reserved.</span>
      <span>Mumbai &middot; Alibaug &middot; Bengaluru &middot; Dehradun &middot; Mussoorie</span>
    </div>`;
  }

  updateSavedBadges();
}
chrome();

/* ---------- Enquiry Form Binding ---------- */
function bindEnquiry(form, getExtra) {
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const m = form.querySelector('.msg');
    const b = form.querySelector('button[type="submit"], button:not([type])');
    if (b) b.disabled = true;
    if (m) {
      m.classList.remove('err');
      m.textContent = 'Sending your request...';
    }
    const f = Object.fromEntries(new FormData(form));
    const extra = typeof getExtra === 'function' ? getExtra(f) : {};
    const payload = {
      name: f.name,
      email: f.email,
      phone: f.phone,
      message: f.message,
      kind: extra.kind || f.kind || 'enquiry',
      preferredDate: extra.preferredDate || f.preferredDate || '',
      preferredTime: extra.preferredTime || f.preferredTime || '',
      property: extra.property || f.property || undefined
    };
    try {
      const r = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Could not send enquiry');
      if (m) m.textContent = payload.kind === 'viewing'
        ? 'Viewing requested. Our team will confirm the slot shortly.'
        : 'Thank you. We will be in touch shortly.';
      toast(payload.kind === 'viewing' ? 'Viewing request sent' : 'Enquiry sent');
      form.reset();
    } catch (err) {
      if (m) {
        m.classList.add('err');
        m.textContent = err.message || 'Could not send your enquiry. Please try again.';
      }
    }
    if (b) b.disabled = false;
  });
}


// Show a neutral picture if any photo fails to load
(function () {
  var FB = 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#E8DED2"/><path d="M120 190h160v-60l-80-50-80 50z" fill="none" stroke="#795548" stroke-width="6"/></svg>');
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.fb) { t.dataset.fb = '1'; t.src = FB; }
  }, true);
})();