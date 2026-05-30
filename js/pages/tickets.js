/* ============================================================
   pages/tickets.js  —  My Tickets page (API-driven)
   ============================================================ */

async function renderMyTicketsPage() {
  const page = document.getElementById('page-mytickets');

  if (!getToken()) {
    page.innerHTML = `
      <div class="section">
        <div class="section-inner">
          <div class="empty-state">
            <div class="empty-state-icon">🔒</div>
            <p>Please sign in to view your tickets.</p>
            <button class="btn btn-primary" style="margin-top:1rem;" onclick="showPage('login')">Sign In →</button>
          </div>
        </div>
      </div>`;
    return;
  }

  page.innerHTML = `
    <div class="section">
      <div class="section-inner">
        <div class="section-header" style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:1rem;">
          <div>
            <div class="section-eyebrow">My Account</div>
            <h2 class="section-title" style="margin-bottom:0;">My Tickets</h2>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="exportMyTickets()">📤 Export CSV</button>
        </div>
        <div id="myTicketsContainer">
          <div style="text-align:center;padding:3rem;color:var(--text3);">Loading your tickets…</div>
        </div>
      </div>
    </div>`;

  try {
    const data = await apiFetch('/registrations/my');
    registrations = data.registrations;
    renderTicketList(data.registrations);
  } catch (err) {
    document.getElementById('myTicketsContainer').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <p>${err.message || 'Could not load tickets.'}</p>
      </div>`;
  }
}

function renderTicketList(regs) {
  const container = document.getElementById('myTicketsContainer');
  if (!regs.length) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🎟️</div>
        <p>No tickets yet. Register for an event to get started!</p>
        <button class="btn btn-primary" style="margin-top:1rem;" onclick="showPage('events')">Browse Events →</button>
      </div>`;
    return;
  }

  container.innerHTML = '';
  regs.forEach(reg => {
    const statusClass = reg.status === 'confirmed' ? 'badge-success' : 'badge-danger';
    const card = document.createElement('div');
    card.style.cssText = `
      background:var(--bg2);border:1px solid var(--border);
      border-radius:var(--radius-lg);padding:1.5rem;
      margin-bottom:1rem;display:flex;align-items:center;
      gap:1.5rem;flex-wrap:wrap;`;
    card.innerHTML = `
      <div style="font-size:2.5rem;">${reg.event_emoji || '🎟️'}</div>
      <div style="flex:1;min-width:200px;">
        <h3 style="font-size:1.05rem;margin-bottom:0.25rem;">${reg.event_title}</h3>
        <p style="font-size:13px;color:var(--text2);">📅 ${fmtDate(reg.event_date)} · ${reg.event_time}</p>
        <p style="font-size:13px;color:var(--text2);">📍 ${reg.event_location}</p>
      </div>
      <div style="text-align:center;">
        <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:13px;color:var(--accent);margin-bottom:6px;">${reg.id}</div>
        <span class="badge ${statusClass}">${reg.status}</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.5rem;">
        <button class="btn btn-secondary btn-sm" onclick="viewStoredTicket('${reg.id}')">View Ticket</button>
        ${reg.status === 'confirmed'
          ? `<button class="btn btn-ghost btn-sm" style="color:var(--accent);" onclick="cancelRegistration('${reg.id}')">Cancel</button>`
          : ''}
      </div>`;
    container.appendChild(card);
  });
}

function viewStoredTicket(ticketId) {
  const reg = registrations.find(r => r.id === ticketId);
  if (!reg) return;
  const ev = EVENTS.find(e => e.id === reg.event_id) || {};
  showTicketModal(reg, ev);
}

async function cancelRegistration(regId) {
  if (!confirm('Are you sure you want to cancel this registration?')) return;
  try {
    await apiFetch('/registrations/' + regId, { method: 'DELETE' });
    showToast('✅', 'Cancelled', 'Your registration has been cancelled.');
    await renderMyTicketsPage();
  } catch (err) {
    showToast('❌', 'Error', err.message || 'Could not cancel registration.');
  }
}
