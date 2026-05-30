/* ============================================================
   pages/dashboard.js  —  Admin Dashboard (API-driven)
   ============================================================ */

function buildDashboardPage() {
  return `
  <div class="dash-layout">
    <aside class="dash-sidebar">
      <div class="dash-sidebar-section">
        <div class="dash-sidebar-label">Overview</div>
        <div class="sidebar-link active" onclick="showDashTab('overview',this)">
          <span class="sidebar-link-icon">📊</span> Dashboard
        </div>
        <div class="sidebar-link" onclick="showDashTab('events_mgmt',this)">
          <span class="sidebar-link-icon">📅</span> Events
          <span class="sidebar-badge" id="evCountBadge">—</span>
        </div>
        <div class="sidebar-link" onclick="showDashTab('participants',this)">
          <span class="sidebar-link-icon">👥</span> Participants
        </div>
        <div class="sidebar-link" onclick="showDashTab('reports',this)">
          <span class="sidebar-link-icon">📈</span> Reports
        </div>
      </div>
      <div class="dash-sidebar-section">
        <div class="dash-sidebar-label">Management</div>
        <div class="sidebar-link" onclick="showDashTab('add_event',this)">
          <span class="sidebar-link-icon">➕</span> Add Event
        </div>
        <div class="sidebar-link" onclick="showDashTab('settings',this)">
          <span class="sidebar-link-icon">⚙️</span> Settings
        </div>
      </div>
    </aside>

    <main class="dash-main">

      <!-- OVERVIEW -->
      <div id="dash-overview">
        <div class="mb-4">
          <h2 style="font-size:1.5rem;margin-bottom:0.25rem;">Admin Dashboard</h2>
          <p style="color:var(--text2);font-size:14px;">Welcome back! Here's what's happening.</p>
        </div>
        <div class="stats-grid">
          <div class="stat-card stat-accent">
            <div class="stat-card-label">Total Events</div>
            <div class="stat-card-value" id="dashStatEvents">—</div>
            <div class="stat-card-change change-up" id="dashStatEventsActive">— active</div>
          </div>
          <div class="stat-card stat-teal">
            <div class="stat-card-label">Registrations</div>
            <div class="stat-card-value" id="dashStatRegs">—</div>
            <div class="stat-card-change change-up" id="dashStatRegsConf">— confirmed</div>
          </div>
          <div class="stat-card stat-purple">
            <div class="stat-card-label">Revenue</div>
            <div class="stat-card-value" id="dashStatRev">—</div>
            <div class="stat-card-change change-up">From confirmed registrations</div>
          </div>
          <div class="stat-card stat-amber">
            <div class="stat-card-label">Total Users</div>
            <div class="stat-card-value" id="dashStatUsers">—</div>
            <div class="stat-card-change change-up">Registered accounts</div>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:2rem;">
          <div class="chart-wrap">
            <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:14px;margin-bottom:1rem;">Registrations by Month</div>
            <div class="chart-bar-wrap" id="regChart"><div style="color:var(--text3);font-size:13px;">Loading…</div></div>
            <div class="chart-labels" id="regChartLabels"></div>
          </div>
          <div class="chart-wrap">
            <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:14px;margin-bottom:1rem;">Events by Category</div>
            <div style="display:flex;flex-direction:column;gap:0.75rem;" id="catChart"><div style="color:var(--text3);font-size:13px;">Loading…</div></div>
          </div>
        </div>

        <div class="table-wrap">
          <div class="table-header">
            <span class="table-title">Recent Registrations</span>
            <button class="btn btn-secondary btn-sm" onclick="exportCSV()">📤 Export CSV</button>
          </div>
          <table>
            <thead><tr><th>Participant</th><th>Event</th><th>Date</th><th>Status</th></tr></thead>
            <tbody id="recentRegsTable"><tr><td colspan="4" style="text-align:center;color:var(--text3);">Loading…</td></tr></tbody>
          </table>
        </div>
      </div>

      <!-- EVENTS MANAGEMENT -->
      <div id="dash-events_mgmt" style="display:none;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem;">
          <h2 style="font-size:1.5rem;">Manage Events</h2>
          <button class="btn btn-primary btn-sm" onclick="showDashTab('add_event',null)">+ Add New Event</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Event</th><th>Category</th><th>Date</th><th>Capacity</th><th>Registered</th><th>Status</th><th></th></tr></thead>
            <tbody id="adminEventsTable"><tr><td colspan="7" style="text-align:center;color:var(--text3);">Loading…</td></tr></tbody>
          </table>
        </div>
      </div>

      <!-- PARTICIPANTS -->
      <div id="dash-participants" style="display:none;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem;">
          <h2 style="font-size:1.5rem;">All Participants</h2>
          <button class="btn btn-secondary btn-sm" onclick="exportCSV()">📤 Export CSV</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Participant</th><th>Email</th><th>Event</th><th>Ticket ID</th><th>Status</th></tr></thead>
            <tbody id="allParticipantsTable"><tr><td colspan="5" style="text-align:center;color:var(--text3);">Loading…</td></tr></tbody>
          </table>
        </div>
      </div>

      <!-- REPORTS -->
      <div id="dash-reports" style="display:none;">
        <h2 style="font-size:1.5rem;margin-bottom:1.5rem;">Analytics & Reports</h2>
        <div class="stats-grid" id="reportsStats">
          <div class="stat-card stat-accent"><div class="stat-card-label">Total Revenue</div><div class="stat-card-value" id="repRevenue">—</div></div>
          <div class="stat-card stat-teal"><div class="stat-card-label">Confirmed Regs</div><div class="stat-card-value" id="repConfirmed">—</div></div>
          <div class="stat-card stat-purple"><div class="stat-card-label">Active Events</div><div class="stat-card-value" id="repActiveEvs">—</div></div>
          <div class="stat-card stat-amber"><div class="stat-card-label">Total Users</div><div class="stat-card-value" id="repUsers">—</div></div>
        </div>
        <div class="chart-wrap" style="margin-top:1.5rem;">
          <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:14px;margin-bottom:1rem;">Monthly Registration Trend</div>
          <div class="chart-bar-wrap" id="revChart"></div>
          <div class="chart-labels" id="revChartLabels"></div>
        </div>
      </div>

      <!-- ADD EVENT -->
      <div id="dash-add_event" style="display:none;">
        <h2 style="font-size:1.5rem;margin-bottom:1.5rem;">Add New Event</h2>
        <div style="max-width:700px;background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-lg);padding:2rem;">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Event Title *</label>
              <input type="text" class="form-input" id="newEventTitle" placeholder="Enter event name" />
            </div>
            <div class="form-group">
              <label class="form-label">Category *</label>
              <select class="form-select" id="newEventCat">
                <option value="technology">Technology</option>
                <option value="business">Business</option>
                <option value="design">Design</option>
                <option value="health">Health</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Date *</label>
              <input type="date" class="form-input" id="newEventDate" />
            </div>
            <div class="form-group">
              <label class="form-label">Time *</label>
              <input type="time" class="form-input" id="newEventTime" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Location *</label>
            <input type="text" class="form-input" id="newEventLocation" placeholder="Venue name, City" />
          </div>
          <div class="form-group">
            <label class="form-label">Organiser *</label>
            <input type="text" class="form-input" id="newEventOrganiser" placeholder="Organisation name" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Ticket Price (₹)</label>
              <input type="number" class="form-input" id="newEventPrice" placeholder="0 for free" min="0" />
            </div>
            <div class="form-group">
              <label class="form-label">Capacity *</label>
              <input type="number" class="form-input" id="newEventCap" placeholder="100" min="1" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Emoji Icon</label>
            <input type="text" class="form-input" id="newEventEmoji" placeholder="🎉" maxlength="4" />
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea class="form-textarea" id="newEventDesc" placeholder="Describe your event…"></textarea>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:1rem;">
            <button class="btn btn-secondary" onclick="showDashTab('events_mgmt',null)">Cancel</button>
            <button class="btn btn-primary" id="createEventBtn" onclick="createEvent()">Create Event</button>
          </div>
        </div>
      </div>

      <!-- SETTINGS -->
      <div id="dash-settings" style="display:none;">
        <h2 style="font-size:1.5rem;margin-bottom:1.5rem;">Portal Settings</h2>
        <div style="max-width:600px;background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-lg);padding:2rem;">
          <div class="form-group">
            <label class="form-label">Portal Name</label>
            <input type="text" class="form-input" value="EventFlow Portal" />
          </div>
          <div class="form-group">
            <label class="form-label">Admin Email</label>
            <input type="email" class="form-input" value="admin@eventflow.in" />
          </div>
          <div class="form-group">
            <label class="form-label">Notification Preference</label>
            <select class="form-select">
              <option>Email + SMS</option><option>Email Only</option><option>None</option>
            </select>
          </div>
          <div class="divider"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0.75rem 0;border-bottom:1px solid var(--border);">
            <div><div class="font-bold" style="font-size:14px;">Dark Mode</div><div class="text-sm text-muted">Toggle portal theme</div></div>
            <button class="btn btn-secondary btn-sm" onclick="toggleTheme()">Toggle</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:0.75rem 0;">
            <div><div class="font-bold" style="font-size:14px;">QR Tickets</div><div class="text-sm text-muted">Auto-generate QR on registration</div></div>
            <input type="checkbox" checked style="width:18px;height:18px;accent-color:var(--accent);" />
          </div>
          <div style="margin-top:1.5rem;display:flex;justify-content:flex-end;">
            <button class="btn btn-primary" onclick="showToast('✅','Settings saved!','Your changes have been applied.')">Save Settings</button>
          </div>
        </div>
      </div>

    </main>
  </div>`;
}

