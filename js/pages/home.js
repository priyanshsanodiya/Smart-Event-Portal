/* ============================================================
   pages/home.js
   ============================================================ */

function buildHomePage() {
  return `
    <div class="hero">
      <div class="hero-grid">
        <div>
          <div class="hero-badge"><span class="hero-badge-dot"></span> Now with QR-Code Tickets</div>
          <h1>Register for <em>Events</em> that Shape the Future</h1>
          <p>Discover, register, and attend the most impactful events in your industry. Get instant confirmations, QR tickets, and seamless check-in.</p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" onclick="showPage('events')">Explore Events →</button>
            <button class="btn btn-secondary btn-lg" onclick="showPage('signup')">Create Account</button>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><div class="hero-stat-num" id="heroStatEvents">—</div><div class="hero-stat-lbl">Events</div></div>
            <div class="hero-stat"><div class="hero-stat-num" id="heroStatRegs">—</div><div class="hero-stat-lbl">Registrations</div></div>
            <div class="hero-stat"><div class="hero-stat-num">98%</div><div class="hero-stat-lbl">Satisfaction</div></div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="featured-event-card">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:0.75rem;">
              <span class="event-tag tag-tech">Technology</span>
              <span style="font-size:12px;color:var(--text3);font-family:'Syne',sans-serif;">Aug 14, 2025</span>
            </div>
            <h3 style="font-size:1rem;margin-bottom:0.5rem;color:var(--text);">AI Summit 2025: Future of Intelligence</h3>
            <p style="font-size:12px;color:var(--text2);">📍 Bhopal Convention Centre</p>
            <div class="mini-attendees" style="margin-top:0.75rem;">
              <div class="mini-avatar" style="background:#fde8d8;color:#c8420e;">A</div>
              <div class="mini-avatar" style="background:#e8f5ef;color:#0d7e6a;">B</div>
              <div class="mini-avatar" style="background:#ece8ff;color:#5b46a8;">C</div>
              <div class="mini-avatar" style="background:#fef6e7;color:#b87420;">+</div>
              <span style="margin-left:14px;font-size:12px;color:var(--text3);align-self:center;" id="heroRegCount">Loading…</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
            <div style="background:var(--accent);border-radius:var(--radius-sm);padding:1rem;color:#fff;">
              <div style="font-size:1.4rem;font-family:'Syne',sans-serif;font-weight:800;">⚡ Live</div>
              <div style="font-size:11px;opacity:0.85;">Real-time Data</div>
            </div>
            <div style="background:var(--bg2);border:1px solid var(--border);border-radius:var(--radius-sm);padding:1rem;">
              <div style="font-size:1.4rem;font-family:'Syne',sans-serif;font-weight:800;color:var(--teal);">🎟️ QR</div>
              <div style="font-size:11px;color:var(--text3);">Instant Tickets</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="section" style="background:var(--bg);">
      <div class="section-inner">
        <div class="section-header" style="text-align:center;">
          <div class="section-eyebrow">Why EventFlow</div>
          <h2 class="section-title">Everything you need to manage events</h2>
        </div>
        <div class="feature-cards-grid">
          ${[['🎟️','QR Tickets','Instant digital tickets with unique QR codes for contactless check-in.'],
             ['📊','Dashboard','Real-time analytics and participant management for organizers.'],
             ['📤','CSV Export','Export registration data to CSV for offline reporting.'],
             ['🌙','Dark Mode','Adaptive dark/light theme for comfortable use anytime.'],
             ['🔒','Secure Auth','JWT-based authentication with bcrypt password hashing.'],
             ['📱','Responsive','Works seamlessly on desktop, tablet, and mobile.']
          ].map(([i,t,d]) => `<div class="feature-card"><div class="feature-card-icon">${i}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
        </div>
      </div>
    </div>

    <div class="section" style="background:var(--bg2);border-top:1px solid var(--border);">
      <div class="section-inner">
        <div class="section-header" style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:1rem;">
          <div><div class="section-eyebrow">Featured</div><h2 class="section-title" style="margin-bottom:0;">Upcoming Events</h2></div>
          <button class="btn btn-secondary" onclick="showPage('events')">View All →</button>
        </div>
        <div class="events-grid" id="homeEventGrid">
          <div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text3);">Loading events…</div>
        </div>
      </div>
    </div>`;
}

async function renderHomePage() {
  const page = document.getElementById('page-home');
  if (!page.dataset.built) { page.innerHTML = buildHomePage(); page.dataset.built = '1'; }

  try {
    const data = await apiFetch('/events?limit=3&status=active');
    EVENTS = data.events;

    const grid = document.getElementById('homeEventGrid');
    grid.innerHTML = '';
    if (!data.events.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text3);">No upcoming events yet.</div>';
    } else {
      data.events.slice(0,3).forEach(ev => makeEventCard(ev, grid));
    }

    // Update hero stats
    const statsData = await apiFetch('/events?limit=1&status=active');
    const heroEvEl  = document.getElementById('heroStatEvents');
    const heroRcEl  = document.getElementById('heroRegCount');
    if (heroEvEl)  heroEvEl.textContent  = statsData.total + '+';
    if (heroRcEl)  heroRcEl.textContent  = data.events.reduce((a,e) => a + (e.registered_count||0), 0) + ' registered';

    const heroRegEl = document.getElementById('heroStatRegs');
    if (heroRegEl) heroRegEl.textContent = data.events.reduce((a,e) => a + (e.registered_count||0), 0) + '+';
  } catch (err) {
    console.error('Home load error:', err);
    const grid = document.getElementById('homeEventGrid');
    if (grid) grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text3);">Could not load events. Make sure the server is running.</div>';
  }
}
