import { initBoards } from './boards.js';
import { initTracker } from './tracker.js';
import { initResumeImport } from './resume-import.js';
import { initApplication } from './application.js';
import { initAccount } from './account.js';
import { slConfirm, slPrompt } from './system-dialog.js';
import {
  AWAKENED_INTRO_KEY,
  computeHunterGold,
  createSoloAudio,
  defaultSoloState,
  exportVictoryCardPng,
  formatCountdown,
  getGateModifier,
  getMsUntilPhtMidnight,
  getPhtDateString,
  mountBossBattle,
  normalizeSoloState,
  openExtractionModal,
  playAwakeningCutscene,
  renderManaRadar,
  SHOP_ITEMS,
  showAwakeningIntro,
  SOLO_STATE_KEY,
  typewriteText,
} from './solo-system.js';
import { buildFollowUpTemplates, buildInterviewPrep, enhanceResumeBullets } from './prep.js';
import { BASE_CLASSES, CLASS_EVOLUTIONS, CLASS_PROFILES, getBaseClass, getClassRosterMeta, HUNTER_CLASSES, isEvolvedClass, MYTHIC_EVOLUTIONS, xpToLevel } from './gamify.js';
import {
  ACTIVE_SKILLS,
  canCastSkill,
  canEquipGear,
  computeGearBonuses,
  computeJejuRaidState,
  computeManaReading,
  computeVitalsMultiplier,
  curateInstantDungeonJobs,
  DUNGEON_KEY_TIERS,
  GEAR_BY_ID,
  GEAR_CATALOG,
  sanitizeEquippedGear,
} from './hunter-arsenal.js';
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
if (!['emerald', 'cyan', 'violet', 'amber', 'crimson', 'jade', 'ice', 'solar', 'abyss', 'dragon', 'radiance'].includes(currentAccent)) currentAccent = 'emerald';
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
let typingUntil = 0;
document.addEventListener('input', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
    typingUntil = Date.now() + 650;
  }
}, { capture: true, passive: true });
let soloState = normalizeSoloState(readLocal(SOLO_STATE_KEY, null));
const soloAudio = createSoloAudio({ isSfxEnabled: () => sfxEnabled });

function saveSoloState({ sync = true, rerender = true } = {}) {
  soloState = normalizeSoloState(soloState);
  writeLocal(SOLO_STATE_KEY, soloState);
  if (rerender) {
    renderDailyQuestPanel();
    renderJejuRaidPanel();
    renderActiveBuffsBar();
    updatePipelineStats();
  }
  if (sync && !applyingCloudState) account?.scheduleSync();
}

function getActiveGearBonuses() {
  try {
    const cls = typeof tracker !== 'undefined' ? (tracker?.getHunterClass?.() || 'ASSASSIN') : 'ASSASSIN';
    return computeGearBonuses(soloState?.equippedGear, cls);
  } catch {
    return { xpBonusPct: 0, goldBonusPct: 0, fatigueReductionPct: 0, powerScore: 0, items: [] };
  }
}

function isSkillActive(skillId) {
  return Number(soloState?.skillActiveUntil?.[skillId] || 0) > Date.now();
}

function getCurrentVitalsMultiplier() {
  const v = tracker?.getVitals?.() || { hpPct: 100, mpPct: 15, fatiguePct: 0 };
  const restored = isSkillActive('skill-blessing') || isSkillActive('skill-fortress');
  return {
    ...v,
    ...computeVitalsMultiplier({
      hpPct: v.hpPct,
      fatiguePct: v.fatiguePct,
      penaltyActive: Boolean(soloState?.penaltyActive),
      restored,
    }),
  };
}

function grantScaledReward({ bonusXp = 0, bonusGold = 0 } = {}) {
  const vm = getCurrentVitalsMultiplier();
  const xpGain = Math.round((Number(bonusXp) || 0) * vm.xpMult);
  const goldGain = Math.round((Number(bonusGold) || 0) * vm.goldMult);
  if (xpGain > 0) {
    soloState.bonusXp = (soloState.bonusXp || 0) + xpGain;
    addSessionXp(xpGain);
  }
  if (goldGain > 0) {
    soloState.bonusGold = (soloState.bonusGold || 0) + goldGain;
  }
  return { xpGain, goldGain, vm };
}

function enforceClassGearCompatibility(nextClass) {
  const before = soloState?.equippedGear || {};
  const clean = sanitizeEquippedGear(before, nextClass);
  const removed = [];
  for (const slot of ['weapon', 'armor', 'accessory']) {
    if (before[slot] && !clean[slot]) {
      removed.push(GEAR_BY_ID[before[slot]]?.name || before[slot]);
    }
  }
  if (removed.length) {
    soloState.equippedGear = clean;
    saveSoloState({ sync: true, rerender: false });
    showToast(`Unequipped class-restricted gear: ${removed.join(', ')}`);
  }
}

function noteDailyActivity(kind) {
  const todayPht = getPhtDateString();
  if (soloState.daily.date !== todayPht) {
    soloState = normalizeSoloState(soloState, todayPht);
  }
  if (soloState.penaltyActive) {
    soloState.penaltyActive = false;
    showToast('✓ Penalty Zone cleared! System restored to normal.');
  }
  soloState.lastActiveDate = todayPht;
  if (kind === 'review') soloState.daily.reviewed = Math.min(99, (soloState.daily.reviewed || 0) + 1);
  if (kind === 'tailor') soloState.daily.tailored = Math.min(99, (soloState.daily.tailored || 0) + 1);
  saveSoloState({ sync: kind === 'tailor', rerender: true });
}

