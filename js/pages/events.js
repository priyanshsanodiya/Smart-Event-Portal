/* ============================================================
   pages/events.js  —  Browse Events, event card builder,
                        filter/search, registration modal
   ============================================================ */

let activeFilter   = 'all';
let currentEventId = null;
let searchTimer    = null;

/* ---- Build events page shell ---- */
function buildEventsPage() {
  return `
    <div class="section" style="padding-bottom:0;">
      <div class="section-inner">
        <div class="section-header">
          <div class="section-eyebrow">Discover</div>
          <h2 class="section-title">Browse All Events</h2>
        </div>
        <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:1.5rem;">
          <div class="search-box">
            <span>🔍</span>
            <input type="text" id="searchInput" placeholder="Search events…" oninput="onSearchInput()" />
          </div>
        </div>
        <div class="filter-bar" id="filterBar">
          <div class="filter-chip active" onclick="setFilter(this,'all')">All</div>
          <div class="filter-chip" onclick="setFilter(this,'technology')">Technology</div>
          <div class="filter-chip" onclick="setFilter(this,'business')">Business</div>
          <div class="filter-chip" onclick="setFilter(this,'design')">Design</div>
          <div class="filter-chip" onclick="setFilter(this,'health')">Health</div>
        </div>
        <div class="events-grid" id="allEventGrid">
          <div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text3);">Loading events…</div>
        </div>
        <div style="padding-bottom:3rem;"></div>
      </div>
    </div>`;
}

async function renderEventsPage() {
  const page = document.getElementById('page-events');
  if (!page.dataset.built) { page.innerHTML = buildEventsPage(); page.dataset.built = '1'; }
  await fetchAndRenderEvents();
}

function onSearchInput() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(fetchAndRenderEvents, 350);
}

function setFilter(el, cat) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  activeFilter = cat;
  fetchAndRenderEvents();
}

async function fetchAndRenderEvents() {
  const grid = document.getElementById('allEventGrid');
  if (!grid) return;
  grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text3);">Loading…</div>';

  try {
    const q      = document.getElementById('searchInput')?.value.trim() || '';
    const params = new URLSearchParams({ status: 'active', limit: 50 });
    if (activeFilter !== 'all') params.set('category', activeFilter);
    if (q) params.set('search', q);

    const data = await apiFetch('/events?' + params.toString());
    EVENTS = data.events;

    grid.innerHTML = '';
    if (!data.events.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <div class="empty-state-icon">🔍</div>
          <p>No events found. Try a different filter or search term.</p>
        </div>`;
      return;
    }
    data.events.forEach(ev => makeEventCard(ev, grid));
  } catch (err) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="empty-state-icon">⚠️</div>
        <p>Could not load events. Make sure the server is running.</p>
      </div>`;
  }
}

/* ---- Event Card Builder (used by home + events pages) ---- */
function makeEventCard(ev, container) {
  const registered = ev.registered_count || 0;
  const spotsLeft  = ev.capacity - registered;
  const pct        = Math.min(100, Math.round((registered / ev.capacity) * 100));
  const priceHTML  = ev.price === 0
    ? `<span style="color:var(--teal);font-family:'Syne',sans-serif;font-weight:700;">Free</span>`
    : `<span style="font-family:'Syne',sans-serif;font-weight:700;">₹${Number(ev.price).toLocaleString()}</span>`;
  const soldOut = spotsLeft <= 0;

  const card = document.createElement('div');
  card.className = 'event-card';
  card.innerHTML = `
    <div class="event-card-img" style="background:${bgColor(ev.category)};">
      <div class="event-card-img-bg">${ev.emoji || '🎉'}</div>
      <div class="event-card-img-overlay"></div>
      <div class="event-card-tag-wrap">
        <span class="event-tag ${tagClass(ev.category)}">${tagLabel(ev.category)}</span>
      </div>
    </div>
    <div class="event-card-body">
      <h3 class="event-card-title">${ev.title}</h3>
      <div class="event-card-meta">
        <div class="event-meta-item"><span class="event-meta-icon">📅</span>${fmtDate(ev.date)} · ${ev.time}</div>
        <div class="event-meta-item"><span class="event-meta-icon">📍</span>${ev.location}</div>
        <div class="event-meta-item"><span class="event-meta-icon">👤</span>${ev.organiser}</div>
      </div>
      <div class="progress-bar-wrap">
        <div class="progress-bar" style="width:${pct}%"></div>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text3);margin-top:4px;font-family:'Syne',sans-serif;">
        <span>${registered} registered</span>
        <span>${soldOut ? '⚠️ Sold out' : spotsLeft + ' spots left'}</span>
      </div>
      <div class="event-card-footer">
        <div class="event-price">${priceHTML}</div>
        <button class="btn btn-primary btn-sm"
          onclick="event.stopPropagation(); openRegModal('${ev.id}')"
          ${soldOut ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>
          ${soldOut ? 'Sold Out' : 'Register →'}
        </button>
      </div>
    </div>`;

  if (!soldOut) card.addEventListener('click', () => openRegModal(ev.id));
  container.appendChild(card);
}

