'use strict';

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' });
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  },
};

const KIND = { garage: 'Covered garage', surface: 'Open-air lot', street: 'On-street zone', pr: 'Park & Ride' };
const DISTRICT_ORDER = ['Ville-Haute', 'Gare', 'Kirchberg', "Gasperich / Cloche d'Or", 'Bonnevoie', 'Limpertsberg'];

/* ---------- Data source ----------
   Data comes from data.js (window.LUXPARK_DATA). To use a real open data feed,
   replace this function with a fetch() and map the response to the same shape. */
async function loadData() {
  if (!window.LUXPARK_DATA) throw new Error('data.js not found');
  const data = JSON.parse(JSON.stringify(window.LUXPARK_DATA));
  await new Promise((r) => setTimeout(r, 450)); // lets the loading skeleton show
  const now = Date.now();
  data.parkings.forEach((p) => { p.updatedAt = now - Math.floor(Math.random() * 4 * 60000); });
  return data;
}

/* ---------- State ---------- */
const state = {
  parkings: [],
  coupons: [],
  meta: null,
  status: 'loading', // loading | ready | error
  filters: { vehicle: 'all', q: '', district: 'all', features: new Set(), sort: 'free' },
  favs: new Set(store.get('luxpark:favs', [])),
};

const FEATURES = {
  available: { label: 'Spaces available', test: (p, r) => r.free > 0 },
  covered: { label: 'Covered', test: (p) => p.kind === 'garage' },
  open24h: { label: 'Open 24h', test: (p) => p.open24h },
  freeNight: { label: 'Free evenings & Sundays', test: (p) => p.freeEveningsSunday },
  fast: { label: 'Fast charger (50 kW+)', test: (p) => !!p.ev && p.ev.powerKw >= 50 },
  saved: { label: 'Saved', test: (p) => state.favs.has(p.id) },
};

const SORTS = {
  free: (a, b) => rel(b).free - rel(a).free,
  price: (a, b) => a.pricePerHour - b.pricePerHour,
  near: (a, b) => a.distKm - b.distKm,
};

/* The free/total figures that matter for the selected vehicle type. */
function rel(p) {
  if (state.filters.vehicle === 'ev' && p.ev) return { free: p.ev.free, total: p.ev.total, unit: 'charging bays' };
  return { free: p.free, total: p.capacity, unit: 'spaces' };
}

function statusOf(r) {
  if (r.free <= 0) return { k: 'bad', label: 'Full' };
  if (r.free / r.total < 0.2 || r.free <= 10) return { k: 'warn', label: 'Few left' };
  return { k: 'ok', label: 'Plenty' };
}

function timeAgo(ts) {
  const m = Math.floor((Date.now() - ts) / 60000);
  return m < 1 ? 'just now' : m + ' min ago';
}

function visibleParkings() {
  const f = state.filters;
  const q = f.q.trim().toLowerCase();
  return state.parkings
    .filter((p) => {
      if (f.vehicle === 'ev' && !p.ev) return false;
      if (f.district !== 'all' && p.district !== f.district) return false;
      if (q && !(p.name + ' ' + p.address + ' ' + p.district).toLowerCase().includes(q)) return false;
      const r = rel(p);
      for (const key of f.features) if (!FEATURES[key].test(p, r)) return false;
      return true;
    })
    .sort(SORTS[f.sort]);
}

function couponsFor(p) {
  return state.coupons.filter((c) => c.applies.includes(p.id) || c.nearParking === p.id)
    .filter((c) => c.vehicle === 'any' || (c.vehicle === 'ev' && !!p.ev));
}

function priceLabel(p) {
  if (p.pricePerHour === 0) return 'Free';
  return eur.format(p.pricePerHour) + '/h';
}

function mapLinks(p) {
  const q = encodeURIComponent(p.name + ', Luxembourg');
  return {
    google: 'https://www.google.com/maps/search/?api=1&query=' + q,
    waze: 'https://waze.com/ul?q=' + q + '&navigate=yes',
  };
}

/* ---------- Rendering: parking list ---------- */
const STAR = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8l6-.8z"/></svg>';