function localIsoDate(daysOffset = 0) {
  const d = new Date();
  if (daysOffset) d.setDate(d.getDate() + daysOffset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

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
    const wordCount = resumeField.value.trim().split(/\s+/).filter(Boolean).length;
    byId('resume-badge').textContent = wordCount < 35
      ? `Résumé short (${wordCount} words — paste full text)`
      : `Résumé matching on · ${wordCount} words`;
    if (statResume) statResume.textContent = `${profile.terms.length} skills · ${wordCount}w`;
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
  onGenerated: () => {
    noteDailyActivity('tailor');
  },
  onMissingResume: () => {
    openResume();
    showToast('Add or paste your résumé first to generate a tailored application.');
  },
  onGenerated: (job, draft) => {
    if (job && draft) tracker.attachSnapshot?.(job, draft);
  },
  onSaveCleanResume: cleaned => {
    resumeText = cleaned;
    const field = byId('resume-text');
    if (field) field.value = cleaned;
    writeLocal(resumeStorageKey, cleaned);
    if (allJobs.length) renderResults();
    account?.scheduleSync();
  },
  onSaveDraft: (job, draft) => {
    if (!job) return;
    if (!tracker.isSaved(job)) tracker.save(job);
    tracker.attachSnapshot?.(job, draft);
    updateSaveButton();
    account?.scheduleSync();
  },
  onGeminiKeyChange: () => {
    account?.scheduleSync();
  },
});
const tracker = initTracker({
  container: byId('application-tracker'),
  isSignedIn: () => Boolean(account?.isSignedIn?.()),
  getBonusXp: () => soloState?.bonusXp || 0,
  getGearBonuses: () => getActiveGearBonuses(),
  getVitalsState: () => ({
    penaltyActive: Boolean(soloState?.penaltyActive),
    restored: isSkillActive('skill-blessing') || isSkillActive('skill-fortress'),
  }),
  onOpenOrb: () => openManaOrbDialog(),
  onOpenGear: () => openGearDialog(),
  onOpenSkills: () => openSkillsDialog(),
  onOpenKeys: () => openVaultKeysDialog(),
  onChange: () => {
    updateSaveButton();
    updatePipelineStats();
    renderDailyQuestPanel();
    renderJejuRaidPanel();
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
  onFollowUp: job => {
    if (job) openPrepDialog(job);
  },
  onExportBackup: () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      ...getLocalStateSnapshot(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gatework-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup JSON downloaded');
  },
  onImportBackup: parsed => {
    if (!parsed || typeof parsed !== 'object') return;
    applyCloudWorkspaceState(parsed);
    if (Array.isArray(parsed.applications)) tracker.replaceAll?.(parsed.applications);
    renderResults();
    account?.scheduleSync();
    showToast('Backup restored');
  },
  onStageChange: (job, status) => {
    const entry = tracker.list().find(e => e.job.id === job.id);
    if (status === 'Applied') {
      const gb = getActiveGearBonuses();
      let extraGold = Math.round(4 * ((gb.goldBonusPct || 0) / 100));
      if (isSkillActive('skill-sprint')) extraGold += 4;
      if (isSkillActive('skill-berserk')) extraGold += 4;
      if (isSkillActive('skill-stealth')) extraGold += 2;
      if (extraGold > 0) {
        const { goldGain, vm } = grantScaledReward({ bonusGold: extraGold });
        saveSoloState({ sync: true, rerender: true });
        if (goldGain > 0) spawnXpPopup(`🪙 +${goldGain} BONUS G`, { gold: true });
        else if (vm.status === 'PENALTY') showToast(vm.reason);
      }
    }
    if (status === 'Interviewing') {
      triggerSystemAlert('BOSS ENCOUNTER', `${job.company || 'Employer'} Interview · +8 XP · +15 G`, 'RED GATE ALERT');
      addSessionXp(8);
      spawnXpPopup('+8 XP · BOSS');
      triggerShockwave('#a855f7');
    } else if (status === 'Offer') {
      triggerSystemAlert('S-RANK REWARD', `${job.title} Offer · +20 XP · +50 G`, 'DUNGEON CLEARED', { arise: true });
      addSessionXp(20);
      spawnXpPopup('+20 XP · S-RANK', { gold: true });
      triggerShockwave('#fbbf24');
    }
    if ((status === 'Interviewing' || status === 'Offer') && !entry?.extracted) {
      setTimeout(() => {
        if (document.querySelector('dialog[open]')) return;
        openExtractionModal({
          job,
          status,
          hunterClass: tracker.getHunterClass?.() || 'ASSASSIN',
          audio: soloAudio,
          onConfirm: ({ grade }) => {
            tracker.markExtracted?.(job.id);
            const { goldGain } = grantScaledReward({ bonusGold: 6 });
            saveSoloState({ sync: true });
            manaSurgeUntil = Date.now() + 2600;
            triggerShockwave(grade?.color || '#a855f7');
            spawnXpPopup(`${grade?.icon || '⚡'} ${grade?.rank || 'COMMANDER'} · +${goldGain} G`, { gold: true });
          },
        });
      }, 1550);
    }
  },
  onLevelUp: (lvl, grade) => {
    triggerSystemAlert('LEVEL UP!', `HUNTER LV.${lvl} · ${grade} UNLOCKED`, 'SYSTEM AWAKENING', { arise: true });
    playSystemChime('levelup');
    spawnXpPopup(`⚡ LEVEL ${lvl}!`, { gold: true });
    triggerShockwave('#38bdf8');
  },
  onOpenLicense: profileData => openHunterLicense(profileData),
  onOpenProgression: progData => openProgressionDialog(progData),
  onChooseClass: currentCls => openClassDialog(currentCls),
  onOpenEvolve: payload => openEvolveDialog(payload),
  onEvolutionReady: payload => openEvolveDialog(payload, { surprise: true }),
  onRequestSignIn: () => byId('account-btn')?.click(),
  onExtractShadow: (job, status) => {
    const rm = tracker.getActiveRosterMeta?.() || getClassRosterMeta(tracker.getHunterClass?.() || 'ASSASSIN');
    const tierLabel = rm.offerTiers?.[0] || rm.interviewTiers?.[0] || 'PROMOTED';
    manaSurgeUntil = Date.now() + 2200;
    triggerShockwave(rm.color);
    triggerSystemAlert(rm.alertTag, `${job.company || job.title} (${status}) · PROMOTED TO ${rm.rosterTitle}`, rm.surgeTitle, { arise: true });
    spawnXpPopup(`${rm.actionLabel.split(' ')[0]} ${tierLabel}`, { gold: true });
  },
  onStatChange: ({ action, stat, amount }) => {
    if (action === 'spend') {
      playSystemChime('quest');
      spawnXpPopup(`+${amount} ${stat}`);
    } else if (action === 'auto') {
      playSystemChime('levelup');
      spawnXpPopup(`⚡ ${stat} BUILD (+${amount})`, { gold: true });
      triggerShockwave('#fbbf24');
    } else if (action === 'refund' || action === 'reset') {
      playSystemChime('ping');
    }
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
      hunterProfile: tracker.getHunterState?.() || null,
      soloSystem: soloState,
      geminiKey: (() => { try { return localStorage.getItem('job-radar-gemini-key') || ''; } catch { return ''; } })(),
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
      if (typeof cloud.filters.role === 'string') {
        role.value = cloud.filters.role.slice(0, 120);
        if (activePageName === 'jobs' && byId('topbar-search')) byId('topbar-search').value = role.value;
      }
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
      if (typeof cloud.filters.geminiKey === 'string') {
        try {
          const trimmedKey = cloud.filters.geminiKey.trim();
          if (trimmedKey) localStorage.setItem('job-radar-gemini-key', trimmedKey);
          else localStorage.removeItem('job-radar-gemini-key');
        } catch {}
      }
      if (Array.isArray(cloud.filters.resumeVault)) {
        resumeVault = cloud.filters.resumeVault;
        writeLocal(resumeVaultKey, resumeVault);
        renderResumeVault();
      }
      if (['emerald', 'cyan', 'violet', 'amber', 'crimson', 'jade', 'ice', 'solar', 'abyss', 'dragon', 'radiance'].includes(cloud.filters.accent)) {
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
      if (cloud.filters.hunterProfile && typeof cloud.filters.hunterProfile === 'object') {
        tracker.setHunterState?.(cloud.filters.hunterProfile, { silent: true });
        if (cloud.filters.hunterProfile.nameLocked || cloud.filters.hunterProfile.classLocked) {
          try { localStorage.setItem(AWAKENED_INTRO_KEY, '1'); } catch {}
        }
      }
      if (cloud.filters.soloSystem && typeof cloud.filters.soloSystem === 'object') {
        soloState = normalizeSoloState(cloud.filters.soloSystem);
        writeLocal(SOLO_STATE_KEY, soloState);
        renderDailyQuestPanel();
        renderJejuRaidPanel();
        renderActiveBuffsBar();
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
  onStatusChange: status => {
    const isAdminNow = Boolean(status?.user?.isAdmin);
    const adminBtn = byId('sl-admin-btn');
    if (adminBtn) adminBtn.hidden = !isAdminNow;
    if (!isAdminNow && tracker.adminGetSandboxXp?.() > 0) {
      tracker.adminResetSandbox?.();
    }
    if (status?.explicitLogout) {
      tracker.resetGuestIdentity?.();
    } else {
      tracker.refreshIdentity?.();
    }
    updatePipelineStats();
  },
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
    rankPill.innerHTML = `<span class="rank-pill-ico" aria-hidden="true">${g.rank.icon}</span><span class="rank-pill-name">[${g.rank.grade || 'E'}] ${g.rank.slTitle || g.rank.name}</span><span class="rank-pill-xp">${g.xp} XP</span>`;
  }
  const ariseBtn = byId('sl-arise-btn');
  if (ariseBtn) {
    const stageVis = tracker.getActiveStageVisual?.();
    const hClass = stageVis?.name || tracker.getHunterClass?.() || 'ASSASSIN';
    const rm = tracker.getActiveRosterMeta?.() || getClassRosterMeta(tracker.getHunterClass?.() || 'ASSASSIN');
    ariseBtn.textContent = rm.surgeLabel;
    ariseBtn.title = `${rm.surgeTitle} — Activate ${hClass} ${stageVis?.stage >= 5 ? 'Mythic' : 'Class'} Surge (Shift+A)`;
  }
  const interviewPill = byId('nav-interview-pill');
  if (interviewPill) {
    const todayIso = localIsoDate(0);
    const upcoming = tracker
      .list()
      .filter(e => e.status === 'Interviewing' && e.followUp && e.followUp >= todayIso)
      .sort((a, b) => a.followUp.localeCompare(b.followUp))[0];
    if (upcoming) {
      const diffDays = Math.round((Date.parse(upcoming.followUp) - Date.parse(todayIso)) / 86400000);
      interviewPill.hidden = false;
      interviewPill.textContent = diffDays <= 0 ? '🎯 Interview today' : `🎯 Interview in ${diffDays}d`;
      interviewPill.title = `${upcoming.job.title} at ${upcoming.job.company} (${upcoming.followUp})`;
    } else {
      interviewPill.hidden = true;
    }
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

let activePageName = 'jobs';
let boardSearchQuery = '';

function getActivePage() {
  return activePageName;
}

function showToast(message) {
  const toast = byId('jr-toast');
  if (!toast || !message) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 2400);
}

function filterJobBoards(raw = boardSearchQuery) {
  boardSearchQuery = String(raw || '').trim().toLowerCase();
  const cards = [...document.querySelectorAll('#platforms > *, #official-platforms > *')];
  let visible = 0;
  for (const card of cards) {
    const match = !boardSearchQuery || (card.textContent || '').toLowerCase().includes(boardSearchQuery);
    card.hidden = !match;
    if (match) visible += 1;
  }
  const summaryEl = byId('summary');
  if (summaryEl && cards.length) {
    if (boardSearchQuery) {
      summaryEl.textContent = `Showing ${visible} of ${cards.length} boards`;
    } else if (/^Showing \d+ of \d+ boards$/.test(summaryEl.textContent || '')) {
      summaryEl.textContent = `${cards.length} platforms & employer portals`;
    }
  }
}

function syncTopbarSearch() {
  const topSearch = byId('topbar-search');
  if (!topSearch) return;
  if (activePageName === 'pipeline') {
    topSearch.placeholder = 'Search pipeline…';
    topSearch.value = tracker.getSearch?.() || '';
  } else if (activePageName === 'boards') {
    topSearch.placeholder = 'Filter boards…';
    topSearch.value = boardSearchQuery;
  } else {
    topSearch.placeholder = 'Search roles…';
    topSearch.value = role.value || '';
  }
}

function setActivePage(page = 'jobs') {
  const target = ['jobs', 'pipeline', 'boards'].includes(page) ? page : 'jobs';
  activePageName = target;
  document.querySelectorAll('[data-page]').forEach(el => {
    el.hidden = el.dataset.page !== target;
  });
  document.querySelectorAll('[data-nav-page]').forEach(link => {
    if (link.dataset.navPage === target) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const nextUrl = target === 'jobs'
    ? `${location.pathname}${location.search}`
    : `#${target}`;
  if (target === 'jobs' ? location.hash : location.hash !== nextUrl) {
    history.replaceState(null, '', nextUrl);
  }
  syncTopbarSearch();
  const mobileBar = byId('mobile-detail-bar');
  if (mobileBar) mobileBar.hidden = target !== 'jobs' || !selectedJob;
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
  if (!hash) setActivePage('jobs');
  else if (['jobs', 'pipeline', 'boards'].includes(hash)) setActivePage(hash);
});

byId('hero-open-resume')?.addEventListener('click', openResume);

function applyAccent(accent = 'emerald', { silent = false } = {}) {
  currentAccent = ['emerald', 'cyan', 'violet', 'amber', 'crimson', 'jade', 'ice', 'solar', 'abyss', 'dragon', 'radiance'].includes(accent) ? accent : 'emerald';
  document.documentElement.dataset.accent = currentAccent;
  writeLocal(accentKey, currentAccent);
  document.querySelectorAll('#accent-picker [data-accent]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.accent === currentAccent));
  });
  if (!silent && !applyingCloudState) account?.scheduleSync();
}

document.querySelectorAll('#accent-picker [data-accent]').forEach(btn => {
  btn.addEventListener('click', () => {
    applyAccent(btn.dataset.accent);
    playSystemChime('ping');
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--mint').trim() || '#38bdf8';
    triggerShockwave(accent, window.innerWidth / 2, 56, 0.28);
  });
});

function appendHighlightedText(target, text, query) {
  const clean = String(text || '');
  const terms = String(query || '').trim().split(/\s+/).filter(t => t.length >= 2).slice(0, 5);
  if (!terms.length) {
    target.textContent = clean;
    return;
  }
  const rx = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  let last = 0;
  let m;
  while ((m = rx.exec(clean)) !== null) {
    if (m.index > last) target.append(document.createTextNode(clean.slice(last, m.index)));
    const mark = document.createElement('mark');
    mark.className = 'search-hl';
    mark.textContent = m[0];
    target.append(mark);
    last = rx.lastIndex;
  }
  if (last < clean.length) target.append(document.createTextNode(clean.slice(last)));
}

function renderResumeVault() {
  const listEl = byId('resume-vault-list');
  const cmpBtn = byId('vault-compare-btn');
  const cmpRes = byId('vault-compare-results');
  if (cmpBtn) cmpBtn.hidden = resumeVault.length < 2;
  if (cmpRes && resumeVault.length < 2) cmpRes.hidden = true;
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
let resumeMetaTimer = null;
resumeField.addEventListener('input', () => {
  const countEl = byId('resume-char-count');
  if (countEl) countEl.textContent = `${resumeField.value.length.toLocaleString()} / 25,000 chars`;
  clearTimeout(resumeMetaTimer);
  resumeMetaTimer = setTimeout(updateResumeMeta, 180);
});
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

setInterval(() => {
  if (notifyEnabled && !document.hidden) refreshJobs();
}, 15 * 60 * 1000);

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
  const clearBtn = button('Clear', () => {
    recentJobs = [];
    writeLocal(recentJobsKey, []);
    renderRecentJobs();
  }, 'mini-pill');
  bar.replaceChildren(
    element('span', 'Recently viewed:', 'fit-row-label'),
    ...recentJobs.slice(0, 6).map(j =>
      button(`${j.title.slice(0, 24)}${j.title.length > 24 ? '…' : ''}`, () => showJob(j))
    ),
    clearBtn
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
  if (byId('topbar-search') && activePageName === 'jobs') byId('topbar-search').value = '';
  role.focus();
  resetResults({ sync: true });
});

function updateFilterBadges() {
  const advCount = [
    byId('exclude-role')?.value?.trim(),
    byId('timezone-filter')?.value !== 'all',
    byId('level-filter')?.value !== 'all',
    byId('type-filter')?.value !== 'all',
    byId('min-pay-filter')?.value !== '0',
  ].filter(Boolean).length;
  const summaryEl = byId('more-filters-summary');
  if (summaryEl) {
    summaryEl.textContent = advCount
      ? `⚙ More filters (${advCount} active)`
      : '⚙ More filters (exclude, timezone, level, contract, min pay)';
  }
  const hasAny =
    Boolean(role.value.trim()) ||
    advCount > 0 ||
    byId('source-filter')?.value !== 'all' ||
    workMode !== 'all' ||
    byId('location')?.value !== 'Philippines';
  if (byId('reset-filters-btn')) byId('reset-filters-btn').hidden = !hasAny;
}

let hasPayOnly = false;
let phExplicitOnly = false;

byId('has-pay-btn')?.addEventListener('click', () => {
  hasPayOnly = !hasPayOnly;
  byId('has-pay-btn').setAttribute('aria-pressed', String(hasPayOnly));
  updateFilterBadges();
  resetResults({ sync: false });
});

byId('ph-explicit-btn')?.addEventListener('click', () => {
  phExplicitOnly = !phExplicitOnly;
  byId('ph-explicit-btn').setAttribute('aria-pressed', String(phExplicitOnly));
  updateFilterBadges();
  resetResults({ sync: false });
});

byId('vault-compare-btn')?.addEventListener('click', () => {
  const cmpRes = byId('vault-compare-results');
  if (!cmpRes || resumeVault.length < 2) return;
  const target = selectedJob || allJobs[0];
  if (!target) {
    cmpRes.hidden = false;
    cmpRes.textContent = 'Select a job listing first to compare your Vault résumés against it.';
    return;
  }
  const scored = resumeVault
    .map(v => {
      const prof = resumeProfile(v.text);
      const fit = analyzeJobFit(target, prof);
      return { v, pct: fit?.pct || 0, matched: fit?.matched?.length || 0 };
    })
    .sort((a, b) => b.pct - a.pct);
  cmpRes.hidden = false;
  cmpRes.replaceChildren(
    element('small', `Vault match vs. "${target.title}":`, 'fit-row-label'),
    ...scored.map((s, i) =>
      element('span', `${i === 0 ? '★ ' : ''}${s.v.name}: ${s.pct}% (${s.matched} skills)`, `job-tag${i === 0 ? ' match' : ''}`)
    )
  );
});

byId('reset-filters-btn')?.addEventListener('click', () => {
  hasPayOnly = false;
  phExplicitOnly = false;
  byId('has-pay-btn')?.setAttribute('aria-pressed', 'false');
  byId('ph-explicit-btn')?.setAttribute('aria-pressed', 'false');
  role.value = '';
  if (byId('topbar-search') && activePageName === 'jobs') byId('topbar-search').value = '';
  if (byId('exclude-role')) byId('exclude-role').value = '';
  if (byId('location')) byId('location').value = 'Philippines';
  if (byId('source-filter')) byId('source-filter').value = 'all';
  if (byId('age')) byId('age').value = '7';
  if (byId('timezone-filter')) byId('timezone-filter').value = 'all';
  if (byId('level-filter')) byId('level-filter').value = 'all';
  if (byId('type-filter')) byId('type-filter').value = 'all';
  if (byId('min-pay-filter')) byId('min-pay-filter').value = '0';
  workMode = 'all';
  document.querySelectorAll('#work-mode-group [data-work-mode]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.workMode === 'all'));
  });
  updateFilterBadges();
  resetResults({ sync: true });
  showToast('Filters reset');
});

for (const fid of ['role', 'exclude-role', 'location', 'source-filter', 'age', 'timezone-filter', 'level-filter', 'type-filter', 'min-pay-filter']) {
  byId(fid)?.addEventListener('input', updateFilterBadges);
  byId(fid)?.addEventListener('change', updateFilterBadges);
}

role.addEventListener('input', () => {
  if (activePageName === 'jobs' && byId('topbar-search') && byId('topbar-search').value !== role.value) {
    byId('topbar-search').value = role.value;
  }
});

let topbarSearchTimer = null;
byId('topbar-search')?.addEventListener('input', event => {
  const q = event.target.value;
  clearTimeout(topbarSearchTimer);
  topbarSearchTimer = setTimeout(() => {
    if (activePageName === 'pipeline') {
      tracker.setSearch?.(q);
    } else if (activePageName === 'boards') {
      filterJobBoards(q);
    } else {
      role.value = q;
      updateFilterBadges();
      resetResults({ sync: true });
    }
  }, 160);
});

byId('topbar-search')?.addEventListener('keydown', event => {
  if (event.key === 'Enter' && activePageName !== 'jobs') {
    event.preventDefault();
    const q = event.target.value;
    setActivePage('jobs');
    role.value = q;
    updateFilterBadges();
    resetResults({ sync: true });
    showToast(q.trim() ? `Searching live jobs for "${q.trim()}"` : 'Switched to Find jobs');
  }
});

byId('footer-top-link')?.addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

function jumpToRoleSearch() {
  const topSearch = byId('topbar-search');
  if (topSearch) {
    topSearch.focus();
    topSearch.select();
    return;
  }
  if (byId('role')?.closest('[data-page]')?.hidden) {
    setActivePage('jobs');
  }
  role.focus();
  role.select();
  role.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

byId('focus-search-btn')?.addEventListener('click', jumpToRoleSearch);

document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSystemConsole();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (document.querySelector('dialog[open]')) return;
  const key = event.key.toLowerCase();
  if (event.key === '/') {
    event.preventDefault();
    jumpToRoleSearch();
  } else if (activePageName === 'jobs' && (key === 'j' || key === 'k') && currentMatches.length) {
    event.preventDefault();
    const idx = currentMatches.findIndex(m => m.job.id === selectedJob?.id);
    const nextIdx = key === 'j'
      ? Math.min(currentMatches.length - 1, idx < 0 ? 0 : idx + 1)
      : Math.max(0, idx <= 0 ? 0 : idx - 1);
    const nextJob = currentMatches[nextIdx]?.job;
    if (nextJob) showJob(nextJob);
  } else if (event.shiftKey && key === 'a') {
    event.preventDefault();
    byId('sl-arise-btn')?.click();
  } else if (activePageName === 'jobs' && key === 'a' && selectedJob) {
    event.preventDefault();
    byId('apply-current-job')?.click();
  } else if (activePageName === 'jobs' && key === 's' && selectedJob) {
    event.preventDefault();
    byId('save-current-job')?.click();
  } else if (activePageName === 'jobs' && key === 'g' && selectedJob) {
    event.preventDefault();
    application.open(selectedJob);
  } else if (event.key === '1') {
    event.preventDefault();
    setActivePage('jobs');
    playSystemChime('ping');
  } else if (event.key === '2') {
    event.preventDefault();
    setActivePage('pipeline');
    playSystemChime('ping');
  } else if (event.key === '3') {
    event.preventDefault();
    setActivePage('boards');
    playSystemChime('ping');
  } else if (key === 'f') {
    event.preventDefault();
    byId('sl-focus-toggle')?.click();
  } else if (key === 'd') {
    event.preventDefault();
    byId('sl-instant-dungeon')?.click();
  } else if (key === 'l') {
    event.preventDefault();
    openHunterLicense();
  } else if (key === 'r') {
    event.preventDefault();
    byId('refresh-jobs')?.click();
  } else if (event.key === '?') {
    event.preventDefault();
    openKeybindDialog();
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

const COMPANY_DOMAIN_MAP = {
  canva: 'canva.com',
  alorica: 'alorica.com',
  ubisoft: 'ubisoft.com',
  sutherland: 'sutherlandglobal.com',
  bosch: 'bosch.com',
  scale: 'scale.com',
  'scale ai': 'scale.com',
  outlier: 'outlier.ai',
  'outlier ai': 'outlier.ai',
  dataannotation: 'dataannotation.tech',
  appen: 'appen.com',
  telus: 'telusinternational.com',
  'telus digital': 'telusdigital.com',
  accenture: 'accenture.com',
  concentrix: 'concentrix.com',
  taskus: 'taskus.com',
  teleperformance: 'teleperformance.com',
  turing: 'turing.com',
  mercor: 'mercor.com',
  alignerr: 'alignerr.com',
  mindrift: 'mindrift.ai',
  invisible: 'invisible.co',
  rws: 'rws.com',
  innodata: 'innodata.com',
  welocalize: 'welocalize.com',
  lionbridge: 'lionbridge.com',
  transperfect: 'transperfect.com',
  anthropic: 'anthropic.com',
  openai: 'openai.com',
  vercel: 'vercel.com',
  linear: 'linear.app',
  stripe: 'stripe.com',
  figma: 'figma.com',
  notion: 'notion.so',
  supabase: 'supabase.com',
  cloudflare: 'cloudflare.com',
  automattic: 'automattic.com',
  gitlab: 'gitlab.com',
  github: 'github.com',
  atlassian: 'atlassian.com',
  shopify: 'shopify.com',
  databricks: 'databricks.com',
  datadog: 'datadoghq.com',
  coinbase: 'coinbase.com',
  kraken: 'kraken.com',
  okta: 'okta.com',
  deel: 'deel.com',
  remote: 'remote.com',
  zapier: 'zapier.com',
  hubspot: 'hubspot.com',
  mongodb: 'mongodb.com',
  twilio: 'twilio.com',
  sentry: 'sentry.io',
  canonical: 'canonical.com',
  elastic: 'elastic.co',
  grafana: 'grafana.com',
  hashicorp: 'hashicorp.com',
  postman: 'postman.com',
  docker: 'docker.com',
  snyk: 'snyk.io',
  crowdstrike: 'crowdstrike.com',
  snowflake: 'snowflake.com',
  intercom: 'intercom.com',
  zendesk: 'zendesk.com',
  wise: 'wise.com',
  revolut: 'revolut.com',
  circle: 'circle.com',
  discord: 'discord.com',
  reddit: 'reddit.com',
  dropbox: 'dropbox.com',
  asana: 'asana.com',
  clickup: 'clickup.com',
  miro: 'miro.com',
  webflow: 'webflow.com',
  airtable: 'airtable.com',
  retool: 'retool.com',
  posthog: 'posthog.com',
  gusto: 'gusto.com',
  rippling: 'rippling.com',
  brex: 'brex.com',
  ramp: 'ramp.com',
  mercury: 'mercury.com',
  andela: 'andela.com',
  toptal: 'toptal.com',
  bairesdev: 'bairesdev.com',
  elevenlabs: 'elevenlabs.io',
  replit: 'replit.com',
  modal: 'modal.com',
  vanta: 'vanta.com',
  resend: 'resend.com',
  perplexity: 'perplexity.ai',
  cohere: 'cohere.com',
  lilt: 'lilt.com',
  maya: 'maya.ph',
  sourcegraph: 'sourcegraph.com',
  wikimedia: 'wikimedia.org',
  mozilla: 'mozilla.org',
  duolingo: 'duolingo.com',
  coursera: 'coursera.org',
  pinterest: 'pinterest.com',
  robinhood: 'robinhood.com',
  celonis: 'celonis.com',
  spotify: 'spotify.com',
  airbnb: 'airbnb.com',
  palantir: 'palantir.com',
  buffer: 'buffer.com',
};

const FEED_DOMAIN_MAP = (() => {
  const map = {};
  for (const feed of feeds) {
    const key = String(feed.name || '').trim().toLowerCase();
    if (!key) continue;
    const m = String(feed.url || '').match(/(?:boards|postings|job-board)\/([^/?#]+)/i);
    if (!m) continue;
    const slug = m[1].toLowerCase().replace(/(?:inc|hq|global|-production|\d+)$/i, '');
    if (slug.includes('.')) {
      map[key] = slug;
    } else if (slug.length >= 2) {
      map[key] = `${slug}.com`;
    }
  }
  return map;
})();

const ATS_HOSTS = /(^|\.)(lever\.co|greenhouse\.io|grnh\.se|ashbyhq\.com|smartrecruiters\.com|remotive\.com|remoteok\.com|weworkremotely\.com|jobicy\.com|himalayas\.app|arbeitnow\.com|workingnomads\.com|workable\.com|bamboohr\.com|myworkdayjobs\.com|recruitee\.com|teamtailor\.com|breezy\.hr|icims\.com|jobvite\.com|linkedin\.com|indeed\.com|wellfound\.com|angel\.co|simplify\.jobs|glassdoor\.com|otta\.com|builtin\.com|flexjobs\.com)$/i;
const BAD_DOMAINS = new Set(['risedata.com']);

const EXACT_ONLY_COMPANIES = new Set(['remote', 'scale', 'modal', 'linear', 'buffer', 'circle', 'wise', 'ramp', 'mercury', 'discord', 'reddit', 'notion', 'stripe', 'figma']);

function resolveCompanyDomain(job) {
  for (const raw of [job?.applyUrl, job?.url]) {
    try {
      const host = new URL(raw).hostname.replace(/^www\./i, '').toLowerCase();
      if (host && !ATS_HOSTS.test(host) && !BAD_DOMAINS.has(host)) return host;
    } catch {}
  }
  const clean = String(job?.company || '').trim().toLowerCase();
  if (!clean) return '';
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(clean) && !BAD_DOMAINS.has(clean)) return clean;
  if (COMPANY_DOMAIN_MAP[clean]) return COMPANY_DOMAIN_MAP[clean];
  for (const [key, dom] of Object.entries(COMPANY_DOMAIN_MAP)) {
    if (EXACT_ONLY_COMPANIES.has(key)) continue;
    if (key.length >= 4 && new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(clean)) return dom;
  }
  if (FEED_DOMAIN_MAP[clean] && !BAD_DOMAINS.has(FEED_DOMAIN_MAP[clean])) return FEED_DOMAIN_MAP[clean];
  const srcKey = String(job?.source || '').trim().toLowerCase();
  if (FEED_DOMAIN_MAP[srcKey] && !BAD_DOMAINS.has(FEED_DOMAIN_MAP[srcKey])) return FEED_DOMAIN_MAP[srcKey];
  return '';
}

function createCompanyLogo(job) {
  const wrap = element('span', companyInitials(job?.company), 'company-monogram');
  const coStr = String(job?.company || '');
  let hash = 0;
  for (let i = 0; i < coStr.length; i++) hash = (hash * 31 + coStr.charCodeAt(i)) >>> 0;
  wrap.style.setProperty('--mono-hue', String(hash % 360));

  const directLogo = externalUrl(job?.logo);
  const domain = resolveCompanyDomain(job);
  const sources = [];
  if (directLogo) sources.push(directLogo);
  if (domain) {
    sources.push(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`);
    sources.push(`https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`);
  }
  if (!sources.length) return wrap;

  const img = document.createElement('img');
  img.className = 'company-logo-img';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.alt = '';
  img.style.opacity = '0';
  let idx = 0;
  const tryNext = () => {
    idx += 1;
    if (idx < sources.length) {
      img.src = sources[idx];
    } else {
      img.remove();
    }
  };
  img.onload = () => {
    if (img.naturalWidth > 16) {
      img.style.opacity = '1';
    } else {
      tryNext();
    }
  };
  img.onerror = tryNext;
  img.src = sources[0];
  wrap.append(img);
  return wrap;
}

function makeRow({ job, resumeMatch }) {
  const row = element('div', '', 'job-row');
  row.setAttribute('role', 'button');
  row.tabIndex = 0;
  const openRow = () => {
    showJob(job);
    markSelection();
    if (matchMedia('(max-width: 860px)').matches) {
      detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  row.addEventListener('click', openRow);
  row.addEventListener('keydown', event => {
    if (event.target === row && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openRow();
    }
  });
  row.dataset.jobId = job.id;
  row.setAttribute('aria-controls', 'job-detail');
  row.setAttribute('aria-pressed', String(selectedJob?.id === job.id));

  const head = element('div', '', 'job-row-head');
  const identity = element('div', '', 'job-row-identity');

  identity.append(createCompanyLogo(job));

  const titles = element('div', '', 'job-row-titles');
  const loc = formatCompactLocation(job.location, 1);
  const titleStrong = document.createElement('strong');
  appendHighlightedText(titleStrong, job.title, role.value);
  const metaLine = [job.company, loc.short, dateText(job)].filter(Boolean).join(' · ');
  titles.append(titleStrong, element('small', metaLine));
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

  const hideCardBtn = element('span', '×', 'quick-hide-pill');
  hideCardBtn.setAttribute('role', 'button');
  hideCardBtn.tabIndex = 0;
  hideCardBtn.title = 'Hide this listing';
  hideCardBtn.setAttribute('aria-label', `Hide ${job.title}`);
  const doHide = event => {
    event.stopPropagation();
    hiddenIds.add(job.id);
    writeLocal(hiddenJobsKey, [...hiddenIds]);
    renderSavedSearches();
    if (selectedJob?.id === job.id) selectedJob = null;
    renderResults();
    showToast('Listing hidden');
  };
  hideCardBtn.addEventListener('click', doHide);
  hideCardBtn.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      doHide(event);
    }
  });

  const headActions = element('div', '', 'row-head-actions');
  headActions.append(savedBadge, hideCardBtn);
  head.append(identity, headActions);
  row.append(head);

  const badges = element('span', '', 'row-badges');
  if (profile && resumeMatch >= 10) {
    const pct = Math.min(98, Math.max(18, Math.round(resumeMatch * 2.1)));
    const rankCls = pct >= 80 ? 'rank-s' : pct >= 60 ? 'rank-a' : pct >= 40 ? 'rank-b' : 'rank-c';
    const rankLetter = pct >= 80 ? 'S' : pct >= 60 ? 'A' : pct >= 40 ? 'B' : 'C';
    row.dataset.gateTier = rankLetter.toLowerCase();
    badges.append(element('span', `${rankLetter}-RANK · ${pct}%`, `gate-rank ${rankCls}`));
  } else if (job.date && Date.now() - job.date <= 24 * 3600000) {
    row.dataset.gateTier = 'fresh';
  }
  if (analyzeJobFlags(job).length) row.classList.add('has-caution-flags');
  const payInfo = parseCompensationPhp(job.description);
  const rawMatchPct = profile && resumeMatch >= 10 ? Math.min(98, Math.max(18, Math.round(resumeMatch * 2.1))) : 0;
  const gateMod = getGateModifier(job, rawMatchPct, { phpMonthly: payInfo?.phpMonthly || 0 });
  if (gateMod) {
    row.classList.add(gateMod.className);
    const modEl = element('span', gateMod.badge, `sl-mod-badge ${gateMod.kind === 'double' ? 'is-double' : 'is-red'}`);
    modEl.title = gateMod.tip;
    badges.append(modEl);
  }
  if (payInfo) {
    const shortPay = payInfo.raw.length <= 22 ? payInfo.raw : `~₱${Math.round(payInfo.phpMonthly / 1000)}k/mo`;
    badges.append(element('span', shortPay, 'job-tag pay'));
  }
  const flags = analyzeJobFlags(job);
  if (flags.some(f => f.level === 'warn')) {
    badges.append(element('span', '⚠ Caution', 'job-tag warn'));
  } else if (job.date && Date.now() - job.date <= 6 * 3600000) {
    badges.append(element('span', '⚡ New', 'job-tag fresh'));
  } else if (isRemoteJob(job) && !loc.short.toLowerCase().includes('remote')) {
    badges.append(element('span', 'Remote', 'job-tag'));
  }
  if (badges.childElementCount) row.append(badges);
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
  if (job?.id && selectedJob?.id !== job.id) {
    noteDailyActivity('review');
  }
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

  const loc = formatCompactLocation(job.location, 2);
  const header = element('div', '', 'detail-header detail-header-clean');
  const headerMain = element('div', '', 'detail-header-main');
  const setupText = job.workplace || (isRemoteJob(job) ? 'Remote' : '');
  const subParts = [job.company, loc.short, setupText && !loc.short.toLowerCase().includes(setupText.toLowerCase()) ? setupText : '', dateText(job)].filter(Boolean);
  headerMain.append(element('h3', job.title), element('p', subParts.join(' · '), 'company-line'));
  header.append(createCompanyLogo(job), headerMain);

  const wordCount = (job.description || '').trim() ? (job.description || '').trim().split(/\s+/).length : 0;
  const readMin = wordCount ? Math.max(1, Math.round(wordCount / 220)) : 0;
  const pay = extractCompensation(job.description);
  const tags = element('div', '', 'job-tags');
  for (const [label, cls] of [
    [pay, 'job-tag pay'],
    [job.kind, 'job-tag'],
    [wordCount >= 80 ? `~${readMin} min read` : '', 'job-tag'],
  ]) {
    if (!label) continue;
    if (![...tags.children].some(item => item.textContent.toLowerCase() === label.toLowerCase())) {
      tags.append(element('span', label, cls));
    }
  }

  const actions = element('div', '', 'actions detail-actions-clean');
  const apply = externalUrl(job.applyUrl || job.url);
  if (apply) {
    const applyLink = actionLink('Apply ↗', apply);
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

  const markAppliedBtn = button('Mark Applied', () => {
    const applied = tracker.markApplied(job);
    updateSaveButton();
    if (applied) {
      const payInfoNow = parseCompensationPhp(job.description);
      const fitNow = profile ? analyzeJobFit(job, profile) : null;
      const modNow = getGateModifier(job, fitNow?.pct || 0, { phpMonthly: payInfoNow?.phpMonthly || 0 });
      if (modNow?.bonusGold) {
        const { goldGain } = grantScaledReward({ bonusGold: modNow.bonusGold });
        saveSoloState({ sync: true });
        modNow.awardedGold = goldGain;
      }
      noteDailyActivity('apply');
      triggerSystemAlert(
        modNow ? `${modNow.short} CLEARED` : 'QUEST ACCEPTED',
        `${job.company || 'Employer'} · +2 XP${modNow ? ` · +${modNow.awardedGold ?? modNow.bonusGold} 🪙 BONUS GOLD` : ' · +4 🪙 G'}`,
        'NOTIFICATION'
      );
      addSessionXp(2);
      spawnXpPopup(modNow ? `+2 XP · +${modNow.awardedGold ?? modNow.bonusGold} G` : '+2 XP · APPLIED', { gold: Boolean(modNow) });
      triggerShockwave(modNow?.kind === 'double' ? '#a855f7' : modNow?.kind === 'red' ? '#f43f5e' : '#38bdf8');
    }
    message.textContent = applied ? 'Marked as Applied in your Quest Log.' : 'Already marked as Applied.';
  });
  markAppliedBtn.id = 'apply-current-job';
  actions.append(markAppliedBtn);

  const save = button('Save', () => {
    const saved = tracker.save(job);
    updateSaveButton();
    if (saved) {
      playSystemChime('ping');
      addSessionXp(5);
      spawnXpPopup('+5 XP · QUEST LOGGED');
    }
    message.textContent = saved ? 'Saved to your pipeline.' : 'Already saved.';
  });
  save.id = 'save-current-job';
  actions.append(save);

  // Clean overflow menu (⋯ More) for secondary recon & utility tools
  const moreMenu = document.createElement('details');
  moreMenu.className = 'sl-more-menu';
  moreMenu.append(element('summary', '⋯ More'));
  const moreList = element('div', '', 'sl-more-list');
  if (apply) {
    const copyBtn = button('Copy link', async () => {
      try {
        await navigator.clipboard.writeText(apply);
        showToast('Posting link copied ✓');
      } catch {
        message.textContent = apply;
      }
      moreMenu.open = false;
    });
    moreList.append(copyBtn);
  }
  const copySumBtn = button('Copy summary', async () => {
    const summaryText = `${job.title} @ ${job.company || 'Employer'} (${loc.short}${pay ? ` · ${pay}` : ''})${apply ? `\n${apply}` : ''}`;
    try {
      await navigator.clipboard.writeText(summaryText);
      showToast('Job summary copied ✓');
    } catch {
      message.textContent = summaryText;
    }
    moreMenu.open = false;
  });
  moreList.append(copySumBtn);
  if (job.company) {
    const intelLink = actionLink('🔍 Company Intel ↗', `https://www.google.com/search?q=${encodeURIComponent(`${job.company} reviews glassdoor salary`)}`);
    const peopleLink = actionLink('💼 LinkedIn Recon ↗', `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${job.company} recruiter`)}`);
    moreList.append(intelLink, peopleLink);
  }
  moreList.append(
    button('Hide listing', () => {
      hiddenIds.add(job.id);
      writeLocal(hiddenJobsKey, [...hiddenIds]);
      renderSavedSearches();
      selectedJob = null;
      renderResults();
    })
  );
  if (job.company) {
    moreList.append(
      button(`Mute ${job.company}`, () => {
        mutedCompanies.add(job.company.trim().toLowerCase());
        writeLocal(mutedCompaniesKey, [...mutedCompanies]);
        renderSavedSearches();
        selectedJob = null;
        renderResults();
      })
    );
  }
  moreMenu.append(moreList);
  actions.append(moreMenu);

  const returnBanner = element('div', '', 'apply-return-banner');
  returnBanner.id = 'apply-return-banner';
  returnBanner.hidden = true;

  const children = [backBar, header];

  const fitCheck = profile ? analyzeJobFit(job, profile) : null;
  if (fitCheck) {
    const pct = Math.round(fitCheck.pct ?? 0);
    const gRank = pct >= 80 ? 'S-RANK' : pct >= 60 ? 'A-RANK' : pct >= 40 ? 'B-RANK' : 'C-RANK';
    const gCls = pct >= 80 ? 'is-s' : pct >= 60 ? 'is-a' : pct >= 40 ? 'is-b' : 'is-c';
    const gaugeBox = element('div', '', `sl-gate-gauge sl-gate-gauge-slim ${gCls}`);
    const gHead = element('div', '', 'sl-gate-gauge-head');
    gHead.append(
      element('span', `${gRank} GATE`, 'sl-gate-gauge-rank'),
      element('strong', `${pct}% Match`, 'sl-gate-gauge-pct')
    );
    const gTrack = element('div', '', 'sl-gate-gauge-track');
    const gFill = element('div', '', 'sl-gate-gauge-fill');
    gFill.style.width = `${Math.max(8, pct)}%`;
    gTrack.append(gFill);
    gaugeBox.append(gHead, gTrack);
    children.push(gaugeBox);
  }

  if (tags.childElementCount) children.push(tags);
  children.push(actions, returnBanner, message);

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

  if (analyzeJobFlags(job).length) row.classList.add('has-caution-flags');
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
    const vetLink = (label, href) => {
      const link = actionLink(label, href);
      link.className = 'vet-link';
      return link;
    };
    vetRow.append(
      element('span', 'Vet company:', 'fit-row-label'),
      vetLink('Glassdoor ↗', `https://www.glassdoor.com/Search/results.htm?keyword=${qCo}`),
      vetLink('LinkedIn ↗', `https://www.linkedin.com/search/results/companies/?keywords=${qCo}`),
      vetLink('Reddit PH ↗', `https://www.google.com/search?q=${encodeURIComponent(`site:reddit.com/r/buhaydigital OR site:reddit.com/r/PHJobs "${job.company}"`)}`)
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

  const mobileBar = byId('mobile-detail-bar');
  if (mobileBar) {
    const mobileBtns = [];
    if (apply) mobileBtns.push(actionLink('Apply ↗', apply));
    mobileBtns.push(button('Generate draft', () => application.open(job), 'primary'));
    mobileBar.replaceChildren(...mobileBtns);
    mobileBar.hidden = activePageName !== 'jobs';
  }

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

let gateRankFilter = 'all';
byId('gate-rank-pills')?.querySelectorAll('[data-gate-rank]').forEach(btn => {
  btn.addEventListener('click', () => {
    gateRankFilter = btn.dataset.gateRank || 'all';
    byId('gate-rank-pills')?.querySelectorAll('[data-gate-rank]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.gateRank === gateRankFilter));
    });
    playSystemChime('ping');
    visibleCount = pageSize;
    renderResults();
  });
});

function filterByGateRank(matches) {
  if (gateRankFilter === 'all') return matches;
  if (gateRankFilter === 'fresh') {
    const cutoff = Date.now() - 86400000;
    return matches.filter(m => m.job.date && m.job.date >= cutoff);
  }
  if (gateRankFilter === 'pay') {
    return matches.filter(m => Boolean(extractCompensation(m.job.description)));
  }
  return matches.filter(m => {
    const raw = typeof m.resumeMatch === 'number' ? m.resumeMatch : (m.resumeMatch?.score ?? 0);
    const pct = raw >= 10 ? Math.min(98, Math.max(18, Math.round(raw * 2.1))) : 0;
    if (gateRankFilter === 'SA') return pct >= 60;
    if (gateRankFilter === 'S') return pct >= 80;
    if (gateRankFilter === 'A') return pct >= 60 && pct < 80;
    if (gateRankFilter === 'B') return pct >= 40 && pct < 60;
    return true;
  });
}

function updateGateRadar() {
  const bar = byId('sl-gate-radar');
  if (bar) bar.hidden = true;
}

function applyMatchesUI(rawMatches, keyword, location, source, workMode, days) {
  updateGateRadar(rawMatches);
  const matches = filterByGateRank(rawMatches);
  currentMatches = matches;
  renderManaRadar(byId('sl-mana-radar'), matches, {
    onSelectJob: picked => {
      showJob(picked);
      markSelection();
      playSystemChime('ping');
      detail?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
  });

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
  else if (gateRankFilter === 'SA' && !profile) copy = 'S/A-Rank filtering requires your résumé — upload it above or view all gates.';
  empty.append(element('p', copy));
  if (!loading && gateRankFilter !== 'all') {
    empty.append(button('Show all gates', () => {
      gateRankFilter = 'all';
      byId('gate-rank-pills')?.querySelectorAll('[data-gate-rank]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.gateRank === 'all'));
      });
      resetResults();
    }, 'primary'));
  }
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
    hasPayOnly,
    phExplicitOnly,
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

const JOBS_CACHE_KEY = 'job-radar-ph-jobs-cache';
function hydrateCachedJobsOnBoot() {
  try {
    const raw = localStorage.getItem(JOBS_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.jobs) && parsed.jobs.length && !allJobs.length) {
      allJobs = parsed.jobs;
      if (searchWorker) {
        searchWorker.postMessage({ type: 'setJobs', jobs: allJobs });
      } else {
        marketMedianPhp = computeMarketMedianPhp(allJobs);
        topSkills = extractTopSkills(allJobs, 8);
        renderSkillCloud();
      }
      renderResults();
      const status = byId('feed-status');
      if (status) status.textContent = `Showing ${allJobs.length} cached roles · Syncing live sources…`;
    }
  } catch {}
}
hydrateCachedJobsOnBoot();
if (!allJobs.length) {
  loadRemoteBoards()
    .then(res => {
      if (!allJobs.length && res?.jobs?.length) {
        allJobs = dedupeJobs(res.jobs);
        renderResults();
        const status = byId('feed-status');
        if (status) status.textContent = `Loaded ${allJobs.length} fast-board roles · Syncing remaining sources…`;
      }
    })
    .catch(() => {});
}

async function refreshJobs() {
  if (loading) return;
  clearTimeout(refreshTimer);
  loading = true;
  const refresh = byId('refresh-jobs');
  const status = byId('feed-status');
  const totalSources = feeds.length + remoteBoardNames.length;
  const hadCached = allJobs.length > 0;
  refresh.disabled = true;
  status.textContent = hadCached
    ? `Refreshing ${totalSources} sources in background…`
    : `Checking ${totalSources} live employer & remote sources…`;
  if (!hadCached) renderResults();

  const now = Date.now();
  const activeFeeds = feeds.filter(feed => {
    const h = feedHealth[feed.name];
    return !h || h.fails < 3 || now - h.lastFailAt > 15 * 60 * 1000;
  });

  let completedFeeds = 0;
  let lastRenderAt = Date.now();

  const [directResponses, remoteResult] = await Promise.all([
    allSettledBatched(activeFeeds, 36, async feed => {
      try {
        const items = await loadFeed(feed);
        cachedFeeds.set(feed.name, items);
        feedHealth[feed.name] = { fails: 0, lastFailAt: 0 };
        completedFeeds++;
        if (!hadCached && Date.now() >= typingUntil && Date.now() - lastRenderAt > 1400) {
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
      new Notification(`GATEWORK: ${freshMatches.length} new matching quest${freshMatches.length === 1 ? '' : 's'}`, {
        body: freshMatches.slice(0, 2).map(m => `${m.job.title} · ${m.job.company}`).join('\n'),
      });
    }
  }
  seenJobIds = new Set(deduped.map(j => j.id));
  allJobs = deduped;
  try {
    const compact = deduped
      .slice()
      .sort((a, b) => (b.date || 0) - (a.date || 0))
      .slice(0, 600)
      .map(j => ({ ...j, description: String(j.description || '').slice(0, 900) }));
    localStorage.setItem(JOBS_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), jobs: compact }));
  } catch {}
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
  if (event.target === role || event.target === excludeInput) {
    filtersTimer = setTimeout(() => resetResults({ sync: true }), 180);
  } else {
    resetResults({ sync: true });
  }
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
          <div>
            <div class="sl-modal-kicker"><span class="sl-diamond" aria-hidden="true"><span>!</span></span><span>BOSS INTERVIEW BRIEFING</span></div>
            <h2>INTERVIEW PREP, FOLLOW-UP &amp; BULLET ENHANCER</h2>
            <p class="application-job prep-job"></p>
          </div>
          <div class="actions">
            <button type="button" class="prep-ai-btn">✨ AI Prep &amp; STAR Answers</button>
            <button type="button" class="application-close prep-close sl-close-btn">✕ Close</button>
          </div>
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
  prepSec.append(element('h3', '1. Tailored Interview Questions & Boss Strikes'));
  let bossCtrl = null;
  for (const q of questions) {
    const card = element('div', '', 'prep-card');
    const strikeBtn = button('⚔ Strike Boss (Mastered)', () => {
      if (strikeBtn.dataset.hit === '1') return;
      strikeBtn.dataset.hit = '1';
      strikeBtn.className = 'sl-boss-strike-btn is-mastered';
      strikeBtn.textContent = '✓ MASTERED · CRITICAL HIT!';
      bossCtrl?.dealHit('CRITICAL HIT!');
    }, 'sl-boss-strike-btn');
    card.append(element('span', q.type, 'job-tag match'), element('strong', q.question), element('p', q.tip), strikeBtn);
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
  bossCtrl = mountBossBattle(body, {
    job,
    questionsCount: questions.length,
    audio: soloAudio,
    onBossDefeated: () => {
      const { xpGain, goldGain, vm } = grantScaledReward({ bonusXp: 4, bonusGold: 8 });
      soloState.bossClears = (soloState.bossClears || 0) + 1;
      saveSoloState({ sync: true });
      tracker.refreshIdentity?.();
      spawnXpPopup(vm.status === 'PENALTY' ? '⚠ PENALTY: REWARD FROZEN' : `🏆 BOSS CLEARED · +${xpGain} XP · +${goldGain} G`, { gold: xpGain > 0 });
      triggerShockwave('#fbbf24');
    },
  });
  const aiPrepBtn = prepDialog.querySelector('.prep-ai-btn');
  if (aiPrepBtn) {
    aiPrepBtn.onclick = async () => {
      let apiKey = '';
      try { apiKey = (localStorage.getItem('job-radar-gemini-key') || '').trim(); } catch {}
      if (!apiKey) {
        const entered = await slPrompt({
          tag: 'AI INTERVIEW PREP · GEMINI API KEY',
          title: 'Connect Gemini API Key',
          message: 'Paste your Gemini API key to generate tailored interview questions & STAR answers.',
          detail: 'Stored locally in your browser (and synced privately when signed in).',
          linkHref: 'https://aistudio.google.com/apikey',
          linkText: '✦ Get a free key at Google AI Studio ↗',
          placeholder: 'AIzaSy…',
          secret: true,
          confirmText: '⚡ Save & Generate',
          cancelText: 'Cancel',
          tone: 'system',
        });
        if (!entered) return;
        apiKey = entered.trim().replace(/^["']|["']$/g, '');
        if (!apiKey) return;
        try { localStorage.setItem('job-radar-gemini-key', apiKey); } catch {}
        account?.scheduleSync();
      }
      const orig = aiPrepBtn.textContent;
      aiPrepBtn.disabled = true;
      aiPrepBtn.textContent = 'Generating…';
      try {
        const prompt = `Generate 4 role-specific interview questions and short STAR sample answers for this candidate based strictly on their résumé and the job posting. Never invent fake jobs or metrics. Format each as:\n[Category] Question?\nAnswer: ...\n\nJob: ${job.title} at ${job.company}\nDescription: ${(job.description || '').slice(0, 1800)}\n\nRésumé:\n${resumeText.slice(0, 3500)}`;
        const res = await fetch('/api/polish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, apiKey }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.ok || !data?.text) throw new Error(data?.error || 'AI error');
        const blocks = String(data.text).trim().split(/\n{2,}/).filter(Boolean);
        const aiCards = blocks.slice(0, 5).map(block => {
          const [head, ...rest] = block.split('\n');
          const card = element('div', '', 'prep-card');
          const strikeBtn = button('⚔ Strike Boss (Mastered)', () => {
            if (strikeBtn.dataset.hit === '1') return;
            strikeBtn.dataset.hit = '1';
            strikeBtn.className = 'sl-boss-strike-btn is-mastered';
            strikeBtn.textContent = '✓ MASTERED · CRITICAL HIT!';
            bossCtrl?.dealHit('CRITICAL HIT!');
          }, 'sl-boss-strike-btn');
          card.append(element('span', 'AI Tailored', 'job-tag match'), element('strong', head.replace(/^\[([^\]]+)\]\s*/, '$1: ')), element('p', rest.join(' ')), strikeBtn);
          return card;
        });
        if (aiCards.length) {
          prepSec.replaceChildren(element('h3', '1. AI-Tailored Interview Questions & STAR Answers'), ...aiCards);
        }
        aiPrepBtn.textContent = 'AI Prep Ready ✓';
        setTimeout(() => { aiPrepBtn.textContent = orig; }, 1800);
      } catch {
        aiPrepBtn.textContent = 'AI unavailable';
        setTimeout(() => { aiPrepBtn.textContent = orig; }, 2000);
      } finally {
        aiPrepBtn.disabled = false;
      }
    };
  }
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

// Solo Leveling State (declared before initial render/refreshJobs to prevent TDZ)
let sfxEnabled = readLocal('job-radar-sfx', true) !== false;
let fxCalmMode = readLocal('gatework-fx-mode', 'max') === 'calm';
let sessionXpEarned = 0;
const lastVisitTs = Number(readLocal('gatework-last-visit', 0)) || 0;
writeLocal('gatework-last-visit', Date.now());
let manaSurgeUntil = 0;
let activeSurgeColor = '#a855f7';
let alertTimer;
const shockwaves = [];
const cursorTrails = [];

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

function addSessionXp(delta) {
  sessionXpEarned += delta;
  const el = byId('sl-session-xp');
  if (el) el.textContent = `SESSION: +${sessionXpEarned} XP`;
}

// Hunter Class Selector (Free switching for guests; binds once signed in)
const classDialog = byId('sl-class-dialog');
const classGrid = byId('sl-class-grid');
const classBadge = byId('sl-class-badge');
const classWarnBox = byId('sl-class-warning');
const classWarnTitle = classWarnBox?.querySelector('strong');
const classWarnText = byId('sl-class-warn-text');
const classConfirmBtn = byId('sl-class-confirm');
let pendingClassChoice = '';

function openClassDialog(currentCls) {
  if (!classDialog || !classGrid) return;
  const signedIn = Boolean(account?.isSignedIn?.());
  if (tracker.isClassLocked?.()) {
    showToast(`Hunter Class (${tracker.getHunterClass?.()}) is bound to your signed-in account.`);
    return;
  }
  pendingClassChoice = currentCls ? getBaseClass(currentCls) : '';
  const renderGrid = () => {
    const classSignInBtn = byId('sl-class-signin');
    if (classSignInBtn) classSignInBtn.hidden = signedIn;
    if (classBadge) classBadge.textContent = signedIn ? 'ACCOUNT BIND' : '6 MAIN CLASSES';
    if (classWarnBox) classWarnBox.classList.toggle('is-guest', !signedIn);
    classGrid.replaceChildren(
      ...BASE_CLASSES.map(cls => {
        const info = CLASS_PROFILES[cls];
        const branches = CLASS_EVOLUTIONS[cls] || [];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `sl-class-card${pendingClassChoice === cls ? ' is-picked' : ''}`;
        card.style.setProperty('--cls-color', info.color);
        const branchChips = branches
          .map(b => `<span class="sl-branch-mini"><b>${b.stat}</b> · ❓</span>`)
          .join('');
        card.innerHTML = `
          <span class="sl-class-card-head"><span>${info.crest}</span><span>${cls}</span></span>
          <p>${info.tagline}</p>
          <div class="sl-branch-preview">${branchChips}</div>
        `;
        card.addEventListener('click', () => {
          pendingClassChoice = cls;
          playSystemChime('ping');
          renderGrid();
        });
        return card;
      })
    );
    if (pendingClassChoice) {
      const branches = CLASS_EVOLUTIONS[pendingClassChoice] || [];
      const statHints = branches.map(b => b.stat).join(' / ');
      if (classWarnTitle) {
        classWarnTitle.textContent = signedIn
          ? '[ ! ] PERMANENT BASE CLASS BINDING'
          : '[ ℹ ] GUEST MODE · SWITCH ANYTIME';
      }
      if (classWarnText) {
        classWarnText.textContent = signedIn
          ? `Signed in: binding ${pendingClassChoice} permanently sets your Base Class. Your ${statHints} build unlocks a 5-Stage Secret Path: LV.25 2nd Class → LV.50 3rd Class Stat-Combo → LV.75 Monarch → LV.100 Mythic! Weapons & class skills are strictly locked to ${pendingClassChoice}.`
          : `5-Stage Secret Path: LV.25 2nd Class → LV.50 3rd Class Stat-Combo → LV.75 Monarch → LV.100 Mythic! Weapons & class skills are strictly restricted to ${pendingClassChoice}. Switch freely as a guest, or sign in to bind.`;
      }
      if (classConfirmBtn) {
        classConfirmBtn.disabled = false;
        classConfirmBtn.textContent = signedIn
          ? `⚡ Bind ${pendingClassChoice} to Account`
          : `⚡ Choose ${pendingClassChoice}`;
      }
    } else if (classConfirmBtn) {
      classConfirmBtn.disabled = true;
    }
  };
  renderGrid();
  playSystemChime('quest');
  classDialog.showModal();
}

// 5-Stage Stat-Combo Class Evolution Chamber Modal
// Stage 1 (LV.1 Base) -> Stage 2 (LV.15 2nd Class, no Monarch) -> Stage 3 (LV.30 3rd Class Stat-Combo, no Monarch)
// -> Stage 4 (LV.50 Monarch Ascension) -> Stage 5 (LV.80 Mythic Class)
const evolveDialog = byId('sl-evolve-dialog');
const evolvePathEl = byId('sl-evolve-path');
const evolveGrid = byId('sl-evolve-grid');
const evolveStatusEl = byId('sl-evolve-status');
const evolveHintEl = byId('sl-evolve-hint');
const evolveBadgeEl = byId('sl-evolve-badge');
const evolveConfirmBtn = byId('sl-evolve-confirm');
const evolveBaseBtn = byId('sl-evolve-base-btn');
let pendingNextStage = 0;

function openEvolveDialog(payload, { surprise = false } = {}) {
  if (!evolveDialog || !evolveGrid) return;
  if (surprise && document.querySelector('dialog[open]')) return;
  const evo = payload || tracker.getEvolutionPayload?.();
  const five = evo?.fiveStage;
  const vis = evo?.stageVis;
  if (!evo || !five || !vis) return;
  const baseInfo = CLASS_PROFILES[five.baseClass] || CLASS_PROFILES.ASSASSIN;
  pendingNextStage = five.nextReady && five.nextStage ? five.nextStage : 0;

  const stageLabels = {
    2: 'STAGE 2 · 2ND CLASS PROMOTION (LV.25)',
    3: 'STAGE 3 · 3RD CLASS STAT-COMBO (LV.50)',
    4: 'STAGE 4 · MONARCH ASCENSION (LV.75)',
    5: 'STAGE 5 · MYTHIC CLASS TRANSCENDENCE (LV.100)',
  };

  const titleEl = byId('sl-evolve-title');
  if (titleEl) {
    titleEl.textContent = five.stage >= 5
      ? '🌌 STAGE 5 MYTHIC APEX · ALL SEALS BROKEN'
      : five.nextReady
        ? `⚡ ${stageLabels[five.nextStage] || 'EVOLUTION'} UNLOCKED!`
        : `5-STAGE EVOLUTION CHAMBER · STAGE ${five.stage}/5`;
  }
  if (evolveBadgeEl) {
    evolveBadgeEl.textContent = five.stage >= 5
      ? 'STAGE 5/5 · MYTHIC 🌌'
      : five.nextReady
        ? `STG ${five.nextStage} SEAL BROKEN ⚡`
        : `LV.${five.currentLevel}/${five.nextMinLevel} · ${five.xp.toLocaleString()}/${five.nextMinXp.toLocaleString()} XP`;
  }
  if (evolveBaseBtn) {
    evolveBaseBtn.hidden = Boolean(tracker.isClassLocked?.());
  }

  // 5-Stage Evolution Path Ribbon (zero spoilers for locked stages!)
  if (evolvePathEl) {
    const h = five.history || {};
    const nodes = [
      { n: 1, tag: 'STG 1 · LV.1', name: five.baseClass },
      { n: 2, tag: 'STG 2 · LV.25', name: five.stage >= 2 ? (h.stage2 || '2ND CLASS') : '❓ ???' },
      { n: 3, tag: 'STG 3 · LV.50', name: five.stage >= 3 ? (h.stage3 || '3RD COMBO') : '❓ ???' },
      { n: 4, tag: 'STG 4 · LV.75', name: five.stage >= 4 ? (h.stage4 || 'MONARCH') : '❓ ???' },
      { n: 5, tag: 'STG 5 · LV.100', name: five.stage >= 5 ? (h.stage5 || 'MYTHIC') : '❓ ???' },
    ];
    evolvePathEl.replaceChildren(
      ...nodes.map(st => {
        const el = element('div', '', `sl-evo-stg-node${st.n < five.stage ? ' is-done' : st.n === five.stage ? ' is-current' : ' is-locked'}`);
        el.innerHTML = `<small>${st.tag}</small><b>${st.name}</b>`;
        return el;
      })
    );
  }

  if (evolveStatusEl) {
    if (five.stage >= 5) {
      evolveStatusEl.innerHTML = `<div class="sl-evo-banner is-mythic"><strong>${vis.crest} ${vis.name}</strong><span>All 5 Evolution Stages complete! Path: ${five.baseClass} ▸ ${five.history.stage2 || '—'} ▸ ${five.history.stage3 || '—'} (${five.history.stage3Combo || 'COMBO'}) ▸ ${five.history.stage4 || '—'} ▸ ${vis.name}.</span></div>`;
    } else {
      const pct = Math.min(100, Math.round((five.xp / Math.max(1, five.nextMinXp)) * 100));
      const rec = five.recommendedNext;
      const comboExplain = five.nextStage === 3
        ? ` Your Stage 2 stat (<b>${five.stage2Stat}</b>) combines with whichever stat reaches exact <b>${five.requiredStatPts}/${five.requiredStatPts}</b> at LV.50 (Pure ${five.stage2Stat} or Hybrid ${five.stage2Stat} × Stat)!`
        : ` Reach <b>LV.${five.nextMinLevel}</b> AND allocate exact <b>${five.requiredStatPts}/${five.requiredStatPts}</b> Ability Points into 1 stat (strict Stage ${five.stage} cap: ${five.currentStatCap}/stat — no exceeding).`;
      const bannerCopy = five.nextReady
        ? `LV.${five.nextMinLevel} & exact <b>${five.requiredStatPts}/${five.requiredStatPts} ${rec?.stat}</b> achieved! Your <b>${five.nextStage === 3 ? (rec?.comboTag || rec?.stat) : rec?.stat}</b> resonance shattered the Stage ${five.nextStage} seal — click below to reveal &amp; awaken!`
        : five.levelReady && !five.statReady
          ? `LV.${five.nextMinLevel} reached ✓ — now allocate <b>${five.statPtsNeeded} more Ability Point(s)</b> into your chosen stat to hit <b>${five.requiredStatPts}/${five.requiredStatPts}</b> (current best: ${rec?.stat || 'STAT'} ${rec?.allocValue || 0}/${five.requiredStatPts}).`
          : `XP: ${five.xp.toLocaleString()}/${five.nextMinXp.toLocaleString()} (+${five.nextXpNeeded.toLocaleString()} XP needed) · Best Stat: <b>${rec?.stat || 'STAT'} ${rec?.allocValue || 0}/${five.requiredStatPts}</b>.${comboExplain}`;
      evolveStatusEl.innerHTML = `<div class="sl-evo-banner${five.nextReady ? ' is-done' : ''}"><strong>${vis.crest} ACTIVE (${vis.stageShort}): ${vis.name}</strong><span>${bannerCopy}</span><div class="sl-evo-xp-bar"><div style="width:${pct}%"></div></div></div>`;
    }
  }

  // Render the 5 hidden choices for the NEXT stage (100% spoiler-free!)
  if (five.nextBranches.length) {
    const cards = five.nextBranches.map(br => {
      const isReadyBranch = five.nextReady && br.isMatch;
      const isBuildMatch = br.isMatch && br.meetsReq;
      const card = document.createElement('div');
      card.className = `sl-evolve-card${isReadyBranch ? ' is-ready' : isBuildMatch ? ' is-match' : ' is-locked'}`;
      card.style.setProperty('--cls-color', vis.color || baseInfo.color || '#38bdf8');
      const pathPill = five.nextStage === 3 && br.comboTag ? `${br.comboTag} · ${five.requiredStatPts} PTS` : `${br.stat} ${five.requiredStatPts}/${five.requiredStatPts} · LV.${five.nextMinLevel}`;
      const stateLabel = isReadyBranch
        ? '★ SEAL BROKEN · READY'
        : br.meetsReq
          ? `✓ STAT MET (${br.allocValue}/${five.requiredStatPts}) · +${five.nextXpNeeded.toLocaleString()} XP`
          : `🔒 ${br.allocValue}/${five.requiredStatPts} ${br.stat} (+${br.missingForReq} PTS)`;
      const secretDesc = five.nextStage === 3
        ? (br.isPure
          ? `Pure ${br.stat} build (${br.comboTag}). Reach exact ${five.requiredStatPts}/${five.requiredStatPts} ${br.stat} at LV.50 to awaken this hidden non-Monarch 3rd Class.`
          : `Hybrid Stat-Combo (${br.comboTag})! Push ${br.stat} to exact ${five.requiredStatPts}/${five.requiredStatPts} at LV.50 to fuse with Stage 2 ${five.stage2Stat}.`)
        : five.nextStage === 2
          ? `Secret non-Monarch 2nd Class for ${five.baseClass}. Requires LV.25 & exact ${five.requiredStatPts}/${five.requiredStatPts} ${br.stat}.`
          : five.nextStage === 4
            ? `Secret Sovereign Monarch Ascension. Requires LV.75 & exact ${five.requiredStatPts}/${five.requiredStatPts} ${br.stat}.`
            : `Secret Transcendent Mythic Class. Requires LV.100 & exact ${five.requiredStatPts}/${five.requiredStatPts} ${br.stat}.`;
      card.innerHTML = `
        <div class="sl-evolve-card-top">
          <span class="sl-evolve-stat-pill">${pathPill}</span>
          <span class="sl-evolve-state">${stateLabel}</span>
        </div>
        <div class="sl-class-card-head"><span>❓</span><span>HIDDEN STAGE ${five.nextStage} CLASS</span></div>
        <p>${secretDesc}</p>
        <div class="sl-evolve-meta">
          <small>CLASS NAME: ???</small>
          <small>ALLOCATED ${br.stat}: ${br.allocValue} / ${five.requiredStatPts} (CAP ${five.currentStatCap})</small>
        </div>
      `;
      return card;
    });
    evolveGrid.replaceChildren(...cards);
  } else {
    const apexCard = document.createElement('div');
    apexCard.className = 'sl-evolve-card sl-mythic-seal-card is-ascended';
    apexCard.style.setProperty('--cls-color', vis.color || '#c084fc');
    apexCard.innerHTML = `
      <div class="sl-evolve-card-top">
        <span class="sl-evolve-stat-pill">STAGE 5 · LV.100 MYTHIC APEX</span>
        <span class="sl-evolve-state">🌌 TRANSCENDENT</span>
      </div>
      <div class="sl-class-card-head"><span>${vis.crest}</span><span>${vis.name}</span></div>
      <p>${vis.blurb || 'You have completed all 5 stages of Hunter Evolution.'}</p>
    `;
    evolveGrid.replaceChildren(apexCard);
  }

  if (evolveHintEl) {
    evolveHintEl.textContent = five.stage >= 5
      ? 'All 5 Evolution Stages unlocked — you stand at the pinnacle of GATEWORK.'
      : `Tip: Allocate or Reset Ability Points in your Status Window before LV.${five.nextMinLevel} to steer which of the 5 hidden ${five.nextStage === 3 ? 'stat-combo ' : ''}paths resonates!`;
  }

  if (evolveConfirmBtn) {
    if (five.stage >= 5) {
      evolveConfirmBtn.disabled = true;
      evolveConfirmBtn.textContent = `🌌 Mythic Apex: ${vis.name}`;
    } else if (five.nextReady) {
      const recTag = five.nextStage === 3 && five.recommendedNext?.comboTag ? five.recommendedNext.comboTag : (five.recommendedNext?.stat || 'BUILD');
      evolveConfirmBtn.disabled = false;
      evolveConfirmBtn.textContent = `⚡ Break Stage ${five.nextStage} (${recTag} ${five.requiredStatPts}/${five.requiredStatPts}) Seal`;
    } else if (five.levelReady && !five.statReady) {
      const rec = five.recommendedNext;
      evolveConfirmBtn.disabled = true;
      evolveConfirmBtn.textContent = `🔒 Allocate ${five.statPtsNeeded} More Stat Pt(s) (${rec?.stat || 'STAT'} ${rec?.allocValue || 0}/${five.requiredStatPts})`;
    } else {
      evolveConfirmBtn.disabled = true;
      evolveConfirmBtn.textContent = `🔒 Need LV.${five.nextMinLevel} (${five.xp.toLocaleString()}/${five.nextMinXp.toLocaleString()} XP) & ${five.requiredStatPts}/${five.requiredStatPts} Stat`;
    }
  }

  playSystemChime(surprise ? 'levelup' : 'quest');
  if (surprise) triggerShockwave(five.nextStage >= 4 ? '#f59e0b' : vis.color || '#38bdf8');
  evolveDialog.showModal();
}

byId('sl-evolve-close')?.addEventListener('click', () => evolveDialog?.close());
byId('sl-evolve-base-btn')?.addEventListener('click', () => {
  evolveDialog?.close();
  openClassDialog(tracker.getHunterClass?.());
});
evolveDialog?.addEventListener('click', e => {
  if (e.target === evolveDialog) evolveDialog.close();
});
evolveConfirmBtn?.addEventListener('click', async () => {
  if (!pendingNextStage) return;
  const signedIn = Boolean(account?.isSignedIn?.());
  if (signedIn) {
    const ok = await slConfirm({
      tag: `STAGE ${pendingNextStage} HIDDEN EVOLUTION`,
      title: `Break the Stage ${pendingNextStage} Seal?`,
      message: `Reveal and awaken your Stage ${pendingNextStage} hidden class based on your dominant stat build?`,
      detail: 'Once awakened, your Stage evolution is engraved into your Hunter progression history.',
      confirmText: `⚡ Awaken Stage ${pendingNextStage}`,
      cancelText: 'Not Yet',
      tone: pendingNextStage >= 4 ? 'gold' : 'warn',
    });
    if (!ok) return;
  }
  const res = tracker.advanceEvolutionStage?.();
  if (res?.ok && res.chosen) {
    pendingNextStage = 0;
    updatePipelineStats();
    const chosen = res.chosen;
    if (res.stage >= 5) applyAccent('amber');
    else if (res.stage === 4) applyAccent(getClassRosterMeta(res.hunterClass).accent);
    activeSurgeColor = chosen.color || '#a855f7';
    manaSurgeUntil = Date.now() + 3400;
    triggerShockwave(activeSurgeColor);
    setTimeout(() => triggerShockwave('#38bdf8'), 200);
    evolveDialog?.close();
    playAwakeningCutscene({
      stage: res.stage >= 5 ? 'lv50' : 'lv20',
      baseClass: res.baseClass,
      targetClass: chosen.name,
      stat: chosen.comboTag || chosen.stat || 'MANA',
      mythicForm: res.stage >= 5 ? chosen : null,
      audio: soloAudio,
      onComplete: () => {
        triggerSystemAlert(
          `${chosen.crest || '⚡'} ${chosen.name}`,
          `STAGE ${res.stage}/5 AWAKENED${chosen.comboTag ? ` (${chosen.comboTag})` : ''} · ${chosen.surgeLabel || 'NEW POWER'}!`,
          `STAGE ${res.stage} CLASS EVOLVED`,
          { arise: true }
        );
        spawnXpPopup(`⚡ ${chosen.name}`, { gold: true });
        setTimeout(() => openEvolveDialog(tracker.getEvolutionPayload?.()), 1100);
      },
    });
  } else if (res?.reason) {
    showToast(res.reason);
  }
});

byId('sl-class-cancel')?.addEventListener('click', () => classDialog?.close());
byId('sl-class-signin')?.addEventListener('click', () => {
  classDialog?.close();
  byId('account-btn')?.click();
});
classDialog?.addEventListener('click', e => {
  if (e.target === classDialog) classDialog.close();
});
classConfirmBtn?.addEventListener('click', async () => {
  if (!pendingClassChoice) return;
  const signedIn = Boolean(account?.isSignedIn?.());
  if (signedIn) {
    const ok = await slConfirm({
      tag: 'ACCOUNT BINDING CONFIRMATION',
      title: `Bind Hunter Class "${pendingClassChoice}"?`,
      message: `Permanently bind "${pendingClassChoice}" as your starting Base Class on this signed-in account?`,
      detail: 'This Base Class cannot be changed later. At LV.20 (475 XP) it evolves into a hidden build class, and at LV.50 (1,225 XP) it unlocks its Strongest Mythic Form.',
      confirmText: `⚡ Bind ${pendingClassChoice}`,
      cancelText: 'Choose Another',
      tone: 'warn',
    });
    if (!ok) return;
  }
  const res = tracker.lockClass?.(pendingClassChoice);
  if (res && res.ok !== false) {
    enforceClassGearCompatibility(pendingClassChoice);
    classDialog?.close();
    updatePipelineStats();
    const info = CLASS_PROFILES[pendingClassChoice];
    triggerShockwave(info?.color || '#a855f7');
    triggerSystemAlert(
      `CLASS: ${pendingClassChoice}`,
      signedIn
        ? 'BOUND TO SIGNED-IN ACCOUNT · LADDER & TITLES LOCKED'
        : 'GUEST CLASS SWITCHED · CHANGE ANYTIME UNTIL SIGN IN',
      signedIn ? 'ACCOUNT BINDING' : 'CLASS SWITCHED',
      { arise: true }
    );
    playSystemChime('levelup');
  }
});

// Close topbar HUD popover when clicking outside
document.addEventListener('click', e => {
  const hudMenu = byId('sl-hud-menu');
  if (hudMenu?.open && !hudMenu.contains(e.target)) {
    hudMenu.open = false;
  }
});

// 3D Holographic Hunter License Card Modal
const licenseDialog = byId('sl-license-dialog');
const licenseCard = byId('sl-license-card');
let lastLicenseText = '';
let lastLicenseData = null;

function exportLicensePng(data) {
  if (!data) return;
  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const accent = data.color || '#38bdf8';

  const bg = ctx.createLinearGradient(0, 0, 880, 500);
  bg.addColorStop(0, '#071124');
  bg.addColorStop(1, '#020612');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 880, 500);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 844, 464);

  ctx.fillStyle = accent;
  ctx.font = '700 18px monospace';
  ctx.fillText('HUNTERS ASSOCIATION · GATEWORK', 48, 64);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#93c5fd';
  ctx.fillText(`ID #GW-${data.idHash}`, 832, 64);
  ctx.textAlign = 'left';

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect?.(48, 100, 98, 98, 14);
  if (!ctx.roundRect) ctx.rect(48, 100, 98, 98);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '800 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(data.grade || 'E').slice(0, 3), 97, 165);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px sans-serif';
  ctx.fillText(String(data.name || 'HUNTER').slice(0, 22), 170, 134);
  ctx.fillStyle = accent;
  ctx.font = '700 22px sans-serif';
  ctx.fillText(String(data.title || 'Hunter').slice(0, 36), 170, 168);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 16px monospace';
  ctx.fillText(`GUILD: ${data.guild} · CLASS: ${data.hunterClass}`, 170, 198);

  const stats = Array.isArray(data.stats) ? data.stats : [];
  stats.forEach(([k, v], idx) => {
    const x = 48 + idx * 158;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, 244, 144, 96);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, 244, 144, 96);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 15px monospace';
    ctx.fillText(k, x + 16, 276);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px sans-serif';
    ctx.fillText(String(v), x + 16, 320);
  });

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 18px monospace';
  ctx.fillText(`LV.${data.level} · ${Number(data.xp || 0).toLocaleString()} XP · STREAK ${data.streak}d`, 48, 396);
  ctx.fillStyle = accent;
  ctx.font = '700 16px monospace';
  const sealText = `${data.bound ? 'ACCOUNT BOUND' : 'GUEST PREVIEW'} · ${data.rosterTitle || 'ROSTER'}: ${data.activeUnits ?? 0}`;
  ctx.fillText(sealText, 48, 434);

  const link = document.createElement('a');
  const slug = String(data.name || 'hunter').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = canvas.toDataURL('image/png');
  link.download = `gatework-license-${slug || 'hunter'}.png`;
  link.click();
}

function openHunterLicense(profileData) {
  if (!licenseDialog) return;
  const data = profileData || tracker.getHunterProfile?.();
  if (!data) return;
  const idHash = Math.abs([...`${data.name}${data.guild}`].reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 1024)) % 9000 + 1000;
  lastLicenseData = { ...data, idHash };
  byId('sl-lic-id').textContent = `ID #GW-${idHash}`;
  const gradeEl = byId('sl-lic-grade');
  gradeEl.textContent = data.grade;
  gradeEl.style.setProperty('--lic-color', data.color || '#38bdf8');
  licenseCard?.style.setProperty('--lic-color', data.color || '#38bdf8');
  if (licenseCard) {
    licenseCard.classList.remove('frame-obsidian', 'frame-goldfoil', 'frame-glitch');
    if (soloState.licenseFrame && soloState.licenseFrame !== 'default') {
      licenseCard.classList.add(`frame-${soloState.licenseFrame}`);
    }
  }
  byId('sl-lic-name').textContent = data.name;
  byId('sl-lic-rank').textContent = data.title;
  byId('sl-lic-guild').textContent = `GUILD: ${data.guild} · CLASS: ${data.hunterClass}${data.classLocked ? ' 🔒' : ''}`;
  byId('sl-lic-xp').textContent = `LV.${data.level} · ${data.xp.toLocaleString()} XP · 🔥 ${data.streak}d`;
  const sealEl = byId('sl-lic-seal');
  if (sealEl) {
    sealEl.textContent = `${data.bound ? '✓ ACCOUNT BOUND' : 'GUEST PREVIEW'} · ${data.rosterTitle || 'ROSTER'}: ${data.activeUnits ?? 0}`;
  }
  const statsBox = byId('sl-lic-stats');
  statsBox.replaceChildren(
    ...data.stats.map(([k, v]) => {
      const cell = document.createElement('div');
      cell.append(element('span', k), element('strong', String(v)));
      return cell;
    })
  );
  lastLicenseText = `HUNTERS ASSOCIATION · GATEWORK LICENSE #GW-${idHash}\nHUNTER: ${data.name} [${data.grade}] ${data.title}\nGUILD: ${data.guild} · CLASS: ${data.hunterClass}\nLV.${data.level} · ${data.xp} XP · ${data.stats.map(([k, v]) => `${k}:${v}`).join(' ')}\n${data.rosterTitle || 'ROSTER'}: ${data.activeUnits ?? 0} · ${data.bound ? 'ACCOUNT BOUND' : 'GUEST PREVIEW'}`;
  playSystemChime('quest');
  licenseDialog.showModal();
}

byId('sl-lic-export')?.addEventListener('click', () => {
  if (!lastLicenseData) return;
  exportLicensePng(lastLicenseData);
  showToast('Downloaded Hunter License PNG card');
});
byId('sl-lic-victory')?.addEventListener('click', () => {
  const data = lastLicenseData || tracker.getHunterProfile?.();
  if (!data) return;
  const offer = tracker.list().find(e => e.status === 'Offer');
  exportVictoryCardPng({
    profile: data,
    mythicForm: tracker.getMythicForm?.(),
    company: offer?.job?.company || data.guild,
    role: offer?.job?.title || '',
    frame: soloState.licenseFrame,
  });
  playSystemChime('reward');
  showToast('Downloaded "DUNGEON GATE CLEARED!" Victory Card PNG');
});

// 12-Tier Class Awakening Ladder & 7 Titles Inspector Modal
const ladderDialog = byId('sl-ladder-dialog');
function openProgressionDialog(progData) {
  if (!ladderDialog) return;
  const data = progData || tracker.getProgression?.();
  if (!data) return;
  const { hunterClass, baseClass, classStage, stageVis, classProfile, classRanks, currentRankIdx, xp, hunterLevel, titlesDefs } = data;
  const accent = classProfile?.color || '#38bdf8';
  ladderDialog.style.setProperty('--ladder-color', accent);
  const baseCls = baseClass || getBaseClass(hunterClass);
  const stg = Number(classStage) || 1;
  const titleEl = byId('sl-ladder-title');
  if (titleEl) {
    titleEl.textContent = stg >= 5
      ? `${stageVis?.crest || '🌌'} ${hunterClass} · STAGE 5 MYTHIC LADDER`
      : stg >= 4
        ? `${stageVis?.crest || '👑'} ${baseCls} ▸ ${hunterClass} · STAGE 4 MONARCH LADDER`
        : stg >= 2
          ? `${stageVis?.crest || '✦'} ${baseCls} ▸ ${hunterClass} · STAGE ${stg} LADDER`
          : `${classProfile?.crest || '⚔'} ${hunterClass} · LADDER & TITLES`;
  }
  const unlockedCount = titlesDefs.filter(t => t.unlocked).length;
  const badgeEl = byId('sl-ladder-badge');
  if (badgeEl) badgeEl.textContent = `LV.${hunterLevel} · ${xp} XP · ${unlockedCount}/${titlesDefs.length} TITLES`;
  const metaEl = byId('sl-ladder-head-meta');
  if (metaEl) metaEl.textContent = `${classProfile?.tagline || ''} — Total XP includes Quest XP + allocated Stat bonuses.`;

  const listEl = byId('sl-ladder-list');
  if (listEl) {
    listEl.replaceChildren(
      ...classRanks.map((tier, idx) => {
        const isCurrent = idx === currentRankIdx;
        const isDone = idx < currentRankIdx;
        const row = document.createElement('div');
        row.className = `sl-ladder-tier${isCurrent ? ' is-current' : isDone ? ' is-done' : ''}`;
        const needed = Math.max(0, tier.minXp - xp);
        const stateText = isCurrent ? '◈ CURRENT' : isDone ? '✓ UNLOCKED' : `+${needed} XP`;
        row.innerHTML = `
          <span class="sl-ladder-grade" style="background:${tier.color}">${tier.grade || 'E'}</span>
          <div class="sl-ladder-tier-copy">
            <strong><span class="sl-ladder-ico" aria-hidden="true">${tier.icon}</span><span>${tier.slTitle || tier.name}</span></strong>
            <small>${tier.minXp.toLocaleString()} XP required</small>
          </div>
          <span class="sl-ladder-state">${stateText}</span>
        `;
        return row;
      })
    );
  }

  const titlesEl = byId('sl-ladder-titles');
  if (titlesEl) {
    titlesEl.replaceChildren(
      ...titlesDefs.map(t => {
        const row = document.createElement('div');
        row.className = `sl-ladder-title-row${t.unlocked ? ' is-unlocked' : ''}`;
        row.innerHTML = `
          <span class="sl-ladder-title-ico">${t.icon}</span>
          <div class="sl-ladder-tier-copy">
            <strong>${t.name}</strong>
            <small>${t.req}</small>
          </div>
          <span class="sl-ladder-state">${t.unlocked ? '✓ UNLOCKED' : '🔒 LOCKED'}</span>
        `;
        return row;
      })
    );
  }

  playSystemChime('quest');
  ladderDialog.showModal();
}
byId('sl-ladder-close')?.addEventListener('click', () => ladderDialog?.close());
ladderDialog?.addEventListener('click', e => {
  if (e.target === ladderDialog) ladderDialog.close();
});

licenseCard?.addEventListener('pointermove', e => {
  const rect = licenseCard.getBoundingClientRect();
  const px = (e.clientX - rect.left) / rect.width;
  const py = (e.clientY - rect.top) / rect.height;
  licenseCard.style.setProperty('--rx', `${((0.5 - py) * 16).toFixed(1)}deg`);
  licenseCard.style.setProperty('--ry', `${((px - 0.5) * 18).toFixed(1)}deg`);
  licenseCard.style.setProperty('--fx', `${Math.round(px * 100)}%`);
  licenseCard.style.setProperty('--fy', `${Math.round(py * 100)}%`);
});
licenseCard?.addEventListener('pointerleave', () => {
  licenseCard.style.setProperty('--rx', '0deg');
  licenseCard.style.setProperty('--ry', '0deg');
});
byId('sl-lic-close')?.addEventListener('click', () => licenseDialog?.close());
byId('sl-lic-copy')?.addEventListener('click', async () => {
  const btn = byId('sl-lic-copy');
  try {
    await navigator.clipboard.writeText(lastLicenseText);
    if (btn) { btn.textContent = '✓ License Copied'; setTimeout(() => { btn.textContent = '📋 Copy License Text'; }, 1600); }
  } catch {}
});
licenseDialog?.addEventListener('click', e => {
  if (e.target === licenseDialog) licenseDialog.close();
});

// FX Intensity Toggle (Max / Calm)
const fxBtn = byId('sl-fx-toggle');
function syncFxMode() {
  document.documentElement.dataset.fx = fxCalmMode ? 'calm' : 'max';
  if (fxCalmMode) {
    const c = byId('mana-canvas');
    c?.getContext?.('2d')?.clearRect(0, 0, c.width, c.height);
  }
  if (fxBtn) {
    fxBtn.setAttribute('aria-pressed', String(!fxCalmMode));
    fxBtn.textContent = fxCalmMode ? '○ FX: Calm' : '✦ FX: Max';
  }
}
syncFxMode();
fxBtn?.addEventListener('click', () => {
  fxCalmMode = !fxCalmMode;
  writeLocal('gatework-fx-mode', fxCalmMode ? 'calm' : 'max');
  syncFxMode();
  showToast(fxCalmMode ? 'Visual FX set to Calm mode' : 'Visual FX set to Max Overdrive');
});

// Raid Focus Mode (f)
const focusToggleBtn = byId('sl-focus-toggle');
focusToggleBtn?.addEventListener('click', () => {
  const active = document.body.classList.toggle('sl-focus-mode');
  focusToggleBtn.setAttribute('aria-pressed', String(active));
  focusToggleBtn.textContent = active ? '✕' : '⛶';
  focusToggleBtn.title = active ? 'Exit Focus Mode (f)' : 'Focus Mode (f)';
  playSystemChime('ping');
  showToast(active ? 'Focus Mode ON — Press F to exit' : 'Focus Mode OFF');
});

// Compact / Cozy Job List Density Toggle
const densityBtn = byId('sl-density-toggle');
let denseMode = Boolean(readLocal('gatework-dense', false));
function syncDensity() {
  results?.classList.toggle('is-dense', denseMode);
  if (densityBtn) {
    densityBtn.setAttribute('aria-pressed', String(denseMode));
    densityBtn.textContent = denseMode ? '☰' : '⊞';
    densityBtn.title = denseMode ? 'Switch to cozy cards' : 'Switch to dense cards';
  }
}
syncDensity();
densityBtn?.addEventListener('click', () => {
  denseMode = !denseMode;
  writeLocal('gatework-dense', denseMode);
  syncDensity();
  playSystemChime('ping');
});

// 🎲 Instant Random Dungeon (d)
byId('sl-instant-dungeon')?.addEventListener('click', () => {
  if (!currentMatches.length) {
    showToast('No live gates available for current filters.');
    return;
  }
  setActivePage('jobs');
  const pool = currentMatches.slice(0, Math.min(35, currentMatches.length));
  const picked = pool[Math.floor(Math.random() * pool.length)]?.job;
  if (!picked) return;
  showJob(picked);
  triggerShockwave('#38bdf8');
  triggerSystemAlert('INSTANT DUNGEON', `${picked.title} · ${picked.company || 'Boss Gate'}`, 'GATE OPENED');
  detail?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

// Hero Scan Sweep when refreshing gates
byId('refresh-jobs')?.addEventListener('click', () => {
  const hero = document.querySelector('.hero-banner');
  if (!hero) return;
  hero.classList.remove('is-scanning');
  void hero.offsetWidth;
  hero.classList.add('is-scanning');
  setTimeout(() => hero.classList.remove('is-scanning'), 1400);
});

// External Portals Category Filter (#sl-portal-filters)
byId('sl-portal-filters')?.querySelectorAll('[data-portal-cat]').forEach(btn => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.portalCat || 'all';
    byId('sl-portal-filters')?.querySelectorAll('[data-portal-cat]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.portalCat === cat));
    });
    playSystemChime('ping');
    const cards = [...document.querySelectorAll('#platforms > *, #official-platforms > *')];
    for (const card of cards) {
      const txt = (card.textContent || '').toLowerCase();
      let show = true;
      if (cat === 'ph') show = /(philipp|manila|jobstreet|kalibrr|onlinejobs|mynimo|bossjob|csc|philjobnet|govt|civil|ph\b)/.test(txt);
      else if (cat === 'remote') show = /(remote|global|we work|remotive|himalayas|wellfound|indeed|linkedin|flex|worldwide|working nomads)/.test(txt);
      else if (cat === 'tech') show = /(ai|data|tech|annotat|scale|outlier|rws|telus|appen|innodata|dev|engineer|startup|y combinator|wellfound)/.test(txt);
      card.hidden = !show;
    }
  });
});

// Topbar Scroll Progress Laser & Live PHT Clock
const scrollLaser = byId('sl-scroll-laser');
window.addEventListener('scroll', () => {
  if (!scrollLaser) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollLaser.style.width = `${Math.min(100, (window.scrollY / max) * 100).toFixed(1)}%`;
}, { passive: true });

(() => {
  const clockEl = byId('sl-pht-clock');
  if (!clockEl) return;
  const fmt = new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const tickClock = () => { clockEl.textContent = `PHT ${fmt.format(new Date())}`; };
  tickClock();
  setInterval(tickClock, 1000);
})();

function triggerShockwave(color = '#a855f7', x = window.innerWidth / 2, y = window.innerHeight / 2, scale = 0.62) {
  shockwaves.push({
    x,
    y,
    r: 14,
    maxR: Math.hypot(window.innerWidth, window.innerHeight) * scale,
    alpha: scale < 0.3 ? 0.62 : 0.9,
    color,
  });
}

function spawnXpPopup(text, { gold = false } = {}) {
  const layer = byId('sl-xp-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = `sl-xp-pop${gold ? ' is-gold' : ''}`;
  el.textContent = text;
  const jitterX = Math.round((Math.random() - 0.5) * 140);
  el.style.left = `calc(50% + ${jitterX}px)`;
  layer.append(el);
  setTimeout(() => el.remove(), 1400);
}

// System Command Console (Ctrl+K)
const consoleDialog = byId('sl-console-dialog');
const consoleInput = byId('sl-console-input');
const consoleList = byId('sl-console-list');
let consoleActiveIdx = 0;
let consoleFiltered = [];

function getConsoleCommands() {
  const hClass = tracker.getHunterClass?.() || 'ASSASSIN';
  const rm = getClassRosterMeta(hClass);
  const mythic = tracker.getMythicForm?.();
  const cmds = [
    { group: 'SYSTEM ACTIONS', label: mythic ? `${mythic.surgeLabel} — ${mythic.name} Mythic Surge` : `${rm.surgeLabel} — ${hClass} Class Surge`, hint: 'Shift+A', run: () => byId('sl-arise-btn')?.click() },
    { group: 'SYSTEM ACTIONS', label: '⚔ Open Hunter Status Window (Pipeline)', hint: '#pipeline', run: () => setActivePage('pipeline') },
    { group: 'SYSTEM ACTIONS', label: '◈ Enter Live Dungeon Gates (Find Jobs)', hint: 'Home', run: () => setActivePage('jobs') },
    { group: 'SYSTEM ACTIONS', label: '🌐 Hunter Association Portals (Job Boards)', hint: '#boards', run: () => setActivePage('boards') },
    { group: 'SYSTEM ACTIONS', label: '✦ Player Awakening · Open Résumé Vault', hint: 'Match', run: () => openResume() },
    { group: 'SYSTEM ACTIONS', label: '+ Forge Manual Quest (Add Posting)', hint: 'Custom', run: () => byId('paste-job')?.click() },
    { group: 'SYSTEM ACTIONS', label: '↻ Scan All 500+ Live Dungeon Gates', hint: 'Refresh', run: () => byId('refresh-jobs')?.click() },
    { group: 'SYSTEM ACTIONS', label: sfxEnabled ? '🔇 Mute System HUD Sound Effects' : '🔊 Enable System HUD Sound Effects', hint: 'SFX', run: () => byId('sfx-toggle')?.click() },
    { group: 'SYSTEM ACTIONS', label: '🪪 Inspect 3D Hunter Association License', hint: 'L', run: () => openHunterLicense() },
    { group: 'SYSTEM ACTIONS', label: '🔮 Mana Measurement Crystal Orb (Re-Evaluation Test)', hint: 'Orb', run: () => openManaOrbDialog() },
    { group: 'SYSTEM ACTIONS', label: '🗡️ Hunter Arsenal · Class-Restricted Gear & Relics', hint: 'Gear', run: () => openGearDialog() },
    { group: 'SYSTEM ACTIONS', label: '⚡ Active Skills · Cast Hunter & Class Abilities', hint: 'Skills', run: () => openSkillsDialog() },
    { group: 'SYSTEM ACTIONS', label: '🔑 Dungeon Keys · Open Secret Instant Dungeon', hint: 'Keys', run: () => openVaultKeysDialog() },
    { group: 'SYSTEM ACTIONS', label: '🪙 Open System Shop & Hunter Gold Inventory', hint: 'Shop', run: () => openSystemShop() },
    { group: 'SYSTEM ACTIONS', label: '🏆 Open Hunters Association Global Leaderboard', hint: 'Ranks', run: () => openLeaderboardDialog() },
    { group: 'SYSTEM ACTIONS', label: '🎉 Export "GATE CLEARED!" Victory Card PNG', hint: 'PNG', run: () => byId('sl-lic-victory')?.click() },
    { group: 'SYSTEM ACTIONS', label: '🎬 Replay Player Awakening Intro (Name → Accept → Class)', hint: 'Intro', run: () => launchAwakeningSequence({ force: true }) },
    { group: 'SYSTEM ACTIONS', label: '📜 Inspect 12-Tier Class Ladder & 7 Titles', hint: 'Progress', run: () => openProgressionDialog() },
    { group: 'SYSTEM ACTIONS', label: '🎲 Enter Instant Random Dungeon', hint: 'D', run: () => byId('sl-instant-dungeon')?.click() },
    { group: 'SYSTEM ACTIONS', label: '⛶ Toggle Raid Focus Mode (Full Workbench)', hint: 'F', run: () => byId('sl-focus-toggle')?.click() },
    { group: 'SYSTEM ACTIONS', label: '⊞ Toggle Compact / Cozy Gate Density', hint: 'View', run: () => byId('sl-density-toggle')?.click() },
    { group: 'SYSTEM ACTIONS', label: '✦ Toggle System Visual FX (Max / Calm)', hint: 'FX', run: () => byId('sl-fx-toggle')?.click() },
    { group: 'SYSTEM ACTIONS', label: account?.isSignedIn?.() ? '✎ Register & Bind Player Name (Account)' : '✎ Set Guest Player Name (Switch Anytime)', hint: 'Profile', run: () => { setActivePage('pipeline'); tracker.editCallsign?.(); } },
    { group: 'SYSTEM ACTIONS', label: account?.isSignedIn?.() ? '⚔ Job Change Quest · Bind Base Class (6 Main)' : '⚔ Switch Base Class (6 Main · Free in Guest Mode)', hint: 'Class', run: () => openClassDialog(tracker.getHunterClass?.()) },
    { group: 'SYSTEM ACTIONS', label: '⚡ Open 5-Stage Evolution Chamber (LV.25 → 50 → 75 → 100)', hint: 'Evolve', run: () => openEvolveDialog() },
    ...(account?.isAdmin?.()
      ? [{ group: 'ADMIN ARCHITECT', label: '👑 Open Admin Console & Experiment Lab (Registered Users)', hint: 'Admin', run: () => openAdminConsole('users') }]
      : []),
    { group: 'SYSTEM ACTIONS', label: '⌨ Open Hunter Keybind Matrix', hint: '?', run: () => openKeybindDialog() },
    { group: 'SYSTEM ACTIONS', label: '👑 Filter S/A-Rank Elite Gates (60%+ Match)', hint: 'S/A-Rank', run: () => { setActivePage('jobs'); byId('gate-rank-pills')?.querySelector('[data-gate-rank="SA"]')?.click(); } },
    { group: 'SYSTEM ACTIONS', label: '💰 Sort Live Gates by Highest Pay', hint: 'Loot', run: () => { setActivePage('jobs'); const s = byId('sort-jobs'); if (s) { s.value = 'pay'; resetResults({ sync: true }); } } },
    { group: 'HUNTER AURAS', label: '🔵 Aura: System Blue (Default)', hint: 'Aura', run: () => { applyAccent('emerald'); triggerShockwave('#38bdf8'); } },
    { group: 'HUNTER AURAS', label: '💠 Aura: Frost Core Cyan', hint: 'Aura', run: () => { applyAccent('cyan'); triggerShockwave('#00f0ff'); } },
    { group: 'HUNTER AURAS', label: '🟣 Aura: Shadow Monarch Violet', hint: 'Aura', run: () => { applyAccent('violet'); triggerShockwave('#a855f7'); } },
    { group: 'HUNTER AURAS', label: '🟡 Aura: National Hunter Gold', hint: 'Aura', run: () => { applyAccent('amber'); triggerShockwave('#fbbf24'); } },
    { group: 'HUNTER AURAS', label: '🔴 Aura: Red Gate Crimson', hint: 'Aura', run: () => { applyAccent('crimson'); triggerShockwave('#ff3b5c'); } },
    { group: 'HUNTER AURAS', label: '🟢 Aura: Jeju Emerald', hint: 'Aura', run: () => { applyAccent('jade'); triggerShockwave('#10b981'); } },
    { group: 'HUNTER AURAS', label: '❄ Aura: Ice Monarch Frost', hint: 'Aura', run: () => { applyAccent('ice'); triggerShockwave('#bae6fd'); } },
    { group: 'HUNTER AURAS', label: '☀ Aura: Solar Architect Flare', hint: 'Aura', run: () => { applyAccent('solar'); triggerShockwave('#ff6b35'); } },
  ];
  for (const m of currentMatches.slice(0, 6)) {
    cmds.push({
      group: 'TOP LIVE GATES',
      label: `${m.job.title} — ${m.job.company}`,
      hint: m.resumeMatch ? `${Math.round(typeof m.resumeMatch === 'number' ? m.resumeMatch : (m.resumeMatch.score || 0))}%` : 'Gate',
      run: () => {
        setActivePage('jobs');
        showJob(m.job);
      },
    });
  }
  return cmds;
}

function renderConsoleList() {
  if (!consoleList) return;
  const q = (consoleInput?.value || '').trim().toLowerCase();
  const all = getConsoleCommands();
  consoleFiltered = q ? all.filter(c => `${c.label} ${c.group} ${c.hint}`.toLowerCase().includes(q)) : all;
  if (consoleActiveIdx >= consoleFiltered.length) consoleActiveIdx = 0;
  if (!consoleFiltered.length) {
    consoleList.replaceChildren(element('p', 'No matching System command.', 'sl-console-empty'));
    return;
  }
  consoleList.replaceChildren(
    ...consoleFiltered.map((cmd, i) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `sl-console-item${i === consoleActiveIdx ? ' is-active' : ''}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(i === consoleActiveIdx));
      item.append(
        element('span', cmd.group, 'sl-console-group'),
        element('span', cmd.label, 'sl-console-label'),
        element('kbd', cmd.hint, 'sl-console-hint')
      );
      item.addEventListener('click', () => {
        consoleDialog?.close();
        playSystemChime('ping');
        cmd.run();
      });
      return item;
    })
  );
}

function openSystemConsole() {
  if (!consoleDialog) return;
  if (consoleDialog.open) {
    consoleDialog.close();
    return;
  }
  if (consoleInput) consoleInput.value = '';
  consoleActiveIdx = 0;
  renderConsoleList();
  playSystemChime('ping');
  consoleDialog.showModal();
  consoleInput?.focus();
}

byId('sl-console-btn')?.addEventListener('click', openSystemConsole);
consoleInput?.addEventListener('input', () => {
  consoleActiveIdx = 0;
  renderConsoleList();
});
consoleInput?.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (consoleFiltered.length) {
      consoleActiveIdx = (consoleActiveIdx + 1) % consoleFiltered.length;
      renderConsoleList();
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (consoleFiltered.length) {
      consoleActiveIdx = (consoleActiveIdx - 1 + consoleFiltered.length) % consoleFiltered.length;
      renderConsoleList();
    }
  } else if (e.key === 'Enter' && consoleFiltered[consoleActiveIdx]) {
    e.preventDefault();
    const cmd = consoleFiltered[consoleActiveIdx];
    consoleDialog?.close();
    playSystemChime('ping');
    cmd.run();
  }
});
consoleDialog?.addEventListener('click', e => {
  if (e.target === consoleDialog) consoleDialog.close();
});

function playSystemChime(kind = 'ping') {
  soloAudio.play(kind);
}

let alertTypeCtrl = null;
function triggerSystemAlert(title, sub = '', tag = 'NOTIFICATION', { arise = false } = {}) {
  const el = byId('sl-system-alert');
  if (!el) return;
  clearTimeout(alertTimer);
  alertTypeCtrl?.abort();
  alertTypeCtrl = new AbortController();
  const tagEl = byId('sl-alert-tag');
  const titleEl = byId('sl-alert-title');
  const subEl = byId('sl-alert-sub');
  if (tagEl) tagEl.textContent = tag;
  if (titleEl) titleEl.textContent = title;
  if (subEl) typewriteText(subEl, sub, { speed: 14, signal: alertTypeCtrl.signal });
  el.classList.toggle('is-arise', arise);
  el.hidden = false;
  const vig = byId('sl-vignette');
  if (vig) {
    vig.classList.toggle('is-surge', arise);
    vig.classList.add('is-pulse');
    setTimeout(() => vig.classList.remove('is-pulse', 'is-surge'), 1550);
  }
  const box = el.querySelector('.sl-alert-box');
  if (box) {
    box.style.animation = 'none';
    void box.offsetWidth;
    box.style.animation = '';
  }
  playSystemChime(arise ? 'arise' : 'quest');
  alertTimer = setTimeout(() => { el.hidden = true; }, 1750);
}

const sfxBtn = byId('sfx-toggle');
if (sfxBtn) {
  const syncSfx = () => {
    sfxBtn.setAttribute('aria-pressed', String(sfxEnabled));
    sfxBtn.textContent = sfxEnabled ? '🔊 SFX' : '🔇 SFX';
  };
  syncSfx();
  sfxBtn.addEventListener('click', () => {
    sfxEnabled = !sfxEnabled;
    writeLocal('job-radar-sfx', sfxEnabled);
    syncSfx();
    if (sfxEnabled) playSystemChime('ping');
  });
}

byId('sl-arise-btn')?.addEventListener('click', () => {
  if (document.documentElement.dataset.theme === 'light') {
    window.setJobRadarTheme?.('dark');
  }
  const hClass = tracker.getHunterClass?.() || 'ASSASSIN';
  const rm = getClassRosterMeta(hClass);
  const mythic = tracker.getMythicForm?.();
  applyAccent(mythic ? 'amber' : rm.accent);
  activeSurgeColor = mythic?.color || rm.color || '#a855f7';
  manaSurgeUntil = Date.now() + (mythic ? 3400 : 2800);
  triggerShockwave(activeSurgeColor);
  setTimeout(() => triggerShockwave(mythic ? '#fbbf24' : '#38bdf8'), 180);
  triggerSystemAlert(
    mythic ? mythic.surgeTitle : rm.surgeTitle,
    mythic ? `${mythic.name} · LV.50 MYTHIC APEX` : rm.surgeSub,
    mythic ? 'MYTHIC SURGE' : `${hClass} SURGE`,
    { arise: true }
  );
  spawnXpPopup(mythic ? mythic.surgeLabel : rm.surgeLabel, { gold: Boolean(mythic) });
});

// Keybind Matrix Dialog (?)
const keysDialog = byId('sl-keys-dialog');

// ===== Architect Admin Console & Experiment Lab (Server-Verified Admin Only) =====
const adminDialog = byId('sl-admin-dialog');
const adminTabUsers = byId('sl-admin-tab-users');
const adminTabSandbox = byId('sl-admin-tab-sandbox');
const adminPanelUsers = byId('sl-admin-panel-users');
const adminPanelSandbox = byId('sl-admin-panel-sandbox');
const adminKpisEl = byId('sl-admin-kpis');
const adminClassesEl = byId('sl-admin-classes');
const adminUsersListEl = byId('sl-admin-users-list');
const adminSearchInput = byId('sl-admin-search');
const adminStatusEl = byId('sl-admin-status');
const adminBadgeEl = byId('sl-admin-badge');
const sandboxBannerEl = byId('sl-sandbox-banner');
const sandboxXpInput = byId('sl-sandbox-xp-input');
const sandboxClassSelect = byId('sl-sandbox-class-select');
const sandboxMythicToggle = byId('sl-sandbox-mythic-toggle');
let adminUsersCache = [];
let adminSummaryCache = null;

function formatAdminDate(iso) {
  if (!iso) return 'Never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Manila',
  }).format(d);
}

function setAdminTab(tab = 'users') {
  const showUsers = tab !== 'sandbox';
  adminTabUsers?.setAttribute('aria-selected', String(showUsers));
  adminTabSandbox?.setAttribute('aria-selected', String(!showUsers));
  if (adminPanelUsers) adminPanelUsers.hidden = !showUsers;
  if (adminPanelSandbox) adminPanelSandbox.hidden = showUsers;
  if (!showUsers) syncSandboxPanel();
}

function populateSandboxClassSelect() {
  if (!sandboxClassSelect || sandboxClassSelect.options.length > 0) return;
  const baseGroup = document.createElement('optgroup');
  baseGroup.label = 'Stage 1 · 6 Starting Base Classes';
  for (const cls of BASE_CLASSES) {
    const opt = document.createElement('option');
    opt.value = cls;
    opt.textContent = `${CLASS_PROFILES[cls]?.crest || '⚔'} ${cls} (Base)`;
    baseGroup.append(opt);
  }
  sandboxClassSelect.append(baseGroup);
  for (const base of BASE_CLASSES) {
    const grp = document.createElement('optgroup');
    grp.label = `${base} → 5 LV.20 Evolutions (+ LV.50 Mythic)`;
    for (const br of CLASS_EVOLUTIONS[base] || []) {
      const opt = document.createElement('option');
      const mythic = MYTHIC_EVOLUTIONS[br.target];
      opt.value = br.target;
      opt.textContent = `${CLASS_PROFILES[br.target]?.crest || '✦'} ${br.target} [${br.stat}] → 👑 ${mythic?.name || ''}`;
      grp.append(opt);
    }
    sandboxClassSelect.append(grp);
  }
}

function syncSandboxPanel() {
  populateSandboxClassSelect();
  const bonus = tracker.adminGetSandboxXp?.() || 0;
  const g = tracker.getGamification?.();
  const hClass = tracker.getHunterClass?.() || 'ASSASSIN';
  const mythic = tracker.getMythicForm?.();
  const lvl = g ? xpToLevel(g.xp) : 1;
  if (sandboxXpInput && document.activeElement !== sandboxXpInput) {
    sandboxXpInput.value = String(bonus);
  }
  if (sandboxClassSelect && HUNTER_CLASSES.includes(hClass)) {
    sandboxClassSelect.value = hClass;
  }
  if (sandboxMythicToggle) {
    sandboxMythicToggle.checked = Boolean(mythic);
    sandboxMythicToggle.disabled = !isEvolvedClass(sandboxClassSelect?.value || hClass);
  }
  if (sandboxBannerEl) {
    sandboxBannerEl.textContent = `LIVE STATE: LV.${lvl} (${g?.xp ?? 0} XP · Sandbox Bonus: +${bonus} XP) · Class: ${mythic ? `${hClass} → 👑 ${mythic.name}` : hClass}`;
  }
}

function renderAdminUsers() {
  if (!adminUsersListEl) return;
  const q = (adminSearchInput?.value || '').trim().toLowerCase();
  const currentAdminId = account?.getUser?.()?.id || '';
  const filtered = q
    ? adminUsersCache.filter(u =>
        `${u.email} ${u.displayName} ${u.hunterName} ${u.hunterClass} ${u.mythicName} ${u.hunterGuild}`.toLowerCase().includes(q)
      )
    : adminUsersCache;

  if (!filtered.length) {
    adminUsersListEl.replaceChildren(
      element('p', adminUsersCache.length ? 'No registered hunters match that search.' : 'No registered accounts yet.', 'sl-admin-status')
    );
    return;
  }

  adminUsersListEl.replaceChildren(
    ...filtered.map(u => {
      const isSelf = u.id === currentAdminId;
      const card = document.createElement('div');
      card.className = `sl-admin-user-card${isSelf ? ' is-self' : ''}`;

      const top = element('div', '', 'sl-admin-user-top');
      const idBox = element('div', '', 'sl-admin-user-id');
      const titleStrong = document.createElement('strong');
      titleStrong.append(document.createTextNode(`${u.displayName} · PLAYER: ${u.hunterName}`));
      if (u.isAdmin) titleStrong.append(element('span', '👑 ADMIN', 'account-admin-badge'));
      if (isSelf) titleStrong.append(element('span', 'YOU', 'sl-admin-pill'));
      idBox.append(titleStrong, element('span', u.email));

      const badges = element('div', '', 'sl-admin-user-badges');
      const classText = u.mythicAscended && u.mythicName
        ? `👑 ${u.mythicName} (${u.hunterClass})`
        : u.isEvolved
          ? `✦ ${u.baseClass} ▸ ${u.hunterClass}`
          : `⚔ ${u.hunterClass}`;
      badges.append(
        element('span', classText, `sl-admin-pill${u.mythicAscended ? ' is-mythic' : ''}`),
        element('span', `LV.${u.level} [${u.rankGrade}] · ${u.xp} XP`, 'sl-admin-pill')
      );
      if (u.hunterGuild) badges.append(element('span', `🛡 ${u.hunterGuild}`, 'sl-admin-pill'));
      top.append(idBox, badges);

      const sc = u.stageCounts || {};
      const meta = element('div', '', 'sl-admin-user-meta');
      meta.append(
        element('span', `Quests: ${u.applicationsCount} (Saved ${sc.Saved || 0} · Applied ${sc.Applied || 0} · Interview ${sc.Interviewing || 0} · Offer ${sc.Offer || 0})`),
        element('span', `Résumé: ${u.hasResume ? `${u.resumeChars.toLocaleString()} chars` : 'None'}`),
        element('span', `Sessions: ${u.activeSessions}`),
        element('span', `Last login: ${formatAdminDate(u.lastLoginAt)}`),
        element('span', `Joined: ${formatAdminDate(u.createdAt)}`)
      );

      const actions = element('div', '', 'sl-admin-user-actions');
      const unlockBtn = button('🔓 Unlock Class & Name', () => runAdminAction('unlock-profile', u));
      const resetBaseBtn = button('↺ Reset to Base Class', () => runAdminAction('unlock-profile', u, { resetClassToBase: true, resetMythic: true }));
      const revokeBtn = button('⚡ Revoke Sessions', () => runAdminAction('revoke-sessions', u));
      const deleteBtn = button('🗑 Delete Account', () => runAdminAction('delete-user', u));
      deleteBtn.className = 'is-danger';
      if (isSelf) {
        deleteBtn.disabled = true;
        deleteBtn.title = 'You cannot delete your own active admin account';
      }
      actions.append(unlockBtn, resetBaseBtn, revokeBtn, deleteBtn);

      card.append(top, meta, actions);
      return card;
    })
  );
}

async function runAdminAction(action, targetUser, extra = {}) {
  if (!account?.isAdmin?.()) return;
  if (action === 'delete-user') {
    const ok = await slConfirm({
      tag: 'ARCHITECT ADMIN · DANGER',
      title: `Delete Account "${targetUser.email}"?`,
      message: `Permanently delete registered account "${targetUser.email}" and all of their synced data?`,
      detail: 'This removes their profile, résumé, pipeline, and active sessions permanently.',
      confirmText: '🗑 Delete Account',
      cancelText: 'Cancel',
      tone: 'danger',
    });
    if (!ok) return;
  } else if (action === 'unlock-profile' && extra.resetClassToBase) {
    const ok = await slConfirm({
      tag: 'ARCHITECT ADMIN · RESET',
      title: `Reset Class for "${targetUser.email}"?`,
      message: `Unlock "${targetUser.email}" and reset their class back to ${targetUser.baseClass}?`,
      detail: 'Their saved quests and résumé will remain intact.',
      confirmText: '↺ Unlock & Reset',
      cancelText: 'Cancel',
      tone: 'warn',
    });
    if (!ok) return;
  }
  if (adminStatusEl) {
    adminStatusEl.textContent = `Running ${action} for ${targetUser.email}…`;
    adminStatusEl.className = 'sl-admin-status';
  }
  try {
    const resp = await fetch('/api/admin', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, targetUserId: targetUser.id, ...extra }),
    });
    const data = await resp.json().catch(() => null);
    if (!resp.ok || !data?.ok) {
      if (adminStatusEl) {
        adminStatusEl.textContent = data?.error || `Action failed (HTTP ${resp.status}).`;
        adminStatusEl.className = 'sl-admin-status is-error';
      }
      return;
    }
    showToast(`Admin action "${action}" completed for ${targetUser.email}`);
    if (action === 'unlock-profile' && targetUser.id === account?.getUser?.()?.id) {
      tracker.adminUnlockIdentity?.({ sync: false, resetPrompts: true });
      updatePipelineStats();
    }
    await loadAdminDirectory();
  } catch {
    if (adminStatusEl) {
      adminStatusEl.textContent = 'Network error performing admin action.';
      adminStatusEl.className = 'sl-admin-status is-error';
    }
  }
}

async function loadAdminDirectory() {
  if (!account?.isAdmin?.()) return;
  if (adminStatusEl) {
    adminStatusEl.textContent = 'Loading registered hunters from Neon Postgres…';
    adminStatusEl.className = 'sl-admin-status';
  }
  try {
    const resp = await fetch('/api/admin', { credentials: 'same-origin' });
    const data = await resp.json().catch(() => null);
    if (!resp.ok || !data?.ok) {
      if (adminStatusEl) {
        adminStatusEl.textContent = data?.error || `Unable to load directory (HTTP ${resp.status}).`;
        adminStatusEl.className = 'sl-admin-status is-error';
      }
      return;
    }
    adminUsersCache = Array.isArray(data.users) ? data.users : [];
    adminSummaryCache = data.summary || null;
    if (adminBadgeEl) adminBadgeEl.textContent = `${adminUsersCache.length} REGISTERED`;
    if (adminKpisEl && adminSummaryCache) {
      const s = adminSummaryCache;
      const cards = [
        ['Total Hunters', String(s.totalUsers), `${s.active24h} active 24h · ${s.active7d} active 7d`],
        ['Tracked Quests', String(s.totalApplications), `${s.totalApplied} applied · ${s.totalInterviews} interviews`],
        ['Job Offers', String(s.totalOffers), 'Employer Guilds unlocked'],
        ['Evolved / Mythic', `${s.evolvedCount} / ${s.mythicCount}`, 'LV.20 Evolved · LV.50 Mythic'],
        ['Résumés Synced', String(s.usersWithResume), `${s.totalUsers ? Math.round((s.usersWithResume / s.totalUsers) * 100) : 0}% of accounts`],
      ];
      adminKpisEl.replaceChildren(
        ...cards.map(([lbl, val, sub]) => {
          const box = element('div', '', 'sl-admin-kpi');
          box.append(element('span', lbl), element('strong', val), element('small', sub));
          return box;
        })
      );
    }
    if (adminClassesEl && adminSummaryCache?.classBreakdown) {
      const sorted = Object.entries(adminSummaryCache.classBreakdown).sort((a, b) => b[1] - a[1]);
      adminClassesEl.replaceChildren(
        ...sorted.map(([cls, count]) => element('span', `${CLASS_PROFILES[cls]?.crest || '⚔'} ${cls}: ${count}`, 'sl-admin-cls-chip'))
      );
    }
    if (adminStatusEl) {
      adminStatusEl.textContent = `Showing ${adminUsersCache.length} registered account${adminUsersCache.length === 1 ? '' : 's'} · Synced live from Postgres.`;
    }
    renderAdminUsers();
  } catch {
    if (adminStatusEl) {
      adminStatusEl.textContent = 'Network error reaching /api/admin.';
      adminStatusEl.className = 'sl-admin-status is-error';
    }
  }
}

function openAdminConsole(defaultTab = 'users') {
  if (!adminDialog || !account?.isAdmin?.()) {
    showToast('Admin privileges required.');
    return;
  }
  setAdminTab(defaultTab);
  syncSandboxPanel();
  playSystemChime('quest');
  if (!adminDialog.open) adminDialog.showModal();
  if (defaultTab === 'users') loadAdminDirectory();
}

byId('sl-admin-btn')?.addEventListener('click', () => openAdminConsole('users'));
byId('account-open-admin')?.addEventListener('click', () => {
  byId('account-dialog')?.close();
  openAdminConsole('users');
});
byId('sl-admin-close')?.addEventListener('click', () => adminDialog?.close());
adminDialog?.addEventListener('click', e => {
  if (e.target === adminDialog) adminDialog.close();
});
adminTabUsers?.addEventListener('click', () => {
  setAdminTab('users');
  loadAdminDirectory();
});
adminTabSandbox?.addEventListener('click', () => setAdminTab('sandbox'));
adminSearchInput?.addEventListener('input', renderAdminUsers);
byId('sl-admin-refresh')?.addEventListener('click', loadAdminDirectory);
byId('sl-admin-export')?.addEventListener('click', () => {
  if (!adminUsersCache.length) return;
  const esc = v => `"${String(v ?? '').replace(/\r?\n/g, ' ').replaceAll('"', '""')}"`;
  const header = ['Email', 'Display Name', 'Hunter Name', 'Class', 'Mythic Form', 'Level', 'XP', 'Guild', 'Total Quests', 'Applied', 'Interviewing', 'Offer', 'Has Resume', 'Last Login', 'Joined'].join(',');
  const rows = adminUsersCache.map(u => [
    u.email, u.displayName, u.hunterName, u.hunterClass, u.mythicName, u.level, u.xp, u.hunterGuild,
    u.applicationsCount, u.stageCounts?.Applied || 0, u.stageCounts?.Interviewing || 0, u.stageCounts?.Offer || 0,
    u.hasResume ? 'Yes' : 'No', u.lastLoginAt || '', u.createdAt || '',
  ].map(esc).join(','));
  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gatework-registered-hunters-${localIsoDate(0)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Exported ${adminUsersCache.length} registered hunters to CSV`);
});

byId('sl-sandbox-xp-presets')?.querySelectorAll('[data-sandbox-xp]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!account?.isAdmin?.()) return;
    const xpVal = Number(btn.dataset.sandboxXp || 0);
    tracker.adminSetSandboxXp?.(xpVal);
    updatePipelineStats();
    syncSandboxPanel();
    playSystemChime('levelup');
    showToast(`Sandbox XP Bonus set to +${xpVal.toLocaleString()} XP`);
  });
});
byId('sl-sandbox-xp-apply')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  const xpVal = Number(sandboxXpInput?.value || 0);
  tracker.adminSetSandboxXp?.(xpVal);
  updatePipelineStats();
  syncSandboxPanel();
  showToast(`Sandbox XP Bonus set to +${Math.max(0, Math.floor(xpVal)).toLocaleString()} XP`);
});
byId('sl-sandbox-xp-reset')?.addEventListener('click', () => {
  tracker.adminResetSandbox?.();
  updatePipelineStats();
  syncSandboxPanel();
  showToast('Sandbox XP override cleared — back to real XP');
});
sandboxClassSelect?.addEventListener('change', () => {
  if (!sandboxMythicToggle) return;
  const evolved = isEvolvedClass(sandboxClassSelect.value);
  sandboxMythicToggle.disabled = !evolved;
  if (!evolved) sandboxMythicToggle.checked = false;
});
byId('sl-sandbox-class-preview')?.addEventListener('click', () => {
  if (!account?.isAdmin?.() || !sandboxClassSelect) return;
  const cls = sandboxClassSelect.value;
  const mythic = Boolean(sandboxMythicToggle?.checked && isEvolvedClass(cls));
  const res = tracker.adminSetClass?.(cls, { mythic, sync: false });
  if (res?.ok) {
    enforceClassGearCompatibility(cls);
    updatePipelineStats();
    syncSandboxPanel();
    const info = CLASS_PROFILES[cls] || {};
    applyAccent(mythic ? 'amber' : getClassRosterMeta(cls).accent);
    triggerShockwave(mythic ? '#f59e0b' : info.color || '#38bdf8');
    showToast(`Local Preview switched to ${mythic ? `${cls} → 👑 ${MYTHIC_EVOLUTIONS[cls]?.name}` : cls}`);
  }
});
byId('sl-sandbox-class-sync')?.addEventListener('click', () => {
  if (!account?.isAdmin?.() || !sandboxClassSelect) return;
  const cls = sandboxClassSelect.value;
  const mythic = Boolean(sandboxMythicToggle?.checked && isEvolvedClass(cls));
  const res = tracker.adminSetClass?.(cls, { mythic, sync: true });
  if (res?.ok) {
    enforceClassGearCompatibility(cls);
    updatePipelineStats();
    syncSandboxPanel();
    applyAccent(mythic ? 'amber' : getClassRosterMeta(cls).accent);
    showToast(`Synced class ${mythic ? `${cls} [MYTHIC]` : cls} to your account`);
  }
});
byId('sl-sandbox-unlock-id')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  tracker.adminUnlockIdentity?.({ sync: true, resetPrompts: true });
  updatePipelineStats();
  syncSandboxPanel();
  showToast('Unlocked Name & Class + reset LV.20/LV.50 surprise popup flags!');
});
byId('sl-sandbox-trigger-evo')?.addEventListener('click', () => {
  adminDialog?.close();
  openEvolveDialog(tracker.getEvolutionPayload?.(), { surprise: true });
});
byId('sl-sandbox-trigger-surge')?.addEventListener('click', () => {
  adminDialog?.close();
  byId('sl-arise-btn')?.click();
});
byId('sl-sandbox-trigger-license')?.addEventListener('click', () => {
  adminDialog?.close();
  openHunterLicense();
});
byId('sl-sandbox-trigger-ladder')?.addEventListener('click', () => {
  adminDialog?.close();
  openProgressionDialog();
});
byId('sl-sandbox-reset-all')?.addEventListener('click', async () => {
  if (!account?.isAdmin?.()) return;
  const me = account.getUser?.();
  if (!me?.id) return;
  const ok = await slConfirm({
    tag: 'ARCHITECT ADMIN · FULL ACCOUNT WIPE',
    title: 'Reset Everything in Your Account?',
    message: 'This wipes ALL cloud & local data on your account: Résumé, Quest Log pipeline, Outreach logs, Saved Searches, Hidden/Muted jobs, Player Name, Bound Class, Evolutions, Ability Stats, and Sandbox XP.',
    detail: 'Your Admin login stays active. You will restart completely fresh at LV.1 (0 XP) so you can test the full awakening journey.',
    confirmText: '☢ Reset Everything',
    cancelText: 'Cancel',
    tone: 'danger',
  });
  if (!ok) return;

  try {
    const resp = await fetch('/api/admin', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reset-workspace', targetUserId: me.id }),
    });
    const data = await resp.json().catch(() => null);
    if (!resp.ok || !data?.ok) {
      showToast(data?.error || 'Could not reset cloud workspace.');
      return;
    }

    applyingCloudState = true;
    try {
      tracker.replaceAll([], { silent: true });
      tracker.setOutreachAndGoal?.([], 15);
      tracker.resetGuestIdentity?.();
      tracker.adminUnlockIdentity?.({ sync: false, resetPrompts: true });

      resumeText = '';
      if (resumeField) resumeField.value = '';
      profile = resumeProfile('');
      resumeProfiles = {
        active: 0,
        slots: [
          { name: 'Primary Résumé', text: '' },
          { name: 'AI / Annotation', text: '' },
          { name: 'Tech / Support', text: '' },
        ],
      };
      resumeVault = [];
      savedSearches = [];
      hiddenIds = new Set();
      mutedCompanies = new Set();
      recentJobs = [];
      soloState = defaultSoloState();
      sessionXpEarned = 0;
      const sXpEl = byId('sl-session-xp');
      if (sXpEl) sXpEl.textContent = 'SESSION: +0 XP';

      try {
        localStorage.removeItem(resumeKey);
        localStorage.removeItem(resumeProfilesKey);
        localStorage.removeItem(resumeVaultKey);
        localStorage.removeItem(savedSearchesKey);
        localStorage.removeItem(hiddenJobsKey);
        localStorage.removeItem(mutedCompaniesKey);
        localStorage.removeItem(recentJobsKey);
        localStorage.removeItem(filtersKey);
        localStorage.removeItem(SOLO_STATE_KEY);
        localStorage.removeItem(AWAKENED_INTRO_KEY);
        localStorage.removeItem('job-radar-gemini-key');
        sessionStorage.removeItem('gatework-admin-sandbox-xp');
      } catch {}

      applyAccent('emerald', { silent: true });
      renderDailyQuestPanel();
      renderJejuRaidPanel();
      renderActiveBuffsBar();
      renderResumeProfiles();
      renderResumeVault();
      renderSavedSearches();
      renderRecentJobs();
      updateResumeMeta();
      updatePipelineStats();
      updateSaveButton();
      resetResults();
    } finally {
      applyingCloudState = false;
    }

    syncSandboxPanel();
    adminDialog?.close();
    triggerShockwave('#f43f5e');
    triggerSystemAlert('ACCOUNT RESET COMPLETE', 'FRESH LV.1 HUNTER · ALL DATA CLEARED', 'SYSTEM REINITIALIZED', { arise: true });
    showToast('Everything in your account has been reset to a fresh LV.1 start');
  } catch {
    showToast('Network error while resetting account.');
  }
});
function openKeybindDialog() {
  if (!keysDialog) return;
  if (keysDialog.open) {
    keysDialog.close();
    return;
  }
  playSystemChime('ping');
  keysDialog.showModal();
}
byId('sl-keys-btn')?.addEventListener('click', openKeybindDialog);
byId('sl-keys-close')?.addEventListener('click', () => keysDialog?.close());
keysDialog?.addEventListener('click', e => {
  if (e.target === keysDialog) keysDialog.close();
});

// Floating Scroll-to-Top Holographic Thruster
const scrollTopBtn = byId('sl-scroll-top');
if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    scrollTopBtn.hidden = window.scrollY < 360;
  }, { passive: true });
  scrollTopBtn.addEventListener('click', () => {
    playSystemChime('ping');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Click Mana Ripple Burst on primary / ARISE buttons
document.addEventListener('click', e => {
  const btn = e.target?.closest?.('button.primary, .sl-arise-btn, .tracker-empty-cta');
  if (!btn) return;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--mint').trim() || '#38bdf8';
  triggerShockwave(accent, e.clientX, e.clientY, 0.16);
});

// Live Rotating System Telemetry Ticker
(() => {
  const tickerText = byId('sl-ticker-text');
  if (!tickerText) return;
  let idx = 0;
  const rotate = () => {
    const g = tracker.getGamification?.();
    const top = currentMatches[0]?.job;
    const hClass = tracker.getHunterClass?.() || 'ASSASSIN';
    const rm = getClassRosterMeta(hClass);
    const msgs = [
      `LIVE GATES: ${allJobs.length.toLocaleString()} roles indexed · ${currentMatches.length.toLocaleString()} match active filters`,
      g ? `HUNTER STATUS: [${g.rank.grade}] ${g.rank.slTitle || g.rank.name} · ${g.xp} XP · ${g.streakDays}-day active streak` : 'AWAKENING SYSTEM READY · Track quests to gain Hunter XP',
      top ? `PRIORITY TARGET DETECTED: ${top.title} at ${top.company}` : 'SCANNING EMPLOYER DUNGEON GATES…',
      `SYSTEM SHORTCUTS: Ctrl+K Console · Shift+A ${rm.surgeTitle} · 1/2/3 Views · ? Keybind Matrix`,
    ];
    tickerText.textContent = msgs[idx % msgs.length];
    idx += 1;
  };
  setInterval(rotate, 5200);
})();

// ===== #2 Daily Quest ("Strength Training"), #6 System Shop, #8 Leaderboard & #9 Ambience =====
function getCurrentGoldInfo() {
  const g = tracker.getGamification?.();
  return computeHunterGold({
    entries: tracker.list(),
    outreach: tracker.getOutreach?.() || [],
    streakDays: g?.streakDays || 0,
    soloState,
  });
}

function renderDailyQuestPanel() {
  const mount = byId('sl-daily-quest-mount');
  if (!mount) return;
  const todayPht = getPhtDateString();
  if (soloState.daily.date !== todayPht) {
    if (soloState.lastActiveDate && soloState.lastActiveDate < todayPht) {
      const gapDays = Math.round((Date.parse(todayPht) - Date.parse(soloState.lastActiveDate)) / 86400000);
      if (gapDays >= 2) {
        if (soloState.streakShields > 0) {
          soloState.streakShields -= 1;
          soloState.penaltyActive = false;
          showToast('🛡 Streak Shield Scroll consumed — Penalty Zone blocked!');
        } else {
          if (!soloState.penaltyActive) {
            const penaltyTax = Math.min(15, getCurrentGoldInfo().gold);
            if (penaltyTax > 0) soloState.goldSpent = (soloState.goldSpent || 0) + penaltyTax;
          }
          soloState.penaltyActive = true;
        }
      }
    }
    soloState = normalizeSoloState(soloState, todayPht);
    writeLocal(SOLO_STATE_KEY, soloState);
  }

  const entries = tracker.list();
  const outreach = tracker.getOutreach?.() || [];
  const appliedToday = entries.filter(e => e.appliedAt === todayPht).length;
  const outreachToday = outreach.filter(o => o.date === todayPht).length;
  const reviewed = soloState.daily.reviewed || 0;
  const tailoredOrOutreach = (soloState.daily.tailored || 0) + outreachToday;

  const t1Done = appliedToday >= 5;
  const t2Done = reviewed >= 10;
  const t3Done = tailoredOrOutreach >= 2;
  const allDone = t1Done && t2Done && t3Done;
  const goldInfo = getCurrentGoldInfo();

  const card = element('div', '', `sl-dq-card${soloState.penaltyActive ? ' is-penalty' : ''}`);
  const head = element('div', '', 'sl-dq-head');
  const titleWrap = element('div', '', 'sl-dq-title-wrap');
  titleWrap.append(
    element('span', soloState.penaltyActive ? '[ ! ] PENALTY QUEST: SURVIVE' : '[ ! ] DAILY QUEST · STRENGTH TRAINING', 'sl-modal-kicker')
  );
  const rightMeta = element('div', '', 'sl-dq-title-wrap');
  const timerEl = element('span', `⏳ ${formatCountdown(getMsUntilPhtMidnight())} PHT`, 'sl-dq-timer');
  timerEl.id = 'sl-dq-timer';
  const goldBtn = button(`🪙 ${goldInfo.gold.toLocaleString()} G · Shop`, () => openSystemShop(), 'sl-dq-gold-pill');
  const ranksBtn = button('🏆 Rankings', () => openLeaderboardDialog(), 'mini-pill');
  rightMeta.append(timerEl, goldBtn, ranksBtn);
  head.append(titleWrap, rightMeta);
  card.append(head);

  if (soloState.penaltyActive) {
    const pBar = element('div', '', 'sl-dq-penalty-bar');
    pBar.append(
      element('span', '⚠ PENALTY ZONE ACTIVE (-15G Tax) — Bonus XP & Gold FROZEN! Inspect or apply to 1 Dungeon Gate to survive and unfreeze.'),
      button('⚔ Enter Live Gates', () => setActivePage('jobs'), 'mini-pill')
    );
    card.append(pBar);
  }

  const tasksWrap = element('div', '', 'sl-dq-tasks');
  for (const [label, cur, goal, done] of [
    ['Apply to Dungeon Gates', appliedToday, 5, t1Done],
    ['Review Live Gates', reviewed, 10, t2Done],
    ['Forge Draft / Send Outreach', tailoredOrOutreach, 2, t3Done],
  ]) {
    const row = element('div', '', `sl-dq-task${done ? ' is-done' : ''}`);
    row.append(element('span', `${done ? '✓' : '◇'} ${label}`), element('b', `[${Math.min(cur, goal)}/${goal}]`));
    tasksWrap.append(row);
  }
  card.append(tasksWrap);

  if (allDone && !soloState.daily.claimed) {
    const rewBar = element('div', '', 'sl-dq-rewards');
    rewBar.append(element('span', '🎁 DAILY QUEST COMPLETE — CHOOSE YOUR REWARD:'));
    const claim = (key, label, fn) => {
      rewBar.append(
        button(label, () => {
          soloState.daily.claimed = true;
          soloState.daily.reward = key;
          fn();
          saveSoloState({ sync: true });
          tracker.refreshIdentity?.();
          playSystemChime('reward');
          triggerSystemAlert('DAILY QUEST REWARD', `${label} CLAIMED!`, 'QUEST COMPLETE', { arise: true });
          spawnXpPopup(`🎁 ${label}`, { gold: true });
        }, 'mini-pill')
      );
    };
    claim('xp', '⚡ +6 XP + 🗝️ C-Key', () => {
      grantScaledReward({ bonusXp: 6 });
      soloState.dungeonKeys = { ...(soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 }), C: (soloState.dungeonKeys?.C || 0) + 1 };
    });
    claim('ap', '✦ +12 XP + 🗝️ C-Key', () => {
      grantScaledReward({ bonusXp: 12 });
      soloState.dungeonKeys = { ...(soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 }), C: (soloState.dungeonKeys?.C || 0) + 1 };
    });
    claim('gold', '🪙 +20 Gold + 🔑 B-Key', () => {
      grantScaledReward({ bonusGold: 20 });
      soloState.dungeonKeys = { ...(soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 }), B: (soloState.dungeonKeys?.B || 0) + 1 };
    });
    card.append(rewBar);
  } else if (soloState.daily.claimed) {
    const claimedNote = element('div', '', 'sl-dq-rewards');
    claimedNote.append(element('span', `✓ DAILY QUEST CLEARED TODAY · Reward claimed (${soloState.daily.reward || 'bonus'}) · Resets at midnight PHT.`));
    card.append(claimedNote);
  }

  mount.replaceChildren(card);
}

// ===== #8 Jeju Island Weekly Raid ("ANT KING BERU" — 1,000 HP Boss) =====
function renderJejuRaidPanel() {
  const mount = byId('sl-jeju-raid-mount');
  if (!mount) return;
  const raid = computeJejuRaidState({
    entries: tracker.list(),
    outreach: tracker.getOutreach?.() || [],
    bossClearsThisWeek: soloState.bossClears || 0,
    claimedWeek: soloState.jejuClaimedWeek || '',
  });
  const card = element('div', '', `sl-jeju-card${raid.defeated ? ' is-defeated' : ''}`);
  const head = element('div', '', 'sl-jeju-head');
  const titleCol = element('div', '');
  titleCol.append(
    element('span', raid.defeated ? '[ ! ] S-RANK RAID CLEARED · JEJU ISLAND' : '[ ! ] S-RANK WEEKLY RAID · JEJU ISLAND', 'sl-jeju-tag'),
    element('h3', '🐜 ANT KING BERU', 'sl-jeju-title')
  );
  head.append(titleCol, element('span', `WEEK OF ${raid.weekStart}`, 'mini-pill'));

  const hpBar = element('div', '', 'sl-jeju-hp-bar');
  const hpFill = element('div', '', 'sl-jeju-hp-fill');
  hpFill.style.width = `${raid.hpPct}%`;
  hpBar.append(hpFill);

  const hpMeta = element('div', '', 'sl-jeju-hp-meta');
  hpMeta.append(
    element('span', `BOSS HP: ${raid.hp.toLocaleString()} / ${raid.maxHp.toLocaleString()}`),
    element('span', `DMG DEALT: ${raid.damageDealt.toLocaleString()}`)
  );

  const dmgChips = element('div', '', 'sl-jeju-dmg-chips');
  dmgChips.append(
    element('span', `Apply -100 (${raid.stats.appliedWeek})`),
    element('span', `Outreach -80 (${raid.stats.outreachWeek})`),
    element('span', `Interview -200 (${raid.stats.interviewWeek})`),
    element('span', `Boss Prep -150`),
    element('span', `Offer -400 (${raid.stats.offerWeek})`)
  );

  const foot = element('div', '', 'sl-jeju-foot');
  if (raid.defeated && !raid.claimed) {
    foot.append(
      element('span', '🏆 BERU SLAIN! Claim +60 🪙 G & 🔑 1 S-Rank Key:', 'sl-jeju-tag'),
      button('👑 Claim Jeju Conquest', () => {
        soloState.jejuClaimedWeek = raid.weekStart;
        const { xpGain, goldGain } = grantScaledReward({ bonusXp: 15, bonusGold: 60 });
        soloState.dungeonKeys = { ...(soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 }), S: (soloState.dungeonKeys?.S || 0) + 1 };
        saveSoloState({ sync: true });
        tracker.refreshIdentity?.();
        playSystemChime('levelup');
        triggerShockwave('#fbbf24');
        triggerSystemAlert('🐜 JEJU RAID CONQUEROR', `+${goldGain} 🪙 GOLD · +${xpGain} XP · 🔑 1 S-RANK KEY CLAIMED!`, 'ANT KING BERU SLAIN', { arise: true });
        spawnXpPopup(`👑 +${goldGain} G · 🔑 S-KEY`, { gold: true });
      }, 'primary')
    );
  } else if (raid.claimed) {
    foot.append(element('span', '👑 JEJU RAID CONQUEROR · Weekly loot claimed! Resets Monday PHT.', 'sl-jeju-tag'));
  } else {
    foot.append(
      element('span', 'Reward: +60 🪙 G · +15 XP · 🔑 1 S-Rank Key', 'sl-admin-foot-note'),
      button('⚔ Raid Live Gates', () => setActivePage('jobs'), 'mini-pill')
    );
  }

  card.append(head, hpBar, hpMeta, dmgChips, foot);
  mount.replaceChildren(card);
}

// ===== #3 Castable Active Skills & Live Buff Bar (Strict Class Lock) =====
function renderActiveBuffsBar() {
  const bar = byId('sl-active-buffs');
  if (!bar) return;
  const now = Date.now();
  const active = ACTIVE_SKILLS.filter(s => Number(soloState.skillActiveUntil?.[s.id] || 0) > now);
  document.documentElement.classList.toggle('sl-bloodlust-active', active.some(s => s.id === 'skill-bloodlust'));
  if (!active.length) {
    bar.hidden = true;
    bar.replaceChildren();
    return;
  }
  bar.hidden = false;
  bar.replaceChildren(
    element('span', 'ACTIVE BUFFS:', 'sl-modal-kicker'),
    ...active.map(s => {
      const rem = Math.max(0, Number(soloState.skillActiveUntil[s.id]) - now);
      const mins = String(Math.floor(rem / 60000)).padStart(2, '0');
      const secs = String(Math.floor((rem % 60000) / 1000)).padStart(2, '0');
      const pill = element('span', `${s.icon} ${s.name} · ${mins}:${secs}`, 'sl-buff-pill');
      pill.style.setProperty('--buff-color', s.color);
      pill.title = s.effect;
      return pill;
    })
  );
}

const skillsDialog = byId('sl-skills-dialog');
function renderSkillsModal() {
  const grid = byId('sl-skills-grid');
  const badge = byId('sl-skills-badge');
  if (!grid) return;
  const hunterClass = tracker.getHunterClass?.() || 'ASSASSIN';
  const baseClass = getBaseClass(hunterClass);
  const vitalsNow = tracker.getVitals?.() || { hpPct: 100, mpPct: 15, fatiguePct: 0 };
  const now = Date.now();
  if (badge) badge.textContent = `BASE CLASS: ${baseClass} · MP ${vitalsNow.mpPct}%`;

  grid.replaceChildren(
    ...ACTIVE_SKILLS.map(skill => {
      const check = canCastSkill(skill, hunterClass);
      const mpCost = skill.mpCost || 15;
      const enoughMp = vitalsNow.mpPct >= mpCost;
      const activeUntil = Number(soloState.skillActiveUntil?.[skill.id] || 0);
      const cdUntil = Number(soloState.skillCooldowns?.[skill.id] || 0);
      const isActive = activeUntil > now;
      const onCd = cdUntil > now;
      const card = element(
        'div',
        '',
        `sl-skill-card${isActive ? ' is-active-buff' : ''}${!check.ok ? ' is-class-locked' : ''}`
      );
      card.style.setProperty('--item-color', skill.color);

      const top = element('div', '', 'sl-skill-top');
      const scopeTag = skill.kind === 'shared'
        ? element('span', `ALL · ${mpCost}% MP`, 'sl-class-lock-pill is-ok')
        : element('span', check.ok ? `✓ ${baseClass} · ${mpCost}% MP` : `🔒 ${skill.allowedBases.join('/')} ONLY`, `sl-class-lock-pill${check.ok ? ' is-ok' : ''}`);
      top.append(element('strong', `${skill.icon} ${skill.name}`), scopeTag);

      const desc = element('p', skill.effect, 'sl-skill-desc');

      let btnLabel = `⚡ Cast Skill (${mpCost}% MP)`;
      let disabled = false;
      if (!check.ok) {
        btnLabel = `🔒 ${skill.allowedBases.join('/')} Only`;
        disabled = true;
      } else if (isActive) {
        const remS = Math.ceil((activeUntil - now) / 1000);
        btnLabel = `✦ Active (${Math.floor(remS / 60)}m ${remS % 60}s)`;
        disabled = true;
      } else if (onCd) {
        const remS = Math.ceil((cdUntil - now) / 1000);
        btnLabel = `⏳ Cooldown (${Math.floor(remS / 60)}m ${remS % 60}s)`;
        disabled = true;
      } else if (!enoughMp) {
        btnLabel = `🔒 Need ${mpCost}% MP (Have ${vitalsNow.mpPct}%)`;
        disabled = true;
      }

      const castBtn = button(btnLabel, () => {
        const verify = canCastSkill(skill, tracker.getHunterClass?.() || 'ASSASSIN');
        if (!verify.ok) {
          showToast(verify.reason);
          return;
        }
        const curMp = tracker.getVitals?.()?.mpPct ?? 15;
        if (curMp < mpCost) {
          showToast(`Need ${mpCost}% MP (Weekly Quest progress) to cast ${skill.name}!`);
          return;
        }
        const castAt = Date.now();
        soloState.skillCooldowns = { ...(soloState.skillCooldowns || {}), [skill.id]: castAt + skill.cooldownMs };
        if (skill.durationMs > 0) {
          soloState.skillActiveUntil = { ...(soloState.skillActiveUntil || {}), [skill.id]: castAt + skill.durationMs };
        }
        // Real functional gameplay effects!
        if (skill.id === 'skill-ruler') {
          skillsDialog?.close();
          setActivePage('jobs');
          byId('gate-rank-pills')?.querySelector('[data-gate-rank="SA"]')?.click();
          if (sort) { sort.value = 'smart'; resetResults({ sync: false }); }
        } else if (skill.id === 'skill-stealth') {
          skillsDialog?.close();
          setActivePage('jobs');
          byId('gate-rank-pills')?.querySelector('[data-gate-rank="fresh"]')?.click();
        } else if (skill.id === 'skill-overclock') {
          grantScaledReward({ bonusXp: 5 });
          tracker.refreshIdentity?.();
          if (sort) { sort.value = 'match'; resetResults({ sync: false }); }
        } else if (skill.id === 'skill-fortress' || skill.id === 'skill-blessing') {
          soloState.penaltyActive = false;
          tracker.refreshIdentity?.();
        } else if (skill.id === 'skill-hawkeye') {
          skillsDialog?.close();
          setActivePage('jobs');
          byId('gate-rank-pills')?.querySelector('[data-gate-rank="pay"]')?.click();
          if (sort) { sort.value = 'pay'; resetResults({ sync: false }); }
        }
        saveSoloState({ sync: true });
        playSystemChime('levelup');
        triggerShockwave(skill.color);
        triggerSystemAlert(`${skill.icon} ${skill.name}`, skill.effect, 'ACTIVE SKILL CAST', { arise: true });
        renderSkillsModal();
      }, check.ok && !disabled ? 'primary' : 'mini-pill');
      castBtn.disabled = disabled;

      card.append(top, desc, castBtn);
      return card;
    })
  );
}

function openSkillsDialog() {
  if (!skillsDialog) return;
  renderSkillsModal();
  playSystemChime('unfold');
  if (!skillsDialog.open) skillsDialog.showModal();
}
byId('sl-skills-btn')?.addEventListener('click', () => {
  const m = byId('sl-hud-menu');
  if (m) m.open = false;
  openSkillsDialog();
});
byId('sl-skills-close')?.addEventListener('click', () => skillsDialog?.close());
skillsDialog?.addEventListener('click', e => {
  if (e.target === skillsDialog) skillsDialog.close();
});

// ===== #1 Mana Measurement Crystal Orb ("RE-EVALUATION TEST") =====
const orbDialog = byId('sl-orb-dialog');
const orbCrystalBtn = byId('sl-orb-crystal');
const orbReadoutEl = byId('sl-orb-readout');
const orbMeterFill = byId('sl-orb-meter-fill');
const orbGradeOut = byId('sl-orb-grade-out');
const orbDescOut = byId('sl-orb-desc-out');
const orbPowerMeta = byId('sl-orb-power-meta');
let orbRaf = 0;
let orbStartMs = 0;

function resetOrbDisplay() {
  cancelAnimationFrame(orbRaf);
  orbStartMs = 0;
  orbCrystalBtn?.classList.remove('is-channeling', 'is-shattered');
  orbCrystalBtn?.style.removeProperty('--orb-color');
  if (orbReadoutEl) orbReadoutEl.textContent = 'HOLD';
  if (orbMeterFill) orbMeterFill.style.width = '0%';
  if (orbGradeOut) {
    orbGradeOut.textContent = soloState.orbBestGrade ? `LAST READING: ${soloState.orbBestGrade}` : 'AWAITING HAND PLACEMENT…';
    orbGradeOut.style.removeProperty('--orb-color');
  }
  if (orbDescOut) orbDescOut.textContent = 'Press & hold the crystal for 1.6s (or hold Space) to measure your Hunter Mana.';
}

function completeOrbMeasurement() {
  const g = tracker.getGamification?.();
  const xp = g?.xp || 0;
  const level = xpToLevel(xp);
  const words = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
  const gb = getActiveGearBonuses();
  const stage = tracker.getClassStage?.() || 1;
  const reading = computeManaReading({
    xp,
    level,
    resumeWords: words,
    gearPower: gb.powerScore || 0,
    bossClears: soloState.bossClears || 0,
    classStage: stage,
  });
  orbCrystalBtn?.classList.remove('is-channeling');
  orbCrystalBtn?.style.setProperty('--orb-color', reading.color);
  if (orbMeterFill) orbMeterFill.style.width = '100%';
  if (orbReadoutEl) orbReadoutEl.textContent = reading.shattered ? 'ERR!!' : reading.grade;
  if (orbGradeOut) {
    orbGradeOut.textContent = reading.shattered ? '💥 ERROR: UNMEASURABLE!' : `✦ ${reading.grade} (${reading.score.toLocaleString()} MANA)`;
    orbGradeOut.style.setProperty('--orb-color', reading.color);
  }
  if (orbDescOut) orbDescOut.textContent = reading.label;
  if (orbPowerMeta) {
    orbPowerMeta.textContent = `Power Score: ${reading.score.toLocaleString()} (LV.${level} · Stage ${stage} · Gear +${gb.powerScore || 0} · Bosses ${soloState.bossClears || 0})`;
  }
  soloState.orbBestGrade = reading.grade;
  saveSoloState({ sync: true, rerender: false });
  if (reading.shattered) {
    orbCrystalBtn?.classList.add('is-shattered');
    playSystemChime('levelup');
    triggerShockwave('#c084fc');
    triggerSystemAlert('💥 CRYSTAL SHATTERED', 'MANA OUTPUT UNMEASURABLE — NATIONAL / MONARCH PRESENCE!', 'RE-EVALUATION ERROR', { arise: true });
  } else {
    playSystemChime('reward');
    triggerShockwave(reading.color);
  }
}

function startOrbChannel() {
  if (!orbDialog?.open || orbStartMs) return;
  orbCrystalBtn?.classList.remove('is-shattered');
  orbCrystalBtn?.classList.add('is-channeling');
  playSystemChime('quest');
  orbStartMs = performance.now();
  const duration = 1600;
  const step = now => {
    const pct = Math.min(1, (now - orbStartMs) / duration);
    if (orbMeterFill) orbMeterFill.style.width = `${Math.round(pct * 100)}%`;
    if (orbReadoutEl) orbReadoutEl.textContent = `${Math.round(pct * 100)}%`;
    if (pct >= 1) {
      orbStartMs = 0;
      completeOrbMeasurement();
      return;
    }
    orbRaf = requestAnimationFrame(step);
  };
  orbRaf = requestAnimationFrame(step);
}

function cancelOrbChannel() {
  if (!orbStartMs) return;
  cancelAnimationFrame(orbRaf);
  orbStartMs = 0;
  orbCrystalBtn?.classList.remove('is-channeling');
  if (orbReadoutEl) orbReadoutEl.textContent = 'HOLD';
  if (orbMeterFill) orbMeterFill.style.width = '0%';
}

orbCrystalBtn?.addEventListener('pointerdown', e => {
  e.preventDefault();
  startOrbChannel();
});
window.addEventListener('pointerup', cancelOrbChannel);
orbDialog?.addEventListener('keydown', e => {
  if (e.code === 'Space' && !e.repeat) {
    e.preventDefault();
    startOrbChannel();
  }
});
orbDialog?.addEventListener('keyup', e => {
  if (e.code === 'Space') cancelOrbChannel();
});

function openManaOrbDialog() {
  if (!orbDialog) return;
  resetOrbDisplay();
  playSystemChime('unfold');
  if (!orbDialog.open) orbDialog.showModal();
}
byId('sl-orb-btn')?.addEventListener('click', () => {
  const m = byId('sl-hud-menu');
  if (m) m.open = false;
  openManaOrbDialog();
});
byId('sl-orb-close')?.addEventListener('click', () => {
  cancelOrbChannel();
  orbDialog?.close();
});
orbDialog?.addEventListener('click', e => {
  if (e.target === orbDialog) {
    cancelOrbChannel();
    orbDialog.close();
  }
});

// ===== #2 Class-Restricted Weapons, Armor & Relics Arsenal =====
const gearDialog = byId('sl-gear-dialog');
let gearFilterMode = 'compatible';

function renderGearModal() {
  const grid = byId('sl-gear-grid');
  const slotsEl = byId('sl-gear-slots');
  const banner = byId('sl-gear-class-banner');
  const goldBadge = byId('sl-gear-gold-badge');
  const summaryEl = byId('sl-gear-summary');
  if (!grid) return;

  const hunterClass = tracker.getHunterClass?.() || 'ASSASSIN';
  const baseClass = getBaseClass(hunterClass);
  const goldInfo = getCurrentGoldInfo();
  const gb = getActiveGearBonuses();
  if (goldBadge) goldBadge.textContent = `🪙 ${goldInfo.gold.toLocaleString()} G`;
  if (banner) {
    banner.replaceChildren(
      element('span', `ACTIVE BASE CLASS: ${baseClass} · STRICT CLASS WEAPON & ARMOR LOCK ENABLED`),
      element('span', `BONUSES: +${gb.xpBonusPct}% XP · +${gb.goldBonusPct}% GOLD · -${gb.fatigueReductionPct}% FATIGUE · ⚡ ${gb.powerScore} PWR`)
    );
  }
  if (slotsEl) {
    const slotLabels = [
      ['weapon', '🗡️ WEAPON SLOT'],
      ['armor', '🛡️ ARMOR SLOT'],
      ['accessory', '💍 RELIC SLOT'],
    ];
    slotsEl.replaceChildren(
      ...slotLabels.map(([slot, label]) => {
        const id = gb.equipped?.[slot] || '';
        const item = GEAR_BY_ID[id];
        const box = element('div', '', 'sl-gear-slot-card');
        box.append(
          element('small', label),
          element('strong', item ? `${item.icon} ${item.name}` : '— Empty Slot —'),
          element('small', item ? `+${item.xpPct}% XP · +${item.goldPct}% G · -${item.fatiguePct}% Fatigue` : `Equip ${baseClass}-compatible ${slot}`)
        );
        return box;
      })
    );
  }

  const filtered = GEAR_CATALOG.filter(item => {
    const compat = canEquipGear(item, hunterClass).ok;
    if (gearFilterMode === 'compatible') return compat;
    if (gearFilterMode === 'weapon' || gearFilterMode === 'armor' || gearFilterMode === 'accessory') {
      return item.slot === gearFilterMode;
    }
    return true;
  });

  grid.replaceChildren(
    ...filtered.map(item => {
      const check = canEquipGear(item, hunterClass);
      const owned = (soloState.ownedGearIds || []).includes(item.id);
      const equipped = gb.equipped?.[item.slot] === item.id;
      const card = element(
        'div',
        '',
        `sl-gear-card${equipped ? ' is-equipped' : ''}${!check.ok ? ' is-class-locked' : ''}`
      );
      card.style.setProperty('--item-color', item.color);

      const top = element('div', '', 'sl-gear-card-top');
      const tierPill = element('span', item.tier, 'sl-gear-tier-pill');
      const lockPill = element(
        'span',
        item.allowedBases.length === 6 ? 'ALL CLASSES' : check.ok ? `✓ ${baseClass}` : `🔒 ${item.allowedBases.join('/')} ONLY`,
        `sl-class-lock-pill${check.ok ? ' is-ok' : ''}`
      );
      top.append(tierPill, lockPill);

      const title = element('strong', `${item.icon} ${item.name}`);
      const desc = element('p', item.desc, 'sl-gear-desc');
      const perks = element('small', `+${item.xpPct}% XP · +${item.goldPct}% G · -${item.fatiguePct}% Fatigue · ⚡ ${item.power} PWR`, 'sl-admin-foot-note');

      const actions = element('div', '', 'sl-gear-actions');
      if (!check.ok) {
        const lockedBtn = button(`🔒 ${item.allowedBases.join('/')} Only`, () => showToast(check.reason), 'mini-pill');
        lockedBtn.disabled = true;
        actions.append(lockedBtn);
      } else if (equipped) {
        actions.append(
          button('Unequip', () => {
            soloState.equippedGear = { ...(soloState.equippedGear || {}), [item.slot]: '' };
            saveSoloState({ sync: true });
            tracker.refreshIdentity?.();
            playSystemChime('ping');
            renderGearModal();
          }, 'mini-pill')
        );
      } else if (owned) {
        actions.append(
          button('⚡ Equip Now', () => {
            const verify = canEquipGear(item, tracker.getHunterClass?.() || 'ASSASSIN');
            if (!verify.ok) {
              showToast(verify.reason);
              return;
            }
            soloState.equippedGear = { ...(soloState.equippedGear || {}), [item.slot]: item.id };
            saveSoloState({ sync: true });
            tracker.refreshIdentity?.();
            playSystemChime('quest');
            triggerShockwave(item.color);
            showToast(`Equipped ${item.icon} ${item.name}!`);
            renderGearModal();
          }, 'primary')
        );
      } else {
        const canAfford = goldInfo.gold >= item.price;
        const buyBtn = button(canAfford ? `Forge · 🪙 ${item.price} G` : `Need ${item.price - goldInfo.gold} G`, () => {
          const verify = canEquipGear(item, tracker.getHunterClass?.() || 'ASSASSIN');
          if (!verify.ok) {
            showToast(verify.reason);
            return;
          }
          if (getCurrentGoldInfo().gold < item.price) return;
          soloState.goldSpent = (soloState.goldSpent || 0) + item.price;
          soloState.ownedGearIds = [...new Set([...(soloState.ownedGearIds || []), item.id])];
          soloState.equippedGear = { ...(soloState.equippedGear || {}), [item.slot]: item.id };
          saveSoloState({ sync: true });
          tracker.refreshIdentity?.();
          playSystemChime('reward');
          triggerShockwave(item.color);
          showToast(`Forged & equipped ${item.icon} ${item.name}!`);
          renderGearModal();
        }, canAfford ? 'primary' : 'mini-pill');
        buyBtn.disabled = !canAfford;
        actions.append(buyBtn);
      }

      card.append(top, title, desc, perks, actions);
      return card;
    })
  );
  if (summaryEl) {
    summaryEl.textContent = `Showing ${filtered.length} items · Weapons & armor outside ${baseClass} cannot be equipped.`;
  }
}

byId('sl-gear-filters')?.querySelectorAll('[data-gear-filter]').forEach(btn => {
  btn.addEventListener('click', () => {
    gearFilterMode = btn.dataset.gearFilter || 'compatible';
    byId('sl-gear-filters')?.querySelectorAll('[data-gear-filter]').forEach(b => {
      b.setAttribute('aria-pressed', String(b === btn));
    });
    renderGearModal();
  });
});

function openGearDialog() {
  if (!gearDialog) return;
  renderGearModal();
  playSystemChime('unfold');
  if (!gearDialog.open) gearDialog.showModal();
}
byId('sl-gear-btn')?.addEventListener('click', () => {
  const m = byId('sl-hud-menu');
  if (m) m.open = false;
  openGearDialog();
});
byId('sl-gear-close')?.addEventListener('click', () => gearDialog?.close());
gearDialog?.addEventListener('click', e => {
  if (e.target === gearDialog) gearDialog.close();
});

// ===== #5 Dungeon Keys & Secret Instant Dungeons =====
const vaultKeysDialog = byId('sl-vaultkeys-dialog');
function renderVaultKeysModal(activeDungeon = null) {
  const tiersEl = byId('sl-vaultkeys-tiers');
  const resultsEl = byId('sl-instant-dungeon-results');
  const goldEl = byId('sl-vaultkeys-gold');
  if (!tiersEl) return;
  const goldInfo = getCurrentGoldInfo();
  const keys = soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 };
  if (goldEl) goldEl.textContent = `🪙 ${goldInfo.gold.toLocaleString()} G`;

  tiersEl.replaceChildren(
    ...DUNGEON_KEY_TIERS.map(tier => {
      const count = keys[tier.rank] || 0;
      const card = element('div', '', 'sl-key-card');
      card.style.setProperty('--item-color', tier.color);
      const top = element('div', '', 'sl-key-top');
      top.append(
        element('strong', `${tier.icon} ${tier.name}`),
        element('span', `OWNED: ${count}`, 'sl-gear-tier-pill')
      );
      const desc = element('p', `Opens a Secret Instant Dungeon (top 8 hidden-gem roles) and awards +${tier.bonusGold} 🪙 G & +${tier.bonusXp} XP!`, 'sl-skill-desc');
      const actions = element('div', '', 'sl-key-actions');

      const openBtn = button(count > 0 ? `🚪 Open ${tier.rank}-Dungeon` : 'No Keys', () => {
        if ((soloState.dungeonKeys?.[tier.rank] || 0) <= 0) return;
        soloState.dungeonKeys = { ...(soloState.dungeonKeys || {}), [tier.rank]: (soloState.dungeonKeys[tier.rank] || 1) - 1 };
        const { xpGain, goldGain } = grantScaledReward({ bonusXp: tier.bonusXp, bonusGold: tier.bonusGold });
        saveSoloState({ sync: true });
        tracker.refreshIdentity?.();
        playSystemChime('levelup');
        triggerShockwave(tier.color);
        const curated = curateInstantDungeonJobs(currentMatches.length ? currentMatches : allJobs.map(j => ({ job: j, resumeMatch: 0 })), tier.rank, 8);
        triggerSystemAlert(`${tier.icon} INSTANT DUNGEON OPENED`, `${tier.name} · +${goldGain} 🪙 G · +${xpGain} XP!`, 'SECRET GATE', { arise: true });
        renderVaultKeysModal({ tier, curated });
      }, count > 0 ? 'primary' : 'mini-pill');
      openBtn.disabled = count <= 0;

      const canAfford = goldInfo.gold >= tier.price;
      const buyBtn = button(`Buy · ${tier.price} G`, () => {
        if (getCurrentGoldInfo().gold < tier.price) return;
        soloState.goldSpent = (soloState.goldSpent || 0) + tier.price;
        soloState.dungeonKeys = { ...(soloState.dungeonKeys || {}), [tier.rank]: (soloState.dungeonKeys?.[tier.rank] || 0) + 1 };
        saveSoloState({ sync: true });
        playSystemChime('reward');
        showToast(`Forged 1 ${tier.name}!`);
        renderVaultKeysModal(activeDungeon);
      }, 'mini-pill');
      buyBtn.disabled = !canAfford;

      actions.append(openBtn, buyBtn);
      card.append(top, desc, actions);
      return card;
    })
  );

  if (resultsEl) {
    if (!activeDungeon) {
      resultsEl.hidden = true;
      resultsEl.replaceChildren();
    } else {
      resultsEl.hidden = false;
      const { tier, curated } = activeDungeon;
      resultsEl.replaceChildren(
        element('strong', `${tier.icon} SECRET ${tier.rank}-RANK INSTANT DUNGEON — TOP ${curated.length} HIDDEN GEM ROLES (+${tier.bonusGold} G & +${tier.bonusXp} XP CLAIMED!)`),
        ...(curated.length
          ? curated.map(m => {
              const row = element('div', '', 'sl-inst-job-row');
              const meta = element('div', '', 'sl-inst-job-meta');
              const scoreTxt = typeof m.resumeMatch === 'number' && m.resumeMatch > 0 ? ` · ${Math.round(m.resumeMatch)}% match` : '';
              meta.append(
                element('strong', `${m.job.title} — ${m.job.company || 'Employer'}`),
                element('small', `${m.job.location || 'Remote'} · ${m.job.source || 'Gate'}${scoreTxt}`)
              );
              const inspectBtn = button('Inspect →', () => {
                vaultKeysDialog?.close();
                setActivePage('jobs');
                showJob(m.job);
              }, 'primary');
              row.append(meta, inspectBtn);
              return row;
            })
          : [element('p', 'Live Dungeon Gates are still scanning — click Scan in Find jobs, then reopen!', 'sl-skill-desc')])
      );
    }
  }
}

function openVaultKeysDialog() {
  if (!vaultKeysDialog) return;
  renderVaultKeysModal(null);
  playSystemChime('unfold');
  if (!vaultKeysDialog.open) vaultKeysDialog.showModal();
}
byId('sl-vaultkeys-btn')?.addEventListener('click', () => {
  const m = byId('sl-hud-menu');
  if (m) m.open = false;
  openVaultKeysDialog();
});
byId('sl-vaultkeys-close')?.addEventListener('click', () => vaultKeysDialog?.close());
vaultKeysDialog?.addEventListener('click', e => {
  if (e.target === vaultKeysDialog) vaultKeysDialog.close();
});

renderDailyQuestPanel();
renderJejuRaidPanel();
renderActiveBuffsBar();
setInterval(() => {
  const t = byId('sl-dq-timer');
  if (t) t.textContent = `⏳ ${formatCountdown(getMsUntilPhtMidnight())} PHT`;
  renderActiveBuffsBar();
}, 1000);

// #6 System Shop Modal
const shopDialog = byId('sl-shop-dialog');
function renderSystemShop() {
  const grid = byId('sl-shop-grid');
  const badge = byId('sl-shop-gold-badge');
  const invBar = byId('sl-shop-inventory-bar');
  if (!grid) return;
  const goldInfo = getCurrentGoldInfo();
  if (badge) badge.textContent = `🪙 ${goldInfo.gold.toLocaleString()} G`;
  if (invBar) {
    invBar.textContent = `WALLET: ${goldInfo.gold.toLocaleString()} G  ·  STREAK SHIELDS: ${soloState.streakShields}  ·  LICENSE FRAME: ${soloState.licenseFrame.toUpperCase()}  ·  BOSS CLEARS: ${soloState.bossClears}`;
  }

  grid.replaceChildren(
    ...SHOP_ITEMS.map(item => {
      const owned = item.kind !== 'consumable' && soloState.unlockedShopIds.includes(item.id);
      const equipped =
        (item.kind === 'aura' && currentAccent === item.accent) ||
        (item.kind === 'frame' && soloState.licenseFrame === item.frame);
      const card = element('div', '', `sl-shop-card${owned ? ' is-owned' : ''}`);
      card.style.setProperty('--item-color', item.color);
      const head = element('div', '', 'sl-shop-card-head');
      head.append(
        element('strong', `${item.icon} ${item.name}`),
        element('span', owned ? (equipped ? 'EQUIPPED ✓' : 'OWNED ✓') : `🪙 ${item.price} G`, 'sl-shop-price')
      );
      const desc = element('p', item.desc);
      let actionBtn;
      if (owned) {
        actionBtn = button(equipped ? '✓ Active' : 'Equip Now', () => {
          if (item.kind === 'aura') {
            applyAccent(item.accent);
            triggerShockwave(item.color);
            showToast(`Equipped ${item.name}!`);
          } else if (item.kind === 'frame') {
            soloState.licenseFrame = item.frame;
            saveSoloState({ sync: true });
            showToast(`Equipped ${item.name}!`);
          }
          playSystemChime('quest');
          renderSystemShop();
        }, equipped ? 'mini-pill' : 'primary');
        actionBtn.disabled = equipped;
      } else {
        const canAfford = goldInfo.gold >= item.price;
        actionBtn = button(canAfford ? `Buy · ${item.price} G` : `Need ${item.price - goldInfo.gold} more G`, () => {
          if (getCurrentGoldInfo().gold < item.price) return;
          soloState.goldSpent = (soloState.goldSpent || 0) + item.price;
          if (item.id === 'item-shield') {
            soloState.streakShields = Math.min(10, (soloState.streakShields || 0) + 1);
            showToast('🛡 Purchased Streak Shield Scroll!');
          } else if (item.id === 'item-elixir') {
            soloState.bonusXp = (soloState.bonusXp || 0) + 15;
            addSessionXp(15);
            tracker.refreshIdentity?.();
            showToast('🧪 Drank Sovereign XP Elixir — +15 Bonus XP!');
          } else {
            if (!soloState.unlockedShopIds.includes(item.id)) soloState.unlockedShopIds.push(item.id);
            if (item.kind === 'aura') applyAccent(item.accent);
            if (item.kind === 'frame') soloState.licenseFrame = item.frame;
            showToast(`Unlocked & equipped ${item.name}!`);
          }
          saveSoloState({ sync: true });
          playSystemChime('reward');
          triggerShockwave(item.color);
          renderSystemShop();
        }, canAfford ? 'primary' : 'mini-pill');
        actionBtn.disabled = !canAfford;
      }
      card.append(head, desc, actionBtn);
      return card;
    })
  );
}

function openSystemShop() {
  if (!shopDialog) return;
  renderSystemShop();
  playSystemChime('unfold');
  if (!shopDialog.open) shopDialog.showModal();
}
byId('sl-shop-btn')?.addEventListener('click', () => {
  const m = byId('sl-hud-menu');
  if (m) m.open = false;
  openSystemShop();
});
byId('sl-shop-close')?.addEventListener('click', () => shopDialog?.close());
shopDialog?.addEventListener('click', e => {
  if (e.target === shopDialog) shopDialog.close();
});

// #8 Hunters Association Global Leaderboard
const lbDialog = byId('sl-leaderboard-dialog');
const lbListEl = byId('sl-lb-list');
const lbStatusEl = byId('sl-lb-status');
const lbBadgeEl = byId('sl-lb-badge');
const lbOptInCheck = byId('sl-lb-optin');

async function loadLeaderboard() {
  if (!lbListEl) return;
  if (lbOptInCheck) lbOptInCheck.checked = soloState.leaderboardOptIn !== false;
  if (lbStatusEl) lbStatusEl.textContent = 'Scanning Hunters Association Registry…';
  try {
    const resp = await fetch('/api/leaderboard', { credentials: 'same-origin' });
    const data = await resp.json().catch(() => null);
    if (!resp.ok || !data?.ok) {
      if (lbStatusEl) lbStatusEl.textContent = data?.error || 'Could not load rankings.';
      return;
    }
    const list = Array.isArray(data.rankings) ? data.rankings : [];
    if (lbBadgeEl) {
      lbBadgeEl.textContent = data.currentUserRank ? `YOUR RANK #${data.currentUserRank}` : `${data.totalHunters || list.length} HUNTERS`;
    }
    if (lbStatusEl) {
      lbStatusEl.textContent = list.length
        ? `Showing top ${list.length} opted-in Hunters across GATEWORK.`
        : 'No public Hunters ranked yet — sign in and complete quests to claim #1!';
    }
    lbListEl.replaceChildren(
      ...list.map(h => {
        const row = element('div', '', `sl-lb-row${h.isSelf ? ' is-self' : ''}`);
        const left = element('div', '', 'sl-lb-left');
        const medal = h.rank === 1 ? '🥇' : h.rank === 2 ? '🥈' : h.rank === 3 ? '🥉' : `#${h.rank}`;
        left.append(element('span', medal, 'sl-lb-rank'));
        const idCol = element('div', '', 'sl-admin-user-id');
        const nameLine = document.createElement('strong');
        nameLine.textContent = `${h.crest} ${h.callsign}${h.isSelf ? ' (YOU)' : ''}`;
        const classLabel = h.mythicAscended && h.mythicName ? `👑 ${h.mythicName}` : h.hunterClass;
        idCol.append(nameLine, element('span', `${classLabel}${h.guild ? ` · 🛡 ${h.guild}` : ''}`));
        left.append(idCol);

        const right = element('div', '', 'sl-admin-user-badges');
        right.append(
          element('span', `LV.${h.level} [${h.rankGrade}]`, `sl-admin-pill${h.mythicAscended ? ' is-mythic' : ''}`),
          element('span', `${h.xp.toLocaleString()} XP`, 'sl-admin-pill')
        );
        if (h.bossClears) right.append(element('span', `⚔ ${h.bossClears} Bosses`, 'sl-admin-pill'));
        row.append(left, right);
        return row;
      })
    );
  } catch {
    if (lbStatusEl) lbStatusEl.textContent = 'Network error loading Hunters Association Rankings.';
  }
}

function openLeaderboardDialog() {
  if (!lbDialog) return;
  playSystemChime('unfold');
  if (!lbDialog.open) lbDialog.showModal();
  loadLeaderboard();
}
byId('sl-ranks-btn')?.addEventListener('click', () => {
  const m = byId('sl-hud-menu');
  if (m) m.open = false;
  openLeaderboardDialog();
});
byId('sl-lb-close')?.addEventListener('click', () => lbDialog?.close());
lbDialog?.addEventListener('click', e => {
  if (e.target === lbDialog) lbDialog.close();
});
byId('sl-lb-refresh')?.addEventListener('click', loadLeaderboard);
lbOptInCheck?.addEventListener('change', () => {
  soloState.leaderboardOptIn = Boolean(lbOptInCheck.checked);
  saveSoloState({ sync: true });
  showToast(soloState.leaderboardOptIn ? 'Visible on Hunters Association Rankings' : 'Hidden from public rankings');
});

// #9 Ambient Dungeon Synth Drone Toggle
const ambBtn = byId('sl-ambience-toggle');
ambBtn?.addEventListener('click', () => {
  const next = !soloAudio.isAmbienceOn();
  const active = soloAudio.setAmbience(next);
  ambBtn.setAttribute('aria-pressed', String(active));
  ambBtn.textContent = active ? '🎵 Drone: On' : '🎵 Drone: Off';
  showToast(active ? 'Dungeon Ambient Synth Drone ON' : 'Dungeon Ambient Synth Drone OFF');
});

// Admin Sandbox buttons for the new Solo Leveling systems
byId('sl-sandbox-add-gold')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  soloState.bonusGold = (soloState.bonusGold || 0) + 500;
  saveSoloState({ sync: false });
  playSystemChime('reward');
  showToast('Added +500 🪙 Sandbox Gold! Open System Shop or Gear Arsenal to test.');
});
byId('sl-sandbox-add-keys')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  const cur = soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 };
  soloState.dungeonKeys = { C: cur.C + 3, B: cur.B + 3, A: cur.A + 3, S: cur.S + 3 };
  saveSoloState({ sync: false });
  playSystemChime('reward');
  showToast('Added +3 of every Dungeon Key (C/B/A/S)! Open 🔑 Keys to test.');
});
function launchAwakeningSequence({ force = false } = {}) {
  const currentState = tracker.getHunterState?.() || {};
  return showAwakeningIntro({
    audio: soloAudio,
    initialName: currentState.hunterName || '',
    force,
    onSetName: chosenName => {
      const signedIn = Boolean(account?.isSignedIn?.());
      tracker.setHunterState?.(
        {
          hunterName: chosenName,
          nameLocked: signedIn,
        },
        { silent: false }
      );
      updatePipelineStats();
    },
    onAccept: chosenName => {
      triggerShockwave('#38bdf8');
      triggerSystemAlert(
        `WELCOME, ${chosenName || 'PLAYER'}`,
        'STEP 3/3 · CHOOSE YOUR STARTING HUNTER CLASS',
        'AWAKENING ACCEPTED',
        { arise: true }
      );
      setTimeout(() => {
        if (!tracker.isClassLocked?.()) {
          openClassDialog(tracker.getHunterClass?.());
        }
      }, 420);
    },
  });
}

byId('sl-sandbox-replay-intro')?.addEventListener('click', () => {
  adminDialog?.close();
  launchAwakeningSequence({ force: true });
});
byId('sl-sandbox-test-cutscene')?.addEventListener('click', () => {
  adminDialog?.close();
  const curCls = tracker.getHunterClass?.() || 'SHADOW MONARCH';
  const target = isEvolvedClass(curCls) ? curCls : 'SHADOW MONARCH';
  const mythic = MYTHIC_EVOLUTIONS[target];
  playAwakeningCutscene({
    stage: tracker.isMythicAscended?.() ? 'lv50' : 'lv20',
    baseClass: getBaseClass(target),
    targetClass: target,
    stat: 'INT',
    mythicForm: tracker.isMythicAscended?.() ? mythic : null,
    audio: soloAudio,
  });
});
byId('sl-sandbox-toggle-penalty')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  soloState.penaltyActive = !soloState.penaltyActive;
  saveSoloState({ sync: false });
  if (soloState.penaltyActive) playSystemChime('penalty');
  showToast(soloState.penaltyActive ? 'Penalty Zone ACTIVATED (check Status Window)' : 'Penalty Zone CLEARED');
});

// First-Time Player Awakening Intro (Step 1: Name -> Step 2: Accept -> Step 3: Pick Class) OR Subtle System Boot Notification
try {
  const hasAwakened = localStorage.getItem(AWAKENED_INTRO_KEY) === '1';
  if (!hasAwakened) {
    setTimeout(() => {
      if (!document.querySelector('dialog[open]')) {
        launchAwakeningSequence({ force: false });
      }
    }, 550);
  } else if (!sessionStorage.getItem('gatework-booted')) {
    sessionStorage.setItem('gatework-booted', '1');
    const callsign = (localStorage.getItem('gatework-hunter-name') || 'HUNTER').toUpperCase();
    setTimeout(() => {
      triggerSystemAlert(`WELCOME, ${callsign}`, 'GATEWORK SYSTEM ONLINE · 500+ GATES ACTIVE', 'SYSTEM INITIALIZED');
    }, 650);
  }
} catch {}

document.addEventListener('pointermove', event => {
  if (Date.now() < manaSurgeUntil && !fxCalmMode) {
    cursorTrails.push({ x: event.clientX, y: event.clientY, r: 3.4, a: 0.9 });
    if (cursorTrails.length > 36) cursorTrails.shift();
  }
  const card = event.target?.closest?.('.job-row, .telemetry-card, .board-card, .tracker-row');
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`);
  card.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`);
}, { passive: true });

// Floating Shadow Mana / System particles (Zero-lag cached colors, no per-frame shadowBlur, pauses when modals open)
(() => {
  const canvas = byId('mana-canvas');
  if (!canvas || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  let w = 0;
  let h = 0;
  let cachedMint = '#38bdf8';
  let cachedMint2 = '#818cf8';
  let lastThemeCheck = 0;
  let lastFrameAt = 0;
  let modalOpenCached = false;
  let lastModalCheck = 0;

  const refreshPalette = () => {
    const cs = getComputedStyle(document.documentElement);
    cachedMint = cs.getPropertyValue('--mint').trim() || '#38bdf8';
    cachedMint2 = cs.getPropertyValue('--mint-2').trim() || '#818cf8';
  };
  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  refreshPalette();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('job-radar-theme-change', refreshPalette);

  const particles = Array.from({ length: 34 }, (_, idx) => {
    const deep = idx >= 20;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: deep ? (0.8 + Math.random() * 1.1) : (1.3 + Math.random() * 2.1),
      vy: deep ? (-0.14 - Math.random() * 0.26) : (-0.42 - Math.random() * 0.72),
      vx: (Math.random() - 0.5) * (deep ? 0.16 : 0.34),
      a: deep ? (0.16 + Math.random() * 0.28) : (0.3 + Math.random() * 0.58),
      deep,
    };
  });

  function tick(ts) {
    const now = Date.now();
    const surging = now < manaSurgeUntil || shockwaves.length > 0 || cursorTrails.length > 0;
    // Pause background canvas completely when typing inside any open dialog so Chrome never re-blurs behind modals
    if (ts - lastModalCheck > 200) {
      modalOpenCached = Boolean(document.querySelector('dialog[open]'));
      lastModalCheck = ts;
    }
    const minInterval = surging ? 16 : 40; // 60fps during surges/shockwaves, featherlight 25fps idle
    if (!document.hidden && !modalOpenCached && now >= typingUntil && document.documentElement.dataset.theme !== 'light' && !fxCalmMode && ts - lastFrameAt >= minInterval) {
      lastFrameAt = ts;
      if (ts - lastThemeCheck > 1500) {
        refreshPalette();
        lastThemeCheck = ts;
      }
      ctx.clearRect(0, 0, w, h);
      const speedMul = now < manaSurgeUntil ? 4.0 : 1;
      const accent = now < manaSurgeUntil ? activeSurgeColor : cachedMint;
      const accent2 = now < manaSurgeUntil ? cachedMint : cachedMint2;

      for (let t = cursorTrails.length - 1; t >= 0; t--) {
        const tr = cursorTrails[t];
        tr.a *= 0.88;
        tr.r *= 0.94;
        if (tr.a < 0.04) {
          cursorTrails.splice(t, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, tr.r * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = activeSurgeColor;
        ctx.globalAlpha = tr.a * 0.25;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
        ctx.globalAlpha = tr.a;
        ctx.fill();
      }

      for (let s = shockwaves.length - 1; s >= 0; s--) {
        const sw = shockwaves[s];
        sw.r += (sw.maxR - sw.r) * 0.09 + 14;
        sw.alpha *= 0.92;
        if (sw.alpha < 0.02 || sw.r >= sw.maxR) {
          shockwaves.splice(s, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = sw.alpha;
        ctx.stroke();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx * speedMul;
        p.y += p.vy * speedMul;
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;
        const r = now < manaSurgeUntil ? p.r * 1.4 : p.r;
        const col = i % 3 === 0 ? accent2 : accent;
        const alpha = now < manaSurgeUntil ? Math.min(1, p.a + 0.28) : p.a;
        ctx.fillStyle = col;
        // Fast soft outer halo + crisp core (20x faster than ctx.shadowBlur!)
        if (!p.deep) {
          ctx.globalAlpha = alpha * 0.24;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (now < manaSurgeUntil) {
        ctx.strokeStyle = activeSurgeColor;
        ctx.lineWidth = 1.1;
        for (let i = 0; i < particles.length; i += 2) {
          for (let j = i + 1; j < particles.length; j += 3) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 15000) {
              ctx.globalAlpha = (1 - distSq / 15000) * 0.42;
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
