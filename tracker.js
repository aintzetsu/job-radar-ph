import { analyzeJobFlags, estimatePhTakeHome, isRemoteJob, parseCompensationPhp } from './jobs.js';
import { buildOutreachTemplates, computeRankProgress, computeWeeklyGoalAndStreak, RANKS } from './gamify.js';

const STORAGE_KEY = 'job-radar-ph-applications';
const OUTREACH_KEY = 'job-radar-ph-outreach';
const GOAL_KEY = 'job-radar-ph-weekly-goal';
const STATUSES = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Closed'];
const OUTREACH_STATUSES = ['Sent', 'Replied', 'Call Booked', 'Referred'];

function safeLink(rawUrl) {
  try {
    const url = new URL(rawUrl);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
}

function normalizeJob(job) {
  if (!job || typeof job !== 'object') return null;
  const id = String(job.id ?? '').trim();
  const title = typeof job.title === 'string' ? job.title.trim() : '';
  if (!id || !title) return null;
  return {
    ...job,
    id,
    title,
    company: typeof job.company === 'string' ? job.company : '',
    location: typeof job.location === 'string' ? job.location : '',
    source: typeof job.source === 'string' ? job.source : '',
    description: typeof job.description === 'string' ? job.description : '',
    url: safeLink(job.url),
  };
}

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined && content !== '') node.textContent = content;
  return node;
}

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function csvCell(value) {
  const text = String(value ?? '').replace(/\r?\n/g, ' ');
  return `"${text.replaceAll('"', '""')}"`;
}

