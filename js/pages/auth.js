/* ============================================================
   pages/auth.js  —  Login & Signup (API-driven)
   ============================================================ */

function buildLoginPage() {
  return `
    <div class="auth-wrap">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="auth-logo-icon">EF</div>
          <h2>Welcome back</h2>
          <p>Sign in to your EventFlow account</p>
        </div>

        <div id="loginError" style="display:none;background:var(--accent-light);color:var(--accent);padding:10px 14px;border-radius:var(--radius-sm);font-size:13px;margin-bottom:1rem;border:1px solid rgba(200,66,14,0.2);"></div>

        <div class="form-group">
          <label class="form-label">Email Address</label>
          <input type="email" class="form-input" id="loginEmail" placeholder="you@example.com" autocomplete="email" />
        </div>
        <div class="form-group">
          <label class="form-label">Password</label>
          <input type="password" class="form-input" id="loginPass" placeholder="••••••••"
            autocomplete="current-password"
            onkeydown="if(event.key==='Enter') doLogin()" />
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem;">
          <label class="form-check">
            <input type="checkbox" id="loginRemember" />
            <span class="form-check-text">Remember me</span>
          </label>
          <a style="font-size:13px;color:var(--accent);cursor:pointer;">Forgot password?</a>
        </div>

        <button class="btn btn-primary" id="loginBtn" style="width:100%;justify-content:center;" onclick="doLogin()">
          Sign In
        </button>

        <div class="auth-divider">
          <div class="auth-divider-line"></div>
          <div class="auth-divider-text">Demo accounts</div>
          <div class="auth-divider-line"></div>
        </div>

        <div class="auth-social-grid">
          <button class="social-btn" onclick="fillDemo('admin@eventflow.in','Admin@1234')">👑 Admin Login</button>
          <button class="social-btn" onclick="fillDemo('user@eventflow.in','User@1234')">👤 User Login</button>
        </div>

        <div class="auth-switch">Don't have an account? <a onclick="showPage('signup')">Create one</a></div>
      </div>
    </div>`;
}

function buildSignupPage() {
  return `
    <div class="auth-wrap">
      <div class="auth-card">
        <div class="auth-logo">
          <div class="auth-logo-icon">EF</div>
          <h2>Create account</h2>
          <p>Join EventFlow and start discovering events</p>
        </div>

        <div id="signupError" style="display:none;background:var(--accent-light);color:var(--accent);padding:10px 14px;border-radius:var(--radius-sm);font-size:13px;margin-bottom:1rem;border:1px solid rgba(200,66,14,0.2);"></div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">First Name *</label>
            <input type="text" class="form-input" id="signupFirst" placeholder="Priya" autocomplete="given-name" />
          </div>
          <div class="form-group">
            <label class="form-label">Last Name *</label>
            <input type="text" class="form-input" id="signupLast" placeholder="Sharma" autocomplete="family-name" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Email Address *</label>
          <input type="email" class="form-input" id="signupEmail" placeholder="you@example.com" autocomplete="email" />
        </div>
        <div class="form-group">
          <label class="form-label">Phone Number</label>
          <input type="tel" class="form-input" id="signupPhone" placeholder="+91 98765 43210" autocomplete="tel" />
        </div>
        <div class="form-group">
          <label class="form-label">Password *</label>
          <input type="password" class="form-input" id="signupPass" placeholder="Minimum 8 characters"
            autocomplete="new-password"
            oninput="checkPasswordStrength(this.value)"
            onkeydown="if(event.key==='Enter') doSignup()" />
          <div id="pwStrengthBar" style="margin-top:6px;height:4px;border-radius:100px;background:var(--bg3);overflow:hidden;">
            <div id="pwStrengthFill" style="height:100%;width:0;border-radius:100px;transition:all 0.3s;"></div>
          </div>
          <div class="form-hint" id="pwStrengthHint">Enter a password</div>
        </div>
        <div class="form-group">
          <label class="form-check">
            <input type="checkbox" id="signupTerms" />
            <span class="form-check-text">
              I agree to the <a style="color:var(--accent);">Terms of Service</a>
              and <a style="color:var(--accent);">Privacy Policy</a>
            </span>
          </label>
        </div>

        <button class="btn btn-primary" id="signupBtn" style="width:100%;justify-content:center;" onclick="doSignup()">
          Create Account
        </button>

        <div class="auth-switch">Already have an account? <a onclick="showPage('login')">Sign in</a></div>
      </div>
    </div>`;
}

