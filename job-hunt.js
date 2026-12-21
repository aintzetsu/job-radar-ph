import { getApplicationProgressStage } from './gamify.js';

export function pickHuntJobs(matches, { wasViewed, isSaved, isAvailable }) {
  return matches.filter(({ job }) => !wasViewed(job) && !isSaved(job) && isAvailable(job)).slice(0, 5);
}

export function applicationOutcomes(entries, searches) {
  const bySearch = new Map();
  const bySource = new Map();
  let applied = 0;
  let interviewed = 0;
  function count(groups, label, reachedInterview) {
    const row = groups.get(label) || { label, applied: 0, interviewed: 0 };
    row.applied++;
    if (reachedInterview) row.interviewed++;
    groups.set(label, row);
  }
  for (const entry of entries) {
    const stage = getApplicationProgressStage(entry);
    if (!stage && !entry.appliedAt) continue;
    const reachedInterview = stage === 'Interviewing' || stage === 'Offer';
    applied++;
    if (reachedInterview) interviewed++;
    const search = searches.get(entry.job.id);
    count(bySearch, search?.query ? `${search.query} · ${search.scope}` : 'No search recorded', reachedInterview);
    count(bySource, entry.job.source || 'Source unknown', reachedInterview);
  }
  const sorted = groups => [...groups.values()].sort((a, b) => b.interviewed - a.interviewed || b.applied - a.applied || a.label.localeCompare(b.label));
  return { applied, interviewed, bySearch: sorted(bySearch), bySource: sorted(bySource) };
}

function node(tag, text, className) {
  const result = document.createElement(tag);
  if (text) result.textContent = text;
  if (className) result.className = className;
  return result;
}

function button(text, click) {
  const result = node('button', text);
  result.type = 'button';
  result.addEventListener('click', click);
  return result;
}

export function initJobHunt(options) {
  const dialog = node('dialog', '', 'fj-hunt-dialog');
  const header = node('header');
  const heading = node('h3');
  const body = node('div', '', 'fj-hunt-body');
  heading.id = 'fj-hunt-heading';
  dialog.setAttribute('aria-labelledby', heading.id);
  header.append(heading, button('Close', () => dialog.close()));
  dialog.append(header, body);
  document.body.append(dialog);

  let queue;
  let index = 0;
  let criteria;
  let filled = 0;
  const handled = new Set();
  const searchesKey = () => 'gatework-hunt-attribution:' + (options.getAccountId() || 'guest');

  function readSearches(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key) || '[]');
      return new Map(Array.isArray(data) ? data : []);
    } catch { return new Map(); }
  }

  function remember(job) {
    const attribution = options.getSearch(job);
    if (!attribution?.query || !job?.id) return;
    const key = searchesKey();
    const searches = readSearches(key);
    if (searches.has(job.id)) return;
    searches.set(job.id, attribution);
    try { localStorage.setItem(key, JSON.stringify([...searches].slice(-1000))); } catch {}
  }

  function renderHunt() {
    heading.textContent = 'Tonight’s Hunt';
    body.replaceChildren();
    if (!queue.length) {
      body.append(node('p', 'No unviewed, unsaved jobs match the current filters. Try widening the search.'));
      return;
    }
    if (index >= queue.length) {
      const label = `${queue.length} reviewed · ${filled} saved`;
      body.append(node('p', label, 'fj-hunt-progress'), button('Start another hunt', startHunt));
      return;
    }
    const item = queue[index];
    const { job } = item;
    const info = options.describe(job);
    const advance = () => { handled.add(job.id); index++; };
    const next = () => { advance(); renderHunt(); };
    const actions = node('div', '', 'fj-hunt-actions');
    actions.append(button('Open listing', () => {
      dialog.close();
      advance();
      options.open(job);
    }));
    actions.append(button('Save & next', () => {
      if (options.save(job)) filled++;
      next();
    }));
    actions.append(button('Skip', next));
    body.append(
      node('p', `${index + 1} of ${queue.length}`, 'fj-hunt-progress'),
      node('h4', job.title), node('p', [job.company, info.location].filter(Boolean).join(' · ')),
      node('p', info.reason), actions
    );
  }

  function startHunt() {
    queue = pickHuntJobs(options.getMatches().filter(({ job }) => !handled.has(job.id)), options);
    index = 0;
    filled = 0;
    renderHunt();
  }

  function openHunt() {
    const nextCriteria = options.getCriteria();
    if (criteria !== nextCriteria) handled.clear();
    const allowed = new Set(options.getMatches().map(({ job }) => job.id));
    if (!queue || criteria !== nextCriteria || queue.slice(index).some(({ job }) => !allowed.has(job.id))) {
      criteria = nextCriteria;
      startHunt();
    } else renderHunt();
    dialog.showModal();
  }

  function renderGroup(title, rows) {
    const section = node('section');
    section.append(node('h4', title));
    const table = node('table');
    table.setAttribute('aria-label', title);
    const head = table.createTHead().insertRow();
    for (const label of ['Group', 'Applied', 'Interview or offer']) head.append(node('th', label));
    const data = table.createTBody();
    for (const item of rows) {
      const row = data.insertRow();
      const label = node('th', item.label);
      label.scope = 'row';
      row.append(label, node('td', String(item.applied)), node('td', String(item.interviewed)));
    }
    section.append(table);
    return section;
  }

  function openOutcomes() {
    heading.textContent = 'Search outcomes';
    const results = applicationOutcomes(options.getEntries(), readSearches(searchesKey()));
    body.replaceChildren(node('p', `${results.applied} applied · ${results.interviewed} reached interview or offer`, 'fj-hunt-progress'));
    if (results.applied < 3) body.append(node('p', 'Track at least three applications to compare search and source results.'));
    else body.append(renderGroup('By search', results.bySearch), renderGroup('By source', results.bySource));
    body.append(node('p', 'Outcomes come from Pipeline stages. Searches are recorded on this browser when you save or mark a matching job applied.', 'fj-hunt-note'));
    dialog.showModal();
  }

  options.huntMount.prepend(button('Tonight’s Hunt', openHunt));
  const outcomesBtn = button('Search outcomes', openOutcomes);
  if (options.outcomesMount?.classList?.contains('tracker-view-switch')) {
    outcomesBtn.className = 'tracker-pill';
    options.outcomesMount.append(outcomesBtn);
  } else {
    options.outcomesMount.before(outcomesBtn);
  }
  return { remember };
}