function cardHTML(p) {
  const f = state.filters;
  const r = rel(p);
  const st = statusOf(r);
  const pct = Math.round((r.free / r.total) * 100);
  const links = mapLinks(p);
  const saved = state.favs.has(p.id);
  const tags = [`<span class="tag price">${esc(priceLabel(p))}</span>`];
  if (p.firstHourFree) tags.push('<span class="tag good">1st hour free</span>');
  if (p.dayCap) tags.push(`<span class="tag">Day cap ${esc(eur.format(p.dayCap))}</span>`);
  if (p.freeEveningsSunday) tags.push('<span class="tag good">Free evenings &amp; Sun</span>');
  if (p.open24h) tags.push('<span class="tag">24h</span>');
  else tags.push(`<span class="tag">${esc(p.hours)}</span>`);
  if (f.vehicle !== 'ev') {
    tags.push(`<span class="tag">${p.heightM ? 'Max height ' + p.heightM.toFixed(2) + ' m' : 'No height limit'}</span>`);
    if (p.maxStayHours) tags.push(`<span class="tag">Max stay ${p.maxStayHours} h</span>`);
  }
  if (p.prm) tags.push('<span class="tag">Accessible bays</span>');
  if (f.vehicle === 'all' && p.ev) tags.push(`<span class="tag ev">EV ${p.ev.free}/${p.ev.total} free</span>`);

  let evLine = '';
  if (f.vehicle === 'ev' && p.ev) {
    evLine = `<p class="ev-line">${esc(p.ev.connectors.join(' + '))} · ${p.ev.powerKw} kW · ${esc(p.ev.network)} · ${p.ev.chargingIncluded ? 'Charging included' : 'Charging billed separately'}</p>`;
  }

  return `<article class="card" data-id="${esc(p.id)}">
    <div class="card-head">
      <div><h3>${esc(p.name)}</h3><p class="sub">${esc(p.district)} · ${esc(KIND[p.kind])}</p></div>
      <button class="fav" type="button" data-action="fav" data-id="${esc(p.id)}" aria-pressed="${saved}" aria-label="${saved ? 'Remove ' : 'Save '}${esc(p.name)}${saved ? ' from' : ' to'} favourites">${STAR}</button>
    </div>
    <div class="board st-${st.k}" role="group" aria-label="${r.free} of ${r.total} ${r.unit} free">
      <span class="num">${r.free}</span>
      <span class="of">of ${r.total} ${r.unit} free</span>
      <span class="pill">${st.label}</span>
    </div>
    <div class="bar st-${st.k}" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <div class="tags">${tags.join('')}</div>
    ${evLine}
    <div class="card-foot">
      <span class="when">Updated ${timeAgo(p.updatedAt)}</span>
      <button class="btn primary" type="button" data-action="details" data-id="${esc(p.id)}">Details</button>
      <a class="btn" href="${links.google}" target="_blank" rel="noopener">Google Maps</a>
      <a class="btn" href="${links.waze}" target="_blank" rel="noopener">Waze</a>
    </div>
  </article>`;
}

function renderList() {
  const el = $('#list');
  const count = $('#count');
  if (state.status === 'loading') {
    el.innerHTML = '<div class="sk"></div>'.repeat(6);
    count.textContent = 'Loading car parks…';
    return;
  }
  if (state.status === 'error') {
    count.textContent = '';
    el.innerHTML = `<div class="state"><h3>We could not load the car parks</h3>
      <p>Check that data.js is in the same folder as index.html and try again.</p>
      <button class="btn primary" type="button" data-action="retry">Try again</button></div>`;
    return;
  }
  const rows = visibleParkings();
  count.textContent = `${rows.length} of ${state.parkings.length} car parks`;
  if (!rows.length) {
    el.innerHTML = `<div class="state"><h3>No car parks match these filters</h3>
      <p>Try a different area or remove a filter to see more results.</p>
      <button class="btn primary" type="button" data-action="clear">Clear filters</button></div>`;
    return;
  }
  el.innerHTML = rows.map(cardHTML).join('');
}

