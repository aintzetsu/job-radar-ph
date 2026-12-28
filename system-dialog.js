/**
 * Solo Leveling Holographic System Dialogs (replaces native window.confirm & window.prompt).
 * Uses the native top-layer <dialog> element so it always renders cleanly above other modals.
 */

let activeCleanup = null;

function ensureDialog() {
  let dlg = document.getElementById('sl-sys-dialog');
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.id = 'sl-sys-dialog';
  dlg.className = 'sl-sys-dialog';
  dlg.setAttribute('aria-labelledby', 'sl-sys-title');
  dlg.innerHTML = `
    <div class="sl-sys-shell">
      <div class="sl-sys-rail sl-sys-rail-top" aria-hidden="true"><span></span></div>
      <div class="sl-sys-scan" aria-hidden="true"></div>
      <div class="sl-sys-head">
        <span class="sl-sys-wing" aria-hidden="true"></span>
        <span class="sl-diamond" aria-hidden="true"><span>!</span></span>
        <span id="sl-sys-tag" class="sl-sys-tag">SYSTEM NOTIFICATION</span>
        <span class="sl-sys-wing" aria-hidden="true"></span>
      </div>
      <form id="sl-sys-form" class="sl-sys-body" method="dialog" novalidate>
        <h2 id="sl-sys-title" class="sl-sys-title">SYSTEM CONFIRMATION</h2>
        <p id="sl-sys-message" class="sl-sys-message"></p>
        <p id="sl-sys-detail" class="sl-sys-detail" hidden></p>
        <a id="sl-sys-link" class="sl-sys-link" target="_blank" rel="noopener noreferrer" hidden></a>
        <div id="sl-sys-field" class="sl-sys-field" hidden>
          <div class="sl-sys-input-wrap">
            <input id="sl-sys-input" name="q_sys_query" type="search" autocomplete="off" autocorrect="off" spellcheck="false" data-form-type="other" data-1p-ignore="true" data-lpignore="true" data-bwignore="true">
            <button type="button" id="sl-sys-eye" class="sl-sys-eye" hidden aria-label="Toggle visibility">👁 Show</button>
          </div>
          <div class="sl-sys-field-meta">
            <span id="sl-sys-hint" class="sl-sys-hint"></span>
            <span id="sl-sys-count" class="sl-sys-count" hidden></span>
          </div>
        </div>
        <div class="sl-sys-actions">
          <button type="button" id="sl-sys-cancel" class="sl-sys-btn-cancel">Cancel</button>
          <button type="submit" id="sl-sys-confirm" class="sl-sys-btn-confirm">Confirm</button>
        </div>
      </form>
      <div class="sl-sys-rail sl-sys-rail-bot" aria-hidden="true"><span></span></div>
    </div>
  `;
  document.body.append(dlg);
  return dlg;
}