async function renderDashboardPage() {
  if (!getToken() || !currentUser || currentUser.role !== 'admin') {
    document.getElementById('page-dashboard').innerHTML = `
      <div class="section"><div class="section-inner"><div class="empty-state">
        <div class="empty-state-icon">🔒</div>
        <p>Admin access required. Please sign in with an admin account.</p>
        <button class="btn btn-primary" style="margin-top:1rem;" onclick="showPage('login')">Sign In →</button>
      </div></div></div>`;
    return;
  }

  const page = document.getElementById('page-dashboard');
  if (!page.dataset.built) { page.innerHTML = buildDashboardPage(); page.dataset.built = '1'; }

  await loadDashboardData();
}

async function loadDashboardData() {
  try {
    const data = await apiFetch('/admin/stats');
    renderStatCards(data);
    renderRegChart(data.monthly_registrations);
    renderCatChart(data.category_breakdown);
    renderRecentRegs(data.recent_registrations);
    await loadAdminEvents();
    await loadParticipants();
  } catch (err) {
    showToast('❌', 'Dashboard error', err.message || 'Could not load stats.');
  }
}

function renderStatCards(data) {
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('dashStatEvents',      data.stats.events.total);
  set('dashStatEventsActive',data.stats.events.active + ' active');
  set('dashStatRegs',        data.stats.registrations.total);
  set('dashStatRegsConf',    data.stats.registrations.confirmed + ' confirmed');
  set('dashStatRev',         '₹' + Number(data.stats.revenue.total).toLocaleString());
  set('dashStatUsers',       data.stats.users.total);
  set('evCountBadge',        data.stats.events.total);
  // Reports tab
  set('repRevenue',    '₹' + Number(data.stats.revenue.total).toLocaleString());
  set('repConfirmed',  data.stats.registrations.confirmed);
  set('repActiveEvs',  data.stats.events.active);
  set('repUsers',      data.stats.users.total);
}