/* ---- Registration Modal ---- */
async function openRegModal(id) {
  if (!getToken()) {
    showToast('🔒', 'Sign in required', 'Please log in to register for events.');
    showPage('login');
    return;
  }

  currentEventId = id;
  let ev = EVENTS.find(e => e.id === id);

  // Fetch fresh event data (includes user_registered flag)
  try {
    const data = await apiFetch('/events/' + id);
    ev = data.event;
    // Update in local cache
    const idx = EVENTS.findIndex(e => e.id === id);
    if (idx !== -1) EVENTS[idx] = ev;
  } catch (err) {
    showToast('❌', 'Error', 'Could not load event details.');
    return;
  }

  if (ev.user_registered) {
    showToast('ℹ️', 'Already registered', 'You are already registered for this event.');
    return;
  }

  document.getElementById('regModalTitle').textContent = `Register — ${ev.title}`;
  document.getElementById('regModalSub').textContent =
    `${ev.location} · ${fmtDate(ev.date, { day: 'numeric', month: 'long', year: 'numeric' })}`;

  const priceStr = ev.price === 0 ? 'Free' : `₹${Number(ev.price).toLocaleString()}`;
  document.getElementById('regPriceDisp').textContent = priceStr;
  document.getElementById('regTotalDisp').textContent = priceStr;

  // Pre-fill name/email from current user
  if (currentUser) {
    document.getElementById('regName').value  = `${currentUser.first_name} ${currentUser.last_name}`;
    document.getElementById('regEmail').value = currentUser.email;
  }

  openModal('regModal');
}

async function completeRegistration() {
  const name  = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const terms = document.getElementById('regTerms').checked;

  if (!name || !email) { showToast('⚠️', 'Missing fields', 'Please fill in Name and Email.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('⚠️', 'Invalid email', 'Enter a valid email address.'); return; }
  if (!terms) { showToast('⚠️', 'Terms required', 'Please accept the event terms to continue.'); return; }

  const btn = document.querySelector('#regModal .btn-primary');
  btn.disabled = true;
  btn.textContent = 'Registering…';

  try {
    const data = await apiFetch('/registrations', {
      method: 'POST',
      body: JSON.stringify({
        event_id:     currentEventId,
        name,
        email,
        phone:        document.getElementById('regPhone').value,
        organisation: document.getElementById('regOrg').value,
        dietary:      document.getElementById('regDiet').value
      })
    });

    closeModal('regModal');
    ['regName','regEmail','regPhone','regOrg','regDiet'].forEach(id => { document.getElementById(id).value = ''; });
    document.getElementById('regTerms').checked = false;

    const ev = EVENTS.find(e => e.id === currentEventId) || {};
    showTicketModal(data.registration, ev);
    showToast('✅', 'Registered!', `Ticket ${data.registration.id} confirmed.`);

    // Refresh event list
    await fetchAndRenderEvents();
  } catch (err) {
    showToast('❌', 'Registration failed', err.message || 'Please try again.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirm Registration 🎟️';
  }
}

/* ---- Ticket Modal ---- */
function showTicketModal(reg, ev) {
  document.getElementById('ticketEventName').textContent = reg.event_title || ev.title || '—';
  document.getElementById('ticketEventDate').textContent =
    `📅 ${fmtDate(reg.event_date || ev.date, { weekday:'long', day:'numeric', month:'long', year:'numeric' })} · ${reg.event_time || ev.time}`;
  document.getElementById('ticketName').textContent  = reg.name;
  document.getElementById('ticketEmail').textContent = reg.email;
  document.getElementById('ticketId').textContent    = reg.id;
  document.getElementById('ticketVenue').textContent = reg.event_location || ev.location || '—';

  const qrEl = document.getElementById('ticketQR');
  qrEl.innerHTML = '';
  try {
    new QRCode(qrEl, {
      text: `EVENTFLOW:${reg.id}:${reg.email}`,
      width: 120, height: 120,
      colorDark: '#1a1714', colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  } catch(_) { qrEl.textContent = reg.id; }

  openModal('ticketModal');
}
