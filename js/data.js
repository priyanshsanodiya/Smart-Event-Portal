/* ============================================================
   data.js  —  API base URL + shared in-memory state
   ============================================================ */

const API_BASE = '/api';

/* In-memory state (populated from API calls) */
let EVENTS        = [];
let registrations = [];
let currentUser   = null;

/* ---- Token helpers ---- */
function getToken()          { return localStorage.getItem('ef_token'); }
function setToken(t)         { localStorage.setItem('ef_token', t); }
function removeToken()       { localStorage.removeItem('ef_token'); }
function setCurrentUser(u)   { currentUser = u; localStorage.setItem('ef_user', JSON.stringify(u)); }
function loadStoredUser()    {
  try { currentUser = JSON.parse(localStorage.getItem('ef_user')) || null; }
  catch(_) { currentUser = null; }
}

/* ---- Authenticated fetch wrapper ---- */
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res  = await fetch(API_BASE + path, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw { status: res.status, message: data.message || 'Request failed', errors: data.errors };
  return data;
}

/* ---- saveRegistrations (no-op — data lives on server now) ---- */
function saveRegistrations() { /* server handles persistence */ }
