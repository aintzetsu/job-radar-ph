import { initBoards } from './boards.js';
import { initTracker } from './tracker.js';
import { initResumeImport } from './resume-import.js';
import { initApplication } from './application.js';
import { initAccount } from './account.js';
import { buildFollowUpTemplates, buildInterviewPrep, enhanceResumeBullets } from './prep.js';
import {
  analyzeJobFit,
  analyzeJobFlags,
  auditResume,
  computeMarketMedianPhp,
  dedupeJobs,
  estimatePhTakeHome,
  extractCompensation,
  extractTopSkills,
  externalUrl,
  feeds,
  formatCompactLocation,
  isAtsNoiseLine,
  isRemoteJob,
  loadFeed,
  loadRemoteBoards,
  parseCompensationPhp,
  remoteBoardNames,
  resumeProfile,
  selectJobs,
} from './jobs.js';

const byId = id => document.getElementById(id);
const role = byId('role');
const excludeInput = byId('exclude-role');
const locationInput = byId('location');
const sourceInput = byId('source-filter');
const age = byId('age');
const timezoneInput = byId('timezone-filter');
const levelInput = byId('level-filter');
const typeInput = byId('type-filter');
const minPayInput = byId('min-pay-filter');
const sort = byId('sort-jobs');
const results = byId('job-results');
const detail = byId('job-detail');
const resumeField = byId('resume-text');
const resumePanel = byId('resume-panel');
const presetRow = document.querySelector('.presets');
const workModeGroup = byId('work-mode-group');
const defaultPresets = ['Data Annotation', 'Audio Annotation', 'Data Quality Analyst', 'Transcription', 'IT Support'];
const filtersKey = 'job-radar-ph-filters';
const resumeKey = 'job-radar-ph-resume';
const resumeProfilesKey = 'job-radar-ph-resume-profiles';
const resumeVaultKey = 'job-radar-ph-resume-vault';
const accentKey = 'job-radar-ph-accent';
const savedSearchesKey = 'job-radar-ph-saved-searches';
const hiddenJobsKey = 'job-radar-ph-hidden';
const mutedCompaniesKey = 'job-radar-ph-muted-companies';
const recentJobsKey = 'job-radar-ph-recent-jobs';
const feedHealthKey = 'job-radar-ph-feed-health';
const notifyKey = 'job-radar-ph-notify';
const pageSize = 8;
const renderBoards = initBoards();

function readLocal(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function populateSourceFilter() {
  const total = feeds.length + remoteBoardNames.length;
  const allOpt = new Option(`All ${total} sources`, 'all');
  const directGroup = document.createElement('optgroup');
  directGroup.label = `Direct Employer ATS (${feeds.length})`;
  for (const feed of feeds) directGroup.append(new Option(feed.name, feed.name));
  const remoteGroup = document.createElement('optgroup');
  remoteGroup.label = `Trusted Remote Boards (${remoteBoardNames.length})`;
  for (const name of remoteBoardNames) remoteGroup.append(new Option(name, name));
  sourceInput.replaceChildren(allOpt, directGroup, remoteGroup);
}

populateSourceFilter();

const savedFilters = readLocal(filtersKey, {});
if (typeof savedFilters.role === 'string') role.value = savedFilters.role.slice(0, 120);
if (excludeInput && typeof savedFilters.exclude === 'string') excludeInput.value = savedFilters.exclude.slice(0, 120);
if ([...locationInput.options].some(option => option.value === savedFilters.location)) locationInput.value = savedFilters.location;
if ([...sourceInput.options].some(option => option.value === savedFilters.source)) sourceInput.value = savedFilters.source;
if (timezoneInput && [...timezoneInput.options].some(o => o.value === savedFilters.timezone)) timezoneInput.value = savedFilters.timezone;
if (levelInput && [...levelInput.options].some(o => o.value === savedFilters.level)) levelInput.value = savedFilters.level;
if (typeInput && [...typeInput.options].some(o => o.value === savedFilters.contractType)) typeInput.value = savedFilters.contractType;
if (minPayInput && [...minPayInput.options].some(o => o.value === String(savedFilters.minPayPhp))) minPayInput.value = String(savedFilters.minPayPhp);
const preferredAge = savedFilters.liveAge ?? '0';
age.value = [...age.options].some(option => option.value === preferredAge) ? preferredAge : '0';
let workMode = ['all', 'remote', 'onsite'].includes(savedFilters.workMode) ? savedFilters.workMode : 'all';

let resumeText = readLocal(resumeKey, '');
if (typeof resumeText !== 'string') resumeText = '';
resumeField.value = resumeText;
let resumeProfiles = readLocal(resumeProfilesKey, {
  active: 0,
  slots: [
    { name: 'Primary Résumé', text: resumeText },
    { name: 'AI / Annotation', text: '' },
    { name: 'Tech / Support', text: '' },
  ],
});
if (!Array.isArray(resumeProfiles?.slots) || !resumeProfiles.slots.length) {
  resumeProfiles = { active: 0, slots: [{ name: 'Primary Résumé', text: resumeText }, { name: 'Profile 2', text: '' }, { name: 'Profile 3', text: '' }] };
}
let resumeVault = readLocal(resumeVaultKey, []);
if (!Array.isArray(resumeVault)) resumeVault = [];
let currentAccent = readLocal(accentKey, 'emerald');
if (!['emerald', 'cyan', 'violet', 'amber'].includes(currentAccent)) currentAccent = 'emerald';
document.documentElement.dataset.accent = currentAccent;

let savedSearches = readLocal(savedSearchesKey, []);
if (!Array.isArray(savedSearches)) savedSearches = [];
let hiddenIds = new Set(Array.isArray(readLocal(hiddenJobsKey, [])) ? readLocal(hiddenJobsKey, []) : []);
let mutedCompanies = new Set(Array.isArray(readLocal(mutedCompaniesKey, [])) ? readLocal(mutedCompaniesKey, []) : []);
let recentJobs = Array.isArray(readLocal(recentJobsKey, [])) ? readLocal(recentJobsKey, []) : [];
let marketMedianPhp = 0;
let topSkills = [];
let feedHealth = readLocal(feedHealthKey, {});
let notifyEnabled = Boolean(readLocal(notifyKey, false));
let seenJobIds = new Set();
let pendingApplyJob = null;

let searchWorker = null;
let searchSeq = 0;
try {
  searchWorker = new Worker('./search-worker.js', { type: 'module' });
} catch {
  searchWorker = null;
}

let profile = resumeProfile(resumeText);
let allJobs = [];
let selectedJob = null;
let visibleCount = pageSize;
let loading = false;
let failedFeeds = 0;
let filtersTimer;
let currentMatches = [];
let applyingCloudState = false;
let account = null;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== '') node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, handler, className) {
  const node = element('button', text, className);
  node.type = 'button';
  node.addEventListener('click', handler);
  return node;
}

function actionLink(text, href) {
  const node = element('a', text, 'link');
  node.href = href;
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  return node;
}

function companyInitials(name) {
  return String(name || 'JR')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');
}

