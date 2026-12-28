import { analyzeJobFlags, estimatePhTakeHome, isRemoteJob, parseCompensationPhp } from './jobs.js';
import { slConfirm, slPrompt } from './system-dialog.js';
import { getCommanderGrade } from './solo-system.js';
import { renderClassArtHtml, renderCommanderCrestHtml } from './gatework-visuals.js';
import { allocateClassBuild, BASE_CLASSES, buildOutreachTemplates, CLASS_PROFILES, computeFiveStageEvolution, computeRankProgress, computeStatBonuses, computeWeeklyGoalAndStreak, getBaseClass, getClassCrestSvg, getClassDomainMeta, getClassPatrolMeta, getClassRanks, getClassRosterMeta, getClassTitles, getEvolutionStatus, getMythicEvolution, getStage3Branches, getStageClassRanks, getStageClassTitles, getStageRosterMeta, getStageStatCap, HUNTER_CLASSES, isEvolvedClass, normalizeStatAlloc, RANKS, STAGE2_CLASSES, STAGE4_MONARCHS, STAGE5_MYTHICS, STAGE_THRESHOLDS, STAT_KEYS, STAT_META, xpToLevel } from './gamify.js';
import { getQuestCrmMeta, INTERVIEW_SUBROUNDS, openPhOfferComparatorModal, openWeeklyRetroAndFunnelModal, REJECTION_REASONS, saveQuestCrmMeta } from './ph-comp-engine.js';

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

