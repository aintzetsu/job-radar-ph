/** Read JSON safely from fetch responses (gracefully handles static 404/500 pages). */
async function readJsonSafe(response) {
  const type = response.headers.get('content-type') || '';
  if (!type.includes('application/json')) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function formatSyncTime(iso) {
  if (!iso) return 'Just synced';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Just synced';
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' }).format(date) + ' PHT';
}

const STRICT_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeClientLabel(value, maxLen = 60) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function checkClientPasswordStrength(pwd) {
  if (typeof pwd !== 'string' || pwd.length < 10) {
    return 'Password must be at least 10 characters long.';
  }
  if (pwd.length > 128) {
    return 'Password must be 128 characters or fewer.';
  }
  if (!/[A-Za-z]/.test(pwd) || !/[\d\W_]/.test(pwd)) {
    return 'Include both letters and at least one number or symbol.';
  }
  return '';
}

const PERSONAL_STORAGE_KEYS_TO_WIPE_ON_LOGOUT = [
  'job-radar-gemini-key',
  'gatework-has-server-ai-key',
  'gatework-restore-snapshots-v1',
  'gatework-local-dirty-at',
  'job-radar-resume',
  'job-radar-resume-profiles',
  'job-radar-resume-vault',
  'job-radar-tracker',
  'gatework-solo-system-v1',
  'job-radar-hunter-v1',
];

function wipePersonalBrowserStorage() {
  for (const key of PERSONAL_STORAGE_KEYS_TO_WIPE_ON_LOGOUT) {
    try { localStorage.removeItem(key); } catch {}
  }
  try { sessionStorage.removeItem('gatework-admin-sandbox-xp'); } catch {}
}

export function initAccount({ getLocalState, applyCloudState, onStatusChange }) {
  const button = document.getElementById('account-btn');
  const buttonLabel = document.getElementById('account-btn-label');
  const dialog = document.getElementById('account-dialog');
  const closeBtn = document.getElementById('close-account');

  const emailView = document.getElementById('account-email-view');
  const tabPasswordBtn = document.getElementById('account-tab-password');
  const tabOtpBtn = document.getElementById('account-tab-otp');
  const passwordForm = document.getElementById('account-password-form');
  const modeSigninBtn = document.getElementById('account-mode-signin');
  const modeRegisterBtn = document.getElementById('account-mode-register');
  const hpPwdInput = document.getElementById('account-hp-pwd');
  const pwdEmailInput = document.getElementById('account-pwd-email');
  const pwdNameWrap = document.getElementById('account-pwd-name-wrap');
  const pwdNameInput = document.getElementById('account-pwd-name');
  const pwdInput = document.getElementById('account-pwd-input');
  const pwdEyeBtn = document.getElementById('account-pwd-eye');
  const pwdHintEl = document.getElementById('account-pwd-hint');
  const pwdSubmitBtn = document.getElementById('account-pwd-submit');

  const emailForm = document.getElementById('account-email-form');
  const hpOtpInput = document.getElementById('account-hp-otp');
  const emailInput = document.getElementById('account-email-input');
  const sendOtpBtn = document.getElementById('account-send-otp');
  const configBanner = document.getElementById('account-config-banner');

  const otpView = document.getElementById('account-otp-view');
  const otpForm = document.getElementById('account-otp-form');
  const otpPrompt = document.getElementById('account-otp-prompt');
  const otpInput = document.getElementById('account-otp-code');
  const verifyOtpBtn = document.getElementById('account-verify-otp');
  const resendBtn = document.getElementById('account-resend-otp');
  const backEmailBtn = document.getElementById('account-change-email');

  const profileView = document.getElementById('account-profile-view');
  const avatarEl = document.getElementById('account-avatar');
  const nameTitleEl = document.getElementById('account-user-name');
  const emailSubEl = document.getElementById('account-user-email');
  const syncTimestampEl = document.getElementById('account-sync-time');
  const tileResumeEl = document.getElementById('account-tile-resume');
  const tilePipelineEl = document.getElementById('account-tile-pipeline');
  const tileHunterEl = document.getElementById('account-tile-hunter');
  const tileStatsEl = document.getElementById('account-tile-stats');
  const displayNameForm = document.getElementById('account-name-form');
  const displayNameInput = document.getElementById('account-display-name');
  const setPasswordForm = document.getElementById('account-set-password-form');
  const curPwdWrap = document.getElementById('account-cur-pwd-wrap');
  const curPwdInput = document.getElementById('account-cur-pwd');
  const newPwdLabel = document.getElementById('account-new-pwd-label');
  const newPwdInput = document.getElementById('account-new-pwd');
  const savePwdBtn = document.getElementById('account-save-pwd-btn');
  const aiVaultStatusEl = document.getElementById('account-ai-vault-status');
  const syncNowBtn = document.getElementById('account-sync-now');
  const logoutBtn = document.getElementById('account-logout');
  const adminRoleBadge = document.getElementById('account-admin-badge');

  const statusEl = document.getElementById('account-status-msg');

  const LOCAL_DIRTY_KEY = 'gatework-local-dirty-at';
  const SNAPSHOTS_KEY = 'gatework-restore-snapshots-v1';

  let state = {
    configured: { db: false, email: false, serverAi: false },
    backendReachable: false,
    sessionChecked: false,
    authTab: 'password',
    pwdMode: 'login',
    user: null,
    challengeId: '',
    pendingEmail: '',
    cooldownUntil: 0,
    syncState: 'guest',
    lastSyncedAt: null,
    hydrating: false,
  };
  let cooldownTimer = null;
  let syncTimer = null;

  function recordRestoreSnapshot(snapState, label = 'Auto-sync') {
    try {
      const prev = JSON.parse(localStorage.getItem(SNAPSHOTS_KEY) || '[]');
      const list = Array.isArray(prev) ? prev : [];
      const appsCount = Array.isArray(snapState?.applications) ? snapState.applications.length : 0;
      const xpBonus = Number(snapState?.filters?.soloSystem?.bonusXp) || 0;
      const sig = `${appsCount}:${xpBonus}:${(snapState?.resumeText || '').length}:${snapState?.filters?.hunterProfile?.hunterClass || ''}`;
      if (list[0]?.sig === sig) return;
      list.unshift({
        id: `snap_${Date.now()}`,
        savedAt: new Date().toISOString(),
        label,
        sig,
        appsCount,
        xpBonus,
        hunterClass: snapState?.filters?.hunterProfile?.hunterClass || 'ASSASSIN',
        state: snapState,
      });
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(list.slice(0, 5)));
    } catch {}
  }

  function setStatus(message, tone = '') {
    if (!statusEl) return;
    statusEl.textContent = message || '';
    statusEl.className = `account-status-msg${tone ? ` is-${tone}` : ''}`;
  }

  function updateAuthTabUi() {
    const isPwd = state.authTab !== 'otp';
    tabPasswordBtn?.setAttribute('aria-selected', String(isPwd));
    tabOtpBtn?.setAttribute('aria-selected', String(!isPwd));
    if (passwordForm) passwordForm.hidden = !isPwd;
    if (emailForm) emailForm.hidden = isPwd;

    const isRegister = state.pwdMode === 'register';
    modeSigninBtn?.classList.toggle('is-active', !isRegister);
    modeSigninBtn?.setAttribute('aria-pressed', String(!isRegister));
    modeRegisterBtn?.classList.toggle('is-active', isRegister);
    modeRegisterBtn?.setAttribute('aria-pressed', String(isRegister));
    if (pwdNameWrap) pwdNameWrap.hidden = !isRegister;
    if (pwdHintEl) pwdHintEl.hidden = !isRegister;
    if (pwdInput) {
      pwdInput.setAttribute('autocomplete', isRegister ? 'new-password' : 'current-password');
      pwdInput.placeholder = isRegister ? 'Create a strong password (10+ chars)' : 'Enter your password';
    }
    if (pwdSubmitBtn) {
      pwdSubmitBtn.textContent = isRegister ? '⚡ Create account & sign in' : '🔑 Sign in with password';
    }
  }

  function updateConfigBanner() {
    if (!configBanner) return;
    if (!state.backendReachable) {
      configBanner.textContent = 'Running in static preview mode. Deploy on Vercel with Neon Postgres to sign in and sync.';
      configBanner.className = 'account-banner is-warn';
      configBanner.hidden = false;
      return;
    }
    if (!state.configured.db) {
      configBanner.textContent = 'Cloud sign-in needs Neon Postgres (`DATABASE_URL`) configured on Vercel.';
      configBanner.className = 'account-banner is-warn';
      configBanner.hidden = false;
      return;
    }
    if (state.authTab === 'otp') {
      if (!state.configured.email) {
        configBanner.textContent = 'Gmail OTP needs `SMTP_USER` & `SMTP_PASS` configured — or use the Password tab to sign in immediately.';
        configBanner.className = 'account-banner is-warn';
      } else {
        configBanner.textContent = 'Enter your Gmail or email address to receive a one-time 6-digit verification code.';
        configBanner.className = 'account-banner';
      }
      configBanner.hidden = false;
      return;
    }
    configBanner.textContent = state.pwdMode === 'register'
      ? 'Create a scrypt-hashed Hunter account to lock and sync your workspace across devices.'
      : 'Sign in with your email & password, or switch to Gmail OTP for a one-time 6-digit code.';
    configBanner.className = 'account-banner';
    configBanner.hidden = false;
  }

  function updateSecurityVaultUi() {
    if (!state.user) return;
    const hasPwd = Boolean(state.user.hasPassword);
    if (curPwdWrap) curPwdWrap.hidden = !hasPwd;
    if (newPwdLabel) {
      newPwdLabel.textContent = hasPwd ? 'New password (10+ chars)' : 'Set account password (10+ chars)';
    }
    if (savePwdBtn) {
      savePwdBtn.textContent = hasPwd ? '🔒 Update Password' : '🔒 Set Password';
    }
    let hasLocalDeviceKey = false;
    try { hasLocalDeviceKey = Boolean((localStorage.getItem('job-radar-gemini-key') || '').trim()); } catch {}
    const hasVaultKey = Boolean(state.user.hasAiKey || state.configured.serverAi);
    try {
      if (hasVaultKey) localStorage.setItem('gatework-has-server-ai-key', '1');
      else localStorage.removeItem('gatework-has-server-ai-key');
    } catch {}
    if (aiVaultStatusEl) {
      aiVaultStatusEl.textContent = state.configured.serverAi
        ? '🔑 Gemini AI Key: Server key active ✓'
        : state.user.hasAiKey
          ? '🔑 Gemini AI Key: Encrypted in Hunter Vault ✓'
          : hasLocalDeviceKey
            ? '🔑 Gemini AI Key: Stored on this device only'
            : '🔑 Gemini AI Key: Not stored';
    }
  }

  function updateSummaryTiles() {
    const local = getLocalState();
    if (tileResumeEl) {
      tileResumeEl.textContent = local.resumeText?.trim() ? `${local.resumeText.length.toLocaleString()} chars` : 'Empty';
    }
    if (tilePipelineEl) {
      const count = Array.isArray(local.applications) ? local.applications.length : 0;
      tilePipelineEl.textContent = count === 1 ? '1 saved role' : `${count} saved roles`;
    }
    const hp = local.filters?.hunterProfile;
    if (tileHunterEl) {
      const cls = hp?.hunterClass || 'ASSASSIN';
      const name = hp?.hunterName || 'HUNTER';
      const lockIcon = hp?.classLocked ? ' 🔒' : ' (Unbound)';
      tileHunterEl.textContent = `${cls} · ${name}${lockIcon}`;
    }
    if (tileStatsEl) {
      const sa = hp?.statAlloc || {};
      const spent = ['STR', 'AGI', 'INT', 'PER', 'VIT'].map(k => `${k} +${Number(sa[k]) || 0}`).join(' · ');
      tileStatsEl.textContent = spent;
    }
    if (syncTimestampEl) {
      syncTimestampEl.textContent = state.syncState === 'syncing'
        ? 'Syncing…'
        : state.syncState === 'error'
          ? 'Sync retry pending'
          : state.lastSyncedAt
            ? `Synced · ${formatSyncTime(state.lastSyncedAt)}`
            : 'Cloud sync active';
    }
  }

  function updateControls(extra = {}) {
    const signedIn = Boolean(state.user);
    const isAdmin = Boolean(state.user?.isAdmin);
    if (button) {
      button.classList.toggle('is-signed-in', signedIn);
      button.classList.toggle('is-admin', isAdmin);
      button.setAttribute('aria-label', signedIn ? `Account: ${state.user.displayName}${isAdmin ? ' (Admin)' : ''}` : 'Sign in to GATEWORK');
    }
    if (buttonLabel) {
      if (!signedIn) {
        buttonLabel.textContent = 'Sign in';
      } else {
        const shortName = (state.user.displayName || state.user.email.split('@')[0]).slice(0, 14);
        const prefix = isAdmin ? '👑 ' : '';
        buttonLabel.textContent = state.syncState === 'syncing' ? `${prefix}${shortName} · …` : `${prefix}${shortName}`;
      }
    }
    if (adminRoleBadge) adminRoleBadge.hidden = !isAdmin;

    if (emailView) emailView.hidden = signedIn || Boolean(state.challengeId);
    if (otpView) otpView.hidden = signedIn || !state.challengeId;
    if (profileView) profileView.hidden = !signedIn;

    updateAuthTabUi();
    updateConfigBanner();

    if (signedIn) {
      const initials = (state.user.displayName || state.user.email || 'JR')
        .split(/[\s._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0].toUpperCase())
        .join('') || 'JR';
      if (avatarEl) avatarEl.textContent = initials;
      if (nameTitleEl) nameTitleEl.textContent = state.user.displayName || state.user.email.split('@')[0];
      if (emailSubEl) emailSubEl.textContent = state.user.email;
      if (displayNameInput && document.activeElement !== displayNameInput) {
        displayNameInput.value = state.user.displayName || '';
      }
      updateSummaryTiles();
      updateSecurityVaultUi();
    }

    onStatusChange?.({
      ...extra,
      authenticated: signedIn,
      sessionChecked: state.sessionChecked,
      user: state.user,
      syncState: state.syncState,
      lastSyncedAt: state.lastSyncedAt,
    });
  }

  function startCooldown(seconds) {
    clearInterval(cooldownTimer);
    state.cooldownUntil = Date.now() + seconds * 1000;
    const tick = () => {
      const remaining = Math.ceil((state.cooldownUntil - Date.now()) / 1000);
      if (!resendBtn) return;
      if (remaining <= 0) {
        clearInterval(cooldownTimer);
        resendBtn.disabled = false;
        resendBtn.textContent = 'Resend code';
      } else {
        resendBtn.disabled = true;
        resendBtn.textContent = `Resend (${remaining}s)`;
      }
    };
    tick();
    cooldownTimer = setInterval(tick, 1000);
  }

  async function requestOtp(email) {
    setStatus('Sending 6-digit verification code…');
    if (sendOtpBtn) sendOtpBtn.disabled = true;
    if (resendBtn) resendBtn.disabled = true;

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'request-otp',
          email,
          website: hpOtpInput?.value || '',
        }),
      });
      const payload = await readJsonSafe(response);
      if (!response.ok || !payload?.ok) {
        setStatus(payload?.error || 'Unable to send OTP right now.', 'error');
        if (payload?.retryAfter) startCooldown(Number(payload.retryAfter));
        else if (resendBtn) resendBtn.disabled = false;
        return;
      }

      state.challengeId = payload.challengeId;
      state.pendingEmail = email;
      if (otpPrompt) {
        otpPrompt.textContent = `Sent a 6-digit code to ${payload.maskedEmail}. Expires in 10 minutes.`;
      }
      if (otpInput) otpInput.value = '';
      updateControls();
      startCooldown(Number(payload.cooldownSeconds || 45));
      setStatus('Check your Gmail inbox (and Spam folder) for the code.', 'success');
      otpInput?.focus();
    } catch {
      setStatus('Network error reaching sign-in service.', 'error');
      if (resendBtn) resendBtn.disabled = false;
    } finally {
      if (sendOtpBtn) sendOtpBtn.disabled = false;
    }
  }

  async function syncWorkspace(mode = 'replace') {
    if (!state.user || state.hydrating) return false;
    state.syncState = 'syncing';
    updateControls();

    try {
      const snapshotToSave = getLocalState();
      const response = await fetch('/api/sync', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, state: snapshotToSave }),
      });
      const payload = await readJsonSafe(response);
      if (response.status === 401) {
        state.user = null;
        state.syncState = 'guest';
        updateControls();
        return false;
      }
      if (!response.ok || !payload?.ok) {
        state.syncState = 'error';
        updateControls();
        return false;
      }

      try { localStorage.removeItem(LOCAL_DIRTY_KEY); } catch {}
      recordRestoreSnapshot(snapshotToSave, mode === 'merge' ? 'Cloud merge' : 'Cloud sync');
      state.syncState = 'synced';
      state.lastSyncedAt = payload.updatedAt || new Date().toISOString();
      if (mode === 'merge' && payload.state) {
        state.hydrating = true;
        try {
          applyCloudState(payload.state);
        } finally {
          state.hydrating = false;
        }
      }
      updateControls();
      return true;
    } catch {
      state.syncState = 'error';
      updateControls();
      return false;
    }
  }

  async function migrateLocalKeyToVaultIfNeeded() {
    if (!state.user) return;
    try {
      if (localStorage.getItem('gatework-device-only-gemini') === '1') return;
      const localKey = (localStorage.getItem('job-radar-gemini-key') || '').trim();
      if (!localKey) return;
      const res = await fetch('/api/polish', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save-key', apiKey: localKey }),
      });
      const data = await readJsonSafe(res);
      if (res.ok && data?.ok) {
        localStorage.removeItem('job-radar-gemini-key');
        state.user.hasAiKey = true;
        updateSecurityVaultUi();
      }
    } catch {}
  }

  async function hydrateFromCloud() {
    if (!state.user) return;
    state.syncState = 'syncing';
    updateControls();
    try {
      await migrateLocalKeyToVaultIfNeeded();
      const response = await fetch('/api/sync', { credentials: 'same-origin' });
      const payload = await readJsonSafe(response);
      if (!response.ok || !payload?.ok) {
        state.syncState = 'error';
        updateControls();
        return;
      }
      if (!payload.updatedAt) {
        await syncWorkspace('merge');
        return;
      }
      let dirtyTs = 0;
      try { dirtyTs = Number(localStorage.getItem(LOCAL_DIRTY_KEY) || 0); } catch {}
      const cloudTs = Date.parse(payload.updatedAt) || 0;
      if (dirtyTs > 0 && dirtyTs > cloudTs - 1500) {
        await syncWorkspace('merge');
        return;
      }
      state.hydrating = true;
      try {
        applyCloudState(payload.state);
      } finally {
        state.hydrating = false;
      }
      state.syncState = 'synced';
      state.lastSyncedAt = payload.updatedAt;
      updateControls();
    } catch {
      state.syncState = 'error';
      updateControls();
    }
  }

  async function checkSession() {
    try {
      const response = await fetch('/api/auth', { credentials: 'same-origin' });
      const payload = await readJsonSafe(response);
      state.sessionChecked = true;
      if (!payload || !payload.ok) {
        state.backendReachable = false;
        updateControls();
        return;
      }
      state.backendReachable = true;
      state.configured = payload.configured || { db: false, email: false, serverAi: false };
      state.user = payload.authenticated ? payload.user : null;
      state.syncState = state.user ? 'synced' : 'guest';
      updateControls();
      if (state.user) await hydrateFromCloud();
    } catch {
      state.sessionChecked = true;
      state.backendReachable = false;
      updateControls();
    }
  }

  button?.addEventListener('click', () => {
    setStatus('');
    updateControls();
    dialog?.showModal();
    if (!state.user && !state.challengeId) {
      if (state.authTab === 'otp') emailInput?.focus();
      else pwdEmailInput?.focus();
    } else if (state.challengeId && !state.user) {
      otpInput?.focus();
    }
  });

  closeBtn?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  tabPasswordBtn?.addEventListener('click', () => {
    state.authTab = 'password';
    setStatus('');
    updateAuthTabUi();
    updateConfigBanner();
    if (emailInput?.value && pwdEmailInput && !pwdEmailInput.value) {
      pwdEmailInput.value = emailInput.value.trim();
    }
    pwdEmailInput?.focus();
  });

  tabOtpBtn?.addEventListener('click', () => {
    state.authTab = 'otp';
    setStatus('');
    updateAuthTabUi();
    updateConfigBanner();
    if (pwdEmailInput?.value && emailInput && !emailInput.value) {
      emailInput.value = pwdEmailInput.value.trim();
    }
    emailInput?.focus();
  });

  modeSigninBtn?.addEventListener('click', () => {
    state.pwdMode = 'login';
    setStatus('');
    updateAuthTabUi();
    updateConfigBanner();
    pwdInput?.focus();
  });

  modeRegisterBtn?.addEventListener('click', () => {
    state.pwdMode = 'register';
    setStatus('');
    updateAuthTabUi();
    updateConfigBanner();
    pwdEmailInput?.focus();
  });

  pwdEyeBtn?.addEventListener('click', () => {
    if (!pwdInput) return;
    const reveal = pwdInput.type === 'password';
    pwdInput.type = reveal ? 'text' : 'password';
    pwdEyeBtn.setAttribute('aria-pressed', String(reveal));
  });

  const pulseInvalidField = el => {
    if (!el) return;
    el.classList.remove('sl-field-invalid');
    void el.offsetWidth;
    el.classList.add('sl-field-invalid');
    el.focus();
  };

  passwordForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const email = String(pwdEmailInput?.value || '').trim().toLowerCase();
    const password = String(pwdInput?.value || '');
    const displayName = sanitizeClientLabel(pwdNameInput?.value || '', 60);
    const isRegister = state.pwdMode === 'register';

    if (!email || email.length > 254 || !STRICT_EMAIL_RE.test(email)) {
      setStatus('[ ! ] SYSTEM VALIDATION · Enter a valid email or Gmail address.', 'error');
      pulseInvalidField(pwdEmailInput);
      return;
    }
    pwdEmailInput?.classList.remove('sl-field-invalid');

    if (isRegister) {
      const pwErr = checkClientPasswordStrength(password);
      if (pwErr) {
        setStatus(`[ ! ] SYSTEM VALIDATION · ${pwErr}`, 'error');
        pulseInvalidField(pwdInput);
        return;
      }
    } else if (!password || password.length > 128) {
      setStatus('[ ! ] SYSTEM VALIDATION · Enter your password.', 'error');
      pulseInvalidField(pwdInput);
      return;
    }
    pwdInput?.classList.remove('sl-field-invalid');

    setStatus(isRegister ? 'Creating encrypted Hunter account…' : 'Verifying password…');
    if (pwdSubmitBtn) pwdSubmitBtn.disabled = true;

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isRegister ? 'register-password' : 'login-password',
          email,
          password,
          ...(isRegister && displayName ? { displayName } : {}),
          website: hpPwdInput?.value || '',
        }),
      });
      const payload = await readJsonSafe(response);
      if (!response.ok || !payload?.ok) {
        setStatus(payload?.error || 'Could not sign in with password.', 'error');
        return;
      }

      if (pwdInput) {
        pwdInput.value = '';
        pwdInput.type = 'password';
      }
      state.challengeId = '';
      state.pendingEmail = '';
      state.user = payload.user;
      updateControls();
      setStatus('Signed in! Merging & syncing your workspace…', 'success');
      await migrateLocalKeyToVaultIfNeeded();
      const ok = await syncWorkspace('merge');
      setStatus(ok ? 'Signed in and workspace synced to cloud.' : 'Signed in, but initial sync will retry automatically.', ok ? 'success' : 'error');
    } catch {
      setStatus('Network error reaching sign-in service.', 'error');
    } finally {
      if (pwdSubmitBtn) pwdSubmitBtn.disabled = false;
    }
  });

  emailForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const email = String(emailInput?.value || '').trim().toLowerCase();
    if (!email || email.length > 254 || !STRICT_EMAIL_RE.test(email)) {
      setStatus('[ ! ] SYSTEM VALIDATION · Enter a valid Gmail or email address.', 'error');
      pulseInvalidField(emailInput);
      return;
    }
    emailInput?.classList.remove('sl-field-invalid');
    await requestOtp(email);
  });

  otpForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const code = String(otpInput?.value || '').trim().replace(/\s+/g, '');
    if (!/^\d{6}$/.test(code)) {
      setStatus('[ ! ] SYSTEM VALIDATION · Enter all 6 digits from your email.', 'error');
      pulseInvalidField(otpInput);
      return;
    }
    otpInput?.classList.remove('sl-field-invalid');

    setStatus('Verifying code…');
    if (verifyOtpBtn) verifyOtpBtn.disabled = true;
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify-otp', challengeId: state.challengeId, code }),
      });
      const payload = await readJsonSafe(response);
      if (!response.ok || !payload?.ok) {
        setStatus(payload?.error || 'Could not verify code.', 'error');
        return;
      }

      clearInterval(cooldownTimer);
      state.challengeId = '';
      state.pendingEmail = '';
      state.user = payload.user;
      updateControls();
      setStatus('Signed in! Merging & syncing your workspace…', 'success');
      await migrateLocalKeyToVaultIfNeeded();
      const ok = await syncWorkspace('merge');
      setStatus(ok ? 'Signed in and workspace synced to cloud.' : 'Signed in, but initial sync will retry automatically.', ok ? 'success' : 'error');
    } catch {
      setStatus('Network error during verification.', 'error');
    } finally {
      if (verifyOtpBtn) verifyOtpBtn.disabled = false;
    }
  });

  resendBtn?.addEventListener('click', async () => {
    if (!state.pendingEmail || resendBtn.disabled) return;
    await requestOtp(state.pendingEmail);
  });

  backEmailBtn?.addEventListener('click', () => {
    clearInterval(cooldownTimer);
    state.challengeId = '';
    setStatus('');
    updateControls();
    emailInput?.focus();
  });

  displayNameForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const displayName = sanitizeClientLabel(displayNameInput?.value || '', 60);
    if (displayName.length < 2) {
      setStatus('[ ! ] SYSTEM VALIDATION · Display name must be at least 2 safe characters.', 'error');
      pulseInvalidField(displayNameInput);
      return;
    }
    displayNameInput?.classList.remove('sl-field-invalid');
    setStatus('Updating display name…');
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-profile', displayName }),
      });
      const payload = await readJsonSafe(response);
      if (!response.ok || !payload?.ok) {
        setStatus(payload?.error || 'Unable to update name.', 'error');
        return;
      }
      state.user = { ...state.user, ...payload.user };
      updateControls();
      setStatus('Display name saved.', 'success');
    } catch {
      setStatus('Network error updating profile.', 'error');
    }
  });

  setPasswordForm?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!state.user) return;
    const currentPassword = String(curPwdInput?.value || '');
    const newPassword = String(newPwdInput?.value || '');
    if (state.user.hasPassword && !currentPassword) {
      setStatus('[ ! ] SYSTEM VALIDATION · Enter your current password first.', 'error');
      pulseInvalidField(curPwdInput);
      return;
    }
    const pwErr = checkClientPasswordStrength(newPassword);
    if (pwErr) {
      setStatus(`[ ! ] SYSTEM VALIDATION · ${pwErr}`, 'error');
      pulseInvalidField(newPwdInput);
      return;
    }
    curPwdInput?.classList.remove('sl-field-invalid');
    newPwdInput?.classList.remove('sl-field-invalid');

    setStatus('Encrypting & saving password…');
    if (savePwdBtn) savePwdBtn.disabled = true;
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set-password',
          currentPassword,
          newPassword,
        }),
      });
      const payload = await readJsonSafe(response);
      if (!response.ok || !payload?.ok) {
        setStatus(payload?.error || 'Unable to save password.', 'error');
        return;
      }
      if (curPwdInput) curPwdInput.value = '';
      if (newPwdInput) newPwdInput.value = '';
      state.user = { ...state.user, hasPassword: true };
      updateSecurityVaultUi();
      setStatus('Password saved (scrypt hashed) & other device sessions revoked ✓', 'success');
    } catch {
      setStatus('Network error saving password.', 'error');
    } finally {
      if (savePwdBtn) savePwdBtn.disabled = false;
    }
  });

  syncNowBtn?.addEventListener('click', async () => {
    setStatus('Syncing workspace…');
    const ok = await syncWorkspace('replace');
    setStatus(ok ? 'Workspace synced to cloud.' : 'Sync failed. Your local changes are still safe in browser storage.', ok ? 'success' : 'error');
  });

  logoutBtn?.addEventListener('click', async () => {
    setStatus('Signing out…');
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
      await syncWorkspace('replace').catch(() => false);
    }
    try {
      await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'logout' }),
      });
    } catch {
      // Clear local client state even if logout network call fails.
    }
    clearTimeout(syncTimer);
    syncTimer = null;
    wipePersonalBrowserStorage();
    state.user = null;
    state.challengeId = '';
    state.syncState = 'guest';
    state.lastSyncedAt = null;
    updateControls({ explicitLogout: true });
    setStatus('Signed out. Personal data & API keys cleared from this browser.');
  });

  function flushKeepaliveOnHide() {
    if (!state.user || state.hydrating || !syncTimer) return;
    clearTimeout(syncTimer);
    syncTimer = null;
    try {
      fetch('/api/sync', {
        method: 'PUT',
        credentials: 'same-origin',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'replace', state: getLocalState() }),
      }).then(r => {
        if (r?.ok) {
          try { localStorage.removeItem(LOCAL_DIRTY_KEY); } catch {}
        }
      }).catch(() => {});
    } catch {}
  }
  let lastHeartbeatMs = 0;
  function sendPresenceHeartbeat(force = false) {
    if (!state.user) return;
    const now = Date.now();
    if (!force && now - lastHeartbeatMs < 60_000) return;
    lastHeartbeatMs = now;
    fetch('/api/auth', {
      method: 'POST',
      credentials: 'same-origin',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'heartbeat' }),
    }).catch(() => {});
  }

  window.addEventListener('pagehide', flushKeepaliveOnHide);
  window.addEventListener('focus', () => sendPresenceHeartbeat(false));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushKeepaliveOnHide();
    } else if (document.visibilityState === 'visible') {
      sendPresenceHeartbeat(false);
    }
  });
  setInterval(() => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible' && state.user) {
      sendPresenceHeartbeat(false);
    }
  }, 180_000);

  updateControls();
  checkSession();

  return {
    scheduleSync() {
      if (!state.user || state.hydrating) return;
      try { localStorage.setItem(LOCAL_DIRTY_KEY, String(Date.now())); } catch {}
      clearTimeout(syncTimer);
      state.syncState = 'syncing';
      updateSummaryTiles();
      syncTimer = setTimeout(() => {
        syncTimer = null;
        syncWorkspace('replace');
      }, 450);
    },
    async flushSync() {
      if (!state.user || state.hydrating) return false;
      if (syncTimer) {
        clearTimeout(syncTimer);
        syncTimer = null;
      }
      return await syncWorkspace('replace');
    },
    hasPendingSync: () => Boolean(syncTimer),
    getRestoreSnapshots: () => {
      try {
        const list = JSON.parse(localStorage.getItem(SNAPSHOTS_KEY) || '[]');
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    },
    hasServerAiKey: () => Boolean(state.user?.hasAiKey || state.configured?.serverAi),
    setHasVaultAiKey(hasKey) {
      if (state.user) state.user.hasAiKey = Boolean(hasKey);
      updateSecurityVaultUi();
    },
    refreshVaultUi: updateSecurityVaultUi,
    isSignedIn: () => Boolean(state.user),
    isAdmin: () => Boolean(state.user?.isAdmin),
    getUser: () => (state.user ? { ...state.user } : null),
  };
}
