/**
 * GATEWORK — Track 2 & Track 3 Recon Workbench & Rapid Triage Engine (recon-workbench.js)
 * Houses:
 *  - #13 Saved Search "+N New" Delta Tracker
 *  - #14 Custom Must-See Keyword Watchlist Highlighter
 *  - #18 "3 More Gates Like This" Detail Recommender Card
 *  - #23 Rapid Flashcard "Triage Deck" Modal (S Save, A Apply, X Hide, Z Snooze 3d, Space Flip JD)
 *  - #24 24-Hour Manila (PHT) Overlap Visual Timeline Strip
 *  - #30 Hide-Reason Quick-Learn (-exclude chip prompt)
 *  - #31 Split-Pane Layout Presets (38/62 · 50/50 · Focus Reading)
 *  - #32 Inline JD Table-of-Contents Jump Pills
 */

import {
  computePhtShiftWindow,
  detectSecretCodeWord,
  estimateApplyEffort,
  extractCompensation,
  findSimilarOpenJobs,
  parseCompensationPhp,
} from './jobs.js';

const WATCHLIST_KEY = 'gatework-keyword-watchlist-v1';
const SAVED_SEARCH_SEEN_KEY = 'gatework-saved-search-seen-v1';

function el(tag, text = '', className = '') {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (className) n.className = className;
  return n;
}

export function getKeywordWatchlist() {
  try {
    const raw = JSON.parse(localStorage.getItem(WATCHLIST_KEY) || 'null');
    if (Array.isArray(raw)) return raw.map(s => String(s).trim()).filter(Boolean).slice(0, 16);
  } catch {}
  return ['Wise', 'Async', 'Non-voice', 'RLHF', '13th month', 'HMO', 'Flexible hours'];
}

export function saveKeywordWatchlist(words) {
  const list = typeof words === 'string' ? words.split(',') : Array.isArray(words) ? words : [];
  const clean = [...new Set(list.map(w => String(w).trim()).filter(w => w.length >= 2))].slice(0, 16);
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(clean));
  } catch {}
  return clean;
}

export function findWatchlistHits(job, watchlist = getKeywordWatchlist()) {
  const text = `${job?.title || ''} ${job?.description || ''}`.toLowerCase();
  return watchlist.filter(term => text.includes(term.toLowerCase()));
}

/** #13 Compute "+N New" unseen job delta for a saved search signature. */
export function getSavedSearchDelta(searchSig, matchingJobIds = [], { markSeen = false } = {}) {
  if (!Array.isArray(matchingJobIds)) {
    return 0;
  }
  let store = {};
  try {
    store = JSON.parse(localStorage.getItem(SAVED_SEARCH_SEEN_KEY) || '{}') || {};
  } catch {}
  const prev = new Set(Array.isArray(store[searchSig]) ? store[searchSig] : []);
  const delta = prev.size === 0 ? 0 : matchingJobIds.filter(id => !prev.has(id)).length;
  if (markSeen || prev.size === 0) {
    store[searchSig] = matchingJobIds.slice(0, 400);
    try {
      const keys = Object.keys(store);
      if (keys.length > 25) delete store[keys[0]];
      localStorage.setItem(SAVED_SEARCH_SEEN_KEY, JSON.stringify(store));
    } catch {}
  }
  return delta;
}

/** #24 Render 24-Hour Manila (PHT) Overlap Timeline Bar for #job-detail. */
export function createPhtOverlapBar(jobOrInfo) {
  const info = jobOrInfo && Array.isArray(jobOrInfo.activeHours) ? jobOrInfo : computePhtShiftWindow(jobOrInfo);
  const wrap = el('div', '', 'sl-pht-timeline-card');
  const head = el('div', '', 'sl-pht-timeline-head');
  head.append(
    el('strong', '🕒 24h Manila (PHT) Overlap'),
    el('span', info.label, `job-tag ${info.sleepSafe ? 'match' : 'warn'}`)
  );

  const track = el('div', '', 'sl-pht-hours-track');
  const activeSet = new Set(info.activeHours);
  for (let h = 0; h < 24; h++) {
    const cell = el('span', '', `sl-pht-hour${activeSet.has(h) ? ' is-active' : ''}${h >= 0 && h <= 6 ? ' is-sleep' : ''}`);
    const lbl = h === 0 ? '12a' : h === 6 ? '6a' : h === 12 ? '12p' : h === 18 ? '6p' : '';
    if (lbl) cell.dataset.lbl = lbl;
    cell.title = `${String(h).padStart(2, '0')}:00 PHT — ${activeSet.has(h) ? 'Expected Shift / Overlap' : (h <= 6 ? 'Typical PH Sleep Hours' : 'Off-Duty')}`;
    track.append(cell);
  }
  wrap.append(head, track);
  return wrap;
}