function renderRegChart(monthly = []) {
  const chartEl  = document.getElementById('regChart');
  const labelsEl = document.getElementById('regChartLabels');
  if (!chartEl) return;

  if (!monthly.length) {
    chartEl.innerHTML = '<div style="color:var(--text3);font-size:13px;align-self:center;">No data yet</div>';
    return;
  }

  const max = Math.max(...monthly.map(m => m.count), 1);
  chartEl.innerHTML = monthly.map(m =>
    `<div class="chart-bar" style="height:${Math.round((m.count / max) * 110)}px;" title="${m.month}: ${m.count}"></div>`
  ).join('');

  if (labelsEl) {
    labelsEl.innerHTML = monthly.map(m =>
      `<span>${m.month?.slice(5) || ''}</span>`
    ).join('');
  }

  // Mirror to reports chart
  const revEl  = document.getElementById('revChart');
  const revLbl = document.getElementById('revChartLabels');
  if (revEl) {
    revEl.innerHTML = monthly.map(m =>
      `<div class="chart-bar" style="height:${Math.round((m.count / max) * 110)}px;background:var(--teal);" title="${m.month}: ${m.count}"></div>`
    ).join('');
  }
  if (revLbl) {
    revLbl.innerHTML = monthly.map(m => `<span>${m.month?.slice(5) || ''}</span>`).join('');
  }
}