function updateResumeMeta() {
  const countEl = byId('resume-char-count');
  if (countEl) countEl.textContent = `${resumeField.value.length.toLocaleString()} / 25,000 chars`;
  const toggleHint = byId('resume-toggle-hint');
  if (toggleHint) toggleHint.textContent = resumePanel.open ? 'Hide' : 'Open matcher';
  const statResume = byId('stat-resume');
  const statResumeSub = byId('stat-resume-sub');
  const detectedEl = byId('resume-detected');

  if (profile) {
    byId('resume-badge').textContent = 'Résumé matching on';
    if (statResume) statResume.textContent = `${profile.terms.length} skills`;
    if (statResumeSub) {
      statResumeSub.textContent = profile.groups.length
        ? profile.groups.slice(0, 2).map(g => g.label).join(' · ')
        : 'Custom skill keywords active';
    }
    if (detectedEl) {
      const tags = profile.groups.length
        ? profile.groups.map(g => g.label)
        : profile.terms.slice(0, 5);
      detectedEl.replaceChildren(
        element('span', 'Detected focus:', 'fit-row-label'),
        ...tags.map(tag => element('span', tag, 'job-tag match'))
      );
      detectedEl.hidden = false;
    }
    const auditEl = byId('resume-audit');
    const audit = auditResume(resumeField.value);
    if (auditEl && audit) {
      const missingTips = audit.checks.filter(c => !c.ok).map(c => c.tip).slice(0, 2);
      auditEl.replaceChildren(
        element('span', `ATS Audit: ${audit.score}/100 (${audit.grade})`, 'job-tag match'),
        ...audit.checks.map(c => element('span', `${c.ok ? '✓' : '○'} ${c.label}`, c.ok ? 'job-tag' : 'job-tag warn')),
        ...(missingTips.length ? [element('small', `Tip: ${missingTips.join(' · ')}`, 'fit-tips')] : [])
      );
      auditEl.hidden = false;
    }
  } else {
    byId('resume-badge').textContent = 'Add résumé';
    if (statResume) statResume.textContent = 'Off';
    if (statResumeSub) statResumeSub.textContent = 'Click to upload PDF / paste';
    if (detectedEl) detectedEl.hidden = true;
    const auditEl = byId('resume-audit');
    if (auditEl) auditEl.hidden = true;
  }
}

function openResume() {
  resumePanel.open = true;
  updateResumeMeta();
  resumePanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  resumeField.focus();
  byId('resume-status').textContent = 'Paste your résumé or drop a PDF/DOCX file, then click Match jobs.';
}

const application = initApplication({
  getResume: () => resumeText,
  onMissingResume: openResume,
  onGenerated: (job, draft) => {
    if (job && draft) tracker.attachSnapshot?.(job, draft);
  },
});
const tracker = initTracker({
  container: byId('application-tracker'),
  onChange: () => {
    updateSaveButton();
    updatePipelineStats();
    if (allJobs.length) renderResults();
    if (!applyingCloudState) account?.scheduleSync();
  },
  onOpen: job => {
    setActivePage('jobs');
    showJob(job);
    detail.focus({ preventScroll: true });
    detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  onBrowseJobs: () => {
    setActivePage('jobs');
  },
});

function getLocalStateSnapshot() {
  return {
    resumeText,
    applications: tracker.list(),
    filters: {
      role: role.value.trim(),
      exclude: excludeInput?.value.trim() || '',
      location: locationInput.value,
      source: sourceInput.value,
      liveAge: age.value,
      workMode,
      timezone: timezoneInput?.value || 'all',
      level: levelInput?.value || 'all',
      contractType: typeInput?.value || 'all',
      minPayPhp: Number(minPayInput?.value || 0),
      resumeProfiles,
      resumeVault,
      accent: currentAccent,
      savedSearches,
      hiddenIds: [...hiddenIds],
      outreach: tracker.getOutreach?.() || [],
      weeklyGoal: tracker.getWeeklyGoal?.() || 15,
    },
    theme: document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  };
}

function applyCloudWorkspaceState(cloud) {
  if (!cloud || typeof cloud !== 'object') return;
  applyingCloudState = true;
  try {
    const previousId = selectedJob?.id;
    resumeText = typeof cloud.resumeText === 'string' ? cloud.resumeText.slice(0, 25000) : '';
    resumeField.value = resumeText;
    profile = resumeProfile(resumeText);
    writeLocal(resumeKey, resumeText);

    if (cloud.filters && typeof cloud.filters === 'object') {
      if (typeof cloud.filters.role === 'string') role.value = cloud.filters.role.slice(0, 120);
      if (excludeInput && typeof cloud.filters.exclude === 'string') excludeInput.value = cloud.filters.exclude.slice(0, 120);
      if ([...locationInput.options].some(o => o.value === cloud.filters.location)) {
        locationInput.value = cloud.filters.location;
      }
      if ([...sourceInput.options].some(o => o.value === cloud.filters.source)) {
        sourceInput.value = cloud.filters.source;
      }
      if ([...age.options].some(o => o.value === cloud.filters.liveAge)) {
        age.value = cloud.filters.liveAge;
      }
      if (['all', 'remote', 'onsite'].includes(cloud.filters.workMode)) {
        workMode = cloud.filters.workMode;
      }
      if (timezoneInput && [...timezoneInput.options].some(o => o.value === cloud.filters.timezone)) timezoneInput.value = cloud.filters.timezone;
      if (levelInput && [...levelInput.options].some(o => o.value === cloud.filters.level)) levelInput.value = cloud.filters.level;
      if (typeInput && [...typeInput.options].some(o => o.value === cloud.filters.contractType)) typeInput.value = cloud.filters.contractType;
      if (minPayInput && [...minPayInput.options].some(o => o.value === String(cloud.filters.minPayPhp))) minPayInput.value = String(cloud.filters.minPayPhp);
      if (cloud.filters.resumeProfiles?.slots?.length) {
        resumeProfiles = cloud.filters.resumeProfiles;
        writeLocal(resumeProfilesKey, resumeProfiles);
        renderResumeProfiles();
      }
      if (Array.isArray(cloud.filters.resumeVault)) {
        resumeVault = cloud.filters.resumeVault;
        writeLocal(resumeVaultKey, resumeVault);
        renderResumeVault();
      }
      if (['emerald', 'cyan', 'violet', 'amber'].includes(cloud.filters.accent)) {
        applyAccent(cloud.filters.accent, { silent: true });
      }
      if (Array.isArray(cloud.filters.savedSearches)) {
        savedSearches = cloud.filters.savedSearches;
        writeLocal(savedSearchesKey, savedSearches);
      }
      if (Array.isArray(cloud.filters.hiddenIds)) {
        hiddenIds = new Set(cloud.filters.hiddenIds);
        writeLocal(hiddenJobsKey, [...hiddenIds]);
      }
      if (Array.isArray(cloud.filters.outreach) || typeof cloud.filters.weeklyGoal === 'number') {
        tracker.setOutreachAndGoal?.(cloud.filters.outreach, cloud.filters.weeklyGoal);
      }
      renderSavedSearches();
    }

    if (Array.isArray(cloud.applications)) {
      tracker.replaceAll(cloud.applications, { silent: true });
    }

    if (cloud.theme === 'light' || cloud.theme === 'dark') {
      window.setJobRadarTheme?.(cloud.theme, { silent: true });
    }

    updateResumeMeta();
    updatePipelineStats();
    updateSaveButton();
    resetResults();
    if (selectedJob && selectedJob.id === previousId) showJob(selectedJob);
  } finally {
    applyingCloudState = false;
  }
}

account = initAccount({
  getLocalState: getLocalStateSnapshot,
  applyCloudState: applyCloudWorkspaceState,
  onStatusChange: () => updatePipelineStats(),
});

window.addEventListener('job-radar-theme-change', () => {
  if (!applyingCloudState) account?.scheduleSync();
});

function updatePipelineStats() {
  const counts = tracker.getCounts();
  const g = tracker.getGamification?.();
  const rankPill = byId('nav-rank-pill');
  if (rankPill && g) {
    rankPill.style.setProperty('--rank-color', g.rank.color);
    rankPill.innerHTML = `<span class="rank-pill-ico" aria-hidden="true">${g.rank.icon}</span><span class="rank-pill-name">${g.rank.name}</span><span class="rank-pill-xp">${g.xp} XP</span>`;
  }
  const total = counts.All || 0;
  const applied = counts.Applied || 0;
  const active = applied + (counts.Interviewing || 0) + (counts.Offer || 0);
  const navCount = byId('nav-tracker-count');
  if (navCount) navCount.textContent = String(total);
  const navApplied = byId('nav-applied-count');
  if (navApplied) navApplied.textContent = String(applied);
  const statPipeline = byId('stat-pipeline');
  const statPipelineSub = byId('stat-pipeline-sub');
  if (statPipeline) statPipeline.textContent = total === 1 ? '1 saved' : `${total} saved`;
  if (statPipelineSub) {
    if (active) {
      statPipelineSub.textContent = `${applied} applied · ${counts.Interviewing || 0} interviewing`;
    } else if (account?.isSignedIn()) {
      statPipelineSub.textContent = 'Cloud synced to your account →';
    } else {
      statPipelineSub.textContent = 'Track stages & follow-ups →';
    }
  }
}

function setActivePage(page = 'jobs') {
  const target = ['jobs', 'pipeline', 'boards'].includes(page) ? page : 'jobs';
  document.querySelectorAll('[data-page]').forEach(el => {
    el.hidden = el.dataset.page !== target;
  });
  document.querySelectorAll('[data-nav-page]').forEach(link => {
    if (link.dataset.navPage === target) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (location.hash !== `#${target}`) {
    history.replaceState(null, '', `#${target}`);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-nav-page]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    setActivePage(link.dataset.navPage);
  });
});

