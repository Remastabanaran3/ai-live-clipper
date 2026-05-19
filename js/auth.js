/**
 * auth.js — Authentication logic for AI Live Clipper
 * Handles login.html and register.html
 *
 * Depends on:
 *   - firebase.js  (window.FB — Firebase Auth + Realtime Database helpers)
 *   - main.js      (setStorage, showToast)
 *
 * Strategy:
 *   Firebase Auth is the source of truth for identity.
 *   On successful auth, a user profile is written to / read from
 *   Realtime Database at  /users/{uid}  and cached in localStorage
 *   so the rest of the app (dashboard, editor) can read it synchronously.
 */

// ─── Validation Helpers ──────────────────────────────────────────────────────

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validatePassword(pw) {
  if (pw.length < 8) {
    return { valid: false, strength: 'weak', message: 'Password minimal 8 karakter' };
  }
  let score = 0;
  if (pw.length >= 12)          score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw))  score++;

  const strengths = ['weak', 'fair', 'good', 'strong'];
  const labels    = ['Lemah', 'Cukup', 'Baik', 'Kuat'];
  return { valid: true, strength: strengths[score] || 'weak', label: labels[score] || 'Lemah', message: '' };
}

// ─── Field Error Helpers ─────────────────────────────────────────────────────

function showFieldError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}

function clearFieldError(id) {
  const el = document.getElementById(id);
  if (el) { el.textContent = ''; el.style.display = 'none'; }
}

function setButtonLoading(btn, loading, originalText) {
  if (!btn) return;
  btn.disabled    = loading;
  btn.textContent = loading ? 'Memproses...' : originalText;
  btn.classList.toggle('loading', loading);
}

// ─── Password Strength Meter ─────────────────────────────────────────────────

function initPasswordStrength() {
  const pwInput = document.getElementById('regPassword');
  const pwFill  = document.getElementById('pwFill');
  const pwLabel = document.getElementById('pwLabel');
  if (!pwInput || !pwFill) return;

  pwInput.addEventListener('input', () => {
    const result = validatePassword(pwInput.value);
    const widths = { weak: '25%', fair: '50%', good: '75%', strong: '100%' };
    pwFill.className = `pw-fill pw-${result.strength}`;
    pwFill.style.width = widths[result.strength] || '0%';
    if (pwLabel) {
      pwLabel.textContent = result.label || '';
      pwLabel.className   = `pw-label pw-label-${result.strength}`;
    }
  });
}

// ─── Toggle Password Visibility ──────────────────────────────────────────────

function initPasswordToggle() {
  const pairs = [
    ['togglePw',    'loginPassword'],
    ['toggleRegPw', 'regPassword'],
  ];
  pairs.forEach(([btnId, inputId]) => {
    const btn   = document.getElementById(btnId);
    const input = document.getElementById(inputId);
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const isText  = input.type === 'text';
      input.type    = isText ? 'password' : 'text';
      btn.textContent = isText ? '👁' : '🙈';
    });
  });
}

// ─── Firebase: Save user profile to Realtime Database ────────────────────────