function renderFilters() {
  const districts = DISTRICT_ORDER.filter((d) => state.parkings.some((p) => p.district === d));
  $('#districts').innerHTML = ['all', ...districts].map((d) =>
    `<button class="chip" type="button" data-action="district" data-d="${esc(d)}" aria-pressed="${state.filters.district === d}">${d === 'all' ? 'All areas' : esc(d)}</button>`).join('');
  $('#features').innerHTML = Object.entries(FEATURES).map(([k, v]) =>
    `<button class="chip" type="button" data-action="feature" data-f="${k}" aria-pressed="${state.filters.features.has(k)}">${esc(v.label)}</button>`).join('');
  $$('.seg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === state.filters.vehicle)));
}

function renderUpdated() {
  if (state.status !== 'ready') { $('#updated').textContent = ''; return; }
  const newest = Math.max(...state.parkings.map((p) => p.updatedAt));
  $('#updated').textContent = 'Latest update ' + timeAgo(newest);
}

/* ---------- Rendering: coupons ---------- */
function isExpired(c) { return new Date(c.validUntil + 'T23:59:59') < new Date(); }
function fmtDate(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
function vehicleLabel(v) { return v === 'ev' ? 'Electric only' : 'All vehicles'; }

function couponHTML(c) {
  const expired = isExpired(c);
  const where = c.kind === 'shop'
    ? 'Near ' + esc(state.parkings.find((p) => p.id === c.nearParking)?.name || 'partner car park')
    : c.applies.map((id) => esc(state.parkings.find((p) => p.id === id)?.name || id)).join(', ');
  return `<article class="card coupon">
    <div class="card-head"><div><h3>${esc(c.title)}</h3><p class="sub">${esc(vehicleLabel(c.vehicle))} · ${c.kind === 'shop' ? 'Shop deal' : 'Parking deal'}</p></div></div>
    <p>${esc(c.description)}</p>
    <div class="code-row">
      <span class="code" aria-label="Coupon code">${esc(c.code)}</span>
      <button class="btn primary" type="button" data-action="copy" data-code="${esc(c.code)}" ${expired ? 'disabled' : ''}>Copy</button>
    </div>
    <p class="sub">${expired ? 'Expired ' : 'Valid until '}${fmtDate(c.validUntil)} · ${where}</p>
    <div class="card-foot"><button class="btn" type="button" data-action="rules" data-code="${esc(c.code)}">Rules</button></div>
  </article>`;
}

function renderCoupons() {
  $('#couponList').innerHTML = state.coupons.map(couponHTML).join('');
  const active = state.coupons.filter((c) => !isExpired(c)).length;
  const badge = $('#couponCount');
  badge.textContent = active;
  badge.hidden = !active;
}

/* Savings calculator */
function saving(c, p, hours) {
  const rate = p.pricePerHour;
  const base = rate * hours;
  switch (c.calc.kind) {
    case 'percentFirstHour': return (rate * c.calc.value) / 100;
    case 'percentTotal': return (base * c.calc.value) / 100;
    case 'freeHours': return rate * Math.min(hours, c.calc.value);
    case 'flatMax': return Math.max(0, base - c.calc.value);
    default: return 0;
  }
}

function fillSimParkings() {
  const options = state.parkings.filter((p) => couponsFor(p).some((c) => c.kind === 'parking'));
  const current = $('#simP').value;
  $('#simP').innerHTML = options.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
  if (current && options.some((p) => p.id === current)) $('#simP').value = current;
  fillSimCoupons();
}

function fillSimCoupons() {
  const p = state.parkings.find((x) => x.id === $('#simP').value);
  const list = p ? couponsFor(p).filter((c) => c.kind === 'parking' && !isExpired(c)) : [];
  $('#simC').innerHTML = list.length
    ? list.map((c) => `<option value="${esc(c.id)}">${esc(c.code)} · ${esc(c.title)}</option>`).join('')
    : '<option value="">No coupon available</option>';
  renderSim();
}

function renderSim() {
  const hours = Number($('#simH').value);
  $('#simHOut').textContent = hours + ' h';
  const p = state.parkings.find((x) => x.id === $('#simP').value);
  const c = state.coupons.find((x) => x.id === $('#simC').value);
  const out = $('#simResult');
  if (!p || !c) { out.textContent = 'Choose a car park with an active coupon to see your savings.'; return; }
  const base = p.pricePerHour * hours;
  const save = Math.min(base, saving(c, p, hours));
  out.innerHTML = `Standard price ${eur.format(base)} · with <b>${esc(c.code)}</b> ${eur.format(base - save)}<br>You save <strong>${eur.format(save)}</strong>`;
}

/* ---------- Dialogs ---------- */
const dlg = $('#dlg');
function openDialog(title, html) {
  $('#dlgTitle').textContent = title;
  $('#dlgBody').innerHTML = html;
  if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
}
function closeDialog() {
  if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
}

function openDetails(id) {
  const p = state.parkings.find((x) => x.id === id);
  if (!p) return;
  const links = mapLinks(p);
  const coupons = couponsFor(p);
  const evBlock = p.ev
    ? `<section><h3>Electric vehicles</h3><dl class="meta-list">
        <dt>Free bays</dt><dd>${p.ev.free} of ${p.ev.total}</dd>
        <dt>Connectors</dt><dd>${esc(p.ev.connectors.join(', '))}</dd>
        <dt>Power</dt><dd>${p.ev.powerKw} kW</dd>
        <dt>Network</dt><dd>${esc(p.ev.network)}</dd>
        <dt>Charging cost</dt><dd>${esc(p.ev.chargingNote)}</dd></dl></section>`
    : '<section><h3>Electric vehicles</h3><p class="muted">No charging points at this car park.</p></section>';
  const couponBlock = coupons.length
    ? `<section><h3>Coupons</h3>${coupons.map((c) => `<div class="mini-coupon"><div><b>${esc(c.code)}</b><br><span class="sub">${esc(c.title)}</span></div>
        <div><button class="btn" type="button" data-action="rules" data-code="${esc(c.code)}">Rules</button>
        <button class="btn primary" type="button" data-action="copy" data-code="${esc(c.code)}">Copy</button></div></div>`).join('')}</section>`
    : '';
  openDialog(p.name, `
    <p class="sub">${esc(p.address)}, ${esc(p.district)} · ${esc(KIND[p.kind])}</p>
    <section><h3>Prices and rules</h3><dl class="meta-list">
      <dt>Price</dt><dd>${esc(priceLabel(p))}${p.firstHourFree ? ' (first hour free)' : ''}</dd>
      ${p.dayCap ? `<dt>Day cap</dt><dd>${esc(eur.format(p.dayCap))}</dd>` : ''}
      <dt>Hours</dt><dd>${esc(p.hours)}</dd>
      <dt>Evenings &amp; Sundays</dt><dd>${p.freeEveningsSunday ? 'Free' : 'Standard rate'}</dd>
      <dt>Max stay</dt><dd>${p.maxStayHours ? p.maxStayHours + ' hours' : 'No limit'}</dd>
      <dt>Max height</dt><dd>${p.heightM ? p.heightM.toFixed(2) + ' m' : 'No limit'}</dd>
      <dt>Accessible bays</dt><dd>${p.prm ? 'Yes' : 'No'}</dd>
      <dt>Zone rules</dt><dd>${esc(p.rules)}</dd></dl></section>
    ${evBlock}
    ${couponBlock}
    <div class="card-foot"><a class="btn primary" href="${links.google}" target="_blank" rel="noopener">Open in Google Maps</a>
      <a class="btn" href="${links.waze}" target="_blank" rel="noopener">Open in Waze</a></div>`);
}

function openRules(code) {
  const c = state.coupons.find((x) => x.code === code);
  if (!c) return;
  openDialog(c.title, `<dl class="meta-list">
    <dt>Code</dt><dd><b>${esc(c.code)}</b></dd>
    <dt>Valid until</dt><dd>${fmtDate(c.validUntil)}${isExpired(c) ? ' (expired)' : ''}</dd>
    <dt>Valid hours</dt><dd>${esc(c.hours)}</dd>
    <dt>Vehicles</dt><dd>${esc(vehicleLabel(c.vehicle))}</dd>
    <dt>Conditions</dt><dd>${esc(c.conditions)}</dd></dl>
    <div class="card-foot"><button class="btn primary" type="button" data-action="copy" data-code="${esc(c.code)}">Copy code</button></div>`);
}

/* ---------- Toast + clipboard ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    toast('Copied!');
    return;
  } catch { /* fall through to the legacy path */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = code;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    toast(ok ? 'Copied!' : 'Select the code and copy it');
  } catch {
    toast('Select the code and copy it');
  }
}