window.addEventListener('hashchange', () => {
  const hash = location.hash.replace('#', '');
  if (['jobs', 'pipeline', 'boards'].includes(hash)) setActivePage(hash);
});

byId('hero-open-resume')?.addEventListener('click', openResume);

function applyAccent(accent = 'emerald', { silent = false } = {}) {
  currentAccent = ['emerald', 'cyan', 'violet', 'amber'].includes(accent) ? accent : 'emerald';
  document.documentElement.dataset.accent = currentAccent;
  writeLocal(accentKey, currentAccent);
  document.querySelectorAll('#accent-picker [data-accent]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.accent === currentAccent));
  });
  if (!silent && !applyingCloudState) account?.scheduleSync();
}

document.querySelectorAll('#accent-picker [data-accent]').forEach(btn => {
  btn.addEventListener('click', () => applyAccent(btn.dataset.accent));
});

function renderResumeVault() {
  const listEl = byId('resume-vault-list');
  if (!listEl) return;
  if (!resumeVault.length) {
    listEl.replaceChildren(element('small', 'No stored résumés in vault yet — name & store one above.', 'fit-tips'));
    return;
  }
  listEl.replaceChildren(
    ...resumeVault.map(item => {
      const isActive = resumeText.trim() && item.text.trim() === resumeText.trim();
      const card = element('div', '', `vault-card${isActive ? ' is-active' : ''}`);
      const audit = auditResume(item.text);
      const useBtn = button(`${item.name} (${audit ? audit.score : 0}/100)`, () => {
        resumeText = item.text;
        resumeField.value = item.text;
        profile = resumeProfile(item.text);
        writeLocal(resumeKey, item.text);
        sort.value = 'smart';
        renderResumeVault();
        resetResults({ sync: true });
      });
      const delBtn = button('×', () => {
        resumeVault = resumeVault.filter(v => v.id !== item.id);
        writeLocal(resumeVaultKey, resumeVault);
        renderResumeVault();
        if (!applyingCloudState) account?.scheduleSync();
      });
      delBtn.setAttribute('aria-label', `Delete ${item.name} from vault`);
      card.append(useBtn, delBtn);
      return card;
    })
  );
}

byId('vault-save-btn')?.addEventListener('click', () => {
  const text = resumeField.value.trim();
  if (text.length < 25) {
    byId('resume-status').textContent = 'Paste or upload a résumé before storing in the vault.';
    resumeField.focus();
    return;
  }
  const nameInput = byId('vault-name-input');
  const firstLine = (text.split(/\r?\n/)[0] || '').trim().slice(0, 28);
  const name = (nameInput?.value.trim() || firstLine || `Résumé ${resumeVault.length + 1}`).slice(0, 48);
  resumeVault = [
    { id: crypto.randomUUID(), name, text: text.slice(0, 25000), savedAt: new Date().toISOString().slice(0, 10) },
    ...resumeVault.filter(v => v.name.toLowerCase() !== name.toLowerCase()),
  ].slice(0, 6);
  writeLocal(resumeVaultKey, resumeVault);
  if (nameInput) nameInput.value = '';
  renderResumeVault();
  byId('resume-status').textContent = `Stored "${name}" in your Résumé Vault.`;
  if (!applyingCloudState) account?.scheduleSync();
});

resumePanel.addEventListener('toggle', updateResumeMeta);
resumeField.addEventListener('input', updateResumeMeta);
byId('stat-resume-card')?.addEventListener('click', () => {
  resumePanel.open = !resumePanel.open;
  updateResumeMeta();
  if (resumePanel.open) resumeField.focus();
});

function renderPresets() {
  updateResumeMeta();
  const labels = profile?.groups.length ? profile.groups.map(group => group.label) : [];
  presetRow.hidden = labels.length === 0;
  presetRow.replaceChildren(
    ...labels.map(label => {
      const node = button(label, () => {
        role.value = label;
        resetResults({ sync: true });
      });
      node.setAttribute('aria-pressed', String(role.value.trim() === label));
      return node;
    })
  );
  if (workModeGroup) {
    workModeGroup.querySelectorAll('[data-work-mode]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.workMode === workMode));
    });
  }
}

function renderResumeProfiles() {
  const bar = byId('resume-profiles-bar');
  if (!bar) return;
  bar.replaceChildren(
    element('span', 'Profiles:', 'fit-row-label'),
    ...resumeProfiles.slots.map((slot, index) => {
      const btn = button(slot.name + (slot.text?.trim() ? ' ✓' : ''), () => {
        resumeProfiles.slots[resumeProfiles.active] = {
          ...resumeProfiles.slots[resumeProfiles.active],
          text: resumeField.value.trim(),
        };
        resumeProfiles.active = index;
        writeLocal(resumeProfilesKey, resumeProfiles);
        resumeText = slot.text || '';
        resumeField.value = resumeText;
        profile = resumeProfile(resumeText);
        writeLocal(resumeKey, resumeText);
        if (resumeText.trim().length >= 25) sort.value = 'match';
        renderResumeProfiles();
        resetResults({ sync: true });
      }, 'mini-pill');
      btn.setAttribute('aria-pressed', String(resumeProfiles.active === index));
      return btn;
    })
  );
}

function renderSavedSearches() {
  const chips = byId('saved-searches-chips');
  const unhideBtn = byId('unhide-jobs-btn');
  const unmuteBtn = byId('unmute-companies-btn');
  const notifyBtn = byId('notify-toggle-btn');
  if (unhideBtn) {
    unhideBtn.hidden = hiddenIds.size === 0;
    unhideBtn.textContent = `Show hidden (${hiddenIds.size})`;
  }
  if (unmuteBtn) {
    unmuteBtn.hidden = mutedCompanies.size === 0;
    unmuteBtn.textContent = `Unmute companies (${mutedCompanies.size})`;
  }
  if (notifyBtn) {
    notifyBtn.setAttribute('aria-pressed', String(notifyEnabled));
    notifyBtn.textContent = notifyEnabled ? '🔔 Alerts on' : '🔔 Alerts off';
  }
  if (!chips) return;
  chips.hidden = savedSearches.length === 0;
  chips.replaceChildren(
    element('span', 'Saved searches:', 'fit-row-label'),
    ...savedSearches.map((item, idx) => {
      const wrap = element('span', '', 'saved-chip');
      const applyBtn = button(item.label, () => {
        role.value = item.role || '';
        if (excludeInput) excludeInput.value = item.exclude || '';
        locationInput.value = item.location || 'Philippines';
        workMode = item.workMode || 'all';
        if (timezoneInput) timezoneInput.value = item.timezone || 'all';
        if (levelInput) levelInput.value = item.level || 'all';
        if (typeInput) typeInput.value = item.contractType || 'all';
        if (minPayInput) minPayInput.value = String(item.minPayPhp || 0);
        resetResults({ sync: true });
      });
      const delBtn = button('×', () => {
        savedSearches.splice(idx, 1);
        writeLocal(savedSearchesKey, savedSearches);
        renderSavedSearches();
      });
      delBtn.setAttribute('aria-label', `Remove saved search ${item.label}`);
      wrap.append(applyBtn, delBtn);
      return wrap;
    })
  );
}

