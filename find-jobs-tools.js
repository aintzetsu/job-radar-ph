import { externalUrl, isRemoteJob } from './jobs.js';
import { getWorldRadarEligibility } from './world-radar.js';
import { employerPostingEndpoint, postingKeys, postingSources } from './job-listings.js';
import { createJobHistory } from './job-history.js';

const prefKey = 'gatework-find-jobs-preferences';
const shiftRequired = /\b(?:night shifts?|graveyard shifts?|overnight (?:shifts?|hours|schedule)|third shift|3rd shift)\b/i;
const nightOptional = /\b(?:optional|bonus|preferred but not required|available on request|overnight experience)\b/i;
const nightExcluded = /\b(?:no|without)\s+(?:mandatory\s+)?(?:night shifts?|graveyard shifts?|overnight (?:shifts?|hours|schedule))\b/i;
const seniorTitlePattern = /\b(?:senior|sr\.?|staff|principal|lead|director|\bvp\b|vice\s+president|head\s+of|chief|phd|doctorate|postdoc)\b/i;
const seniorDescRequiredPattern = /\b(?:phd\s+required|must\s+(?:have|hold)\s+a\s+phd|(?:8|9|10|12|15)\+\s*years?\s+of\s+(?:relevant\s+)?experience)\b/i;

function node(tag, text, className) {
  const result = document.createElement(tag);
  if (text) result.textContent = text;
  if (className) result.className = className;
  return result;
}

function button(text, onClick, className) {
  const result = node('button', text, className);
  result.type = 'button';
  result.addEventListener('click', onClick);
  return result;
}

function properties(job) {
  const title = /\b(?:remote|wfh)\b/i.test(job.title) && /(?:\((?:remote|wfh)\)|[-–—]\s*(?:remote|wfh)\s*$)/i.test(job.title) ? job.title : '';
  const remote = isRemoteJob({ ...job, title });
  const office = /\b(?:on[ -]?site|hybrid|in[ -]?office|in[ -]?person)\b/i.test(`${job.workplace || ''} ${job.location || ''}`);
  return { remote, office };
}

export function evaluateDealBreakers(job, prefs) {
  const hints = [];
  if (prefs.remote) {
    const { remote, office } = properties(job);
    if (!remote && office) return { include: false, hints };
    if (!remote || office) hints.push('Check remote setup');
  }
  if (prefs.ph) {
    const eligibility = getWorldRadarEligibility(job);
    if (eligibility === 'outside') return { include: false, hints };
    if (eligibility === 'unclear') hints.push('Check PH eligibility');
  }
  if (prefs.noNight) {
    const text = `${job.title || ''}\n${job.description || ''}`;
    const shifts = String(job.description || '').split(/[\n.!?;]+/).map(line => line.trim());
    const required = line => shiftRequired.test(line) && !nightExcluded.test(line) && !nightOptional.test(line);
    const isNight = required(job.title || '') || shifts.some(line => required(line) && (
      /^(?:night shift|graveyard shift|overnight shift|third shift|3rd shift)$/i.test(line)
      || /\b(?:schedule|shift type|must|required|working hours|work (?:on|a|the)|assigned|availability)\b/i.test(line)
    ));
    if (isNight) return { include: false, hints };
    if (!/\b(?:day shift|daytime hours|no night shifts?|flexible schedule)\b/i.test(text)) hints.push('Check working hours');
  }
  if (prefs.noSenior) {
    if (seniorTitlePattern.test(job.title || '') || seniorDescRequiredPattern.test(job.description || '')) {
      return { include: false, hints };
    }
    if (/\b(?:[567])\+\s*years?\s+of\s+(?:relevant\s+)?experience\b/i.test(job.description || '')) {
      hints.push('Check 5+ yrs req');
    }
  }
  return { include: true, hints };
}

function loadPrefs() {
  try {
    const value = JSON.parse(localStorage.getItem(prefKey) || '{}');
    return {
      remote: value?.remote === true,
      ph: value?.ph === true,
      noNight: value?.noNight === true,
      noSenior: value?.noSenior === true,
    };
  } catch {
    return { remote: false, ph: false, noNight: false, noSenior: false };
  }
}