function openSystemDialog(opts) {
  if (typeof activeCleanup === 'function') {
    activeCleanup(opts.mode === 'prompt' ? null : false);
  }
  const dlg = ensureDialog();
  const tagEl = dlg.querySelector('#sl-sys-tag');
  const titleEl = dlg.querySelector('#sl-sys-title');
  const msgEl = dlg.querySelector('#sl-sys-message');
  const detailEl = dlg.querySelector('#sl-sys-detail');
  const linkEl = dlg.querySelector('#sl-sys-link');
  const fieldEl = dlg.querySelector('#sl-sys-field');
  const inputEl = dlg.querySelector('#sl-sys-input');
  const eyeBtn = dlg.querySelector('#sl-sys-eye');
  const hintEl = dlg.querySelector('#sl-sys-hint');
  const countEl = dlg.querySelector('#sl-sys-count');
  const formEl = dlg.querySelector('#sl-sys-form');
  const cancelBtn = dlg.querySelector('#sl-sys-cancel');
  const confirmBtn = dlg.querySelector('#sl-sys-confirm');

  const tone = opts.tone || 'system';
  dlg.dataset.tone = tone;
  if (tagEl) tagEl.textContent = opts.tag || 'SYSTEM NOTIFICATION';
  if (titleEl) titleEl.textContent = opts.title || 'CONFIRM ACTION';
  if (msgEl) msgEl.textContent = opts.message || '';
  if (detailEl) {
    detailEl.textContent = opts.detail || '';
    detailEl.hidden = !opts.detail;
  }
  if (linkEl) {
    if (opts.linkHref && opts.linkText) {
      linkEl.href = opts.linkHref;
      linkEl.textContent = opts.linkText;
      linkEl.hidden = false;
    } else {
      linkEl.hidden = true;
      linkEl.removeAttribute('href');
    }
  }
  const isAlert = opts.mode === 'alert';
  if (cancelBtn) {
    cancelBtn.hidden = isAlert;
    cancelBtn.textContent = opts.cancelText || 'Cancel';
  }
  if (confirmBtn) confirmBtn.textContent = opts.confirmText || (isAlert ? 'Acknowledge' : 'Confirm');

  const isPrompt = opts.mode === 'prompt';
  if (fieldEl) fieldEl.hidden = !isPrompt;
  let masked = Boolean(opts.secret);
  const updateCount = () => {
    if (!inputEl || !countEl) return;
    if (opts.maxLength) {
      countEl.hidden = false;
      countEl.textContent = `${inputEl.value.length}/${opts.maxLength}`;
    } else {
      countEl.hidden = true;
    }
  };

  if (isPrompt && inputEl) {
    inputEl.type = masked ? 'password' : 'search';
    inputEl.setAttribute('autocomplete', masked ? 'new-password' : 'off');
    inputEl.setAttribute('data-form-type', 'other');
    inputEl.setAttribute('data-1p-ignore', 'true');
    inputEl.setAttribute('data-lpignore', 'true');
    inputEl.value = String(opts.value ?? '');
    inputEl.placeholder = opts.placeholder || '';
    if (opts.maxLength) inputEl.maxLength = Number(opts.maxLength);
    else inputEl.removeAttribute('maxlength');
    inputEl.classList.toggle('is-uppercase', Boolean(opts.uppercase));
    if (eyeBtn) {
      eyeBtn.hidden = !opts.secret;
      eyeBtn.textContent = masked ? '👁 Show' : '🙈 Hide';
    }
    if (hintEl) hintEl.textContent = opts.hint || '';
    updateCount();
  }

  return new Promise(resolve => {
    let settled = false;

    const finish = result => {
      if (settled) return;
      settled = true;
      activeCleanup = null;
      formEl?.removeEventListener('submit', onSubmit);
      cancelBtn?.removeEventListener('click', onCancel);
      dlg.removeEventListener('cancel', onNativeCancel);
      dlg.removeEventListener('click', onBackdrop);
      inputEl?.removeEventListener('input', onInput);
      eyeBtn?.removeEventListener('click', onToggleEye);
      if (dlg.open) dlg.close();
      resolve(result);
    };

    const onSubmit = e => {
      e.preventDefault();
      if (isPrompt) {
        const val = inputEl ? inputEl.value : '';
        if (!opts.allowEmpty && !val.trim()) {
          if (inputEl) {
            inputEl.classList.remove('sl-field-invalid');
            void inputEl.offsetWidth;
            inputEl.classList.add('sl-field-invalid');
            inputEl.focus();
          }
          return;
        }
        finish(val);
      } else {
        finish(true);
      }
    };

    const onCancel = () => finish(isPrompt ? null : false);
    const onNativeCancel = e => {
      e.preventDefault();
      finish(isPrompt ? null : false);
    };
    const onBackdrop = e => {
      if (e.target === dlg) finish(isPrompt ? null : false);
    };
    const onInput = () => updateCount();
    const onToggleEye = () => {
      masked = !masked;
      if (inputEl) inputEl.type = masked ? 'password' : 'search';
      if (eyeBtn) eyeBtn.textContent = masked ? '👁 Show' : '🙈 Hide';
      inputEl?.focus();
    };

    activeCleanup = finish;
    formEl?.addEventListener('submit', onSubmit);
    cancelBtn?.addEventListener('click', onCancel);
    dlg.addEventListener('cancel', onNativeCancel);
    dlg.addEventListener('click', onBackdrop);
    if (isPrompt) {
      inputEl?.addEventListener('input', onInput);
      eyeBtn?.addEventListener('click', onToggleEye);
    }

    if (!dlg.open) dlg.showModal();
    requestAnimationFrame(() => {
      if (isPrompt && inputEl) {
        inputEl.focus();
        inputEl.select();
      } else {
        confirmBtn?.focus();
      }
    });
  });
}

/** Solo Leveling Holographic Confirmation Modal. Returns Promise<boolean>. */
export function slConfirm(options = {}) {
  return openSystemDialog({ mode: 'confirm', ...options });
}

/** Solo Leveling Holographic System Notice / Alert Modal. Returns Promise<boolean>. */
export function slAlert(options = {}) {
  return openSystemDialog({ mode: 'alert', ...options });
}

/** Solo Leveling Holographic Input Prompt Modal. Returns Promise<string | null>. */
export function slPrompt(options = {}) {
  return openSystemDialog({ mode: 'prompt', ...options });
}