byId('save-search-btn')?.addEventListener('click', () => {
  const label = [role.value.trim() || 'All roles', locationInput.value, workMode !== 'all' ? workMode : '']
    .filter(Boolean)
    .join(' · ');
  const entry = {
    label,
    role: role.value.trim(),
    exclude: excludeInput?.value.trim() || '',
    location: locationInput.value,
    workMode,
    timezone: timezoneInput?.value || 'all',
    level: levelInput?.value || 'all',
    contractType: typeInput?.value || 'all',
    minPayPhp: Number(minPayInput?.value || 0),
  };
  if (!savedSearches.some(s => s.label === entry.label)) {
    savedSearches.unshift(entry);
    savedSearches = savedSearches.slice(0, 8);
    writeLocal(savedSearchesKey, savedSearches);
    renderSavedSearches();
  }
});

byId('notify-toggle-btn')?.addEventListener('click', async () => {
  if (notifyEnabled) {
    notifyEnabled = false;
    writeLocal(notifyKey, false);
    renderSavedSearches();
    return;
  }
  if ('Notification' in window && Notification.permission !== 'granted') {
    const perm = await Notification.requestPermission().catch(() => 'denied');
    if (perm !== 'granted') {
      notifyEnabled = false;
      writeLocal(notifyKey, false);
      renderSavedSearches();
      return;
    }
  }
  notifyEnabled = true;
  writeLocal(notifyKey, true);
  renderSavedSearches();
});

byId('unhide-jobs-btn')?.addEventListener('click', () => {
  hiddenIds.clear();
  writeLocal(hiddenJobsKey, []);
  renderSavedSearches();
  renderResults();
});

byId('unmute-companies-btn')?.addEventListener('click', () => {
  mutedCompanies.clear();
  writeLocal(mutedCompaniesKey, []);
  renderSavedSearches();
  renderResults();
});

byId('reset-feed-health')?.addEventListener('click', () => {
  feedHealth = {};
  writeLocal(feedHealthKey, {});
  renderFeedHealth();
  refreshJobs();
});

function renderSkillCloud() {
  const bar = byId('skill-cloud-bar');
  if (!bar) return;
  if (!topSkills.length) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  bar.replaceChildren(
    element('span', 'Trending skills:', 'fit-row-label'),
    ...topSkills.map(s => {
      const btn = button(`${s.label} (${s.count})`, () => {
        role.value = s.label;
        resetResults({ sync: true });
      }, 'mini-pill');
      return btn;
    })
  );
}

function renderRecentJobs() {
  const bar = byId('recent-jobs-bar');
  if (!bar) return;
  if (!recentJobs.length) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  bar.replaceChildren(
    element('span', 'Recently viewed:', 'fit-row-label'),
    ...recentJobs.slice(0, 6).map(j =>
      button(`${j.title.slice(0, 24)}${j.title.length > 24 ? '…' : ''}`, () => showJob(j))
    )
  );
}

function renderFeedHealth() {
  const summary = byId('feed-health-summary');
  if (!summary) return;
  const entries = Object.entries(feedHealth);
  const healthy = feeds.length - entries.filter(([, v]) => v.fails > 0).length;
  const cooled = entries.filter(([, v]) => v.fails >= 3).length;
  summary.replaceChildren(
    element('span', `Healthy ATS feeds: ${healthy}/${feeds.length}`, 'tracker-stat'),
    element('span', `Remote boards: ${remoteBoardNames.length}`, 'tracker-stat'),
    element('span', `Cooldown skipped: ${cooled}`, cooled ? 'tracker-stat is-due' : 'tracker-stat')
  );
}

function useResume() {
  const pasted = resumeField.value.trim();
  if (pasted.length < 25) {
    byId('resume-status').textContent = 'Paste at least a few lines of experience or skills.';
    resumeField.focus();
    return;
  }
  const previousId = selectedJob?.id;
  resumeText = pasted;
  profile = resumeProfile(pasted);
  resumeProfiles.slots[resumeProfiles.active] = {
    ...resumeProfiles.slots[resumeProfiles.active],
    text: pasted,
  };
  writeLocal(resumeProfilesKey, resumeProfiles);
  renderResumeProfiles();
  const stored = writeLocal(resumeKey, pasted);
  byId('resume-status').textContent = stored
    ? 'Résumé saved locally. Roles are ranked by skill overlap.'
    : 'Résumé matching active for this visit (browser storage unavailable).';
  role.value = '';
  sort.value = 'match';
  resetResults({ sync: true });
  if (selectedJob && selectedJob.id === previousId) showJob(selectedJob);
}

const resumeImport = initResumeImport({
  input: byId('resume-file'),
  status: byId('resume-file-status'),
  field: resumeField,
  matchButton: byId('use-resume'),
  dropzone: byId('resume-dropzone'),
});

byId('use-resume').addEventListener('click', useResume);
byId('clear-resume').addEventListener('click', () => {
  const previousId = selectedJob?.id;
  resumeImport.clear();
  resumeField.value = resumeText = '';
  profile = null;
  resumeProfiles.slots[resumeProfiles.active] = {
    ...resumeProfiles.slots[resumeProfiles.active],
    text: '',
  };
  writeLocal(resumeProfilesKey, resumeProfiles);
  renderResumeProfiles();
  writeLocal(resumeKey, '');
  byId('resume-status').textContent = 'Résumé cleared.';
  role.value = '';
  resetResults({ sync: true });
  if (selectedJob && selectedJob.id === previousId) showJob(selectedJob);
});

byId('clear-role')?.addEventListener('click', () => {
  role.value = '';
  role.focus();
  resetResults({ sync: true });
});

byId('focus-search-btn')?.addEventListener('click', () => {
  role.focus();
  role.select();
});

document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (document.querySelector('dialog[open]')) return;
  if (event.key === '/') {
    event.preventDefault();
    role.focus();
    role.select();
  } else if ((event.key === 'j' || event.key === 'k') && currentMatches.length) {
    event.preventDefault();
    const idx = currentMatches.findIndex(m => m.job.id === selectedJob?.id);
    const nextIdx = event.key === 'j'
      ? Math.min(currentMatches.length - 1, idx < 0 ? 0 : idx + 1)
      : Math.max(0, idx <= 0 ? 0 : idx - 1);
    const nextJob = currentMatches[nextIdx]?.job;
    if (nextJob) showJob(nextJob);
  } else if (event.key === 'a' && selectedJob) {
    event.preventDefault();
    byId('apply-current-job')?.click();
  } else if (event.key === 's' && selectedJob) {
    event.preventDefault();
    byId('save-current-job')?.click();
  } else if (event.key === 'g' && selectedJob) {
    event.preventDefault();
    application.open(selectedJob);
  }
});

workModeGroup?.querySelectorAll('[data-work-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    workMode = btn.dataset.workMode;
    resetResults({ sync: true });
  });
});

const dateFormatter = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeZone: 'Asia/Manila' });
function dateText(job) {
  return job.date ? (job.dateLabel || 'Listed') + ' ' + dateFormatter.format(job.date) : 'Date not listed';
}

function isRecentJob(job) {
  return Boolean(job.date && Date.now() - job.date <= 3 * 86400000);
}