function localIsoDate(daysOffset = 0) {
  const d = new Date();
  if (daysOffset) d.setDate(d.getDate() + daysOffset);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

function today() {
  return localIsoDate(0);
}

function csvCell(value) {
  const text = String(value ?? '').replace(/\r?\n/g, ' ');
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadIcsReminder(entry) {
  const { job } = entry;
  const baseDate = entry.followUp || localIsoDate(1);
  const compact = baseDate.replace(/-/g, '');
  const uid = `${job.id.replace(/[^a-z0-9]/gi, '').slice(0, 24)}-${compact}@gatework`;
  const esc = s => String(s || '').replace(/[\\,;]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const summary = entry.status === 'Interviewing'
    ? `Interview: ${job.title} — ${job.company}`
    : `Follow up: ${job.title} — ${job.company}`;
  const desc = [
    `Role: ${job.title}`,
    job.company ? `Company: ${job.company}` : '',
    `Stage: ${entry.status}`,
    entry.notes ? `Notes: ${entry.notes}` : '',
    job.url ? `Link: ${job.url}` : '',
  ].filter(Boolean).join('\n');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GATEWORK//Hunter Quest Reminder//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')}`,
    `DTSTART:${compact}T090000`,
    `DTEND:${compact}T093000`,
    `SUMMARY:${esc(summary)}`,
    `DESCRIPTION:${esc(desc)}`,
    ...(job.url ? [`URL:${job.url}`] : []),
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(summary)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = `${job.company || 'job'}-${job.title || 'reminder'}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
  a.href = url;
  a.download = `gatework-${slug}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function initTracker({ container, onChange, onOpen, onBrowseJobs, onFollowUp, onExportBackup, onImportBackup, onStageChange, onLevelUp, onOpenLicense, onOpenProgression, onExtractShadow, onChooseClass, onOpenEvolve, onEvolutionReady, onStatChange, onRequestSignIn, onOpenOrb, onOpenGear, onOpenSkills, onOpenKeys, isSignedIn = () => false, getBonusXp = () => 0, getGearBonuses = () => ({ xpBonusPct: 0, goldBonusPct: 0, fatigueReductionPct: 0, powerScore: 0 }), getVitalsState = () => ({ penaltyActive: false, restored: false }) }) {
  let entries = [];
  let lastHunterLevel = null;
  let lastEvoUnlocked = null;
  let lastMythicUnlocked = null;
  let lastReadyStage = null;
  let lastVitals = { hpPct: 100, mpPct: 15, fatiguePct: 0 };
  let lastRadarPcts = null;
  let radarMorphRaf = 0;
  let justEvolvedOpenLadder = false;
  let adminSandboxXp = 0;
  try {
    const savedSb = Number(sessionStorage.getItem('gatework-admin-sandbox-xp') || 0);
    if (Number.isFinite(savedSb) && savedSb > 0) adminSandboxXp = Math.min(50000, Math.floor(savedSb));
  } catch {}
  const totalBonusXp = () => adminSandboxXp + Math.max(0, Math.floor(Number(getBonusXp?.()) || 0));
  let penaltyTimer = null;
  let outreach = [];
  let weeklyGoal = 15;
  let selectedStatKey = 'STR';
  let flashStatKey = '';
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
  const offerCalcBtn = element('button', 'tracker-pill', '⚖ PH Offer Calc');
  offerCalcBtn.type = 'button';
  const funnelRetroBtn = element('button', 'tracker-pill', '📊 Funnel & Retro');
  funnelRetroBtn.type = 'button';
  let hideOldClosed = false;
  const archiveVaultBtn = element('button', 'tracker-pill', '📦 Hide 30d+ Closed');
  archiveVaultBtn.type = 'button';
  archiveVaultBtn.addEventListener('click', () => {
    hideOldClosed = !hideOldClosed;
    archiveVaultBtn.setAttribute('aria-pressed', String(hideOldClosed));
    archiveVaultBtn.textContent = hideOldClosed ? '📦 Showing Active (<30d)' : '📦 Hide 30d+ Closed';
    render();
  });
  const exportBtn = element('button', 'tracker-pill', 'Export CSV');
  exportBtn.type = 'button';
  const backupBtn = element('button', 'tracker-pill', 'Backup JSON');
  backupBtn.type = 'button';
  const restoreBtn = element('button', 'tracker-pill', 'Restore JSON');
  restoreBtn.type = 'button';
  const restoreInput = document.createElement('input');
  restoreInput.type = 'file';
  restoreInput.accept = '.json,application/json';
  restoreInput.hidden = true;
  backupBtn.addEventListener('click', () => {
    onExportBackup?.();
    feedback.textContent = 'Downloaded full JSON backup.';
  });
  restoreBtn.addEventListener('click', () => restoreInput.click());
  restoreInput.addEventListener('change', async () => {
    const file = restoreInput.files?.[0];
    restoreInput.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      onImportBackup?.(parsed);
      feedback.textContent = `Restored backup from ${file.name}.`;
    } catch {
      feedback.textContent = 'Could not read that JSON backup file.';
    }
  });
  viewToggle.append(listBtn, boardBtn, outreachBtn, compareBtn, offerCalcBtn, funnelRetroBtn, archiveVaultBtn, exportBtn, backupBtn, restoreBtn, restoreInput);

  const bar = element('div', 'tracker-heading');
  const barLeft = element('div', 'tracker-heading-left');
  barLeft.append(heading, number);
  bar.append(barLeft, viewToggle);

  const note = element('p', 'tracker-note');
  const rankCard = element('div', 'tracker-rank-card sl-corners');
  const pulseCard = element('section', 'tracker-pulse-card sl-corners');
  pulseCard.setAttribute('aria-label', 'Application activity calendar');
  const funnelBar = element('div', 'sl-stage-funnel');
  funnelBar.hidden = true;
  const analyticsBar = element('div', 'tracker-analytics');
  analyticsBar.hidden = true;
  let pulseMode = 'heatmap'; // 'heatmap' or 'month'
  let pulseCollapsed = false;
  try { pulseCollapsed = localStorage.getItem('gatework-pulse-collapsed') === '1'; } catch {}
  let activeStatusTab = 'evo';
  let pulseMonthOffset = 0; // 0 = current month, -1 = previous month, etc.
  let activeDateFilter = '';
  let sortBy = 'recent';
  let starredOnly = false;
  let dueOnly = false;
  let hunterName = 'HUNTER';
  let nameLocked = false;
  let hunterGuild = '';
  let hunterClass = 'ASSASSIN';
  let classLocked = false;
  let mythicAscended = false;
  let classStage = 1;
  let classHistory = {};
  let statAlloc = { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 };
  try {
    hunterName = (localStorage.getItem('gatework-hunter-name') || 'HUNTER').slice(0, 24);
    nameLocked = localStorage.getItem('gatework-name-locked') === '1';
    hunterGuild = (localStorage.getItem('gatework-hunter-guild') || '').slice(0, 32);
    const savedCls = localStorage.getItem('gatework-hunter-class');
    if (savedCls && HUNTER_CLASSES.includes(savedCls)) hunterClass = savedCls;
    classLocked = localStorage.getItem('gatework-class-locked') === '1';
    mythicAscended = localStorage.getItem('gatework-mythic-ascended') === '1' && isEvolvedClass(hunterClass);
    const savedStage = Number(localStorage.getItem('gatework-class-stage') || 0);
    if (savedStage >= 1 && savedStage <= 5) {
      classStage = Math.floor(savedStage);
    } else if (mythicAscended) {
      classStage = 5;
    } else if (isEvolvedClass(hunterClass)) {
      classStage = 4;
    } else {
      classStage = 1;
    }
    const rawHist = JSON.parse(localStorage.getItem('gatework-class-history') || '{}');
    if (rawHist && typeof rawHist === 'object' && !Array.isArray(rawHist)) classHistory = rawHist;
    const rawAlloc = JSON.parse(localStorage.getItem('gatework-stat-alloc') || '{}');
    if (rawAlloc && typeof rawAlloc === 'object') {
      for (const k of ['STR', 'AGI', 'INT', 'PER', 'VIT']) {
        statAlloc[k] = Math.max(0, Math.min(100, Number(rawAlloc[k]) || 0));
      }
    }
  } catch {}
  const saveClassEvolutionState = () => {
    try {
      localStorage.setItem('gatework-class-stage', String(classStage));
      if (Object.keys(classHistory).length) localStorage.setItem('gatework-class-history', JSON.stringify(classHistory));
      else localStorage.removeItem('gatework-class-history');
    } catch {}
  };
  const resolveActiveStageVisual = () => {
    const base = getBaseClass(hunterClass);
    const prof = CLASS_PROFILES[hunterClass] || CLASS_PROFILES.ASSASSIN;
    if (classStage >= 5) {
      const s5List = STAGE5_MYTHICS[base] || [];
      const found = s5List.find(m => m.name === classHistory.stage5 || m.stat === classHistory.stage5Stat) || getMythicEvolution(hunterClass) || s5List[0];
      return {
        stage: 5,
        stageShort: 'STAGE 5 · MYTHIC',
        name: found?.name || hunterClass,
        crest: found?.crest || '🌌',
        color: found?.color || '#c084fc',
        blurb: found?.blurb || '',
        isEvolved: true,
        isMonarch: true,
        isMythic: true,
      };
    }
    if (classStage === 4) {
      const s4List = STAGE4_MONARCHS[base] || [];
      const found = s4List.find(m => m.name === classHistory.stage4 || m.legacyTarget === hunterClass || m.stat === classHistory.stage4Stat) || s4List[0];
      return {
        stage: 4,
        stageShort: 'STAGE 4 · MONARCH',
        name: found?.name || hunterClass,
        crest: found?.crest || prof.crest,
        color: found?.color || prof.color,
        blurb: found?.blurb || '',
        isEvolved: true,
        isMonarch: true,
        isMythic: false,
      };
    }
    if (classStage === 3) {
      const s3List = getStage3Branches(base, classHistory.stage2Stat || 'INT');
      const found = s3List.find(m => m.name === classHistory.stage3 || m.stat === classHistory.stage3Stat) || s3List[0];
      return {
        stage: 3,
        stageShort: `STAGE 3 · 3RD CLASS (${classHistory.stage3Combo || found?.comboTag || 'COMBO'})`,
        name: found?.name || base,
        crest: found?.crest || prof.crest,
        color: found?.color || prof.color,
        blurb: found?.blurb || '',
        isEvolved: true,
        isMonarch: false,
        isMythic: false,
      };
    }
    if (classStage === 2) {
      const s2List = STAGE2_CLASSES[base] || [];
      const found = s2List.find(m => m.name === classHistory.stage2 || m.stat === classHistory.stage2Stat) || s2List[0];
      return {
        stage: 2,
        stageShort: 'STAGE 2 · 2ND CLASS',
        name: found?.name || base,
        crest: found?.crest || prof.crest,
        color: found?.color || prof.color,
        blurb: found?.blurb || '',
        isEvolved: true,
        isMonarch: false,
        isMythic: false,
      };
    }
    return {
      stage: 1,
      stageShort: 'STAGE 1 · BASE',
      name: base,
      crest: prof.crest,
      color: prof.color,
      blurb: '',
      isEvolved: false,
      isMonarch: false,
      isMythic: false,
    };
  };
  const resolveStageRanks = (vis = resolveActiveStageVisual()) =>
    getStageClassRanks({
      stage: vis.stage,
      activeName: vis.name,
      activeColor: vis.color,
      baseRanks: getClassRanks(hunterClass),
      exactProfile: CLASS_PROFILES[vis.name] || null,
    });
  const resolveStageTitles = (metrics, vis = resolveActiveStageVisual()) =>
    getStageClassTitles({
      stage: vis.stage,
      activeName: vis.name,
      activeCrest: vis.crest,
      baseTitles: getClassTitles(hunterClass, metrics),
      exactProfile: CLASS_PROFILES[vis.name] || null,
    });
  const resolveStageRoster = (vis = resolveActiveStageVisual()) =>
    getStageRosterMeta({
      stage: vis.stage,
      activeName: vis.name,
      activeCrest: vis.crest,
      activeColor: vis.color,
      baseRoster: getClassRosterMeta(hunterClass),
      exactRoster: CLASS_PROFILES[vis.name] ? getClassRosterMeta(vis.name) : null,
    });
  const saveStatAlloc = () => {
    try { localStorage.setItem('gatework-stat-alloc', JSON.stringify(statAlloc)); } catch {}
  };
  const getOfferCompanies = () =>
    [...new Set(entries.filter(e => e.status === 'Offer' && (e.job.company || '').trim()).map(e => e.job.company.trim()))];
  const getEffectiveGuild = () => {
    const offers = getOfferCompanies();
    if (!offers.length) return { name: 'SOLO HUNTER', unlocked: false, offers };
    const matched = offers.find(c => c.toUpperCase() === hunterGuild.toUpperCase());
    const active = matched || offers[0];
    if (active !== hunterGuild) {
      hunterGuild = active.slice(0, 32);
      try { localStorage.setItem('gatework-hunter-guild', hunterGuild); } catch {}
    }
    return { name: active.toUpperCase(), unlocked: true, offers };
  };
  const hasSignedAccount = () => Boolean(isSignedIn?.());
  const isEffectiveNameLocked = () => hasSignedAccount() && nameLocked;
  const isEffectiveClassLocked = () => hasSignedAccount() && classLocked;

  const promptLockCallsign = async () => {
    const signedIn = hasSignedAccount();
    if (signedIn && nameLocked) {
      feedback.textContent = `Player Name "${hunterName}" is permanently bound to your signed-in account.`;
      return;
    }
    const next = await slPrompt({
      tag: signedIn ? 'HUNTER REGISTRATION' : 'GUEST CALLSIGN',
      title: signedIn ? 'Register Permanent Player Name' : 'Set Guest Player Name',
      message: signedIn
        ? 'Enter the Player Name you want permanently bound to your signed-in account.'
        : 'Set your Hunter callsign for your Status Window & Association License.',
      detail: signedIn
        ? 'Account-bound Player Names lock permanently after confirmation.'
        : 'Guest mode: change anytime while signed out, or sign in to bind it permanently.',
      placeholder: 'E.G. JINWOO',
      value: hunterName === 'HUNTER' ? '' : hunterName,
      maxLength: 24,
      uppercase: true,
      hint: 'Max 24 characters · Auto-formatted UPPERCASE',
      confirmText: signedIn ? 'Continue →' : '✓ Save Callsign',
      cancelText: 'Cancel',
      tone: signedIn ? 'warn' : 'system',
    });
    if (next === null) return;
    const cleaned = next.trim().toUpperCase().slice(0, 24);
    if (!cleaned) return;
    if (signedIn) {
      const ok = await slConfirm({
        tag: 'ACCOUNT BINDING WARNING',
        title: `Bind Player Name "${cleaned}"?`,
        message: `Once bound to your signed-in account, "${cleaned}" cannot be changed later.`,
        detail: 'Your bound Player Name will be permanently engraved on your Hunter License & Status Window.',
        confirmText: `⚡ Bind "${cleaned}"`,
        cancelText: 'Go Back',
        tone: 'warn',
      });
      if (!ok) return;
      hunterName = cleaned;
      nameLocked = true;
      try {
        localStorage.setItem('gatework-hunter-name', hunterName);
        localStorage.setItem('gatework-name-locked', '1');
      } catch {}
      feedback.textContent = `Player Name "${hunterName}" permanently bound to your account.`;
    } else {
      hunterName = cleaned;
      nameLocked = false;
      try {
        localStorage.setItem('gatework-hunter-name', hunterName);
        localStorage.removeItem('gatework-name-locked');
      } catch {}
      feedback.textContent = `Guest Player Name updated to "${hunterName}" (change anytime; sign in to bind).`;
    }
    renderRankAndGoal();
    onChange?.(snapshot());
  };

  const searchWrap = element('div', 'tracker-search-wrap');
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'tracker-search';
  searchInput.placeholder = 'Locate applied or saved jobs by role, company, source, or notes…';
  searchInput.setAttribute('aria-label', 'Locate applied or saved jobs');
  searchWrap.append(searchInput);

  const sortSelect = document.createElement('select');
  sortSelect.className = 'tracker-sort-select';
  sortSelect.setAttribute('aria-label', 'Sort tracked applications');
  for (const [val, lbl] of [
    ['recent', 'Sort: Recent'],
    ['priority', 'Sort: ★ Priority first'],
    ['due', 'Sort: Follow-up due'],
    ['company', 'Sort: Company A–Z'],
  ]) {
    const opt = element('option', '', lbl);
    opt.value = val;
    sortSelect.append(opt);
  }
  sortSelect.addEventListener('change', () => {
    sortBy = sortSelect.value;
    render();
  });

  const stageBar = element('div', 'tracker-stages');
  stageBar.setAttribute('role', 'group');
  stageBar.setAttribute('aria-label', 'Filter pipeline by stage');

  const quickToggles = element('div', 'sl-quick-toggles');
  const starFilterBtn = element('button', 'tracker-stage-pill', '★ Starred');
  starFilterBtn.type = 'button';
  starFilterBtn.setAttribute('aria-pressed', 'false');
  starFilterBtn.addEventListener('click', () => {
    starredOnly = !starredOnly;
    starFilterBtn.setAttribute('aria-pressed', String(starredOnly));
    render();
  });
  const dueFilterBtn = element('button', 'tracker-stage-pill', '⚠ Due');
  dueFilterBtn.type = 'button';
  dueFilterBtn.setAttribute('aria-pressed', 'false');
  dueFilterBtn.addEventListener('click', () => {
    dueOnly = !dueOnly;
    dueFilterBtn.setAttribute('aria-pressed', String(dueOnly));
    render();
  });
  const clearClosedBtn = element('button', 'tracker-button sl-clear-closed-btn', 'Clear Closed');
  clearClosedBtn.type = 'button';
  clearClosedBtn.hidden = true;
  clearClosedBtn.addEventListener('click', async () => {
    const closedCount = entries.filter(e => e.status === 'Closed').length;
    if (!closedCount) return;
    const ok = await slConfirm({
      tag: 'QUEST LOG CLEANUP',
      title: `Purge ${closedCount} Closed Quest${closedCount === 1 ? '' : 's'}?`,
      message: `Remove ${closedCount} Closed quest${closedCount === 1 ? '' : 's'} from your Quest Log?`,
      detail: 'Your Saved, Applied, Interviewing, and Offer quests will remain untouched.',
      confirmText: '🗑 Purge Closed',
      cancelText: 'Keep Them',
      tone: 'danger',
    });
    if (!ok) return;
    entries = entries.filter(e => e.status !== 'Closed');
    render();
    recordChange(`Cleared ${closedCount} Closed quest${closedCount === 1 ? '' : 's'}.`);
  });
  const snoozeDueBtn = element('button', 'tracker-button sl-snooze-btn', '⏰ Snooze Due (+3d)');
  snoozeDueBtn.type = 'button';
  snoozeDueBtn.hidden = true;
  snoozeDueBtn.title = 'Push all overdue follow-up dates forward by +3 days';
  snoozeDueBtn.addEventListener('click', () => {
    const currentDay = today();
    const targetDate = localIsoDate(3);
    let moved = 0;
    for (const entry of entries) {
      if (entry.status !== 'Closed' && entry.followUp && entry.followUp <= currentDay) {
        entry.followUp = targetDate;
        moved += 1;
      }
    }
    if (!moved) return;
    render();
    recordChange(`Snoozed ${moved} overdue follow-up${moved === 1 ? '' : 's'} to ${targetDate}.`);
  });
  const overdueBanner = element('div', 'sl-overdue-queue');
  overdueBanner.hidden = true;
  const archiveStaleBtn = element('button', 'tracker-button', '📦 Archive Stale');
  archiveStaleBtn.type = 'button';
  archiveStaleBtn.hidden = true;
  archiveStaleBtn.title = 'Move Saved quests older than 14 days to Closed';
  archiveStaleBtn.addEventListener('click', () => {
    const cutoff = localIsoDate(-14);
    let moved = 0;
    for (const entry of entries) {
      if (entry.status === 'Saved' && entry.savedAt && entry.savedAt <= cutoff) {
        entry.status = 'Closed';
        moved += 1;
      }
    }
    if (!moved) return;
    render();
    recordChange(`Archived ${moved} stale Saved quest${moved === 1 ? '' : 's'} to Closed.`);
  });
  quickToggles.append(starFilterBtn, dueFilterBtn, snoozeDueBtn, archiveStaleBtn, clearClosedBtn);

  const toolbar = element('div', 'tracker-toolbar');
  const toolbarTop = element('div', 'sl-toolbar-top');
  toolbarTop.append(searchWrap, sortSelect);
  const toolbarFilters = element('div', 'sl-toolbar-filters');
  toolbarFilters.append(stageBar, quickToggles);
  toolbar.append(toolbarTop, toolbarFilters);

  const list = element('ul', 'tracker-list');
  list.setAttribute('aria-label', 'Tracked applications');
  const board = element('div', 'tracker-board');
  board.hidden = true;
  const outreachPane = element('div', 'tracker-outreach');
  outreachPane.hidden = true;

  const empty = element('div', 'tracker-empty');
  const emptyGate = element('div', 'sl-empty-gate');
  emptyGate.innerHTML = '<span class="sl-gate-ring"><span></span></span>';
  const emptyTitle = element('strong', 'tracker-empty-title', 'NO ACTIVE QUESTS DETECTED');
  const emptySub = element('p', 'tracker-empty-sub', 'Save or mark any job as Applied in Find jobs to awaken your Hunter Status, XP rank, and Quest Log.');
  const emptyCta = element('button', 'tracker-pill tracker-empty-cta', '⚡ Enter Live Gates');
  emptyCta.type = 'button';
  emptyCta.setAttribute('aria-pressed', 'true');
  emptyCta.addEventListener('click', () => {
    if (onBrowseJobs) onBrowseJobs();
    else document.querySelector('[data-nav-page="jobs"]')?.click();
  });
  empty.append(emptyGate, emptyTitle, emptySub, emptyCta);
  const feedback = element('p', 'tracker-feedback');
  feedback.setAttribute('role', 'status');

  const compareDialog = document.createElement('dialog');
  compareDialog.className = 'tracker-draft-dialog tracker-compare-dialog';
  compareDialog.innerHTML = `
    <div class="tracker-draft-shell">
      <div class="tracker-heading">
        <div>
          <div class="sl-modal-kicker"><span class="sl-diamond" aria-hidden="true"><span>!</span></span><span>SYSTEM TACTICAL HUD</span></div>
          <strong>GATE COMPARISON MATRIX</strong>
        </div>
        <button type="button" class="tracker-button tracker-compare-close sl-close-btn">✕ Close</button>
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
      ['Setup & Location', ...picked.map(e => {
        const loc = (e.job.location || '').trim();
        const remote = isRemoteJob(e.job);
        if (!loc) return remote ? 'Remote' : 'Onsite/Hybrid';
        if (remote && /\bremote\b/i.test(loc)) return loc;
        return `${remote ? 'Remote' : 'Onsite/Hybrid'} · ${loc}`;
      })],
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
        <div>
          <div class="sl-modal-kicker"><span class="sl-diamond" aria-hidden="true"><span>⚖</span></span><span>TREASURY EVALUATION</span></div>
          <strong>PH Offer &amp; Benefits Comparator</strong>
        </div>
        <button type="button" class="tracker-button tracker-offer-close sl-close-btn">✕ Close</button>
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
    openPhOfferComparatorModal({ notify: msg => { feedback.textContent = msg; } });
  });
  funnelRetroBtn.addEventListener('click', () => {
    const goalStats = computeWeeklyGoalAndStreak({ entries, outreach, weeklyGoal, todayStr: today() });
    const rk = computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() });
    openWeeklyRetroAndFunnelModal({
      entries,
      xp: rk.xp,
      gold: 0,
      notify: msg => { feedback.textContent = msg; },
      onFollowUp: job => onFollowUp?.(job),
    });
  });

  const draftDialog = document.createElement('dialog');
  draftDialog.className = 'tracker-draft-dialog';
  draftDialog.innerHTML = `
    <div class="tracker-draft-shell">
      <div class="tracker-heading">
        <div>
          <div class="sl-modal-kicker"><span class="sl-diamond" aria-hidden="true"><span>📜</span></span><span>FORGED QUEST ARTIFACT</span></div>
          <strong class="tracker-draft-title">Saved application draft</strong>
        </div>
        <button type="button" class="tracker-button tracker-draft-close sl-close-btn">✕ Close</button>
      </div>
      <pre class="tracker-draft-body"></pre>
    </div>`;
  document.body.append(draftDialog);
  draftDialog.querySelector('.tracker-draft-close').addEventListener('click', () => draftDialog.close());
  draftDialog.addEventListener('click', e => {
    if (e.target === draftDialog) draftDialog.close();
  });

  const statusBanner = element('div', 'sl-status-banner', '[ STATUS WINDOW · HUNTER QUEST LOG ]');
  container.classList.add('application-tracker');
  container.setAttribute('aria-labelledby', heading.id);
  container.replaceChildren(statusBanner, rankCard, pulseCard, bar, note, funnelBar, analyticsBar, toolbar, overdueBanner, list, board, outreachPane, empty, feedback);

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
          starred: Boolean(record.starred),
          extracted: Boolean(record.extracted),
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
    const cutoff = localIsoDate(-45);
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

  function buildActivityByDay() {
    const byDay = new Map();
    const bump = (day, kind) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) return;
      const cur = byDay.get(day) || { saved: 0, applied: 0, outreach: 0, total: 0 };
      cur[kind] += 1;
      cur.total += 1;
      byDay.set(day, cur);
    };
    for (const e of entries) {
      if (e.appliedAt) bump(e.appliedAt, 'applied');
      else if (e.savedAt) bump(e.savedAt, 'saved');
    }
    for (const o of outreach) {
      if (o.date) bump(o.date, 'outreach');
    }
    return byDay;
  }

  function renderPulseCalendar() {
    const byDay = buildActivityByDay();
    const now = new Date();
    const todayIso = today();
    const monthShort = new Intl.DateTimeFormat('en-US', { month: 'short' });
    const monthLong = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
    const fullDateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const toIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const thisYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    let thisMonthCount = 0;
    let bestDayCount = 0;
    for (const [day, stats] of byDay.entries()) {
      if (day.startsWith(thisYm)) thisMonthCount += stats.total;
      if (stats.total > bestDayCount) bestDayCount = stats.total;
    }

    const head = element('div', 'pulse-head');
    const titleWrap = element('div', 'pulse-title-wrap');
    titleWrap.append(
      element('strong', 'pulse-title', 'DUNGEON CLEAR LOG · ACTIVITY CALENDAR'),
      element('span', 'pulse-sub', `${byDay.size} active day${byDay.size === 1 ? '' : 's'} · ${thisMonthCount} this month${bestDayCount ? ` · Peak day: ${bestDayCount}` : ''}`)
    );

    const headControls = element('div', 'pulse-controls');
    const heatmapBtn = element('button', 'pulse-mode-btn', 'Year Heatmap');
    heatmapBtn.type = 'button';
    heatmapBtn.setAttribute('aria-pressed', String(pulseMode === 'heatmap'));
    heatmapBtn.addEventListener('click', () => {
      pulseMode = 'heatmap';
      renderPulseCalendar();
    });
    const monthBtn = element('button', 'pulse-mode-btn', 'Month view');
    monthBtn.type = 'button';
    monthBtn.setAttribute('aria-pressed', String(pulseMode === 'month'));
    monthBtn.addEventListener('click', () => {
      pulseMode = 'month';
      renderPulseCalendar();
    });
    const collapseBtn = element('button', 'pulse-mode-btn', pulseCollapsed ? '▸ Expand' : '▾ Collapse');
    collapseBtn.type = 'button';
    collapseBtn.setAttribute('aria-expanded', String(!pulseCollapsed));
    collapseBtn.addEventListener('click', () => {
      pulseCollapsed = !pulseCollapsed;
      try { localStorage.setItem('gatework-pulse-collapsed', pulseCollapsed ? '1' : '0'); } catch {}
      renderPulseCalendar();
    });
    headControls.append(heatmapBtn, monthBtn, collapseBtn);
    if (activeDateFilter) {
      const clearDateBtn = element('button', 'pulse-mode-btn is-filter', `${activeDateFilter} ×`);
      clearDateBtn.type = 'button';
      clearDateBtn.addEventListener('click', () => {
        activeDateFilter = '';
        render();
      });
      headControls.append(clearDateBtn);
    }
    head.append(titleWrap, headControls);

    if (pulseCollapsed) {
      pulseCard.classList.add('is-collapsed');
      pulseCard.replaceChildren(head);
      return;
    }
    pulseCard.classList.remove('is-collapsed');
    const body = element('div', 'pulse-body');

    if (pulseMode === 'heatmap') {
      const weeksCount = 52;
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endSunday = new Date(end);
      endSunday.setDate(end.getDate() - end.getDay());
      const start = new Date(endSunday);
      start.setDate(endSunday.getDate() - (weeksCount - 1) * 7);

      const scrollWrap = element('div', 'pulse-heatmap-scroll');
      const monthRow = element('div', 'pulse-month-labels');
      monthRow.append(element('span', 'pulse-day-gutter', ''));

      const matrixWrap = element('div', 'pulse-matrix-wrap');
      const dayLabels = element('div', 'pulse-day-labels');
      for (const lbl of ['', 'Mon', '', 'Wed', '', 'Fri', '']) {
        dayLabels.append(element('span', '', lbl));
      }
      const cols = element('div', 'pulse-weeks');

      let lastMonth = -1;
      let lastLabelWeek = -3;
      for (let w = 0; w < weeksCount; w++) {
        const col = element('div', 'pulse-week-col');
        const weekStart = new Date(start);
        weekStart.setDate(start.getDate() + w * 7);
        const mLbl = element('span', 'pulse-m-lbl', '');
        const nextWeekStart = new Date(start);
        nextWeekStart.setDate(start.getDate() + (w + 1) * 7);
        const skipFirstPartial = w === 0 && nextWeekStart.getMonth() !== weekStart.getMonth();
        if (!skipFirstPartial && weekStart.getMonth() !== lastMonth && w - lastLabelWeek >= 2) {
          mLbl.textContent = monthShort.format(weekStart);
          lastMonth = weekStart.getMonth();
          lastLabelWeek = w;
        } else if (weekStart.getMonth() !== lastMonth) {
          lastMonth = weekStart.getMonth();
        }
        monthRow.append(mLbl);

        for (let dow = 0; dow < 7; dow++) {
          const d = new Date(start);
          d.setDate(start.getDate() + w * 7 + dow);
          const iso = toIso(d);
          const isFuture = d > end;
          const stats = byDay.get(iso);
          const total = stats?.total || 0;
          const lvl = isFuture ? -1 : total === 0 ? 0 : total === 1 ? 1 : total <= 3 ? 2 : total <= 5 ? 3 : 4;
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = `pulse-cell lvl-${lvl < 0 ? 'future' : lvl}${iso === todayIso ? ' is-today' : ''}${iso === activeDateFilter ? ' is-active' : ''}`;
          if (isFuture) {
            cell.disabled = true;
          } else {
            const detail = stats
              ? [stats.applied ? `${stats.applied} applied` : '', stats.saved ? `${stats.saved} saved` : '', stats.outreach ? `${stats.outreach} outreach` : ''].filter(Boolean).join(' · ')
              : 'No activity';
            cell.title = `${fullDateFmt.format(d)} — ${detail}`;
            cell.setAttribute('aria-label', cell.title);
            cell.addEventListener('click', () => {
              activeDateFilter = activeDateFilter === iso ? '' : iso;
              render();
            });
          }
          col.append(cell);
        }
        cols.append(col);
      }
      matrixWrap.append(dayLabels, cols);
      scrollWrap.append(monthRow, matrixWrap);
      body.append(scrollWrap);
    } else {
      const targetMonth = new Date(now.getFullYear(), now.getMonth() + pulseMonthOffset, 1);
      const yNum = targetMonth.getFullYear();
      const mNum = targetMonth.getMonth();
      const daysInMonth = new Date(yNum, mNum + 1, 0).getDate();

      const nav = element('div', 'pulse-month-nav');
      const prevBtn = element('button', 'pulse-mode-btn', '‹ Prev');
      prevBtn.type = 'button';
      prevBtn.addEventListener('click', () => {
        pulseMonthOffset -= 1;
        renderPulseCalendar();
      });
      const nextBtn = element('button', 'pulse-mode-btn', 'Next ›');
      nextBtn.type = 'button';
      nextBtn.disabled = pulseMonthOffset >= 0;
      nextBtn.addEventListener('click', () => {
        if (pulseMonthOffset < 0) {
          pulseMonthOffset += 1;
          renderPulseCalendar();
        }
      });
      nav.append(prevBtn, element('strong', 'pulse-month-heading', monthLong.format(targetMonth)), nextBtn);

      const cal = element('div', 'pulse-cal-grid');
      for (const wd of ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']) {
        cal.append(element('span', 'pulse-wd', wd));
      }
      for (let pad = 0; pad < targetMonth.getDay(); pad++) {
        cal.append(element('span', 'pulse-cal-pad', ''));
      }
      for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(yNum, mNum, day);
        const iso = toIso(d);
        const stats = byDay.get(iso);
        const total = stats?.total || 0;
        const lvl = total === 0 ? 0 : total === 1 ? 1 : total <= 3 ? 2 : 3;
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = `pulse-cal-tile lvl-${lvl}${iso === todayIso ? ' is-today' : ''}${iso === activeDateFilter ? ' is-active' : ''}`;
        tile.append(element('span', 'pulse-cal-num', String(day)));
        if (total > 0) {
          tile.append(element('span', 'pulse-cal-badge', `${total}`));
        }
        const detail = stats
          ? [stats.applied ? `${stats.applied} applied` : '', stats.saved ? `${stats.saved} saved` : '', stats.outreach ? `${stats.outreach} outreach` : ''].filter(Boolean).join(' · ')
          : 'No activity';
        tile.title = `${fullDateFmt.format(d)} — ${detail}`;
        tile.addEventListener('click', () => {
          activeDateFilter = activeDateFilter === iso ? '' : iso;
          render();
        });
        cal.append(tile);
      }
      body.append(nav, cal);
    }

    const legend = element('div', 'pulse-legend');
    legend.append(
      element('span', '', 'Click any day to filter · Less'),
      element('span', 'pulse-cell lvl-0', ''),
      element('span', 'pulse-cell lvl-1', ''),
      element('span', 'pulse-cell lvl-2', ''),
      element('span', 'pulse-cell lvl-3', ''),
      element('span', 'pulse-cell lvl-4', ''),
      element('span', '', 'More')
    );

    pulseCard.replaceChildren(head, body, legend);
  }

  function renderAnalytics() {
    const appliedEntries = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status));
    if (!appliedEntries.length) {
      analyticsBar.hidden = true;
      return;
    }
    const weekAgo = localIsoDate(-7);
    const thisWeek = appliedEntries.filter(e => e.appliedAt && e.appliedAt >= weekAgo).length;
    const responses = entries.filter(e => e.status === 'Interviewing' || e.status === 'Offer').length;
    const rate = Math.round((responses / appliedEntries.length) * 100);
    const dueCount = countsByStage().due;
    const sourceStats = new Map();
    for (const e of appliedEntries) {
      const src = e.job.source || 'Other';
      const cur = sourceStats.get(src) || { applied: 0, replies: 0 };
      cur.applied += 1;
      if (e.status === 'Interviewing' || e.status === 'Offer') cur.replies += 1;
      sourceStats.set(src, cur);
    }
    const rankedSources = [...sourceStats.entries()]
      .map(([src, s]) => ({ src, applied: s.applied, replies: s.replies, cbRate: Math.round((s.replies / s.applied) * 100) }))
      .sort((a, b) => b.cbRate - a.cbRate || b.applied - a.applied);
    const topSource = [...sourceStats.entries()].sort((a, b) => b[1].applied - a[1].applied)[0]?.[0] || '—';
    const bestBoard = rankedSources.find(s => s.replies > 0);

    analyticsBar.hidden = false;
    analyticsBar.replaceChildren(
      element('span', 'tracker-stat', `Applied: ${appliedEntries.length}`),
      element('span', 'tracker-stat', `This week: ${thisWeek}`),
      element('span', 'tracker-stat', `Interview rate: ${rate}%`),
      element('span', 'tracker-stat', `Top source: ${topSource}`),
      ...(bestBoard ? [element('span', 'tracker-stat', `Best callback: ${bestBoard.src} (${bestBoard.cbRate}% · ${bestBoard.replies}/${bestBoard.applied})`)] : []),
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
    const goalStats = computeWeeklyGoalAndStreak({ entries, outreach, weeklyGoal, todayStr: today() });
    const gearBonuses = getGearBonuses?.() || { xpBonusPct: 0, goldBonusPct: 0, fatigueReductionPct: 0, powerScore: 0 };
    const preGearRank = computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() });
    const gearXpBonus = gearBonuses.xpBonusPct > 0 ? Math.round(preGearRank.xp * (gearBonuses.xpBonusPct / 100)) : 0;
    const baseRankStats = gearXpBonus > 0
      ? computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() + gearXpBonus })
      : preGearRank;
    const stageVis = resolveActiveStageVisual();
    const classRanks = resolveStageRanks(stageVis);
    const curRankIdx = Math.max(0, RANKS.findIndex(r => r.name === baseRankStats.rank.name));
    const classRank = classRanks[curRankIdx] || baseRankStats.rank;
    const classNextRank = classRanks[curRankIdx + 1] || null;
    const rankStats = { ...baseRankStats, rank: classRank, nextRank: classNextRank };
    const classProfile = CLASS_PROFILES[hunterClass] || CLASS_PROFILES.ASSASSIN;
    const rosterMeta = resolveStageRoster(stageVis);
    rankCard.style.setProperty('--class-color', stageVis.color || classProfile.color);
    const guildInfo = getEffectiveGuild();

    const baseClass = getBaseClass(hunterClass);
    rankCard.dataset.baseClass = baseClass;
    const evolvedNow = stageVis.isEvolved;
    const mythicForm = stageVis.isMythic ? { name: stageVis.name, crest: stageVis.crest, color: stageVis.color } : null;
    const crestColor = stageVis.color || classProfile.color || rankStats.rank.color || '#38bdf8';

    const left = element('div', 'tracker-rank-col');
    const crest = document.createElement('button');
    crest.type = 'button';
    crest.className = `tracker-rank-crest${stageVis.isMythic ? ' is-mythic' : stageVis.isEvolved ? ' is-evolved' : ''}`;
    crest.style.setProperty('--crest-color', crestColor);
    crest.title = `${stageVis.stageShort} · ${stageVis.name} [${rankStats.rank.grade || 'E'}] — Click to inspect Hunter License`;
    crest.innerHTML = `${renderClassArtHtml(stageVis.name || hunterClass, {
      size: 'fill',
      preferHero: true,
      baseClass,
      stage: stageVis.stage,
      stage2Stat: classHistory.stage2Stat || '',
      stage3Stat: classHistory.stage3Stat || '',
      primaryColor: crestColor,
    })}<span class="sl-crest-grade">${rankStats.rank.grade || 'E'}</span>`;
    crest.addEventListener('click', () => onOpenLicense?.(buildHunterProfilePayload()));
    const rankInfo = element('div', 'tracker-rank-info');
    const rankHead = element('div', 'tracker-rank-head');
    const hunterLevel = xpToLevel(rankStats.xp);
    const isTopTier = ['S', 'NAT', 'MON'].includes(rankStats.rank.grade) || stageVis.isMonarch;
    const gradeEl = element('span', `sl-hunter-grade${isTopTier ? ' is-monarch' : ''}`, `LV.${hunterLevel} · ${rankStats.rank.grade || 'E'}`);
    const rankBadgeEl = element('span', 'tracker-rank-badge', rankStats.rank.slTitle || rankStats.rank.name);
    const isDarkSlateRank = (rankStats.rank.grade || 'E') === 'E' || rankStats.rank.color === '#64748b';
    rankBadgeEl.style.background = isDarkSlateRank ? '#1e293b' : rankStats.rank.color;
    rankBadgeEl.style.color = isDarkSlateRank ? '#f1f5f9' : '#030712';
    if (isDarkSlateRank) rankBadgeEl.style.border = '1px solid #64748b';

    const signedIn = hasSignedAccount();
    const nameBound = isEffectiveNameLocked();
    const classBound = isEffectiveClassLocked();

    const sysHeader = element('div', 'sl-sys-titlebar');
    const setResActive = Boolean(gearBonuses?.setBonus?.active);
    rankCard.classList.toggle('has-set-resonance', setResActive);
    sysHeader.innerHTML = `<span class="sl-sys-line"></span><span class="sl-sys-title">[ STATUS · ステータス ]${setResActive ? ` <em class="sl-set-res-chip">👑 ${gearBonuses.setBonus.name} (3/3)</em>` : ''}</span><span class="sl-sys-line"></span>`;

    const idGrid = element('div', 'sl-sys-id-grid');
    const makeIdCell = (lbl, ctrl) => {
      const cell = element('div', 'sl-sys-id-cell');
      cell.append(element('span', 'sl-sys-id-lbl', lbl), ctrl);
      return cell;
    };

    const nameBtn = element(
      'button',
      `sl-callsign-btn${nameBound ? ' is-locked' : ''}`,
      nameBound ? `${hunterName} 🔒` : signedIn ? `${hunterName} (BIND ✎)` : `${hunterName} ✎`
    );
    nameBtn.type = 'button';
    nameBtn.title = nameBound
      ? 'Player Name bound to your signed-in account'
      : signedIn
        ? 'Register & bind your permanent Player Name to this account'
        : 'Guest mode: change Player Name anytime (sign in to bind)';
    nameBtn.addEventListener('click', promptLockCallsign);

    rankCard.classList.toggle('is-mythic-card', stageVis.isMythic);
    if (stageVis.color) rankCard.style.setProperty('--class-color', stageVis.color);
    const activeCrest = stageVis.crest || classProfile.crest;
    const classDisplay = stageVis.stage >= 5
      ? `${stageVis.name} [MYTHIC]`
      : stageVis.stage >= 2
        ? `${baseClass} ▸ ${stageVis.name} [STG ${stageVis.stage}]`
        : baseClass;
    const classBtn = element(
      'button',
      `sl-class-btn${classBound ? ' is-locked' : ''}${stageVis.isEvolved ? ' is-evolved' : ''}${stageVis.isMythic ? ' is-mythic' : ''}`,
      classBound ? `${activeCrest} ${classDisplay} 🔒` : signedIn ? `${activeCrest} ${classDisplay} (BIND ✎)` : `${activeCrest} ${classDisplay} ✎`
    );
    classBtn.type = 'button';
    classBtn.title = classBound
      ? `${stageVis.stageShort} · ${stageVis.name} (Base Class ${baseClass} bound to your account)`
      : signedIn
        ? 'Choose & permanently bind your Base Hunter Class to this account'
        : 'Guest mode: switch Base Class anytime (sign in to bind)';
    classBtn.addEventListener('click', () => {
      if (isEffectiveClassLocked()) {
        if (classStage < 5) {
          onOpenEvolve?.(buildEvolutionPayload());
          return;
        }
        feedback.textContent = `Your Mythic Class (${stageVis.name}) is bound to your signed-in account.`;
        return;
      }
      onChooseClass?.(hunterClass);
    });

    const guildBtn = element('button', `sl-guild-btn${guildInfo.unlocked ? ' is-unlocked' : ' is-locked'}`, guildInfo.unlocked ? `🛡 ${guildInfo.name}` : 'SOLO HUNTER 🔒');
    guildBtn.type = 'button';
    guildBtn.title = guildInfo.unlocked
      ? `Employer Guild unlocked from your Offer!${guildInfo.offers.length > 1 ? ' Click to switch Offer company.' : ''}`
      : 'Land a job (move a role to Offer stage) to join that company as your Guild!';
    guildBtn.addEventListener('click', () => {
      if (!guildInfo.unlocked) {
        feedback.textContent = 'Guild locked: land a job (Offer stage) in your Pipeline to join that company as your Guild!';
        return;
      }
      if (guildInfo.offers.length === 1) {
        feedback.textContent = `Active Employer Guild: ${guildInfo.name} (unlocked from your Offer).`;
        return;
      }
      const curIdx = guildInfo.offers.findIndex(c => c.toUpperCase() === guildInfo.name);
      const nextCo = guildInfo.offers[(curIdx + 1) % guildInfo.offers.length];
      hunterGuild = nextCo.slice(0, 32);
      try { localStorage.setItem('gatework-hunter-guild', hunterGuild); } catch {}
      feedback.textContent = `Switched active Employer Guild to ${hunterGuild.toUpperCase()}.`;
      renderRankAndGoal();
    });

    const licenseBtn = element('button', 'sl-license-btn', '🪪 License');
    licenseBtn.type = 'button';
    licenseBtn.title = 'Inspect your Holographic Hunter Association License (l)';
    licenseBtn.addEventListener('click', () => onOpenLicense?.(buildHunterProfilePayload()));

    const appliedPre = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
    const interviewPre = entries.filter(e => e.status === 'Interviewing' || e.status === 'Offer').length;
    const offerPre = entries.filter(e => e.status === 'Offer').length;
    const titlesPre = resolveStageTitles({
      entriesCount: entries.length,
      appliedCount: appliedPre,
      interviewCount: interviewPre,
      offerCount: offerPre,
      streakDays: goalStats.streakDays,
    }, stageVis);
    const unlockedTitleCount = titlesPre.filter(t => t.unlocked).length;
    const ladderBtn = element('button', 'sl-ladder-btn', `📜 Ladder · ${unlockedTitleCount}/${titlesPre.length}`);
    ladderBtn.type = 'button';
    ladderBtn.title = `Inspect ${stageVis.name} 12-Tier Awakening Ladder & 7 Class Titles`;
    ladderBtn.addEventListener('click', () => onOpenProgression?.(buildProgressionPayload()));

    idGrid.append(
      makeIdCell('NAME', nameBtn),
      makeIdCell('JOB', classBtn),
      makeIdCell('TITLE', rankBadgeEl),
      makeIdCell('GUILD', guildBtn)
    );

    const sysDock = element('div', 'sl-sys-dock');
    sysDock.append(licenseBtn, ladderBtn);
    if (onOpenOrb) {
      const orbBtn = element('button', 'sl-quick-mod-btn', '🔮 Orb');
      orbBtn.type = 'button';
      orbBtn.title = 'Hunter Association Mana Measurement Crystal Orb';
      orbBtn.addEventListener('click', () => onOpenOrb());
      sysDock.append(orbBtn);
    }
    if (onOpenGear) {
      const gearBtn = element('button', 'sl-quick-mod-btn', `🗡️ Gear${gearBonuses.xpBonusPct ? ` (+${gearBonuses.xpBonusPct}%XP)` : ''}`);
      gearBtn.type = 'button';
      gearBtn.title = 'Class-Restricted Weapons, Armor & Relics Arsenal';
      gearBtn.addEventListener('click', () => onOpenGear());
      sysDock.append(gearBtn);
    }
    if (onOpenSkills) {
      const skillsBtn = element('button', 'sl-quick-mod-btn', '⚡ Skills');
      skillsBtn.type = 'button';
      skillsBtn.title = 'Active Hunter Skills & Class Signature Abilities';
      skillsBtn.addEventListener('click', () => onOpenSkills());
      sysDock.append(skillsBtn);
    }
    if (onOpenKeys) {
      const keysBtn = element('button', 'sl-quick-mod-btn', '🔑 Keys');
      keysBtn.type = 'button';
      keysBtn.title = 'Dungeon Keys & Secret Instant Dungeons';
      keysBtn.addEventListener('click', () => onOpenKeys());
      sysDock.append(keysBtn);
    }
    for (const [label, domId, tip] of [
      ['🔨 Anvil', 'sl-anvil-btn', 'Blacksmith Rune Anvil (+1..+5 Gear & Weapon Runes)'],
      ['🪙 Shop', 'sl-shop-btn', 'System Shop & Hunter Gold Inventory'],
      ['🏅 Titles', 'sl-titles-btn', '25 Hunter Titles Codex & 5-Stage Constellation'],
      ['🏰 Tower', 'sl-tower-btn', 'Demon Castle 100-Floor Career Tower'],
      ['🏆 Rankings', 'sl-ranks-btn', 'Hunters Association Global & Guild Rankings'],
    ]) {
      const extraBtn = element('button', 'sl-quick-mod-btn', label);
      extraBtn.type = 'button';
      extraBtn.title = tip;
      extraBtn.addEventListener('click', () => document.getElementById(domId)?.click());
      sysDock.append(extraBtn);
    }

    rankHead.append(
      gradeEl,
      element('strong', 'tracker-xp-num', `${rankStats.xp} XP`),
      element('span', 'tracker-xp-next', rankStats.nextRank ? `${rankStats.remainingXp} XP → ${rankStats.nextRank.slTitle || rankStats.nextRank.name}` : 'MAX AWAKENING!')
    );
    const rankBar = element('div', 'tracker-xp-bar');
    const rankFill = element('div', 'tracker-xp-fill');
    rankFill.style.width = `${Math.max(4, rankStats.pct)}%`;
    rankFill.style.background = rankStats.rank.color;
    rankBar.append(rankFill);

    const appliedCount = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
    const interviewCount = entries.filter(e => e.status === 'Interviewing' || e.status === 'Offer').length;
    const offerCount = entries.filter(e => e.status === 'Offer').length;
    const intStat = appliedCount ? Math.round((interviewCount / appliedCount) * 100) : 0;
    const totalStatPts = Math.max(0, (hunterLevel - 1) * 2);
    const spentStatPts = Object.values(statAlloc).reduce((a, b) => a + b, 0);
    const availStatPts = Math.max(0, totalStatPts - spentStatPts);

    const statsList = [
      ['STR', 'Applied', appliedCount * 5 + 10 + statAlloc.STR, Math.min(100, 18 + appliedCount * 8 + statAlloc.STR * 4)],
      ['AGI', 'Streak', goalStats.streakDays * 10 + 10 + statAlloc.AGI, Math.min(100, 18 + goalStats.streakDays * 14 + statAlloc.AGI * 4)],
      ['INT', 'Precision', intStat + 10 + statAlloc.INT, Math.min(100, 18 + intStat + statAlloc.INT * 4)],
      ['PER', 'Outreach', outreach.length * 8 + 10 + statAlloc.PER, Math.min(100, 18 + outreach.length * 10 + statAlloc.PER * 4)],
      ['VIT', 'Quests', entries.length * 4 + 10 + statAlloc.VIT, Math.min(100, 18 + entries.length * 6 + statAlloc.VIT * 4)],
    ];
    if (lastHunterLevel !== null && hunterLevel > lastHunterLevel) {
      onLevelUp?.(hunterLevel, rankStats.rank.slTitle || rankStats.rank.grade);
    }
    lastHunterLevel = hunterLevel;

    // Canonical Solo Leveling HP, MP & Fatigue Bars (real gameplay debuffs at <=40% HP & 100% Fatigue)
    const bonuses = rankStats.statBonuses || computeStatBonuses(statAlloc);
    const vitalsCfg = getVitalsState?.() || { penaltyActive: false, restored: false };
    rankCard.classList.toggle('is-penalty-active', Boolean(vitalsCfg.penaltyActive));
    const dueNow = countsByStage().due;
    const effectiveDue = Math.max(0, dueNow - bonuses.hpShield);
    const hpPct = Math.max(20, 100 - effectiveDue * 14);
    const mpBase = Math.min(45, 15 + Math.max(0, hunterLevel - 1) * 2 + (statAlloc.INT || 0) * 3);
    const mpPct = Math.min(100, Math.max(mpBase, Math.round((goalStats.thisWeekCount / Math.max(1, weeklyGoal)) * 85) + mpBase));
    const todayActions = entries.filter(e => e.appliedAt === today() || e.savedAt === today()).length + outreach.filter(o => o.date === today()).length;
    const rawFatigue = todayActions * bonuses.fatiguePerAction;
    const fatiguePct = Math.min(100, Math.max(0, Math.round(rawFatigue * (1 - Math.min(60, gearBonuses.fatigueReductionPct || 0) / 100))));
    lastVitals = { hpPct, mpPct, fatiguePct };
    const hpCritical = hpPct <= 40;
    const fatigueExhausted = fatiguePct >= 100 && !vitalsCfg.restored;
    const vitalsBar = element('div', 'sl-vitals-bar');
    vitalsBar.innerHTML = `
      <div class="sl-vital-item is-hp${hpCritical ? ' is-critical' : ''}" title="${hpCritical ? 'CRITICAL HP (<=40%): Bonus XP & Gold halved! Clear/Snooze overdue follow-ups or allocate VIT.' : bonuses.hpShield ? `VIT Shield: ${bonuses.hpShield} overdue alert(s) absorbed` : 'Overdue follow-ups lower HP (-14% each; <=40% halves bonus XP/Gold). Allocate VIT to shield!'}">
        <span>HP <b>${hpPct}%</b>${hpCritical ? '<small class="sl-vital-warn">⚠ -50% XP/G</small>' : bonuses.hpShield ? `<small class="sl-vital-shield">🛡${bonuses.hpShield}</small>` : ''}</span>
        <div class="sl-vital-track"><div class="sl-vital-fill" style="width:${hpPct}%"></div></div>
      </div>
      <div class="sl-vital-item is-mp" title="MP fuels Active Skills (15% Shared · 25% Class Skills). Increase MP by completing Weekly Quests!">
        <span>MP <b>${mpPct}%</b></span>
        <div class="sl-vital-track"><div class="sl-vital-fill" style="width:${mpPct}%"></div></div>
      </div>
      <div class="sl-vital-fatigue${fatigueExhausted ? ' is-exhausted' : vitalsCfg.restored ? ' is-restored' : ''}" title="${fatigueExhausted ? 'EXHAUSTED (100%): Bonus XP & Gold halved until midnight PHT or Healer/Tank skill!' : vitalsCfg.restored ? 'RESTORED: Fatigue debuff negated by active skill!' : `${bonuses.fatiguePerAction}% fatigue per today action (100% halves bonus XP/Gold)`}">FATIGUE: <b>${fatiguePct}%</b>${fatigueExhausted ? ' <small>⚠ -50% XP/G</small>' : vitalsCfg.restored ? ' <small>✦ RESTORED</small>' : ''}</div>
    `;

    const stageStatCap = getStageStatCap(classStage);
    const statMatrixWrap = element('div', 'sl-stat-matrix-wrap');
    const statPtsBar = element('div', 'sl-stat-pts-bar');
    const ptsLeft = element('div', 'sl-stat-pts-left');
    const ptsLbl = element('span', `sl-stat-pts-lbl${availStatPts > 0 ? ' is-available' : ''}`, `ABILITY POINTS: ${availStatPts} · CAP ${stageStatCap}/STAT`);
    const bindPill = element(
      'button',
      `sl-bind-pill${signedIn ? ' is-bound' : ''}`,
      signedIn ? '☁ ACCOUNT BOUND' : 'GUEST · SIGN IN TO BIND'
    );
    bindPill.type = 'button';
    bindPill.title = signedIn
      ? 'Class, Player, and Ability Stats are bound & synced to your signed-in account (click to inspect account)'
      : 'Guest mode: switch Class & Player anytime — click to sign in and bind them to an account';
    bindPill.addEventListener('click', () => onRequestSignIn?.());
    ptsLeft.append(ptsLbl, bindPill);
    statPtsBar.append(ptsLeft);
    const liveAvailPts = () => Math.max(0, totalStatPts - Object.values(statAlloc).reduce((a, b) => a + b, 0));
    const confirmStatLock = async desc => {
      try {
        if (sessionStorage.getItem('gatework-stat-lock-ack') === '1') return true;
      } catch {}
      const ok = await slConfirm({
        tone: 'danger',
        tag: 'SYSTEM WARNING · PERMANENT LOCK',
        title: 'PERMANENT ABILITY ALLOCATION',
        message: `Once you put Ability Points into ${desc}, they are PERMANENTLY LOCKED and you will NEVER get them back (no refund or reset).`,
        detail: '🔒 IRREVERSIBLE HUNTER BINDING · Proceed with permanent allocation?',
        confirmText: `⚡ Lock ${desc}`,
        cancelText: 'Cancel',
      });
      if (ok) {
        try { sessionStorage.setItem('gatework-stat-lock-ack', '1'); } catch {}
      }
      return ok;
    };

    const ptsActions = element('div', 'sl-stat-pts-actions');
    const lockNote = element('span', 'sl-stat-lock-badge', '🔒 PERMANENT · NO REFUND');
    lockNote.title = 'Once Ability Points are allocated, they are permanently locked and cannot be refunded or reset.';
    ptsActions.append(lockNote);
    const hasRoomUnderCap = STAT_KEYS.some(k => (statAlloc[k] || 0) < stageStatCap);
    if (availStatPts > 0 && hasRoomUnderCap) {
      const autoBtn = element('button', 'sl-stat-auto-btn', '⚡ Auto-Build');
      autoBtn.type = 'button';
      autoBtn.title = `Permanently auto-allocate points tuned for ${stageVis.name} (capped at ${stageStatCap}/stat — no refund)`;
      autoBtn.addEventListener('click', async () => {
        if (liveAvailPts() <= 0) return;
        if (!(await confirmStatLock(`${stageVis.name} Auto-Build`))) return;
        const remaining = liveAvailPts();
        if (remaining <= 0) return;
        const beforeSum = Object.values(statAlloc).reduce((a, b) => a + b, 0);
        statAlloc = allocateClassBuild(hunterClass, remaining, statAlloc, stageStatCap);
        const afterSum = Object.values(statAlloc).reduce((a, b) => a + b, 0);
        const spent = Math.max(0, afterSum - beforeSum);
        if (spent <= 0) return;
        flashStatKey = 'ALL';
        saveStatAlloc();
        renderRankAndGoal();
        onStatChange?.({ action: 'auto', stat: stageVis.name, amount: spent, statAlloc: { ...statAlloc } });
        onChange?.(snapshot());
      });
      ptsActions.append(autoBtn);
    }
    statPtsBar.append(ptsActions);

    const statInspector = element('div', 'sl-stat-inspector');
    const updateInspector = () => {
      const meta = STAT_META[selectedStatKey] || STAT_META.STR;
      const alloc = statAlloc[selectedStatKey] || 0;
      const entry = statsList.find(s => s[0] === selectedStatKey) || statsList[0];
      const baseVal = entry[2] - alloc;
      statInspector.replaceChildren(
        element('span', 'sl-stat-insp-name', `${selectedStatKey} · ${meta.name}`),
        element('span', 'sl-stat-insp-formula', `Base ${baseVal} (${meta.source})${alloc ? ` + ${alloc} alloc` : ''}`),
        element('span', 'sl-stat-insp-perk', `${meta.describe(alloc)} · ${meta.nextHint(alloc)}`)
      );
    };

    const statMatrix = element('div', 'sl-stat-list');
    for (const [abbr, label, val] of statsList) {
      const alloc = statAlloc[abbr] || 0;
      const meta = STAT_META[abbr];
      const isSelected = selectedStatKey === abbr;
      const isFlash = flashStatKey === abbr || flashStatKey === 'ALL';
      const cell = element('div', `sl-stat-row${isSelected ? ' is-selected' : ''}${isFlash ? ' is-flash' : ''}`);
      cell.tabIndex = 0;
      cell.title = `${meta.name} (${label}${alloc ? `, +${alloc} allocated` : ''}) — ${meta.describe(alloc)}`;
      cell.addEventListener('click', e => {
        if (e.target.closest('button')) return;
        selectedStatKey = abbr;
        flashStatKey = '';
        renderRankAndGoal();
      });
      cell.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectedStatKey = abbr;
          flashStatKey = '';
          renderRankAndGoal();
        }
      });

      const isCapped = alloc >= stageStatCap;
      const nameWrap = element('div', 'sl-stat-row-name');
      nameWrap.append(
        element('span', 'sl-stat-k', abbr),
        element('strong', 'sl-stat-v', String(val))
      );

      const allocEl = element(
        'span',
        `sl-stat-alloc${isCapped ? ' is-capped' : ''}`,
        isCapped ? `✓ ${alloc}/${stageStatCap}` : `${alloc}/${stageStatCap}`
      );

      const ctrls = element('div', 'sl-stat-ctrls');

      const room = Math.max(0, stageStatCap - alloc);
      const canAdd = availStatPts > 0 && room > 0;
      const plusBtn = element('button', 'sl-stat-step sl-stat-plus', '+');
      plusBtn.type = 'button';
      plusBtn.disabled = !canAdd;
      plusBtn.title = room <= 0
        ? `Stage ${classStage} cap reached (${stageStatCap}/${stageStatCap}) — evolve to raise cap!`
        : availStatPts > 0
          ? `Permanently allocate +1 Ability Point to ${abbr} (${alloc}/${stageStatCap} — cannot be refunded)`
          : 'Earn more XP to level up for Ability Points';
      plusBtn.setAttribute('aria-label', `Add point to ${abbr}`);
      plusBtn.addEventListener('click', async () => {
        const curRoom = Math.max(0, stageStatCap - (statAlloc[abbr] || 0));
        if (liveAvailPts() <= 0 || curRoom <= 0) return;
        if (!(await confirmStatLock(`+1 ${abbr}`))) return;
        const nextRoom = Math.max(0, stageStatCap - (statAlloc[abbr] || 0));
        if (liveAvailPts() <= 0 || nextRoom <= 0) return;
        selectedStatKey = abbr;
        statAlloc[abbr] = Math.min(stageStatCap, (statAlloc[abbr] || 0) + 1);
        flashStatKey = abbr;
        saveStatAlloc();
        renderRankAndGoal();
        onStatChange?.({ action: 'spend', stat: abbr, amount: 1, value: val + 1, statAlloc: { ...statAlloc } });
        onChange?.(snapshot());
      });

      const bulkDelta = Math.min(5, availStatPts, room);
      const plusFiveBtn = element('button', 'sl-stat-step sl-stat-plus5', bulkDelta > 0 && bulkDelta < 5 ? `+${bulkDelta}` : '+5');
      plusFiveBtn.type = 'button';
      plusFiveBtn.disabled = bulkDelta <= 0;
      plusFiveBtn.title = room <= 0
        ? `Maxed at ${stageStatCap}/${stageStatCap} for Stage ${classStage} (no exceeding)`
        : bulkDelta > 0
          ? `Permanently allocate +${bulkDelta} to ${abbr} (no refund)`
          : 'Earn more XP to level up for Ability Points';
      plusFiveBtn.setAttribute('aria-label', `Add ${bulkDelta || 5} points to ${abbr}`);
      plusFiveBtn.addEventListener('click', async () => {
        const curRoom = Math.max(0, stageStatCap - (statAlloc[abbr] || 0));
        const previewAdd = Math.min(5, liveAvailPts(), curRoom);
        if (previewAdd <= 0) return;
        if (!(await confirmStatLock(`+${previewAdd} ${abbr}`))) return;
        const nextRoom = Math.max(0, stageStatCap - (statAlloc[abbr] || 0));
        const add = Math.min(5, liveAvailPts(), nextRoom);
        if (add <= 0) return;
        selectedStatKey = abbr;
        statAlloc[abbr] = Math.min(stageStatCap, (statAlloc[abbr] || 0) + add);
        flashStatKey = abbr;
        saveStatAlloc();
        renderRankAndGoal();
        onStatChange?.({ action: 'spend', stat: abbr, amount: add, value: val + add, statAlloc: { ...statAlloc } });
        onChange?.(snapshot());
      });

      ctrls.append(plusBtn, plusFiveBtn);
      cell.append(nameWrap, allocEl, ctrls);
      statMatrix.append(cell);
    }
    updateInspector();
    statMatrixWrap.append(statPtsBar, statMatrix, statInspector);
    flashStatKey = '';

    // Live 5-axis Interactive Neon Radar Pentagon SVG (smoothly morphs when stats change!)
    const radarWrap = element('div', 'sl-radar-wrap');
    radarWrap.style.setProperty('--class-color', stageVis.color || classProfile.color);
    const cx = 72;
    const cy = 72;
    const maxR = 46;
    const polar = (idx, pct) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
      const r = (maxR * pct) / 100;
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    };
    const ringPolys = [33, 66, 100]
      .map(p => {
        const pts = statsList.map((_, i) => polar(i, p).map(n => n.toFixed(1)).join(',')).join(' ');
        return `<polygon class="sl-radar-grid" points="${pts}" />`;
      })
      .join('');
    const axesLines = statsList
      .map((_, i) => {
        const [x, y] = polar(i, 100);
        return `<line class="sl-radar-axis" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" />`;
      })
      .join('');
    const nextPcts = statsList.map(s => s[3]);
    const prevPcts = Array.isArray(lastRadarPcts) && lastRadarPcts.length === 5 ? lastRadarPcts : nextPcts;
    const dataPts = nextPcts.map((pct, i) => polar(i, pct));
    const dataPoly = `<polygon class="sl-radar-shape" points="${dataPts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" />`;
    const corePulse = `<circle class="sl-radar-core-pulse" cx="${cx}" cy="${cy}" r="3.2" />`;
    const dots = dataPts
      .map(([x, y], i) => {
        const abbr = statsList[i][0];
        const active = abbr === selectedStatKey ? ' is-active' : '';
        return `<circle class="sl-radar-dot${active}" data-stat="${abbr}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${abbr === selectedStatKey ? '3.8' : '2.7'}" />`;
      })
      .join('');
    const labels = statsList
      .map((s, i) => {
        const [x, y] = polar(i, 128);
        const active = s[0] === selectedStatKey ? ' is-active' : '';
        return `<text class="sl-radar-label${active}" data-stat="${s[0]}" x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle">${s[0]}</text>`;
      })
      .join('');
    radarWrap.innerHTML = `<svg viewBox="0 0 144 144" width="144" height="144" role="img" aria-label="Hunter attribute radar chart">${ringPolys}${axesLines}${dataPoly}${corePulse}${dots}${labels}</svg>`;
    if (
      prevPcts !== nextPcts &&
      prevPcts.some((v, idx) => Math.abs(v - nextPcts[idx]) >= 0.5) &&
      document.documentElement.dataset.fx !== 'calm' &&
      typeof requestAnimationFrame === 'function'
    ) {
      cancelAnimationFrame(radarMorphRaf);
      const polyEl = radarWrap.querySelector('.sl-radar-shape');
      const dotEls = [...radarWrap.querySelectorAll('.sl-radar-dot')];
      const startAt = performance.now();
      const dur = 310;
      const morphStep = nowTs => {
        if (!polyEl?.isConnected) return;
        const t = Math.min(1, (nowTs - startAt) / dur);
        const ease = 1 - Math.pow(1 - t, 3);
        const curPts = nextPcts.map((targetPct, idx) => polar(idx, prevPcts[idx] + (targetPct - prevPcts[idx]) * ease));
        polyEl.setAttribute('points', curPts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' '));
        curPts.forEach(([x, y], idx) => {
          dotEls[idx]?.setAttribute('cx', x.toFixed(1));
          dotEls[idx]?.setAttribute('cy', y.toFixed(1));
        });
        if (t < 1) radarMorphRaf = requestAnimationFrame(morphStep);
      };
      radarMorphRaf = requestAnimationFrame(morphStep);
    }
    lastRadarPcts = nextPcts;
    radarWrap.querySelectorAll('[data-stat]').forEach(node => {
      node.addEventListener('click', () => {
        const key = node.getAttribute('data-stat');
        if (STAT_KEYS.includes(key)) {
          selectedStatKey = key;
          flashStatKey = '';
          renderRankAndGoal();
        }
      });
    });

    const statVisualRow = element('div', 'sl-stat-visual-row');
    statVisualRow.append(radarWrap, statMatrixWrap);

    // Class-Specific Unlockable Hunter Titles & Achievement Medals (transforms at EVERY stage!)
    const titlesDefs = resolveStageTitles({
      entriesCount: entries.length,
      appliedCount,
      interviewCount,
      offerCount,
      streakDays: goalStats.streakDays,
    }, stageVis);
    const titlesRow = element('div', 'sl-titles-row');
    for (const t of titlesDefs) {
      const chip = element('span', `sl-title-chip${t.unlocked ? ' is-unlocked' : ''}`, `${t.icon} ${t.name}`);
      chip.title = t.unlocked ? `UNLOCKED (${stageVis.name}) · ${t.req}` : `LOCKED (${stageVis.name}) · ${t.req}`;
      titlesRow.append(chip);
    }

    // #4 Animated Class Roster & Collectible Commander Showcase Dock (Shadow Legion ONLY for Shadow Monarch!)
    const patrolMeta = getClassPatrolMeta(stageVis.name || hunterClass);
    const summons = [
      ...entries.filter(e => e.status === 'Offer').map(e => ({ entry: e, tier: e.extracted ? rosterMeta.offerTiers[0] : rosterMeta.offerTiers[1], cls: 'is-offer', icon: e.extracted ? '⚜' : '👑' })),
      ...entries.filter(e => e.status === 'Interviewing').map(e => ({ entry: e, tier: e.extracted ? rosterMeta.interviewTiers[0] : rosterMeta.interviewTiers[1], cls: 'is-boss', icon: e.extracted ? '🔥' : '⚡' })),
      ...entries.filter(e => e.status === 'Applied').slice(0, 4).map(e => ({ entry: e, tier: rosterMeta.appliedTier, cls: 'is-shadow', icon: '◈' })),
    ].slice(0, 6);
    const extractedCount = entries.filter(e => e.extracted).length;
    const squadSynergyPct = Math.min(12, summons.length * 1 + extractedCount * 2);
    const armyWrap = element('div', 'sl-shadow-army sl-legion-dock');
    armyWrap.style.setProperty('--roster-color', rosterMeta.color);
    const armyHead = element('div', 'sl-legion-dock-head');
    armyHead.append(
      element('span', 'sl-army-label', `${rosterMeta.rosterTitle} · 軍団 (${summons.length} ${rosterMeta.unitPlural})`),
      element('span', `sl-legion-synergy-pill${squadSynergyPct > 0 ? ' is-online' : ''}`, squadSynergyPct > 0 ? `⚡ +${squadSynergyPct}% SQUAD RESONANCE` : patrolMeta.emptySynergyHint)
    );
    armyWrap.append(armyHead);
    if (summons.length) {
      const armyList = element('div', 'sl-legion-cards-grid');
      summons.forEach((s, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.style.setProperty('--unit-i', String(idx));
        const cmd = s.entry.extracted ? getCommanderGrade(stageVis.name || hunterClass, s.entry.status, idx) : null;
        btn.className = `sl-summon-pill sl-commander-card ${s.cls}${s.entry.extracted ? ' is-extracted' : ''}`;
        const displayTier = cmd ? cmd.title : s.tier;
        const gradeBadge = cmd ? cmd.rank : (s.entry.status === 'Offer' ? 'APEX' : s.entry.status === 'Interviewing' ? 'ELITE' : 'VANGUARD');
        const cmdCrestHtml = (cmd ? renderCommanderCrestHtml(displayTier, { size: 'sm' }) : '') ||
          renderClassArtHtml(stageVis.name || hunterClass, { size: 'sm', preferHero: false, baseClass, stage: stageVis.stage, primaryColor: rosterMeta.color });
        btn.title = `${displayTier} · ${s.entry.job.title} (${s.entry.status}) — Click to inspect`;
        btn.innerHTML = `
          <span class="sl-cmd-portrait">${cmdCrestHtml}<span class="sl-cmd-wisp" aria-hidden="true"></span></span>
          <span class="sl-cmd-meta">
            <small class="sl-cmd-grade">${gradeBadge}${s.entry.extracted ? ` · ${patrolMeta.extractedBadge}` : ''}</small>
            <b class="sl-cmd-name">${String(displayTier).replace(/</g, '&lt;')}</b>
            <span class="sl-cmd-target">${String(s.entry.job.company || s.entry.job.title || 'Dungeon Gate').replace(/</g, '&lt;')}</span>
          </span>
        `;
        btn.addEventListener('click', () => onOpen?.({ ...s.entry.job }));
        armyList.append(btn);
      });
      armyWrap.append(armyList);
    } else {
      armyWrap.append(element('span', 'sl-army-empty', rosterMeta.emptyText));
    }

    const ladderWrap = document.createElement('details');
    ladderWrap.className = `tracker-ladder-toggle${evolvedNow ? ' is-evolved-ladder' : ''}${mythicForm ? ' is-mythic-ladder' : ''}`;
    if (justEvolvedOpenLadder) {
      ladderWrap.open = true;
      justEvolvedOpenLadder = false;
    }
    const unlockedRankCount = classRanks.filter(r => rankStats.xp >= r.minXp).length;
    const ladderSummary = document.createElement('summary');
    ladderSummary.textContent = stageVis.stage >= 5
      ? `${stageVis.crest} ${stageVis.name} MYTHIC LADDER (${unlockedRankCount}/${classRanks.length} Tiers)`
      : stageVis.stage >= 4
        ? `${stageVis.crest} ${stageVis.name} MONARCH LADDER (${unlockedRankCount}/${classRanks.length} Tiers)`
        : stageVis.stage >= 2
          ? `${stageVis.crest} ${stageVis.name} [STG ${stageVis.stage}] LADDER (${unlockedRankCount}/${classRanks.length} Tiers)`
          : `${stageVis.crest} ${stageVis.name} Awakening Ladder (${unlockedRankCount}/${classRanks.length} Tiers)`;

    const ladderProg = element('div', 'sl-ladder-prog');
    const ladderProgFill = element('div', 'sl-ladder-prog-fill');
    ladderProgFill.style.width = `${Math.round((unlockedRankCount / classRanks.length) * 100)}%`;
    ladderProg.append(ladderProgFill);

    const rankIntel = element('div', 'sl-rank-intel', `[ ${rankStats.rank.grade} ] ${rankStats.rank.slTitle || rankStats.rank.name} — ${rankStats.rank.perk}`);

    const ladder = element('div', 'tracker-rank-ladder');
    for (const r of classRanks) {
      const unlocked = rankStats.xp >= r.minXp;
      const isCurrent = r.name === rankStats.rank.name;
      const isMythic = ['S', 'NAT', 'MON'].includes(r.grade);
      const step = document.createElement('button');
      step.type = 'button';
      step.className = `tracker-ladder-step${unlocked ? ' is-unlocked' : ''}${isCurrent ? ' is-current' : ''}${isMythic ? ' is-mythic' : ''}`;
      step.style.setProperty('--tier-color', r.color);
      step.innerHTML = `
        <span class="sl-tier-top">
          <span class="sl-tier-grade">${r.grade || 'E'}</span>
          <span class="sl-tier-state">${isCurrent ? 'ACTIVE' : unlocked ? '✓' : '🔒'}</span>
        </span>
        <span class="sl-tier-main">
          <span class="ladder-ico" aria-hidden="true">${r.icon}</span>
          <span class="sl-tier-name">${r.slTitle || r.name}</span>
        </span>
        <span class="sl-tier-xp">${r.minXp.toLocaleString()} XP</span>
      `;
      step.title = `[${r.grade}] ${r.slTitle || r.name} (${r.minXp} XP) — ${r.perk}`;
      step.addEventListener('click', () => {
        const gap = Math.max(0, r.minXp - rankStats.xp);
        rankIntel.textContent = `[ ${r.grade} ] ${r.slTitle || r.name} · ${r.minXp.toLocaleString()} XP ${unlocked ? '(UNLOCKED ✓)' : `(${gap.toLocaleString()} XP needed)`} — ${r.perk}`;
      });
      ladder.append(step);
    }
    ladderWrap.append(ladderSummary, ladderProg, ladder, rankIntel);

    const xpBreak = element('div', 'sl-xp-breakdown');
    const st = rankStats.stats || {};
    const xpSources = [
      ['Applied', (st.applied || 0) * 2],
      ['Outreach', (st.outreachCount || 0) * 3],
      ['Interviews', (st.interviews || 0) * 8],
      ['Offers', (st.offers || 0) * 20],
      ['Streak', (st.streakDays || 0) * 1],
      ...(rankStats.statBonusXp > 0 ? [['Stats', rankStats.statBonusXp]] : []),
      ...(totalBonusXp() > 0 ? [['System', totalBonusXp()]] : []),
    ].filter(([, val]) => val > 0);
    for (const [lbl, val] of xpSources) {
      xpBreak.append(element('span', 'sl-xp-chip has-xp', `${lbl} +${val}`));
    }
    if (!xpSources.length) {
      xpBreak.append(element('span', 'sl-xp-chip', 'Log applications or outreach to earn XP'));
    }

    const copyStatusBtn = element('button', 'tracker-button sl-copy-status-btn', '📋 Copy Hunter Card');
    copyStatusBtn.type = 'button';
    copyStatusBtn.addEventListener('click', async () => {
      const statStr = statsList.map(([k, , v]) => `${k}:${v}`).join(' · ');
      const unlockedNames = titlesDefs.filter(t => t.unlocked).map(t => t.name).join(', ') || 'None yet';
      const cardText = [
        `[ ! ] GATEWORK · HUNTER STATUS WINDOW`,
        `PLAYER: ${hunterName} · GUILD: ${guildInfo.name} · CLASS: ${hunterClass}`,
        `RANK: LV.${hunterLevel} [${rankStats.rank.grade}] ${rankStats.rank.slTitle || rankStats.rank.name} · ${rankStats.xp} XP`,
        `VITALS: HP ${hpPct}% · MP ${mpPct}% · FATIGUE ${fatiguePct}%`,
        `STATS: ${statStr}`,
        `WEEKLY QUEST: ${goalStats.thisWeekCount}/${goalStats.weeklyGoal} (${goalStats.goalPct}%) · ${goalStats.streakDays}-day streak`,
        `${rosterMeta.rosterTitle}: ${appliedCount} Applied · ${interviewCount} Interviews · ${offerCount} Offers`,
        `TITLES: ${unlockedNames}`,
      ].join('\n');
      try {
        await navigator.clipboard.writeText(cardText);
        copyStatusBtn.textContent = '✓ Status Copied';
        setTimeout(() => { copyStatusBtn.textContent = '📋 Copy Hunter Card'; }, 1800);
      } catch {
        feedback.textContent = cardText;
      }
    });
    const ladderBar = element('div', 'sl-ladder-bar');
    ladderBar.append(ladderWrap, copyStatusBtn);

    const bossMeter = element('div', 'sl-boss-meter');
    const bossPct = appliedCount ? Math.min(100, Math.round((interviewCount / appliedCount) * 100)) : 0;
    bossMeter.append(
      element('span', 'sl-boss-label', `BOSS CLEAR RATE: ${bossPct}% (${interviewCount}/${appliedCount || 0})`),
      (() => {
        const track = element('span', 'sl-boss-track');
        const fill = element('span', 'sl-boss-fill');
        fill.style.width = `${Math.max(4, bossPct)}%`;
        track.append(fill);
        return track;
      })()
    );

    // Live 5-Stage Stat-Combo Evolution HUD (LV.1 Base -> LV.15 2nd -> LV.30 3rd Combo -> LV.50 Monarch -> LV.80 Mythic)
    const statsMap = Object.fromEntries(statsList.map(([k, , val]) => [k, val]));
    const fiveEvo = computeFiveStageEvolution({
      baseClass,
      currentStage: classStage,
      classHistory,
      xp: rankStats.xp,
      statAlloc,
      statsMap,
    });
    const evoCard = element(
      'div',
      `sl-evo-card${classStage >= 5 ? ' is-mythic-evo' : classStage >= 2 ? ' is-ascended' : ''}${fiveEvo.nextReady ? ' is-ready' : ''}`
    );
    const evoHead = element('div', 'sl-evo-head');
    if (classStage >= 5) {
      const viewBtn = element('button', 'tracker-button sl-evo-btn', 'View 5-Stage Path');
      viewBtn.type = 'button';
      viewBtn.addEventListener('click', () => onOpenEvolve?.(buildEvolutionPayload()));
      evoHead.append(
        element('span', 'sl-evo-title', `${stageVis.crest} STAGE 5 MYTHIC APEX · ${stageVis.name}`),
        viewBtn
      );
    } else {
      const stageTitles = { 2: '2ND CLASS', 3: '3RD CLASS COMBO', 4: 'MONARCH ASCENSION', 5: 'MYTHIC CLASS' };
      const nextName = stageTitles[fiveEvo.nextStage] || 'EVOLUTION';
      const recStat = fiveEvo.recommendedNext?.stat || 'STAT';
      const recAlloc = fiveEvo.recommendedNext?.allocValue || 0;
      const nextBtnText = fiveEvo.nextReady
        ? `⚡ LV.${fiveEvo.nextMinLevel} ${nextName} READY!`
        : fiveEvo.levelReady && !fiveEvo.statReady
          ? `🔒 NEED ${fiveEvo.requiredStatPts}/${fiveEvo.requiredStatPts} STAT (${recStat} ${recAlloc}/${fiveEvo.requiredStatPts})`
          : `🔒 STG ${fiveEvo.nextStage} · LV.${fiveEvo.nextMinLevel} & ${fiveEvo.requiredStatPts} STAT`;
      const evoBtn = element('button', `tracker-button sl-evo-btn${fiveEvo.nextReady ? ' is-pulse' : ''}`, nextBtnText);
      evoBtn.type = 'button';
      evoBtn.title = fiveEvo.nextReady
        ? `LV.${fiveEvo.nextMinLevel} & ${fiveEvo.requiredStatPts}/${fiveEvo.requiredStatPts} ${recStat} met! Click to break the Stage ${fiveEvo.nextStage} seal!`
        : fiveEvo.levelReady && !fiveEvo.statReady
          ? `Level requirement met! Allocate ${fiveEvo.statPtsNeeded} more Ability Point(s) into a stat (${fiveEvo.requiredStatPts}/${fiveEvo.requiredStatPts}) to unlock Stage ${fiveEvo.nextStage}.`
          : `Requires LV.${fiveEvo.nextMinLevel} (${fiveEvo.nextMinXp.toLocaleString()} XP) AND ${fiveEvo.requiredStatPts}/${fiveEvo.requiredStatPts} allocated points in your chosen stat.`;
      evoBtn.addEventListener('click', () => onOpenEvolve?.(buildEvolutionPayload()));
      evoHead.append(
        element('span', 'sl-evo-title', `◈ STAGE ${classStage}/5 · ${stageVis.crest} ${stageVis.name}`),
        evoBtn
      );
    }

    // 5-Stage Progression Ribbon (zero spoilers — locked stages always show ❓ ???)
    const stageTrack = element('div', 'sl-evo-stage-track');
    const stageNodes = [
      { n: 1, tag: 'LV.1 BASE', val: baseClass },
      { n: 2, tag: 'LV.25 2ND', val: classStage >= 2 ? (classHistory.stage2 || '2ND CLASS') : '❓ ???' },
      { n: 3, tag: 'LV.50 3RD', val: classStage >= 3 ? (classHistory.stage3 || '3RD CLASS') : '❓ ???' },
      { n: 4, tag: 'LV.75 MONARCH', val: classStage >= 4 ? (classHistory.stage4 || hunterClass) : '❓ ???' },
      { n: 5, tag: 'LV.100 MYTHIC', val: classStage >= 5 ? (classHistory.stage5 || stageVis.name) : '❓ ???' },
    ];
    for (const stg of stageNodes) {
      const pill = element(
        'span',
        `sl-evo-stg-node${stg.n < classStage ? ' is-done' : stg.n === classStage ? ' is-current' : ' is-locked'}`
      );
      pill.innerHTML = `<small>${stg.tag}</small><b>${stg.val}</b>`;
      stageTrack.append(pill);
    }

    const evoBranches = element('div', 'sl-evo-branches');
    if (fiveEvo.nextBranches.length) {
      for (const br of fiveEvo.nextBranches) {
        const chip = element('button', `sl-evo-branch${br.meetsReq && br.isMatch ? ' is-match' : ' is-mystery'}`);
        chip.type = 'button';
        chip.style.setProperty('--evo-color', 'var(--class-color, #38bdf8)');
        const statChipLabel = fiveEvo.nextStage === 3 && br.comboTag ? br.comboTag : br.stat;
        chip.title = `Hidden Stage ${fiveEvo.nextStage} (${statChipLabel}) — Requires LV.${fiveEvo.nextMinLevel} (${fiveEvo.nextMinXp.toLocaleString()} XP) AND exact ${fiveEvo.requiredStatPts}/${fiveEvo.requiredStatPts} ${br.stat} allocated!`;
        const flagText = br.meetsReq
          ? (br.isMatch ? `✓ ${br.allocValue}/${fiveEvo.requiredStatPts}` : `MAX ${br.allocValue}/${fiveEvo.requiredStatPts}`)
          : `${br.allocValue}/${fiveEvo.requiredStatPts}`;
        chip.innerHTML = `<span class="sl-evo-stat">${statChipLabel}</span><span class="sl-evo-name">❓ ???</span><span class="sl-evo-flag">${flagText}</span>`;
        chip.addEventListener('click', () => onOpenEvolve?.(buildEvolutionPayload()));
        evoBranches.append(chip);
      }
    }
    evoCard.append(evoHead, stageTrack, ...(fiveEvo.nextBranches.length ? [evoBranches] : []));

    // Auto-trigger surprise popup whenever player crosses Stage 2 (LV.15), Stage 3 (LV.30), Stage 4 (LV.50), or Stage 5 (LV.80)!
    if (fiveEvo.nextReady && fiveEvo.nextStage) {
      const promptKey = `gatework-evo-stg${fiveEvo.nextStage}-prompted-${baseClass}`;
      if (lastReadyStage !== null && lastReadyStage < fiveEvo.nextStage) {
        setTimeout(() => onEvolutionReady?.(buildEvolutionPayload()), 250);
      } else if (lastReadyStage === null) {
        try {
          if (!sessionStorage.getItem(promptKey)) {
            sessionStorage.setItem(promptKey, '1');
            setTimeout(() => onEvolutionReady?.(buildEvolutionPayload()), 1100);
          }
        } catch {}
      }
      lastReadyStage = fiveEvo.nextStage;
    } else {
      lastReadyStage = classStage;
    }

    const unlockedTitlesCount = titlesDefs.filter(t => t.unlocked).length;
    const statusTabDefs = [
      ['evo', `🧬 Evolution (Stg ${classStage}/5)`],
      ['titles', `🏅 Titles (${unlockedTitlesCount}/${titlesDefs.length})`],
      ['roster', `⚔ ${rosterMeta.rosterTitle}`],
      ['ladder', `📜 Ladder (${unlockedRankCount}/${classRanks.length})`],
    ];
    const statusTabsBar = element('div', 'sl-status-tabs');
    statusTabsBar.setAttribute('role', 'tablist');
    for (const [tid, tlabel] of statusTabDefs) {
      const tbtn = element('button', 'sl-status-tab', tlabel);
      tbtn.type = 'button';
      tbtn.setAttribute('role', 'tab');
      tbtn.setAttribute('aria-selected', String(activeStatusTab === tid));
      tbtn.addEventListener('click', () => {
        activeStatusTab = tid;
        renderRankAndGoal();
      });
      statusTabsBar.append(tbtn);
    }
    const statusTabBody = element('div', 'sl-status-tab-body');
    if (activeStatusTab === 'titles') {
      statusTabBody.append(titlesRow);
    } else if (activeStatusTab === 'roster') {
      statusTabBody.append(armyWrap);
    } else if (activeStatusTab === 'ladder') {
      ladderWrap.open = true;
      statusTabBody.append(ladderBar);
    } else {
      statusTabBody.append(evoCard, bossMeter);
    }

    const domainMeta = getClassDomainMeta(stageVis.name || hunterClass);
    const domainQuoteEl = element('div', 'sl-domain-quote-bar');
    domainQuoteEl.style.setProperty('--domain-color', domainMeta.color);
    domainQuoteEl.innerHTML = `<span class="sl-domain-quote-tag">${domainMeta.icon} ${domainMeta.ultimateName} · ${domainMeta.ultimateJp}</span><span class="sl-domain-quote-txt">“${domainMeta.systemQuote}”</span>`;

    rankInfo.append(
      idGrid,
      rankHead,
      rankBar,
      vitalsBar,
      xpBreak,
      sysDock,
      statVisualRow,
      statusTabsBar,
      statusTabBody,
      domainQuoteEl,
      element('small', 'tracker-note', `${rankStats.rank.perk} · +2 Applied · +3 Outreach · +8 Interview · +20 Offer · +1/day Streak`)
    );
    const rankTop = element('div', 'tracker-rank-top');
    rankTop.append(crest, rankInfo);
    left.append(sysHeader, rankTop);

    const right = element('div', 'tracker-goal-col');
    const questSysHeader = element('div', 'sl-sys-titlebar');
    questSysHeader.innerHTML = `<span class="sl-sys-line"></span><span class="sl-sys-title">[ QUEST INFO ]</span><span class="sl-sys-line"></span>`;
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
    const goalLabel = element('label', 'tracker-goal-label', 'Weekly Target ');
    goalLabel.append(goalInput);
    goalHead.append(
      goalLabel,
      element('span', 'tracker-streak-pill', `🔥 ${goalStats.streakDays}-day streak`)
    );
    const todayKey = today();
    const todayCleared =
      entries.some(e => e.appliedAt === todayKey) ||
      outreach.some(o => o.date === todayKey);
    const penaltyBox = element('div', `sl-penalty-box${todayCleared ? ' is-cleared' : ' is-danger'}`);
    const penaltyText = element('strong', 'sl-penalty-clock', '--:--:--');
    const updatePenaltyClock = () => {
      const now = new Date();
      // Compute remaining time until midnight PHT (UTC+8)
      const phtMs = now.getTime() + 8 * 3600000;
      const msInDay = 86400000;
      const rem = msInDay - (phtMs % msInDay);
      const hrs = String(Math.floor(rem / 3600000)).padStart(2, '0');
      const mins = String(Math.floor((rem % 3600000) / 60000)).padStart(2, '0');
      const secs = String(Math.floor((rem % 60000) / 1000)).padStart(2, '0');
      penaltyText.textContent = todayCleared ? `CLEARED ✓ · Next reset ${hrs}:${mins}:${secs}` : `PENALTY ZONE IN ${hrs}:${mins}:${secs}`;
    };
    updatePenaltyClock();
    clearInterval(penaltyTimer);
    penaltyTimer = setInterval(() => {
      if (!penaltyText.isConnected) {
        clearInterval(penaltyTimer);
        return;
      }
      updatePenaltyClock();
    }, 1000);
    penaltyBox.append(
      element('span', 'sl-penalty-tag', todayCleared ? '[ ! ] DAILY QUEST COMPLETE' : '[ ! ] DAILY QUEST · WARNING'),
      penaltyText
    );

    const dailyList = element('div', 'sl-daily-quest');
    const appliedToday = entries.some(e => e.appliedAt === todayKey);
    const noOverdue = dueNow === 0;
    const hasOutreachOrStar = outreach.length > 0 || entries.some(e => e.starred);
    dailyList.append(
      element('span', appliedToday ? 'is-done' : '', `${appliedToday ? '✓' : '○'} Apply to 1+ Dungeon Gate Today`),
      element('span', noOverdue ? 'is-done' : '', `${noOverdue ? '✓' : '⚠'} Zero Overdue Follow-ups`),
      element('span', hasOutreachOrStar ? 'is-done' : '', `${hasOutreachOrStar ? '✓' : '○'} Log Outreach or ★ Star Target`),
      element('span', interviewCount > 0 ? 'is-done' : '', `${interviewCount > 0 ? '✓' : '◇'} Boss Interviews Unlocked: ${interviewCount}`)
    );
    const weeklySummary = element('div', 'sl-dq-summary-row');
    const weeklyMeta = element('div', 'sl-dq-summary-meta');
    weeklyMeta.append(
      element('strong', 'tracker-goal-count', `${goalStats.thisWeekCount} / ${goalStats.weeklyGoal} Quests This Week`),
      goalHead
    );
    weeklySummary.append(ring, weeklyMeta);
    goalBody.append(penaltyBox, weeklySummary, dailyList);

    const goalRow = element('div', 'tracker-goal-row');
    goalRow.append(goalBody);
    right.append(questSysHeader, goalRow);

    rankCard.replaceChildren(left, right);
  }

  function buildEvolutionPayload() {
    const goalStats = computeWeeklyGoalAndStreak({ entries, outreach, weeklyGoal, todayStr: today() });
    const gearBonuses = getGearBonuses?.() || { xpBonusPct: 0 };
    const preGear = computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() });
    const gearXp = gearBonuses.xpBonusPct > 0 ? Math.round(preGear.xp * (gearBonuses.xpBonusPct / 100)) : 0;
    const rankStats = gearXp > 0
      ? computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() + gearXp })
      : preGear;
    const appliedCount = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
    const interviewCount = entries.filter(e => e.status === 'Interviewing' || e.status === 'Offer').length;
    const intStat = appliedCount ? Math.round((interviewCount / appliedCount) * 100) : 0;
    const statsMap = {
      STR: appliedCount * 5 + 10 + statAlloc.STR,
      AGI: goalStats.streakDays * 10 + 10 + statAlloc.AGI,
      INT: intStat + 10 + statAlloc.INT,
      PER: outreach.length * 8 + 10 + statAlloc.PER,
      VIT: entries.length * 4 + 10 + statAlloc.VIT,
    };
    const base = getBaseClass(hunterClass);
    const fiveStage = computeFiveStageEvolution({
      baseClass: base,
      currentStage: classStage,
      classHistory,
      xp: rankStats.xp,
      statAlloc,
      statsMap,
    });
    const stageVis = resolveActiveStageVisual();
    return {
      ...getEvolutionStatus({ hunterClass, xp: rankStats.xp, statAlloc, statsMap, mythicAscended }),
      fiveStage,
      stageVis,
      classStage,
      classHistory: { ...classHistory },
      xp: rankStats.xp,
      statAlloc: { ...statAlloc },
      statsMap,
      signedIn: hasSignedAccount(),
    };
  }

  function buildHunterProfilePayload() {
    const goalStats = computeWeeklyGoalAndStreak({ entries, outreach, weeklyGoal, todayStr: today() });
    const gearBonuses = getGearBonuses?.() || { xpBonusPct: 0 };
    const preGear = computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() });
    const gearXp = gearBonuses.xpBonusPct > 0 ? Math.round(preGear.xp * (gearBonuses.xpBonusPct / 100)) : 0;
    const baseRankStats = gearXp > 0
      ? computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() + gearXp })
      : preGear;
    const stageVis = resolveActiveStageVisual();
    const classRanks = resolveStageRanks(stageVis);
    const curRankIdx = Math.max(0, RANKS.findIndex(r => r.name === baseRankStats.rank.name));
    const classRank = classRanks[curRankIdx] || baseRankStats.rank;
    const classProfile = CLASS_PROFILES[hunterClass] || CLASS_PROFILES.ASSASSIN;
    const rosterMeta = resolveStageRoster(stageVis);
    const guildInfo = getEffectiveGuild();
    const appliedCount = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
    const interviewCount = entries.filter(e => e.status === 'Interviewing' || e.status === 'Offer').length;
    const offerCount = entries.filter(e => e.status === 'Offer').length;
    const intStat = appliedCount ? Math.round((interviewCount / appliedCount) * 100) : 0;
    const hunterLevel = xpToLevel(baseRankStats.xp);
    const activeUnits = Math.min(6, offerCount + (interviewCount - offerCount) + Math.min(4, Math.max(0, appliedCount - interviewCount)));
    return {
      name: hunterName,
      guild: guildInfo.name,
      hunterClass: stageVis.name,
      baseClass: getBaseClass(hunterClass),
      classStage,
      stageShort: stageVis.stageShort,
      crest: stageVis.crest || classProfile.crest,
      classColor: stageVis.color || classProfile.color,
      level: hunterLevel,
      grade: classRank.grade || 'E',
      title: classRank.slTitle || classRank.name,
      color: stageVis.color || classProfile.color || classRank.color,
      xp: baseRankStats.xp,
      streak: goalStats.streakDays,
      rosterTitle: rosterMeta.rosterTitle,
      unitPlural: rosterMeta.unitPlural,
      activeUnits,
      bound: hasSignedAccount(),
      classLocked: isEffectiveClassLocked(),
      nameLocked: isEffectiveNameLocked(),
      stats: [
        ['STR', appliedCount * 5 + 10 + statAlloc.STR],
        ['AGI', goalStats.streakDays * 10 + 10 + statAlloc.AGI],
        ['INT', intStat + 10 + statAlloc.INT],
        ['PER', outreach.length * 8 + 10 + statAlloc.PER],
        ['VIT', entries.length * 4 + 10 + statAlloc.VIT],
      ],
    };
  }

  function buildProgressionPayload() {
    const goalStats = computeWeeklyGoalAndStreak({ entries, outreach, weeklyGoal, todayStr: today() });
    const gearBonuses = getGearBonuses?.() || { xpBonusPct: 0 };
    const preGear = computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() });
    const gearXp = gearBonuses.xpBonusPct > 0 ? Math.round(preGear.xp * (gearBonuses.xpBonusPct / 100)) : 0;
    const baseRankStats = gearXp > 0
      ? computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() + gearXp })
      : preGear;
    const stageVis = resolveActiveStageVisual();
    const classRanks = resolveStageRanks(stageVis);
    const curRankIdx = Math.max(0, RANKS.findIndex(r => r.name === baseRankStats.rank.name));
    const baseProfile = CLASS_PROFILES[hunterClass] || CLASS_PROFILES.ASSASSIN;
    const classProfile = {
      ...baseProfile,
      crest: stageVis.crest || baseProfile.crest,
      color: stageVis.color || baseProfile.color,
      tagline: stageVis.blurb || baseProfile.tagline,
    };
    const appliedCount = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
    const interviewCount = entries.filter(e => e.status === 'Interviewing' || e.status === 'Offer').length;
    const offerCount = entries.filter(e => e.status === 'Offer').length;
    const titlesDefs = resolveStageTitles({
      entriesCount: entries.length,
      appliedCount,
      interviewCount,
      offerCount,
      streakDays: goalStats.streakDays,
    }, stageVis);
    return {
      hunterClass: stageVis.name,
      baseClass: getBaseClass(hunterClass),
      classStage,
      stageVis,
      classProfile,
      classRanks,
      currentRankIdx: curRankIdx,
      xp: baseRankStats.xp,
      hunterLevel: xpToLevel(baseRankStats.xp),
      titlesDefs,
    };
  }

  function renderOutreach() {
    const outreachBanner = element('div', 'sl-outreach-banner', '[ ! ] GUILD COMMUNICATIONS · OUTREACH CRM (+3 XP PER LOG)');
    const form = document.createElement('form');
    form.className = 'tracker-outreach-form';
    form.noValidate = true;
    form.innerHTML = `
      <input name="contact" type="search" autocomplete="off" data-form-type="other" data-1p-ignore="true" data-lpignore="true" maxlength="80" placeholder="Recruiter / Contact handle" required>
      <input name="company" type="search" autocomplete="off" data-form-type="other" data-1p-ignore="true" data-lpignore="true" maxlength="80" placeholder="Company" required>
      <input name="role" type="search" autocomplete="off" data-form-type="other" data-1p-ignore="true" data-lpignore="true" maxlength="120" placeholder="Target role (optional)">
      <select name="channel">
        <option value="LinkedIn DM">LinkedIn DM</option>
        <option value="Referral">Referral</option>
        <option value="Email">Email</option>
      </select>
      <button type="submit" class="tracker-pill" aria-pressed="true">+ Log outreach (+3 XP)</button>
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
      const contactVal = String(fd.get('contact') || '').trim();
      const companyVal = String(fd.get('company') || '').trim();
      if (!contactVal || !companyVal) {
        const missingEl = !contactVal ? form.elements.contact : form.elements.company;
        if (missingEl) {
          missingEl.classList.remove('sl-field-invalid');
          void missingEl.offsetWidth;
          missingEl.classList.add('sl-field-invalid');
          missingEl.focus();
        }
        feedback.textContent = '[ ! ] SYSTEM VALIDATION · Enter both Recruiter/Contact name and Company to log outreach.';
        return;
      }
      outreach.unshift({
        id: crypto.randomUUID(),
        contact: contactVal,
        company: companyVal,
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

    outreachPane.replaceChildren(outreachBanner, form, tplBox, crmList);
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
    const rosterMeta = getClassRosterMeta(hunterClass);
    const item = element('li', `tracker-row${entry.starred ? ' is-starred' : ''}${entry.extracted ? ' is-extracted' : ''}`);
    item.style.setProperty('--roster-color', rosterMeta.color);
    item.dataset.stage = entry.status;
    const identity = element('div', 'tracker-identity');
    const titleRow = element('div', 'sl-row-title-bar');
    const monoLetters = (job.company || job.title || '?').replace(/[^a-z0-9]/gi, '').slice(0, 2).toUpperCase() || 'GW';
    const monoCrest = element('span', 'sl-row-crest', monoLetters);
    const starBtn = element('button', `sl-star-btn${entry.starred ? ' is-active' : ''}`, entry.starred ? '★' : '☆');
    starBtn.type = 'button';
    starBtn.title = entry.starred ? 'Unpin priority quest' : 'Pin as ★ Priority Quest';
    starBtn.setAttribute('aria-label', 'Toggle priority star for ' + job.title);
    starBtn.addEventListener('click', () => {
      entry.starred = !entry.starred;
      recordChange(entry.starred ? `Pinned ${job.title} as Priority Quest.` : `Unpinned ${job.title}.`);
      render();
    });
    const rowGateRank = job.pay ? 'S' : job.remote ? 'A' : (job.tags?.length ? 'B' : 'C');
    const rowRankBadge = element('span', `gate-rank rank-${rowGateRank.toLowerCase()}`, rowGateRank);
    rowRankBadge.title = `${rowGateRank}-Rank Dungeon Gate`;
    titleRow.append(monoCrest, starBtn, rowRankBadge, element('h3', '', job.title));
    if (job.pay) {
      const payChip = element('span', 'sl-row-pay', job.pay);
      titleRow.append(payChip);
    }
    identity.append(titleRow);
    const meta = buildMeta(job, entry);
    if (meta) identity.append(element('p', 'tracker-note', meta));

    const notesInput = document.createElement('input');
    notesInput.type = 'text';
    notesInput.className = 'tracker-notes-input';
    notesInput.maxLength = 400;
    notesInput.value = entry.notes || '';
    notesInput.placeholder = 'Notes: recruiter, pay, interview…';
    notesInput.setAttribute('aria-label', 'Application notes for ' + job.title);
    notesInput.addEventListener('change', () => {
      entry.notes = notesInput.value.trim();
      notesInput.classList.add('is-saved-flash');
      setTimeout(() => notesInput.classList.remove('is-saved-flash'), 700);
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
    const snoozeRow = element('div', 'sl-snooze-row');
    for (const [daysAdd, lbl] of [[1, '+1d'], [3, '+3d'], [7, '+7d']]) {
      const qBtn = element('button', 'tracker-button sl-quick-date-btn', lbl);
      qBtn.type = 'button';
      qBtn.title = `Set follow-up reminder ${daysAdd} day${daysAdd === 1 ? '' : 's'} from today`;
      qBtn.addEventListener('click', () => {
        const target = localIsoDate(daysAdd);
        entry.followUp = target;
        date.value = target;
        updateDue();
        recordChange(`Follow-up set to ${target} for ${job.title}.`);
      });
      snoozeRow.append(qBtn);
    }
    const dateControl = element('div', 'tracker-date');
    dateControl.append(dateLabel, snoozeRow, due);

    function updateDue() {
      const followUp = entry.followUp;
      const current = today();
      const open = entry.status !== 'Closed';
      let dueText = open && followUp && followUp <= current ? (followUp === current ? 'Due today' : 'Overdue') : '';
      if (!dueText && entry.status === 'Applied' && entry.appliedAt) {
        const daysSince = Math.floor((Date.now() - Date.parse(entry.appliedAt)) / 86400000);
        if (daysSince >= 3) dueText = `Follow up due (${daysSince}d)`;
      }
      due.textContent = dueText;
      due.classList.toggle('is-overdue', Boolean(dueText));
      due.hidden = due.textContent === '';
    }

    status.addEventListener('change', () => {
      entry.status = status.value;
      item.dataset.stage = entry.status;
      if (entry.status === 'Applied' && !entry.appliedAt) entry.appliedAt = today();
      updateDue();
      onStageChange?.(job, entry.status);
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
    const primaryActs = element('div', 'sl-act-primary');
    const utilActs = element('div', 'sl-act-utils');
    const stageIdx = STATUSES.indexOf(entry.status);
    if (stageIdx >= 0 && stageIdx < 3) {
      const nextStage = STATUSES[stageIdx + 1];
      const advBtn = element('button', 'tracker-button sl-advance-btn', `${nextStage} →`);
      advBtn.type = 'button';
      advBtn.title = `Advance quest directly to ${nextStage}`;
      advBtn.addEventListener('click', () => {
        entry.status = nextStage;
        if (entry.status === 'Applied' && !entry.appliedAt) entry.appliedAt = today();
        onStageChange?.(job, entry.status);
        recordChange(`${job.title} advanced to ${entry.status}.`);
        render();
      });
      primaryActs.append(advBtn);
    }
    if ((entry.status === 'Interviewing' || entry.status === 'Offer') && !entry.extracted) {
      const ariseBtn = element('button', 'tracker-button sl-extract-btn', rosterMeta.actionLabel);
      ariseBtn.type = 'button';
      ariseBtn.style.setProperty('--roster-color', rosterMeta.color);
      ariseBtn.title = rosterMeta.actionTitle;
      ariseBtn.addEventListener('click', () => {
        entry.extracted = true;
        onExtractShadow?.(job, entry.status);
        recordChange(`${rosterMeta.actionLog}: ${job.company || job.title} promoted to ${rosterMeta.rosterTitle}!`);
        render();
      });
      primaryActs.append(ariseBtn);
    }
    const cmpLabel = element('label', 'tracker-compare-check');
    cmpLabel.title = 'Select up to 3 gates to compare side-by-side';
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
    if (onOpen) {
      const details = element('button', 'tracker-button', 'Details');
      details.type = 'button';
      details.setAttribute('aria-label', 'View details for ' + job.title);
      details.addEventListener('click', () => onOpen({ ...job }));
      utilActs.append(details);
    }
    if (onFollowUp && entry.status === 'Applied' && entry.appliedAt && Math.floor((Date.now() - Date.parse(entry.appliedAt)) / 86400000) >= 3) {
      const followBtn = element('button', 'tracker-button', 'Follow up');
      followBtn.type = 'button';
      followBtn.addEventListener('click', () => onFollowUp({ ...job }));
      utilActs.append(followBtn);
    }
    const icsBtn = element('button', 'tracker-button', '📅 .ics');
    icsBtn.type = 'button';
    icsBtn.title = 'Download calendar reminder (.ics) for follow-up or interview';
    icsBtn.addEventListener('click', () => {
      downloadIcsReminder(entry);
      feedback.textContent = `Downloaded calendar reminder for ${job.title}.`;
    });
    utilActs.append(icsBtn);

    // #37 Multi-Round Interview Stepper, #38 Recruiter Contact CRM & #39 Rejection Reason
    const crmMeta = getQuestCrmMeta(job.id);
    if (entry.status === 'Interviewing') {
      const roundSel = document.createElement('select');
      roundSel.className = 'tracker-subround-select';
      roundSel.title = 'Interview Round Sub-Stage';
      for (const r of INTERVIEW_SUBROUNDS) {
        const opt = new Option(`🎯 ${r}`, r);
        opt.selected = crmMeta.subRound === r;
        roundSel.append(opt);
      }
      roundSel.addEventListener('change', () => {
        saveQuestCrmMeta(job.id, { subRound: roundSel.value });
        feedback.textContent = `Updated interview sub-stage to ${roundSel.value}.`;
      });
      utilActs.append(roundSel);
    } else if (entry.status === 'Closed') {
      const rejSel = document.createElement('select');
      rejSel.className = 'tracker-subround-select';
      rejSel.append(new Option('Tag outcome…', ''));
      for (const r of REJECTION_REASONS) {
        const opt = new Option(r, r);
        opt.selected = crmMeta.rejectionReason === r;
        rejSel.append(opt);
      }
      rejSel.addEventListener('change', () => {
        saveQuestCrmMeta(job.id, { rejectionReason: rejSel.value });
        feedback.textContent = `Logged outcome reason: ${rejSel.value || 'Cleared'}.`;
      });
      utilActs.append(rejSel);
    }
    const contactBtn = element('button', 'tracker-button', crmMeta.recruiterName ? `👤 ${crmMeta.recruiterName.slice(0, 12)}` : '+ Contact');
    contactBtn.type = 'button';
    contactBtn.title = crmMeta.recruiterName ? `Recruiter: ${crmMeta.recruiterName} (${crmMeta.recruiterContact || 'Click to edit'})` : 'Save recruiter name / email / LinkedIn for this quest';
    contactBtn.addEventListener('click', async () => {
      const val = await slPrompt({
        tag: 'QUEST RECRUITER CRM',
        title: `Recruiter / Hiring Contact for ${job.company || job.title}`,
        message: 'Enter recruiter name & email/LinkedIn (e.g. "Maria Santos · maria@company.com"):',
        defaultValue: [crmMeta.recruiterName, crmMeta.recruiterContact].filter(Boolean).join(' · '),
        placeholder: 'Name · email or LinkedIn URL',
      });
      if (val === null) return;
      const [nm = '', ct = ''] = String(val).split(/\s*·\s*/);
      saveQuestCrmMeta(job.id, { recruiterName: nm.trim(), recruiterContact: ct.trim(), contactedAt: today() });
      render();
    });
    utilActs.append(contactBtn);
    if (job.url) {
      const link = element('a', 'tracker-button', 'Open ↗');
      link.href = job.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'Open posting for ' + job.title + ' in a new tab');
      utilActs.append(link);
    }
    if (entry.draft && (entry.draft.resume || entry.draft.cover)) {
      const draftBtn = element('button', 'tracker-button', 'Draft');
      draftBtn.type = 'button';
      draftBtn.title = 'View saved résumé & cover letter draft';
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
      utilActs.append(draftBtn);
    }
    utilActs.append(cmpLabel);
    const remove = element('button', 'tracker-button tracker-remove sl-remove-ico', '✕');
    remove.type = 'button';
    remove.title = 'Remove from pipeline';
    remove.setAttribute('aria-label', 'Remove ' + job.title + ' from tracker');
    remove.addEventListener('click', () => {
      const nextIndex = [...list.children].indexOf(item);
      entries = entries.filter(previous => previous.job.id !== job.id);
      render();
      recordChange(`${job.title} removed from pipeline.`);
      const next = list.children[Math.min(nextIndex, entries.length - 1)];
      (next?.querySelector('select') ?? heading).focus();
    });
    utilActs.append(remove);
    if (primaryActs.childElementCount) actions.append(primaryActs);
    actions.append(utilActs);

    item.append(identity, controls, actions);
    return item;
  }

  function renderStageFunnel() {
    if (!entries.length) {
      funnelBar.hidden = true;
      return;
    }
    const counts = countsByStage();
    const total = entries.length;
    funnelBar.hidden = false;
    const track = element('div', 'sl-funnel-track');
    const legend = element('div', 'sl-funnel-legend');
    const stageMeta = [
      ['Saved', '◈ Saved', '#38bdf8'],
      ['Applied', '⚔ Applied', '#6366f1'],
      ['Interviewing', '⚡ Boss', '#a855f7'],
      ['Offer', '👑 Offer', '#fbbf24'],
      ['Closed', '✦ Closed', '#64748b'],
    ];
    for (const [st, lbl, col] of stageMeta) {
      const c = counts[st] || 0;
      if (!c) continue;
      const seg = element('div', 'sl-funnel-seg');
      seg.style.width = `${(c / total) * 100}%`;
      seg.style.background = col;
      seg.title = `${st}: ${c} (${Math.round((c / total) * 100)}%)`;
      track.append(seg);
      legend.append(element('span', 'sl-funnel-lbl', `${lbl}: ${c}`));
    }
    const appliedOrMore = (counts.Applied || 0) + (counts.Interviewing || 0) + (counts.Offer || 0);
    const bossOrMore = (counts.Interviewing || 0) + (counts.Offer || 0);
    const saveToApply = total ? Math.round((appliedOrMore / total) * 100) : 0;
    const applyToBoss = appliedOrMore ? Math.round((bossOrMore / appliedOrMore) * 100) : 0;
    const conv = element('span', 'sl-funnel-conv', `CONV: Save→Apply ${saveToApply}% · Apply→Boss ${applyToBoss}%`);
    legend.append(conv);
    funnelBar.replaceChildren(track, legend);
  }

  function getFilteredEntries({ ignoreStage = false } = {}) {
    const currentDay = today();
    const out = entries.filter(e => {
      if (hideOldClosed && e.status === 'Closed') {
        const refTs = Date.parse(e.appliedAt || e.savedAt || '') || 0;
        if (refTs && Date.now() - refTs >= 30 * 86400000) return false;
      }
      if (!ignoreStage && stageFilter !== 'All' && e.status !== stageFilter) return false;
      if (starredOnly && !e.starred) return false;
      if (dueOnly && !(e.status !== 'Closed' && e.followUp && e.followUp <= currentDay)) return false;
      if (activeDateFilter && e.appliedAt !== activeDateFilter && e.savedAt !== activeDateFilter) return false;
      return matchesSearch(e);
    });
    if (sortBy === 'priority') {
      out.sort((a, b) => Number(Boolean(b.starred)) - Number(Boolean(a.starred)));
    } else if (sortBy === 'due') {
      out.sort((a, b) => (a.followUp || '9999-12-31').localeCompare(b.followUp || '9999-12-31'));
    } else if (sortBy === 'company') {
      out.sort((a, b) => (a.job.company || '').localeCompare(b.job.company || ''));
    }
    return out;
  }

  function renderBoard() {
    const rosterMeta = getClassRosterMeta(hunterClass);
    const boardFiltered = getFilteredEntries({ ignoreStage: true });
    const currentDay = today();
    const stageTitles = {
      Saved: '◈ Saved Gates',
      Applied: '⚔ Active Raids',
      Interviewing: '⚡ Boss Fights',
      Offer: '👑 S-Rank Loot',
      Closed: '✦ Cleared',
    };
    board.replaceChildren(
      ...STATUSES.map(stage => {
        const col = element('section', 'tracker-col');
        col.dataset.stage = stage;
        col.addEventListener('dragover', e => {
          e.preventDefault();
          col.classList.add('is-drop-target');
        });
        col.addEventListener('dragleave', () => col.classList.remove('is-drop-target'));
        col.addEventListener('drop', e => {
          e.preventDefault();
          col.classList.remove('is-drop-target');
          const jobId = e.dataTransfer?.getData('text/plain');
          const moved = entries.find(item => item.job.id === jobId);
          if (!moved || moved.status === stage) return;
          moved.status = stage;
          if (stage === 'Applied' && !moved.appliedAt) moved.appliedAt = today();
          onStageChange?.(moved.job, stage);
          recordChange(`${moved.job.title} moved to ${stage}.`);
          render();
        });
        const colEntries = boardFiltered.filter(e => e.status === stage);
        const colHead = element('div', 'tracker-col-head');
        colHead.append(element('strong', '', stageTitles[stage] || stage), element('span', 'tracker-col-badge', String(colEntries.length)));
        col.append(colHead);

        const cards = element('div', 'tracker-col-cards');
        if (!colEntries.length) {
          cards.append(element('p', 'tracker-col-empty', boardFiltered.length ? 'No matches in stage' : 'Drop quest here'));
        } else {
          for (const entry of colEntries) {
            const isDue = entry.status !== 'Closed' && entry.followUp && entry.followUp <= currentDay;
            const card = element('article', `tracker-mini-card${entry.starred ? ' is-starred' : ''}${entry.extracted ? ' is-extracted' : ''}${isDue ? ' is-due' : ''}`);
            card.style.setProperty('--roster-color', rosterMeta.color);
            card.draggable = true;
            card.addEventListener('dragstart', e => {
              card.classList.add('is-dragging');
              e.dataTransfer?.setData('text/plain', entry.job.id);
            });
            card.addEventListener('dragend', () => card.classList.remove('is-dragging'));
            const ageTs = Date.parse(entry.appliedAt || entry.savedAt || '') || Date.now();
            const ageDays = Math.max(0, Math.floor((Date.now() - ageTs) / 86400000));
            const ageDot = entry.status === 'Closed' ? '' : ageDays >= 14 && entry.status === 'Applied' ? '👻 ' : ageDays > 10 ? '🔴 ' : ageDays >= 4 ? '🟡 ' : '🟢 ';
            card.append(element('strong', '', `${ageDot}${entry.starred ? '★ ' : ''}${entry.job.title}`), element('small', '', `${entry.job.company || ''}${ageDays > 0 ? ` · ${ageDays}d` : ''}`));
            if (entry.followUp) card.append(element('span', `tracker-mini-date${isDue ? ' is-due' : ''}`, `${isDue ? '⚠ Due: ' : 'Follow-up: '}${entry.followUp}`));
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
              if (entry.status === 'Applied' && !entry.appliedAt) entry.appliedAt = today();
              onStageChange?.(entry.job, entry.status);
              recordChange(`${entry.job.title} moved to ${entry.status}.`);
              render();
            });
            row.append(moveSel);
            if (entry.status === 'Interviewing') {
              const crm = getQuestCrmMeta(entry.job.id);
              const roundSel = document.createElement('select');
              roundSel.setAttribute('aria-label', 'Interview round');
              for (const r of INTERVIEW_SUBROUNDS) {
                const o = element('option', '', r);
                o.value = r;
                if (crm.subRound === r) o.selected = true;
                roundSel.append(o);
              }
              roundSel.addEventListener('change', () => {
                saveQuestCrmMeta(entry.job.id, { subRound: roundSel.value });
                recordChange(`${entry.job.title} round: ${roundSel.value}`);
              });
              row.append(roundSel);
            } else if (entry.status === 'Closed') {
              const crm = getQuestCrmMeta(entry.job.id);
              const rejSel = document.createElement('select');
              rejSel.setAttribute('aria-label', 'Closed outcome');
              rejSel.append(new Option('Outcome…', ''));
              for (const r of REJECTION_REASONS) {
                const o = new Option(r, r);
                if (crm.rejectionReason === r) o.selected = true;
                rejSel.append(o);
              }
              rejSel.addEventListener('change', () => {
                saveQuestCrmMeta(entry.job.id, { rejectionReason: rejSel.value });
                recordChange(`${entry.job.title} outcome: ${rejSel.value || 'Cleared'}`);
              });
              row.append(rejSel);
            }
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
    renderPulseCalendar();
    renderStageFunnel();
    renderStageBar();
    listBtn.setAttribute('aria-pressed', String(viewMode === 'list'));
    boardBtn.setAttribute('aria-pressed', String(viewMode === 'board'));
    outreachBtn.setAttribute('aria-pressed', String(viewMode === 'outreach'));

    const currentDay = today();
    const dueCount = entries.filter(e => e.status !== 'Closed' && e.followUp && e.followUp <= currentDay).length;
    const staleCutoff = localIsoDate(-14);
    const staleSavedCount = entries.filter(e => e.status === 'Saved' && e.savedAt && e.savedAt <= staleCutoff).length;
    clearClosedBtn.hidden = (countsByStage().Closed || 0) === 0;
    archiveStaleBtn.hidden = staleSavedCount === 0;
    if (staleSavedCount > 0) archiveStaleBtn.textContent = `📦 Archive Stale (${staleSavedCount})`;
    snoozeDueBtn.hidden = dueCount === 0;
    if (dueCount > 0) snoozeDueBtn.textContent = `⏰ Snooze Due (${dueCount}) +3d`;
    if (viewMode !== 'outreach' && dueCount > 0) {
      overdueBanner.hidden = false;
      const filterDueQuick = element('button', 'tracker-button', dueOnly ? '✓ Showing Due' : 'Filter Due');
      filterDueQuick.type = 'button';
      filterDueQuick.addEventListener('click', () => {
        dueOnly = !dueOnly;
        dueFilterBtn.setAttribute('aria-pressed', String(dueOnly));
        render();
      });
      const snoozeAllQuick = element('button', 'tracker-button sl-snooze-btn', `⏰ Snooze All +3d`);
      snoozeAllQuick.type = 'button';
      snoozeAllQuick.addEventListener('click', () => snoozeDueBtn.click());
      overdueBanner.replaceChildren(
        element('span', 'sl-overdue-msg', `[ ! ] OVERDUE FOLLOW-UP QUEUE — ${dueCount} quest${dueCount === 1 ? '' : 's'} draining HP`),
        element('div', 'sl-overdue-acts')
      );
      overdueBanner.lastElementChild.append(filterDueQuick, snoozeAllQuick);
    } else {
      overdueBanner.hidden = true;
    }
    const filtered = getFilteredEntries();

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
        emptyTitle.textContent = 'NO ACTIVE QUESTS DETECTED';
        emptySub.textContent = 'Save or mark any job as Applied in Find jobs to awaken your Hunter Status, XP rank, and Quest Log.';
        emptyCta.hidden = false;
      }
      list.replaceChildren(...filtered.map(createRow));
    }
  }

  let trackerSearchTimer = null;
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.trim();
    clearTimeout(trackerSearchTimer);
    trackerSearchTimer = setTimeout(() => render(), 140);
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
    a.download = `gatework-pipeline-${today()}.csv`;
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
    getNotes(input) {
      const id = input?.id;
      if (!id) return '';
      return entries.find(entry => entry.job.id === id)?.notes || '';
    },
    setNotes(input, notesText) {
      const job = normalizeJob(input);
      if (!job) return false;
      const existing = entries.find(entry => entry.job.id === job.id);
      if (!existing) return false;
      existing.notes = String(notesText || '').trim().slice(0, 400);
      render();
      recordChange(`Notes updated for ${job.title}.`);
      return true;
    },
    save(input) {
      const job = normalizeJob(input);
      if (!job || entries.some(entry => entry.job.id === job.id)) return false;
      entries.unshift({ job, status: 'Saved', savedAt: today(), appliedAt: '', followUp: '', notes: '' });
      render();
      recordChange(`${job.title} saved to your pipeline.`);
      return true;
    },
    unsave(input) {
      const id = String(input?.id ?? input ?? '').trim();
      if (!id) return false;
      const idx = entries.findIndex(entry => entry.job.id === id);
      if (idx < 0 || entries[idx].status !== 'Saved') return false;
      const [removed] = entries.splice(idx, 1);
      render();
      recordChange(`${removed.job.title} removed from saved jobs.`);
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
      autoArchivedIds = [];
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
    setSearch(q = '') {
      searchQuery = String(q || '').trim();
      searchInput.value = searchQuery;
      render();
    },
    getSearch: () => searchQuery,
    getCounts: countsByStage,
    getGamification() {
      const goalStats = computeWeeklyGoalAndStreak({ entries, outreach, weeklyGoal, todayStr: today() });
      const gearBonuses = getGearBonuses?.() || { xpBonusPct: 0 };
      const preGear = computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() });
      const gearXp = gearBonuses.xpBonusPct > 0 ? Math.round(preGear.xp * (gearBonuses.xpBonusPct / 100)) : 0;
      const base = gearXp > 0
        ? computeRankProgress({ entries, outreach, streakDays: goalStats.streakDays, statAlloc, bonusXp: totalBonusXp() + gearXp })
        : preGear;
      const stageVis = resolveActiveStageVisual();
      const classRanks = resolveStageRanks(stageVis);
      const curIdx = Math.max(0, RANKS.findIndex(r => r.name === base.rank.name));
      return {
        ...base,
        rank: classRanks[curIdx] || base.rank,
        nextRank: classRanks[curIdx + 1] || null,
        hunterClass: stageVis.name,
        baseClass: getBaseClass(hunterClass),
        classStage,
        classLocked: isEffectiveClassLocked(),
        nameLocked: isEffectiveNameLocked(),
        statAlloc: { ...statAlloc },
        ...goalStats,
      };
    },
    getHunterState() {
      return {
        statAlloc: { ...statAlloc },
        hunterName,
        nameLocked,
        hunterGuild,
        hunterClass,
        classLocked,
        ...(mythicAscended ? { mythicAscended: true } : {}),
        ...(classStage > 1 ? { classStage } : {}),
        ...(Object.keys(classHistory).length ? { classHistory: { ...classHistory } } : {}),
      };
    },
    setHunterState(nextState, { silent = true } = {}) {
      if (!nextState || typeof nextState !== 'object') return;
      if (nextState.statAlloc && typeof nextState.statAlloc === 'object') {
        statAlloc = normalizeStatAlloc(nextState.statAlloc);
        saveStatAlloc();
      }
      if (typeof nextState.hunterName === 'string' && nextState.hunterName.trim()) {
        hunterName = nextState.hunterName.trim().toUpperCase().slice(0, 24);
        nameLocked = Boolean(nextState.nameLocked);
        try {
          localStorage.setItem('gatework-hunter-name', hunterName);
          if (nameLocked) localStorage.setItem('gatework-name-locked', '1');
          else localStorage.removeItem('gatework-name-locked');
        } catch {}
      }
      if (typeof nextState.hunterGuild === 'string') {
        hunterGuild = nextState.hunterGuild.slice(0, 32);
        try { localStorage.setItem('gatework-hunter-guild', hunterGuild); } catch {}
      }
      if (typeof nextState.hunterClass === 'string' && HUNTER_CLASSES.includes(nextState.hunterClass)) {
        hunterClass = nextState.hunterClass;
        classLocked = Boolean(nextState.classLocked);
        mythicAscended = Boolean(nextState.mythicAscended && isEvolvedClass(hunterClass));
        const incomingStage = Math.floor(Number(nextState.classStage) || 0);
        if (incomingStage >= 1 && incomingStage <= 5) {
          classStage = incomingStage;
        } else if (mythicAscended) {
          classStage = 5;
        } else if (isEvolvedClass(hunterClass)) {
          classStage = 4;
        } else {
          classStage = 1;
        }
        classHistory = nextState.classHistory && typeof nextState.classHistory === 'object' ? { ...nextState.classHistory } : {};
        saveClassEvolutionState();
        try {
          localStorage.setItem('gatework-hunter-class', hunterClass);
          if (classLocked) localStorage.setItem('gatework-class-locked', '1');
          else localStorage.removeItem('gatework-class-locked');
          if (mythicAscended) localStorage.setItem('gatework-mythic-ascended', '1');
          else localStorage.removeItem('gatework-mythic-ascended');
        } catch {}
      }
      renderRankAndGoal();
      if (!silent) onChange?.(snapshot());
    },
    getOutreach: () => outreach.map(o => ({ ...o })),
    getWeeklyGoal: () => weeklyGoal,
    setOutreachAndGoal(nextOutreach, nextGoal) {
      if (Array.isArray(nextOutreach)) outreach = nextOutreach;
      if (typeof nextGoal === 'number' && nextGoal >= 1) weeklyGoal = Math.round(nextGoal);
      saveOutreach();
      render();
    },
    editCallsign: promptLockCallsign,
    refreshIdentity: () => renderRankAndGoal(),
    resetGuestIdentity() {
      hunterName = 'HUNTER';
      nameLocked = false;
      hunterGuild = '';
      hunterClass = 'ASSASSIN';
      classLocked = false;
      mythicAscended = false;
      classStage = 1;
      classHistory = {};
      lastReadyStage = null;
      adminSandboxXp = 0;
      statAlloc = { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 };
      try {
        sessionStorage.removeItem('gatework-admin-sandbox-xp');
        localStorage.removeItem('gatework-hunter-name');
        localStorage.removeItem('gatework-name-locked');
        localStorage.removeItem('gatework-hunter-guild');
        localStorage.removeItem('gatework-hunter-class');
        localStorage.removeItem('gatework-class-locked');
        localStorage.removeItem('gatework-mythic-ascended');
        localStorage.removeItem('gatework-class-stage');
        localStorage.removeItem('gatework-class-history');
        saveStatAlloc();
      } catch {}
      renderRankAndGoal();
    },
    lockClass(chosenClass) {
      if (!HUNTER_CLASSES.includes(chosenClass)) return false;
      const signedIn = hasSignedAccount();
      if (signedIn && classLocked) return false;
      hunterClass = chosenClass;
      mythicAscended = false;
      classStage = 1;
      classHistory = {};
      lastReadyStage = null;
      saveClassEvolutionState();
      try { localStorage.removeItem('gatework-mythic-ascended'); } catch {}
      if (signedIn) {
        classLocked = true;
        try {
          localStorage.setItem('gatework-hunter-class', hunterClass);
          localStorage.setItem('gatework-class-locked', '1');
        } catch {}
        feedback.textContent = `Job Change Complete! Bound as ${hunterClass} to your signed-in account.`;
      } else {
        classLocked = false;
        try {
          localStorage.setItem('gatework-hunter-class', hunterClass);
          localStorage.removeItem('gatework-class-locked');
        } catch {}
        feedback.textContent = `Class switched to ${hunterClass} (guest mode — change anytime; sign in to bind).`;
      }
      renderRankAndGoal();
      onChange?.(snapshot());
      return { ok: true, bound: signedIn, hunterClass };
    },
    advanceEvolutionStage() {
      const payload = buildEvolutionPayload();
      const five = payload.fiveStage;
      if (!five.nextStage) return { ok: false, reason: 'Already at Stage 5 Mythic Apex!' };
      if (!five.levelReady) return { ok: false, reason: `Need LV.${five.nextMinLevel} (${five.nextMinXp.toLocaleString()} XP)` };
      if (!five.statReady) {
        const rec = five.recommendedNext;
        return {
          ok: false,
          reason: `Need ${five.requiredStatPts}/${five.requiredStatPts} allocated in your chosen stat (best: ${rec?.stat || 'STAT'} ${rec?.allocValue || 0}/${five.requiredStatPts})`,
        };
      }
      const chosen = five.recommendedNext;
      if (!chosen) return { ok: false, reason: 'No evolution branch available.' };
      const base = getBaseClass(hunterClass);
      const targetStage = five.nextStage;
      classStage = targetStage;
      if (targetStage === 2) {
        classHistory = { ...classHistory, stage2: chosen.name, stage2Stat: chosen.stat };
        // Stage 2 is strictly NON-MONARCH: keep hunterClass on baseClass so Monarch rosters stay locked until Stage 4
        hunterClass = base;
        mythicAscended = false;
      } else if (targetStage === 3) {
        classHistory = {
          ...classHistory,
          stage3: chosen.name,
          stage3Stat: chosen.stat,
          stage3Combo: chosen.comboTag || `${classHistory.stage2Stat || 'INT'} × ${chosen.stat}`,
        };
        // Stage 3 is strictly NON-MONARCH stat-combo mastery
        hunterClass = base;
        mythicAscended = false;
      } else if (targetStage === 4) {
        classHistory = { ...classHistory, stage4: chosen.name, stage4Stat: chosen.stat };
        // Stage 4 unlocks Sovereign Monarch profile + 12-Tier Monarch Ladder & Roster
        if (chosen.legacyTarget && HUNTER_CLASSES.includes(chosen.legacyTarget)) {
          hunterClass = chosen.legacyTarget;
        }
        mythicAscended = false;
      } else if (targetStage === 5) {
        classHistory = { ...classHistory, stage5: chosen.name, stage5Stat: chosen.stat };
        mythicAscended = true;
      }
      justEvolvedOpenLadder = true;
      saveClassEvolutionState();
      try {
        localStorage.setItem('gatework-hunter-class', hunterClass);
        if (mythicAscended) localStorage.setItem('gatework-mythic-ascended', '1');
        else localStorage.removeItem('gatework-mythic-ascended');
      } catch {}
      feedback.textContent = `STAGE ${targetStage} AWAKENED! Evolved into ${chosen.crest} ${chosen.name}!`;
      render();
      onChange?.(snapshot());
      return {
        ok: true,
        stage: targetStage,
        baseClass: base,
        hunterClass,
        chosen,
        stageVis: resolveActiveStageVisual(),
      };
    },
    getClassStage: () => classStage,
    getClassHistory: () => ({ ...classHistory }),
    getActiveStageVisual: resolveActiveStageVisual,
    getActiveRosterMeta: resolveStageRoster,
    getVitals: () => ({ ...lastVitals }),
    adminSetStage(targetStage = 1, statOverride = null, { sync = false } = {}) {
      const stg = Math.max(1, Math.min(5, Math.floor(Number(targetStage) || 1)));
      const base = getBaseClass(hunterClass);
      const stat = STAT_KEYS.includes(statOverride) ? statOverride : null;
      const nextHist = {};
      let nextClass = base;
      let nextMythic = false;
      if (stg >= 2) {
        const s2List = STAGE2_CLASSES[base] || [];
        const s2 = (stat && s2List.find(b => b.stat === stat)) || s2List[0];
        nextHist.stage2 = s2.name;
        nextHist.stage2Stat = s2.stat;
      }
      if (stg >= 3) {
        const s3List = getStage3Branches(base, nextHist.stage2Stat || 'INT');
        const s3 = (stat && s3List.find(b => b.stat === stat)) || s3List[0];
        nextHist.stage3 = s3.name;
        nextHist.stage3Stat = s3.stat;
        nextHist.stage3Combo = s3.comboTag;
      }
      if (stg >= 4) {
        const s4List = STAGE4_MONARCHS[base] || [];
        const s4 = (stat && s4List.find(b => b.stat === stat)) || s4List[0];
        nextHist.stage4 = s4.name;
        nextHist.stage4Stat = s4.stat;
        if (s4.legacyTarget && HUNTER_CLASSES.includes(s4.legacyTarget)) nextClass = s4.legacyTarget;
      }
      if (stg >= 5) {
        const s5List = STAGE5_MYTHICS[base] || [];
        const s5 = (stat && s5List.find(b => b.stat === stat)) || s5List[0];
        nextHist.stage5 = s5.name;
        nextHist.stage5Stat = s5.stat;
        nextMythic = true;
      }
      classStage = stg;
      classHistory = nextHist;
      hunterClass = nextClass;
      mythicAscended = nextMythic;
      justEvolvedOpenLadder = true;
      saveClassEvolutionState();
      try {
        localStorage.setItem('gatework-hunter-class', hunterClass);
        if (mythicAscended) localStorage.setItem('gatework-mythic-ascended', '1');
        else localStorage.removeItem('gatework-mythic-ascended');
      } catch {}
      render();
      if (sync) onChange?.(snapshot());
      return { ok: true, stage: classStage, hunterClass, stageVis: resolveActiveStageVisual() };
    },
    evolveClass(targetClass) {
      const evo = buildEvolutionPayload();
      if (evo.isEvolved) return { ok: false, reason: 'Already evolved' };
      if (!evo.unlocked) return { ok: false, reason: `Need ${evo.minXp} XP (LV.${evo.minLevel})` };
      const match = evo.recommendedBranch;
      if (!match || match.target !== targetClass) {
        return { ok: false, reason: `Your build currently unlocks ${match?.target || 'another branch'}` };
      }
      hunterClass = targetClass;
      justEvolvedOpenLadder = true;
      try {
        localStorage.setItem('gatework-hunter-class', hunterClass);
      } catch {}
      feedback.textContent = `HIDDEN CLASS AWAKENED! ${evo.baseClass} evolved into ${hunterClass} — your 12-Tier Awakening Ladder has transformed!`;
      render();
      onChange?.(snapshot());
      return { ok: true, baseClass: evo.baseClass, hunterClass };
    },
    ascendMythic() {
      const evo = buildEvolutionPayload();
      if (!evo.isEvolved) return { ok: false, reason: 'Complete your LV.20 Evolution first' };
      if (evo.isMythic) return { ok: false, reason: 'Already at Strongest Mythic Evolution' };
      if (!evo.mythicReady || !evo.mythicForm) return { ok: false, reason: `Need LV.${evo.mythicMinLevel} (${evo.mythicMinXp.toLocaleString()} XP)` };
      mythicAscended = true;
      justEvolvedOpenLadder = true;
      try {
        localStorage.setItem('gatework-mythic-ascended', '1');
      } catch {}
      feedback.textContent = `STRONGEST EVOLUTION AWAKENED! Ascended into ${evo.mythicForm.name}!`;
      render();
      onChange?.(snapshot());
      return { ok: true, baseClass: evo.baseClass, hunterClass, mythicForm: evo.mythicForm };
    },
    isMythicAscended: () => mythicAscended && isEvolvedClass(hunterClass),
    getMythicForm: () => (mythicAscended && isEvolvedClass(hunterClass) ? getMythicEvolution(hunterClass) : null),
    getEvolutionPayload: buildEvolutionPayload,
    isClassLocked: () => isEffectiveClassLocked(),
    isNameLocked: () => isEffectiveNameLocked(),
    getHunterClass: () => hunterClass,
    getHunterProfile: buildHunterProfilePayload,
    getProgression: buildProgressionPayload,
    markExtracted(jobId) {
      const id = String(jobId ?? '').trim();
      const target = entries.find(e => e.job.id === id);
      if (!target) return false;
      target.extracted = true;
      render();
      recordChange(`${target.job.company || target.job.title} promoted to Named Commander!`);
      return true;
    },
    adminGetSandboxXp: () => adminSandboxXp,
    adminSetSandboxXp(amount = 0) {
      const next = Math.max(0, Math.min(50000, Math.floor(Number(amount) || 0)));
      adminSandboxXp = next;
      try {
        if (next > 0) sessionStorage.setItem('gatework-admin-sandbox-xp', String(next));
        else sessionStorage.removeItem('gatework-admin-sandbox-xp');
      } catch {}
      render();
      return adminSandboxXp;
    },
    adminSetClass(nextClass, { mythic = false, sync = false } = {}) {
      if (!HUNTER_CLASSES.includes(nextClass)) return { ok: false, reason: 'Invalid class' };
      hunterClass = nextClass;
      mythicAscended = Boolean(mythic && isEvolvedClass(nextClass));
      classStage = mythicAscended ? 5 : isEvolvedClass(nextClass) ? 4 : 1;
      classHistory = {};
      justEvolvedOpenLadder = true;
      saveClassEvolutionState();
      try {
        localStorage.setItem('gatework-hunter-class', hunterClass);
        if (mythicAscended) localStorage.setItem('gatework-mythic-ascended', '1');
        else localStorage.removeItem('gatework-mythic-ascended');
      } catch {}
      render();
      if (sync) onChange?.(snapshot());
      return { ok: true, hunterClass, mythicAscended, classStage };
    },
    adminUnlockIdentity({ sync = true, resetPrompts = true } = {}) {
      nameLocked = false;
      classLocked = false;
      mythicAscended = false;
      classStage = 1;
      classHistory = {};
      saveClassEvolutionState();
      try {
        localStorage.removeItem('gatework-name-locked');
        localStorage.removeItem('gatework-class-locked');
        localStorage.removeItem('gatework-mythic-ascended');
        if (resetPrompts) {
          for (const key of Object.keys(localStorage)) {
            if (key.startsWith('gatework-evo20-prompted-') || key.startsWith('gatework-evo50-prompted-') || key.startsWith('gatework-evo-prompted-') || key.startsWith('gatework-evo-stg')) {
              localStorage.removeItem(key);
            }
          }
          for (const key of Object.keys(sessionStorage)) {
            if (key.startsWith('gatework-evo-stg') || key.startsWith('gatework-evo20-') || key.startsWith('gatework-evo50-')) {
              sessionStorage.removeItem(key);
            }
          }
        }
      } catch {}
      lastEvoUnlocked = null;
      lastMythicUnlocked = null;
      lastReadyStage = null;
      render();
      if (sync) onChange?.(snapshot());
      return { ok: true };
    },
    adminResetSandbox() {
      adminSandboxXp = 0;
      try { sessionStorage.removeItem('gatework-admin-sandbox-xp'); } catch {}
      render();
      return { ok: true };
    },
  };
}