function renderCatChart(cats = []) {
  const el = document.getElementById('catChart');
  if (!el) return;
  if (!cats.length) { el.innerHTML = '<div style="color:var(--text3);font-size:13px;">No data yet</div>'; return; }

  const max    = Math.max(...cats.map(c => c.count), 1);
  const colors = { technology: 'var(--purple)', business: 'var(--teal)', design: 'var(--amber)', health: 'var(--accent)' };

  el.innerHTML = cats.map(c => `
    <div style="display:flex;align-items:center;gap:0.75rem;">
      <span style="font-size:12px;font-family:'Syne',sans-serif;width:90px;flex-shrink:0;text-transform:capitalize;">${c.category}</span>
      <div style="flex:1;background:var(--bg3);border-radius:100px;height:8px;overflow:hidden;">
        <div style="width:${Math.round((c.count / max) * 100)}%;height:100%;background:${colors[c.category] || 'var(--accent)'};border-radius:100px;"></div>
      </div>
      <span style="font-size:12px;color:var(--text3);font-family:'Syne',sans-serif;">${c.count}</span>
    </div>`).join('');
}

function renderRecentRegs(regs = []) {
  const tbody = document.getElementById('recentRegsTable');
  if (!tbody) return;
  if (!regs.length) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text3);">No registrations yet.</td></tr>';
    return;
  }
  tbody.innerHTML = regs.map(r => `
    <tr>
      <td><div style="display:flex;align-items:center;gap:10px;">
        <div class="avatar avatar-sm">${(r.name || r.first_name || '?')[0].toUpperCase()}</div>
        ${r.name || (r.first_name + ' ' + r.last_name)}
      </div></td>
      <td style="color:var(--text2);font-size:13px;">${(r.event_title || '').substring(0, 28)}${(r.event_title || '').length > 28 ? '…' : ''}</td>
      <td style="color:var(--text2);font-size:13px;">${r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN', {day:'numeric',month:'short'}) : '—'}</td>
      <td><span class="badge ${r.status === 'confirmed' ? 'badge-success' : r.status === 'cancelled' ? 'badge-danger' : 'badge-pending'}">${r.status}</span></td>
    </tr>`).join('');
}

async function loadAdminEvents() {
  const tbody = document.getElementById('adminEventsTable');
  if (!tbody) return;
  try {
    const data = await apiFetch('/events?status=all&limit=100');
    if (!data.events.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text3);">No events yet.</td></tr>';
      return;
    }
    tbody.innerHTML = data.events.map(ev => `
      <tr>
        <td><b style="font-size:13px;">${ev.title.substring(0, 32)}${ev.title.length > 32 ? '…' : ''}</b></td>
        <td><span class="event-tag ${tagClass(ev.category)}">${tagLabel(ev.category)}</span></td>
        <td style="font-size:13px;color:var(--text2);">${fmtDate(ev.date)}</td>
        <td style="font-size:13px;">${ev.capacity}</td>
        <td style="font-size:13px;">${ev.registered_count || 0}</td>
        <td><span class="badge ${ev.status === 'active' ? 'badge-success' : 'badge-danger'}">${ev.status}</span></td>
        <td>
          <button class="btn btn-ghost btn-sm" onclick="deleteEvent('${ev.id}','${ev.title.replace(/'/g,'')}')">Delete</button>
        </td>
      </tr>`).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text3);">Failed to load events.</td></tr>';
  }
}