function makeRow({ job, resumeMatch }) {
  const row = button('', () => {
    showJob(job);
    markSelection();
    if (matchMedia('(max-width: 860px)').matches) {
      detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 'job-row');
  row.dataset.jobId = job.id;
  row.setAttribute('aria-controls', 'job-detail');
  row.setAttribute('aria-pressed', String(selectedJob?.id === job.id));

  const head = element('div', '', 'job-row-head');
  const identity = element('div', '', 'job-row-identity');
  identity.append(element('span', companyInitials(job.company), 'company-monogram'));

  const titles = element('div', '', 'job-row-titles');
  const loc = formatCompactLocation(job.location, 2);
  titles.append(element('strong', job.title), element('small', `${job.company} · ${loc.short}`));
  identity.append(titles);

  const status = tracker.getStatus(job);
  const isSaved = Boolean(status);
  const pillLabel = status && status !== 'Saved' ? `${status} ✓` : isSaved ? 'Saved ✓' : 'Save';
  const savedBadge = element('span', pillLabel, `quick-save-pill${isSaved ? ' is-saved' : ''}`);
  savedBadge.addEventListener('click', event => {
    event.stopPropagation();
    if (!tracker.isSaved(job)) {
      tracker.save(job);
    }
  });

  head.append(identity, savedBadge);
  row.append(head);

  const badges = element('span', '', 'row-badges');
  if (job.date && Date.now() - job.date <= 6 * 3600000) badges.append(element('span', '⚡ Just posted', 'job-tag fresh'));
  else if (isRecentJob(job)) badges.append(element('span', 'New', 'job-tag fresh'));
  if (isRemoteJob(job)) badges.append(element('span', 'Remote', 'job-tag'));
  const payInfo = parseCompensationPhp(job.description);
  if (payInfo) {
    const phpText = payInfo.raw.includes('₱') ? payInfo.raw : `${payInfo.raw} (~₱${payInfo.phpMonthly.toLocaleString()}/mo)`;
    badges.append(element('span', phpText, 'job-tag pay'));
    if (marketMedianPhp > 0) {
      const diffPct = Math.round(((payInfo.phpMonthly - marketMedianPhp) / marketMedianPhp) * 100);
      if (diffPct >= 15) badges.append(element('span', `Above market +${diffPct}%`, 'job-tag match'));
      else if (diffPct <= -15) badges.append(element('span', `Below median ${diffPct}%`, 'job-tag'));
    }
  }
  const flags = analyzeJobFlags(job);
  if (flags.some(f => f.level === 'warn')) {
    badges.append(element('span', '⚠ Check flags', 'job-tag warn'));
  } else if (flags.length) {
    badges.append(element('span', flags[0].label, 'job-tag'));
  }
  badges.append(element('span', dateText(job), 'job-tag'));
  if (profile && resumeMatch >= 10) {
    const pct = Math.min(98, Math.max(18, Math.round(resumeMatch * 2.1)));
    badges.append(element('span', `${pct}% match`, 'job-tag match'));
  }
  row.append(badges);
  return row;
}

function markSelection() {
  for (const row of results.querySelectorAll('.job-row')) {
    row.setAttribute('aria-pressed', String(row.dataset.jobId === selectedJob?.id));
  }
}

function updateSaveButton() {
  const save = byId('save-current-job');
  const markAppliedBtn = byId('apply-current-job');
  const message = byId('detail-save-status');
  if (!save || !selectedJob) return;
  const status = tracker.getStatus(selectedJob);
  const isSaved = Boolean(status);
  save.textContent = isSaved ? 'Saved to pipeline ✓' : 'Save to pipeline';
  save.disabled = isSaved;
  if (markAppliedBtn) {
    const isApplied = status === 'Applied' || status === 'Interviewing' || status === 'Offer';
    markAppliedBtn.textContent = isApplied ? `${status} ✓` : 'Mark as Applied';
    markAppliedBtn.disabled = isApplied;
  }
  if (message && !isSaved) {
    message.textContent = '';
  }
}

const detailHeadings = [
  [/^(?:what (?:you.ll|you will) do|(?:key )?responsibilities|day to day|your role|duties)(?:\s*[:–-]\s*|$)/i, 'Responsibilities'],
  [
    /^(?:what you(?:.ll| will) need|what you bring|who you are|(?:minimum |preferred |basic |desired )?(?:requirements|qualifications)|(?:required |preferred )?skills|education)(?:\s*[:–-]\s*|$)/i,
    'Qualifications',
  ],
  [/^(?:benefits|perks|what we offer|why join us)(?:\s*[:–-]\s*|$)/i, 'Benefits'],
];

function descriptionParts(description) {
  const intro = [];
  const sections = new Map();
  let current = intro;
  for (const raw of description.split(/\r?\n/)) {
    const line = raw.trim().replace(/^[•*]\s*/, '');
    if (!line || isAtsNoiseLine(line)) continue;
    const heading = detailHeadings.find(([pattern]) => pattern.test(line));
    if (heading) {
      if (!sections.has(heading[1])) sections.set(heading[1], []);
      current = sections.get(heading[1]);
      const tail = line.replace(heading[0], '').trim();
      if (tail && !isAtsNoiseLine(tail)) current.push(tail);
    } else {
      current.push(line);
    }
  }
  let summary = intro.find(line => line.length >= 60) || intro[0] || '';
  if (summary.length > 500) summary = summary.slice(0, 500).replace(/\s+\S*$/, '') + '…';
  return { summary, sections };
}

function renderHighlightedDescription(container, text, prof) {
  const terms = (prof?.terms || []).filter(t => t.length >= 4).slice(0, 12);
  const warnWords = ['telegram', 'whatsapp', 'registration fee', 'training fee', 'unpaid trial', 'unpaid test'];
  const allTokens = [...new Set([...terms, ...warnWords])].map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!allTokens.length) {
    container.textContent = text;
    return;
  }
  const re = new RegExp(`\\b(${allTokens.join('|')})\\b`, 'gi');
  const warnSet = new Set(warnWords);
  let last = 0;
  let m;
  const frag = document.createDocumentFragment();
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) frag.append(document.createTextNode(text.slice(last, m.index)));
    const mark = document.createElement('mark');
    mark.className = warnSet.has(m[1].toLowerCase()) ? 'hl-warn' : 'hl-match';
    mark.textContent = m[1];
    frag.append(mark);
    last = re.lastIndex;
    if (frag.childNodes.length > 200) break;
  }
  if (last < text.length) frag.append(document.createTextNode(text.slice(last)));
  container.replaceChildren(frag);
}