/** #32 Create Inline JD Table-of-Contents Jump Pills when sections exist. */
export function createJdSectionJumpBar(sectionNamesOrContainer = [], containerEl = null) {
  let sectionNames = sectionNamesOrContainer;
  let root = containerEl;
  if (sectionNamesOrContainer && typeof sectionNamesOrContainer === 'object' && !Array.isArray(sectionNamesOrContainer)) {
    root = sectionNamesOrContainer;
    const headings = [...(root.querySelectorAll?.('.detail-section > h4') || [])];
    sectionNames = [];
    for (const h of headings) {
      const name = (h.textContent || '').trim();
      if (!name) continue;
      const slug = `jd-sec-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      if (h.parentElement) h.parentElement.dataset.jdSection = slug;
      sectionNames.push(name);
    }
    const fullToggle = root.querySelector?.('.description-toggle');
    if (fullToggle) {
      fullToggle.dataset.jdSection = 'jd-sec-full-description';
      sectionNames.push('Full Description');
    }
  }
  if (!Array.isArray(sectionNames) || sectionNames.length < 2) return null;
  const nav = el('nav', '', 'sl-jd-toc-pills');
  nav.setAttribute('aria-label', 'Jump to job description section');
  nav.append(el('small', 'Jump:'));
  for (const name of sectionNames) {
    const slug = name === 'Full Description' ? 'jd-sec-full-description' : `jd-sec-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const btn = el('button', name, 'mini-pill');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const target = (root || document).querySelector?.(`[data-jd-section="${slug}"]`);
      if (target && target.tagName === 'DETAILS') target.open = true;
      target?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    });
    nav.append(btn);
  }
  return nav;
}

/** #18 Render "3 More Gates Like This" Recommender at bottom of #job-detail. */
export function createSimilarGatesSection(jobOrList, allJobsOrCallback, { onSelectJob } = {}) {
  const similar = Array.isArray(jobOrList)
    ? jobOrList
    : findSimilarOpenJobs(jobOrList, Array.isArray(allJobsOrCallback) ? allJobsOrCallback : [], 3);
  const handleSelect = typeof allJobsOrCallback === 'function' ? allJobsOrCallback : onSelectJob;
  if (!similar.length) return null;
  const sec = el('section', '', 'detail-section sl-similar-gates-sec');
  sec.append(el('h4', '🧭 3 More Dungeon Gates Like This'));
  const grid = el('div', '', 'fj-similar-grid');
  for (const item of similar) {
    const pay = extractCompensation(item.description || '');
    const effort = estimateApplyEffort(item);
    const card = el('button', '', 'fj-similar-card');
    card.type = 'button';
    card.append(
      el('strong', item.title),
      el('small', `${item.company || 'Employer'} · ${item.location || 'Remote'}`),
      el('small', [pay, effort?.label].filter(Boolean).join(' · '))
    );
    card.addEventListener('click', () => handleSelect?.(item));
    grid.append(card);
  }
  sec.append(grid);
  return sec;
}