async function loadParticipants() {
  const tbody = document.getElementById('allParticipantsTable');
  if (!tbody) return;
  try {
    const data = await apiFetch('/registrations?limit=100');
    if (!data.registrations.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text3);">No participants yet.</td></tr>';
      return;
    }
    tbody.innerHTML = data.registrations.map(p => `
      <tr>
        <td><div style="display:flex;align-items:center;gap:10px;">
          <div class="avatar avatar-sm">${(p.name || p.first_name || '?')[0].toUpperCase()}</div>
          ${p.name || (p.first_name + ' ' + p.last_name)}
        </div></td>
        <td style="font-size:13px;color:var(--text2);">${p.email}</td>
        <td style="font-size:13px;color:var(--text2);">${(p.event_title || '').substring(0, 25)}${(p.event_title || '').length > 25 ? '…' : ''}</td>
        <td style="font-size:12px;font-family:'Syne',sans-serif;color:var(--accent);">${p.id}</td>
        <td><span class="badge ${p.status === 'confirmed' ? 'badge-success' : 'badge-danger'}">${p.status}</span></td>
      </tr>`).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text3);">Failed to load participants.</td></tr>';
  }
}

/* ---- Tab switcher ---- */
function showDashTab(tab, el) {
  document.querySelectorAll('[id^="dash-"]').forEach(d => d.style.display = 'none');
  const target = document.getElementById('dash-' + tab);
  if (target) target.style.display = 'block';
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
  if (el) el.classList.add('active');

  if (tab === 'events_mgmt') loadAdminEvents();
  if (tab === 'participants') loadParticipants();
  if (tab === 'reports') loadDashboardData();
}

/* ---- Create Event ---- */
async function createEvent() {
  const title     = document.getElementById('newEventTitle').value.trim();
  const date      = document.getElementById('newEventDate').value;
  const time      = document.getElementById('newEventTime').value;
  const location  = document.getElementById('newEventLocation').value.trim();
  const organiser = document.getElementById('newEventOrganiser').value.trim();
  const capacity  = document.getElementById('newEventCap').value;

  if (!title || !date || !time || !location || !organiser || !capacity) {
    showToast('⚠️', 'Missing fields', 'Please fill all required fields.');
    return;
  }

  const btn = document.getElementById('createEventBtn');
  btn.disabled = true; btn.textContent = 'Creating…';

  try {
    await apiFetch('/events', {
      method: 'POST',
      body: JSON.stringify({
        title,
        category:    document.getElementById('newEventCat').value,
        date,
        time,
        location,
        organiser,
        price:       parseFloat(document.getElementById('newEventPrice').value) || 0,
        capacity:    parseInt(capacity),
        emoji:       document.getElementById('newEventEmoji').value || '🎉',
        description: document.getElementById('newEventDesc').value
      })
    });

    ['newEventTitle','newEventDate','newEventTime','newEventLocation','newEventOrganiser',
     'newEventPrice','newEventCap','newEventEmoji','newEventDesc'].forEach(id => {
      document.getElementById(id).value = '';
    });

    showToast('✅', 'Event Created!', `"${title}" is now live.`);
    // Force dashboard rebuild on next visit
    document.getElementById('page-dashboard').removeAttribute('data-built');
    renderDashboardPage();
    showDashTab('events_mgmt', null);
  } catch (err) {
    showToast('❌', 'Failed to create event', err.message || 'Please try again.');
  } finally {
    btn.disabled = false; btn.textContent = 'Create Event';
  }
}

/* ---- Delete Event ---- */
async function deleteEvent(id, title) {
  if (!confirm(`Delete "${title}"? This will also remove all registrations.`)) return;
  try {
    await apiFetch('/events/' + id, { method: 'DELETE' });
    showToast('✅', 'Event deleted', `"${title}" has been removed.`);
    await loadAdminEvents();
    await loadDashboardData();
  } catch (err) {
    showToast('❌', 'Delete failed', err.message || 'Could not delete event.');
  }
}