function showJob(job) {
  selectedJob = job;
  recentJobs = [job, ...recentJobs.filter(r => r.id !== job.id)].slice(0, 6);
  writeLocal(recentJobsKey, recentJobs);
  renderRecentJobs();
  const backBar = element('div', '', 'mobile-back-bar');
  backBar.append(
    button(`↑ Back to ${currentMatches.length} listings`, () => {
      byId('live-jobs').scrollIntoView({ behavior: 'smooth', block: 'start' });
    })
  );

  const header = element('div', '', 'detail-header');
  header.append(element('h3', job.title), element('p', job.company, 'company-line'));

  const loc = formatCompactLocation(job.location, 3);
  const pay = extractCompensation(job.description);
  const tags = element('div', '', 'job-tags');
  for (const [label, cls] of [
    [loc.short, 'job-tag'],
    [job.workplace || (isRemoteJob(job) ? 'Remote' : ''), 'job-tag'],
    [job.kind, 'job-tag'],
    [pay, 'job-tag pay'],
    [dateText(job), 'job-tag'],
  ]) {
    if (!label) continue;
    if (![...tags.children].some(item => item.textContent.toLowerCase() === label.toLowerCase())) {
      tags.append(element('span', label, cls));
    }
  }

  const actions = element('div', '', 'actions');
  const apply = externalUrl(job.applyUrl || job.url);
  if (apply) {
    const applyLink = actionLink('Apply on source ↗', apply);
    applyLink.addEventListener('click', () => {
      if (!tracker.getStatus(job) || tracker.getStatus(job) === 'Saved') {
        pendingApplyJob = job;
      }
    });
    actions.append(applyLink);
  }

  const message = element('p', '', 'source-notes');
  message.id = 'detail-save-status';
  message.setAttribute('role', 'status');

  const save = button('Save to pipeline', () => {
    const saved = tracker.save(job);
    updateSaveButton();
    message.textContent = saved ? 'Saved to your application pipeline.' : 'Already saved or storage unavailable.';
  });
  save.id = 'save-current-job';
  actions.append(save);

  const markAppliedBtn = button('Mark as Applied', () => {
    const applied = tracker.markApplied(job);
    updateSaveButton();
    message.textContent = applied ? 'Marked as Applied — locate it anytime under Applied in your pipeline.' : 'Already marked as Applied.';
  }, 'primary');
  markAppliedBtn.id = 'apply-current-job';
  actions.append(markAppliedBtn);

  if (apply) {
    const copyBtn = button('Copy link', async () => {
      try {
        await navigator.clipboard.writeText(apply);
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => {
          copyBtn.textContent = 'Copy link';
        }, 1600);
      } catch {
        message.textContent = apply;
      }
    });
    actions.append(copyBtn);
  }

  const hideBtn = button('Hide', () => {
    hiddenIds.add(job.id);
    writeLocal(hiddenJobsKey, [...hiddenIds]);
    renderSavedSearches();
    selectedJob = null;
    renderResults();
  });
  actions.append(hideBtn);

  if (job.company) {
    const muteBtn = button('Mute company', () => {
      mutedCompanies.add(job.company.trim().toLowerCase());
      writeLocal(mutedCompaniesKey, [...mutedCompanies]);
      renderSavedSearches();
      selectedJob = null;
      renderResults();
    });
    actions.append(muteBtn);
  }

  const readinessBar = element('div', '', 'readiness-bar');
  const hasResume = Boolean(profile);
  const noDup = !tracker.list().some(e => e.job.id !== job.id && (e.job.company || '').toLowerCase() === (job.company || '').toLowerCase() && e.status !== 'Saved');
  readinessBar.replaceChildren(
    element('strong', 'Pre-apply check:'),
    element('span', hasResume ? '✓ Résumé matched' : '○ Add résumé for tailoring'),
    element('span', noDup ? '✓ No recent duplicate' : '⚠ Duplicate company'),
    element('span', analyzeJobFlags(job).some(f => f.level === 'warn') ? '⚠ Safety flags' : '✓ Safety clear')
  );

  const returnBanner = element('div', '', 'apply-return-banner');
  returnBanner.id = 'apply-return-banner';
  returnBanner.hidden = true;

  const children = [backBar, header, tags, actions, readinessBar, returnBanner, message];

  const flags = analyzeJobFlags(job);
  const coName = (job.company || '').trim().toLowerCase();
  const cutoff30 = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const dupCo = coName
    ? tracker.list().find(
        e =>
          e.job.id !== job.id &&
          (e.job.company || '').trim().toLowerCase() === coName &&
          e.status !== 'Saved' &&
          (!e.appliedAt || e.appliedAt >= cutoff30)
      )
    : null;
  if (dupCo) {
    flags.unshift({
      level: 'warn',
      label: 'Duplicate-company check',
      detail: `You already have "${dupCo.job.title}" at ${job.company} (${dupCo.status}${dupCo.appliedAt ? ` on ${dupCo.appliedAt}` : ''}).`,
    });
  }
  if (flags.length) {
    const flagBox = element('div', '', 'flag-box');
    flagBox.append(
      element('h4', flags.some(f => f.level === 'warn') ? '⚠ Safety & Ghost-Job Checks' : 'Listing Freshness Notice'),
      ...flags.map(f => element('p', `${f.label}: ${f.detail}`, f.level === 'warn' ? 'flag-warn' : 'flag-info'))
    );
    children.push(flagBox);
  }

  const payInfo = parseCompensationPhp(job.description);
  const taxInfo = payInfo ? estimatePhTakeHome(payInfo.phpMonthly) : null;
  if (taxInfo) {
    const taxBox = element('div', '', 'tax-box');
    taxBox.append(
      element('h4', `PH Take-Home Pay Estimator (Est. Gross ₱${taxInfo.grossPhp.toLocaleString()}/mo)`),
      element(
        'p',
        `Freelance / Contractor (8% tax): ~₱${taxInfo.freelanceNet.toLocaleString()}/mo net (-₱${taxInfo.freelanceTax.toLocaleString()} tax) · Regular PH Employment (SSS/PhilHealth/Pag-IBIG + tax): ~₱${taxInfo.regularNet.toLocaleString()}/mo net`,
        'tax-breakdown'
      )
    );
    children.push(taxBox);
  }

  if (job.company) {
    const vetRow = element('div', '', 'vetting-row');
    const qCo = encodeURIComponent(job.company);
    vetRow.append(
      element('span', 'Vet company:', 'fit-row-label'),
      actionLink('Glassdoor ↗', `https://www.glassdoor.com/Search/results.htm?keyword=${qCo}`),
      actionLink('LinkedIn ↗', `https://www.linkedin.com/search/results/companies/?keywords=${qCo}`),
      actionLink('Reddit PH ↗', `https://www.google.com/search?q=${encodeURIComponent(`site:reddit.com/r/buhaydigital OR site:reddit.com/r/PHJobs "${job.company}"`)}`)
    );
    children.push(vetRow);
  }

  const fit = analyzeJobFit(job, profile);
  if (fit) {
    const fitBox = element('div', '', 'fit-box');
    const fitHead = element('div', '', 'fit-head');
    fitHead.append(element('h4', 'Why your résumé matches'), element('span', `${fit.pct}% fit score`, 'fit-score'));
    const fitRows = element('div', '', 'fit-rows');
    if (fit.matched.length) {
      const row = element('div', '', 'fit-row');
      row.append(element('span', 'Matched:', 'fit-row-label'), ...fit.matched.map(t => element('span', t, 'job-tag match')));
      fitRows.append(row);
    }
    if (fit.missing.length) {
      const row = element('div', '', 'fit-row');
      row.append(element('span', 'Keywords in posting:', 'fit-row-label'), ...fit.missing.map(t => element('span', t, 'job-tag')));
      fitRows.append(row);
      fitRows.append(
        element(
          'p',
          `ATS tip: If you have experience with ${fit.missing.slice(0, 3).join(', ')}, add those exact terms to your summary or bullets before exporting PDF/DOCX.`,
          'fit-tips'
        )
      );
    }
    fitBox.append(fitHead, fitRows);
    children.push(fitBox);
  }

  const applicationBox = element('div', '', 'apply-box');
  const boxCopy = element('div');
  boxCopy.append(element('h4', 'Tailor your application'), element('p', 'Generate an ATS-ready résumé, cover letter, interview prep, and follow-up emails.'));
  const boxBtns = element('div', '', 'actions');
  boxBtns.append(
    button('Generate application', () => application.open(job), 'primary'),
    button('Prep & Follow-up', () => openPrepDialog(job))
  );
  applicationBox.append(boxCopy, boxBtns);
  children.push(applicationBox);

  const description = job.description || '';
  const { summary, sections } = descriptionParts(description);
  if (summary) {
    const panel = element('section', '', 'detail-section');
    panel.append(element('h4', 'Job summary'), element('p', summary));
    children.push(panel);
  }
  for (const [label, items] of sections) {
    if (!items.length) continue;
    const panel = element('section', '', 'detail-section');
    const list = document.createElement('ul');
    for (const line of items.slice(0, 5)) list.append(element('li', line));
    panel.append(element('h4', label), list);
    children.push(panel);
  }
  if (loc.extraCount > 0) {
    const locPanel = element('section', '', 'detail-section');
    locPanel.append(element('h4', `All listed locations (${loc.all.length})`), element('p', loc.all.join(' · ')));
    children.push(locPanel);
  }
  if (description) {
    const full = element('details', '', 'description-toggle');
    const descBox = element('div', '', 'job-description');
    renderHighlightedDescription(descBox, description, profile);
    full.append(element('summary', 'Full job description (keywords highlighted)'), descBox);
    children.push(full);
  } else {
    children.push(element('p', 'The source did not include a full description. Open the employer link above for complete details.'));
  }

  detail.replaceChildren(...children);
  updateSaveButton();
  markSelection();
}