async function saveUserProfile(uid, profile) {
  try {
    await window.FB.dbSet(`users/${uid}`, {
      ...profile,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('[Firebase] saveUserProfile failed:', err.message);
  }
}

// ─── Firebase: Load user profile from Realtime Database ──────────────────────

async function loadUserProfile(uid) {
  try {
    const snap = await window.FB.dbGet(`users/${uid}`);
    return snap.exists() ? snap.val() : null;
  } catch (err) {
    console.warn('[Firebase] loadUserProfile failed:', err.message);
    return null;
  }
}

// ─── Build localStorage user object ──────────────────────────────────────────

function buildLocalUser(firebaseUser, dbProfile) {
  const name = dbProfile?.name || firebaseUser.displayName || 'Pengguna';
  return {
    uid:     firebaseUser.uid,
    name,
    email:   firebaseUser.email,
    avatar:  name.slice(0, 2).toUpperCase(),
    plan:    dbProfile?.plan    ?? 'free',
    credits: dbProfile?.credits ?? 100,
  };
}

// ─── Login Form ──────────────────────────────────────────────────────────────

function initLoginForm() {
  const form          = document.getElementById('loginForm');
  if (!form) return;

  const emailInput    = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const submitBtn     = document.getElementById('loginSubmit');
  const loginError    = document.getElementById('loginError');

  if (emailInput)    emailInput.addEventListener('input',    () => clearFieldError('emailError'));
  if (passwordInput) passwordInput.addEventListener('input', () => clearFieldError('passwordError'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email    = emailInput?.value.trim()  || '';
    const password = passwordInput?.value      || '';
    let hasError   = false;

    if (!email) {
      showFieldError('emailError', 'Email tidak boleh kosong'); hasError = true;
    } else if (!validateEmail(email)) {
      showFieldError('emailError', 'Format email tidak valid'); hasError = true;
    } else { clearFieldError('emailError'); }

    if (!password) {
      showFieldError('passwordError', 'Password tidak boleh kosong'); hasError = true;
    } else if (password.length < 6) {
      showFieldError('passwordError', 'Password minimal 6 karakter'); hasError = true;
    } else { clearFieldError('passwordError'); }

    if (hasError) return;

    const originalText = submitBtn?.textContent || 'Masuk';
    setButtonLoading(submitBtn, true, originalText);
    if (loginError) loginError.style.display = 'none';

    try {
      // ── Firebase Email/Password Sign-In ──
      const cred       = await window.FB.signInWithEmailAndPassword(email, password);
      const fbUser     = cred.user;
      const dbProfile  = await loadUserProfile(fbUser.uid);
      const localUser  = buildLocalUser(fbUser, dbProfile);

      setStorage('currentUser', localUser);
      window.location.href = 'dashboard.html';

    } catch (err) {
      setButtonLoading(submitBtn, false, originalText);
      const msg = firebaseErrorMessage(err.code);
      if (loginError) {
        loginError.querySelector('#loginErrorMsg')
          ? (loginError.querySelector('#loginErrorMsg').textContent = msg)
          : (loginError.textContent = msg);
        loginError.style.display = 'flex';
      }
    }
  });
}

// ─── Register Form ───────────────────────────────────────────────────────────

function initRegisterForm() {
  const form          = document.getElementById('registerForm');
  if (!form) return;

  const nameInput     = document.getElementById('regName');
  const emailInput    = document.getElementById('regEmail');
  const passwordInput = document.getElementById('regPassword');
  const confirmInput  = document.getElementById('regConfirm');
  const termsInput    = document.getElementById('agreeTerms');
  const submitBtn     = document.getElementById('registerSubmit');
  const successBanner = document.getElementById('registerSuccess');
  const errorBanner   = document.getElementById('registerError');

  [nameInput, emailInput, passwordInput, confirmInput].forEach((input, i) => {
    const ids = ['nameError', 'regEmailError', 'regPasswordError', 'confirmError'];
    if (input) input.addEventListener('input', () => clearFieldError(ids[i]));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name     = nameInput?.value.trim()     || '';
    const email    = emailInput?.value.trim()    || '';
    const password = passwordInput?.value        || '';
    const confirm  = confirmInput?.value         || '';
    const agreed   = termsInput?.checked         ?? false;
    let hasError   = false;

    if (!name || name.length < 2) {
      showFieldError('nameError', 'Nama minimal 2 karakter'); hasError = true;
    } else { clearFieldError('nameError'); }

    if (!email || !validateEmail(email)) {
      showFieldError('regEmailError', 'Format email tidak valid'); hasError = true;
    } else { clearFieldError('regEmailError'); }

    const pwResult = validatePassword(password);
    if (!password || !pwResult.valid) {
      showFieldError('regPasswordError', pwResult.message || 'Password tidak valid'); hasError = true;
    } else { clearFieldError('regPasswordError'); }

    if (!confirm || confirm !== password) {
      showFieldError('confirmError', 'Password tidak cocok'); hasError = true;
    } else { clearFieldError('confirmError'); }

    if (!agreed) {
      showFieldError('termsError', 'Anda harus menyetujui syarat dan ketentuan'); hasError = true;
    } else { clearFieldError('termsError'); }

    if (hasError) return;

    const originalText = submitBtn?.textContent || 'Daftar';
    setButtonLoading(submitBtn, true, originalText);
    if (errorBanner) errorBanner.style.display = 'none';

    try {
      // ── Firebase Create Account ──
      const cred   = await window.FB.createUserWithEmailAndPassword(email, password);
      const fbUser = cred.user;

      // Update Firebase Auth display name
      await window.FB.updateProfile(fbUser, { displayName: name });

      // Write initial profile to Realtime Database
      const newProfile = {
        name,
        email,
        plan:      'free',
        credits:   100,
        createdAt: new Date().toISOString(),
        clips:     {},
      };
      await saveUserProfile(fbUser.uid, newProfile);

      // Cache in localStorage
      const localUser = buildLocalUser(fbUser, newProfile);
      setStorage('currentUser', localUser);

      setButtonLoading(submitBtn, false, originalText);
      if (successBanner) {
        successBanner.textContent = 'Akun berhasil dibuat! Mengalihkan ke dashboard...';
        successBanner.style.display = 'flex';
      }

      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1800);

    } catch (err) {
      setButtonLoading(submitBtn, false, originalText);
      const msg = firebaseErrorMessage(err.code);
      if (errorBanner) {
        errorBanner.querySelector('#registerErrorMsg')
          ? (errorBanner.querySelector('#registerErrorMsg').textContent = msg)
          : (errorBanner.textContent = msg);
        errorBanner.style.display = 'flex';
      }
    }
  });
}

// ─── Google Sign-In ───────────────────────────────────────────────────────────

function initGoogleAuth() {
  const btns = [
    document.getElementById('googleLoginBtn'),
    document.getElementById('googleRegisterBtn'),
  ].filter(Boolean);

  btns.forEach(btn => {
    btn.addEventListener('click', async () => {
      const originalText = btn.innerHTML;
      btn.disabled   = true;
      btn.textContent = 'Menghubungkan ke Google...';

      try {
        const result = await window.FB.signInWithPopup();
        const fbUser = result.user;

        // Check if profile already exists in DB
        let dbProfile = await loadUserProfile(fbUser.uid);

        if (!dbProfile) {
          // First-time Google sign-in — create profile
          dbProfile = {
            name:      fbUser.displayName || 'Pengguna Google',
            email:     fbUser.email,
            plan:      'free',
            credits:   100,
            createdAt: new Date().toISOString(),
            clips:     {},
          };
          await saveUserProfile(fbUser.uid, dbProfile);
        }

        const localUser = buildLocalUser(fbUser, dbProfile);
        setStorage('currentUser', localUser);
        window.location.href = 'dashboard.html';

      } catch (err) {
        btn.disabled  = false;
        btn.innerHTML = originalText;
        if (err.code !== 'auth/popup-closed-by-user') {
          showToast(firebaseErrorMessage(err.code), 'error');
        }
      }
    });
  });
}

// ─── Firebase Error → Indonesian Message ─────────────────────────────────────

function firebaseErrorMessage(code) {
  const map = {
    'auth/email-already-in-use':    'Email sudah terdaftar. Silakan masuk.',
    'auth/invalid-email':           'Format email tidak valid.',
    'auth/weak-password':           'Password terlalu lemah. Minimal 6 karakter.',
    'auth/user-not-found':          'Akun tidak ditemukan. Periksa email Anda.',
    'auth/wrong-password':          'Password salah. Silakan coba lagi.',
    'auth/invalid-credential':      'Email atau password salah.',
    'auth/too-many-requests':       'Terlalu banyak percobaan. Coba lagi nanti.',
    'auth/network-request-failed':  'Koneksi gagal. Periksa internet Anda.',
    'auth/popup-blocked':           'Popup diblokir browser. Izinkan popup dan coba lagi.',
    'auth/cancelled-popup-request': 'Permintaan dibatalkan.',
  };
  return map[code] || `Terjadi kesalahan (${code}). Silakan coba lagi.`;
}

// ─── Init ────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // window.FB is set synchronously by firebase.js (compat SDK)
  if (!window.FB) {
    console.error('[auth.js] window.FB not found. Check firebase.js loaded correctly.');
    return;
  }

  initPasswordStrength();
  initPasswordToggle();
  initGoogleAuth();

  if (document.getElementById('loginForm'))    initLoginForm();
  if (document.getElementById('registerForm')) initRegisterForm();
});