function renderLoginPage() {
  const page = document.getElementById('page-login');
  page.innerHTML = buildLoginPage();
}

function renderSignupPage() {
  const page = document.getElementById('page-signup');
  page.innerHTML = buildSignupPage();
}

/* ---- Demo fill ---- */
function fillDemo(email, pass) {
  document.getElementById('loginEmail').value = email;
  document.getElementById('loginPass').value  = pass;
}

/* ---- Password strength ---- */
function checkPasswordStrength(val) {
  const fill = document.getElementById('pwStrengthFill');
  const hint = document.getElementById('pwStrengthHint');
  if (!fill || !hint) return;
  let score = 0;
  if (val.length >= 8)                       score++;
  if (/[A-Z]/.test(val))                     score++;
  if (/[0-9]/.test(val))                     score++;
  if (/[^A-Za-z0-9]/.test(val))             score++;

  const levels = [
    { pct: '0%',   color: 'transparent',     label: 'Enter a password' },
    { pct: '25%',  color: 'var(--accent)',    label: 'Weak' },
    { pct: '50%',  color: 'var(--amber)',     label: 'Fair' },
    { pct: '75%',  color: 'var(--teal)',      label: 'Good' },
    { pct: '100%', color: '#22c55e',          label: 'Strong ✓' },
  ];
  const lvl = levels[score] || levels[0];
  fill.style.width      = lvl.pct;
  fill.style.background = lvl.color;
  hint.textContent      = val ? lvl.label : 'Enter a password';
}

/* ---- Show error inline ---- */
function showAuthError(elId, msg) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent  = msg;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 5000);
}

/* ---- Login ---- */
async function doLogin() {
  const email = document.getElementById('loginEmail')?.value.trim();
  const pass  = document.getElementById('loginPass')?.value;

  if (!email || !pass) { showAuthError('loginError', 'Please enter your email and password.'); return; }

  const btn = document.getElementById('loginBtn');
  btn.disabled = true; btn.textContent = 'Signing in…';

  try {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: pass })
    });

    setToken(data.token);
    setCurrentUser(data.user);
    updateNavForAuth();

    showToast('✅', `Welcome back, ${data.user.first_name}!`, 'You are now signed in.');

    // Redirect admin → dashboard, user → events
    if (data.user.role === 'admin') showPage('dashboard');
    else showPage('events');

  } catch (err) {
    showAuthError('loginError', err.message || 'Login failed. Check your credentials.');
  } finally {
    btn.disabled = false; btn.textContent = 'Sign In';
  }
}

/* ---- Signup ---- */
async function doSignup() {
  const first = document.getElementById('signupFirst')?.value.trim();
  const last  = document.getElementById('signupLast')?.value.trim();
  const email = document.getElementById('signupEmail')?.value.trim();
  const phone = document.getElementById('signupPhone')?.value.trim();
  const pass  = document.getElementById('signupPass')?.value;
  const terms = document.getElementById('signupTerms')?.checked;

  if (!first || !last || !email || !pass) {
    showAuthError('signupError', 'Please fill in all required fields.');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showAuthError('signupError', 'Please enter a valid email address.');
    return;
  }
  if (pass.length < 8) {
    showAuthError('signupError', 'Password must be at least 8 characters.');
    return;
  }
  if (!terms) {
    showAuthError('signupError', 'Please accept the Terms of Service to continue.');
    return;
  }

  const btn = document.getElementById('signupBtn');
  btn.disabled = true; btn.textContent = 'Creating account…';

  try {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ first_name: first, last_name: last, email, phone, password: pass })
    });

    setToken(data.token);
    setCurrentUser(data.user);
    updateNavForAuth();

    showToast('🎉', `Welcome, ${data.user.first_name}!`, 'Your account has been created.');
    showPage('events');

  } catch (err) {
    // Show field-level errors if available
    const msg = err.errors?.map(e => e.message).join(', ') || err.message || 'Registration failed.';
    showAuthError('signupError', msg);
  } finally {
    btn.disabled = false; btn.textContent = 'Create Account';
  }
}