function applyMatchesUI(matches, keyword, location, source, workMode, days) {
  currentMatches = matches;

  const totalText = loading && !allJobs.length ? 'Loading…' : `${matches.length} ${matches.length === 1 ? 'job' : 'jobs'}`;
  byId('result-count').textContent = totalText;
  const navJobsCount = byId('nav-jobs-count');
  if (navJobsCount) navJobsCount.textContent = String(matches.length);
  const statMatches = byId('stat-matches');
  const statMatchesSub = byId('stat-matches-sub');
  if (statMatches) statMatches.textContent = String(matches.length);
  if (statMatchesSub) statMatchesSub.textContent = `${allJobs.length} total roles across boards`;

  byId('more-jobs').hidden = matches.length <= visibleCount;
  if (matches.length) {
    if (!selectedJob || (selectedJob.source !== 'Pasted posting' && !matches.some(item => item.job.id === selectedJob.id))) {
      showJob(matches[0].job);
    }
    results.replaceChildren(...matches.slice(0, visibleCount).map(makeRow));
    return;
  }

  const empty = element('div', '', 'empty-jobs');
  let copy = 'No listings match these exact filters.';
  if (loading) copy = 'Checking employer feeds…';
  else if (failedFeeds === feeds.length) copy = 'Live feeds could not load right now. Try Refresh or add a posting directly.';
  empty.append(element('p', copy));
  if (!loading && days) empty.append(button('Search any time', () => { age.value = '0'; resetResults({ sync: true }); }));
  if (!loading && keyword) empty.append(button('Clear keyword', () => { role.value = ''; resetResults({ sync: true }); }));
  if (!loading && (source !== 'all' || workMode !== 'all')) {
    empty.append(button('Reset source & setup', () => { sourceInput.value = 'all'; workMode = 'all'; resetResults({ sync: true }); }));
  }
  if (!loading && location !== 'Anywhere') empty.append(button('Search all locations', () => { locationInput.value = 'Anywhere'; resetResults({ sync: true }); }));
  if (!selectedJob || selectedJob.source !== 'Pasted posting') {
    selectedJob = null;
    detail.replaceChildren(element('p', 'Choose a listing to inspect its details, or use + Add a posting above.', 'empty-detail'));
  }
  results.replaceChildren(empty);
}

function renderResults() {
  renderPresets();
  const keyword = role.value.trim();
  const exclude = excludeInput?.value.trim() || '';
  const location = locationInput.value;
  const source = sourceInput.value;
  const timezone = timezoneInput?.value || 'all';
  const level = levelInput?.value || 'all';
  const contractType = typeInput?.value || 'all';
  const minPayPhp = Number(minPayInput?.value || 0);
  const days = Number(age.value);
  const boardQuery = keyword || profile?.groups[0]?.label || '';
  writeLocal(filtersKey, { role: keyword, exclude, location, source, liveAge: age.value, workMode, timezone, level, contractType, minPayPhp });

  byId('summary').textContent = [boardQuery || 'All roles', location, age.selectedOptions[0].text].join(' · ');
  renderBoards(boardQuery, location, days);

  const filterOpts = {
    keyword,
    exclude,
    location,
    days,
    source,
    workMode,
    timezone,
    level,
    contractType,
    minPayPhp,
    hiddenIds: [...hiddenIds],
    mutedCompanies: [...mutedCompanies],
    profile,
    sort: sort.value,
  };

  if (searchWorker && allJobs.length > 400) {
    const reqId = ++searchSeq;
    searchWorker.onmessage = e => {
      const msg = e.data || {};
      if (msg.type === 'jobsReady') {
        marketMedianPhp = msg.medianPhp || 0;
        topSkills = msg.topSkills || [];
        renderSkillCloud();
      } else if (msg.type === 'matches' && msg.id === reqId) {
        applyMatchesUI(msg.matches, keyword, location, source, workMode, days);
      }
    };
    searchWorker.postMessage({ type: 'select', id: reqId, options: filterOpts });
    return;
  }

  const base = mutedCompanies.size
    ? allJobs.filter(j => !mutedCompanies.has((j.company || '').trim().toLowerCase()))
    : allJobs;
  const matches = selectJobs(base, { ...filterOpts, hiddenIds });
  applyMatchesUI(matches, keyword, location, source, workMode, days);
}

function resetResults({ sync = false } = {}) {
  visibleCount = pageSize;
  renderResults();
  if (sync && !applyingCloudState) account?.scheduleSync();
}

const cachedFeeds = new Map();
const refreshInterval = 5 * 60 * 1000;
let lastCheck = 0;
let refreshTimer;

function refreshIfDue() {
  if (!loading && Date.now() - lastCheck >= refreshInterval) refreshJobs();
}

async function allSettledBatched(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      try {
        results[idx] = { status: 'fulfilled', value: await fn(items[idx]) };
      } catch (reason) {
        results[idx] = { status: 'rejected', reason };
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function refreshJobs() {
  if (loading) return;
  clearTimeout(refreshTimer);
  loading = true;
  const refresh = byId('refresh-jobs');
  const status = byId('feed-status');
  const totalSources = feeds.length + remoteBoardNames.length;
  refresh.disabled = true;
  status.textContent = `Checking ${totalSources} live employer & remote sources…`;
  if (!allJobs.length) renderResults();

  const now = Date.now();
  const activeFeeds = feeds.filter(feed => {
    const h = feedHealth[feed.name];
    return !h || h.fails < 3 || now - h.lastFailAt > 15 * 60 * 1000;
  });

  let completedFeeds = 0;
  let lastRenderAt = Date.now();

  const [directResponses, remoteResult] = await Promise.all([
    allSettledBatched(activeFeeds, 32, async feed => {
      try {
        const items = await loadFeed(feed);
        cachedFeeds.set(feed.name, items);
        feedHealth[feed.name] = { fails: 0, lastFailAt: 0 };
        completedFeeds++;
        if (Date.now() - lastRenderAt > 900) {
          lastRenderAt = Date.now();
          allJobs = dedupeJobs([...cachedFeeds.values()].flat());
          status.textContent = `Syncing sources… (${completedFeeds}/${activeFeeds.length} feeds · ${allJobs.length} roles)`;
          renderResults();
        }
        return items;
      } catch (err) {
        const prevFails = feedHealth[feed.name]?.fails || 0;
        feedHealth[feed.name] = { fails: prevFails + 1, lastFailAt: Date.now() };
        completedFeeds++;
        throw err;
      }
    }),
    loadRemoteBoards().catch(() => ({ sources: [], jobs: [] })),
  ]);

  writeLocal(feedHealthKey, feedHealth);

  let failedDirect = 0;
  directResponses.forEach(response => {
    if (response.status !== 'fulfilled') failedDirect++;
  });

  if (remoteResult.jobs.length) {
    cachedFeeds.set('__remote_boards__', remoteResult.jobs);
  }
  const activeRemote = remoteResult.sources.length
    ? remoteResult.sources.filter(s => s.ok).length
    : 0;
  const directLoaded = activeFeeds.length - failedDirect;
  const loaded = directLoaded + activeRemote;
  const availableTotal = feeds.length + (remoteResult.sources.length ? remoteBoardNames.length : 0);
  failedFeeds = availableTotal - loaded;

  const deduped = dedupeJobs([...cachedFeeds.values()].flat());
  if (notifyEnabled === true && seenJobIds.size > 0 && 'Notification' in window && Notification.permission === 'granted') {
    const freshMatches = selectJobs(deduped, {
      keyword: role.value.trim(),
      exclude: excludeInput?.value.trim() || '',
      location: locationInput.value,
      days: Number(age.value),
      source: sourceInput.value,
      workMode,
      timezone: timezoneInput?.value || 'all',
      level: levelInput?.value || 'all',
      contractType: typeInput?.value || 'all',
      minPayPhp: Number(minPayInput?.value || 0),
      hiddenIds,
      profile,
      sort: 'recent',
    }).filter(m => !seenJobIds.has(m.job.id));
    if (freshMatches.length) {
      new Notification(`Job Radar PH: ${freshMatches.length} new matching role${freshMatches.length === 1 ? '' : 's'}`, {
        body: freshMatches.slice(0, 2).map(m => `${m.job.title} · ${m.job.company}`).join('\n'),
      });
    }
  }
  seenJobIds = new Set(deduped.map(j => j.id));
  allJobs = deduped;
  if (searchWorker) {
    searchWorker.postMessage({ type: 'setJobs', jobs: allJobs });
  } else {
    marketMedianPhp = computeMarketMedianPhp(allJobs);
    topSkills = extractTopSkills(allJobs, 8);
    renderSkillCloud();
  }
  renderFeedHealth();
  lastCheck = Date.now();
  const checkedAt = new Intl.DateTimeFormat('en-PH', { timeStyle: 'short', timeZone: 'Asia/Manila' }).format(lastCheck);

  byId('stat-feeds').textContent = `${loaded}/${availableTotal} live`;
  byId('stat-feeds-sub').textContent = `Updated ${checkedAt} PHT`;

  status.textContent = loaded
    ? `${loaded} of ${availableTotal} sources synced · ${checkedAt} PHT` +
      (failedFeeds ? ' · Partial feed failure' : ' · Auto-refresh every 5m')
    : allJobs.length
      ? 'Live feeds unavailable. Showing cached results.'
      : 'Live feeds unavailable.';

  loading = false;
  refreshTimer = setTimeout(refreshJobs, refreshInterval);
  refresh.disabled = false;
  renderResults();
}

const pasteDialog = byId('paste-dialog');
const manual = byId('manual-form');
byId('paste-job').addEventListener('click', () => {
  byId('manual-status').textContent = '';
  pasteDialog.showModal();
});
byId('close-paste').addEventListener('click', () => pasteDialog.close());
pasteDialog.addEventListener('click', event => {
  if (event.target === pasteDialog) pasteDialog.close();
});

manual.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(manual);
  const input = field => String(data.get(field) || '').trim();
  const url = externalUrl(input('url'));
  if (!input('title') || !input('company') || !input('description') || (input('url') && !url)) {
    byId('manual-status').textContent = 'Enter a title, company, and description. Use an HTTP or HTTPS posting link.';
    return;
  }
  const savedJob = url && tracker.list().find(entry => entry.job?.url === url && entry.job.source === 'Pasted posting');
  const job = {
    id: savedJob?.job.id || 'pasted:' + crypto.randomUUID(),
    title: input('title'),
    company: input('company'),
    location: input('location') || 'Location not listed',
    description: input('description'),
    url,
    source: 'Pasted posting',
  };
  if (!tracker.isSaved(job) && !tracker.save(job)) {
    byId('manual-status').textContent = 'Browser storage unavailable. Preview opened without saving.';
  }
  showJob(tracker.isSaved(job) && savedJob ? savedJob.job : job);
  pasteDialog.close();
  manual.reset();
  detail.focus({ preventScroll: true });
  detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

byId('filters').addEventListener('input', event => {
  clearTimeout(filtersTimer);
  if (event.target === role) filtersTimer = setTimeout(() => resetResults({ sync: true }), 150);
  else resetResults({ sync: true });
});
byId('filters').addEventListener('submit', event => {
  event.preventDefault();
  resetResults({ sync: true });
});
byId('sort-jobs').addEventListener('input', () => resetResults());
byId('refresh-jobs').addEventListener('click', refreshJobs);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshIfDue();
});
window.addEventListener('pageshow', refreshIfDue);
byId('more-jobs').addEventListener('click', () => {
  visibleCount += pageSize;
  renderResults();
});