const when = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' });

export function initFindJobsTools({ controls, drawer, options, onChange, onOpen, onForge, describe, notify }) {
  const prefs = loadPrefs();
  const history = createJobHistory();
  const compared = new Map();
  let view = 'all';

  const prefSummary = node('summary', '', 'fj-pref-summary');
  const prefChoices = node('div', '', 'fj-pref-choices');
  for (const [key, label] of [
    ['remote', 'Remote only'],
    ['ph', 'PH eligible'],
    ['noNight', 'No night shift'],
    ['noSenior', 'No Senior / Lead / PhD'],
  ]) {
    const wrap = node('label');
    const check = node('input');
    check.type = 'checkbox';
    check.checked = prefs[key];
    check.addEventListener('input', event => event.stopPropagation());
    check.addEventListener('change', () => {
      prefs[key] = check.checked;
      try { localStorage.setItem(prefKey, JSON.stringify(prefs)); } catch {}
      updateControls();
      onChange();
    });
    wrap.append(check, label);
    prefChoices.append(wrap);
  }
  options.append(prefSummary, prefChoices, node('p', 'Listings with unclear details stay visible and are flagged.', 'fj-note'));

  const views = node('div', '', 'fj-views');
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', 'Find Jobs view');
  const moreViews = node('details', '', 'fj-more-views');
  const moreSummary = node('summary', 'More');
  const moreOptions = node('div', '', 'fj-more-view-options');
  moreViews.append(moreSummary, moreOptions);
  const viewButtons = new Map();
  const snoozeKey = 'gatework-snoozed-jobs-v1';
  function readSnoozed() {
    try {
      const obj = JSON.parse(localStorage.getItem(snoozeKey) || '{}');
      return obj && typeof obj === 'object' ? obj : {};
    } catch {
      return {};
    }
  }
  function snoozeJob(job, hours = 72) {
    if (!job?.id) return;
    const map = readSnoozed();
    const until = Date.now() + hours * 3600000;
    for (const k of postingKeys(job)) map[k] = until;
    try { localStorage.setItem(snoozeKey, JSON.stringify(map)); } catch {}
    onChange();
  }
  function unsnoozeJob(jobOrId) {
    const map = readSnoozed();
    const keys = typeof jobOrId === 'string' ? [jobOrId] : postingKeys(jobOrId);
    for (const k of keys) delete map[k];
    if (jobOrId?.id) delete map[jobOrId.id];
    try { localStorage.setItem(snoozeKey, JSON.stringify(map)); } catch {}
    onChange();
  }
  function isActivelySnoozed(job) {
    if (!job) return false;
    const map = readSnoozed();
    const now = Date.now();
    return postingKeys(job).some(k => Number(map[k] || 0) > now);
  }

  for (const [id, label] of [['all', 'All'], ['pools', 'Talent pools'], ['changes', 'Since last visit'], ['recheck', 'Needs recheck'], ['snoozed', '⏰ Snoozed']]) {
    const secondary = id === 'changes' || id === 'recheck' || id === 'snoozed';
    const toggle = button(label, () => {
      if (secondary) {
        moreViews.open = false;
        moreSummary.focus();
      }
      if (id === view) return;
      view = id;
      updateControls();
      onChange();
    });
    viewButtons.set(id, toggle);
    (secondary ? moreOptions : views).append(toggle);
  }
  views.append(moreViews);
  document.addEventListener('pointerdown', e => {
    if (moreViews.open && !moreViews.contains(e.target)) moreViews.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && moreViews.open) moreViews.open = false;
  });
  window.addEventListener('hashchange', () => {
    if (moreViews.open) moreViews.open = false;
  });
  const openCompare = button('', () => {
    renderCompare();
    drawer.showModal();
  }, 'fj-compare-trigger');
  openCompare.setAttribute('aria-haspopup', 'dialog');
  controls.append(views, openCompare);

  const closeCompare = button('✕ Close', () => drawer.close(), 'sl-close-btn');
  const compareHeader = node('div', '', 'fj-compare-head');
  const compareTitleWrap = node('div', '');
  const compareKicker = node('div', '', 'sl-modal-kicker');
  const compareDiamond = node('span', '', 'sl-diamond');
  compareDiamond.setAttribute('aria-hidden', 'true');
  compareDiamond.append(node('span', '!'));
  compareKicker.append(compareDiamond, node('span', 'SYSTEM TACTICAL HUD'));
  compareTitleWrap.append(compareKicker, node('h3', 'Gate Comparison Matrix'));
  compareHeader.append(compareTitleWrap, closeCompare);
  const compareContent = node('div', '', 'fj-compare-content');
  drawer.append(compareHeader, compareContent);
  drawer.addEventListener('click', e => {
    if (e.target === drawer) drawer.close();
  });

  function comparedKey(job) {
    const keys = postingKeys(job);
    for (const [key, item] of compared) if (postingKeys(item).some(id => keys.includes(id))) return key;
    return null;
  }

  function updateControls() {
    openCompare.textContent = compared.size ? `Compare jobs (${compared.size}/3)` : 'Compare jobs';
    openCompare.hidden = compared.size === 0;
    openCompare.disabled = compared.size < 2;
    const secondaryView = view === 'changes' || view === 'recheck' || view === 'snoozed';
    moreSummary.textContent = secondaryView ? viewButtons.get(view).textContent : 'More';
    moreSummary.classList.toggle('is-current', secondaryView);
    const count = Object.values(prefs).filter(Boolean).length;
    prefSummary.textContent = count ? `Deal-breakers (${count})` : 'Deal-breakers';
    for (const [id, toggle] of viewButtons) toggle.setAttribute('aria-pressed', String(id === view));
    for (const toggle of document.querySelectorAll('[data-fj-compare]')) {
      const active = [...compared.values()].some(job => postingKeys(job).includes(toggle.dataset.fjCompare));
      toggle.setAttribute('aria-pressed', String(active));
      toggle.textContent = active ? 'Selected' : 'Compare';
    }
  }

  function renderCompare() {
    compareContent.replaceChildren();
    if (!compared.size) {
      compareContent.append(node('p', 'Choose two or three listings to compare.'));
      return;
    }
    const items = [...compared.entries()].map(([key, job]) => ({ key, job, data: describe(job) }));
    const maxPhp = Math.max(0, ...items.map(i => i.data.phpMonthly || 0));
    const maxMatch = Math.max(0, ...items.map(i => i.data.matchPct || 0));
    const columns = node('div', '', 'fj-compare-columns');
    columns.style.setProperty('--compare-count', compared.size);
    for (const { key, job, data } of items) {
      const card = node('article', '', 'fj-compare-card');
      const title = node('h4', job.title);
      const actions = node('div', '', 'fj-compare-actions');
      const remove = button('Remove', () => {
        compared.delete(key);
        renderCompare();
        updateControls();
        closeCompare.focus();
      });
      remove.setAttribute('aria-label', `Remove ${job.title} from comparison`);
      actions.append(button('View listing', () => { drawer.close(); onOpen(job); }));
      if (onForge) {
        actions.append(button('✨ Forge Draft', () => { drawer.close(); onForge(job); }, 'primary'));
      }
      actions.append(remove);
      const facts = node('dl', '', 'fj-compare-facts');
      const rows = [
        ['Match & Rank', data.rankLabel || 'Upload résumé', maxMatch > 0 && data.matchPct === maxMatch],
        ['Pay (Est. PHP)', data.payNormalized || data.pay, maxPhp > 0 && data.phpMonthly === maxPhp],
        ['Shift (PHT)', data.shift || 'Unstated', /Day Shift|Async|Mid-Shift/i.test(data.shift || '')],
        ['Apply Effort', data.effortLabel || '~5m Standard', /Quick Apply/i.test(data.effortLabel || '')],
        ['Source Trust', data.trust || job.source || 'Employer', data.isDirectAts],
        ['Work setup', data.setup, /remote/i.test(data.setup || '')],
        ['PH eligibility', data.eligibility, /philippines|worldwide/i.test(data.eligibility || '')],
        ['Posting status', verificationText(job), false],
      ];
      for (const [label, value, highlight] of rows) {
        const dt = node('dt', label);
        const dd = node('dd', highlight ? `★ ${value}` : value);
        if (highlight) dd.classList.add('is-best');
        facts.append(dt, dd);
      }
      const quals = node('ul');
      for (const requirement of data.requirements) quals.append(node('li', requirement));
      card.append(title, node('p', job.company), facts, node('h5', 'Qualifications'));
      card.append(quals.children.length ? quals : node('p', 'No separate qualifications section in the listing.'));
      card.append(actions);
      columns.append(card);
    }
    compareContent.append(columns);
  }

  function verificationText(job) {
    const record = history.verification(job);
    const last = record.at ? `Last verified ${when.format(record.at)} PHT` : '';
    if (record.status === 'closed') return ['Closed', last].filter(Boolean).join(' · ');
    if (record.status === 'recheck') return ['Needs recheck', last].filter(Boolean).join(' · ');
    return last || 'Verification pending';
  }

  function compareButton(job) {
    const active = Boolean(comparedKey(job));
    const toggle = button(active ? 'Selected' : 'Compare', event => {
      event.stopPropagation();
      const previous = comparedKey(job);
      if (previous) compared.delete(previous);
      else if (compared.size === 3) { notify('You can compare up to three jobs.'); return; }
      else {
        compared.set(job.id, job);
        history.remember(job);
      }
      updateControls();
    }, 'fj-compare-pick');
    toggle.dataset.fjCompare = job.id;
    toggle.setAttribute('aria-label', `Compare ${job.title}`);
    toggle.setAttribute('aria-pressed', String(active));
    return toggle;
  }

  function details(job) {
    const section = node('section', '', 'fj-verification');
    section.setAttribute('aria-label', 'Posting verification and sources');
    const state = node('span', verificationText(job), 'fj-verification-text');
    state.setAttribute('role', 'status');
    section.append(state);
    if (postingSources(job).some(employerPostingEndpoint)) {
      const action = button('Recheck posting', async () => {
        action.disabled = true;
        state.textContent = 'Checking the employer’s posting…';
        const status = await history.recheck(job);
        state.textContent = status === 'recheck' ? `${verificationText(job)} · Employer could not confirm the posting` : verificationText(job);
        action.disabled = false;
        if (view === 'recheck') onChange();
      }, 'fj-compare-pick');
      section.append(action);
    }
    const sources = new Map();
    for (const source of postingSources(job)) {
      const url = externalUrl(source.url || source.applyUrl);
      if (source.name && url && source.name !== job.source) sources.set(source.name, url);
    }
    if (sources.size) {
      const sourceGroup = node('div', 'Also listed on', 'fj-source-links');
      for (const [name, href] of sources) {
        const link = node('a', name);
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        sourceGroup.append(link);
      }
      section.append(sourceGroup);
    }
    for (const name of [...history.notices(job), ...evaluateDealBreakers(job, prefs).hints]) section.append(node('span', name, 'job-tag'));
    return section;
  }

  updateControls();
  return {
    history, compareButton, details, verificationText, updateControls,
    snoozeJob, unsnoozeJob, isActivelySnoozed, isSnoozed: isActivelySnoozed,
    get view() { return view; },
    setView(id) { viewButtons.get(id)?.click(); },
    hints: job => evaluateDealBreakers(job, prefs).hints,
    filter(entries) {
      const usePrefs = Object.values(prefs).some(Boolean);
      return entries.filter(({ job }) => {
        const snoozed = isActivelySnoozed(job);
        if (view === 'snoozed') return snoozed;
        if (snoozed) return false;
        return (view !== 'changes' || history.notices(job).length)
          && (!usePrefs || evaluateDealBreakers(job, prefs).include);
      });
    },
  };
}
