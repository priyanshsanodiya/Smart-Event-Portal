/* ============================================================
   utils.js  —  Toast, modal, theme, CSV, tag helpers
   ============================================================ */

/* ---- Theme ---- */
function toggleTheme() {
  const cur  = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  document.querySelector('.theme-toggle').textContent = next === 'dark' ? '🌙' : '☀️';
  localStorage.setItem('ef_theme', next);
}
function applyStoredTheme() {
  const t = localStorage.getItem('ef_theme') || 'light';
  document.documentElement.setAttribute('data-theme', t);
  const btn = document.querySelector('.theme-toggle');
  if (btn) btn.textContent = t === 'dark' ? '🌙' : '☀️';
}

/* ---- Toast ---- */
function showToast(icon, title, sub = '') {
  const wrap  = document.getElementById('toastWrap');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <div class="toast-text">
      <div class="toast-title">${title}</div>
      ${sub ? `<div class="toast-sub">${sub}</div>` : ''}
    </div>`;
  wrap.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3800);
}

/* ---- Modal ---- */
function openModal(id)  { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.modal-overlay').forEach(o =>
    o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); })
  );
});

/* ---- Tags ---- */
function tagClass(cat) {
  return { technology: 'tag-tech', business: 'tag-biz', design: 'tag-design', health: 'tag-health' }[cat] || 'tag-tech';
}
function tagLabel(cat) {
  return { technology: 'Technology', business: 'Business', design: 'Design', health: 'Health' }[cat] || cat;
}
function bgColor(cat) {
  return { technology: '#ece8ff', business: '#e5f5f1', design: '#fef6e7', health: '#fff0eb' }[cat] || '#f0eeff';
}
function fmtDate(dateStr, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', opts);
}

/* ---- CSV Export ---- */
function buildCSV(rows) {
  return rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
}
function downloadCSV(csv, filename) {
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
    download: filename
  });
  a.click();
}

async function exportCSV() {
  try {
    const data = await apiFetch('/registrations?limit=1000');
    const rows = [
      ['Ticket ID', 'Name', 'Email', 'Event', 'Date', 'Status'],
      ...data.registrations.map(r => [r.id, r.name, r.email, r.event_title, r.created_at?.slice(0,10), r.status])
    ];
    downloadCSV(buildCSV(rows), 'eventflow_registrations.csv');
    showToast('📤', 'Exported!', 'Registration data downloaded.');
  } catch (err) {
    showToast('❌', 'Export failed', err.message || 'Could not fetch data.');
  }
}

async function exportMyTickets() {
  if (!registrations.length) { showToast('ℹ️', 'No tickets', 'Register for an event first!'); return; }
  const rows = [
    ['Ticket ID', 'Event', 'Date', 'Venue', 'Name', 'Email', 'Price (₹)', 'Status'],
    ...registrations.map(r => [r.id, r.event_title, r.event_date, r.event_location, r.name, r.email, r.event_price, r.status])
  ];
  downloadCSV(buildCSV(rows), 'my_tickets.csv');
  showToast('📤', 'Exported!', 'Your tickets downloaded as CSV.');
}

function downloadTicket() {
  showToast('⬇', 'Ticket Downloaded!', 'Your ticket PDF is ready (demo).');
  closeModal('ticketModal');
}

/* ---- Nav auth state ---- */
function updateNavForAuth() {
  const loggedIn  = !!getToken() && !!currentUser;
  const actionsEl = document.querySelector('.nav-actions');
  const adminLink = document.getElementById('adminNavLink');

  // Show/hide Admin nav link
  if (adminLink) adminLink.style.display = (loggedIn && currentUser.role === 'admin') ? 'inline' : 'none';

  if (!actionsEl) return;

  if (loggedIn) {
    const initials = ((currentUser.first_name?.[0] || '') + (currentUser.last_name?.[0] || '')).toUpperCase();
    actionsEl.innerHTML = `
      <div class="theme-toggle" onclick="toggleTheme()" title="Toggle dark mode">☀️</div>
      <div style="display:flex;align-items:center;gap:0.5rem;font-family:'Syne',sans-serif;font-size:13px;font-weight:600;">
        <div class="avatar" style="width:32px;height:32px;font-size:12px;">${initials}</div>
        <span style="color:var(--text2);">${currentUser.first_name}</span>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="doLogout()">Sign Out</button>`;
  } else {
    actionsEl.innerHTML = `
      <div class="theme-toggle" onclick="toggleTheme()" title="Toggle dark mode">☀️</div>
      <button class="btn btn-ghost btn-sm" onclick="showPage('login')">Sign In</button>
      <button class="btn btn-primary btn-sm" onclick="showPage('signup')">Get Started</button>`;
  }
  applyStoredTheme();
}

function doLogout() {
  removeToken();
  currentUser = null;
  localStorage.removeItem('ef_user');
  registrations = [];
  updateNavForAuth();
  showPage('home');
  showToast('👋', 'Signed out', 'See you next time!');
}