let prepDialog = null;
function openPrepDialog(job) {
  if (!prepDialog) {
    prepDialog = document.createElement('dialog');
    prepDialog.className = 'application-dialog';
    prepDialog.innerHTML = `
      <div class="application-shell">
        <div class="application-header">
          <div><h2>Interview Prep, Follow-Up &amp; Bullet Enhancer</h2><p class="application-job prep-job"></p></div>
          <button type="button" class="application-close prep-close">Close</button>
        </div>
        <div class="application-body prep-body"></div>
      </div>`;
    document.body.append(prepDialog);
    prepDialog.querySelector('.prep-close').addEventListener('click', () => prepDialog.close());
    prepDialog.addEventListener('click', e => {
      if (e.target === prepDialog) prepDialog.close();
    });
  }

  prepDialog.querySelector('.prep-job').textContent = [job.title, job.company].filter(Boolean).join(' · ');
  const body = prepDialog.querySelector('.prep-body');
  const questions = buildInterviewPrep(job, resumeText);
  const applicantName = (resumeText.trim().split(/\r?\n/)[0] || '').trim();
  const templates = buildFollowUpTemplates(job, applicantName);
  const enhancements = enhanceResumeBullets(resumeText, job);

  const prepSec = element('section', '', 'prep-section');
  prepSec.append(element('h3', '1. Tailored Interview Questions & Talking Points'));
  for (const q of questions) {
    const card = element('div', '', 'prep-card');
    card.append(element('span', q.type, 'job-tag match'), element('strong', q.question), element('p', q.tip));
    prepSec.append(card);
  }

  const emailSec = element('section', '', 'prep-section');
  emailSec.append(element('h3', '2. Follow-Up & Thank-You Email Templates'));
  for (const tpl of templates) {
    const card = element('div', '', 'prep-card');
    const fullText = `Subject: ${tpl.subject}\n\n${tpl.body}`;
    const copyBtn = button(`Copy ${tpl.label}`, async () => {
      await navigator.clipboard.writeText(fullText).catch(() => {});
      copyBtn.textContent = 'Copied ✓';
      setTimeout(() => { copyBtn.textContent = `Copy ${tpl.label}`; }, 1600);
    });
    card.append(element('strong', `${tpl.label} — ${tpl.subject}`), element('pre', tpl.body, 'prep-pre'), copyBtn);
    emailSec.append(card);
  }

  const bulletSec = element('section', '', 'prep-section');
  bulletSec.append(element('h3', '3. ATS Résumé Bullet Enhancer'));
  if (!resumeText.trim()) {
    bulletSec.append(element('p', 'Paste or upload your résumé first to get bullet rewrite suggestions.'));
  } else if (!enhancements.length) {
    bulletSec.append(element('p', 'Your résumé bullets already use strong action verbs and measurable details!'));
  } else {
    for (const item of enhancements) {
      const card = element('div', '', 'prep-card');
      const applyBtn = button('Apply to my résumé', () => {
        resumeText = resumeText.replace(item.original, item.enhanced);
        resumeField.value = resumeText;
        profile = resumeProfile(resumeText);
        resumeProfiles.slots[resumeProfiles.active] = { ...resumeProfiles.slots[resumeProfiles.active], text: resumeText };
        writeLocal(resumeProfilesKey, resumeProfiles);
        writeLocal(resumeKey, resumeText);
        renderResumeProfiles();
        resetResults({ sync: true });
        applyBtn.textContent = 'Applied ✓';
        applyBtn.disabled = true;
      }, 'primary');
      card.append(
        element('small', `Before: ${item.original}`),
        element('strong', `After: ${item.enhanced}`),
        applyBtn
      );
      bulletSec.append(card);
    }
  }

  body.replaceChildren(prepSec, emailSec, bulletSec);
  prepDialog.showModal();
}

window.addEventListener('focus', () => {
  if (!pendingApplyJob || !selectedJob || pendingApplyJob.id !== selectedJob.id) return;
  const banner = byId('apply-return-banner');
  if (!banner) return;
  const targetJob = pendingApplyJob;
  banner.hidden = false;
  banner.replaceChildren(
    element('span', `Did you apply to ${targetJob.title} at ${targetJob.company}?`),
    button('Yes, mark Applied ✓', () => {
      tracker.markApplied(targetJob);
      pendingApplyJob = null;
      banner.hidden = true;
      updateSaveButton();
    }, 'primary'),
    button('Not yet', () => {
      pendingApplyJob = null;
      banner.hidden = true;
    })
  );
});

applyAccent(currentAccent, { silent: true });
const initialHash = location.hash.replace('#', '');
if (['jobs', 'pipeline', 'boards'].includes(initialHash)) setActivePage(initialHash);

updatePipelineStats();
updateResumeMeta();
renderResumeProfiles();
renderResumeVault();
renderSavedSearches();
renderRecentJobs();
renderFeedHealth();
refreshJobs();
