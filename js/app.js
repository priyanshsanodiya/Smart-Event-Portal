/* ============================================================
   app.js  —  Router, page switcher, boot
   ============================================================ */

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (!page) return;
  page.classList.add('active');
  window.scrollTo(0, 0);

  switch (id) {
    case 'home':       renderHomePage();       break;
    case 'events':     renderEventsPage();     break;
    case 'mytickets':  renderMyTicketsPage();  break;
    case 'dashboard':  renderDashboardPage();  break;
    case 'login':      renderLoginPage();      break;
    case 'signup':     renderSignupPage();     break;
  }
  syncNav(id);
}

function syncNav(pageId) {
  const map   = { home: 0, events: 1, mytickets: 2, dashboard: 3 };
  const links = document.querySelectorAll('.nav-link');
  links.forEach(l => l.classList.remove('active'));
  if (map[pageId] !== undefined && links[map[pageId]]) links[map[pageId]].classList.add('active');
}
function setNav(el) {
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  el.classList.add('active');
}

/* ---- Boot ---- */
document.addEventListener('DOMContentLoaded', async () => {
  applyStoredTheme();
  loadStoredUser();

  // Restore session from stored token
  if (getToken()) {
    try {
      const data = await apiFetch('/auth/me');
      setCurrentUser(data.user);
    } catch (_) {
      removeToken();
      currentUser = null;
    }
  }

  updateNavForAuth();
  showPage('home');
});