export function initTracker({ container, onChange, onOpen, onBrowseJobs }) {
  let entries = [];
  let outreach = [];
  let weeklyGoal = 15;
  let canPersist = true;
  let stageFilter = 'All';
  let searchQuery = '';
  let viewMode = 'list';
  const compareIds = new Set();

  const heading = element('h2', '', 'Application pipeline');
  heading.id = 'tracker-title';
  heading.tabIndex = -1;
  const number = element('span', 'tracker-count');

  const viewToggle = element('div', 'tracker-view-switch');
  const listBtn = element('button', 'tracker-pill', 'List');
  listBtn.type = 'button';
  const boardBtn = element('button', 'tracker-pill', 'Board');
  boardBtn.type = 'button';
  const outreachBtn = element('button', 'tracker-pill', 'Outreach CRM (0)');
  outreachBtn.type = 'button';
  const compareBtn = element('button', 'tracker-pill', 'Compare (0)');
  compareBtn.type = 'button';
  compareBtn.disabled = true;
  const offerCalcBtn = element('button', 'tracker-pill', 'Offer Calc');
  offerCalcBtn.type = 'button';
  const exportBtn = element('button', 'tracker-pill', 'Export CSV');
  exportBtn.type = 'button';
  viewToggle.append(listBtn, boardBtn, outreachBtn, compareBtn, offerCalcBtn, exportBtn);

  const bar = element('div', 'tracker-heading');
  const barLeft = element('div', 'tracker-heading-left');
  barLeft.append(heading, number);
  bar.append(barLeft, viewToggle);

  const note = element('p', 'tracker-note');
  const rankCard = element('div', 'tracker-rank-card');
  const analyticsBar = element('div', 'tracker-analytics');
  analyticsBar.hidden = true;

  const searchWrap = element('div', 'tracker-search-wrap');
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'tracker-search';
  searchInput.placeholder = 'Locate applied or saved jobs by role, company, source, or notes…';
  searchInput.setAttribute('aria-label', 'Locate applied or saved jobs');
  searchWrap.append(searchInput);

  const stageBar = element('div', 'tracker-stages');
  stageBar.setAttribute('role', 'group');
  stageBar.setAttribute('aria-label', 'Filter pipeline by stage');

  const toolbar = element('div', 'tracker-toolbar');
  toolbar.append(searchWrap, stageBar);

  const list = element('ul', 'tracker-list');
  list.setAttribute('aria-label', 'Tracked applications');
  const board = element('div', 'tracker-board');
  board.hidden = true;
  const outreachPane = element('div', 'tracker-outreach');
  outreachPane.hidden = true;

  const empty = element('div', 'tracker-empty');
  const emptyTitle = element('strong', 'tracker-empty-title', 'Your application pipeline is ready');
  const emptySub = element('p', 'tracker-empty-sub', 'Save or mark any job as Applied above to track stages, follow-ups, XP rank, and notes here.');
  const emptyCta = element('button', 'tracker-pill tracker-empty-cta', '↑ Browse live jobs');
  emptyCta.type = 'button';
  emptyCta.setAttribute('aria-pressed', 'true');
  emptyCta.addEventListener('click', () => {
    if (onBrowseJobs) onBrowseJobs();
    else document.querySelector('[data-nav-page="jobs"]')?.click();
  });
  empty.append(emptyTitle, emptySub, emptyCta);
  const feedback = element('p', 'tracker-feedback');
  feedback.setAttribute('role', 'status');

  const compareDialog = document.createElement('dialog');
  compareDialog.className = 'tracker-draft-dialog tracker-compare-dialog';
  compareDialog.innerHTML = `
    <div class="tracker-draft-shell">
      <div class="tracker-heading">
        <strong>Side-by-side job comparison</strong>
        <button type="button" class="tracker-button tracker-compare-close">Close</button>
      </div>
      <div class="tracker-compare-table-wrap"></div>
    </div>`;
  document.body.append(compareDialog);
  compareDialog.querySelector('.tracker-compare-close').addEventListener('click', () => compareDialog.close());
  compareDialog.addEventListener('click', e => {
    if (e.target === compareDialog) compareDialog.close();
  });

  function updateCompareBtn() {
    compareBtn.textContent = `Compare (${compareIds.size})`;
    compareBtn.disabled = compareIds.size < 2;
  }

  compareBtn.addEventListener('click', () => {
    const picked = entries.filter(e => compareIds.has(e.job.id)).slice(0, 3);
    if (picked.length < 2) return;
    const wrap = compareDialog.querySelector('.tracker-compare-table-wrap');
    const table = document.createElement('table');
    table.className = 'tracker-compare-table';
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    hr.append(element('th', '', 'Field'), ...picked.map(e => element('th', '', e.job.title)));
    thead.append(hr);
    const tbody = document.createElement('tbody');
    const rowsData = [
      ['Company', ...picked.map(e => e.job.company || '—')],
      ['Setup & Location', ...picked.map(e => `${isRemoteJob(e.job) ? 'Remote' : 'Onsite/Hybrid'} · ${e.job.location || '—'}`)],
      ['Est. Pay', ...picked.map(e => {
        const p = parseCompensationPhp(e.job.description);
        return p ? `${p.raw} (~₱${p.phpMonthly.toLocaleString()}/mo)` : 'Not listed';
      })],
      ['Stage', ...picked.map(e => e.status)],
      ['Applied Date', ...picked.map(e => e.appliedAt || '—')],
      ['Safety Flags', ...picked.map(e => {
        const f = analyzeJobFlags(e.job);
        return f.length ? f.map(x => x.label).join(', ') : 'Clean ✓';
      })],
    ];
    for (const cells of rowsData) {
      const tr = document.createElement('tr');
      cells.forEach((val, idx) => tr.append(element(idx === 0 ? 'th' : 'td', '', val)));
      tbody.append(tr);
    }
    table.append(thead, tbody);
    wrap.replaceChildren(table);
    compareDialog.showModal();
  });

  const offerDialog = document.createElement('dialog');
  offerDialog.className = 'tracker-draft-dialog tracker-offer-dialog';
  offerDialog.innerHTML = `
    <div class="tracker-draft-shell">
      <div class="tracker-heading">
        <strong>PH Offer &amp; Benefits Comparator</strong>
        <button type="button" class="tracker-button tracker-offer-close">Close</button>
      </div>
      <div class="tracker-offer-grid">
        <div class="tracker-offer-col" data-offer="a">
          <h4>Offer A</h4>
          <label>Company / Role <input data-f="label" value="Offer A"></label>
          <label>Monthly Base (₱) <input type="number" data-f="base" value="65000" min="0"></label>
          <label>Monthly Allowances (₱) <input type="number" data-f="allowance" value="3000" min="0"></label>
          <label>HMO Value / mo (₱) <input type="number" data-f="hmo" value="2500" min="0"></label>
          <label>13th-Month Pay <select data-f="m13"><option value="1">Yes (PH standard)</option><option value="0">No</option></select></label>
          <label>Tax Setup <select data-f="tax"><option value="regular">Regular PH</option><option value="freelance">Freelance (8%)</option></select></label>
          <p class="tracker-offer-result" data-out="a"></p>
        </div>
        <div class="tracker-offer-col" data-offer="b">
          <h4>Offer B</h4>
          <label>Company / Role <input data-f="label" value="Offer B"></label>
          <label>Monthly Base (₱) <input type="number" data-f="base" value="80000" min="0"></label>
          <label>Monthly Allowances (₱) <input type="number" data-f="allowance" value="0" min="0"></label>
          <label>HMO Value / mo (₱) <input type="number" data-f="hmo" value="0" min="0"></label>
          <label>13th-Month Pay <select data-f="m13"><option value="0">No</option><option value="1">Yes (PH standard)</option></select></label>
          <label>Tax Setup <select data-f="tax"><option value="freelance">Freelance (8%)</option><option value="regular">Regular PH</option></select></label>
          <p class="tracker-offer-result" data-out="b"></p>
        </div>
      </div>
      <p class="tracker-offer-verdict"></p>
    </div>`;
  document.body.append(offerDialog);
  offerDialog.querySelector('.tracker-offer-close').addEventListener('click', () => offerDialog.close());
  offerDialog.addEventListener('click', e => {
    if (e.target === offerDialog) offerDialog.close();
  });
  function calcOffer(side) {
    const col = offerDialog.querySelector(`[data-offer="${side}"]`);
    const val = f => col.querySelector(`[data-f="${f}"]`).value;
    const base = Math.max(0, Number(val('base')) || 0);
    const allowance = Math.max(0, Number(val('allowance')) || 0);
    const hmo = Math.max(0, Number(val('hmo')) || 0);
    const m13 = val('m13') === '1' ? base / 12 : 0;
    const taxMode = val('tax');
    const takeHome = estimatePhTakeHome(base);
    const netBase = takeHome ? (taxMode === 'freelance' ? takeHome.freelanceNet : takeHome.regularNet) : 0;
    const totalMonthly = Math.round(netBase + allowance + hmo + m13);
    const totalAnnual = totalMonthly * 12;
    offerDialog.querySelector(`[data-out="${side}"]`).textContent =
      `Est. Net + Benefits: ₱${totalMonthly.toLocaleString()}/mo (₱${totalAnnual.toLocaleString()}/yr)`;
    return { label: val('label') || `Offer ${side.toUpperCase()}`, totalMonthly };
  }
  function updateOffers() {
    const a = calcOffer('a');
    const b = calcOffer('b');
    const diff = Math.abs(a.totalMonthly - b.totalMonthly);
    const winner = a.totalMonthly === b.totalMonthly ? 'Both offers are equal' : `${a.totalMonthly > b.totalMonthly ? a.label : b.label} is ahead by ₱${diff.toLocaleString()}/mo`;
    offerDialog.querySelector('.tracker-offer-verdict').textContent = winner;
  }
  offerDialog.addEventListener('input', updateOffers);
  offerCalcBtn.addEventListener('click', () => {
    updateOffers();
    offerDialog.showModal();
  });

  const draftDialog = document.createElement('dialog');
  draftDialog.className = 'tracker-draft-dialog';
  draftDialog.innerHTML = `
    <div class="tracker-draft-shell">
      <div class="tracker-heading">
        <strong class="tracker-draft-title">Saved application draft</strong>
        <button type="button" class="tracker-button tracker-draft-close">Close</button>
      </div>
      <pre class="tracker-draft-body"></pre>
    </div>`;
  document.body.append(draftDialog);
  draftDialog.querySelector('.tracker-draft-close').addEventListener('click', () => draftDialog.close());
  draftDialog.addEventListener('click', e => {
    if (e.target === draftDialog) draftDialog.close();
  });

  container.classList.add('application-tracker');
  container.setAttribute('aria-labelledby', heading.id);
  container.replaceChildren(bar, note, rankCard, analyticsBar, toolbar, list, board, outreachPane, empty, feedback);

  function normalizeList(parsed) {
    if (!Array.isArray(parsed)) return [];
    const unique = new Set();
    return parsed.flatMap(record => {
      const job = normalizeJob(record?.job);
      if (!job || unique.has(job.id)) return [];
      unique.add(job.id);
      return [
        {
          job,
          status: STATUSES.includes(record.status) ? record.status : 'Saved',
          savedAt: /^\d{4}-\d{2}-\d{2}$/.test(record.savedAt) ? record.savedAt : today(),
          appliedAt: /^\d{4}-\d{2}-\d{2}$/.test(record.appliedAt) ? record.appliedAt : '',
          followUp: /^\d{4}-\d{2}-\d{2}$/.test(record.followUp) ? record.followUp : '',
          notes: typeof record.notes === 'string' ? record.notes.slice(0, 400) : '',
          draft:
            record.draft && typeof record.draft === 'object'
              ? {
                  resume: typeof record.draft.resume === 'string' ? record.draft.resume.slice(0, 8000) : '',
                  cover: typeof record.draft.cover === 'string' ? record.draft.cover.slice(0, 5000) : '',
                }
              : null,
        },
      ];
    });
  }

  let autoArchivedIds = [];
  function autoArchiveStaleSaved() {
    const cutoff = new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10);
    const stale = entries.filter(e => e.status === 'Saved' && e.savedAt && e.savedAt < cutoff);
    if (!stale.length) return;
    autoArchivedIds = stale.map(e => e.job.id);
    for (const e of stale) e.status = 'Closed';
    if (canPersist) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      } catch {}
    }
    const undoBtn = element('button', 'tracker-button', 'Undo');
    undoBtn.type = 'button';
    undoBtn.addEventListener('click', () => {
      for (const e of entries) {
        if (autoArchivedIds.includes(e.job.id)) e.status = 'Saved';
      }
      autoArchivedIds = [];
      render();
      recordChange('Restored auto-archived saved jobs.');
    });
    feedback.replaceChildren(
      document.createTextNode(`Auto-archived ${stale.length} stale Saved job${stale.length === 1 ? '' : 's'} (45+ days old) to Closed. `),
      undoBtn
    );
  }

  function reload() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        entries = normalizeList(parsed);
        autoArchiveStaleSaved();
      }
      const rawOut = localStorage.getItem(OUTREACH_KEY);
      const parsedOut = rawOut ? JSON.parse(rawOut) : [];
      if (Array.isArray(parsedOut)) outreach = parsedOut;
      const rawGoal = Number(localStorage.getItem(GOAL_KEY));
      if (Number.isFinite(rawGoal) && rawGoal >= 1) weeklyGoal = Math.round(rawGoal);
    } catch {
      canPersist = false;
    }
  }

  function saveOutreach() {
    if (!canPersist) return;
    try {
      localStorage.setItem(OUTREACH_KEY, JSON.stringify(outreach));
      localStorage.setItem(GOAL_KEY, String(weeklyGoal));
    } catch {
      canPersist = false;
    }
  }

  function countsByStage() {
    const map = { All: entries.length, due: 0 };
    const currentDay = today();
    for (const s of STATUSES) map[s] = 0;
    for (const entry of entries) {
      map[entry.status] = (map[entry.status] || 0) + 1;
      if (entry.status !== 'Closed' && entry.followUp && entry.followUp <= currentDay) map.due += 1;
    }
    return map;
  }

  function renderAnalytics() {
    const appliedEntries = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status));
    if (!appliedEntries.length) {
      analyticsBar.hidden = true;
      return;
    }
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
    const thisWeek = appliedEntries.filter(e => e.appliedAt && e.appliedAt >= weekAgo).length;
    const responses = entries.filter(e => e.status === 'Interviewing' || e.status === 'Offer').length;
    const rate = Math.round((responses / appliedEntries.length) * 100);
    const dueCount = countsByStage().due;
    const sourceCounts = new Map();
    for (const e of appliedEntries) {
      if (e.job.source) sourceCounts.set(e.job.source, (sourceCounts.get(e.job.source) || 0) + 1);
    }
    const topSource = [...sourceCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

    analyticsBar.hidden = false;
    analyticsBar.replaceChildren(
      element('span', 'tracker-stat', `Applied: ${appliedEntries.length}`),
      element('span', 'tracker-stat', `This week: ${thisWeek}`),
      element('span', 'tracker-stat', `Interview rate: ${rate}%`),
      element('span', 'tracker-stat', `Top source: ${topSource}`),
      ...(dueCount ? [element('span', 'tracker-stat is-due', `Follow-ups due: ${dueCount}`)] : [])
    );
  }

  function snapshot() {
    return entries.map(entry => ({ ...entry, job: { ...entry.job } }));
  }

  function recordChange(message) {
    if (canPersist) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      } catch {
        canPersist = false;
      }
    }
    updateSummary();
    renderStageBar();
    feedback.textContent = message;
    onChange?.(snapshot());
  }

  function renderRankAndGoal() {
    const goalStats = computeWeeklyGoalAndStreak({ entries, outreach, weeklyGoal });
    const rankStats = computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays });

    const left = element('div', 'tracker-rank-col');
    const crest = element('div', 'tracker-rank-crest');
    crest.innerHTML = rankStats.rank.icon;
    crest.style.background = `linear-gradient(135deg, ${rankStats.rank.color}, var(--mint, #a8f57e))`;
    const rankInfo = element('div', 'tracker-rank-info');
    const rankHead = element('div', 'tracker-rank-head');
    const rankBadgeEl = element('span', 'tracker-rank-badge', rankStats.rank.name);
    rankBadgeEl.style.background = rankStats.rank.color;
    rankBadgeEl.style.color = '#ffffff';
    rankHead.append(
      rankBadgeEl,
      element('strong', 'tracker-xp-num', `${rankStats.xp} XP`),
      element('span', 'tracker-xp-next', rankStats.nextRank ? `${rankStats.remainingXp} XP to ${rankStats.nextRank.name}` : 'Max rank!')
    );
    const rankBar = element('div', 'tracker-xp-bar');
    const rankFill = element('div', 'tracker-xp-fill');
    rankFill.style.width = `${Math.max(4, rankStats.pct)}%`;
    rankFill.style.background = rankStats.rank.color;
    rankBar.append(rankFill);

    const ladder = element('div', 'tracker-rank-ladder');
    for (const r of RANKS) {
      const unlocked = rankStats.xp >= r.minXp;
      const isCurrent = r.name === rankStats.rank.name;
      const step = element('span', `tracker-ladder-step${unlocked ? ' is-unlocked' : ''}${isCurrent ? ' is-current' : ''}`);
      step.innerHTML = `<span class="ladder-ico" aria-hidden="true">${r.icon}</span><span>${r.name}</span>`;
      if (isCurrent) {
        step.style.borderColor = r.color;
        step.style.color = r.color;
      }
      step.title = `${r.name} (${r.minXp} XP) — ${r.perk}`;
      ladder.append(step);
    }

    rankInfo.append(
      rankHead,
      rankBar,
      ladder,
      element('small', 'tracker-note', `${rankStats.rank.perk} · +10 Applied · +15 Outreach · +30 Interview · +50 Offer · +5/day Streak`)
    );
    const rankTop = element('div', 'tracker-rank-top');
    rankTop.append(crest, rankInfo);
    left.append(rankTop);

    const right = element('div', 'tracker-goal-col');
    const rRadius = 24;
    const rCirc = 2 * Math.PI * rRadius;
    const rOffset = rCirc - (goalStats.goalPct / 100) * rCirc;
    const ring = document.createElement('div');
    ring.className = 'tracker-goal-ring';
    ring.innerHTML = `
      <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true">
        <circle class="ring-track" cx="30" cy="30" r="${rRadius}" stroke-width="6" fill="none" />
        <circle class="ring-fill" cx="30" cy="30" r="${rRadius}" stroke-width="6" fill="none"
          stroke-dasharray="${rCirc.toFixed(1)}" stroke-dashoffset="${rOffset.toFixed(1)}" />
      </svg>
      <span>${goalStats.goalPct}%</span>
    `;

    const goalBody = element('div', 'tracker-goal-body');
    const goalHead = element('div', 'tracker-rank-head');
    const goalInput = document.createElement('input');
    goalInput.type = 'number';
    goalInput.min = '1';
    goalInput.max = '200';
    goalInput.value = String(weeklyGoal);
    goalInput.className = 'tracker-goal-input';
    goalInput.setAttribute('aria-label', 'Weekly application and outreach goal');
    goalInput.addEventListener('change', () => {
      weeklyGoal = Math.max(1, Math.min(200, Number(goalInput.value) || 15));
      saveOutreach();
      renderRankAndGoal();
      onChange?.(snapshot());
    });
    const goalLabel = element('label', 'tracker-goal-label', 'Weekly target ');
    goalLabel.append(goalInput);
    goalHead.append(
      goalLabel,
      element('span', 'tracker-streak-pill', `🔥 ${goalStats.streakDays}-day streak`)
    );
    goalBody.append(
      goalHead,
      element('strong', 'tracker-goal-count', `${goalStats.thisWeekCount} / ${goalStats.weeklyGoal} this week`),
      element('small', 'tracker-note', 'Applications + Outreach logged in last 7 days')
    );

    const goalRow = element('div', 'tracker-goal-row');
    goalRow.append(ring, goalBody);
    right.append(goalRow);

    rankCard.replaceChildren(left, right);
  }

  function renderOutreach() {
    const form = document.createElement('form');
    form.className = 'tracker-outreach-form';
    form.innerHTML = `
      <input name="contact" maxlength="80" placeholder="Recruiter / Contact name" required>
      <input name="company" maxlength="80" placeholder="Company" required>
      <input name="role" maxlength="120" placeholder="Target role (optional)">
      <select name="channel">
        <option value="LinkedIn DM">LinkedIn DM</option>
        <option value="Referral">Referral</option>
        <option value="Email">Email</option>
      </select>
      <button type="submit" class="tracker-pill" aria-pressed="true">+ Log outreach (+15 XP)</button>
    `;

    const tplBox = element('div', 'tracker-outreach-templates');
    const tplBtns = element('div', 'tracker-view-switch');
    const tplPreview = element('pre', 'tracker-draft-body');
    const copyTplBtn = element('button', 'tracker-button', 'Copy message');
    copyTplBtn.type = 'button';

    const templates = buildOutreachTemplates(
      form.elements.contact.value.trim(),
      form.elements.company.value.trim(),
      form.elements.role.value.trim()
    );
    let activeTplIdx = 0;
    const refreshTpl = () => {
      const listTpls = buildOutreachTemplates(
        form.elements.contact.value.trim(),
        form.elements.company.value.trim(),
        form.elements.role.value.trim()
      );
      tplPreview.textContent = listTpls[activeTplIdx]?.text || '';
    };
    templates.forEach((t, idx) => {
      const b = element('button', 'tracker-pill', t.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(idx === 0));
      b.addEventListener('click', () => {
        activeTplIdx = idx;
        [...tplBtns.children].forEach((c, i) => c.setAttribute('aria-pressed', String(i === idx)));
        refreshTpl();
      });
      tplBtns.append(b);
    });
    form.addEventListener('input', refreshTpl);
    copyTplBtn.addEventListener('click', async () => {
      await navigator.clipboard.writeText(tplPreview.textContent).catch(() => {});
      copyTplBtn.textContent = 'Copied ✓';
      setTimeout(() => { copyTplBtn.textContent = 'Copy message'; }, 1500);
    });
    refreshTpl();
    tplBox.append(element('strong', '', 'Cold DM & Referral Templates'), tplBtns, tplPreview, copyTplBtn);

    form.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(form);
      outreach.unshift({
        id: crypto.randomUUID(),
        contact: String(fd.get('contact') || '').trim(),
        company: String(fd.get('company') || '').trim(),
        role: String(fd.get('role') || '').trim(),
        channel: String(fd.get('channel') || 'LinkedIn DM'),
        status: 'Sent',
        date: today(),
      });
      saveOutreach();
      form.reset();
      render();
      recordChange('Outreach logged (+15 XP)!');
    });

    const crmList = element('ul', 'tracker-list');
    if (!outreach.length) {
      crmList.append(element('li', 'tracker-empty', 'No recruiter DMs or referrals logged yet. Log one above to earn +15 XP!'));
    } else {
      for (const item of outreach) {
        const li = element('li', 'tracker-row');
        const info = element('div', 'tracker-identity');
        info.append(
          element('h3', '', `${item.contact} · ${item.company}`),
          element('p', 'tracker-note', [item.role, item.channel, item.date].filter(Boolean).join(' · '))
        );
        const sel = document.createElement('select');
        for (const st of OUTREACH_STATUSES) {
          const opt = element('option', '', st);
          opt.value = st;
          sel.append(opt);
        }
        sel.value = item.status;
        sel.addEventListener('change', () => {
          item.status = sel.value;
          saveOutreach();
          render();
          onChange?.(snapshot());
        });
        const del = element('button', 'tracker-button tracker-remove', 'Remove');
        del.type = 'button';
        del.addEventListener('click', () => {
          outreach = outreach.filter(o => o.id !== item.id);
          saveOutreach();
          render();
          onChange?.(snapshot());
        });
        const ctrls = element('div', 'tracker-actions');
        ctrls.append(sel, del);
        li.append(info, ctrls);
        crmList.append(li);
      }
    }

    outreachPane.replaceChildren(form, tplBox, crmList);
  }

  function updateSummary() {
    const counts = countsByStage();
    const active = counts.Applied + counts.Interviewing + counts.Offer;
    number.textContent = entries.length === 1 ? '1 saved' : `${entries.length} saved${active ? ` · ${active} active` : ''}${counts.due ? ` · ${counts.due} due` : ''}`;
    note.textContent = canPersist
      ? 'Saved locally in your browser with stage filters, follow-up reminders, notes, and CSV backup.'
      : 'Browser storage is unavailable. Changes apply only to this tab session.';
    exportBtn.disabled = entries.length === 0;
    outreachBtn.textContent = `Outreach CRM (${outreach.length})`;
    renderRankAndGoal();
    renderAnalytics();
  }

  function renderStageBar() {
    const counts = countsByStage();
    const stages = ['All', ...STATUSES];
    stageBar.replaceChildren(
      ...stages.map(stage => {
        const btn = element('button', 'tracker-stage-pill', `${stage} (${counts[stage] || 0})`);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(stageFilter === stage));
        btn.addEventListener('click', () => {
          stageFilter = stage;
          render();
        });
        return btn;
      })
    );
  }

  function buildMeta(job, entry) {
    const parts = [job.company, job.location];
    if (job.source && job.source.toLowerCase() !== (job.company || '').toLowerCase()) parts.push(job.source);
    if (entry?.appliedAt) parts.push(`Applied ${entry.appliedAt}`);
    return parts.filter(Boolean).join(' · ');
  }

  function createRow(entry) {
    const { job } = entry;
    const item = element('li', 'tracker-row');
    const identity = element('div', 'tracker-identity');
    identity.append(element('h3', '', job.title));
    const meta = buildMeta(job, entry);
    if (meta) identity.append(element('p', 'tracker-note', meta));

    const notesInput = document.createElement('input');
    notesInput.type = 'text';
    notesInput.className = 'tracker-notes-input';
    notesInput.maxLength = 400;
    notesInput.value = entry.notes || '';
    notesInput.placeholder = 'Add recruiter contact, pay rate, or interview note…';
    notesInput.setAttribute('aria-label', 'Application notes for ' + job.title);
    notesInput.addEventListener('change', () => {
      entry.notes = notesInput.value.trim();
      recordChange(`Notes updated for ${job.title}.`);
    });
    identity.append(notesInput);

    const controls = element('div', 'tracker-controls');
    const statusLabel = element('label', 'tracker-input', 'Stage');
    const status = document.createElement('select');
    status.setAttribute('aria-label', 'Application status for ' + job.title);
    for (const choice of STATUSES) {
      const option = element('option', '', choice);
      option.value = choice;
      status.append(option);
    }
    status.value = entry.status;
    statusLabel.append(status);

    const dateLabel = element('label', 'tracker-input', 'Follow-up');
    const date = document.createElement('input');
    date.type = 'date';
    date.value = entry.followUp;
    date.setAttribute('aria-label', 'Follow-up date for ' + job.title);
    dateLabel.append(date);

    const due = element('p', 'tracker-due');
    const dateControl = element('div', 'tracker-date');
    dateControl.append(dateLabel, due);

    function updateDue() {
      const followUp = entry.followUp;
      const current = today();
      const open = entry.status !== 'Closed';
      due.textContent = open && followUp && followUp <= current ? (followUp === current ? 'Due today' : 'Overdue') : '';
      due.hidden = due.textContent === '';
    }

    status.addEventListener('change', () => {
      entry.status = status.value;
      if (entry.status === 'Applied' && !entry.appliedAt) entry.appliedAt = today();
      updateDue();
      recordChange(`${job.title} moved to ${entry.status}.`);
      if (stageFilter !== 'All' || viewMode === 'board') render();
    });
    date.addEventListener('change', () => {
      entry.followUp = date.value;
      updateDue();
      recordChange(entry.followUp ? `Follow-up saved for ${job.title}.` : `Follow-up cleared for ${job.title}.`);
    });
    updateDue();
    controls.append(statusLabel, dateControl);

    const actions = element('div', 'tracker-actions');
    const cmpLabel = element('label', 'tracker-compare-check');
    const cmpBox = document.createElement('input');
    cmpBox.type = 'checkbox';
    cmpBox.checked = compareIds.has(job.id);
    cmpBox.addEventListener('change', () => {
      if (cmpBox.checked) {
        if (compareIds.size >= 3) {
          cmpBox.checked = false;
          feedback.textContent = 'Select up to 3 jobs to compare side-by-side.';
          return;
        }
        compareIds.add(job.id);
      } else {
        compareIds.delete(job.id);
      }
      updateCompareBtn();
    });
    cmpLabel.append(cmpBox, document.createTextNode(' Compare'));
    actions.append(cmpLabel);
    if (onOpen) {
      const details = element('button', 'tracker-button', 'Details');
      details.type = 'button';
      details.setAttribute('aria-label', 'View details for ' + job.title);
      details.addEventListener('click', () => onOpen({ ...job }));
      actions.append(details);
    }
    if (job.url) {
      const link = element('a', 'tracker-button', 'Open posting ↗');
      link.href = job.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'Open posting for ' + job.title + ' in a new tab');
      actions.append(link);
    }
    if (entry.draft && (entry.draft.resume || entry.draft.cover)) {
      const draftBtn = element('button', 'tracker-button', 'Sent draft');
      draftBtn.type = 'button';
      draftBtn.addEventListener('click', () => {
        draftDialog.querySelector('.tracker-draft-title').textContent = `${job.title} — Saved draft`;
        draftDialog.querySelector('.tracker-draft-body').textContent = [
          entry.draft.resume ? '=== TAILORED RÉSUMÉ ===\n' + entry.draft.resume : '',
          entry.draft.cover ? '=== COVER LETTER ===\n' + entry.draft.cover : '',
        ]
          .filter(Boolean)
          .join('\n\n');
        draftDialog.showModal();
      });
      actions.append(draftBtn);
    }
    const remove = element('button', 'tracker-button tracker-remove', 'Remove');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remove ' + job.title + ' from tracker');
    remove.addEventListener('click', () => {
      const nextIndex = [...list.children].indexOf(item);
      entries = entries.filter(previous => previous.job.id !== job.id);
      render();
      recordChange(`${job.title} removed from pipeline.`);
      const next = list.children[Math.min(nextIndex, entries.length - 1)];
      (next?.querySelector('select') ?? heading).focus();
    });
    actions.append(remove);

    item.append(identity, controls, actions);
    return item;
  }

  function renderBoard() {
    board.replaceChildren(
      ...STATUSES.map(stage => {
        const col = element('section', 'tracker-col');
        const colEntries = entries.filter(e => e.status === stage);
        const colHead = element('div', 'tracker-col-head');
        colHead.append(element('strong', '', stage), element('span', 'tracker-col-badge', String(colEntries.length)));
        col.append(colHead);

        const cards = element('div', 'tracker-col-cards');
        if (!colEntries.length) {
          cards.append(element('p', 'tracker-col-empty', 'No roles'));
        } else {
          for (const entry of colEntries) {
            const card = element('article', 'tracker-mini-card');
            card.append(element('strong', '', entry.job.title), element('small', '', entry.job.company));
            if (entry.followUp) card.append(element('span', 'tracker-mini-date', `Follow-up: ${entry.followUp}`));
            const row = element('div', 'tracker-mini-actions');
            const moveSel = document.createElement('select');
            moveSel.setAttribute('aria-label', `Move ${entry.job.title} stage`);
            for (const s of STATUSES) {
              const o = element('option', '', s);
              o.value = s;
              moveSel.append(o);
            }
            moveSel.value = entry.status;
            moveSel.addEventListener('change', () => {
              entry.status = moveSel.value;
              recordChange(`${entry.job.title} moved to ${entry.status}.`);
              render();
            });
            row.append(moveSel);
            if (onOpen) {
              const viewBtn = element('button', 'tracker-button', 'Open');
              viewBtn.type = 'button';
              viewBtn.addEventListener('click', () => onOpen({ ...entry.job }));
              row.append(viewBtn);
            }
            card.append(row);
            cards.append(card);
          }
        }
        col.append(cards);
        return col;
      })
    );
  }

  function matchesSearch(entry) {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return [entry.job.title, entry.job.company, entry.job.source, entry.job.location, entry.notes, entry.appliedAt]
      .filter(Boolean)
      .some(value => String(value).toLowerCase().includes(q));
  }

  function render() {
    updateSummary();
    renderStageBar();
    listBtn.setAttribute('aria-pressed', String(viewMode === 'list'));
    boardBtn.setAttribute('aria-pressed', String(viewMode === 'board'));
    outreachBtn.setAttribute('aria-pressed', String(viewMode === 'outreach'));

    const filtered = entries.filter(e => (stageFilter === 'All' || e.status === stageFilter) && matchesSearch(e));

    if (viewMode === 'outreach') {
      list.hidden = true;
      board.hidden = true;
      empty.hidden = true;
      outreachPane.hidden = false;
      toolbar.hidden = true;
      renderOutreach();
      return;
    }

    outreachPane.hidden = true;
    toolbar.hidden = false;
    empty.hidden = entries.length > 0;

    if (viewMode === 'board') {
      list.hidden = true;
      board.hidden = entries.length === 0;
      if (entries.length > 0) renderBoard();
    } else {
      board.hidden = true;
      list.hidden = filtered.length === 0;
      if (entries.length > 0 && filtered.length === 0) {
        empty.hidden = false;
        emptyTitle.textContent = searchQuery
          ? `No tracked jobs match "${searchQuery}"`
          : `No applications in "${stageFilter}" yet`;
        emptySub.textContent = 'Try another stage filter or clear your search query.';
        emptyCta.hidden = true;
      } else {
        emptyTitle.textContent = 'Your application pipeline is ready';
        emptySub.textContent = 'Save or mark any job as Applied above to track stages, follow-ups, XP rank, and notes here.';
        emptyCta.hidden = false;
      }
      list.replaceChildren(...filtered.map(createRow));
    }
  }

  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.trim();
    if (viewMode === 'board' && searchQuery) viewMode = 'list';
    render();
  });

  listBtn.addEventListener('click', () => {
    viewMode = 'list';
    render();
  });
  boardBtn.addEventListener('click', () => {
    viewMode = 'board';
    render();
  });
  outreachBtn.addEventListener('click', () => {
    viewMode = 'outreach';
    render();
  });
  exportBtn.addEventListener('click', () => {
    if (!entries.length) return;
    const header = ['Title', 'Company', 'Location', 'Source', 'Stage', 'Applied Date', 'Follow-Up', 'Notes', 'URL'].join(',');
    const rows = entries.map(e =>
      [e.job.title, e.job.company, e.job.location, e.job.source, e.status, e.appliedAt, e.followUp, e.notes, e.job.url].map(csvCell).join(',')
    );
    const csv = [header, ...rows].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `job-radar-ph-pipeline-${today()}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    feedback.textContent = `Exported ${entries.length} tracked role${entries.length === 1 ? '' : 's'} to CSV.`;
  });

  reload();
  render();
  window.addEventListener('storage', event => {
    if (!canPersist || (event.key !== STORAGE_KEY && event.key !== null)) return;
    reload();
    render();
    onChange?.(snapshot());
  });

  return {
    save(input) {
      const job = normalizeJob(input);
      if (!job || entries.some(entry => entry.job.id === job.id)) return false;
      entries.unshift({ job, status: 'Saved', savedAt: today(), appliedAt: '', followUp: '', notes: '' });
      render();
      recordChange(`${job.title} saved to your pipeline.`);
      return true;
    },
    markApplied(input) {
      const job = normalizeJob(input);
      if (!job) return false;
      const existing = entries.find(entry => entry.job.id === job.id);
      if (existing) {
        if (existing.status === 'Applied') return false;
        existing.status = 'Applied';
        if (!existing.appliedAt) existing.appliedAt = today();
        render();
        recordChange(`${job.title} marked as Applied.`);
        return true;
      }
      entries.unshift({ job, status: 'Applied', savedAt: today(), appliedAt: today(), followUp: '', notes: '' });
      render();
      recordChange(`${job.title} marked as Applied.`);
      return true;
    },
    attachSnapshot(input, draft) {
      const id = String(input?.id ?? input ?? '').trim();
      const existing = entries.find(entry => entry.job.id === id);
      if (!existing || !draft) return false;
      existing.draft = {
        resume: typeof draft.resume === 'string' ? draft.resume.slice(0, 8000) : '',
        cover: typeof draft.cover === 'string' ? draft.cover.slice(0, 5000) : '',
      };
      render();
      recordChange(`Draft snapshot saved for ${existing.job.title}.`);
      return true;
    },
    getStatus(job) {
      const id = String(job?.id ?? job ?? '').trim();
      return entries.find(entry => entry.job.id === id)?.status || null;
    },
    focusStage(stage = 'Applied') {
      stageFilter = STATUSES.includes(stage) || stage === 'All' ? stage : 'All';
      viewMode = 'list';
      render();
      container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      searchInput.focus({ preventScroll: true });
    },
    isSaved(job) {
      const id = String(job?.id ?? job ?? '').trim();
      return entries.some(entry => entry.job.id === id);
    },
    replaceAll(nextEntries, { silent = true } = {}) {
      entries = normalizeList(nextEntries);
      if (canPersist) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
        } catch {
          canPersist = false;
        }
      }
      render();
      updateSummary();
      renderStageBar();
      feedback.textContent = '';
      if (!silent) onChange?.(snapshot());
    },
    list: snapshot,
    getCounts: countsByStage,
    getGamification() {
      const goalStats = computeWeeklyGoalAndStreak({ entries, outreach, weeklyGoal });
      return { ...computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays }), ...goalStats };
    },
    getOutreach: () => outreach.map(o => ({ ...o })),
    getWeeklyGoal: () => weeklyGoal,
    setOutreachAndGoal(nextOutreach, nextGoal) {
      if (Array.isArray(nextOutreach)) outreach = nextOutreach;
      if (typeof nextGoal === 'number' && nextGoal >= 1) weeklyGoal = Math.round(nextGoal);
      saveOutreach();
      render();
    },
  };
}