/* ---------- Theme ---------- */
function effectiveTheme() {
  return document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
function syncThemeButton() {
  const dark = effectiveTheme() === 'dark';
  const btn = $('#themeBtn');
  btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  btn.innerHTML = dark
    ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>'
    : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M21 14.5A9 9 0 0 1 9.5 3a9 9 0 1 0 11.5 11.5z"/></svg>';
}
function toggleTheme() {
  const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  store.set('luxpark:theme', next);
  syncThemeButton();
}

/* ---------- Routing (hash) ---------- */
function route() {
  const tab = location.hash === '#coupons' ? 'coupons' : 'parking';
  $('#view-parking').hidden = tab !== 'parking';
  $('#view-coupons').hidden = tab !== 'coupons';
  $$('.tabs a').forEach((a) => {
    if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

/* ---------- Events ---------- */
document.addEventListener('click', (e) => {
  if (e.target === dlg) { closeDialog(); return; }
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const f = state.filters;
  switch (el.dataset.action) {
    case 'vehicle': f.vehicle = el.dataset.v; if (f.vehicle !== 'ev') f.features.delete('fast'); renderFilters(); renderList(); break;
    case 'district': f.district = el.dataset.d; renderFilters(); renderList(); break;
    case 'feature': {
      const k = el.dataset.f;
      if (f.features.has(k)) f.features.delete(k); else f.features.add(k);
      renderFilters(); renderList(); break;
    }
    case 'clear': f.q = ''; f.district = 'all'; f.features.clear(); $('#q').value = ''; renderFilters(); renderList(); break;
    case 'fav': {
      const id = el.dataset.id;
      if (state.favs.has(id)) state.favs.delete(id); else state.favs.add(id);
      store.set('luxpark:favs', [...state.favs]);
      renderList();
      $(`.fav[data-id="${CSS.escape(id)}"]`)?.focus();
      break;
    }
    case 'details': openDetails(el.dataset.id); break;
    case 'rules': openRules(el.dataset.code); break;
    case 'copy': copyCode(el.dataset.code); break;
    case 'close': closeDialog(); break;
    case 'theme': toggleTheme(); break;
    case 'retry': boot(); break;
  }
});

$('#q').addEventListener('input', (e) => { state.filters.q = e.target.value; renderList(); });
$('#sort').addEventListener('change', (e) => { state.filters.sort = e.target.value; renderList(); });
$('#simP').addEventListener('change', fillSimCoupons);
$('#simC').addEventListener('change', renderSim);
$('#simH').addEventListener('input', renderSim);
window.addEventListener('hashchange', route);

/* ---------- Simulated live updates ---------- */
let ticker;
function drift(value, max) {
  const delta = Math.round((Math.random() - 0.5) * 2 * Math.max(1, max * 0.04));
  return Math.min(max, Math.max(0, value + delta));
}
function startTicker() {
  clearInterval(ticker);
  ticker = setInterval(() => {
    const picks = [...state.parkings].sort(() => Math.random() - 0.5).slice(0, 3);
    const now = Date.now();
    picks.forEach((p) => {
      p.free = drift(p.free, p.capacity);
      if (p.ev) p.ev.free = drift(p.ev.free, p.ev.total);
      p.updatedAt = now;
    });
    if (state.status === 'ready' && !dlg.open) { renderList(); renderUpdated(); }
  }, 8000);
}

/* ---------- Boot ---------- */
async function boot() {
  state.status = 'loading';
  renderList();
  try {
    const data = await loadData();
    state.parkings = data.parkings;
    state.coupons = data.coupons;
    state.meta = data.meta;
    state.status = 'ready';
    $('#demoNote').hidden = !(data.meta && data.meta.source === 'demo');
    renderFilters();
    renderList();
    renderUpdated();
    renderCoupons();
    fillSimParkings();
    startTicker();
  } catch (err) {
    console.error(err);
    state.status = 'error';
    renderList();
  }
}

const savedTheme = store.get('luxpark:theme', null);
if (savedTheme === 'dark' || savedTheme === 'light') document.documentElement.dataset.theme = savedTheme;
syncThemeButton();
route();
boot();