/** #23 Rapid Keyboard Flashcard "Triage Deck" Modal. */
export function openTriageDeckModal({
  matches = null,
  getMatches = () => [],
  isViewed = () => false,
  onSave = () => {},
  onApply = () => {},
  onHide = () => {},
  onSnooze = () => {},
  onInspect = () => {},
  onForge = null,
  notify = () => {},
} = {}) {
  let dlg = document.getElementById('sl-triage-deck-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'sl-triage-deck-dialog';
    dlg.className = 'sl-console-dialog sl-triage-dialog';
    dlg.addEventListener('click', e => {
      if (e.target === dlg) dlg.close();
    });
    document.body.append(dlg);
  }

  const sourceList = Array.isArray(matches) ? matches : getMatches();
  const queue = sourceList.filter(m => m?.job && !isViewed(m.job.id)).slice(0, 40);
  if (!queue.length) {
    const fallback = sourceList.slice(0, 25);
    if (!fallback.length) {
      notify('No active matching gates to triage right now.');
      return;
    }
    queue.push(...fallback);
  }

  let idx = 0;
  let expanded = false;
  let cleared = 0;

  function renderCard() {
    const current = queue[idx];
    const shell = el('div', '', 'sl-console-shell sl-triage-shell');
    const head = el('div', '', 'sl-console-head');
    head.append(
      el('span', '⚡', 'sl-diamond'),
      el('strong', `RAPID GATE TRIAGE DECK · [${Math.min(idx + 1, queue.length)}/${queue.length}]`),
      el('kbd', `${cleared} CLEARED`)
    );

    const body = el('div', '', 'sl-triage-body');
    if (!current) {
      body.append(
        el('h3', '🎉 Triage Deck Complete!'),
        el('p', `You triaged ${cleared} Dungeon Gates at lightning speed.`)
      );
      const foot = el('div', '', 'sl-console-foot');
      const doneBtn = el('button', 'Finish Raid', 'primary');
      doneBtn.type = 'button';
      doneBtn.addEventListener('click', () => dlg.close());
      foot.append(el('span', 'All queued cards reviewed.'), doneBtn);
      shell.append(head, body, foot);
      dlg.replaceChildren(shell);
      return;
    }

    const { job } = current;
    const pay = extractCompensation(job.description || '') || 'Pay not disclosed';
    const phpInfo = parseCompensationPhp(job.description || '');
    const effort = estimateApplyEffort(job);
    const codeTrap = detectSecretCodeWord(job);
    const shift = computePhtShiftWindow(job);
    const watchHits = findWatchlistHits(job);

    const title = el('h3', job.title, 'sl-triage-title');
    const sub = el('p', `${job.company || 'Employer'} · ${job.location || 'Remote'} · ${job.source || 'ATS'}`, 'sl-triage-sub');
    const badges = el('div', '', 'job-tags');
    badges.append(
      el('span', phpInfo ? `${pay} (~₱${Math.round(phpInfo.phpMonthly / 1000)}k/mo)` : pay, phpInfo ? 'job-tag pay' : 'job-tag'),
      el('span', effort.label, 'job-tag'),
      el('span', shift.label, shift.sleepSafe ? 'job-tag match' : 'job-tag warn')
    );
    if (codeTrap) badges.append(el('span', `🔑 Code: "${codeTrap.codeWord}"`, 'job-tag warn'));
    for (const w of watchHits.slice(0, 4)) badges.append(el('span', `★ ${w}`, 'job-tag match'));

    const snippetText = String(job.description || '').trim();
    const jdBox = el('div', expanded ? snippetText.slice(0, 2600) : snippetText.slice(0, 420) + (snippetText.length > 420 ? '…' : ''), 'sl-triage-jd');

    const controls = el('div', '', 'sl-triage-actions');
    const advance = () => {
      cleared += 1;
      idx += 1;
      expanded = false;
      renderCard();
    };

    const mkAct = (label, cls, fn) => {
      const b = el('button', label, cls);
      b.type = 'button';
      b.addEventListener('click', fn);
      return b;
    };

    controls.append(
      mkAct('✕ Hide (X)', 'mini-pill', () => { onHide(job); advance(); }),
      mkAct('⏰ Snooze 3d (Z)', 'mini-pill', () => { onSnooze(job); notify(`Snoozed "${job.title}" for 3 days`); advance(); }),
      mkAct(expanded ? '▲ Less (Space)' : '▼ Full JD (Space)', 'mini-pill', () => { expanded = !expanded; renderCard(); }),
      mkAct('★ Save (S)', 'mini-pill', () => { onSave(job); advance(); }),
      mkAct('🚀 Open & Apply (A)', 'primary', () => { onApply(job); advance(); }),
      ...(onForge ? [mkAct('✨ Forge Draft', 'mini-pill', () => { dlg.close(); onForge(job); })] : []),
      mkAct('Inspect in Detail →', 'mini-pill', () => { dlg.close(); onInspect(job); })
    );

    body.append(title, sub, badges, jdBox, controls);
    const foot = el('div', '', 'sl-console-foot');
    const closeBtn = el('button', 'Close (Esc)', 'mini-pill');
    closeBtn.type = 'button';
    closeBtn.addEventListener('click', () => dlg.close());
    foot.append(el('span', 'Keys: [S] Save · [A] Apply · [X] Hide · [Z] Snooze 3d · [Space] Expand · [→] Skip'), closeBtn);

    shell.append(head, body, foot);
    dlg.replaceChildren(shell);
  }

  dlg.onkeydown = e => {
    if (!dlg.open || idx >= queue.length) return;
    const job = queue[idx]?.job;
    if (!job) return;
    if (e.key === 's' || e.key === 'S') { e.preventDefault(); onSave(job); cleared++; idx++; expanded = false; renderCard(); }
    else if (e.key === 'x' || e.key === 'X') { e.preventDefault(); onHide(job); cleared++; idx++; expanded = false; renderCard(); }
    else if (e.key === 'z' || e.key === 'Z') { e.preventDefault(); onSnooze(job); notify(`Snoozed "${job.title}" for 3 days`); cleared++; idx++; expanded = false; renderCard(); }
    else if (e.key === 'a' || e.key === 'A') { e.preventDefault(); onApply(job); cleared++; idx++; expanded = false; renderCard(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); idx++; expanded = false; renderCard(); }
    else if (e.code === 'Space') { e.preventDefault(); expanded = !expanded; renderCard(); }
  };

  renderCard();
  if (!dlg.open) dlg.showModal();
}
