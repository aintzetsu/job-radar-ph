import { analyzeJobFlags, isRemoteJob, parseCompensationPhp } from './jobs.js';

const STORAGE_KEY = 'job-radar-ph-applications';
const STATUSES = ['Saved', 'Applied', 'Interviewing', 'Offer', 'Closed'];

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

export function initTracker({ container, onChange, onOpen }) {
  let entries = [];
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
  const compareBtn = element('button', 'tracker-pill', 'Compare (0)');
  compareBtn.type = 'button';
  compareBtn.disabled = true;
  const exportBtn = element('button', 'tracker-pill', 'Export CSV');
  exportBtn.type = 'button';
  viewToggle.append(listBtn, boardBtn, compareBtn, exportBtn);

  const bar = element('div', 'tracker-heading');
  const barLeft = element('div', 'tracker-heading-left');
  barLeft.append(heading, number);
  bar.append(barLeft, viewToggle);

  const note = element('p', 'tracker-note');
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

  const list = element('ul', 'tracker-list');
  list.setAttribute('aria-label', 'Tracked applications');
  const board = element('div', 'tracker-board');
  board.hidden = true;

  const empty = element('p', 'tracker-empty', 'Save any job above to track its status, follow-up date, and interview notes here.');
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
  container.replaceChildren(bar, note, analyticsBar, searchWrap, stageBar, list, board, empty, feedback);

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

  function reload() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return;
      entries = normalizeList(parsed);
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

  function updateSummary() {
    const counts = countsByStage();
    const active = counts.Applied + counts.Interviewing + counts.Offer;
    number.textContent = entries.length === 1 ? '1 saved' : `${entries.length} saved${active ? ` · ${active} active` : ''}${counts.due ? ` · ${counts.due} due` : ''}`;
    note.textContent = canPersist
      ? 'Saved locally in your browser with stage filters, follow-up reminders, notes, and CSV backup.'
      : 'Browser storage is unavailable. Changes apply only to this tab session.';
    exportBtn.disabled = entries.length === 0;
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

    const filtered = entries.filter(e => (stageFilter === 'All' || e.status === stageFilter) && matchesSearch(e));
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
        empty.textContent = searchQuery
          ? `No tracked jobs match "${searchQuery}"${stageFilter !== 'All' ? ` in ${stageFilter}` : ''}.`
          : `No applications in "${stageFilter}" yet.`;
      } else {
        empty.textContent = 'Save any job above to track its status, follow-up date, and interview notes here.';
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
      entries.unshift({ job, status: 'Saved', appliedAt: '', followUp: '', notes: '' });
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
      entries.unshift({ job, status: 'Applied', appliedAt: today(), followUp: '', notes: '' });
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
  };
}
