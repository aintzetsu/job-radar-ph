import { initBoards } from './boards.js';
import { initTracker } from './tracker.js';
import { isTalentPool, jobPostingFacts } from './job-facts.js';
import { initJobHunt } from './job-hunt.js';
import { excludesPhilippines, selectJobs } from './job-search.js';
import { postingKeys } from './job-listings.js';
import { initFindJobsTools } from './find-jobs-tools.js';
import { initResumeImport } from './resume-import.js';
import { initApplication } from './application.js';
import { initAccount } from './account.js';
import {
  createItemArtElement,
  initGateworkDomVectorizer,
  loadCanvasArtImage,
  renderClassArtHtml,
  renderItemArtHtml,
  renderTitleMedallionHtml,
  resolveClassCanvasImage,
  resolveItemCanvasImage,
} from './gatework-visuals.js';
import { slConfirm, slPrompt } from './system-dialog.js';
import { getWorldRadarEligibility, getWorldRadarRestriction } from './world-radar.js';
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
import { buildFollowUpTemplates, buildInterviewPrep, enhanceResumeBullets, mountBossArenaExtras } from './prep.js';
import {
  createJdSectionJumpBar,
  createPhtOverlapBar,
  createSimilarGatesSection,
  findWatchlistHits,
  getKeywordWatchlist,
  getSavedSearchDelta,
  openTriageDeckModal,
  saveKeywordWatchlist,
} from './recon-workbench.js';
import {
  announceSystemVoice,
  computeAnvilBonuses,
  computeEquippedTitleBonuses,
  createKeyAlchemyBar,
  cycleSoundPack,
  cycleVoiceMode,
  getSoundPack,
  getVoiceMode,
  isPrivacyBlurEnabled,
  isVoiceAnnouncerEnabled,
  openBlacksmithAnvilModal,
  openCartenonTrialModal,
  openDemonCastleModal,
  openDiagnosticsAndRestoreModal,
  openEvolutionTreePreviewModal,
  openHunterTitlesModal,
  openShadowPatrolModal,
  setPrivacyBlurEnabled,
  setVoiceAnnouncerEnabled,
  setVoiceMode,
  transmuteDungeonKeys,
} from './hunter-endgame.js';
import { BASE_CLASSES, CLASS_EVOLUTIONS, CLASS_PROFILES, formatPublicHunterId, getApplicationProgressStage, getBaseClass, getClassDomainMeta, getClassPatrolMeta, getClassRosterMeta, HUNTER_CLASSES, isEvolvedClass, MYTHIC_EVOLUTIONS, RANKS, xpToLevel } from './gamify.js';
import {
  ACTIVE_SKILLS,
  canCastSkill,
  canEquipGear,
  computeGearBonuses,
  computeJejuRaidState,
  computeKamishGuildRaidState,
  computeManaReading,
  computeVitalsMultiplier,
  curateInstantDungeonJobs,
  DUNGEON_KEY_TIERS,
  evaluateSkillChainCombo,
  evaluateStreakMilestones,
  GEAR_BY_ID,
  GEAR_CATALOG,
  getVisibleSkillsForClass,
  sanitizeEquippedGear,
} from './hunter-arsenal.js';
import {
  analyzeJobFit,
  analyzeJobFlags,
  annotateInlinePhpAmounts,
  auditResume,
  autoParsePastedPosting,
  classifyCompanyStage,
  classifyVoiceSetup,
  computeEmployerVelocity,
  computeHiringSignal,
  computeMarketMedianPhp,
  computePhtShiftWindow,
  dedupeJobs,
  decodePostingText,
  detectAtsPlatformTip,
  detectEmploymentArrangement,
  detectRelocationVsPhRemote,
  detectSecretCodeWord,
  estimateApplyEffort,
  estimatePhTakeHome,
  explainJobFitBreakdown,
  extractApplicationDeadline,
  extractCompensation,
  extractExperienceYears,
  extractHardwareSpecs,
  extractHiringFriction,
  extractHoursAndDuration,
  extractJobPerks,
  extractLanguageBadge,
  extractPayoutInfo,
  extractSearchSnippet,
  extractTechStackTools,
  extractTopSkills,
  externalUrl,
  feeds,
  findSimilarOpenJobs,
  formatJobLocation,
  isAtsNoiseLine,
  isRemoteJob,
  loadFeed,
  loadRemoteBoards,
  parseCompensationPhp,
  remoteBoardNames,
  resumeProfile,
} from './jobs.js';

const byId = id => document.getElementById(id);
const role = byId('role');
const searchScope = byId('search-scope');
const hiddenPanel = byId('fj-hidden-panel');
const excludeInput = byId('exclude-role');
const locationInput = byId('location');
const sourceInput = byId('source-filter');
const age = byId('age');
const voiceInput = byId('voice-filter');
const timezoneInput = byId('timezone-filter');
const levelInput = byId('level-filter');
const typeInput = byId('type-filter');
const minPayInput = byId('min-pay-filter');
const phHubInput = byId('ph-hub-filter');
const watchlistInput = byId('watchlist-input');
const sort = byId('sort-jobs');
const results = byId('job-results');
const detail = byId('job-detail');
const resumeFile = byId('resume-file');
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
  const catGroup = document.createElement('optgroup');
  catGroup.label = 'Quick Source Groups';
  catGroup.append(
    new Option(`🏢 All Direct Employer ATS (${feeds.length})`, 'group:direct-ats'),
    new Option('🤖 AI & Data Annotation Vendors', 'group:ai-vendors'),
    new Option(`🌐 Global Remote Boards (${remoteBoardNames.length})`, 'group:remote-boards')
  );
  const directGroup = document.createElement('optgroup');
  directGroup.label = `Direct Employer ATS (${feeds.length})`;
  for (const feed of feeds) directGroup.append(new Option(feed.name, feed.name));
  const remoteGroup = document.createElement('optgroup');
  remoteGroup.label = `Trusted Remote Boards (${remoteBoardNames.length})`;
  for (const name of remoteBoardNames) remoteGroup.append(new Option(name, name));
  sourceInput.replaceChildren(allOpt, catGroup, directGroup, remoteGroup);
}

const customAtsKey = 'gatework-custom-ats-feeds';
let customAtsFeeds = [];
try {
  const savedCustom = JSON.parse(localStorage.getItem(customAtsKey) || '[]');
  if (Array.isArray(savedCustom)) {
    customAtsFeeds = savedCustom.filter(f => f && f.name && f.url && f.kind);
    for (const cf of customAtsFeeds) {
      if (!feeds.some(existing => existing.url === cf.url)) feeds.unshift(cf);
    }
  }
} catch {}

populateSourceFilter();

const savedFilters = readLocal(filtersKey, {});
searchScope.value = ['title', 'employer', 'skill'].includes(savedFilters.searchScope) ? savedFilters.searchScope : 'all';
if (typeof savedFilters.role === 'string') role.value = savedFilters.role.slice(0, 120);
if (excludeInput && typeof savedFilters.exclude === 'string') excludeInput.value = savedFilters.exclude.slice(0, 120);
if ([...locationInput.options].some(option => option.value === savedFilters.location)) locationInput.value = savedFilters.location;
if ([...sourceInput.options].some(option => option.value === savedFilters.source)) sourceInput.value = savedFilters.source;
if (voiceInput && [...voiceInput.options].some(o => o.value === savedFilters.voiceMode)) voiceInput.value = savedFilters.voiceMode;
if (timezoneInput && [...timezoneInput.options].some(o => o.value === savedFilters.timezone)) timezoneInput.value = savedFilters.timezone;
if (levelInput && [...levelInput.options].some(o => o.value === savedFilters.level)) levelInput.value = savedFilters.level;
if (typeInput && [...typeInput.options].some(o => o.value === savedFilters.contractType)) typeInput.value = savedFilters.contractType;
if (minPayInput && [...minPayInput.options].some(o => o.value === String(savedFilters.minPayPhp))) minPayInput.value = String(savedFilters.minPayPhp);
if (phHubInput && [...phHubInput.options].some(o => o.value === savedFilters.phHub)) phHubInput.value = savedFilters.phHub;
if (watchlistInput) watchlistInput.value = getKeywordWatchlist().join(', ');
const preferredAge = savedFilters.liveAge ?? '0';
age.value = [...age.options].some(option => option.value === preferredAge) ? preferredAge : '0';
let workMode = ['all', 'remote', 'onsite'].includes(savedFilters.workMode) ? savedFilters.workMode : 'all';

let resumeText = readLocal(resumeKey, '');
if (typeof resumeText !== 'string') resumeText = '';
let resumeDraft = resumeText;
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
const viewedJobsKey = 'gatework-viewed-listings';
const viewedArchiveKey = 'gatework-viewed-listing-history';
const savedViewedArchive = readLocal(viewedArchiveKey, []);
let viewedArchive = Array.isArray(savedViewedArchive) ? savedViewedArchive.filter(job => job?.id && typeof job.title === 'string') : [];
const hiddenLabelsKey = 'gatework-hidden-listing-labels';
const savedViewedIds = readLocal(viewedJobsKey, []);
const viewedIds = new Set(Array.isArray(savedViewedIds) ? savedViewedIds : []);
const savedHiddenLabels = readLocal(hiddenLabelsKey, []);
const hiddenLabels = new Map(Array.isArray(savedHiddenLabels) ? savedHiddenLabels.filter(row => Array.isArray(row) && typeof row[0] === 'string') : []);
let returnPosition;
let hiddenIds = new Set(Array.isArray(readLocal(hiddenJobsKey, [])) ? readLocal(hiddenJobsKey, []) : []);
let mutedCompanies = new Set(Array.isArray(readLocal(mutedCompaniesKey, [])) ? readLocal(mutedCompaniesKey, []) : []);
let recentJobs = Array.isArray(readLocal(recentJobsKey, [])) ? readLocal(recentJobsKey, []) : [];
let marketMedianPhp = 0;
let topSkills = [];
let feedHealth = readLocal(feedHealthKey, {});
let notifyEnabled = Boolean(readLocal(notifyKey, false));
let seenJobIds = new Set();
let latestScanAdditions = new Set();
let radarPulseUntil = 0;
const radarModeKey = 'gatework-radar-mode';
let radarMode = 'mana';
const radarEligibilityKey = 'gatework-world-radar-eligibility';
const storedRadarEligibility = readLocal(radarEligibilityKey, 'all');
let worldRadarEligibility = ['ph', 'include-unclear'].includes(storedRadarEligibility) ? storedRadarEligibility : 'all';
let updateManaRadarSelection = () => {};
let pendingApplyJob = null;

let searchWorker = null;
let searchSeq = 0;
try {
  searchWorker = new Worker('./search-worker.js', { type: 'module' });
  searchWorker.onerror = () => {
    searchWorker = null;
    renderResults();
  };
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
let currentSearch = { query: '', scope: '' };
let lastSearchOptions;
let openedSearch;
let keepOpenedJob = false;
function formatNormalizedPayBadge(rawPay, payInfo) {
  if (!rawPay) return '';
  if (!payInfo?.phpMonthly) return rawPay;
  if (/₱|PHP/i.test(rawPay) && !/\b(?:hr|hour|day|daily|yr|year|annum)\b/i.test(rawPay)) return rawPay;
  const k = payInfo.phpMonthly >= 1000 ? `₱${Math.round(payInfo.phpMonthly / 1000)}k/mo` : `₱${payInfo.phpMonthly}/mo`;
  return `${rawPay} (~${k})`;
}

function getSourceTrustMeta(job) {
  const src = String(job?.source || '').trim();
  const url = String(job?.url || job?.applyUrl || '').toLowerCase();
  if (src === 'Pasted posting') return { label: 'Custom Quest', cls: 'trust-custom', direct: false };
  const isBoard = /^(?:Remotive|WeWorkRemotely|Himalayas|Jobicy|RemoteOK|WorkingNomads|Arbeitnow)/i.test(src) ||
    /(?:remotive\.com|weworkremotely\.com|himalayas\.app|jobicy\.com|remoteok\.com|workingnomads\.com)/i.test(url);
  if (isBoard) return { label: 'Remote Board', cls: 'trust-board', direct: false };
  return { label: '✓ Direct ATS', cls: 'trust-direct', direct: true };
}

function detectPhShiftMeta(job) {
  const text = `${job?.title || ''} ${job?.location || ''} ${job?.description || ''}`;
  if (/\b(?:est|edt|eastern\s+time|new\s+york\s+hours|us\s+east\s+coast)\b/i.test(text)) {
    return { label: '🌙 Night Shift · ~9PM–5AM PHT', detail: 'Lists US Eastern (EST/EDT) overlap (~9:00 PM – 5:00 AM PHT).' };
  }
  if (/\b(?:pst|pdt|pacific\s+time|california\s+hours|us\s+west\s+coast)\b/i.test(text)) {
    return { label: '🌙 Graveyard · ~12AM–8AM PHT', detail: 'Lists US Pacific (PST/PDT) overlap (~12:00 AM – 8:00 AM PHT).' };
  }
  if (/\b(?:cst|cdt|central\s+time|mst|mdt)\b/i.test(text)) {
    return { label: '🌙 Night Shift · ~10PM–6AM PHT', detail: 'Lists US Central/Mountain overlap (~10:00 PM – 6:00 AM PHT).' };
  }
  if (/\b(?:cet|cest|uk\s+hours|gmt\s*[+-]?[01]\b|bst|european\s+hours|london\s+hours)\b/i.test(text)) {
    return { label: '🌆 Mid-Shift · ~3PM–12AM PHT', detail: 'Lists UK/European timezone overlap (~3:00 PM – 12:00 AM PHT).' };
  }
  if (/\b(?:pht|gmt\+8|utc\+8|sgt|awst|aest|jst|manila\s+time|apac\s+hours|day\s+shift)\b/i.test(text)) {
    return { label: '☀ Day Shift · PH/APAC Hours', detail: 'Compatible with Philippine / APAC daytime working hours.' };
  }
  if (/\b(?:async|asynchronous|flexible\s+hours|choose\s+your\s+own\s+hours|any\s+timezone)\b/i.test(text)) {
    return { label: '⚡ Async · Flexible PHT', detail: 'Mentions asynchronous or flexible self-scheduled hours.' };
  }
  return null;
}

// Module-level state hoisted above all initializers & callbacks to guarantee zero Temporal Dead Zone (TDZ) errors
let application = null;
let tracker = null;
let account = null;
let jobHunt = null;
let applyingCloudState = false;
let typingUntil = 0;
let activePageName = 'jobs';
let boardSearchQuery = '';
let boardCategory = 'all';
const boardCategoryPatterns = {
  ph: /(philipp|manila|jobstreet|kalibrr|onlinejobs|mynimo|bossjob|csc|philjobnet|govt|civil|ph\b)/,
  remote: /(remote|global|we work|remotive|himalayas|wellfound|indeed|linkedin|flex|worldwide|working nomads)/,
  tech: /(ai|data|tech|annotat|scale|outlier|rws|telus|appen|innodata|dev|engineer|startup|y combinator|wellfound)/,
};
let topbarSearchTimer = null;
let hasPayOnly = false;
let phExplicitOnly = false;
let gateRankFilter = 'all';
const radarRankFilters = new Set(['all', 'S', 'A', 'B', 'C', 'unranked']);
const heroSection = document.querySelector('.hero-banner');
let sfxEnabled = readLocal('job-radar-sfx', true) !== false;
const rawSavedFx = readLocal('gatework-fx-mode', 'max');
let fxMode = ['max', 'balanced', 'calm'].includes(rawSavedFx) ? rawSavedFx : 'max';
let fxCalmMode = fxMode === 'calm';
let sessionXpEarned = 0;
const lastVisitTs = Number(readLocal('gatework-last-visit', 0)) || 0;
writeLocal('gatework-last-visit', Date.now());
let manaSurgeUntil = 0;
let activeSurgeColor = '#a855f7';
let alertTimer;
const shockwaves = [];
const cursorTrails = [];
const slashRipples = [];

let findJobsTools = null;
let resumeImport = null;
let soloState = normalizeSoloState(readLocal(SOLO_STATE_KEY, null));
const soloAudio = createSoloAudio({ isSfxEnabled: () => sfxEnabled });
const renderBoards = initBoards({
  onQuickLogPortal: ({ portalName, portalUrl, url, keyword }) => {
    const targetHref = portalUrl || url || '';
    const fakeJob = {
      id: `portal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${keyword ? `${keyword} — ` : ''}Portal Sweep (${portalName})`,
      company: portalName,
      location: locationInput?.value || 'Philippines / Remote',
      source: portalName,
      url: targetHref,
      applyUrl: targetHref,
      date: Date.now(),
      description: `External portal quest logged from Hunter Association Job Boards (${portalName}).`,
    };
    if (tracker?.save?.(fakeJob)) {
      playSystemChime('quest');
      showToast(`Logged "${fakeJob.title}" to Pipeline ✓`);
    }
  },
  onPortalSwept: ({ justHit3 }) => {
    if (justHit3) {
      const { xpGain, goldGain } = grantScaledReward({ bonusXp: 5, bonusGold: 10 });
      saveSoloState({ sync: true });
      tracker?.refreshIdentity?.();
      playSystemChime('reward');
      spawnXpPopup(`🌐 PORTAL SWEEP 3/3 · +${xpGain} XP · +${goldGain} G`, { gold: true });
      showToast(`🌐 Daily Portal Sweep Complete! Awarded +${goldGain} Gold & +${xpGain} XP!`);
    }
  },
  getResumeSkills: () => {
    const groupLabels = (profile?.groups || []).map(g => g.label);
    const stackHits = resumeText ? extractTechStackTools({ title: '', description: resumeText }) : [];
    return [...new Set([...groupLabels, ...stackHits])].slice(0, 7);
  },
  onSelectSkillKeyword: kw => {
    if (role) role.value = kw;
    updateFilterBadges();
    resetResults({ sync: false });
    showToast(`Targeted boards for "${kw}"`);
  },
});
const preSaveNotes = new Map();
const expandedCompanies = new Set();
let batchMode = false;
const batchSelectedIds = new Set();
const pinnedJobsKey = 'gatework-pinned-jobs';
const deadJobsKey = 'gatework-dead-jobs';
const showTrackedKey = 'gatework-show-tracked';
const recentQueriesKey = 'gatework-recent-queries';
const pinnedJobIds = new Set(Array.isArray(readLocal(pinnedJobsKey, [])) ? readLocal(pinnedJobsKey, []) : []);
const deadJobIds = new Set(Array.isArray(readLocal(deadJobsKey, [])) ? readLocal(deadJobsKey, []) : []);
let showTrackedInAll = Boolean(readLocal(showTrackedKey, false));
let radarUnviewedOnly = Boolean(readLocal('gatework-radar-unviewed', false));
let recentSearchQueries = Array.isArray(readLocal(recentQueriesKey, [])) ? readLocal(recentQueriesKey, []) : [];
let companyOpenCounts = new Map();
const odometerTimers = new WeakMap();
const QUICK_FILTER_PRESETS = [
  { label: '🇵🇭 PH Remote · 24h', role: '', location: 'Philippines', workMode: 'remote', days: '1', hasPayOnly: false, phExplicitOnly: true },
  { label: '🤖 AI / Data Annotation', role: 'Annotator OR AI Trainer OR Transcription', location: 'Philippines', workMode: 'remote', days: '30', hasPayOnly: false, phExplicitOnly: false },
  { label: '💰 Disclosed Pay · Remote', role: '', location: 'Remote', workMode: 'remote', days: '30', hasPayOnly: true, phExplicitOnly: false },
];
let presetCountCacheKey = '';
let presetCountsCached = [];
const dateFormatter = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeZone: 'Asia/Manila' });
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
const detailHeadings = [
  [/^(?:about\s+(?:the\s+role|us|the\s+company|this\s+position)|role\s+overview|overview|position\s+summary)(?:\s*[:–-]\s*|$)/i, 'Overview'],
  [/^(?:what (?:you.ll|you will) do|(?:key )?responsibilities|day to day|your role|duties|in this role)(?:\s*[:–-]\s*|$)/i, 'Responsibilities'],
  [
    /^(?:what you(?:.ll| will) need|what you bring|who you are|(?:minimum |preferred |basic |desired )?(?:requirements|qualifications)|(?:required |preferred )?skills|education)(?:\s*[:–-]\s*|$)/i,
    'Qualifications',
  ],
  [/^(?:benefits|perks|what we offer|why join us|compensation(?:\s*&\s*benefits)?)(?:\s*[:–-]\s*|$)/i, 'Benefits'],
];
const cachedFeeds = new Map();
const refreshInterval = 5 * 60 * 1000;
let lastCheck = 0;
let refreshTimer;
const JOBS_CACHE_KEY = 'job-radar-ph-jobs-cache';
const feedUpdateButton = byId('apply-feed-update');
let queuedFeedUpdate;
let initialScanDone = false;
const pasteDialog = byId('paste-dialog');
const manual = byId('manual-form');
const jumpTopBtn = byId('fj-jump-top');
let prepDialog = null;
const initialHash = location.hash.replace('#', '');
const classDialog = byId('sl-class-dialog');
const classGrid = byId('sl-class-grid');
const classBadge = byId('sl-class-badge');
const classWarnBox = byId('sl-class-warning');
const classWarnTitle = classWarnBox?.querySelector('strong');
const classWarnText = byId('sl-class-warn-text');
const classConfirmBtn = byId('sl-class-confirm');
let pendingClassChoice = '';
const evolveDialog = byId('sl-evolve-dialog');
const evolvePathEl = byId('sl-evolve-path');
const evolveGrid = byId('sl-evolve-grid');
const evolveStatusEl = byId('sl-evolve-status');
const evolveHintEl = byId('sl-evolve-hint');
const evolveBadgeEl = byId('sl-evolve-badge');
const evolveConfirmBtn = byId('sl-evolve-confirm');
const evolveBaseBtn = byId('sl-evolve-base-btn');
let pendingNextStage = 0;
const licenseDialog = byId('sl-license-dialog');
const licenseCard = byId('sl-license-card');
let lastLicenseText = '';
let lastLicenseData = null;
const ladderDialog = byId('sl-ladder-dialog');
const fxBtn = byId('sl-fx-toggle');
const focusToggleBtn = byId('sl-focus-toggle');
const densityBtn = byId('sl-density-toggle');
let denseMode = Boolean(readLocal('gatework-dense', false));
const scrollLaser = byId('sl-scroll-laser');
const topbarEl = document.querySelector('.topbar');
const consoleDialog = byId('sl-console-dialog');
const consoleInput = byId('sl-console-input');
const consoleList = byId('sl-console-list');
let consoleActiveIdx = 0;
let consoleFiltered = [];
let alertTypeCtrl = null;
const sfxBtn = byId('sfx-toggle');
const keysDialog = byId('sl-keys-dialog');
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
const scrollTopBtn = byId('sl-scroll-top');
const skillsDialog = byId('sl-skills-dialog');
const orbDialog = byId('sl-orb-dialog');
const orbCrystalBtn = byId('sl-orb-crystal');
const orbReadoutEl = byId('sl-orb-readout');
const orbMeterFill = byId('sl-orb-meter-fill');
const orbGradeOut = byId('sl-orb-grade-out');
const orbDescOut = byId('sl-orb-desc-out');
const orbPowerMeta = byId('sl-orb-power-meta');
let orbRaf = 0;
let orbStartMs = 0;
const gearDialog = byId('sl-gear-dialog');
let gearFilterMode = 'compatible';
const vaultKeysDialog = byId('sl-vaultkeys-dialog');
const shopDialog = byId('sl-shop-dialog');
const lbDialog = byId('sl-leaderboard-dialog');
const lbListEl = byId('sl-lb-list');
const lbStatusEl = byId('sl-lb-status');
const lbBadgeEl = byId('sl-lb-badge');
const lbOptInCheck = byId('sl-lb-optin');
const ambBtn = byId('sl-ambience-toggle');
const collapseFiltersBtn = byId('collapse-filters-btn');
const filterDockBody = byId('filter-dock-body');
let filtersCollapsed = Boolean(readLocal('gatework-filters-collapsed', false));
const showTrackedBtn = byId('fj-show-tracked-toggle');
let tickerStep = 0;
const heroSlimBtn = byId('hero-slim-toggle');
let heroSlimMode = Boolean(readLocal('gatework-hero-slim', false));
let mobileDetailActive = false;
let leaderboardInFlight = null;
const resumePasteInput = byId('resume-paste-input');
let activeLeaderboardTab = 'hunters';
let latestLeaderboardData = null;
let shadowPatrolShown = false;

findJobsTools = initFindJobsTools({
  controls: byId('find-jobs-view-controls'),
  drawer: byId('find-jobs-compare-dialog'),
  options: byId('find-jobs-deal-breakers'),
  onChange: () => resetResults(),
  onOpen: job => {
    viewListing(job);
    detail.focus({ preventScroll: true });
    detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  onForge: job => {
    viewListing(job);
    application.open(job);
  },
  describe: job => {
    const location = formatJobLocation(job);
    const rawPay = extractCompensation(job.description || '');
    const payInfo = parseCompensationPhp(job.description || '');
    const fit = profile ? analyzeJobFit(job, profile) : null;
    const rating = getGateRating(fit, Boolean(profile));
    const trust = getSourceTrustMeta(job);
    const shift = detectPhShiftMeta(job);
    return {
      pay: rawPay || 'Not disclosed',
      payNormalized: rawPay ? formatNormalizedPayBadge(rawPay, payInfo) : 'Not disclosed',
      phpMonthly: payInfo?.phpMonthly || 0,
      matchPct: rating.percent ?? 0,
      rankLabel: rating.percent !== null ? `${rating.tier.toUpperCase()}-RANK · ${rating.percent}%` : 'Upload résumé to score',
      shift: shift?.label || 'Hours unstated',
      trust: `${trust.label} (${job.source || 'Employer'})`,
      isDirectAts: trust.direct,
      setup: location.workplace || job.workplace || (isRemoteJob(job) ? 'Remote' : 'Not listed'),
      location: location.all.join(' · '),
      eligibility: jobEligibility(job).label,
      requirements: (descriptionParts(job.description || '').sections.get('Qualifications') || []).slice(0, 4),
    };
  },
  notify: showToast,
});
document.addEventListener('input', e => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
    typingUntil = Date.now() + 650;
  }
}, { capture: true, passive: true });



function refreshCompanyOpenCounts() {
  const m = new Map();
  for (const j of allJobs) {
    if (deadJobIds.has(j.id)) continue;
    const k = String(j.company || '').trim().toLowerCase();
    if (k) m.set(k, (m.get(k) || 0) + 1);
  }
  companyOpenCounts = m;
}

function updateRoleSuggestionsDatalist() {
  const dl = byId('fj-role-suggestions');
  if (!dl) return;
  const defaults = [
    'Data Annotator',
    'AI Trainer OR Evaluator',
    'Virtual Assistant',
    'Customer Support -voice',
    'Quality Assurance',
    'Audio Transcription',
    'Technical Support',
    'Content Moderator',
  ];
  const skillHints = topSkills.slice(0, 5).map(s => s.label);
  const merged = [...new Set([...recentSearchQueries.slice(0, 5), ...skillHints, ...defaults])].slice(0, 12);
  dl.replaceChildren(...merged.map(val => {
    const opt = document.createElement('option');
    opt.value = val;
    return opt;
  }));
}

function rememberSearchQuery(q) {
  const clean = String(q || '').trim();
  if (clean.length < 2) return;
  recentSearchQueries = [clean, ...recentSearchQueries.filter(x => x.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
  writeLocal(recentQueriesKey, recentSearchQueries);
  updateRoleSuggestionsDatalist();
}

function buildThreeSentencePitch(job) {
  const fit = profile ? analyzeJobFit(job, profile) : null;
  const hits = (fit?.matched || []).slice(0, 3);
  const co = job.company || 'your organization';
  const roleTitle = job.title || 'this position';
  const s1 = `I am applying for ${roleTitle} at ${co} because my remote delivery background aligns directly with your execution and quality standards.`;
  const s2 = hits.length
    ? `Across my recent work, I have built hands-on proficiency in ${hits.join(', ')}, consistently meeting strict SLAs and accuracy benchmarks.`
    : `Across my recent work, I have consistently delivered high-accuracy output, clear async communication, and reliable turnaround times.`;
  const s3 = `I am ready to contribute immediately from the Philippines and would welcome the chance to demonstrate my impact for ${co}.`;
  return `${s1} ${s2} ${s3}`;
}

function stepSelectedQuest(delta) {
  if (!currentMatches.length) return;
  const curIdx = currentMatches.findIndex(m => m.job.id === selectedJob?.id);
  const nextIdx = Math.max(0, Math.min(currentMatches.length - 1, (curIdx < 0 ? 0 : curIdx) + delta));
  if (nextIdx >= visibleCount) {
    visibleCount = Math.min(currentMatches.length, nextIdx + pageSize);
    results.replaceChildren(...currentMatches.slice(0, visibleCount).map(makeRow));
  }
  const nextJob = currentMatches[nextIdx]?.job;
  if (nextJob) {
    viewListing(nextJob);
    const activeRow = [...results.querySelectorAll('.job-row')].find(r => r.dataset.jobId === nextJob.id);
    activeRow?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function togglePinJob(job) {
  if (!job?.id) return;
  const pinned = pinnedJobIds.has(job.id);
  if (pinned) {
    pinnedJobIds.delete(job.id);
  } else {
    if (pinnedJobIds.size >= 5) {
      const oldest = pinnedJobIds.values().next().value;
      pinnedJobIds.delete(oldest);
    }
    pinnedJobIds.add(job.id);
  }
  writeLocal(pinnedJobsKey, [...pinnedJobIds]);
  renderResults();
  showToast(pinned ? 'Unpinned from top' : '★ Pinned to top of list');
}

function markJobDeadLink(job) {
  if (!job?.id) return;
  deadJobIds.add(job.id);
  writeLocal(deadJobsKey, [...deadJobIds]);
  if (selectedJob?.id === job.id) selectedJob = null;
  renderResults();
  showToast('Marked as dead / closed link', () => {
    deadJobIds.delete(job.id);
    writeLocal(deadJobsKey, [...deadJobIds]);
    renderResults();
  });
}

function buildQuickLinkedInNote(job) {
  const fit = profile ? analyzeJobFit(job, profile) : null;
  const topSkillsHit = (fit?.matched || []).slice(0, 2);
  const co = job.company || 'your team';
  const roleTitle = String(job.title || 'the open role').slice(0, 62);
  const skillClause = topSkillsHit.length
    ? ` My hands-on experience in ${topSkillsHit.join(' & ')} aligns closely.`
    : ' My remote execution background aligns closely.';
  const raw = `Hi! I just saw the ${roleTitle} opening at ${co} and would love to connect.${skillClause} Looking forward to learning more!`;
  return raw.length <= 295 ? raw : raw.slice(0, 292).replace(/\s+\S*$/, '') + '…';
}

function openCompanyDossier(job) {
  const dlg = byId('sl-company-dossier-dialog');
  if (!dlg || !job?.company) return;
  const coRaw = job.company.trim();
  const coLower = coRaw.toLowerCase();
  const liveRoles = allJobs.filter(j => (j.company || '').trim().toLowerCase() === coLower && !deadJobIds.has(j.id));
  const trackedHistory = tracker.list().filter(e => (e.job.company || '').trim().toLowerCase() === coLower);
  const trust = getSourceTrustMeta(job);
  const ats = detectAtsPlatformTip(job);

  const head = element('div', '', 'fj-compare-head');
  const headWrap = element('div', '');
  const kicker = element('div', '', 'sl-modal-kicker');
  const diamond = element('span', '', 'sl-diamond');
  diamond.setAttribute('aria-hidden', 'true');
  diamond.append(element('span', '!'));
  kicker.append(diamond, element('span', 'HUNTER ASSOCIATION · EMPLOYER INTEL'));
  headWrap.append(kicker, element('h3', `${coRaw} · Employer Dossier`));
  head.append(
    headWrap,
    button('✕ Close', () => dlg.close(), 'sl-close-btn')
  );
  if (!dlg.dataset.backdropBound) {
    dlg.dataset.backdropBound = '1';
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  const body = element('div', '', 'sl-feed-health-body');
  const tagsRow = element('div', '', 'job-tags');
  tagsRow.append(
    element('span', `${liveRoles.length} Active ${liveRoles.length === 1 ? 'Gate' : 'Gates'}`, 'job-tag match'),
    element('span', trust.label, `job-tag ${trust.cls}`),
    ...(ats ? [element('span', `ATS: ${ats.platform}`, 'job-tag')] : []),
    element('span', `${trackedHistory.length} in Your Pipeline`, trackedHistory.length ? 'job-tag pay' : 'job-tag')
  );
  body.append(tagsRow);

  const qCo = encodeURIComponent(coRaw);
  const reconRow = element('div', '', 'actions');
  reconRow.append(
    actionLink('Glassdoor Reviews ↗', `https://www.glassdoor.com/Search/results.htm?keyword=${qCo}`),
    actionLink('LinkedIn Company ↗', `https://www.linkedin.com/search/results/companies/?keywords=${qCo}`),
    actionLink('Find Recruiters ↗', `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${coRaw} recruiter talent`)}`),
    actionLink('Reddit PH Check ↗', `https://www.google.com/search?q=${encodeURIComponent(`site:reddit.com/r/buhaydigital OR site:reddit.com/r/PHJobs "${coRaw}"`)}`)
  );
  body.append(reconRow);

  if (trackedHistory.length) {
    const histSec = element('section', '', 'sl-feed-health-sec');
    histSec.append(element('h4', `Your Pipeline History with ${coRaw} (${trackedHistory.length})`));
    const histGrid = element('div', '', 'fj-similar-grid');
    for (const entry of trackedHistory) {
      const item = element('div', '', 'fj-similar-card');
      item.append(
        element('strong', entry.job.title),
        element('small', `${entry.status}${entry.appliedAt ? ` · Applied ${entry.appliedAt}` : ''}${entry.notes ? ` · "${entry.notes}"` : ''}`)
      );
      histGrid.append(item);
    }
    histSec.append(histGrid);
    body.append(histSec);
  }

  const liveSec = element('section', '', 'sl-feed-health-sec');
  liveSec.append(element('h4', `All Live Openings at ${coRaw} (${liveRoles.length})`));
  const liveGrid = element('div', '', 'fj-similar-grid');
  for (const rJob of liveRoles.slice(0, 24)) {
    const rFit = profile ? analyzeJobFit(rJob, profile) : null;
    const rRate = getGateRating(rFit, Boolean(profile));
    const rPay = extractCompensation(rJob.description);
    const btn = button('', () => {
      dlg.close();
      viewListing(rJob);
      detail?.scrollTo({ top: 0, behavior: 'smooth' });
    }, 'fj-similar-card');
    btn.append(
      element('strong', rJob.title),
      element('small', [formatJobLocation(rJob).short, rRate.percent !== null ? `${rRate.tier.toUpperCase()} · ${rRate.percent}%` : '', rPay || ''].filter(Boolean).join(' · '))
    );
    liveGrid.append(btn);
  }
  liveSec.append(liveGrid);
  body.append(liveSec);

  dlg.replaceChildren(head, body);
  if (!dlg.open) dlg.showModal();
}

function buildCustomAtsFeed(platform, slugInput, customLabel = '') {
  const slug = String(slugInput || '')
    .trim()
    .replace(/^https?:\/\/[^/]+\//i, '')
    .replace(/\/.*$/, '')
    .replace(/[^a-z0-9_-]/gi, '');
  if (!slug) return null;
  const pretty = customLabel.trim() || slug.charAt(0).toUpperCase() + slug.slice(1);
  if (platform === 'greenhouse') {
    return { name: pretty, kind: 'greenhouse', url: `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`, custom: true };
  }
  if (platform === 'lever') {
    return { name: pretty, kind: 'lever', url: `https://api.lever.co/v0/postings/${slug}?mode=json`, custom: true };
  }
  if (platform === 'ashby') {
    return { name: pretty, kind: 'ashby', url: `https://api.ashbyhq.com/posting-api/job-board/${slug}`, custom: true };
  }
  if (platform === 'workable') {
    return { name: pretty, kind: 'workable', url: `https://apply.workable.com/api/v1/widget/accounts/${slug}`, custom: true };
  }
  return null;
}

function updateDailyQuestToolbarPill() {
  const pill = byId('fj-daily-quest-pill');
  if (!pill) return;
  const todayPht = getPhtDateString();
  const appliedToday = tracker.list().filter(e => e.appliedAt === todayPht).length;
  const reviewedToday = soloState?.daily?.date === todayPht ? (soloState.daily.reviewed || 0) : 0;
  pill.textContent = `🎯 ${Math.min(3, appliedToday)}/3`;
  pill.title = `Daily Quest: ${Math.min(3, appliedToday)}/3 Applied · ${Math.min(6, reviewedToday)}/6 Reviewed — Click to open`;
  pill.classList.toggle('is-complete', appliedToday >= 3 && reviewedToday >= 6);
}

function renderRecentDropdown() {
  const wrap = byId('fj-recent-dropdown');
  const list = byId('fj-recent-list');
  const toolsDrop = byId('fj-tools-dropdown');
  if (!wrap || !list) return;
  wrap.hidden = !recentJobs.length;
  if (!recentJobs.length) return;
  list.replaceChildren(
    ...recentJobs.map(rJob => {
      const item = button(`${rJob.title} · ${rJob.company || 'Employer'}`, () => {
        if (toolsDrop) toolsDrop.open = false;
        viewListing(rJob);
        detail?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 'fj-recent-item');
      return item;
    })
  );
}

function syncShareUrl(includeJob = false) {
  try {
    const url = new URL(window.location.href);
    const q = role.value.trim();
    if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
    if (locationInput.value && locationInput.value !== 'Philippines') url.searchParams.set('loc', locationInput.value);
    else url.searchParams.delete('loc');
    if (workMode !== 'all') url.searchParams.set('mode', workMode); else url.searchParams.delete('mode');
    if (gateRankFilter !== 'all') url.searchParams.set('rank', gateRankFilter); else url.searchParams.delete('rank');
    if (includeJob && selectedJob?.id) url.searchParams.set('job', selectedJob.id);
    else url.searchParams.delete('job');
    return url.toString();
  } catch {
    return window.location.href;
  }
}

function saveSoloState({ sync = true, rerender = true } = {}) {
  soloState = normalizeSoloState(soloState);
  writeLocal(SOLO_STATE_KEY, soloState);
  updateDailyQuestToolbarPill();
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
    const base = computeGearBonuses(soloState?.equippedGear, cls);
    const setRes = base.setBonus || { active: false, xpBonusPct: 0, goldBonusPct: 0, fatigueReductionPct: 0, powerScore: 0 };
    const anvil = computeAnvilBonuses(soloState, base.equipped);
    const titleB = computeEquippedTitleBonuses(soloState?.equippedTitle);
    return {
      ...base,
      setBonus: setRes,
      xpBonusPct: (base.xpBonusPct || 0) + (setRes.xpBonusPct || 0) + (anvil.xpBonusPct || 0) + (titleB.xpBonusPct || 0),
      goldBonusPct: (base.goldBonusPct || 0) + (setRes.goldBonusPct || 0) + (anvil.goldBonusPct || 0) + (titleB.goldBonusPct || 0),
      fatigueReductionPct: (base.fatigueReductionPct || 0) + (setRes.fatigueReductionPct || 0) + (anvil.fatigueReductionPct || 0),
      powerScore: (base.powerScore || 0) + (setRes.powerScore || 0) + (anvil.powerScore || 0),
    };
  } catch {
    return { xpBonusPct: 0, goldBonusPct: 0, fatigueReductionPct: 0, powerScore: 0, items: [], setBonus: { active: false, pieces: 0 } };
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

function isDomainExpanded() {
  return Number(soloState?.domainActiveUntil || 0) > Date.now();
}

function getActiveHunterClassDisplay() {
  return (typeof tracker !== 'undefined' && (tracker?.getActiveStageVisual?.()?.name || tracker?.getHunterClass?.())) || 'ASSASSIN';
}

function addDomainCharge(amount = 0, { silent = false } = {}) {
  if (isDomainExpanded()) return;
  const before = Number(soloState?.domainCharge) || 0;
  const next = Math.max(0, Math.min(100, before + Math.round(Number(amount) || 0)));
  soloState.domainCharge = next;
  if (!silent && before < 100 && next >= 100) {
    const dm = getClassDomainMeta(getActiveHunterClassDisplay());
    playSystemChime('quest');
    showToast(`⚡ 100% DOMAIN GAUGE READY — Unleash ${dm.ultimateName} in Pipeline Status / Daily Quest!`);
  }
}

function unleashDomainExpansion() {
  if (isDomainExpanded()) return;
  if ((Number(soloState?.domainCharge) || 0) < 100) {
    showToast(`Domain Gauge at ${soloState?.domainCharge || 0}% — grind Inspect (+2%), Skills (+5%), Forge (+8%) & Apply (+12%) to reach 100%!`);
    return;
  }
  const dm = getClassDomainMeta(getActiveHunterClassDisplay());
  soloState.domainCharge = 0;
  soloState.domainActiveUntil = Date.now() + 6 * 60 * 1000;
  soloAudio.setBattleIntensity?.(true);
  saveSoloState({ sync: true });
  playSystemChime('evo-fanfare');
  triggerShockwave(dm.color);
  announceSystemVoice(`Domain Expansion activated! ${dm.ultimateName}. Double rewards and zero mana cost for six minutes!`);
  triggerSystemAlert(
    `${dm.icon} ${dm.ultimateName}`,
    `${dm.ultimateJp} · 2× XP & GOLD · 0% MP SKILLS (06:00)`,
    'ULTIMATE DOMAIN EXPANSION',
    { arise: true }
  );
  spawnXpPopup(`🌌 ${dm.ultimateName}`, { gold: true });
}

function launchCartenonTrial(targetJob = null) {
  const job =
    targetJob ||
    currentMatches.find(m => {
      const r = getGateRating(m.resumeMatch, Boolean(profile));
      const pInfo = parseCompensationPhp(m.job?.description || '');
      return getGateModifier(m.job, r.percent ?? 0, { phpMonthly: pInfo?.phpMonthly || 0 })?.kind === 'double';
    })?.job ||
    selectedJob ||
    currentMatches[0]?.job ||
    allJobs[0];
  if (!job) {
    showToast('Wait for live gates to load before entering the Cartenon Temple Trial.');
    return;
  }
  const clearedSet = new Set(Array.isArray(soloState?.clearedDoubleDungeons) ? soloState.clearedDoubleDungeons : []);
  const jobKey = String(job.id || job.url || job.title).slice(0, 80);
  openCartenonTrialModal({
    job,
    alreadyCleared: clearedSet.has(jobKey),
    audio: soloAudio,
    onTrialCleared: () => {
      if (clearedSet.has(jobKey)) return;
      soloState.clearedDoubleDungeons = [...clearedSet, jobKey].slice(-60);
      addDomainCharge(10, { silent: true });
      const { xpGain, goldGain } = grantScaledReward({ bonusXp: 6, bonusGold: 12 });
      const curK = soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 };
      soloState.dungeonKeys = { ...curK, C: (curK.C || 0) + 1 };
      saveSoloState({ sync: true });
      tracker?.refreshIdentity?.();
      triggerShockwave('#c084fc');
      spawnXpPopup(`🌀 TEMPLE CLEARED · +${xpGain} XP · +${goldGain} G · 🗝️ C-KEY`, { gold: true });
    },
    onOpenForge: j => {
      viewListing(j);
      application.open(j);
    },
  });
}

function grantScaledReward({ bonusXp = 0, bonusGold = 0 } = {}) {
  const vm = getCurrentVitalsMultiplier();
  const domainMult = isDomainExpanded() ? 2 : 1;
  const combo = evaluateSkillChainCombo(soloState?.skillActiveUntil, getActiveHunterClassDisplay());
  const comboXpMult = combo.active ? 1 + (combo.xpBonusPct || 0) / 100 : 1;
  const comboGoldMult = combo.active ? 1 + (combo.goldBonusPct || 0) / 100 : 1;
  const xpGain = Math.round((Number(bonusXp) || 0) * vm.xpMult * domainMult * comboXpMult);
  const goldGain = Math.round((Number(bonusGold) || 0) * vm.goldMult * domainMult * comboGoldMult);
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
  if (kind === 'review') {
    soloState.daily.reviewed = Math.min(99, (soloState.daily.reviewed || 0) + 1);
    addDomainCharge(2);
  }
  if (kind === 'tailor') {
    soloState.daily.tailored = Math.min(99, (soloState.daily.tailored || 0) + 1);
    addDomainCharge(8);
  }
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
  resumePanel?.classList.toggle('is-needs-resume', !profile);
  const toggleHint = byId('resume-toggle-hint');
  if (toggleHint) toggleHint.textContent = resumePanel.open ? 'Hide' : (profile ? 'Open matcher' : 'Upload / Paste Résumé →');
  const statResume = byId('stat-resume');
  const statResumeSub = byId('stat-resume-sub');
  const detectedEl = byId('resume-detected');

  if (profile) {
    const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length;
    byId('resume-badge').textContent = wordCount < 35
      ? `Short résumé (${wordCount} words)`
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
    const audit = auditResume(resumeText);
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
    if (statResumeSub) statResumeSub.textContent = 'Click to upload PDF or Word';
    if (detectedEl) detectedEl.hidden = true;
    const auditEl = byId('resume-audit');
    if (auditEl) auditEl.hidden = true;
  }
}

function openResume() {
  resumePanel.open = true;
  updateResumeMeta();
  resumePanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  resumeFile.focus();
  byId('resume-status').textContent = 'Upload a PDF or Word résumé, then click Match jobs.';
}

application = initApplication({
  getResume: () => resumeText,
  onMissingResume: () => {
    openResume();
    showToast('Upload your résumé first to generate a tailored application.');
  },
  onGenerated: (job, draft) => {
    noteDailyActivity('tailor');
    if (job && draft) tracker?.attachSnapshot?.(job, draft);
  },
  onSaveCleanResume: cleaned => {
    resumeDraft = resumeText = cleaned;
    profile = resumeProfile(cleaned);
    resumeProfiles.slots[resumeProfiles.active] = { ...resumeProfiles.slots[resumeProfiles.active], text: cleaned };
    writeLocal(resumeProfilesKey, resumeProfiles);
    writeLocal(resumeKey, cleaned);
    renderResumeProfiles();
    if (allJobs.length) renderResults();
    account?.scheduleSync();
  },
  onSaveDraft: (job, draft) => {
    if (!job) return;
    if (!tracker.isSaved(job)) saveFromFindJobs(job);
    tracker.attachSnapshot?.(job, draft);
    updateSaveButton();
    account?.scheduleSync();
  },
  onApplyAndSave: (job, draft) => {
    if (!job) return;
    if (!tracker.isSaved(job)) saveFromFindJobs(job);
    tracker.attachSnapshot?.(job, draft);
    const applied = tracker.markApplied(job);
    if (applied) jobHunt?.remember?.(job);
    updateSaveButton();
    account?.scheduleSync();
    const targetUrl = externalUrl(job.applyUrl || job.url);
    if (targetUrl) window.open(targetUrl, '_blank', 'noopener,noreferrer');
    showToast(applied ? '🚀 Marked Applied & saved tailored draft!' : '🚀 Saved draft & opened employer portal!');
  },
  onGeminiKeyChange: () => {
    account?.refreshVaultUi?.();
  },
  hasServerAiKey: () => Boolean(account?.hasServerAiKey?.()),
  saveVaultAiKey: async rawKey => {
    const cleaned = String(rawKey || '').trim().replace(/^["']|["']$/g, '');
    let deviceOnly = false;
    try { deviceOnly = localStorage.getItem('gatework-device-only-gemini') === '1'; } catch {}
    if (!cleaned) {
      if (account?.isSignedIn?.()) {
        await fetch('/api/polish', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'clear-key' }),
        }).catch(() => null);
        account.setHasVaultAiKey?.(false);
      }
      return false;
    }
    if (!account?.isSignedIn?.() || deviceOnly) return false;
    try {
      const res = await fetch('/api/polish', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save-key', apiKey: cleaned }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        account.setHasVaultAiKey?.(true);
        return true;
      }
    } catch {}
    return false;
  },
});
tracker = initTracker({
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
    viewListing(job);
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
      addDomainCharge(12);
      const gb = getActiveGearBonuses();
      let extraGold = Math.round(4 * ((gb.goldBonusPct || 0) / 100));
      for (const sk of ACTIVE_SKILLS) {
        if (sk.bonusGoldOnApply > 0 && isSkillActive(sk.id)) {
          extraGold += sk.bonusGoldOnApply;
        }
      }
      const chainNow = evaluateSkillChainCombo(soloState?.skillActiveUntil, getActiveHunterClassDisplay());
      if (chainNow.active && Math.random() < 0.18) {
        const curK = soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 };
        soloState.dungeonKeys = { ...curK, C: (curK.C || 0) + 1 };
        showToast(`⚡ ${chainNow.name} PROC — Bonus 🗝️ C-Rank Key dropped!`);
      }
      if (extraGold > 0) {
        const { goldGain, vm } = grantScaledReward({ bonusGold: extraGold });
        saveSoloState({ sync: true, rerender: true });
        if (goldGain > 0) spawnXpPopup(`🪙 +${goldGain} BONUS G`, { gold: true });
        else if (vm.status === 'PENALTY') showToast(vm.reason);
      } else {
        saveSoloState({ sync: true, rerender: true });
      }
    }
    if (status === 'Interviewing') {
      triggerSystemAlert('BOSS ENCOUNTER', `${job.company || 'Employer'} Interview · +8 XP · +15 G`, 'RED GATE ALERT');
      addSessionXp(8);
      spawnXpPopup('+8 XP · BOSS');
      triggerShockwave('#a855f7');
    } else if (status === 'Offer') {
      triggerSystemAlert('S-RANK VICTORY!', `${job.title} @ ${job.company || 'Employer'} · +20 XP · +50 G`, 'DUNGEON GATE CLEARED', { arise: true });
      addSessionXp(20);
      spawnXpPopup('👑 S-RANK OFFER CLEARED · +20 XP · +50 G', { gold: true });
      triggerShockwave('#fbbf24');
      setTimeout(() => triggerShockwave('#38bdf8'), 220);
      setTimeout(() => triggerShockwave('#c084fc'), 440);
    }
    if (status === 'Offer' && !entry?.extracted) {
      setTimeout(() => {
        if (document.querySelector('dialog[open]')) return;
        openExtractionModal({
          job,
          status,
          hunterClass: tracker.getActiveStageVisual?.()?.name || tracker.getHunterClass?.() || 'ASSASSIN',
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
      voiceMode: voiceInput?.value || 'all',
      timezone: timezoneInput?.value || 'all',
      level: levelInput?.value || 'all',
      contractType: typeInput?.value || 'all',
      minPayPhp: Number(minPayInput?.value || 0),
      phHub: phHubInput?.value || 'all',
      resumeProfiles,
      resumeVault,
      accent: currentAccent,
      savedSearches,
      hiddenIds: [...hiddenIds],
      outreach: tracker.getOutreach?.() || [],
      weeklyGoal: tracker.getWeeklyGoal?.() || 15,
      hunterProfile: tracker.getHunterState?.() || null,
      soloSystem: soloState,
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
    resumeDraft = resumeText;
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
      if (voiceInput && [...voiceInput.options].some(o => o.value === cloud.filters.voiceMode)) voiceInput.value = cloud.filters.voiceMode;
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
    if (!isAdminNow) {
      adminUsersCache = [];
      adminSummaryCache = null;
      if (adminDialog?.open) adminDialog.close();
    }
    if (status?.sessionChecked && !isAdminNow && tracker.adminGetSandboxXp?.() > 0) {
      tracker.adminResetSandbox?.();
    }
    if (status?.explicitLogout) {
      applyingCloudState = true;
      try {
        resumeDraft = resumeText = '';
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
        soloState = defaultSoloState();
        tracker.replaceAll([], { silent: true });
        tracker.setOutreachAndGoal?.([], 15);
        tracker.resetGuestIdentity?.();
        renderDailyQuestPanel();
        renderJejuRaidPanel();
        renderActiveBuffsBar();
        renderResumeProfiles();
        renderResumeVault();
        updateResumeMeta();
        updateSaveButton();
        resetResults();
      } finally {
        applyingCloudState = false;
      }
    } else {
      tracker.refreshIdentity?.();
    }
    updatePipelineStats();
  },
});

window.addEventListener('job-radar-theme-change', event => {
  if (!applyingCloudState) {
    account?.scheduleSync();
    const nextTheme = event?.detail?.theme || document.documentElement.dataset.theme;
    const dm = getClassDomainMeta(getActiveHunterClassDisplay());
    const toggleBtn = byId('theme-toggle');
    const rect = toggleBtn?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth - 64;
    const cy = rect ? rect.top + rect.height / 2 : 28;
    if (nextTheme === 'dark') {
      manaSurgeUntil = Date.now() + 1800;
      playSystemChime('quest');
      triggerShockwave(dm.color || '#a855f7', cx, cy, 0.44);
    } else {
      playSystemChime('ping');
      triggerShockwave('#38bdf8', cx, cy, 0.34);
    }
  }
});

function animateOdometerText(el, targetNum, formatFn = n => String(n)) {
  if (!el) return;
  const target = Math.max(0, Math.round(Number(targetNum) || 0));
  const prevRaw = Number(el.dataset.odoVal);
  el.dataset.odoVal = String(target);
  if (
    typeof fxCalmMode !== 'undefined' && fxCalmMode ||
    !Number.isFinite(prevRaw) ||
    prevRaw === target ||
    Date.now() < typingUntil
  ) {
    cancelAnimationFrame(odometerTimers.get(el) || 0);
    el.textContent = formatFn(target);
    return;
  }
  cancelAnimationFrame(odometerTimers.get(el) || 0);
  const start = performance.now();
  const dur = 240;
  const step = now => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const cur = Math.round(prevRaw + (target - prevRaw) * eased);
    el.textContent = formatFn(cur);
    if (t < 1) odometerTimers.set(el, requestAnimationFrame(step));
  };
  odometerTimers.set(el, requestAnimationFrame(step));
}

function syncRadarClassAura() {
  const radarEl = byId('sl-mana-radar');
  if (!radarEl || typeof tracker === 'undefined') return;
  const stageColor = tracker.getActiveStageVisual?.()?.color;
  const rosterColor = tracker.getActiveRosterMeta?.()?.color;
  const auraColor = stageColor || rosterColor || '';
  if (auraColor) radarEl.style.setProperty('--radar-aura', auraColor);
  else radarEl.style.removeProperty('--radar-aura');
}

function updatePipelineStats() {
  syncRadarClassAura();
  const counts = tracker.getCounts();
  const g = tracker.getGamification?.();
  const rankPill = byId('nav-rank-pill');
  if (rankPill && g) {
    rankPill.style.setProperty('--rank-color', g.rank.color);
    const uid = account?.getUser?.()?.id ? ` · #${formatPublicHunterId(account.getUser().id)}` : '';
    const eqTitle = soloState?.equippedTitle ? ` · 🏅 ${soloState.equippedTitle}` : '';
    const lvlNow = xpToLevel(g.xp);
    rankPill.title = `LV.${lvlNow} [${g.rank.grade || 'E'}] ${g.rank.slTitle || g.rank.name} · ${g.xp} XP${uid}${eqTitle}`;
    rankPill.innerHTML = `<span class="rank-pill-ico" aria-hidden="true">${g.rank.icon}</span><span class="rank-pill-name">LV.${lvlNow} [${g.rank.grade || 'E'}] ${g.rank.slTitle || g.rank.name}</span><span class="rank-pill-xp">${g.xp} XP</span>`;
  }
  const ariseBtn = byId('sl-arise-btn');
  const stageVisNow = tracker.getActiveStageVisual?.();
  const activeHunterCls = stageVisNow?.name || tracker.getHunterClass?.() || 'ASSASSIN';
  if (ariseBtn) {
    const rm = tracker.getActiveRosterMeta?.() || getClassRosterMeta(tracker.getHunterClass?.() || 'ASSASSIN');
    ariseBtn.textContent = rm.surgeLabel;
    ariseBtn.title = `${rm.surgeTitle} — Activate ${activeHunterCls} ${stageVisNow?.stage >= 5 ? 'Mythic' : 'Class'} Surge (Shift+A)`;
  }
  const patrolBtn = byId('sl-patrol-btn');
  if (patrolBtn) {
    const pm = getClassPatrolMeta(activeHunterCls);
    patrolBtn.textContent = pm.shortBtnLabel;
    patrolBtn.title = `${pm.patrolName} · Offline Recon Report`;
    const qmPatrol = byId('sl-qm-patrol');
    if (qmPatrol) {
      qmPatrol.textContent = pm.shortBtnLabel;
      qmPatrol.title = `${pm.patrolName} · Offline Recon Report`;
    }
  }
  const qmGold = byId('sl-qm-gold');
  if (qmGold) {
    qmGold.textContent = `🪙 ${getCurrentGoldInfo().gold.toLocaleString()} G`;
  }
  if (typeof window !== 'undefined') {
    window.__gateworkDomainMeta = getClassDomainMeta(activeHunterCls);
    window.__refreshGateworkThemeToggle?.();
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
  if (navCount) animateOdometerText(navCount, total);
  const navApplied = byId('nav-applied-count');
  if (navApplied) navApplied.textContent = String(applied);
  const statPipeline = byId('stat-pipeline');
  const statPipelineSub = byId('stat-pipeline-sub');
  if (statPipeline) animateOdometerText(statPipeline, total, n => `${n} saved`);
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

function getActivePage() {
  return activePageName;
}

function showToast(message, undo) {
  const toast = byId('jr-toast');
  if (!toast || !message) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast.timer);
  if (undo) toast.append(button('Undo', undo, 'fj-toast-undo'));
  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, undo ? 10000 : 2400);
}

function filterJobBoards(raw = boardSearchQuery) {
  boardSearchQuery = String(raw || '');
  const query = boardSearchQuery.trim().toLowerCase();
  const categoryPattern = boardCategoryPatterns[boardCategory];
  for (const id of ['topbar-search', 'mobile-board-search']) {
    const input = byId(id);
    if (input && input.value !== boardSearchQuery) input.value = boardSearchQuery;
  }
  const cards = [...document.querySelectorAll('#platforms > .board-card, #official-platforms > .board-card')];
  let visible = 0;
  for (const card of cards) {
    const text = (card.textContent || '').toLowerCase();
    const match = (!query || text.includes(query)) && (!categoryPattern || categoryPattern.test(text));
    card.hidden = !match;
    if (match) visible += 1;
  }
  const summaryEl = byId('summary');
  if (summaryEl && cards.length) {
    if (query || categoryPattern) {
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

function setActivePage(page = 'jobs', { fromHistory = false } = {}) {
  const target = ['jobs', 'pipeline', 'boards'].includes(page) ? page : 'jobs';
  const changedPage = target !== activePageName;
  if (changedPage) clearTimeout(topbarSearchTimer);
  activePageName = target;
  document.querySelectorAll('[data-page]').forEach(el => {
    const isTarget = el.dataset.page === target;
    el.hidden = !isTarget;
    if (isTarget && changedPage && !fxCalmMode) {
      el.classList.remove('is-page-transition');
      void el.offsetWidth;
      el.classList.add('is-page-transition');
      setTimeout(() => el.classList.remove('is-page-transition'), 250);
    }
  });
  document.querySelectorAll('[data-nav-page]').forEach(link => {
    if (link.dataset.navPage === target) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('#sl-mobile-bottom-nav [data-mobile-nav]').forEach(btn => {
    if (btn.dataset.mobileNav === target) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  const nextHash = target === 'jobs' ? '' : `#${target}`;
  if (!fromHistory && location.hash !== nextHash) {
    history.pushState(null, '', `${location.pathname}${location.search}${nextHash}`);
  }
  syncTopbarSearch();
  if (target !== 'jobs') mobileDetailActive = false;
  const mobileBar = byId('mobile-detail-bar');
  if (mobileBar) mobileBar.hidden = target !== 'jobs' || !selectedJob || !mobileDetailActive;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-nav-page]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setActivePage(link.dataset.navPage);
  });
});

function restoreSection() {
  const hash = location.hash.slice(1);
  const section = hash || 'jobs';
  if (section !== activePageName && ['jobs', 'pipeline', 'boards'].includes(section)) {
    setActivePage(section, { fromHistory: true });
  }
}
window.addEventListener('popstate', restoreSection);
window.addEventListener('hashchange', restoreSection);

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
  const rawQuery = String(query || '').trim();
  if (!rawQuery || /^\/(.{1,120})\/([i]?)$/.test(rawQuery)) {
    target.textContent = clean;
    return;
  }
  const stopOps = new Set(['or', 'and', 'not', 'the', 'for', 'with', 'from']);
  const seen = new Set();
  const terms = rawQuery
    .replace(/(?:^|\s)-[a-z0-9+#._-]+/gi, ' ')
    .replace(/["*]/g, ' ')
    .split(/[\s,/|&()]+/)
    .map(t => t.trim())
    .filter(t => {
      const low = t.toLowerCase();
      if (t.length < 2 || stopOps.has(low) || seen.has(low)) return false;
      seen.add(low);
      return true;
    })
    .sort((a, b) => b.length - a.length)
    .slice(0, 12);
  if (!terms.length) {
    target.textContent = clean;
    return;
  }
  const patterns = terms.map(t => {
    const esc = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return t.length <= 3 ? `\\b${esc}\\b` : `\\b${esc}`;
  });
  const rx = new RegExp(`(${patterns.join('|')})`, 'gi');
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
      let saSuffix = '';
      if (allJobs.length) {
        const vProf = resumeProfile(item.text);
        let saCount = 0;
        const samplePool = allJobs.slice(0, 260);
        for (const j of samplePool) {
          const r = getGateRating(analyzeJobFit(j, vProf), true);
          if (r.tier === 's' || r.tier === 'a') saCount++;
        }
        saSuffix = ` · ${saCount} S/A`;
      }
      const useBtn = button(`${item.name} (${audit ? audit.score : 0}/100${saSuffix})`, () => {
        resumeText = item.text;
        resumeDraft = item.text;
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
  const text = resumeDraft.trim();
  if (text.length < 25) {
    byId('resume-status').textContent = 'Upload a résumé before storing it in the vault.';
    resumeFile.focus();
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
byId('stat-resume-card')?.addEventListener('click', () => {
  resumePanel.open = !resumePanel.open;
  updateResumeMeta();
  if (resumePanel.open) resumeFile.focus();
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
          text: resumeDraft.trim(),
        };
        resumeProfiles.active = index;
        writeLocal(resumeProfilesKey, resumeProfiles);
        resumeText = slot.text || '';
        resumeDraft = resumeText;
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



function computeQuickPresetCounts() {
  if (!allJobs.length) return [];
  const cacheKey = `${allJobs.length}:${hiddenIds.size}:${mutedCompanies.size}`;
  if (cacheKey === presetCountCacheKey && presetCountsCached.length === QUICK_FILTER_PRESETS.length) {
    return presetCountsCached;
  }
  const base = mutedCompanies.size
    ? allJobs.filter(j => !mutedCompanies.has((j.company || '').trim().toLowerCase()))
    : allJobs;
  presetCountsCached = QUICK_FILTER_PRESETS.map(p => {
    const raw = selectJobs(base, {
      keyword: p.role || '',
      location: p.location || 'Philippines',
      workMode: p.workMode || 'all',
      voiceMode: p.voiceMode || 'all',
      days: Number(p.days || 0),
      hasPayOnly: Boolean(p.hasPayOnly),
      phExplicitOnly: Boolean(p.phExplicitOnly),
      hiddenIds,
    });
    return raw.length;
  });
  presetCountCacheKey = cacheKey;
  return presetCountsCached;
}

function applySearchPreset(item) {
  role.value = item.role || '';
  if (byId('topbar-search') && activePageName === 'jobs') byId('topbar-search').value = role.value;
  if (excludeInput) excludeInput.value = item.exclude || '';
  locationInput.value = item.location || 'Philippines';
  workMode = item.workMode || 'all';
  document.querySelectorAll('#work-mode-group [data-work-mode]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.workMode === workMode));
  });
  if (age && item.days !== undefined) {
    const validAge = [...age.options].some(o => o.value === String(item.days)) ? String(item.days) : '7';
    age.value = validAge;
  }
  if (sourceInput) sourceInput.value = item.source || 'all';
  if (voiceInput) voiceInput.value = item.voiceMode || 'all';
  if (timezoneInput) timezoneInput.value = item.timezone || 'all';
  if (levelInput) levelInput.value = item.level || 'all';
  if (typeInput) typeInput.value = item.contractType || 'all';
  if (minPayInput) minPayInput.value = String(item.minPayPhp || 0);
  hasPayOnly = Boolean(item.hasPayOnly);
  phExplicitOnly = Boolean(item.phExplicitOnly);
  byId('has-pay-btn')?.setAttribute('aria-pressed', String(hasPayOnly));
  byId('ph-explicit-btn')?.setAttribute('aria-pressed', String(phExplicitOnly));
  if (item.gateRank) {
    gateRankFilter = item.gateRank;
    syncGateRankButtons();
  }
  updateFilterBadges();
  resetResults({ sync: true });
}

function renderSavedSearches() {
  const chips = byId('saved-searches-chips');
  const unhideBtn = byId('unhide-jobs-btn');
  const unmuteBtn = byId('unmute-companies-btn');
  const notifyBtn = byId('notify-toggle-btn');
  if (unhideBtn) {
    unhideBtn.hidden = hiddenIds.size === 0;
    unhideBtn.textContent = `Hidden listings (${hiddenIds.size})`;
  }
  renderHiddenListings();
  if (unmuteBtn) {
    unmuteBtn.hidden = mutedCompanies.size === 0;
    unmuteBtn.textContent = `Unmute companies (${mutedCompanies.size})`;
  }
  if (notifyBtn) {
    notifyBtn.setAttribute('aria-pressed', String(notifyEnabled));
    notifyBtn.textContent = notifyEnabled ? '🔔 Alerts on' : '🔔 Alerts off';
  }
  if (!chips) return;
  chips.hidden = false;
  const liveCounts = computeQuickPresetCounts();
  chips.replaceChildren(
    element('span', 'Presets:', 'fit-row-label'),
    ...QUICK_FILTER_PRESETS.map((preset, i) => {
      const countSuffix = liveCounts.length ? ` (${liveCounts[i]})` : '';
      const btn = button(`${preset.label}${countSuffix}`, () => applySearchPreset(preset), 'mini-pill preset-quick-chip');
      return btn;
    }),
    ...savedSearches.map((item, idx) => {
      const wrap = element('span', '', 'saved-chip');
      let deltaTxt = '';
      if (allJobs.length) {
        const sMatches = selectJobs(allJobs, {
          keyword: item.role || '',
          exclude: item.exclude || '',
          location: item.location || 'Philippines',
          workMode: item.workMode || 'all',
          voiceMode: item.voiceMode || 'all',
          days: Number(item.days || 0),
          hasPayOnly: Boolean(item.hasPayOnly),
          phExplicitOnly: Boolean(item.phExplicitOnly),
          hiddenIds,
        });
        const sIds = sMatches.map(m => m.job.id);
        const delta = getSavedSearchDelta(item.label, sIds);
        deltaTxt = delta > 0 ? ` (+${delta} new)` : ` (${sIds.length})`;
      }
      const applyBtn = button(`★ ${item.label}${deltaTxt}`, () => {
        if (allJobs.length) {
          const seenNow = selectJobs(allJobs, {
            keyword: item.role || '',
            exclude: item.exclude || '',
            location: item.location || 'Philippines',
            workMode: item.workMode || 'all',
            voiceMode: item.voiceMode || 'all',
            days: Number(item.days || 0),
            hasPayOnly: Boolean(item.hasPayOnly),
            phExplicitOnly: Boolean(item.phExplicitOnly),
            hiddenIds,
          }).map(m => m.job.id);
          getSavedSearchDelta(item.label, seenNow, { markSeen: true });
        }
        applySearchPreset(item);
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
  const label = [
    role.value.trim() || 'All roles',
    locationInput.value,
    workMode !== 'all' ? workMode : '',
    hasPayOnly ? 'Paid' : '',
    phExplicitOnly ? 'PH' : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const entry = {
    label,
    role: role.value.trim(),
    exclude: excludeInput?.value.trim() || '',
    location: locationInput.value,
    workMode,
    voiceMode: voiceInput?.value || 'all',
    days: age?.value || '7',
    source: sourceInput?.value || 'all',
    timezone: timezoneInput?.value || 'all',
    level: levelInput?.value || 'all',
    contractType: typeInput?.value || 'all',
    minPayPhp: Number(minPayInput?.value || 0),
    hasPayOnly,
    phExplicitOnly,
    gateRank: gateRankFilter,
  };
  if (!savedSearches.some(s => s.label === entry.label)) {
    savedSearches.unshift(entry);
    savedSearches = savedSearches.slice(0, 8);
    writeLocal(savedSearchesKey, savedSearches);
    renderSavedSearches();
    showToast(`Saved preset "${label}" ✓`);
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
  if (!document.hidden && !loading) refreshJobs();
}, 10 * 60 * 1000);

byId('unhide-jobs-btn').addEventListener('click', () => {
  hiddenPanel.open = !hiddenPanel.open;
  if (hiddenPanel.open) hiddenPanel.querySelector('summary').focus();
});

function renderHiddenListings() {
  if (!hiddenPanel) return;
  hiddenPanel.hidden = !hiddenIds.size;
  const list = byId('fj-hidden-list');
  list.replaceChildren(...Array.from(hiddenIds, id => {
    const job = allJobs.find(item => postingKeys(item).includes(id));
    const title = hiddenLabels.get(id) || job?.title || 'Listing ' + id;
    const item = element('div', '', 'fj-hidden-item');
    const restore = button('Restore', () => restoreHidden(id));
    restore.setAttribute('aria-label', 'Restore ' + title);
    item.append(element('span', title), restore);
    return item;
  }));
}

function restoreHidden(id) {
  hiddenIds.delete(id);
  hiddenLabels.delete(id);
  writeLocal(hiddenJobsKey, [...hiddenIds]);
  writeLocal(hiddenLabelsKey, [...hiddenLabels]);
  renderSavedSearches();
  renderResults();
  if (!applyingCloudState) account?.scheduleSync();
  showToast('Listing restored');
}

function hideListing(job) {
  hiddenIds.add(job.id);
  hiddenLabels.set(job.id, job.title);
  writeLocal(hiddenJobsKey, [...hiddenIds]);
  writeLocal(hiddenLabelsKey, [...hiddenLabels]);
  renderSavedSearches();
  if (selectedJob?.id === job.id) selectedJob = null;
  renderResults();
  if (!applyingCloudState) account?.scheduleSync();
  const stop = new Set(['remote', 'junior', 'associate', 'specialist', 'analyst', 'assistant', 'philippines', 'manila', 'hybrid']);
  const candidateWord = (String(job.title || '').toLowerCase().match(/\b[a-z]{5,14}\b/g) || []).find(w => !stop.has(w));
  if (candidateWord && excludeInput && !excludeInput.value.toLowerCase().includes(candidateWord)) {
    showToast(`Hidden · Undo or click in More Filters to exclude "${candidateWord}"`, () => restoreHidden(job.id));
  } else {
    showToast('Listing hidden', () => restoreHidden(job.id));
  }
}

function undoSave(job) {
  showToast(tracker.unsave(job) ? 'Removed from saved jobs' : 'Open Pipeline to manage this saved entry');
}

function recordViewed(job) {
  if (!job?.id) return;
  for (const key of postingKeys(job)) {
    viewedIds.delete(key);
    viewedIds.add(key);
  }
  while (viewedIds.size > 500) viewedIds.delete(viewedIds.values().next().value);
  writeLocal(viewedJobsKey, [...viewedIds]);
  viewedArchive = [{ ...job, description: String(job.description || '').slice(0, 1800) }, ...viewedArchive.filter(item => item.id !== job.id)].slice(0, 120);
  writeLocal(viewedArchiveKey, viewedArchive);
}

function moveToUnviewed(job) {
  const keys = new Set(postingKeys(job));
  for (const item of [...allJobs, ...viewedArchive, ...recentJobs]) {
    const aliases = postingKeys(item);
    if (aliases.some(id => keys.has(id))) for (const id of aliases) viewedIds.delete(id);
  }
  for (const id of keys) viewedIds.delete(id);
  writeLocal(viewedJobsKey, [...viewedIds]);
  if (selectedJob && postingKeys(selectedJob).some(id => keys.has(id))) {
    selectedJob = null;
    keepOpenedJob = false;
    mobileDetailActive = false;
  }
  renderResults();
  showToast('Moved to Unviewed');
}

function viewListing(job, fromCard = false) {
  if (fromCard) returnPosition = { jobId: job.id, page: window.scrollY, results: results.scrollTop };
  if (currentMatches.some(item => item.job.id === job.id)) openedSearch = { id: job.id, search: currentSearch };
  keepOpenedJob = true;
  mobileDetailActive = true;
  const alreadyViewed = postingKeys(job).some(id => viewedIds.has(id));
  if (!alreadyViewed) recordViewed(job);
  findJobsTools.history.remember(job);
  showJob(job);
  markSelection();
  if (!alreadyViewed) {
    const row = [...results.querySelectorAll('.job-row')].find(item => item.dataset.jobId === job.id);
    row?.classList.add('is-viewed-row');
    const extra = row?.querySelector('.fj-job-extra');
    if (extra && !extra.querySelector('.job-viewed-tag')) {
      extra.append(element('span', 'Viewed', 'job-viewed-tag'));
    }
  }
}

function returnToListings(job) {
  mobileDetailActive = false;
  const mobileBar = byId('mobile-detail-bar');
  if (mobileBar) mobileBar.hidden = true;
  const position = returnPosition?.jobId === job.id ? returnPosition : null;
  const row = [...results.querySelectorAll('.job-row')].find(item => item.dataset.jobId === job.id);
  if (position) {
    results.scrollTop = position.results;
    window.scrollTo({ top: position.page, behavior: 'instant' });
  } else {
    (row || byId('live-jobs')).scrollIntoView({ block: 'start' });
  }
  (row?.querySelector('.fj-job-title') || results.querySelector('.fj-job-title') || byId('find-jobs-view-controls').querySelector('button'))?.focus({ preventScroll: true });
}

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
  const curVal = role.value.trim().toLowerCase();
  bar.replaceChildren(
    element('span', 'Trending skills:', 'fit-row-label'),
    ...topSkills.map(s => {
      const wrap = element('span', '', 'saved-chip fj-skill-chip');
      const isSelected = curVal === s.label.toLowerCase();
      const btn = button(`${s.label} (${s.count})`, e => {
        if (e.altKey) {
          const neg = `-${s.label.split(/\s+/)[0].toLowerCase()}`;
          if (!role.value.toLowerCase().includes(neg)) {
            role.value = `${role.value.trim()} ${neg}`.trim();
          }
        } else {
          role.value = isSelected ? '' : s.label;
        }
        updateFilterBadges();
        resetResults({ sync: true });
      });
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.title = `Filter by ${s.label} (Alt+click or − to exclude)`;
      const exBtn = button('−', () => {
        const neg = `-${s.label.split(/\s+/)[0].toLowerCase()}`;
        if (!role.value.toLowerCase().includes(neg)) {
          role.value = `${role.value.trim()} ${neg}`.trim();
          updateFilterBadges();
          resetResults({ sync: true });
          showToast(`Excluded "${s.label.split(/\s+/)[0]}"`);
        }
      });
      exBtn.title = `Exclude ${s.label}`;
      exBtn.setAttribute('aria-label', `Exclude ${s.label}`);
      wrap.append(btn, exBtn);
      return wrap;
    })
  );
}

function renderFeedHealth() {
  const healthTitleEl = byId('health-title');
  if (healthTitleEl) {
    healthTitleEl.textContent = `Feed health inspector (${(feeds.length + remoteBoardNames.length).toLocaleString()} sources)`;
  }
  const summary = byId('feed-health-summary');
  if (!summary) return;
  const entries = feeds.map(feed => feedHealth[feed.url] || feedHealth[feed.name]);
  const recordedCount = entries.filter(Boolean).length;
  const healthy = entries.filter(value => value?.fails === 0).length;
  const now = Date.now();
  const cooled = entries.filter(value => value?.fails >= 3 && now - value.lastFailAt <= 15 * 60 * 1000).length;
  const healthyLabel =
    recordedCount === 0 && loading
      ? `Syncing ${feeds.length} ATS feeds…`
      : recordedCount === 0 && allJobs.length > 0
        ? `ATS feeds ready: ${feeds.length} configured (cached snapshot active)`
        : `Healthy ATS feeds: ${healthy}/${feeds.length}`;
  summary.replaceChildren(
    element('span', healthyLabel, 'tracker-stat'),
    element('span', `Remote boards: ${remoteBoardNames.length}`, 'tracker-stat'),
    element('span', `Cooldown skipped: ${cooled}`, cooled ? 'tracker-stat is-due' : 'tracker-stat')
  );
}

function useResume() {
  const pasted = resumePasteInput?.value?.trim() || '';
  const text = (resumeDraft || pasted || resumeText || '').trim();
  if (text.length < 25) {
    byId('resume-status').textContent = 'Upload or paste a résumé with at least a few lines of experience or skills.';
    if (resumePasteInput && document.activeElement === resumePasteInput) resumePasteInput.focus();
    else resumeFile?.focus();
    showToast('Upload a PDF/DOCX or paste at least 25 characters of résumé text first.');
    return;
  }
  const previousId = selectedJob?.id;
  resumeText = text;
  resumeDraft = text;
  if (resumePasteInput && resumePasteInput.value !== text) resumePasteInput.value = text;
  profile = resumeProfile(text);
  resumeProfiles.slots[resumeProfiles.active] = {
    ...resumeProfiles.slots[resumeProfiles.active],
    text,
  };
  writeLocal(resumeProfilesKey, resumeProfiles);
  renderResumeProfiles();
  const stored = writeLocal(resumeKey, text);
  byId('resume-status').textContent = stored
    ? 'Résumé saved locally. Roles are ranked by skill overlap.'
    : 'Résumé matching active for this visit (browser storage unavailable).';
  role.value = '';
  if (byId('topbar-search') && activePageName === 'jobs') byId('topbar-search').value = '';
  sort.value = 'match';
  gateRankFilter = 'all';
  byId('gate-rank-pills')?.querySelectorAll('button[data-gate-rank]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.gateRank === 'all'));
  });
  updateResumeMeta();
  updateFilterBadges();
  if (queuedFeedUpdate && feedUpdateButton && !feedUpdateButton.hidden) {
    feedUpdateButton.click();
  } else {
    resetResults({ sync: true });
  }
  if (!loading && !allJobs.length) refreshJobs();
  if (resumePanel) resumePanel.open = false;
  playSystemChime('quest');
  showToast(`🎯 Résumé matched (${currentMatches.length.toLocaleString()} ranked gates) — sorted by Best Match!`);
  (byId('live-jobs') || byId('job-results'))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (selectedJob && selectedJob.id === previousId) showJob(selectedJob);
}

resumeImport = initResumeImport({
  input: resumeFile,
  status: byId('resume-file-status'),
  getDraft: () => resumeDraft,
  onImport: text => {
    resumeDraft = text;
    if (text && text.trim().length >= 25) useResume();
  },
  matchButton: byId('use-resume'),
  dropzone: byId('resume-dropzone'),
});

byId('use-resume').addEventListener('click', useResume);
byId('clear-resume').addEventListener('click', () => {
  const previousId = selectedJob?.id;
  resumeImport.clear();
  resumeDraft = resumeText = '';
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
  updateFilterBadges();
  role.focus();
  resetResults({ sync: true });
});

function updateFilterBadges() {
  const advCount = [
    byId('exclude-role')?.value?.trim(),
    byId('voice-filter')?.value && byId('voice-filter')?.value !== 'all',
    byId('timezone-filter')?.value !== 'all',
    byId('level-filter')?.value !== 'all',
    byId('type-filter')?.value !== 'all',
    byId('min-pay-filter')?.value !== '0',
    phHubInput?.value && phHubInput.value !== 'all',
  ].filter(Boolean).length;
  const summaryEl = byId('more-filters-summary');
  if (summaryEl) {
    summaryEl.textContent = advCount
      ? `⚙ More filters (${advCount} active)`
      : '⚙ More filters (exclude, non-voice, timezone, level, contract, min pay)';
  }
  const activePillsCount = [
    Boolean(role.value.trim()),
    searchScope.value !== 'all',
    byId('source-filter')?.value !== 'all',
    workMode !== 'all',
    byId('location')?.value !== 'Philippines',
    byId('age')?.value && byId('age')?.value !== '0',
    hasPayOnly,
    phExplicitOnly,
    typeof gateRankFilter === 'string' && gateRankFilter !== 'all',
  ].filter(Boolean).length + advCount;
  const resetBtn = byId('reset-filters-btn');
  if (resetBtn) {
    resetBtn.hidden = activePillsCount === 0;
    resetBtn.textContent = `↺ Clear all filters (${activePillsCount})`;
  }
  const dockSum = byId('filter-dock-summary');
  if (dockSum) {
    const parts = [
      role.value.trim() ? `"${role.value.trim()}"` : 'All roles',
      byId('location')?.value || 'Philippines',
      workMode !== 'all' ? workMode : '',
      byId('age')?.selectedOptions?.[0]?.textContent || '',
      hasPayOnly ? 'Disclosed Pay' : '',
      phExplicitOnly ? 'PH/APAC' : '',
      typeof gateRankFilter === 'string' && gateRankFilter !== 'all' ? `${gateRankFilter}-Rank` : '',
    ].filter(Boolean);
    dockSum.textContent = `Filters: ${parts.join(' · ')}`;
  }
}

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
  searchScope.value = 'all';
  hasPayOnly = false;
  phExplicitOnly = false;
  byId('has-pay-btn')?.setAttribute('aria-pressed', 'false');
  byId('ph-explicit-btn')?.setAttribute('aria-pressed', 'false');
  role.value = '';
  if (byId('topbar-search') && activePageName === 'jobs') byId('topbar-search').value = '';
  if (byId('exclude-role')) byId('exclude-role').value = '';
  if (byId('location')) byId('location').value = 'Philippines';
  if (byId('source-filter')) byId('source-filter').value = 'all';
  if (byId('age')) byId('age').value = '0';
  if (byId('voice-filter')) byId('voice-filter').value = 'all';
  if (byId('timezone-filter')) byId('timezone-filter').value = 'all';
  if (byId('level-filter')) byId('level-filter').value = 'all';
  if (byId('type-filter')) byId('type-filter').value = 'all';
  if (byId('min-pay-filter')) byId('min-pay-filter').value = '0';
  if (phHubInput) phHubInput.value = 'all';
  workMode = 'all';
  gateRankFilter = 'all';
  syncGateRankButtons();
  document.querySelectorAll('#work-mode-group [data-work-mode]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.workMode === 'all'));
  });
  updateFilterBadges();
  resetResults({ sync: true });
  showToast('Filters reset');
});

for (const fid of ['role', 'exclude-role', 'location', 'source-filter', 'age', 'voice-filter', 'timezone-filter', 'level-filter', 'type-filter', 'min-pay-filter', 'ph-hub-filter']) {
  byId(fid)?.addEventListener('input', updateFilterBadges);
  byId(fid)?.addEventListener('change', updateFilterBadges);
}
phHubInput?.addEventListener('change', () => resetResults({ sync: true }));
watchlistInput?.addEventListener('change', () => {
  const savedWl = saveKeywordWatchlist(watchlistInput.value);
  watchlistInput.value = savedWl.join(', ');
  renderResults();
  showToast(savedWl.length ? `👁 Watchlist active: ${savedWl.join(', ')}` : 'Watchlist cleared');
});

role.addEventListener('input', () => {
  if (activePageName === 'jobs' && byId('topbar-search') && byId('topbar-search').value !== role.value) {
    byId('topbar-search').value = role.value;
  }
});

role.addEventListener('keydown', event => {
  if (event.key === 'Escape' && role.value && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    event.stopPropagation();
    role.value = '';
    if (byId('topbar-search') && activePageName === 'jobs') byId('topbar-search').value = '';
    updateFilterBadges();
    resetResults({ sync: true });
  }
});

function applyTopbarSearch(query) {
  if (activePageName === 'pipeline') {
    tracker.setSearch?.(query);
  } else if (activePageName === 'boards') {
    filterJobBoards(query);
  } else {
    role.value = query;
    updateFilterBadges();
    resetResults({ sync: true });
  }
}

byId('topbar-search')?.addEventListener('input', event => {
  const query = event.target.value;
  clearTimeout(topbarSearchTimer);
  topbarSearchTimer = setTimeout(() => applyTopbarSearch(query), 160);
});

byId('topbar-search')?.addEventListener('keydown', event => {
  if (event.key === 'Escape' && event.target.value && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    event.stopPropagation();
    clearTimeout(topbarSearchTimer);
    event.target.value = '';
    applyTopbarSearch('');
    return;
  }
  if (event.key !== 'Enter') return;
  event.preventDefault();
  clearTimeout(topbarSearchTimer);
  applyTopbarSearch(event.target.value);
});

byId('footer-top-link')?.addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

byId('mobile-board-search')?.addEventListener('input', event => filterJobBoards(event.target.value));

function jumpToRoleSearch() {
  const mobileSearch = activePageName === 'boards' && byId('mobile-board-search');
  const topSearch = mobileSearch && mobileSearch.getClientRects().length ? mobileSearch : byId('topbar-search');
  if (topSearch?.getClientRects().length) {
    topSearch.focus();
    topSearch.select();
    return;
  }
  if (activePageName === 'pipeline') {
    byId('application-tracker').querySelector('input[type="search"]')?.focus();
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
    if (nextIdx >= visibleCount) {
      visibleCount = Math.min(currentMatches.length, nextIdx + pageSize);
      results.replaceChildren(...currentMatches.slice(0, visibleCount).map(makeRow));
    }
    const nextJob = currentMatches[nextIdx]?.job;
    if (nextJob) {
      viewListing(nextJob);
      const activeRow = [...results.querySelectorAll('.job-row')].find(r => r.dataset.jobId === nextJob.id);
      activeRow?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } else if (activePageName === 'jobs' && event.key === ' ' && !['BUTTON', 'A', 'SUMMARY'].includes(tag) && selectedJob) {
    const fullToggle = detail?.querySelector('.description-toggle');
    if (fullToggle) {
      event.preventDefault();
      fullToggle.open = !fullToggle.open;
      if (fullToggle.open) fullToggle.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } else if (event.shiftKey && key === 'a') {
    event.preventDefault();
    byId('sl-arise-btn')?.click();
  } else if (activePageName === 'jobs' && (key === 'a' || (event.key === 'Enter' && !['BUTTON', 'A', 'SUMMARY'].includes(tag))) && selectedJob) {
    event.preventDefault();
    const portal = externalUrl(selectedJob.applyUrl || selectedJob.url);
    if (event.key === 'Enter' && portal) {
      if (!tracker.getStatus(selectedJob) || tracker.getStatus(selectedJob) === 'Saved') pendingApplyJob = selectedJob;
      window.open(portal, '_blank', 'noopener,noreferrer');
    } else {
      byId('apply-current-job')?.click();
    }
  } else if (activePageName === 'jobs' && key === 's' && selectedJob) {
    event.preventDefault();
    byId('save-current-job')?.click();
  } else if (activePageName === 'jobs' && key === 'x' && selectedJob) {
    event.preventDefault();
    const idx = currentMatches.findIndex(m => m.job.id === selectedJob.id);
    const nextCandidate = currentMatches[idx + 1]?.job || currentMatches[idx - 1]?.job || null;
    const toHide = selectedJob;
    hideListing(toHide);
    if (nextCandidate) viewListing(nextCandidate);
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

function dateText(job) {
  return job.date ? (job.dateLabel || 'Listed') + ' ' + dateFormatter.format(job.date) : 'Date not listed';
}

function isRecentJob(job) {
  return Boolean(job.date && Date.now() - job.date <= 3 * 86400000);
}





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

function getGateRating(match, hasResume) {
  const raw = typeof match === 'number' ? match : match?.score;
  if (!hasResume || !Number.isFinite(raw)) return { tier: 'unranked', percent: null };
  const percent = Math.min(98, Math.max(12, Math.round(raw * 2.1)));
  const tier = percent >= 80 ? 's' : percent >= 60 ? 'a' : percent >= 40 ? 'b' : 'c';
  return { tier, percent };
}

function makeRow({ job, resumeMatch, keywordHits = [], floodExtraCount = 0, floodCompanyKey = '' }, rowIdx = 99) {
  const row = element('div', '', 'job-row');
  if (typeof rowIdx === 'number' && rowIdx < 8 && !fxCalmMode && Date.now() >= typingUntil) {
    row.classList.add('is-cascade-in');
    row.style.setProperty('--stagger-i', String(rowIdx));
  }
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', job.title);
  row.addEventListener('pointerenter', () => updateManaRadarSelection.highlight?.(job.id));
  row.addEventListener('pointerleave', () => {
    if (!row.contains(document.activeElement)) updateManaRadarSelection.highlight?.();
  });
  row.addEventListener('focusin', () => updateManaRadarSelection.highlight?.(job.id));
  row.addEventListener('focusout', event => {
    if (!row.contains(event.relatedTarget) && !row.matches(':hover')) updateManaRadarSelection.highlight?.();
  });
  const openRow = () => {
    viewListing(job, true);
    if (matchMedia('(max-width: 860px)').matches) {
      detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  row.addEventListener('click', openRow);
  row.dataset.jobId = job.id;
  row.dataset.selected = String(selectedJob?.id === job.id);

  const titles = element('div', '', 'job-row-titles');
  const loc = formatJobLocation(job, 1);
  const titleStrong = document.createElement('strong');
  const titleButton = button('', event => {
    event.stopPropagation();
    openRow();
  }, 'fj-job-title');
  titleButton.setAttribute('aria-controls', 'job-detail');
  titleButton.setAttribute('aria-pressed', row.dataset.selected);
  appendHighlightedText(titleButton, job.title, role.value);
  titleStrong.append(titleButton);
  const metaLine = [job.company, loc.short, loc.workplace].filter(Boolean).join(' · ');
  const metaSmall = element('small', metaLine);
  const coOpenTotal = companyOpenCounts.get(String(job.company || '').trim().toLowerCase()) || 0;
  if (coOpenTotal >= 3 && job.company) {
    const scaleBtn = button(`🔥 ${coOpenTotal} open`, e => {
      e.stopPropagation();
      openCompanyDossier(job);
    }, 'fj-hiring-scale-btn');
    scaleBtn.title = `View all ${coOpenTotal} live roles at ${job.company}`;
    metaSmall.append(document.createTextNode(' '), scaleBtn);
  }
  titles.append(titleStrong, metaSmall);
  const listed = dateText(job);
  if (listed) titles.append(element('small', listed, 'fj-listing-date'));

  const status = tracker.getStatus(job);
  const isSaved = Boolean(status);
  const pillLabel = status && status !== 'Saved' ? `${status} ✓` : isSaved ? 'Saved ✓' : 'Save';
  const savedBadge = status && status !== 'Saved'
    ? element('span', pillLabel, 'quick-save-pill is-saved')
    : button(pillLabel, event => {
        event.stopPropagation();
        if (tracker.isSaved(job)) undoSave(job);
        else if (saveFromFindJobs(job)) showToast('Saved to Pipeline', () => undoSave(job));
      }, `quick-save-pill${isSaved ? ' is-saved' : ''}`);
  if (savedBadge.tagName === 'BUTTON') {
    savedBadge.setAttribute('aria-label', (isSaved ? 'Unsave ' : 'Save ') + job.title);
    savedBadge.setAttribute('aria-pressed', String(isSaved));
  }
  const hideCardBtn = button('×', event => {
    event.stopPropagation();
    hideListing(job);
  }, 'quick-hide-pill');
  hideCardBtn.title = 'Hide this listing';
  hideCardBtn.setAttribute('aria-label', `Hide ${job.title}`);

  const headActions = element('div', '', 'row-head-actions');
  if (batchMode) {
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'fj-batch-check';
    cb.checked = batchSelectedIds.has(job.id);
    cb.setAttribute('aria-label', `Select ${job.title}`);
    cb.addEventListener('click', e => e.stopPropagation());
    cb.addEventListener('change', () => {
      if (cb.checked) batchSelectedIds.add(job.id);
      else batchSelectedIds.delete(job.id);
      renderBatchBar();
    });
    headActions.append(cb);
  }
  headActions.append(savedBadge);
  const quickPortal = externalUrl(job.applyUrl || job.url);
  if (quickPortal) {
    const quickApply = actionLink('↗', quickPortal);
    quickApply.className = 'quick-apply-pill';
    quickApply.title = 'Apply on employer site ↗';
    quickApply.setAttribute('aria-label', `Open employer application for ${job.title}`);
    quickApply.addEventListener('click', event => {
      event.stopPropagation();
      if (!tracker.getStatus(job) || tracker.getStatus(job) === 'Saved') pendingApplyJob = job;
    });
    headActions.append(quickApply);
  }
  headActions.append(hideCardBtn);
  row.append(createCompanyLogo(job), titles, headActions);

  const badges = element('span', '', 'row-badges');
  const eligibility = jobEligibility(job);
  badges.append(element('span', eligibility.label, 'job-tag job-card-eligibility'));
  const pay = extractCompensation(job.description);
  const payInfo = parseCompensationPhp(job.description);
  const payDisplay = pay ? formatNormalizedPayBadge(pay, payInfo) : 'Pay not listed';
  badges.append(element('span', payDisplay, pay ? 'job-tag pay' : 'job-tag'));
  const trustMeta = getSourceTrustMeta(job);
  if (trustMeta.direct) {
    const trustTag = element('span', trustMeta.label, `job-tag ${trustMeta.cls}`);
    trustTag.title = `Direct employer ATS (${job.source || 'Verified board'})`;
    badges.append(trustTag);
  }
  const rating = getGateRating(resumeMatch, Boolean(profile));
  row.dataset.gateTier = rating.tier;
  row.dataset.rankTier = rating.tier;
  if (rating.percent !== null) {
    const badge = element('span', rating.tier.toUpperCase() + '-RANK · ' + rating.percent + '%', 'gate-rank');
    badge.dataset.rankTier = rating.tier;
    badges.append(badge);
  }
  const flags = analyzeJobFlags(job);
  if (flags.length) row.classList.add('has-caution-flags');
  const rawMatchPct = rating.percent ?? 0;
  const gateMod = getGateModifier(job, rawMatchPct, { phpMonthly: payInfo?.phpMonthly || 0 });
  if (gateMod) {
    row.classList.add(gateMod.className);
  }
  const postingState = findJobsTools.history.verification(job).status;
  const { restrictions, process } = jobPostingFacts(job);
  const notice = findJobsTools.history.notices(job)[0];
  if (postingState === 'recheck' || postingState === 'closed') {
    badges.append(element('span', postingState === 'closed' ? 'Closed' : 'Needs recheck', 'job-tag fj-job-hint'));
  } else if (flags.some(f => f.level === 'warn')) {
    badges.append(element('span', 'Caution', 'job-tag warn'));
  } else if (isTalentPool(job)) {
    badges.append(element('span', 'Talent pool', 'job-tag fj-job-hint'));
  } else if (restrictions.length || process.length) {
    badges.append(element('span', (restrictions[0] || process[0]).label, 'job-tag fj-job-hint'));
  } else if (job.date && Date.now() - job.date <= 3 * 3600000) {
    badges.append(element('span', '⚡ <3h · Early', 'job-tag fresh is-ultra-fresh'));
  } else if (notice || (job.date && Date.now() - job.date <= 6 * 3600000)) {
    badges.append(element('span', notice || 'New', 'job-tag fresh'));
  } else if (gateMod) {
    const indicator = element('span', gateMod.badge, 'job-tag');
    indicator.title = gateMod.tip;
    badges.append(indicator);
  }
  const langBadge = extractLanguageBadge(job);
  if (langBadge) badges.append(element('span', langBadge, 'job-tag fj-lang-tag'));
  const voiceMeta = classifyVoiceSetup(job);
  if (voiceMeta.explicit && voiceMeta.label) {
    const vTag = element('span', voiceMeta.label, `job-tag ${voiceMeta.mode === 'non-voice' ? 'voice-nonvoice' : 'voice-calls'}`);
    vTag.title = voiceMeta.detail;
    badges.append(vTag);
  }
  const expBadge = extractExperienceYears(job);
  if (expBadge) badges.append(element('span', expBadge, 'job-tag'));
  const wlHits = findWatchlistHits(job);
  if (wlHits.length) {
    badges.append(element('span', `👁 ${wlHits.slice(0, 2).join(', ')}`, 'job-tag match'));
  }
  const secretCode = detectSecretCodeWord(job);
  if (secretCode?.codeWord) {
    badges.append(element('span', `🔑 Code: "${secretCode.codeWord}"`, 'job-tag warn'));
  }
  const effort = estimateApplyEffort(job);
  if (effort?.label) {
    const efEl = element('span', effort.label, 'job-tag');
    efEl.title = effort.detail || '';
    badges.append(efEl);
  }
  const coStage = classifyCompanyStage(job);
  if (coStage?.label && coStage.kind !== 'enterprise') {
    badges.append(element('span', coStage.label, 'job-tag'));
  }
  const hrsDur = extractHoursAndDuration(job);
  if (Array.isArray(hrsDur) && hrsDur.length) {
    for (const pillTxt of hrsDur.slice(0, 2)) badges.append(element('span', pillTxt, 'job-tag'));
  }
  const relocVsPh = detectRelocationVsPhRemote(job);
  if (relocVsPh?.label) {
    badges.append(element('span', relocVsPh.label, relocVsPh.kind === 'relocate' ? 'job-tag fj-job-hint' : 'job-tag match'));
  }
  const friction = extractHiringFriction(job);
  if (friction && friction.label !== '⚡ Direct Apply') {
    const fricEl = element('span', friction.label, 'job-tag fj-job-hint');
    fricEl.title = friction.detail;
    badges.append(fricEl);
  }
  row.append(badges);
  const evidence = [];
  if (keywordHits.length) evidence.push('Matched: ' + keywordHits.join(', '));
  if (rawMatchPct >= 60) {
    const keywords = analyzeJobFit(job, profile)?.matched.slice(0, 2);
    if (keywords?.length) evidence.push('Résumé: ' + keywords.join(', '));
  }
  if (evidence.length) row.append(element('small', evidence.join(' · '), 'job-card-match-evidence'));
  const snippet = role.value.trim() ? extractSearchSnippet(job.description, role.value) : null;
  if (snippet) {
    const snipEl = element('small', '', 'fj-search-snippet');
    const mark = document.createElement('mark');
    mark.textContent = snippet.match;
    snipEl.append(document.createTextNode(snippet.prefix), mark, document.createTextNode(snippet.suffix));
    row.append(snipEl);
  }
  const compareRow = element('div', '', 'fj-job-extra');
  const isPinned = pinnedJobIds.has(job.id);
  if (isPinned) row.classList.add('is-pinned-row');
  const pinBtn = button(isPinned ? '★ Pinned' : '☆ Pin', e => {
    e.stopPropagation();
    togglePinJob(job);
  }, `fj-compare-pick fj-pin-pick${isPinned ? ' is-pinned' : ''}`);
  pinBtn.setAttribute('aria-pressed', String(isPinned));
  pinBtn.title = isPinned ? 'Unpin from top of list' : 'Pin to top of list';
  compareRow.append(findJobsTools.compareButton(job), pinBtn);
  if (gateMod?.kind === 'double') {
    const trialDone = Array.isArray(soloState?.clearedDoubleDungeons) && soloState.clearedDoubleDungeons.includes(String(job.id || '').slice(0, 80));
    const trialBtn = button(trialDone ? '🌀 Temple Cleared ✓' : '🌀 Temple Trial (+12G)', e => {
      e.stopPropagation();
      launchCartenonTrial(job);
    }, `mini-pill sl-double-trial-pill${trialDone ? '' : ' is-highlight'}`);
    trialBtn.title = 'Enter Cartenon Temple Double Dungeon 3-Commandments Trial';
    compareRow.append(trialBtn);
  }
  if (findJobsTools.isActivelySnoozed?.(job)) {
    const unsnoozeBtn = button('⏰ Unsnooze', e => {
      e.stopPropagation();
      findJobsTools.unsnoozeJob?.(job);
      showToast('Listing unsnoozed ✓');
      renderResults();
    }, 'mini-pill');
    compareRow.append(unsnoozeBtn);
  }
  if (floodExtraCount > 0 && floodCompanyKey) {
    const moreCoBtn = button(`+${floodExtraCount} more at ${job.company}`, e => {
      e.stopPropagation();
      expandedCompanies.add(floodCompanyKey);
      renderResults();
    }, 'mini-pill fj-company-expand');
    compareRow.append(moreCoBtn);
  }
  if (postingKeys(job).some(id => viewedIds.has(id))) {
    row.classList.add('is-viewed-row');
    compareRow.append(element('span', 'Viewed', 'job-viewed-tag'));
  }
  row.append(compareRow);
  return row;
}

function markSelection() {
  for (const row of results.querySelectorAll('.job-row')) {
    row.dataset.selected = String(row.dataset.jobId === selectedJob?.id);
    row.querySelector('.fj-job-title')?.setAttribute('aria-pressed', row.dataset.selected);
  }
  updateManaRadarSelection(selectedJob?.id);
}

function updateSaveButton() {
  const save = byId('save-current-job');
  const markAppliedBtn = byId('apply-current-job');
  const message = byId('detail-save-status');
  if (!save || !selectedJob) return;
  const status = tracker.getStatus(selectedJob);
  const isSaved = Boolean(status);
  save.textContent = isSaved ? 'Saved to pipeline ✓' : 'Save to pipeline';
  save.disabled = isSaved && status !== 'Saved';
  if (status === 'Saved') save.textContent = 'Unsave';
  if (markAppliedBtn) {
    const isApplied = status === 'Applied' || status === 'Interviewing' || status === 'Offer';
    markAppliedBtn.textContent = isApplied ? `${status} ✓` : 'Mark as Applied';
    markAppliedBtn.disabled = isApplied;
  }
  if (message && !isSaved) {
    message.textContent = '';
  }
}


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

function renderHighlightedTextNode(parent, text, re, warnSet) {
  if (!re) {
    parent.textContent = text;
    return;
  }
  re.lastIndex = 0;
  let last = 0;
  let m;
  let count = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parent.append(document.createTextNode(text.slice(last, m.index)));
    const mark = document.createElement('mark');
    mark.className = warnSet.has(m[1].toLowerCase()) ? 'hl-warn' : 'hl-match';
    mark.textContent = m[1];
    parent.append(mark);
    last = re.lastIndex;
    if (++count > 80) break;
  }
  if (last < text.length) parent.append(document.createTextNode(text.slice(last)));
}

function renderHighlightedDescription(container, text, prof) {
  const terms = (prof?.terms || []).filter(t => t.length >= 4).slice(0, 14);
  const warnWords = ['telegram', 'whatsapp', 'viber', 'registration fee', 'training fee', 'unpaid trial', 'unpaid test', 'commission only'];
  const allTokens = [...new Set([...terms, ...warnWords])].map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = allTokens.length ? new RegExp(`\\b(${allTokens.join('|')})\\b`, 'gi') : null;
  const warnSet = new Set(warnWords);

  const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(l => l && !isAtsNoiseLine(l));
  if (!lines.length) {
    container.textContent = text;
    return;
  }
  const frag = document.createDocumentFragment();
  let bulletList = null;
  const flushList = () => {
    if (bulletList) {
      frag.append(bulletList);
      bulletList = null;
    }
  };
  for (const line of lines) {
    const headingMatch = detailHeadings.find(([pattern]) => pattern.test(line) && line.length <= 70);
    if (headingMatch) {
      flushList();
      frag.append(element('h5', line.replace(/[:\s]+$/, ''), 'jd-structured-heading'));
      continue;
    }
    if (/^(?:[•●▪◦‣*–—-]|\d+[.)])\s+/.test(line)) {
      if (!bulletList) {
        bulletList = document.createElement('ul');
        bulletList.className = 'jd-structured-list';
      }
      const li = document.createElement('li');
      renderHighlightedTextNode(li, annotateInlinePhpAmounts(line.replace(/^(?:[•●▪◦‣*–—-]|\d+[.)])\s+/, '')), re, warnSet);
      bulletList.append(li);
      continue;
    }
    flushList();
    const p = document.createElement('p');
    p.className = 'jd-structured-para';
    renderHighlightedTextNode(p, annotateInlinePhpAmounts(line), re, warnSet);
    frag.append(p);
  }
  flushList();
  container.replaceChildren(frag);
}

function jobEligibility(job) {
  const workLocations = getWorldRadarRestriction(job);
  if (workLocations) {
    const names = workLocations.map(place => place.name);
    if (!names.length) return { label: 'Eligibility unclear', detail: 'The posting states a residency requirement. Check the employer’s location rules.' };
    return {
      label: workLocations.some(place => place.id === 'PHL' || place.countryId === 'PHL') ? 'Philippines listed' : 'Location restricted',
      detail: 'The posting limits where applicants can work to ' + names.join(', ') + '.',
    };
  }
  if (isRemoteJob(job) && getWorldRadarEligibility(job) === 'outside') {
    return { label: 'Location restricted', detail: 'The posting lists work locations outside the Philippines or excludes applicants there.' };
  }
  const location = formatJobLocation(job).all.join(' · ');
  const description = String(job.description || '');
  const philippines = /\b(?:philippines|metro manila|manila|cebu|davao|quezon city|makati|taguig|pasig)\b/i;
  const worldwide = /\b(?:worldwide|work from anywhere in the world|open to applicants worldwide)\b/i;
  const locationRestriction = /\b(?:remote\s*(?:[-–—,:]\s*)?(?:u\.?s\.?a?|united states|u\.?k\.?|united kingdom|canada|australia)\s*only|(?:u\.?s\.?a?|united states|u\.?k\.?|united kingdom|canada|australia)\s*only)\b/i;
  const explicitRestriction = description.match(/\b(?:candidates|applicants|you)\s+(?:must|need to)\s+(?:currently\s+)?(?:be based|be located|reside|live)\s+in\s+(?:the\s+)?([^.!?\r\n]{2,110})/i);
  const restriction = explicitRestriction?.[1]?.trim();
  if (restriction) {
    return /^\bphilippines\b/i.test(restriction)
      ? { label: 'Philippines', detail: 'The posting says applicants must be based in the Philippines.' }
      : { label: 'Location restricted', detail: 'The posting states where applicants must be based: ' + restriction + '.' };
  }
  if (locationRestriction.test(location) || locationRestriction.test(description)) {
    return { label: 'Location restricted', detail: 'The listing mentions a country-only restriction. Confirm whether it accepts applicants in the Philippines.' };
  }
  if (philippines.test(location)) return { label: 'Philippines listed', detail: 'The Philippines is listed as a job location.' };
  if (worldwide.test(location) || worldwide.test(description)) {
    return { label: 'Worldwide listed', detail: 'The listing mentions worldwide work. Confirm hiring eligibility and hours with the employer.' };
  }
  if (isRemoteJob(job)) return { label: 'Eligibility unclear', detail: 'Listed as remote. The posting does not clearly say whether it accepts applicants in the Philippines.' };
  return { label: 'Eligibility unclear', detail: 'Philippine hiring eligibility is unclear. Check the employer’s posting.' };
}

function buildInstantReconVerdict(job, fit, pay) {
  const voice = classifyVoiceSetup(job);
  const shift = detectPhShiftMeta(job);
  const arrangement = detectEmploymentArrangement(job);
  const tools = extractTechStackTools(job).slice(0, 4);
  const signal = computeHiringSignal(job);
  const hw = extractHardwareSpecs(job);
  const friction = extractHiringFriction(job);
  const elig = jobEligibility(job);

  const coreParts = [
    voice.label ? `${voice.label.replace(/^[^\w]+/, '').trim()} workflow` : 'Remote / digital execution',
    shift ? shift.label.replace(/^[^\w]+/, '').trim() : 'hours unstated',
    tools.length ? `using ${tools.join(', ')}` : '',
  ].filter(Boolean);
  const bullet1 = `Core daily work: ${coreParts.join(' · ')}.`;

  const watchParts = [
    elig.label,
    arrangement ? arrangement.label.replace(/^[^\w]+/, '').trim() : 'contract setup unstated',
    pay ? `pay listed (${pay})` : 'pay undisclosed',
    hw.length ? `specs: ${hw.slice(0, 2).join(', ')}` : '',
    friction && friction.label !== '⚡ Direct Apply' ? friction.label : '',
    signal.label,
  ].filter(Boolean);
  const bullet2 = `Watch-outs & terms: ${watchParts.join(' · ')}.`;

  const matched = fit?.matched?.slice(0, 3) || [];
  const missing = fit?.missing?.slice(0, 2) || [];
  const bullet3 = matched.length
    ? `Best pitch angle: Lead with your ${matched.join(', ')} experience${missing.length ? ` and weave ${missing.join(' & ')} into your Forge résumé` : ''}.`
    : `Best pitch angle: Highlight high-accuracy remote execution, SLA reliability, and relevant tools${tools.length ? ` (${tools.slice(0, 2).join(', ')})` : ''}.`;

  return [bullet1, bullet2, bullet3];
}

async function fetchGeminiReconVerdict(job, localApiKey = '') {
  const desc = String(job?.description || '').slice(0, 3200);
  const prompt = `Summarize this job posting for a Filipino remote applicant in exactly 3 concise plain-text lines (no markdown bullets, one line per item, max 24 words each):\n1) Core daily work:\n2) Watch-outs & requirements:\n3) Best application pitch angle:\n\nRole: ${job?.title || ''} at ${job?.company || ''}\nLocation: ${job?.location || ''}\nDescription:\n${desc}`;
  const resp = await fetch('/api/polish', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(localApiKey ? { prompt, apiKey: localApiKey, saveToVault: false } : { prompt }),
    signal: AbortSignal.timeout(9500),
  });
  if (!resp.ok) throw new Error('Recon request failed');
  const data = await resp.json().catch(() => null);
  const rawText = String(data?.text || '');
  const lines = rawText
    .split(/\r?\n/)
    .map(l => l.replace(/^(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter(l => l.length >= 12)
    .slice(0, 3);
  return lines.length >= 2 ? lines : null;
}

function buildCleanJobDescriptionText(job, applyUrlStr = '') {
  const cleanLines = String(decodePostingText(job?.description || ''))
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l && !isAtsNoiseLine(l));
  const header = [
    `${job?.title || 'Job Opening'}${job?.company ? ` — ${job.company}` : ''}`,
    formatJobLocation(job).short,
    applyUrlStr || '',
  ].filter(Boolean).join('\n');
  return `${header}\n\n${cleanLines.join('\n')}`.trim();
}

function downloadJobCalendarIcs(job, applyUrlStr = '') {
  const rawDesc = String(job?.description || '');
  let targetDate = null;
  const closeMatch = rawDesc.match(/\b(?:apply\s+(?:by|before)|application\s+deadline|applications?\s+close(?:\s+on)?|closing\s+date)\s*[:–-]?\s*([A-Z][a-z]{2,8}\.?\s+\d{1,2}(?:,\s*20\d{2})?|\d{1,2}\s+[A-Z][a-z]{2,8}\.?(?:\s+20\d{2})?|20\d{2}-\d{2}-\d{2})/i);
  if (closeMatch?.[1]) {
    let candidateStr = closeMatch[1].trim();
    if (!/\b20\d{2}\b/.test(candidateStr)) candidateStr += `, ${new Date().getFullYear()}`;
    const parsedMs = Date.parse(candidateStr);
    if (Number.isFinite(parsedMs) && parsedMs > Date.now() - 86400000) {
      targetDate = new Date(parsedMs);
      targetDate.setHours(10, 0, 0, 0);
    }
  }
  if (!targetDate) {
    targetDate = new Date(Date.now() + 24 * 3600000);
    targetDate.setHours(10, 0, 0, 0);
  }
  const endDate = new Date(targetDate.getTime() + 45 * 60000);
  const toIcsUtc = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const escIcs = s => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/[,;]/g, '\\$&');
  const summary = `Apply: ${job?.title || 'Quest'} @ ${job?.company || 'Employer'}`;
  const notes = [
    `GATEWORK Quest Reminder: ${job?.title || ''} (${job?.company || 'Employer'})`,
    applyUrlStr ? `Portal: ${applyUrlStr}` : '',
    extractCompensation(rawDesc) ? `Pay: ${extractCompensation(rawDesc)}` : '',
  ].filter(Boolean).join('\n');
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GATEWORK//Quest Calendar//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:gatework-${encodeURIComponent(job?.id || Date.now())}@gatework.app`,
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(targetDate)}`,
    `DTEND:${toIcsUtc(endDate)}`,
    `SUMMARY:${escIcs(summary)}`,
    `DESCRIPTION:${escIcs(notes)}`,
    ...(applyUrlStr ? [`URL:${applyUrlStr}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const slug = String(job?.company || job?.title || 'quest').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'quest';
  const a = document.createElement('a');
  a.href = url;
  a.download = `gatework-${slug}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
  showToast('📅 Calendar reminder (.ics) downloaded ✓');
}

function printQuestDossier(job, { fit, pay, payInfo, rankTier, pct }) {
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const apply = externalUrl(job?.applyUrl || job?.url);
  const loc = formatJobLocation(job).all.join(' · ') || 'Location not listed';
  const elig = jobEligibility(job);
  const shift = detectPhShiftMeta(job);
  const voice = classifyVoiceSetup(job);
  const arrangement = detectEmploymentArrangement(job);
  const tools = extractTechStackTools(job);
  const hw = extractHardwareSpecs(job);
  const tax = payInfo && !excludesPhilippines(job) ? estimatePhTakeHome(payInfo.phpMonthly) : null;
  const { summary, sections } = descriptionParts(job?.description || '');

  let secHtml = '';
  for (const [label, items] of sections) {
    if (!items.length) continue;
    secHtml += `<h3>${esc(label)}</h3><ul>${items.slice(0, 8).map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
  }
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(job?.title || 'Quest Dossier')} — GATEWORK</title>
<style>
  body { font: 13px/1.55 system-ui, -apple-system, Segoe UI, sans-serif; color: #0f172a; max-width: 760px; margin: 24px auto; padding: 0 18px; }
  header { border-bottom: 2px solid #0284c7; padding-bottom: 10px; margin-bottom: 14px; }
  .kicker { font: 700 11px/1 ui-monospace, monospace; letter-spacing: .12em; color: #0284c7; text-transform: uppercase; }
  h1 { margin: 4px 0; font-size: 20px; }
  .meta { color: #475569; font-size: 12.5px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; padding: 10px 12px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; margin-bottom: 14px; }
  .grid div strong { display: block; font-size: 11px; text-transform: uppercase; color: #64748b; }
  h3 { font-size: 13.5px; margin: 14px 0 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
  ul { margin: 4px 0 10px; padding-left: 18px; }
  .chips { display: flex; flex-wrap: wrap; gap: 5px; margin: 6px 0; }
  .chip { padding: 2px 8px; border-radius: 999px; border: 1px solid #94a3b8; font-size: 11.5px; }
  @media print { body { margin: 0; } }
</style></head><body>
<header>
  <div class="kicker">GATEWORK · 1-Page Hunter Quest Dossier</div>
  <h1>${esc(job?.title || 'Job Listing')}</h1>
  <div class="meta">${esc(job?.company || 'Employer')} · ${esc(loc)}${pct !== null ? ` · ${esc(String(rankTier || '').toUpperCase())}-RANK (${pct}% Match)` : ''}</div>
  ${apply ? `<div class="meta">${esc(apply)}</div>` : ''}
</header>
<div class="grid">
  <div><strong>Eligibility</strong>${esc(elig.label)} — ${esc(elig.detail)}</div>
  <div><strong>Compensation</strong>${esc(pay || 'Not disclosed')}${tax ? ` (~₱${tax.freelanceNet.toLocaleString()}/mo 8% contractor net)` : ''}</div>
  <div><strong>Shift &amp; Setup</strong>${esc([voice.label, shift?.label, arrangement?.label].filter(Boolean).join(' · ') || 'Standard / Unstated')}</div>
  <div><strong>Hardware &amp; Stack</strong>${esc([...hw, ...tools.slice(0, 5)].join(', ') || 'None specified')}</div>
</div>
${fit ? `<h3>Résumé Skill Alignment</h3><div class="chips">${fit.matched.map(k => `<span class="chip">✓ ${esc(k)}</span>`).join('')}${fit.missing.map(k => `<span class="chip">Gap: ${esc(k)}</span>`).join('')}</div>` : ''}
${summary ? `<h3>Executive Summary</h3><p>${esc(summary)}</p>` : ''}
${secHtml}
</body></html>`;

  const win = window.open('', '_blank', 'width=840,height=780');
  if (!win) {
    showToast('Allow pop-ups to print Quest Dossier');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => { try { win.print(); } catch {} }, 180);
}

function createQuestBriefing(job, fit, pay, rankTier) {
  const panel = element('section', '', 'detail-section quest-briefing');
  panel.dataset.rankTier = rankTier;
  const briefingContent = element('div', '', 'quest-briefing-content');
  const headRow = element('div', '', 'quest-briefing-head');
  const title = element('h4', 'Quest Briefing');
  title.id = 'quest-briefing-title';
  panel.setAttribute('aria-labelledby', title.id);
  headRow.append(title);

  const headActions = element('div', '', 'quest-briefing-head-actions');
  const verdictBox = element('div', '', 'fj-recon-verdict');
  verdictBox.hidden = true;
  let verdictLoadedAi = false;

  const renderVerdictList = (bullets, sourceTag) => {
    const vHead = element('div', '', 'fj-recon-verdict-head');
    vHead.append(element('span', `✦ ${sourceTag}`));
    const ul = document.createElement('ul');
    for (const b of bullets) ul.append(element('li', b));
    verdictBox.replaceChildren(vHead, ul);
  };

  const verdictBtn = button('✦ Recon Verdict', async () => {
    verdictBox.hidden = !verdictBox.hidden;
    verdictBtn.setAttribute('aria-pressed', String(!verdictBox.hidden));
    if (verdictBox.hidden) return;
    if (!verdictBox.childElementCount) {
      renderVerdictList(buildInstantReconVerdict(job, fit, pay), 'System Recon Verdict');
    }
    let gemKey = '';
    try { gemKey = (localStorage.getItem('job-radar-gemini-key') || '').trim(); } catch {}
    const hasVaultOrLocalKey = Boolean(gemKey || account?.hasServerAiKey?.());
    if (hasVaultOrLocalKey && !verdictLoadedAi) {
      verdictLoadedAi = true;
      try {
        const aiBullets = await fetchGeminiReconVerdict(job, gemKey);
        if (aiBullets && verdictBox.isConnected) {
          renderVerdictList(aiBullets, 'Gemini AI Recon Verdict');
        }
      } catch {}
    }
  }, 'mini-pill');
  verdictBtn.setAttribute('aria-pressed', 'false');
  verdictBtn.title = 'Generate instant 3-bullet executive breakdown of daily duties, watch-outs & pitch angle';
  headActions.append(verdictBtn);

  if (fit && (fit.matched.length || fit.missing.length)) {
    const forgeShortcut = button('✨ Tailor in Forge', () => application.open(job), 'mini-pill quest-forge-shortcut');
    forgeShortcut.title = 'Open tailored résumé & cover letter in Application Forge [G]';
    headActions.append(forgeShortcut);
  }
  headRow.append(headActions);

  const facts = element('dl', '', 'quest-briefing-facts');
  const matched = fit?.matched.slice(0, 5) || [];
  const missing = fit?.missing.slice(0, 5) || [];

  facts.append(element('dt', 'Eligibility'), element('dd', jobEligibility(job).detail));

  const voiceSetup = classifyVoiceSetup(job);
  const arrangement = detectEmploymentArrangement(job);
  const payoutRails = extractPayoutInfo(job);
  const hiringSignal = computeHiringSignal(job);
  if (voiceSetup.label || arrangement || payoutRails.length || hiringSignal) {
    const setupWrap = element('div', '', 'quest-skill-checklist');
    const sigTag = element('span', hiringSignal.label, `job-tag signal-${hiringSignal.tier}`);
    sigTag.title = hiringSignal.detail;
    setupWrap.append(sigTag);
    if (voiceSetup.label) {
      const vChip = element('span', voiceSetup.label, `job-tag ${voiceSetup.mode === 'non-voice' ? 'voice-nonvoice' : 'voice-calls'}`);
      vChip.title = voiceSetup.detail;
      setupWrap.append(vChip);
    }
    if (arrangement) {
      const arrChip = element('span', arrangement.label, arrangement.kind === 'eor-local' ? 'job-tag match' : 'job-tag');
      arrChip.title = arrangement.detail;
      setupWrap.append(arrChip);
    }
    for (const rail of payoutRails) {
      setupWrap.append(element('span', rail, 'job-tag pay'));
    }
    const setupDd = element('dd', '');
    setupDd.append(setupWrap);
    facts.append(element('dt', 'Signal & Contract'), setupDd);
  }

  const shiftMeta = detectPhShiftMeta(job);
  if (shiftMeta) {
    facts.append(element('dt', 'PH Shift / Hours'), element('dd', `${shiftMeta.label} — ${shiftMeta.detail}`));
  }

  const expYrs = extractExperienceYears(job);
  const frictionMeta = extractHiringFriction(job);
  const langReq = extractLanguageBadge(job);
  const hwSpecs = extractHardwareSpecs(job);
  if (expYrs || frictionMeta || langReq || hwSpecs.length) {
    const reqWrap = element('div', '', 'quest-skill-checklist');
    if (expYrs) reqWrap.append(element('span', expYrs, 'job-tag'));
    if (langReq) reqWrap.append(element('span', langReq, 'job-tag fj-lang-tag'));
    if (frictionMeta) reqWrap.append(element('span', `${frictionMeta.label} · ${frictionMeta.detail}`, 'job-tag'));
    for (const spec of hwSpecs) reqWrap.append(element('span', spec, 'job-tag'));
    const reqDd = element('dd', '');
    reqDd.append(reqWrap);
    facts.append(element('dt', hwSpecs.length ? 'Requirements & WFH Specs' : 'Requirements & Process'), reqDd);
  }

  const stackTools = extractTechStackTools(job);
  if (stackTools.length) {
    const myTermSet = new Set((profile?.terms || []).map(t => t.toLowerCase()));
    const stackWrap = element('div', '', 'quest-skill-checklist');
    for (const tool of stackTools) {
      const toolTokens = tool.toLowerCase().match(/[a-z0-9+#]{2,}/g) || [];
      const inResume = myTermSet.size > 0 && toolTokens.some(tok => myTermSet.has(tok) || myTermSet.has(tok.replace(/s$/, '')));
      stackWrap.append(element('span', inResume ? `✓ ${tool}` : tool, inResume ? 'job-tag match' : 'job-tag'));
    }
    const stackDd = element('dd', '');
    stackDd.append(stackWrap);
    facts.append(element('dt', 'Tools & Stack'), stackDd);
  }

  const perks = extractJobPerks(job);
  if (perks.length) {
    const perkWrap = element('div', '', 'quest-skill-checklist');
    for (const p of perks) perkWrap.append(element('span', p, 'job-tag match'));
    const perkDd = element('dd', '');
    perkDd.append(perkWrap);
    facts.append(element('dt', 'Detected Perks'), perkDd);
  }

  const atsTip = detectAtsPlatformTip(job);
  if (atsTip) {
    facts.append(element('dt', `ATS Portal (${atsTip.platform})`), element('dd', atsTip.tip));
  }

  const deadlineText = extractApplicationDeadline(job);
  if (deadlineText) {
    facts.append(element('dt', 'Urgency / Deadline'), element('dd', deadlineText));
  }

  const skillDd = element('dd', '');
  if (!fit) {
    skillDd.textContent = 'Add a résumé in the Résumé Vault to unlock your matched & missing skill checklist.';
  } else if (!matched.length && !missing.length) {
    skillDd.textContent = 'No distinct technical keywords detected.';
  } else {
    const chipWrap = element('div', '', 'quest-skill-checklist');
    for (const kw of matched) chipWrap.append(element('span', `✓ ${kw}`, 'job-tag match'));
    for (const kw of missing) {
      const mBtn = button(`○ ${kw}`, e => {
        if (e.altKey) {
          const neg = `-${kw.toLowerCase()}`;
          if (!role.value.toLowerCase().includes(neg)) {
            role.value = `${role.value.trim()} ${neg}`.trim();
            updateFilterBadges();
            resetResults({ sync: true });
            showToast(`Excluded "${kw}" from search`);
          }
        } else {
          application.open(job);
        }
      }, 'job-tag warn quest-missing-chip');
      mBtn.title = `Click to tailor "${kw}" in Application Forge · Alt+click to exclude from search`;
      chipWrap.append(mBtn);
    }
    skillDd.append(chipWrap);
  }
  facts.append(element('dt', 'Skill Gap Checklist'), skillDd);

  const checks = [];
  if (!pay) checks.push('Pay is not disclosed in the available description.');
  if (missing.length) checks.push(`Consider weaving ${missing.slice(0, 3).join(', ')} into your tailored résumé if applicable.`);
  facts.append(
    element('dt', 'Before you apply'),
    element('dd', checks.join(' ') || 'Confirm the requirements and terms on the employer’s posting.')
  );
  briefingContent.append(headRow, verdictBox, facts);
  panel.append(briefingContent);
  return panel;
}

function createPostingFacts(job, pay) {
  const facts = jobPostingFacts(job, pay);
  const details = element('details', '', 'fj-posting-facts');
  details.append(element('summary', 'Hours, hiring process, and posting evidence'));
  const rows = element('dl');
  function add(label, text, evidence) {
    const body = element('dd', text);
    if (evidence) body.append(element('blockquote', evidence));
    rows.append(element('dt', label), body);
  }
  add('Working hours', facts.schedule?.note || 'Working hours were not stated in the listing.', facts.schedule?.evidence);
  if (isTalentPool(job)) add('Listing type', 'Talent pool for future opportunities.');
  for (const item of facts.process) add(item.label, '', item.evidence);
  for (const item of facts.restrictions) add(item.label, '', item.evidence);
  if (facts.eligibility || (facts.location && facts.location !== 'Location not listed')) {
    add('Eligibility evidence', facts.eligibility ? '' : 'Posted location', facts.eligibility || facts.location);
  }
  if (facts.salary) add('Pay evidence', '', facts.salary);
  details.append(rows);
  details.open = Boolean(facts.schedule?.note && facts.schedule.note.includes(' PHT')) || facts.restrictions.length > 0 || facts.process.length > 0 || isTalentPool(job);
  return details;
}

function showJob(job) {
  const postingText = decodePostingText(job.description);
  if (postingText !== job.description) job = { ...job, description: postingText };
  const openedNewGate = Boolean(job?.id && selectedJob?.id !== job.id);
  if (openedNewGate) noteDailyActivity('review');
  selectedJob = job;
  recentJobs = [job, ...recentJobs.filter(r => r.id !== job.id)].slice(0, 6);
  writeLocal(recentJobsKey, recentJobs);
  renderRecentDropdown();
  const backBar = element('div', '', 'mobile-back-bar');
  backBar.append(
    button('↑ Back to listings', () => returnToListings(job))
  );

  const loc = formatJobLocation(job);
  const header = element('div', '', 'detail-header detail-header-clean');
  const headerMain = element('div', '', 'detail-header-main');
  const companyLine = element('p', '', 'company-line');
  if (job.company) {
    const coBtn = button(`${job.company} ▾`, () => openCompanyDossier(job), 'fj-company-dossier-btn');
    coBtn.title = `Open ${job.company} Employer Dossier (all live openings & history)`;
    companyLine.append(coBtn);
    const tailParts = [loc.short, loc.workplace, dateText(job)].filter(Boolean);
    if (tailParts.length) companyLine.append(document.createTextNode(' · ' + tailParts.join(' · ')));
  } else {
    companyLine.textContent = [loc.short, loc.workplace, dateText(job)].filter(Boolean).join(' · ');
  }
  headerMain.append(element('h3', job.title), companyLine);
  header.append(createCompanyLogo(job), headerMain);

  const wordCount = (job.description || '').trim() ? (job.description || '').trim().split(/\s+/).length : 0;
  const readMin = wordCount ? Math.max(1, Math.round(wordCount / 220)) : 0;
  const pay = extractCompensation(job.description);
  const detailPayInfo = parseCompensationPhp(job.description);
  const detailPayBadge = pay ? formatNormalizedPayBadge(pay, detailPayInfo) : '';
  const detailShift = detectPhShiftMeta(job);
  const detailVoice = classifyVoiceSetup(job);
  const detailSignal = computeHiringSignal(job);
  const detailTrust = getSourceTrustMeta(job);
  const detailDeadline = extractApplicationDeadline(job);
  const apply = externalUrl(job.applyUrl || job.url);
  let verifiedHost = '';
  if (apply) {
    try { verifiedHost = new URL(apply).hostname.replace(/^www\./i, ''); } catch {}
  }
  const tags = element('div', '', 'job-tags');
  for (const [label, cls] of [
    [detailPayBadge, 'job-tag pay'],
    [detailTrust.label, `job-tag ${detailTrust.cls}`],
    [verifiedHost ? `🔒 ${verifiedHost}` : '', 'job-tag fj-domain-pill'],
    [detailVoice.label, `job-tag ${detailVoice.mode === 'non-voice' ? 'voice-nonvoice' : 'voice-calls'}`],
    [detailShift?.label || '', 'job-tag fj-shift-tag'],
    [detailSignal.tier === 'high' ? detailSignal.label : '', 'job-tag signal-high'],
    [detailDeadline, 'job-tag warn'],
    [job.mergedSlotCount > 1 ? `Merged ${job.mergedSlotCount} city slots` : '', 'job-tag'],
    [job.kind, 'job-tag'],
    [wordCount >= 80 ? `~${readMin} min read` : '', 'job-tag'],
  ]) {
    if (!label) continue;
    if (![...tags.children].some(item => item.textContent.toLowerCase() === label.toLowerCase())) {
      tags.append(element('span', label, cls));
    }
  }

  const actions = element('div', '', 'actions detail-actions-clean');
  if (apply) {
    const applyLink = actionLink('Apply on employer site ↗', apply);
    applyLink.title = 'Open employer application portal [Enter]';
    applyLink.addEventListener('click', () => {
      if (!tracker.getStatus(job) || tracker.getStatus(job) === 'Saved') {
        pendingApplyJob = job;
      }
    });
    actions.append(applyLink);
  }
  const detailFitPct = profile ? getGateRating(analyzeJobFit(job, profile)?.score ?? 0, true).percent ?? 0 : 0;
  const detailMod = getGateModifier(job, detailFitPct, { phpMonthly: detailPayInfo?.phpMonthly || 0 });
  if (detailMod?.kind === 'double') {
    const trialDone = Array.isArray(soloState?.clearedDoubleDungeons) && soloState.clearedDoubleDungeons.includes(String(job.id || '').slice(0, 80));
    const dTrialBtn = button(trialDone ? '🌀 Temple Trial Cleared ✓' : '🌀 Enter Double Dungeon Trial', () => launchCartenonTrial(job), 'mini-pill is-highlight');
    dTrialBtn.title = "Enter Cartenon Temple · Architect's 3 Commandments (+25 XP · +30 G · +1 B-Key)";
    actions.append(dTrialBtn);
  }

  const message = element('p', '', 'source-notes');
  message.id = 'detail-save-status';
  message.setAttribute('role', 'status');

  const markAppliedBtn = button('Mark Applied', async () => {
    // #40 60-Day Duplicate Application Shield
    const cutoff60 = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
    const coClean = (job.company || '').trim().toLowerCase();
    const titleClean = (job.title || '').trim().toLowerCase();
    const priorDup = coClean
      ? tracker.list().find(
          e =>
            e.job.id !== job.id &&
            (e.job.company || '').trim().toLowerCase() === coClean &&
            (e.job.title || '').trim().toLowerCase() === titleClean &&
            e.status !== 'Saved' &&
            (!e.appliedAt || e.appliedAt >= cutoff60)
        )
      : null;
    if (priorDup) {
      const proceed = await slConfirm({
        tag: '60-DAY DUPLICATE SHIELD',
        title: `Already Applied at ${job.company}?`,
        message: `You already logged "${priorDup.job.title}" at ${job.company} (${priorDup.status}${priorDup.appliedAt ? ` on ${priorDup.appliedAt}` : ''}).`,
        detail: 'Submitting duplicate applications to the same ATS within 60 days can flag your profile. Mark this new listing as Applied anyway?',
        confirmText: '✓ Mark Applied Anyway',
        cancelText: 'Cancel',
        tone: 'warn',
      });
      if (!proceed) return;
    }
    const activeResumeSlotName = resumeProfiles?.slots?.[resumeProfiles.active]?.name || 'Primary Résumé';
    const jobWithProfile = { ...job, resumeProfileUsed: activeResumeSlotName };
    const applied = tracker.markApplied(jobWithProfile);
    if (applied) jobHunt?.remember?.(job);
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
  markAppliedBtn.title = 'Mark this quest as Applied in Pipeline [A]';
  actions.append(markAppliedBtn);

  const save = button('Save', () => {
    if (tracker.isSaved(job)) { undoSave(job); return; }
    const saved = saveFromFindJobs(job);
    updateSaveButton();
    if (saved) {
      playSystemChime('ping');
      addSessionXp(5);
      spawnXpPopup('+5 XP · QUEST LOGGED');
      showToast('Saved to Pipeline', () => undoSave(job));
    }
    message.textContent = saved ? 'Saved to your pipeline.' : 'Already saved.';
  });
  save.id = 'save-current-job';
  save.title = 'Save or unsave quest in Pipeline [S]';
  actions.append(save, findJobsTools.compareButton(job));

  // Clean overflow menu (⋯ More) for secondary recon & utility tools
  const moreMenu = document.createElement('details');
  moreMenu.className = 'sl-more-menu';
  moreMenu.append(element('summary', '⋯ More'));
  const closeMoreMenu = () => {
    if (moreMenu.open) moreMenu.open = false;
  };
  document.addEventListener('pointerdown', e => {
    if (!moreMenu.isConnected) return;
    if (moreMenu.open && !moreMenu.contains(e.target)) closeMoreMenu();
  });
  window.addEventListener('hashchange', closeMoreMenu);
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
  const pitchBtn = button('📝 Copy 3-sentence pitch', async () => {
    const pitch = buildThreeSentencePitch(job);
    try {
      await navigator.clipboard.writeText(pitch);
      showToast('Copied 3-sentence application pitch ✓');
    } catch {
      message.textContent = pitch;
    }
    moreMenu.open = false;
  });
  moreList.append(pitchBtn);
  const copyDmBtn = button('💬 Copy LinkedIn note (<300c)', async () => {
    const dmNote = buildQuickLinkedInNote(job);
    try {
      await navigator.clipboard.writeText(dmNote);
      showToast(`Copied ${dmNote.length}-char LinkedIn note ✓`);
    } catch {
      message.textContent = dmNote;
    }
    moreMenu.open = false;
  });
  moreList.append(copyDmBtn);
  moreList.append(
    button(pinnedJobIds.has(job.id) ? '★ Unpin from top' : '★ Pin to top of list', () => {
      moreMenu.open = false;
      togglePinJob(job);
    })
  );
  const shareQuestBtn = button('🔗 Share quest link', async () => {
    const deepUrl = syncShareUrl(true);
    try {
      await navigator.clipboard.writeText(deepUrl);
      showToast('Shareable quest link copied ✓');
    } catch {
      message.textContent = deepUrl;
    }
    moreMenu.open = false;
  });
  moreList.append(shareQuestBtn);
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
  const copyCleanJdBtn = button('📄 Copy clean description', async () => {
    const cleanText = buildCleanJobDescriptionText(job, apply);
    try {
      await navigator.clipboard.writeText(cleanText);
      showToast('Clean job description copied ✓');
    } catch {
      message.textContent = 'Clipboard unavailable in this browser context.';
    }
    moreMenu.open = false;
  });
  const calendarIcsBtn = button('📅 Calendar reminder (.ics)', () => {
    moreMenu.open = false;
    downloadJobCalendarIcs(job, apply);
  });
  const printDossierBtn = button('🖨 Print quest briefing', () => {
    moreMenu.open = false;
    const fitNow = profile ? analyzeJobFit(job, profile) : null;
    const { tier: rTier, percent: rPct } = getGateRating(fitNow, Boolean(profile));
    printQuestDossier(job, { fit: fitNow, pay, payInfo: detailPayInfo, rankTier: rTier, pct: rPct });
  });
  moreList.append(copySumBtn, copyCleanJdBtn, calendarIcsBtn, printDossierBtn);
  if (job.company) {
    const intelLink = actionLink('🔍 Company Intel ↗', `https://www.google.com/search?q=${encodeURIComponent(`${job.company} reviews glassdoor salary`)}`);
    const peopleLink = actionLink('💼 LinkedIn Recon ↗', `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${job.company} recruiter`)}`);
    moreList.append(intelLink, peopleLink);
  }
  moreList.append(
    button(findJobsTools.isSnoozed?.(job) ? '⏰ Unsnooze listing' : '⏰ Snooze 3 days', () => {
      moreMenu.open = false;
      if (findJobsTools.isSnoozed?.(job)) {
        findJobsTools.unsnoozeJob?.(job);
        showToast('Listing unsnoozed ✓');
      } else {
        findJobsTools.snoozeJob?.(job, 72);
        showToast('Snoozed for 72h (find anytime in ⏰ Snoozed view)', () => {
          findJobsTools.unsnoozeJob?.(job);
          renderResults();
        });
      }
      renderResults();
    }),
    button('Hide listing', () => hideListing(job)),
    button('🚫 Mark dead / 404 link', () => {
      moreMenu.open = false;
      markJobDeadLink(job);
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
  moreMenu.addEventListener('toggle', () => {
    if (!moreMenu.open) return;
    const heroRect = detailHero.getBoundingClientRect();
    const menuRect = moreMenu.getBoundingClientRect();
    moreMenu.classList.toggle('is-align-left', menuRect.right - heroRect.left < 220);
  });
  actions.append(moreMenu);

  const returnBanner = element('div', '', 'apply-return-banner');
  returnBanner.id = 'apply-return-banner';
  returnBanner.hidden = true;

  const fitCheck = profile ? analyzeJobFit(job, profile) : null;
  const { tier: rankTier, percent: pct } = getGateRating(fitCheck, Boolean(profile));
  if (openedNewGate && pct !== null && pct >= 80 && job.source !== 'Pasted posting') {
    const todayPht = getPhtDateString();
    if (soloState.lastSRankReconDate !== todayPht) {
      soloState.lastSRankReconDate = todayPht;
      const { goldGain } = grantScaledReward({ bonusGold: 2 });
      saveSoloState({ sync: true, rerender: true });
      if (goldGain > 0) {
        spawnXpPopup(`🪙 +${goldGain} G · S-RANK RECON`, { gold: true });
        showToast(`⚡ Daily S-Rank Discovery Bonus: +${goldGain} Hunter Gold!`);
      }
    }
  }
  const detailHero = element('section', '', 'sl-detail-hero');
  detailHero.dataset.rankTier = rankTier;
  const detailGateMod = getGateModifier(job, pct ?? 0, { phpMonthly: detailPayInfo?.phpMonthly || 0 });
  if (detailGateMod?.kind) {
    detailHero.dataset.gateMod = detailGateMod.kind;
  }
  detailHero.classList.toggle('quest-gate-reveal', openedNewGate);
  const heroGate = element('div', '', 'quest-gate-art');
  heroGate.setAttribute('aria-hidden', 'true');
  heroGate.append(
    element('span', '', 'quest-gate-orbit'),
    element('span', '', 'quest-gate-orbit'),
    element('span', '', 'quest-gate-core'),
    element('span', '', 'quest-gate-shockwave'),
    element('span', '', 'quest-gate-sparks')
  );
  const heroScan = element('span', '', 'quest-gate-scan');
  heroScan.setAttribute('aria-hidden', 'true');
  const heroFx = element('div', '', 'sl-detail-hero-fx');
  heroFx.setAttribute('aria-hidden', 'true');
  heroFx.append(heroGate, heroScan);
  const heroContent = element('div', '', 'sl-detail-hero-content');
  heroContent.append(header);
  if (tags.childElementCount) heroContent.append(tags);
  heroContent.append(actions, returnBanner, message);
  detailHero.append(heroFx, heroContent);

  const children = [backBar, detailHero];
  const supportingDetails = [];

  // #17 Secret Code-Word / Attention-Check Detector Banner
  const detectedCodeWord = detectSecretCodeWord(job);
  if (detectedCodeWord?.codeWord) {
    const cw = detectedCodeWord.codeWord;
    const cwBanner = element('div', '', 'fj-vault-nudge sl-codeword-banner');
    cwBanner.append(
      element('span', `🔑 ATTENTION CHECK DETECTED: Employer hid code phrase "${cw}" in this description! (Auto-embedded in Application Forge)`),
      button('Copy Code', async () => {
        await navigator.clipboard.writeText(cw).catch(() => {});
        showToast(`Copied "${cw}" ✓`);
      }, 'mini-pill primary')
    );
    children.push(cwBanner);
  }

  // #12 Employer Velocity + #24 24-Hour PHT Overlap Visual Timeline Bar
  const openForCo = companyOpenCounts.get(String(job.company || '').trim().toLowerCase()) || 1;
  const velocityInfo = computeEmployerVelocity(job, openForCo);
  const phtShiftWin = computePhtShiftWindow(job);
  if (phtShiftWin) {
    const phtBar = createPhtOverlapBar(phtShiftWin);
    if (phtBar) {
      if (velocityInfo?.label) {
        const velNote = element('small', ` · ${velocityInfo.label}`, 'fj-velocity-note');
        phtBar.querySelector('div')?.append(velNote);
      }
      supportingDetails.push(phtBar);
    }
  }

  // #7 Better Vault Résumé Smart Nudge
  if (resumeVault.length || resumeProfiles?.slots?.filter(s => s?.text?.trim()).length > 1) {
    const curPct = pct ?? 0;
    const candidates = [
      ...resumeVault.map(v => ({ label: v.name, text: v.text, kind: 'vault' })),
      ...(resumeProfiles?.slots || [])
        .map((s, idx) => ({ label: s?.name || `Profile ${idx + 1}`, text: s?.text || '', kind: 'slot', idx }))
        .filter(c => c.text.trim() && c.idx !== resumeProfiles.active),
    ];
    let bestAlt = null;
    for (const cand of candidates) {
      if (!cand.text || cand.text.trim() === resumeText.trim()) continue;
      const altProf = resumeProfile(cand.text);
      const altFit = analyzeJobFit(job, altProf);
      const altPct = getGateRating(altFit, true).percent ?? 0;
      if (altPct >= curPct + 12 && (!bestAlt || altPct > bestAlt.pct)) {
        bestAlt = { ...cand, pct: altPct };
      }
    }
    if (bestAlt) {
      const nudge = element('div', '', 'fj-vault-nudge');
      const delta = bestAlt.pct - curPct;
      nudge.append(
        element('span', `💡 Your "${bestAlt.label}" résumé scores ${bestAlt.pct}% (+${delta}%) on this quest.`),
        button('Switch Résumé', () => {
          if (bestAlt.kind === 'slot') {
            resumeProfiles.active = bestAlt.idx;
            writeLocal(resumeProfilesKey, resumeProfiles);
          }
          resumeDraft = bestAlt.text;
          useResume();
        }, 'mini-pill primary')
      );
      children.push(nudge);
    }
  }

  // #16 Quick Pre-Save Memo in Job Detail
  const memoWrap = element('div', '', 'fj-detail-memo');
  const memoInput = document.createElement('input');
  memoInput.type = 'text';
  memoInput.maxLength = 240;
  memoInput.placeholder = '📝 Private quest note (e.g. Referral via Alex, apply tonight — auto-saves to Pipeline)…';
  memoInput.value = tracker.getNotes?.(job) || preSaveNotes.get(job.id) || '';
  memoInput.setAttribute('aria-label', 'Private note for this job');
  memoInput.addEventListener('change', () => {
    const val = memoInput.value.trim();
    if (val) preSaveNotes.set(job.id, val);
    else preSaveNotes.delete(job.id);
    if (tracker.isSaved(job)) {
      tracker.setNotes?.(job, val);
      showToast('Note saved to Pipeline ✓');
    } else if (val) {
      showToast('Note staged — will attach when saved or applied ✓');
    }
  });
  memoWrap.append(memoInput);
  children.push(memoWrap);
  if (pct !== null) {
    const gRank = rankTier.toUpperCase() + '-RANK';
    const gaugeBox = element('div', '', 'sl-gate-gauge sl-gate-gauge-slim is-interactive');
    gaugeBox.dataset.rankTier = rankTier;
    const breakdown = explainJobFitBreakdown(job, profile);
    const gHead = element('div', '', 'sl-gate-gauge-head');
    const whyHint = element('small', 'Why this score? ▾', 'fj-gauge-why');
    gHead.append(
      element('span', `${gRank} GATE`, 'sl-gate-gauge-rank'),
      element('strong', `${pct}% Match`, 'sl-gate-gauge-pct'),
      whyHint
    );
    const gTrack = element('div', '', 'sl-gate-gauge-track');
    const gFill = element('div', '', 'sl-gate-gauge-fill');
    const targetPct = `${Math.max(8, pct)}%`;
    if (openedNewGate && !fxCalmMode) {
      gFill.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          gFill.style.width = targetPct;
        });
      });
    } else {
      gFill.style.width = targetPct;
    }
    gTrack.append(gFill);
    gaugeBox.append(gHead, gTrack);
    if (breakdown) {
      const bdPanel = element('div', '', 'fj-gauge-breakdown');
      bdPanel.hidden = true;
      const parts = [];
      if (breakdown.bestGroupLabel) parts.push(`Role affinity (${breakdown.bestGroupLabel}): +${breakdown.groupPctApprox}%`);
      if (breakdown.titleHits.length) parts.push(`Title keyword hits (${breakdown.titleHits.join(', ')}): +${breakdown.titlePctApprox}%`);
      if (breakdown.contentHitsCount) parts.push(`Description skill hits (${breakdown.contentHitsCount}): +${breakdown.contentPctApprox}%`);
      const nextStep = breakdown.pct >= 80
        ? '✓ S-Rank threshold (80%+) achieved!'
        : breakdown.missingTop.length
          ? `To push toward S-Rank (80%+): weave ${breakdown.missingTop.slice(0, 2).join(' & ')} into your tailored résumé.`
          : 'Tailor your Summary & Skills in Application Forge to boost match.';
      bdPanel.append(
        element('p', parts.join(' · ') || 'Base keyword overlap score.'),
        element('p', nextStep, 'fj-gauge-tip')
      );
      gaugeBox.append(bdPanel);
      gaugeBox.addEventListener('click', () => {
        bdPanel.hidden = !bdPanel.hidden;
        whyHint.textContent = bdPanel.hidden ? 'Why this score? ▾' : 'Hide breakdown ▴';
      });
    }
    supportingDetails.push(gaugeBox);
  }

  supportingDetails.push(createQuestBriefing(job, fitCheck, pay, rankTier), createPostingFacts(job, pay), findJobsTools.details(job));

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
    if (flags.some(f => f.level === 'warn')) flagBox.classList.add('fj-detail-caution');
    flagBox.append(
      element('h4', flags.some(f => f.level === 'warn') ? '⚠ Safety & Ghost-Job Checks' : 'Listing Freshness Notice'),
      ...flags.map(f => element('p', `${f.label}: ${f.detail}`, f.level === 'warn' ? 'flag-warn' : 'flag-info'))
    );
    (flagBox.classList.contains('fj-detail-caution') ? children : supportingDetails).push(flagBox);
  }

  const payInfo = parseCompensationPhp(job.description);
  const taxInfo = payInfo && !excludesPhilippines(job) ? estimatePhTakeHome(payInfo.phpMonthly) : null;
  if (taxInfo) {
    const taxBox = element('div', '', 'tax-box');
    let hrsPerWeek = 40;
    let fxAdjust = 1;
    const taxTitle = element('h4', '');
    const taxResult = element('p', '', 'tax-breakdown');
    const controlsRow = element('div', '', 'fj-tax-controls');
    controlsRow.append(element('span', 'Hours/wk:', 'fit-row-label'));
    const hrBtns = [10, 20, 30, 40].map(h => {
      const b = button(`${h}h`, () => {
        hrsPerWeek = h;
        hrBtns.forEach(x => x.setAttribute('aria-pressed', String(x.textContent === `${h}h`)));
        recalcTax();
      }, 'mini-pill');
      b.setAttribute('aria-pressed', String(h === 40));
      controlsRow.append(b);
      return b;
    });
    if (!/₱|PHP/i.test(payInfo.raw || '')) {
      const fxSelect = document.createElement('select');
      fxSelect.className = 'fj-tax-fx';
      fxSelect.setAttribute('aria-label', 'USD to PHP rate adjustment');
      for (const [mult, lbl] of [['0.966', '₱56/$'], ['1', '₱58/$ (Std)'], ['1.034', '₱60/$']]) {
        const opt = document.createElement('option');
        opt.value = mult;
        opt.textContent = lbl;
        if (mult === '1') opt.selected = true;
        fxSelect.append(opt);
      }
      fxSelect.addEventListener('change', () => {
        fxAdjust = Number(fxSelect.value) || 1;
        recalcTax();
      });
      controlsRow.append(fxSelect);
    }
    const benchBadge = element('span', '', 'job-tag fj-pay-benchmark');
    benchBadge.hidden = true;
    controlsRow.append(benchBadge);
    function recalcTax() {
      const scaledGross = Math.round(payInfo.phpMonthly * (hrsPerWeek / 40) * fxAdjust);
      const t = estimatePhTakeHome(scaledGross);
      if (!t) return;
      taxTitle.textContent = `PH Take-Home Pay Estimator (${hrsPerWeek}h/wk · Est. Gross ₱${t.grossPhp.toLocaleString()}/mo)`;
      taxResult.textContent =
        `Freelance / Contractor (8% tax): ~₱${t.freelanceNet.toLocaleString()}/mo net (-₱${t.freelanceTax.toLocaleString()} tax) · Regular PH Employment (SSS/PhilHealth/Pag-IBIG + tax): ~₱${t.regularNet.toLocaleString()}/mo net`;
      if (marketMedianPhp > 10000) {
        const diffPct = Math.round(((scaledGross - marketMedianPhp) / marketMedianPhp) * 100);
        benchBadge.hidden = false;
        if (diffPct >= 10) {
          benchBadge.className = 'job-tag match fj-pay-benchmark';
          benchBadge.textContent = `▲ +${diffPct}% vs market median (₱${Math.round(marketMedianPhp / 1000)}k)`;
        } else if (diffPct <= -10) {
          benchBadge.className = 'job-tag warn fj-pay-benchmark';
          benchBadge.textContent = `▼ ${diffPct}% vs market median (₱${Math.round(marketMedianPhp / 1000)}k)`;
        } else {
          benchBadge.className = 'job-tag fj-pay-benchmark';
          benchBadge.textContent = `≈ Near market median (₱${Math.round(marketMedianPhp / 1000)}k)`;
        }
      }
    }
    recalcTax();
    taxBox.append(taxTitle, controlsRow, taxResult);
    supportingDetails.push(taxBox);
  }

  // #18 "3 More Gates Like This" Recommender
  if (allJobs.length > 1) {
    const simList = findSimilarOpenJobs(job, allJobs.filter(j => !hiddenIds.has(j.id)), 3);
    const simSec = createSimilarGatesSection(simList, sJob => {
      viewListing(sJob);
      detail.scrollTo({ top: 0, behavior: 'smooth' });
    });
    if (simSec) supportingDetails.push(simSec);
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
    supportingDetails.push(vetRow);
  }

  const applicationBox = element('div', '', 'actions fj-application-actions');
  const genAppBtn = button('✨ Generate application', () => application.open(job), 'sl-gen-app-btn');
  genAppBtn.title = 'Tailor résumé & cover letter in Application Forge [G]';
  applicationBox.append(
    genAppBtn,
    button('⚔ Mock Boss', () => openPrepDialog(job, { focusBoss: true })),
    button('Prep & Follow-up', () => openPrepDialog(job))
  );
  children.push(applicationBox);

  const mobileBar = byId('mobile-detail-bar');
  if (mobileBar) {
    const mobileBtns = [button('↑ Listings', () => returnToListings(job))];
    if (apply) mobileBtns.push(actionLink('Apply ↗', apply));
    mobileBtns.push(button('Generate draft', () => application.open(job), 'primary'));
    mobileBar.replaceChildren(...mobileBtns);
    mobileBar.hidden = activePageName !== 'jobs' || !mobileDetailActive;
  }

  const description = job.description || '';
  const { summary, sections } = descriptionParts(description);
  const reading = element('div', '', 'fj-detail-reading');
  if (summary) {
    const panel = element('section', '', 'detail-section');
    panel.append(element('h4', 'Job summary'), element('p', summary));
    reading.append(panel);
  }
  for (const [label, items] of sections) {
    if (!items.length) continue;
    const panel = element('section', '', 'detail-section');
    const list = document.createElement('ul');
    for (const line of items.slice(0, 8)) list.append(element('li', line));
    panel.append(element('h4', label), list);
    reading.append(panel);
  }
  if (loc.extraCount > 0) {
    const locPanel = element('section', '', 'detail-section');
    locPanel.append(element('h4', `All listed locations (${loc.all.length})`), element('p', loc.all.join(' · ')));
    reading.append(locPanel);
  }
  if (description) {
    const full = element('details', '', 'description-toggle');
    const descBox = element('div', '', 'job-description');
    renderHighlightedDescription(descBox, description, profile);
    const fullSum = element('summary', 'Full job description (keywords highlighted)');
    fullSum.title = 'Toggle full job description [Space]';
    full.append(fullSum, descBox);
    reading.append(full);
  } else {
    reading.append(element('p', 'The source did not include a full description. Open the employer link above for complete details.'));
  }
  const tocBar = createJdSectionJumpBar(reading);
  if (tocBar) reading.prepend(tocBar);

  const progressWrap = element('div', '', 'fj-reading-progress');
  const progressFill = element('span', '', 'fj-reading-progress-fill');
  progressWrap.append(progressFill);

  const stickyBar = element('div', '', 'sl-sticky-detail-bar');
  const stickyTitle = element('div', '', 'sl-sticky-detail-title');
  stickyTitle.append(element('strong', job.title), element('span', job.company || ''));
  const stickyActs = element('div', '', 'sl-sticky-detail-actions');
  const prevQuestBtn = button('‹', () => stepSelectedQuest(-1), 'mini-pill sl-sticky-nav-btn');
  prevQuestBtn.title = 'Previous quest [K]';
  prevQuestBtn.setAttribute('aria-label', 'Previous quest');
  const nextQuestBtn = button('›', () => stepSelectedQuest(1), 'mini-pill sl-sticky-nav-btn');
  nextQuestBtn.title = 'Next quest [J]';
  nextQuestBtn.setAttribute('aria-label', 'Next quest');
  stickyActs.append(prevQuestBtn, nextQuestBtn);
  if (apply) {
    const sApply = actionLink('Apply ↗', apply);
    sApply.addEventListener('click', () => {
      if (!tracker.getStatus(job) || tracker.getStatus(job) === 'Saved') pendingApplyJob = job;
    });
    stickyActs.append(sApply);
  }
  stickyActs.append(
    button('✨ Forge', () => application.open(job), 'primary'),
    button(tracker.isSaved(job) ? 'Saved ✓' : 'Save', () => byId('save-current-job')?.click())
  );
  stickyBar.append(stickyTitle, stickyActs);

  detail.replaceChildren(progressWrap, stickyBar, ...children, reading, ...supportingDetails);
  if (openedNewGate) {
    detail.scrollTop = 0;
    stickyBar.classList.remove('is-visible');
    progressFill.style.width = '0%';
  }
  detail.onscroll = () => {
    stickyBar.classList.toggle('is-visible', detail.scrollTop > 190);
    const maxScroll = Math.max(1, detail.scrollHeight - detail.clientHeight);
    const pctRead = Math.min(100, Math.max(0, (detail.scrollTop / maxScroll) * 100));
    progressFill.style.width = `${pctRead.toFixed(1)}%`;
  };
  updateSaveButton();
  markSelection();
}

function syncGateRankButtons() {
  byId('gate-rank-pills')?.querySelectorAll('[data-gate-rank]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.gateRank === gateRankFilter));
  });
}

function setGateRankFilter(filter) {
  gateRankFilter = filter;
  syncGateRankButtons();
  playSystemChime('ping');
  visibleCount = pageSize;
  renderResults();
}

byId('gate-rank-pills')?.querySelectorAll('[data-gate-rank]').forEach(button => {
  button.addEventListener('click', () => setGateRankFilter(button.dataset.gateRank || 'all'));
});

function describeRadarJob(job) {
  const ageMinutes = Math.max(0, Math.floor((Date.now() - job.date) / 60000));
  let age = 'Date unavailable';
  if (Number.isFinite(ageMinutes) && job.date > 0) {
    if (ageMinutes < 60) age = 'Less than 1 hour ago';
    else if (ageMinutes < 1440) age = Math.floor(ageMinutes / 60) + 'h ago';
    else age = Math.floor(ageMinutes / 1440) + 'd ago';
  }
  return { eligibility: jobEligibility(job).label, pay: extractCompensation(job.description) || 'Not disclosed', age };
}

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
    const { tier } = getGateRating(m.resumeMatch, Boolean(profile));
    if (gateRankFilter === 'SA') return tier === 's' || tier === 'a';
    return tier === gateRankFilter.toLowerCase();
  });
}

function awardAppliedJobRewards(targetJob) {
  const payInfoNow = parseCompensationPhp(targetJob.description);
  const fitNow = profile ? analyzeJobFit(targetJob, profile) : null;
  const modNow = getGateModifier(targetJob, fitNow?.pct || 0, { phpMonthly: payInfoNow?.phpMonthly || 0 });
  if (modNow?.bonusGold) {
    const { goldGain } = grantScaledReward({ bonusGold: modNow.bonusGold });
    saveSoloState({ sync: true });
    modNow.awardedGold = goldGain;
  }
  noteDailyActivity('apply');
  triggerSystemAlert(
    modNow ? `${modNow.short} CLEARED` : 'QUEST ACCEPTED',
    `${targetJob.company || 'Employer'} · +2 XP${modNow ? ` · +${modNow.awardedGold ?? modNow.bonusGold} 🪙 BONUS GOLD` : ' · +4 🪙 G'}`,
    'NOTIFICATION'
  );
  addSessionXp(2);
  spawnXpPopup(modNow ? `+2 XP · +${modNow.awardedGold ?? modNow.bonusGold} G` : '+2 XP · APPLIED', { gold: Boolean(modNow) });
  triggerShockwave(modNow?.kind === 'double' ? '#a855f7' : modNow?.kind === 'red' ? '#f43f5e' : '#38bdf8');
}

function updateGateRadar() {
  const bar = byId('sl-gate-radar');
  if (bar) bar.hidden = true;
}

function renderRadarView(matches, availableCount, allEligibleMatches = null) {
  syncRadarClassAura();
  updateManaRadarSelection = renderManaRadar(byId('sl-mana-radar'), matches, {
    availableCount,
    allMatches: allEligibleMatches || matches,
    mode: radarMode,
    worldEligibility: worldRadarEligibility,
    onWorldEligibility: nextEligibility => {
      worldRadarEligibility = nextEligibility;
      writeLocal(radarEligibilityKey, worldRadarEligibility);
      renderRadarView(matches, availableCount, allEligibleMatches);
    },
    onMode: nextMode => {
      if (radarMode === nextMode) return;
      radarMode = nextMode;
      writeLocal(radarModeKey, radarMode);
      renderRadarView(matches, availableCount, allEligibleMatches);
    },
    onLocationFilter: (placeName, groupId) => {
      if (!placeName || groupId === 'world') {
        locationInput.value = 'Anywhere';
      } else if (/philippines|manila/i.test(placeName)) {
        locationInput.value = 'Philippines';
      } else if (/remote|global|worldwide|apac/i.test(placeName)) {
        locationInput.value = 'Remote';
      } else {
        locationInput.value = 'Anywhere';
        role.value = placeName;
      }
      updateFilterBadges();
      resetResults({ sync: true });
      showToast(`Filtered quests to ${groupId === 'world' ? 'All locations' : placeName}`);
    },
    activeRank: gateRankFilter,
    newIds: latestScanAdditions,
    pulseUntil: radarPulseUntil,
    describeJob: describeRadarJob,
    isSaved: job => Boolean(tracker.getStatus(job)),
    onRankFilter: filter => {
      if (radarRankFilters.has(filter)) setGateRankFilter(filter);
    },
    getRating: match => getGateRating(match.resumeMatch, Boolean(profile)),
    hasResume: Boolean(profile),
    unviewedOnly: radarUnviewedOnly,
    wasViewed: job => postingKeys(job).some(id => viewedIds.has(id)),
    onToggleUnviewed: nextVal => {
      radarUnviewedOnly = Boolean(nextVal);
      writeLocal('gatework-radar-unviewed', radarUnviewedOnly);
      renderRadarView(matches, availableCount, allEligibleMatches);
    },
    selectedId: selectedJob?.id,
    onSelectJob: picked => {
      const idxInList = currentMatches.findIndex(m => m.job.id === picked?.id);
      if (idxInList >= visibleCount) {
        visibleCount = Math.min(currentMatches.length, idxInList + pageSize);
        results.replaceChildren(...currentMatches.slice(0, visibleCount).map(makeRow));
      }
      viewListing(picked);
      markSelection();
      playSystemChime('ping');
      const targetRow = [...results.querySelectorAll('.job-row')].find(r => r.dataset.jobId === picked?.id);
      targetRow?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      detail?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
  });
}

function suggestFilterChanges(empty, opts) {
  const alternatives = [];
  const add = (property, value, label, action) => {
    if (opts[property] !== value) alternatives.push({ property, value, label, action });
  };
  add('location', 'Anywhere', 'Search all locations', () => { locationInput.value = 'Anywhere'; });
  add('source', 'all', 'Search all sources', () => { sourceInput.value = 'all'; });
  add('workMode', 'all', 'Include all work setups', () => { workMode = 'all'; });
  add('days', 0, 'Search all listing dates', () => { age.value = '0'; });
  if (opts.keyword) {
    add('searchScope', 'all', 'Search all fields', () => { searchScope.value = 'all'; });
    add('keyword', '', 'Clear keyword', () => { role.value = ''; });
  }
  add('exclude', '', 'Clear excluded keywords', () => { excludeInput.value = ''; });
  add('voiceMode', 'all', 'Include voice & non-voice setups', () => { if (voiceInput) voiceInput.value = 'all'; });
  add('timezone', 'all', 'Include all time zones', () => { timezoneInput.value = 'all'; });
  add('level', 'all', 'Include all seniority levels', () => { levelInput.value = 'all'; });
  add('contractType', 'all', 'Include all contract types', () => { typeInput.value = 'all'; });
  add('minPayPhp', 0, 'Remove minimum pay', () => { minPayInput.value = '0'; });
  add('hasPayOnly', false, 'Include jobs missing pay', () => {
    hasPayOnly = false;
    byId('has-pay-btn').setAttribute('aria-pressed', 'false');
  });
  add('phExplicitOnly', false, 'Include unclear locations', () => {
    phExplicitOnly = false;
    byId('ph-explicit-btn').setAttribute('aria-pressed', 'false');
  });
  if (!alternatives.length) return 0;
  const base = allJobs.filter(job => !mutedCompanies.has((job.company || '').trim().toLowerCase()));
  const ranked = alternatives.map(item => {
    const matches = selectJobs(base, { ...opts, [item.property]: item.value, hiddenIds });
    return { ...item, count: filterByGateRank(filterListingView(matches)).length };
  }).filter(item => item.count > 0).sort((a, b) => b.count - a.count).slice(0, 3);
  ranked.forEach((item, idx) => {
    const cls = idx === 0 && gateRankFilter === 'all' ? 'primary' : '';
    empty.append(button(`${item.label} · ${item.count} ${item.count === 1 ? 'job' : 'jobs'}`, () => {
      item.action();
      updateFilterBadges();
      resetResults({ sync: item.property !== 'searchScope' });
    }, cls));
  });
  return ranked.length;
}

function filterListingView(rawMatches) {
  const view = findJobsTools.view;
  const pipelineIds = (view === 'all' && !showTrackedInAll)
    ? new Set(tracker.list().filter(entry => getApplicationProgressStage(entry)).flatMap(entry => postingKeys(entry.job)))
    : null;
  return findJobsTools.filter(rawMatches).filter(({ job }) => {
    const keys = postingKeys(job);
    if (keys.some(id => deadJobIds.has(id))) return false;
    if (pipelineIds && keys.some(id => pipelineIds.has(id))) return false;
    if (view === 'pools') return isTalentPool(job);
    if (view === 'recheck' || view === 'snoozed') return true;
    return !isTalentPool(job);
  });
}

function renderListingPlaceholders() {
  const cards = element('div', '', 'fj-loading-list');
  cards.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < 3; index++) {
    const card = element('div', '', 'fj-loading-card');
    const lines = element('div', '', 'fj-loading-lines');
    for (let line = 0; line < 3; line++) lines.append(element('span'));
    card.append(element('span', '', 'fj-loading-logo'), lines);
    cards.append(card);
  }
  results.replaceChildren(cards);
  if (!selectedJob) {
    const preview = element('div', '', 'fj-loading-detail');
    preview.setAttribute('aria-hidden', 'true');
    for (let line = 0; line < 5; line++) preview.append(element('span'));
    detail.replaceChildren(preview);
  }
}

function applyMatchesUI(rawMatches, keyword, location, source, workMode, days, filterOpts) {
  lastSearchOptions = filterOpts;
  updateQueuedFeedLabel();
  const eligible = filterListingView(rawMatches);
  updateGateRadar(eligible);
  if (!profile && ['S', 'A', 'B', 'C', 'SA'].includes(gateRankFilter)) {
    gateRankFilter = 'all';
    syncGateRankButtons();
  }
  const unpinnedMatches = filterByGateRank(eligible);
  refreshCompanyOpenCounts();
  if (keyword) rememberSearchQuery(keyword);
  const matches = pinnedJobIds.size
    ? [
        ...unpinnedMatches.filter(m => pinnedJobIds.has(m.job.id)),
        ...unpinnedMatches.filter(m => !pinnedJobIds.has(m.job.id)),
      ]
    : unpinnedMatches;
  currentMatches = matches;
  currentSearch = { query: keyword, scope: searchScope.selectedOptions[0]?.textContent || 'All fields' };
  renderRadarView(matches, eligible.length, eligible);
  updateDailyQuestToolbarPill();
  try {
    const syncedUrl = syncShareUrl(false);
    window.history.replaceState(null, '', syncedUrl);
  } catch {}

  const totalText = loading && !allJobs.length ? 'Loading…' : `${matches.length} ${matches.length === 1 ? 'job' : 'jobs'}`;
  byId('result-count').textContent = totalText;
  if (profile && matches.length) {
    const unreadSRank = matches.filter(m => {
      const { tier } = getGateRating(m.resumeMatch, true);
      return tier === 's' && !postingKeys(m.job).some(id => viewedIds.has(id));
    }).length;
    document.title = unreadSRank > 0
      ? `(${unreadSRank} S-Rank) GATEWORK — Hunter Job System`
      : 'GATEWORK — Hunter Job System & Remote Career Workbench';
  }
  const navJobsCount = byId('nav-jobs-count');
  if (navJobsCount) animateOdometerText(navJobsCount, matches.length);
  const statMatches = byId('stat-matches');
  const statMatchesSub = byId('stat-matches-sub');
  if (statMatches) animateOdometerText(statMatches, matches.length);
  if (statMatchesSub) statMatchesSub.textContent = `${allJobs.length} total roles across boards`;

  const moreBtn = byId('more-jobs');
  if (moreBtn) {
    moreBtn.hidden = matches.length <= visibleCount;
    if (!moreBtn.hidden) {
      const shown = Math.min(visibleCount, matches.length);
      const nextChunk = Math.min(pageSize, matches.length - shown);
      moreBtn.textContent = `Showing ${shown} of ${matches.length} · Load ${nextChunk} more`;
    }
  }
  if (loading && !allJobs.length) {
    results.setAttribute('aria-busy', 'true');
    renderListingPlaceholders();
    return;
  }
  results.removeAttribute('aria-busy');
  if (matches.length) {
    if (!selectedJob || (!keepOpenedJob && selectedJob.source !== 'Pasted posting' && !matches.some(item => item.job.id === selectedJob.id))) {
      showJob(matches[0].job);
    } else if (selectedJob.source !== 'Pasted posting') {
      const refreshed = matches.find(item => item.job.id === selectedJob.id)?.job;
      if (refreshed) {
        if (refreshed.url !== selectedJob.url || refreshed.description !== selectedJob.description || refreshed.applyUrl !== selectedJob.applyUrl) {
          showJob(refreshed);
        } else {
          selectedJob = refreshed;
          detail.querySelector('.fj-verification')?.replaceWith(findJobsTools.details(refreshed));
        }
      }
    }
    // #2 Company Flood Grouping (max 2 per company unless expanded or searching by employer)
    const displaySlice = [];
    if (searchScope.value === 'employer' || (source !== 'all' && !source.startsWith('group:'))) {
      for (const m of matches.slice(0, visibleCount)) displaySlice.push(m);
    } else {
      const coTotals = new Map();
      for (const m of matches) {
        const ck = (m.job.company || '').trim().toLowerCase();
        if (ck) coTotals.set(ck, (coTotals.get(ck) || 0) + 1);
      }
      const coSeen = new Map();
      for (const m of matches) {
        if (displaySlice.length >= visibleCount) break;
        const ck = (m.job.company || '').trim().toLowerCase();
        if (!ck || expandedCompanies.has(ck) || (coTotals.get(ck) || 0) <= 2) {
          displaySlice.push(m);
          continue;
        }
        const seen = (coSeen.get(ck) || 0) + 1;
        coSeen.set(ck, seen);
        if (seen < 2) {
          displaySlice.push(m);
        } else if (seen === 2) {
          displaySlice.push({ ...m, floodExtraCount: (coTotals.get(ck) || 2) - 2, floodCompanyKey: ck });
        }
      }
    }
    results.replaceChildren(...displaySlice.map(makeRow));
    renderBatchBar();
    return;
  }

  const empty = element('div', '', 'empty-jobs');
  let copy = 'No listings match these exact filters.';
  if (loading) copy = 'Checking employer feeds…';
  else if (findJobsTools.view === 'viewed') copy = 'No viewed jobs match these filters.';
  else if (findJobsTools.view === 'pools') copy = 'No talent pools match these filters.';
  else if (findJobsTools.view === 'changes') copy = 'No changed listings match these filters. Changes are measured from your previous visit.';
  else if (findJobsTools.view === 'recheck') copy = 'No previously seen listings need recheck under these filters.';
  else if (findJobsTools.view === 'snoozed') copy = 'No snoozed jobs right now. Use ⋯ More → ⏰ Snooze 3 days on any listing.';
  else if (failedFeeds === feeds.length) copy = 'Live feeds could not load right now. Try Refresh or add a posting directly.';
  else if (gateRankFilter === 'SA' && !profile) copy = 'S/A-Rank filtering requires your résumé — upload it above or view all gates.';
  empty.append(element('p', copy));
  const hasSuggestions = !loading && findJobsTools.view === 'all' && allJobs.length && filterOpts && suggestFilterChanges(empty, filterOpts);
  if (!loading && gateRankFilter !== 'all') {
    empty.append(button('Show all gates', () => setGateRankFilter('all'), 'primary'));
  }
  if (!loading && !hasSuggestions && location !== 'Anywhere') empty.append(button('Search all locations', () => { locationInput.value = 'Anywhere'; resetResults({ sync: true }); }));
  if (!selectedJob || (!keepOpenedJob && selectedJob.source !== 'Pasted posting')) {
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
  const voiceMode = voiceInput?.value || 'all';
  const timezone = timezoneInput?.value || 'all';
  const level = levelInput?.value || 'all';
  const contractType = typeInput?.value || 'all';
  const minPayPhp = Number(minPayInput?.value || 0);
  const phHub = phHubInput?.value || 'all';
  const days = Number(age.value);
  const boardQuery = keyword || profile?.groups[0]?.label || '';
  writeLocal(filtersKey, { role: keyword, searchScope: searchScope.value, exclude, location, source, liveAge: age.value, workMode, voiceMode, timezone, level, contractType, minPayPhp, phHub });

  byId('summary').textContent = [boardQuery || 'All roles', location, age.selectedOptions?.[0]?.text || 'Any time'].join(' · ');
  renderBoards(boardQuery, location, days);

  const filterOpts = {
    keyword,
    searchScope: searchScope.value,
    exclude,
    location,
    days,
    source,
    workMode,
    voiceMode,
    timezone,
    level,
    contractType,
    minPayPhp,
    phHub,
    hasPayOnly,
    phExplicitOnly,
    hiddenIds: [...hiddenIds],
    mutedCompanies: [...mutedCompanies],
    profile,
    sort: sort.value,
  };

  const reqId = ++searchSeq;
  if (findJobsTools.view === 'snoozed') {
    const snoozedJobs = allJobs.filter(job => findJobsTools.isActivelySnoozed?.(job) && !mutedCompanies.has((job.company || '').trim().toLowerCase()));
    const matches = selectJobs(snoozedJobs, { ...filterOpts, location: 'Anywhere', profile: null, hiddenIds });
    applyMatchesUI(matches, keyword, location, source, workMode, days, filterOpts);
    return;
  }

  if (findJobsTools.view === 'recheck') {
    const reviewed = findJobsTools.history.reviewJobs().filter(job => !mutedCompanies.has((job.company || '').trim().toLowerCase()));
    const matches = selectJobs(reviewed, { ...filterOpts, hiddenIds });
    applyMatchesUI(matches, keyword, location, source, workMode, days, filterOpts);
    return;
  }

  if (findJobsTools.view === 'viewed') {
    const liveKeys = new Set(allJobs.flatMap(postingKeys));
    const archive = [...viewedArchive, ...recentJobs].filter((job, i, list) =>
      list.findIndex(item => item.id === job.id) === i && !postingKeys(job).some(id => liveKeys.has(id)));
    const viewed = [...allJobs, ...archive].filter(job => postingKeys(job).some(id => viewedIds.has(id))
      && !mutedCompanies.has((job.company || '').trim().toLowerCase()));
    const matches = selectJobs(viewed, { ...filterOpts, hiddenIds });
    applyMatchesUI(matches, keyword, location, source, workMode, days, filterOpts);
    return;
  }

  if (searchWorker && allJobs.length > 400) {
    searchWorker.onmessage = e => {
      const msg = e.data || {};
      if (msg.type === 'jobsReady') {
        marketMedianPhp = msg.medianPhp || 0;
        topSkills = msg.topSkills || [];
        renderSkillCloud();
      } else if (msg.type === 'matches' && msg.id === reqId && reqId === searchSeq) {
        applyMatchesUI(msg.matches, keyword, location, source, workMode, days, filterOpts);
      }
    };
    searchWorker.postMessage({ type: 'select', id: reqId, options: filterOpts });
    return;
  }

  const base = mutedCompanies.size
    ? allJobs.filter(j => !mutedCompanies.has((j.company || '').trim().toLowerCase()))
    : allJobs;
  const matches = selectJobs(base, { ...filterOpts, hiddenIds });
  applyMatchesUI(matches, keyword, location, source, workMode, days, filterOpts);
}

function resetResults({ sync = false } = {}) {
  visibleCount = pageSize;
  renderResults();
  if (sync && !applyingCloudState) account?.scheduleSync();
}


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


function scanDifference(previous, next) {
  const identity = new Map(previous.flatMap(job => postingKeys(job).map(id => [id, job])));
  const signature = job => JSON.stringify([job.id, job.title, job.company, job.location, job.workplace, job.kind, job.date, job.url, job.applyUrl, job.description, job.alsoOn]);
  const added = [];
  let changed = previous.length !== next.length;
  for (const job of next) {
    const before = postingKeys(job).map(id => identity.get(id)).find(Boolean);
    if (!before) added.push(job);
    else if (signature(before) !== signature(job)) changed = true;
  }
  return { added, changed: changed || added.length > 0 };
}

function queueFeedUpdate(jobs, checkedFeeds, added) {
  queuedFeedUpdate = { jobs, checkedFeeds, added };
  updateQueuedFeedLabel();
  feedUpdateButton.hidden = false;
}

function updateQueuedFeedLabel() {
  if (!queuedFeedUpdate) return;
  const { added } = queuedFeedUpdate;
  const eligible = findJobsTools.view === 'all' && lastSearchOptions && added.length
    ? filterByGateRank(filterListingView(selectJobs(added.filter(job => !mutedCompanies.has((job.company || '').trim().toLowerCase())), { ...lastSearchOptions, hiddenIds }))).length
    : added.length;
  feedUpdateButton.textContent = eligible
    ? `⚡ +${eligible.toLocaleString()} New ${eligible === 1 ? 'Quest' : 'Quests'} Detected — Load`
    : '⚡ New Gates Synced — Load';
}

async function applyFeedSnapshot(jobs, checkedFeeds, { redraw = true } = {}) {
  const existing = new Set(allJobs.flatMap(postingKeys));
  latestScanAdditions = existing.size ? new Set(jobs.filter(job => !postingKeys(job).some(id => existing.has(id))).map(job => job.id)) : new Set();
  radarPulseUntil = Date.now() + 7000;
  allJobs = jobs;
  await findJobsTools.history.update(jobs, checkedFeeds).catch(() => {});
  try {
    const compact = jobs.slice().sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, 600)
      .map(job => ({ ...job, description: String(job.description || '').slice(0, 900) }));
    localStorage.setItem(JOBS_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), jobs: compact }));
  } catch {}
  if (searchWorker) {
    const workerJobs = jobs.map(j => ({
      ...j,
      description: String(j.description || '').slice(0, 2600),
    }));
    searchWorker.postMessage({ type: 'setJobs', jobs: workerJobs });
  }
  else {
    marketMedianPhp = computeMarketMedianPhp(jobs);
    topSkills = extractTopSkills(jobs, 8);
    renderSkillCloud();
  }
  renderSavedSearches();
  if (redraw) renderResults();
}

feedUpdateButton.addEventListener('click', async () => {
  const update = queuedFeedUpdate;
  if (!update) return;
  queuedFeedUpdate = undefined;
  feedUpdateButton.hidden = true;
  await applyFeedSnapshot(update.jobs, update.checkedFeeds);
});

function hydrateCachedJobsOnBoot() {
  try {
    const raw = localStorage.getItem(JOBS_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.jobs) && parsed.jobs.length && !allJobs.length) {
      allJobs = parsed.jobs.map(job => ({ ...job, description: decodePostingText(job.description) }));
      if (searchWorker) {
        searchWorker.postMessage({ type: 'setJobs', jobs: allJobs });
      } else {
        marketMedianPhp = computeMarketMedianPhp(allJobs);
        topSkills = extractTopSkills(allJobs, 8);
        renderSkillCloud();
      }
      renderSavedSearches();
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
        if (searchWorker) searchWorker.postMessage({ type: 'setJobs', jobs: allJobs });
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
  refresh.classList.add('is-scanning-btn');
  refresh.textContent = '↻ Scanning…';
  status.textContent = hadCached
    ? `Refreshing ${totalSources} sources in background…`
    : `Checking ${totalSources} live employer & remote sources…`;
  if (!hadCached) renderResults();

  const now = Date.now();
  const activeFeeds = feeds.filter(feed => {
    const h = feedHealth[feed.url] || feedHealth[feed.name];
    return !h || h.fails < 3 || now - h.lastFailAt > 15 * 60 * 1000;
  });

  let completedFeeds = 0;
  let lastRenderAt = Date.now() - 1000;
  const fetchOne = async feed => {
    try {
      const items = await loadFeed(feed);
      cachedFeeds.set(feed.url, items);
      feedHealth[feed.url] = { fails: 0, lastFailAt: 0 };
      completedFeeds++;
      const nowTick = Date.now();
      if (nowTick >= typingUntil && nowTick - lastRenderAt > 850) {
        lastRenderAt = nowTick;
        status.textContent = `Syncing sources… (${completedFeeds}/${activeFeeds.length} employer feeds)`;
      }
      return items;
    } catch (err) {
      const prevFails = (feedHealth[feed.url] || feedHealth[feed.name])?.fails || 0;
      feedHealth[feed.url] = { fails: prevFails + 1, lastFailAt: Date.now() };
      completedFeeds++;
      throw err;
    }
  };

  const fastFeeds = activeFeeds.slice(0, 60);
  const restFeeds = activeFeeds.slice(60);

  const [fastResponses, remoteResult] = await Promise.all([
    allSettledBatched(fastFeeds, 40, fetchOne),
    loadRemoteBoards().catch(() => ({ sources: [], jobs: [] })),
  ]);

  const remoteJobs = new Map();
  for (const job of remoteResult.jobs) {
    if (!remoteJobs.has(job.feedKey)) remoteJobs.set(job.feedKey, []);
    remoteJobs.get(job.feedKey).push(job);
  }
  const successfulRemote = remoteResult.sources.filter(source => source.ok);
  for (const source of successfulRemote) {
    const key = 'remote:' + source.name;
    cachedFeeds.set(key, remoteJobs.get(key) || []);
  }

  // Immediate first-wave paint (~1-2s) so jobs appear right away!
  const fastChecked = new Set([
    ...fastFeeds.filter((_, index) => fastResponses[index].status === 'fulfilled').map(feed => feed.url),
    ...successfulRemote.map(s => 'remote:' + s.name),
  ]);
  if (!hadCached && fastChecked.size > 0) {
    const wave1 = dedupeJobs([...cachedFeeds.values()].flat());
    await applyFeedSnapshot(wave1, fastChecked, { redraw: true });
    renderFeedHealth();
    status.textContent = `Showing ${wave1.length} roles · syncing remaining ${restFeeds.length} sources…`;
  }

  const restResponses = restFeeds.length ? await allSettledBatched(restFeeds, 96, fetchOne) : [];
  const directResponses = [...fastResponses, ...restResponses];

  writeLocal(feedHealthKey, feedHealth);

  let failedDirect = 0;
  directResponses.forEach(response => {
    if (response.status !== 'fulfilled') failedDirect++;
  });

  const checkedFeeds = new Set([
    ...activeFeeds.filter((_, index) => directResponses[index].status === 'fulfilled').map(feed => feed.url),
    ...successfulRemote.map(s => 'remote:' + s.name),
  ]);
  const activeRemote = successfulRemote.length;
  const directLoaded = activeFeeds.length - failedDirect;
  const loaded = directLoaded + activeRemote;
  const availableTotal = feeds.length + (remoteResult.sources.length ? remoteBoardNames.length : 0);
  failedFeeds = availableTotal - loaded;

  const deduped = dedupeJobs([...cachedFeeds.values()].flat());
  if (notifyEnabled === true && seenJobIds.size > 0 && 'Notification' in window && Notification.permission === 'granted') {
    const freshMatches = selectJobs(deduped, {
      keyword: role.value.trim(),
      searchScope: searchScope.value,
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
    }).filter(m => !seenJobIds.has(m.job.id) && !isTalentPool(m.job));
    if (freshMatches.length) {
      new Notification(`GATEWORK: ${freshMatches.length} new matching quest${freshMatches.length === 1 ? '' : 's'}`, {
        body: freshMatches.slice(0, 2).map(m => `${m.job.title} · ${m.job.company}`).join('\n'),
      });
    }
  }
  if (loaded > 0) {
    // A temporarily unavailable feed should not make its returning listings appear new.
    seenJobIds = failedFeeds > 0
      ? new Set([...seenJobIds, ...deduped.map(job => job.id)])
      : new Set(deduped.map(job => job.id));
  }
  const difference = loaded > 0 ? scanDifference(allJobs, deduped) : null;
  renderFeedHealth();
  lastCheck = Date.now();
  const checkedAt = new Intl.DateTimeFormat('en-PH', { timeStyle: 'short', timeZone: 'Asia/Manila' }).format(lastCheck);

  const liveCount = `${loaded}/${availableTotal} live`;
  byId('stat-feeds').textContent = liveCount;
  byId('hero-gate-status').textContent = `SYSTEM NOTIFICATION · ${liveCount.toUpperCase()} GATES`;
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
  refresh.classList.remove('is-scanning-btn');
  refresh.textContent = '↻ Scan';
  refresh.classList.add('is-synced-flash');
  setTimeout(() => refresh.classList.remove('is-synced-flash'), 950);
  const isFirstScan = !initialScanDone;
  initialScanDone = true;
  const hasDisplayedJobs = allJobs.length > 0;
  if (!difference) {
    if (!allJobs.length) renderResults();
  } else if (!isFirstScan && hasDisplayedJobs && difference.changed) {
    queueFeedUpdate(deduped, checkedFeeds, difference.added);
    if (profile && difference.added?.length) {
      const sRankDrop = difference.added
        .filter(j => !isTalentPool(j) && !deadJobIds.has(j.id))
        .map(j => ({ job: j, pct: getGateRating(analyzeJobFit(j, profile), true).percent || 0 }))
        .sort((a, b) => b.pct - a.pct)
        .find(x => x.pct >= 80);
      if (sRankDrop) {
        triggerSystemAlert(
          'S-RANK GATE BREAK',
          `${sRankDrop.pct}% Match · ${sRankDrop.job.title} @ ${sRankDrop.job.company || 'Employer'}`,
          'S-RANK ALERT'
        );
        showToast(`⚡ S-Rank Gate (${sRankDrop.pct}%): ${sRankDrop.job.title}`, () => {
          feedUpdateButton?.click();
          viewListing(sRankDrop.job);
        });
      }
    }
    if (!currentMatches.length) renderResults();
  } else {
    queuedFeedUpdate = undefined;
    feedUpdateButton.hidden = true;
    await applyFeedSnapshot(deduped, checkedFeeds, { redraw: true });
  }
}

byId('paste-job').addEventListener('click', () => {
  byId('manual-status').textContent = '';
  pasteDialog.showModal();
});
byId('close-paste').addEventListener('click', () => pasteDialog.close());
pasteDialog.addEventListener('click', event => {
  if (event.target === pasteDialog) pasteDialog.close();
});

byId('manual-auto-extract')?.addEventListener('click', () => {
  const descField = manual.querySelector('[name="description"]');
  const parsed = autoParsePastedPosting(descField?.value || '');
  const titleField = manual.querySelector('[name="title"]');
  const coField = manual.querySelector('[name="company"]');
  const locField = manual.querySelector('[name="location"]');
  const urlField = manual.querySelector('[name="url"]');
  let filled = 0;
  if (parsed.title && titleField && !titleField.value.trim()) { titleField.value = parsed.title; filled++; }
  if (parsed.company && coField && !coField.value.trim()) { coField.value = parsed.company; filled++; }
  if (parsed.location && locField && !locField.value.trim()) { locField.value = parsed.location; filled++; }
  if (parsed.url && urlField && !urlField.value.trim()) { urlField.value = parsed.url; filled++; }
  byId('manual-status').textContent = filled
    ? `Auto-extracted ${filled} field${filled === 1 ? '' : 's'} from your pasted text ✓`
    : 'Paste raw job text into Description first (empty fields will auto-fill).';
});

manual.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(manual);
  const cleanLine = (field, max) =>
    String(data.get(field) || '')
      .replace(/[\u0000-\u001F\u007F<>]/g, '')
      .trim()
      .slice(0, max);
  const cleanDesc = String(data.get('description') || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 30000);
  const rawUrl = String(data.get('url') || '').trim();
  const url = externalUrl(rawUrl);
  const title = cleanLine('title', 160);
  const company = cleanLine('company', 120);
  const locationVal = cleanLine('location', 120);

  for (const el of manual.querySelectorAll('.sl-field-invalid')) el.classList.remove('sl-field-invalid');
  if (title.length < 2 || company.length < 2 || cleanDesc.length < 20 || (rawUrl && !url)) {
    const badName = title.length < 2 ? 'title' : company.length < 2 ? 'company' : cleanDesc.length < 20 ? 'description' : 'url';
    const badEl = manual.querySelector(`[name="${badName}"]`);
    if (badEl) {
      void badEl.offsetWidth;
      badEl.classList.add('sl-field-invalid');
      badEl.focus();
    }
    byId('manual-status').textContent = '[ ! ] SYSTEM VALIDATION · Enter a valid title (2+ chars), company (2+ chars), description (20+ chars), and HTTP/HTTPS link.';
    return;
  }
  const savedJob = url && tracker.list().find(entry => entry.job?.url === url && entry.job.source === 'Pasted posting');
  const job = {
    id: savedJob?.job.id || 'pasted:' + crypto.randomUUID(),
    title,
    company,
    location: locationVal || 'Location not listed',
    description: cleanDesc,
    url,
    source: 'Pasted posting',
  };
  if (!tracker.isSaved(job) && !tracker.save(job)) {
    byId('manual-status').textContent = 'Browser storage unavailable. Preview opened without saving.';
  }
  viewListing(tracker.isSaved(job) && savedJob ? savedJob.job : job);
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
byId('filters').addEventListener('change', event => {
  if (event.target === role || event.target === excludeInput || event.target === watchlistInput) return;
  clearTimeout(filtersTimer);
  resetResults({ sync: true });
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

if (jumpTopBtn && results) {
  const syncJumpTop = () => {
    const paneTop = results.getBoundingClientRect().top;
    jumpTopBtn.hidden = (results.scrollTop < 320 && paneTop > -220) || activePageName !== 'jobs';
  };
  results.addEventListener('scroll', syncJumpTop, { passive: true });
  window.addEventListener('scroll', syncJumpTop, { passive: true });
  jumpTopBtn.addEventListener('click', () => {
    results.scrollTo({ top: 0, behavior: 'smooth' });
    byId('live-jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

async function retryFailedFeeds() {
  if (loading) return;
  const failedList = feeds.filter(f => (feedHealth[f.url]?.fails || 0) > 0);
  if (!failedList.length) {
    showToast('All employer feeds are healthy ✓');
    return;
  }
  for (const f of failedList) feedHealth[f.url] = { fails: 0, lastFailAt: 0 };
  writeLocal(feedHealthKey, feedHealth);
  showToast(`Retrying ${failedList.length} failed sources…`);
  await refreshJobs();
  if (byId('sl-feed-health-dialog')?.open) openFeedHealthDialog();
}

function openFeedHealthDialog() {
  const dlg = byId('sl-feed-health-dialog');
  if (!dlg) return;
  const healthy = [];
  const failed = [];
  for (const feed of feeds) {
    const h = feedHealth[feed.url] || feedHealth[feed.name];
    const count = cachedFeeds.get(feed.url)?.length || 0;
    if (h?.fails > 0) failed.push({ feed, fails: h.fails, lastFailAt: h.lastFailAt });
    else if (cachedFeeds.has(feed.url)) healthy.push({ feed, count });
  }
  const head = element('div', '', 'fj-compare-head');
  const retryBtn = button(`↻ Retry Failed (${failed.length})`, () => retryFailedFeeds(), 'primary');
  retryBtn.disabled = failed.length === 0 || loading;
  const headActs = element('div', '', 'actions');
  headActs.append(retryBtn, button('✕ Close', () => dlg.close(), 'sl-close-btn'));
  const headWrap = element('div', '');
  const kicker = element('div', '', 'sl-modal-kicker');
  const diamond = element('span', '', 'sl-diamond');
  diamond.setAttribute('aria-hidden', 'true');
  diamond.append(element('span', '⚡'));
  kicker.append(diamond, element('span', 'SYSTEM TELEMETRY · ATS NETWORK'));
  headWrap.append(kicker, element('h3', `Live Feed Health · ${healthy.length}/${feeds.length} Employer ATS Synced`));
  head.append(headWrap, headActs);
  if (!dlg.dataset.backdropBound) {
    dlg.dataset.backdropBound = '1';
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  }

  const body = element('div', '', 'sl-feed-health-body');
  const summaryRow = element('div', '', 'job-tags');
  summaryRow.append(
    element('span', `✓ ${healthy.length} Healthy ATS`, 'job-tag match'),
    element('span', `⚠ ${failed.length} Failed / Timed out`, failed.length ? 'job-tag warn' : 'job-tag'),
    element('span', `🌍 ${remoteBoardNames.length} Remote Aggregators`, 'job-tag')
  );
  body.append(summaryRow);

  // #5 Custom Employer ATS Tracker
  const customSec = element('section', '', 'sl-feed-health-sec fj-custom-ats-sec');
  customSec.append(element('h4', '+ Track Custom Company ATS Board (Greenhouse, Lever, Ashby, Workable)'));
  const customForm = element('div', '', 'fj-custom-ats-form');
  const platSel = document.createElement('select');
  for (const [val, lbl] of [['greenhouse', 'Greenhouse'], ['lever', 'Lever'], ['ashby', 'Ashby'], ['workable', 'Workable']]) {
    const o = document.createElement('option');
    o.value = val;
    o.textContent = lbl;
    platSel.append(o);
  }
  const slugIn = document.createElement('input');
  slugIn.type = 'text';
  slugIn.placeholder = 'Board slug or URL (e.g. linear, figma, canva)';
  slugIn.maxLength = 120;
  const addBoardBtn = button('+ Track ATS', async () => {
    const entry = buildCustomAtsFeed(platSel.value, slugIn.value);
    if (!entry) { showToast('Enter a valid company ATS slug'); return; }
    if (feeds.some(f => f.url === entry.url)) { showToast(`${entry.name} is already tracked`); return; }
    addBoardBtn.disabled = true;
    addBoardBtn.textContent = 'Checking…';
    try {
      const items = await loadFeed(entry);
      cachedFeeds.set(entry.url, items);
      feedHealth[entry.url] = { fails: 0, lastFailAt: 0 };
      feeds.unshift(entry);
      customAtsFeeds.unshift(entry);
      writeLocal(customAtsKey, customAtsFeeds);
      const dedupedNow = dedupeJobs([...cachedFeeds.values()].flat());
      await applyFeedSnapshot(dedupedNow, new Set([entry.url]), { redraw: true });
      showToast(`Added ${entry.name} (${items.length} live roles) ✓`);
      openFeedHealthDialog();
    } catch {
      showToast(`Could not reach ${platSel.value} board "${slugIn.value.trim()}". Check the slug.`);
      addBoardBtn.disabled = false;
      addBoardBtn.textContent = '+ Track ATS';
    }
  }, 'primary');
  customForm.append(platSel, slugIn, addBoardBtn);
  customSec.append(customForm);
  if (customAtsFeeds.length) {
    const customChips = element('div', '', 'sl-feed-health-grid');
    for (const cf of customAtsFeeds) {
      const chip = element('span', '', 'saved-chip');
      chip.append(
        element('span', `★ ${cf.name} (${cf.kind})`),
        button('×', () => {
          customAtsFeeds = customAtsFeeds.filter(x => x.url !== cf.url);
          writeLocal(customAtsKey, customAtsFeeds);
          const idx = feeds.findIndex(x => x.url === cf.url);
          if (idx >= 0) feeds.splice(idx, 1);
          cachedFeeds.delete(cf.url);
          openFeedHealthDialog();
        })
      );
      customChips.append(chip);
    }
    customSec.append(customChips);
  }
  body.append(customSec);

  if (failed.length) {
    const failSec = element('section', '', 'sl-feed-health-sec');
    failSec.append(element('h4', `Failed or Timed-Out Feeds (${failed.length})`));
    const ul = element('div', '', 'sl-feed-health-grid');
    for (const item of failed.slice(0, 80)) {
      ul.append(element('span', `✕ ${item.feed.name} (${item.fails}x)`, 'job-tag warn'));
    }
    failSec.append(ul);
    body.append(failSec);
  }

  const okSec = element('section', '', 'sl-feed-health-sec');
  okSec.append(element('h4', `Top Active Employer Feeds (${healthy.length})`));
  const okGrid = element('div', '', 'sl-feed-health-grid');
  for (const item of healthy.sort((a, b) => b.count - a.count).slice(0, 60)) {
    okGrid.append(element('span', `✓ ${item.feed.name} (${item.count})`, 'job-tag'));
  }
  okSec.append(okGrid);
  body.append(okSec);

  dlg.replaceChildren(head, body);
  if (!dlg.open) dlg.showModal();
}

byId('feed-health-btn')?.addEventListener('click', openFeedHealthDialog);
byId('feed-status')?.addEventListener('click', openFeedHealthDialog);

function openPrepDialog(job, { focusBoss = false } = {}) {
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
    bulletSec.append(element('p', 'Upload your résumé first to get bullet rewrite suggestions.'));
  } else if (!enhancements.length) {
    bulletSec.append(element('p', 'Your résumé bullets already use strong action verbs and measurable details!'));
  } else {
    for (const item of enhancements) {
      const card = element('div', '', 'prep-card');
      const applyBtn = button('Apply to my résumé', () => {
        resumeText = resumeText.replace(item.original, item.enhanced);
        resumeDraft = resumeText;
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
      const { xpGain, goldGain, vm } = grantScaledReward({ bonusXp: 2, bonusGold: 4 });
      soloState.bossClears = (soloState.bossClears || 0) + 1;
      saveSoloState({ sync: true });
      tracker.refreshIdentity?.();
      spawnXpPopup(vm.status === 'PENALTY' ? '⚠ PENALTY: REWARD FROZEN' : `🏆 BOSS CLEARED · +${xpGain} XP · +${goldGain} G`, { gold: xpGain > 0 });
      triggerShockwave('#fbbf24');
    },
  });
  mountBossArenaExtras(body, {
    job,
    onDealBossHit: label => bossCtrl?.dealHit(label || 'COMBO STRIKE!'),
  });
  const aiPrepBtn = prepDialog.querySelector('.prep-ai-btn');
  if (aiPrepBtn) {
    aiPrepBtn.onclick = async () => {
      let apiKey = '';
      try { apiKey = (localStorage.getItem('job-radar-gemini-key') || '').trim(); } catch {}
      const vaultReady = Boolean(account?.hasServerAiKey?.());
      if (!apiKey && !vaultReady) {
        const entered = await slPrompt({
          tag: 'AI INTERVIEW PREP · ENCRYPTED GEMINI VAULT',
          title: 'Connect Gemini API Key',
          message: 'Paste your Gemini API key to generate tailored interview questions & STAR answers.',
          detail: 'Encrypted with AES-256-GCM in your server vault when signed in (never exposed in URLs or cloud snapshots).',
          linkHref: 'https://aistudio.google.com/apikey',
          linkText: '✦ Get a free key at Google AI Studio ↗',
          placeholder: 'AIzaSy… (hidden & encrypted)',
          secret: true,
          confirmText: '⚡ Save & Generate',
          cancelText: 'Cancel',
          tone: 'system',
        });
        if (!entered) return;
        const cleanedKey = entered.trim().replace(/^["']|["']$/g, '');
        if (!cleanedKey) return;
        let deviceOnly = false;
        try { deviceOnly = localStorage.getItem('gatework-device-only-gemini') === '1'; } catch {}
        if (account?.isSignedIn?.() && !deviceOnly) {
          const saveRes = await fetch('/api/polish', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'save-key', apiKey: cleanedKey }),
          }).catch(() => null);
          const saveData = await saveRes?.json?.().catch(() => null);
          if (saveRes?.ok && saveData?.ok) {
            account.setHasVaultAiKey?.(true);
            try { localStorage.removeItem('job-radar-gemini-key'); } catch {}
            apiKey = '';
          } else {
            apiKey = cleanedKey;
          }
        } else {
          apiKey = cleanedKey;
          try { localStorage.setItem('job-radar-gemini-key', apiKey); } catch {}
        }
      }
      const orig = aiPrepBtn.textContent;
      aiPrepBtn.disabled = true;
      aiPrepBtn.textContent = 'Generating…';
      try {
        const prompt = `Generate 4 role-specific interview questions and short STAR sample answers for this candidate based strictly on their résumé and the job posting. Never invent fake jobs or metrics. Format each as:\n[Category] Question?\nAnswer: ...\n\nJob: ${job.title} at ${job.company}\nDescription: ${(job.description || '').slice(0, 1800)}\n\nRésumé:\n${resumeText.slice(0, 3500)}`;
        const res = await fetch('/api/polish', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(apiKey ? { prompt, apiKey, saveToVault: false } : { prompt }),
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
  if (focusBoss) {
    setTimeout(() => {
      prepDialog.querySelector('.sl-boss-arena')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }
}

window.addEventListener('focus', () => {
  if (!pendingApplyJob) return;
  const targetJob = pendingApplyJob;
  const banner = (selectedJob?.id === targetJob.id && byId('apply-return-banner')) || byId('global-apply-return-banner');
  if (!banner) return;
  banner.hidden = false;
  banner.replaceChildren(
    element('span', `Did you submit your application to ${targetJob.title} @ ${targetJob.company}?`),
    button('✓ Yes, Mark Applied (+XP)', () => {
      const applied = tracker.markApplied(targetJob);
      if (applied) {
        jobHunt?.remember?.(targetJob);
        awardAppliedJobRewards(targetJob);
      }
      pendingApplyJob = null;
      banner.hidden = true;
      updateSaveButton();
      renderResults();
    }, 'primary'),
    button('✨ Open Forge', () => {
      pendingApplyJob = null;
      banner.hidden = true;
      application.open(targetJob);
    }),
    button('Just Browsing', () => {
      pendingApplyJob = null;
      banner.hidden = true;
    })
  );
});

applyAccent(currentAccent, { silent: true });
if (['jobs', 'pipeline', 'boards'].includes(initialHash)) setActivePage(initialHash, { fromHistory: true });

updatePipelineStats();
updateResumeMeta();
renderResumeProfiles();
renderResumeVault();
renderSavedSearches();
renderFeedHealth();
refreshJobs();

function addSessionXp(delta) {
  sessionXpEarned += delta;
  const el = byId('sl-session-xp');
  if (el) el.textContent = `SESSION: +${sessionXpEarned} XP`;
}

// Hunter Class Selector (Free switching for guests; binds once signed in)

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
          <span class="sl-class-card-head">${renderClassArtHtml(cls, { size: 'lg', preferHero: true })}<span>${cls}</span></span>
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
  const evolveReplayBtn = byId('sl-evolve-replay-btn');
  if (evolveReplayBtn) {
    evolveReplayBtn.hidden = five.stage < 2;
  }

  // 5-Stage Evolution Path Ribbon (zero spoilers for locked stages, real painted portraits for all unlocked stages!)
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
        const unlockedArt = st.n <= five.stage
          ? renderClassArtHtml(st.name, {
              size: 'sm',
              preferHero: true,
              baseClass: five.baseClass,
              stage: st.n,
              stage2Stat: h.stage2Stat || 'INT',
              stage3Stat: st.n === 3 ? (h.stage3Stat || '') : '',
            })
          : '';
        el.innerHTML = `<small>${st.tag}</small><b class="gw-pill-with-art">${unlockedArt}<span>${st.name}</span></b>`;
        return el;
      })
    );
  }

  if (evolveStatusEl) {
    const activeArt = renderClassArtHtml(vis.name, {
      size: 'md',
      preferHero: true,
      baseClass: five.baseClass,
      stage: five.stage,
      stage2Stat: five.history?.stage2Stat || 'INT',
      stage3Stat: five.history?.stage3Stat || '',
      primaryColor: vis.color,
    });
    if (five.stage >= 5) {
      evolveStatusEl.innerHTML = `<div class="sl-evo-banner is-mythic"><strong class="gw-card-title-with-art">${activeArt}<span>${vis.name}</span></strong><span>All 5 Evolution Stages complete! Path: ${five.baseClass} ▸ ${five.history.stage2 || '—'} ▸ ${five.history.stage3 || '—'} (${five.history.stage3Combo || 'COMBO'}) ▸ ${five.history.stage4 || '—'} ▸ ${vis.name}.</span></div>`;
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
      evolveStatusEl.innerHTML = `<div class="sl-evo-banner${five.nextReady ? ' is-done' : ''}"><strong class="gw-card-title-with-art">${activeArt}<span>ACTIVE (${vis.stageShort}): ${vis.name}</span></strong><span>${bannerCopy}</span><div class="sl-evo-xp-bar"><div style="width:${pct}%"></div></div></div>`;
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
      <div class="sl-class-card-head">${renderClassArtHtml(vis.name, { size: 'lg', preferHero: true, baseClass: five.baseClass, stage: 5, primaryColor: vis.color })}<span>${vis.name}</span></div>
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

function launchConstellationTree() {
  openEvolutionTreePreviewModal({
    currentClass: tracker?.getHunterClass?.() || 'ASSASSIN',
    onPreviewCutscene: node => {
      const stageNum = Math.max(2, Number(node?.stage) || 2);
      const bCls = node?.baseClass || 'ASSASSIN';
      const st2 = node?.s2Stat || 'INT';
      const s2Hit = (CLASS_EVOLUTIONS[bCls] || []).find(x => x.stat === st2);
      const prevPreviewCls = stageNum === 2
        ? bCls
        : stageNum === 3
          ? (s2Hit?.target || bCls)
          : stageNum === 4
            ? (s2Hit?.target || bCls)
            : (MYTHIC_EVOLUTIONS[s2Hit?.target] ? s2Hit.target : bCls);
      playAwakeningCutscene({
        stage: stageNum >= 5 ? 'lv50' : 'lv20',
        stageNum,
        baseClass: bCls,
        previousClass: prevPreviewCls,
        targetClass: node?.name || 'SHADOW MONARCH',
        stat: node?.s3Stat ? `${node.s2Stat}×${node.s3Stat}` : (node?.s2Stat || 'MANA'),
        surgeLabel: node?.surge || 'AWAKENED SURGE',
        mythicForm: stageNum >= 5 ? { name: node?.name, color: node?.color || '#fbbf24' } : null,
        audio: soloAudio,
        onComplete: () => {
          node?.reopenTree?.();
        },
      });
    },
  });
}

byId('sl-evolve-close')?.addEventListener('click', () => evolveDialog?.close());
byId('sl-evolve-tree-btn')?.addEventListener('click', () => {
  evolveDialog?.close();
  playSystemChime('unfold');
  launchConstellationTree();
});
byId('sl-evolve-replay-btn')?.addEventListener('click', () => {
  const evo = tracker.getEvolutionPayload?.();
  const five = evo?.fiveStage;
  const vis = evo?.stageVis;
  if (!five || !vis || five.stage < 2) return;
  const h = five.history || {};
  const prevMap = {
    2: five.baseClass,
    3: h.stage2 || five.baseClass,
    4: h.stage3 || h.stage2 || five.baseClass,
    5: h.stage4 || h.stage3 || five.baseClass,
  };
  evolveDialog?.close();
  playAwakeningCutscene({
    stage: five.stage >= 5 ? 'lv50' : 'lv20',
    stageNum: five.stage,
    baseClass: five.baseClass,
    previousClass: prevMap[five.stage] || five.baseClass,
    targetClass: vis.name,
    stat: h.stage3Combo || h.stage2Stat || 'MANA',
    surgeLabel: vis.surgeLabel || 'SOVEREIGN RESONANCE',
    mythicForm: five.stage >= 5 ? { name: vis.name, color: vis.color || '#fbbf24' } : null,
    audio: soloAudio,
    onComplete: () => openEvolveDialog(tracker.getEvolutionPayload?.()),
  });
});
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
  const prevHunterClass = tracker.getHunterClass?.() || 'ASSASSIN';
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
      stageNum: res.stage,
      baseClass: res.baseClass,
      previousClass: prevHunterClass,
      targetClass: chosen.name,
      stat: chosen.comboTag || chosen.stat || 'MANA',
      surgeLabel: chosen.surgeLabel || '',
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
  if (hudMenu?.open && !hudMenu.contains(e.target) && !e.target?.closest?.('[data-mobile-nav="modules"]')) {
    hudMenu.open = false;
  }
});

// 3D Holographic Hunter License Card Modal & Shareable Public Hunter Dossier (#1 & #9)

async function exportLicensePng(data) {
  if (!data) return;
  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 500;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const accent = data.color || '#38bdf8';
  const gb = getActiveGearBonuses();
  const equipped = data.equippedGear || gb.equipped || {};
  const setBonus = computeGearBonuses(equipped, data.hunterClass || data.baseClass || 'ASSASSIN')?.setBonus;
  const rankObj = RANKS.find(r => r.grade === (data.grade || 'E')) || RANKS[0];

  const [crestImg, rankImg, wpnImg, armImg, accImg] = await Promise.all([
    resolveClassCanvasImage(data.hunterClass || data.baseClass || 'ASSASSIN', {
      baseClass: data.baseClass,
      stage: data.classStage || 1,
      primaryColor: accent,
    }),
    loadCanvasArtImage(rankObj?.icon || ''),
    resolveItemCanvasImage(equipped.weapon || ''),
    resolveItemCanvasImage(equipped.armor || ''),
    resolveItemCanvasImage(equipped.accessory || ''),
  ]);

  const bg = ctx.createLinearGradient(0, 0, 880, 500);
  bg.addColorStop(0, '#071226');
  bg.addColorStop(0.55, '#091731');
  bg.addColorStop(1, '#020612');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 880, 500);

  const aura = ctx.createRadialGradient(104, 152, 12, 104, 152, 240);
  aura.addColorStop(0, `${accent}36`);
  aura.addColorStop(1, 'transparent');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, 880, 500);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
  ctx.lineWidth = 1;
  for (let x = 24; x < 860; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 480); ctx.stroke();
  }
  for (let y = 24; y < 480; y += 36) {
    ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(860, y); ctx.stroke();
  }

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 844, 464);

  const rail = ctx.createLinearGradient(90, 0, 790, 0);
  rail.addColorStop(0, 'transparent');
  rail.addColorStop(0.5, accent);
  rail.addColorStop(1, 'transparent');
  ctx.fillStyle = rail;
  ctx.fillRect(90, 17, 700, 4);
  ctx.fillRect(90, 479, 700, 4);

  ctx.fillStyle = accent;
  ctx.font = '700 17px monospace';
  ctx.fillText('HUNTERS ASSOCIATION · GATEWORK', 48, 60);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#93c5fd';
  ctx.fillText(data.publicHunterId ? `ID #${data.publicHunterId}` : 'GUEST PREVIEW', 832, 60);
  ctx.textAlign = 'left';

  // Painted Class / Mythic Crest + Full-Color Rank Medallion
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect?.(48, 92, 108, 108, 16);
  if (!ctx.roundRect) ctx.rect(48, 92, 108, 108);
  ctx.fillStyle = 'rgba(8, 18, 42, 0.9)';
  ctx.fill();
  if (crestImg) {
    ctx.save();
    ctx.clip();
    ctx.drawImage(crestImg, 48, 92, 108, 108);
    ctx.restore();
  } else {
    ctx.fillStyle = accent;
    ctx.font = '800 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(data.grade || 'E').slice(0, 3), 102, 160);
    ctx.textAlign = 'left';
  }
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect?.(48, 92, 108, 108, 16);
  if (!ctx.roundRect) ctx.rect(48, 92, 108, 108);
  ctx.stroke();

  if (rankImg) {
    ctx.drawImage(rankImg, 122, 166, 42, 42);
  } else {
    ctx.fillStyle = '#071124';
    ctx.fillRect(120, 170, 42, 28);
    ctx.strokeStyle = accent;
    ctx.strokeRect(120, 170, 42, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(data.grade || 'E').slice(0, 3), 141, 189);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 32px sans-serif';
  ctx.fillText(String(data.name || 'HUNTER').slice(0, 20), 178, 128);
  ctx.fillStyle = accent;
  ctx.font = '700 20px sans-serif';
  ctx.fillText(String(data.title || 'Hunter').slice(0, 34), 178, 160);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 15px monospace';
  ctx.fillText(`GUILD: ${String(data.guild || 'SOLO HUNTER').slice(0, 18)} · CLASS: ${String(data.hunterClass || 'ASSASSIN').slice(0, 22)}`, 178, 192);

  // Equipped Arsenal Icons (Top-Right Showcase)
  const slotImgs = [wpnImg, armImg, accImg];
  slotImgs.forEach((img, idx) => {
    const sx = 648 + idx * 64;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect?.(sx, 98, 56, 56, 10);
    if (!ctx.roundRect) ctx.rect(sx, 98, 56, 56);
    ctx.fill();
    if (img) {
      ctx.save();
      ctx.clip();
      ctx.drawImage(img, sx, 98, 56, 56);
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.font = '700 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(['WPN', 'ARM', 'REL'][idx], sx + 28, 130);
      ctx.textAlign = 'left';
    }
    ctx.strokeStyle = img ? 'rgba(251, 191, 36, 0.72)' : 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(sx, 98, 56, 56);
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = setBonus?.active ? '#fbbf24' : '#94a3b8';
  ctx.font = '700 12px monospace';
  ctx.fillText(
    setBonus?.active ? `[3/3] ${String(setBonus.name || 'REGALIA SET').toUpperCase().slice(0, 26)}` : `ARSENAL ${setBonus?.pieces || 0}/3 EQUIPPED`,
    832,
    176
  );
  ctx.textAlign = 'left';

  const stats = Array.isArray(data.stats) ? data.stats : [];
  stats.forEach(([k, v], idx) => {
    const x = 48 + idx * 161;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.fillRect(x, 238, 148, 98);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, 238, 148, 98);
    ctx.fillStyle = accent;
    ctx.fillRect(x, 238, 148, 3);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 15px monospace';
    ctx.fillText(k, x + 16, 270);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px sans-serif';
    ctx.fillText(String(v), x + 16, 316);
  });

  // Mana Verification Strip
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(48, 354, 784, 28);
  ctx.fillStyle = accent;
  for (let bx = 58; bx < 520; bx += 8) {
    const w = (bx * 7) % 5 === 0 ? 4 : 2;
    ctx.fillRect(bx, 360, w, 16);
  }
  ctx.fillStyle = '#93c5fd';
  ctx.font = '700 12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('MANA SIGNATURE VERIFIED · GATEWORK REGISTRY', 820, 373);
  ctx.textAlign = 'left';

  const eqTitle = data.equippedTitle ?? soloState?.equippedTitle ?? '';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 17px monospace';
  const titleSuffix = eqTitle ? ` · TITLE: ${eqTitle}` : '';
  ctx.fillText(`LV.${data.level} · ${Number(data.xp || 0).toLocaleString()} XP · STREAK ${data.streak || 0}D${titleSuffix}`.slice(0, 66), 48, 418);
  ctx.fillStyle = accent;
  ctx.font = '700 15px monospace';
  const sealId = data.publicHunterId ? ` · VERIFIED #${data.publicHunterId}` : '';
  const sealText = `${data.bound ? 'ACCOUNT BOUND' : 'PUBLIC DOSSIER'} · ${data.rosterTitle || 'ROSTER'}: ${data.activeUnits ?? 0}${sealId}`;
  ctx.fillText(sealText, 48, 450);

  const link = document.createElement('a');
  const slug = String(data.name || 'hunter').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = canvas.toDataURL('image/png');
  link.download = `gatework-license-${slug || 'hunter'}.png`;
  link.click();
}

function encodePublicDossier(data) {
  if (!data) return '';
  try {
    const eq = data.equippedGear || getActiveGearBonuses().equipped || {};
    const payload = {
      v: 1,
      n: String(data.name || data.callsign || 'HUNTER').slice(0, 28),
      id: String(data.publicHunterId || '').slice(0, 16),
      cls: String(data.hunterClass || 'ASSASSIN').slice(0, 48),
      base: String(data.baseClass || getBaseClass(data.hunterClass || 'ASSASSIN')).slice(0, 20),
      stg: Math.max(1, Math.min(5, Number(data.classStage) || 1)),
      grd: String(data.grade || data.rankGrade || 'E').slice(0, 6),
      ttl: String(data.title || 'Hunter').slice(0, 44),
      eqt: String(data.equippedTitle ?? soloState?.equippedTitle ?? '').slice(0, 44),
      lv: Math.max(1, Number(data.level) || 1),
      xp: Math.max(0, Number(data.xp) || 0),
      str: Math.max(0, Number(data.streak) || 0),
      gld: String(data.guild || 'SOLO HUNTER').slice(0, 32),
      col: String(data.color || '#38bdf8').slice(0, 16),
      flr: Math.max(0, Number(data.towerFloor ?? soloState?.towerHighestFloor) || 0),
      bst: Math.max(0, Number(data.bossClears ?? soloState?.bossClears) || 0),
      gear: [eq.weapon || '', eq.armor || '', eq.accessory || ''],
      st: Array.isArray(data.stats) ? data.stats.slice(0, 5) : [],
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  } catch {
    return '';
  }
}

function decodePublicDossier(token) {
  try {
    const clean = String(token || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    if (!clean) return null;
    const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || typeof obj !== 'object') return null;
    return {
      name: String(obj.n || 'HUNTER').slice(0, 28),
      publicHunterId: String(obj.id || '').slice(0, 16),
      hunterClass: String(obj.cls || 'ASSASSIN').slice(0, 48),
      baseClass: String(obj.base || getBaseClass(obj.cls || 'ASSASSIN')).slice(0, 20),
      classStage: Math.max(1, Math.min(5, Number(obj.stg) || 1)),
      grade: String(obj.grd || 'E').slice(0, 6),
      title: String(obj.ttl || 'Hunter').slice(0, 44),
      equippedTitle: String(obj.eqt || '').slice(0, 44),
      level: Math.max(1, Number(obj.lv) || 1),
      xp: Math.max(0, Number(obj.xp) || 0),
      streak: Math.max(0, Number(obj.str) || 0),
      guild: String(obj.gld || 'SOLO HUNTER').slice(0, 32),
      color: /^#[0-9a-f]{3,8}$/i.test(obj.col || '') ? obj.col : '#38bdf8',
      towerFloor: Math.max(0, Number(obj.flr) || 0),
      bossClears: Math.max(0, Number(obj.bst) || 0),
      equippedGear: Array.isArray(obj.gear)
        ? { weapon: obj.gear[0] || '', armor: obj.gear[1] || '', accessory: obj.gear[2] || '' }
        : { weapon: '', armor: '', accessory: '' },
      stats: Array.isArray(obj.st) ? obj.st.slice(0, 5) : [],
      bound: Boolean(obj.id),
    };
  } catch {
    return null;
  }
}

function leaderboardRowToDossier(h) {
  if (!h) return null;
  const activeCls = h.mythicAscended && h.mythicName ? h.mythicName : h.hunterClass || 'ASSASSIN';
  const baseCls = getBaseClass(h.hunterClass || 'ASSASSIN');
  const prof = CLASS_PROFILES[baseCls] || {};
  const rankMeta = RANKS.find(r => r.grade === h.rankGrade) || RANKS[0];
  return {
    name: h.callsign || 'HUNTER',
    publicHunterId: h.publicHunterId || '',
    hunterClass: activeCls,
    baseClass: baseCls,
    classStage: h.classStage || (h.mythicAscended ? 5 : 1),
    grade: h.rankGrade || 'E',
    title: rankMeta?.title || `${h.rankGrade || 'E'}-Rank Hunter`,
    equippedTitle: h.equippedTitle || '',
    level: h.level || 1,
    xp: h.xp || 0,
    streak: h.streak || 0,
    guild: h.guild || 'SOLO HUNTER',
    color: h.mythicAscended ? '#fbbf24' : prof.color || '#38bdf8',
    towerFloor: h.towerFloor || 0,
    bossClears: h.bossClears || 0,
    equippedGear: h.equippedGear || { weapon: '', armor: '', accessory: '' },
    stats: [],
    bound: Boolean(h.publicHunterId),
  };
}

function buildPublicDossierUrl(data) {
  const token = encodePublicDossier(data);
  const origin = typeof location !== 'undefined' && location.origin && location.origin !== 'null'
    ? `${location.origin}${location.pathname || '/'}`
    : 'https://gatework-app.vercel.app/';
  const idPart = data?.publicHunterId ? `hunter=${encodeURIComponent(data.publicHunterId)}&` : '';
  return `${origin}?${idPart}dossier=${token}`;
}

function openPublicDossierModal(rawDossier) {
  if (!rawDossier) return;
  let dlg = byId('sl-dossier-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'sl-dossier-dialog';
    dlg.className = 'sl-system-modal sl-dossier-dialog';
    dlg.addEventListener('click', e => {
      if (e.target === dlg) dlg.close();
    });
    document.body.append(dlg);
  }
  const accent = rawDossier.color || '#38bdf8';
  dlg.style.setProperty('--dossier-accent', accent);
  const eq = rawDossier.equippedGear || { weapon: '', armor: '', accessory: '' };
  const gearCalc = computeGearBonuses(eq, rawDossier.hunterClass || rawDossier.baseClass || 'ASSASSIN');
  const setBonus = gearCalc?.setBonus;
  const rankObj = RANKS.find(r => r.grade === (rawDossier.grade || 'E')) || RANKS[0];
  const shareUrl = buildPublicDossierUrl(rawDossier);

  const shell = element('div', '', 'sl-dossier-shell');
  const head = element('header', '', 'sl-dossier-head');
  const kicker = element('div', '', 'sl-dossier-kicker');
  kicker.append(
    element('span', '◈ HUNTERS ASSOCIATION · PUBLIC DOSSIER', 'sl-dossier-tag'),
    element('span', rawDossier.publicHunterId ? `VERIFIED #${rawDossier.publicHunterId}` : 'PUBLIC SNAPSHOT', 'sl-dossier-id-pill')
  );
  const closeBtn = button('✕', () => dlg.close(), 'sl-close-btn');
  closeBtn.setAttribute('aria-label', 'Close Hunter Dossier');
  head.append(kicker, closeBtn);

  const hero = element('div', '', 'sl-dossier-hero');
  const crestWrap = element('div', '', 'sl-dossier-crest-wrap');
  crestWrap.innerHTML = renderClassArtHtml(rawDossier.hunterClass || rawDossier.baseClass || 'ASSASSIN', {
    size: 'fill',
    preferHero: true,
    baseClass: rawDossier.baseClass,
    stage: rawDossier.classStage || 1,
    primaryColor: accent,
  });
  const rankBadge = element('span', '', 'sl-dossier-rank-medallion');
  rankBadge.title = `${rawDossier.grade || 'E'}-Rank`;
  if (rankObj?.icon?.trim().startsWith('<svg')) {
    rankBadge.innerHTML = rankObj.icon;
  } else {
    rankBadge.textContent = rawDossier.grade || 'E';
  }
  crestWrap.append(rankBadge);

  const meta = element('div', '', 'sl-dossier-meta');
  const titleRow = element('div', '', 'sl-dossier-name-row');
  titleRow.append(
    element('h3', rawDossier.name || 'HUNTER'),
    element('span', `STAGE ${rawDossier.classStage || 1}`, 'sl-admin-pill is-mythic')
  );
  const subTitle = element('div', '', 'sl-dossier-subtitle');
  subTitle.textContent = rawDossier.title || 'Hunter';
  if (rawDossier.equippedTitle) {
    const medSpan = document.createElement('span');
    medSpan.className = 'sl-dossier-codex-title';
    medSpan.innerHTML = `${renderTitleMedallionHtml(rawDossier.equippedTitle, { size: 'xs' })}<span>${rawDossier.equippedTitle}</span>`;
    subTitle.append(document.createTextNode(' · '), medSpan);
  }
  const classLine = element(
    'p',
    `CLASS: ${rawDossier.hunterClass} · GUILD: ${rawDossier.guild || 'SOLO HUNTER'}`,
    'sl-dossier-class-line'
  );
  const pills = element('div', '', 'sl-dossier-pills');
  pills.append(
    element('span', `LV.${rawDossier.level} [${rawDossier.grade}-RANK]`, 'sl-admin-pill'),
    element('span', `${Number(rawDossier.xp || 0).toLocaleString()} XP`, 'sl-admin-pill'),
    element('span', `🔥 ${rawDossier.streak || 0}d Streak`, 'sl-admin-pill')
  );
  if (rawDossier.towerFloor) pills.append(element('span', `🏰 Demon Castle F-${rawDossier.towerFloor}`, 'sl-admin-pill'));
  if (rawDossier.bossClears) pills.append(element('span', `⚔ ${rawDossier.bossClears} Bosses`, 'sl-admin-pill'));
  meta.append(titleRow, subTitle, classLine, pills);
  hero.append(crestWrap, meta);

  // Equipped Arsenal Strip
  const arsenalSec = element('div', '', 'sl-dossier-arsenal');
  const arsenalHead = element('div', '', 'sl-dossier-arsenal-head');
  arsenalHead.append(
    element('strong', 'EQUIPPED HUNTER ARSENAL'),
    element(
      'span',
      setBonus?.active
        ? `👑 3/3 ${setBonus.name}${setBonus.hasMythicResonance ? ' · MYTHIC OVERDRIVE' : ''}`
        : `${setBonus?.pieces || 0}/3 Set Pieces`,
      `sl-dossier-set-chip${setBonus?.active ? ' is-active' : ''}`
    )
  );
  const slotGrid = element('div', '', 'sl-dossier-gear-grid');
  [
    ['weapon', 'WEAPON'],
    ['armor', 'ARMOR'],
    ['accessory', 'RELIC'],
  ].forEach(([slotKey, slotLabel]) => {
    const item = GEAR_BY_ID[eq[slotKey] || ''];
    const cell = element('div', '', `sl-dossier-gear-cell${item ? ' is-equipped' : ''}`);
    if (item) {
      const artWrap = element('div', '', 'sl-dossier-gear-art');
      artWrap.innerHTML = renderItemArtHtml(item.id, { size: 'md' });
      const textCol = element('div', '', 'sl-dossier-gear-info');
      textCol.append(
        element('small', `${slotLabel} · ${item.rarity || 'RARE'}`),
        element('strong', item.name)
      );
      cell.append(artWrap, textCol);
    } else {
      cell.append(
        element('div', '', 'sl-dossier-gear-info')
      );
      cell.firstChild.append(element('small', slotLabel), element('strong', '— Unslotted —'));
    }
    slotGrid.append(cell);
  });
  arsenalSec.append(arsenalHead, slotGrid);

  shell.append(head, hero, arsenalSec);

  if (Array.isArray(rawDossier.stats) && rawDossier.stats.length) {
    const stGrid = element('div', '', 'sl-dossier-stats-grid');
    rawDossier.stats.forEach(([k, v]) => {
      const box = element('div', '', 'sl-dossier-stat');
      box.append(element('span', k), element('strong', String(v)));
      stGrid.append(box);
    });
    shell.append(stGrid);
  }

  const privacyNote = element(
    'p',
    '🔒 Privacy-Verified Public Dossier — Only Hunter rank, class crest, stats, and equipped arsenal are encoded. Emails, résumés, and private job notes are never shared.',
    'sl-dossier-privacy'
  );

  const actions = element('footer', '', 'sl-dossier-actions');
  const copyLinkBtn = button('🔗 Copy Shareable Link', async () => {
    try {
      await navigator.clipboard?.writeText(shareUrl);
      playSystemChime('quest');
      showToast('🔗 Public Hunter Dossier URL copied to clipboard!');
    } catch {
      showToast(shareUrl);
    }
  }, 'primary');
  const pngBtn = button('🖼 Download PNG Card', async () => {
    await exportLicensePng(rawDossier);
    playSystemChime('reward');
    showToast('Downloaded Illustrated Hunter Dossier PNG');
  }, 'mini-pill');
  const closeFooterBtn = button('Close', () => dlg.close(), 'mini-pill');
  actions.append(copyLinkBtn, pngBtn, closeFooterBtn);
  shell.append(privacyNote, actions);

  dlg.replaceChildren(shell);
  playSystemChime('unfold');
  if (!dlg.open) dlg.showModal();
}

function openHunterLicense(profileData) {
  if (!licenseDialog) return;
  const data = profileData || tracker.getHunterProfile?.();
  if (!data) return;
  const signedIn = Boolean(account?.isSignedIn?.());
  const immediateId = signedIn && account?.getUser?.()?.id ? formatPublicHunterId(account.getUser().id) : null;
  const record = { ...data, publicHunterId: immediateId };
  lastLicenseData = record;
  byId('sl-lic-id').textContent = immediateId ? `ID #${immediateId}` : signedIn ? 'LOADING HUNTER ID…' : 'GUEST PREVIEW';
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
  const licCrestEl = byId('sl-lic-crest');
  if (licCrestEl) {
    licCrestEl.innerHTML = renderClassArtHtml(data.hunterClass || data.baseClass || 'ASSASSIN', {
      size: 'fill',
      preferHero: true,
      baseClass: data.baseClass,
      stage: data.classStage || 1,
      primaryColor: data.color || '#38bdf8',
    });
  }
  byId('sl-lic-name').textContent = data.name;
  byId('sl-lic-rank').textContent = soloState?.equippedTitle ? `${data.title} · 🏅 ${soloState.equippedTitle}` : data.title;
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
  const updateLicenseText = () => { lastLicenseText = `HUNTERS ASSOCIATION · GATEWORK LICENSE${record.publicHunterId ? ' #' + record.publicHunterId : ''}\nHUNTER: ${data.name} [${data.grade}] ${data.title}\nGUILD: ${data.guild} · CLASS: ${data.hunterClass}\nLV.${data.level} · ${data.xp} XP · ${data.stats.map(([k, v]) => `${k}:${v}`).join(' ')}\n${data.rosterTitle || 'ROSTER'}: ${data.activeUnits ?? 0} · ${data.bound ? 'ACCOUNT BOUND' : 'GUEST PREVIEW'}`; };
  const outputButtons = [byId('sl-lic-export'), byId('sl-lic-copy')].filter(Boolean);
  for (const button of outputButtons) button.disabled = signedIn && !immediateId;
  updateLicenseText();
  playSystemChime('quest');
  licenseDialog.showModal();
  if (signedIn) {
    fetch('/api/leaderboard?self=1', { cache: 'no-store', credentials: 'same-origin' })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (lastLicenseData === record && account?.isSignedIn?.() && /^[A-Z0-9-]{3,16}$/i.test(result?.currentUserHunterId || '')) {
          record.publicHunterId = result.currentUserHunterId;
        }
      })
      .catch(() => {})
      .finally(() => {
        if (lastLicenseData !== record) return;
        byId('sl-lic-id').textContent = record.publicHunterId ? 'ID #' + record.publicHunterId : 'HUNTER ID UNAVAILABLE';
        updateLicenseText();
        for (const button of outputButtons) button.disabled = !record.publicHunterId;
      });
  }
}

byId('sl-lic-export')?.addEventListener('click', async () => {
  if (!lastLicenseData) return;
  await exportLicensePng({
    ...lastLicenseData,
    equippedGear: getActiveGearBonuses().equipped,
    equippedTitle: soloState?.equippedTitle || '',
  });
  showToast('Downloaded Illustrated Hunter License PNG card');
});
byId('sl-lic-victory')?.addEventListener('click', async () => {
  const data = lastLicenseData || tracker.getHunterProfile?.();
  if (!data) return;
  const offer = tracker.list().find(e => e.status === 'Offer');
  await exportVictoryCardPng({
    profile: data,
    mythicForm: tracker.getMythicForm?.(),
    company: offer?.job?.company || data.guild,
    role: offer?.job?.title || '',
    frame: soloState.licenseFrame,
    equippedGear: getActiveGearBonuses().equipped,
  });
  playSystemChime('reward');
  showToast('Downloaded Illustrated "DUNGEON GATE CLEARED!" Victory Card PNG');
});
byId('sl-lic-share')?.addEventListener('click', async () => {
  const data = lastLicenseData || tracker.getHunterProfile?.();
  if (!data) return;
  const fullDossier = {
    ...data,
    equippedGear: getActiveGearBonuses().equipped,
    equippedTitle: soloState?.equippedTitle || '',
    towerFloor: soloState?.towerHighestFloor || 0,
    bossClears: soloState?.bossClears || 0,
  };
  const url = buildPublicDossierUrl(fullDossier);
  try {
    await navigator.clipboard?.writeText(url);
    showToast('🔗 Copied Shareable Hunter Dossier Link!');
  } catch {
    showToast('Opened Shareable Hunter Dossier');
  }
  licenseDialog?.close();
  openPublicDossierModal(fullDossier);
});

// 12-Tier Class Awakening Ladder & 7 Titles Inspector Modal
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

// FX Intensity Toggle (3-Tier: Max / Balanced / Calm)
function syncFxMode() {
  fxCalmMode = fxMode === 'calm';
  document.documentElement.dataset.fx = fxMode;
  if (fxMode !== 'max') {
    const c = byId('mana-canvas');
    c?.getContext?.('2d')?.clearRect(0, 0, c.width, c.height);
  }
  if (fxBtn) {
    fxBtn.setAttribute('aria-pressed', String(fxMode !== 'calm'));
    fxBtn.textContent = fxMode === 'max' ? '✦ FX: Max' : fxMode === 'balanced' ? '◈ FX: Balanced' : '○ FX: Calm';
  }
}
syncFxMode();
fxBtn?.addEventListener('click', () => {
  fxMode = fxMode === 'max' ? 'balanced' : fxMode === 'balanced' ? 'calm' : 'max';
  writeLocal('gatework-fx-mode', fxMode);
  syncFxMode();
  showToast(
    fxMode === 'max'
      ? 'Visual FX: Max Overdrive (particles, portals & mist)'
      : fxMode === 'balanced'
        ? 'Visual FX: Balanced (HUD glows on · background particles paused)'
        : 'Visual FX: Calm (animations paused)'
  );
});

// Raid Focus Mode (f)
focusToggleBtn?.addEventListener('click', () => {
  const active = document.body.classList.toggle('sl-focus-mode');
  focusToggleBtn.classList.toggle('is-active', active);
  focusToggleBtn.setAttribute('aria-pressed', String(active));
  focusToggleBtn.textContent = active ? '✕' : '⛶';
  focusToggleBtn.title = active ? 'Exit Focus Mode (f)' : 'Focus Mode (f)';
  if (active) byId('live-jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  playSystemChime('ping');
  showToast(active ? 'Focus Mode ON — Press F to exit' : 'Focus Mode OFF');
});

// Compact / Cozy Job List Density Toggle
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
  viewListing(picked);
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
    boardCategory = cat;
    filterJobBoards();
  });
});

// Topbar Scroll Progress Laser, Condenser & Live PHT Clock
window.addEventListener('scroll', () => {
  topbarEl?.classList.toggle('is-scrolled', window.scrollY > 18);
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
    { group: 'SYSTEM ACTIONS', label: '↻ Scan Employer Gates', hint: 'Refresh', run: () => byId('refresh-jobs')?.click() },
    { group: 'SYSTEM ACTIONS', label: sfxEnabled ? '🔇 Mute System HUD Sound Effects' : '🔊 Enable System HUD Sound Effects', hint: 'SFX', run: () => byId('sfx-toggle')?.click() },
    { group: 'SYSTEM ACTIONS', label: '🗣 System Voice · Japanese (Isekai Anime · 告/システム)', hint: 'JP Voice', run: () => { setVoiceMode('jp'); byId('sl-voice-toggle')?.setAttribute('aria-pressed', 'true'); if (byId('sl-voice-toggle')) byId('sl-voice-toggle').textContent = '🗣 Voice: JP'; announceSystemVoice('Japanese Isekai System Voice online.', { forceMode: 'jp' }); showToast('🗣 System Voice: JAPANESE (Isekai Anime)'); } },
    { group: 'SYSTEM ACTIONS', label: '🗣 System Voice · English (Hunter System Announcer)', hint: 'EN Voice', run: () => { setVoiceMode('en'); byId('sl-voice-toggle')?.setAttribute('aria-pressed', 'true'); if (byId('sl-voice-toggle')) byId('sl-voice-toggle').textContent = '🗣 Voice: EN'; announceSystemVoice('System Notification. English Hunter Voice online.', { forceMode: 'en' }); showToast('🗣 System Voice: ENGLISH (Hunter System)'); } },
    { group: 'SYSTEM ACTIONS', label: '🗣 System Voice · Mute / Turn Off', hint: 'Voice Off', run: () => { setVoiceMode('off'); byId('sl-voice-toggle')?.setAttribute('aria-pressed', 'false'); if (byId('sl-voice-toggle')) byId('sl-voice-toggle').textContent = '🗣 Voice: Off'; try { window.speechSynthesis?.cancel?.(); } catch {} showToast('🗣 System Voice Announcer OFF'); } },
    { group: 'SYSTEM ACTIONS', label: '🪪 Inspect 3D Hunter Association License', hint: 'L', run: () => openHunterLicense() },
    { group: 'SYSTEM ACTIONS', label: '🔮 Mana Measurement Crystal Orb (Re-Evaluation Test)', hint: 'Orb', run: () => openManaOrbDialog() },
    { group: 'SYSTEM ACTIONS', label: '🗡️ Hunter Arsenal · Class-Restricted Gear & Relics', hint: 'Gear', run: () => openGearDialog() },
    { group: 'SYSTEM ACTIONS', label: '⚡ Active Skills · Cast Hunter & Class Abilities', hint: 'Skills', run: () => openSkillsDialog() },
    { group: 'SYSTEM ACTIONS', label: '🔑 Dungeon Keys · Open Secret Instant Dungeon', hint: 'Keys', run: () => openVaultKeysDialog() },
    { group: 'SYSTEM ACTIONS', label: '🪙 Open System Shop & Hunter Gold Inventory', hint: 'Shop', run: () => openSystemShop() },
    { group: 'SYSTEM ACTIONS', label: '🏅 Hunter Titles Codex, Chronicle & 5-Stage Evolution Tree', hint: 'Titles', run: () => byId('sl-titles-btn')?.click() },
    { group: 'SYSTEM ACTIONS', label: '🏰 Demon Castle 100-Floor Career Tower', hint: 'Tower', run: () => byId('sl-tower-btn')?.click() },
    { group: 'SYSTEM ACTIONS', label: '🔨 Hunter Blacksmith · Rune Anvil & Gear +1..+5', hint: 'Anvil', run: () => byId('sl-anvil-btn')?.click() },
    { group: 'SYSTEM ACTIONS', label: '⚡ Rapid Flashcard Triage Deck (S/A/X/Z)', hint: 'Triage', run: () => byId('fj-triage-btn')?.click() },
    { group: 'SYSTEM ACTIONS', label: `${getClassPatrolMeta(hClass).icon} ${getClassPatrolMeta(hClass).patrolName} · Offline Recon Report`, hint: 'Patrol', run: () => byId('sl-patrol-btn')?.click() },
    { group: 'SYSTEM ACTIONS', label: '🌀 Cartenon Temple · Enter Double Dungeon 3-Commandments Trial', hint: 'Trial', run: () => launchCartenonTrial() },
    { group: 'SYSTEM ACTIONS', label: `${getClassDomainMeta(hClass).icon} Unleash ${getClassDomainMeta(hClass).ultimateName} (${soloState?.domainCharge || 0}% Charged)`, hint: 'Domain', run: () => unleashDomainExpansion() },
    { group: 'SYSTEM ACTIONS', label: '🩺 System Diagnostics, Storage Health & 5-Point Restore', hint: 'Health', run: () => byId('sl-diagnostics-btn')?.click() },
    { group: 'SYSTEM ACTIONS', label: '👁 Toggle Streamer / Share Privacy Blur Mode', hint: 'Blur', run: () => byId('sl-privacy-blur-btn')?.click() },
    { group: 'SYSTEM ACTIONS', label: '🏆 Open Hunters Association Global & Guild Leaderboard', hint: 'Ranks', run: () => openLeaderboardDialog() },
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
      hint: getGateRating(m.resumeMatch, Boolean(profile)).percent === null ? 'Gate' : `${getGateRating(m.resumeMatch, true).percent}% match`,
      run: () => {
        setActivePage('jobs');
        viewListing(m.job);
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
byId('sl-console-close')?.addEventListener('click', () => consoleDialog?.close());
consoleInput?.addEventListener('input', () => {
  consoleActiveIdx = 0;
  renderConsoleList();
});
consoleInput?.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    consoleDialog?.close();
    return;
  }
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
  announceSystemVoice(`${title}. ${sub}`);
  alertTimer = setTimeout(() => { el.hidden = true; }, 1750);
}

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
  const stageVis = tracker.getActiveStageVisual?.();
  const hClass = stageVis?.name || tracker.getHunterClass?.() || 'ASSASSIN';
  const rm = tracker.getActiveRosterMeta?.() || getClassRosterMeta(tracker.getHunterClass?.() || 'ASSASSIN');
  const mythic = tracker.getMythicForm?.();
  applyAccent(mythic ? 'amber' : rm.accent);
  activeSurgeColor = mythic?.color || rm.color || '#a855f7';
  manaSurgeUntil = Date.now() + (mythic ? 3400 : 2800);
  triggerShockwave(activeSurgeColor);
  setTimeout(() => triggerShockwave(mythic ? '#fbbf24' : '#38bdf8'), 180);
  const topQuest = currentMatches?.[0]?.job;
  if (topQuest) {
    viewListing(topQuest, false);
    byId('live-jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  triggerSystemAlert(
    mythic ? mythic.surgeTitle : rm.surgeTitle,
    topQuest ? `Locked onto top quest: ${topQuest.title}` : (mythic ? `${mythic.name} · LV.50 MYTHIC APEX` : rm.surgeSub),
    mythic ? 'MYTHIC SURGE' : `${hClass} SURGE`,
    { arise: true }
  );
  spawnXpPopup(mythic ? mythic.surgeLabel : rm.surgeLabel, { gold: Boolean(mythic) });
});

// Keybind Matrix Dialog (?)

// ===== Architect Admin Console & Experiment Lab (Server-Verified Admin Only) =====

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

function formatAdminLastOpened(iso, isOnlineNow = false) {
  if (!iso) return 'Last opened: Never';
  const d = new Date(iso);
  const ms = d.getTime();
  if (Number.isNaN(ms)) return 'Last opened: —';
  const phtStr = formatAdminDate(iso);
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (isOnlineNow || diffSec <= 300) {
    return `🟢 Online now · ${phtStr}`;
  }
  let rel = '';
  if (diffSec < 3600) rel = `${Math.max(1, Math.floor(diffSec / 60))}m ago`;
  else if (diffSec < 86400) rel = `${Math.floor(diffSec / 3600)}h ago`;
  else if (diffSec < 30 * 86400) rel = `${Math.floor(diffSec / 86400)}d ago`;
  return rel ? `Last opened: ${rel} (${phtStr})` : `Last opened: ${phtStr}`;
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
  const persistedBonus = Number(soloState?.bonusXp) || 0;
  const tempBonus = tracker.adminGetSandboxXp?.() || 0;
  const bonus = persistedBonus + tempBonus;
  const g = tracker.getGamification?.();
  const hClass = tracker.getHunterClass?.() || 'ASSASSIN';
  const mythic = tracker.getMythicForm?.();
  const lvl = g ? xpToLevel(g.xp) : 1;
  if (sandboxXpInput && document.activeElement !== sandboxXpInput) {
    sandboxXpInput.value = String(persistedBonus || tempBonus);
  }
  if (sandboxClassSelect && HUNTER_CLASSES.includes(hClass)) {
    sandboxClassSelect.value = hClass;
  }
  if (sandboxMythicToggle) {
    sandboxMythicToggle.checked = Boolean(mythic);
    sandboxMythicToggle.disabled = !isEvolvedClass(sandboxClassSelect?.value || hClass);
  }
  if (sandboxBannerEl) {
    sandboxBannerEl.textContent = `LIVE & SYNCED STATE: LV.${lvl} (${g?.xp ?? 0} Total XP · Synced Bonus: +${bonus} XP) · Class: ${mythic ? `${hClass} → 👑 ${mythic.name}` : hClass}`;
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
      const hid = u.publicHunterId || formatPublicHunterId(u.id);
      titleStrong.append(element('span', `#${hid}`, 'sl-hunter-id-tag'));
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
      const activeIso = u.lastActiveAt || u.lastLoginAt;
      const lastOpenedSpan = element(
        'span',
        formatAdminLastOpened(activeIso, Boolean(u.isOnlineNow)),
        u.isOnlineNow ? 'sl-admin-online-tag' : ''
      );
      const meta = element('div', '', 'sl-admin-user-meta');
      meta.append(
        element('span', `Quests: ${u.applicationsCount} (Saved ${sc.Saved || 0} · Applied ${sc.Applied || 0} · Interview ${sc.Interviewing || 0} · Offer ${sc.Offer || 0})`),
        element('span', `Résumé: ${u.hasResume ? `${u.resumeChars.toLocaleString()} chars` : 'None'}`),
        element('span', `Sessions: ${u.activeSessions}`),
        lastOpenedSpan,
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
    const backupMetaEl = byId('sl-admin-backup-meta');
    if (backupMetaEl) {
      const backups = Array.isArray(data.backups) ? data.backups : [];
      if (backups.length) {
        const latest = backups[0];
        const rc = latest.rowCounts || {};
        const hashShort = String(latest.sha256Checksum || '').slice(0, 10);
        backupMetaEl.textContent = `🛡 Encrypted Daily Backup: ${latest.backupDate} (${rc.users ?? 0} users · ${rc.states ?? 0} states · SHA-256 ${hashShort}…) · ${backups.length}/30d snapshots stored`;
      } else {
        backupMetaEl.textContent = '🛡 Encrypted Daily DB Backups (AES-256-GCM · 02:00 AM PHT auto-schedule): No snapshot yet — click Backup Now.';
      }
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
  const hudMenu = byId('sl-hud-menu');
  if (hudMenu) hudMenu.open = false;
  document.querySelectorAll('dialog[open]').forEach(d => {
    if (d !== adminDialog) d.close();
  });
  try {
    setAdminTab(defaultTab);
    syncSandboxPanel();
  } catch (err) {
    console.error('[openAdminConsole syncSandboxPanel]', err);
  }
  playSystemChime('quest');
  if (!adminDialog.open) adminDialog.showModal();
  if (defaultTab === 'users') loadAdminDirectory();
}

byId('sl-admin-btn')?.addEventListener('click', () => openAdminConsole('users'));
document.addEventListener('click', e => {
  const hudMenu = byId('sl-hud-menu');
  if (hudMenu?.open && !hudMenu.contains(e.target) && !e.target?.closest?.('[data-mobile-nav="modules"]')) {
    hudMenu.open = false;
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const hudMenu = byId('sl-hud-menu');
    if (hudMenu?.open) hudMenu.open = false;
  }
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
byId('sl-admin-run-backup')?.addEventListener('click', async () => {
  if (!account?.isAdmin?.()) return;
  const runBtn = byId('sl-admin-run-backup');
  if (runBtn) runBtn.disabled = true;
  try {
    const resp = await fetch('/api/admin', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'run-backup' }),
    });
    const data = await resp.json().catch(() => null);
    if (!resp.ok || !data?.ok) {
      showToast(data?.error || 'Encrypted backup failed.');
      return;
    }
    showToast(`🛡 Encrypted DB snapshot saved (${data.backup?.backupDate || 'today'}) ✓`);
    await loadAdminDirectory();
  } catch {
    showToast('Network error triggering encrypted database backup.');
  } finally {
    if (runBtn) runBtn.disabled = false;
  }
});
byId('sl-admin-export')?.addEventListener('click', () => {
  if (!account?.isAdmin?.() || !adminUsersCache.length) return;
  const esc = v => `"${String(v ?? '').replace(/\r?\n/g, ' ').replaceAll('"', '""')}"`;
  const header = ['Email', 'Display Name', 'Hunter Name', 'Class', 'Mythic Form', 'Level', 'XP', 'Guild', 'Total Quests', 'Applied', 'Interviewing', 'Offer', 'Has Resume', 'Last Opened (PHT)', 'Joined (PHT)'].join(',');
  const rows = adminUsersCache.map(u => [
    u.email, u.displayName, u.hunterName, u.hunterClass, u.mythicName, u.level, u.xp, u.hunterGuild,
    u.applicationsCount, u.stageCounts?.Applied || 0, u.stageCounts?.Interviewing || 0, u.stageCounts?.Offer || 0,
    u.hasResume ? 'Yes' : 'No', formatAdminDate(u.lastActiveAt || u.lastLoginAt), formatAdminDate(u.createdAt),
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

async function applyAdminXpAndSync(rawVal, labelToast) {
  if (!account?.isAdmin?.()) return;
  const xpVal = Math.max(0, Math.min(50000, Math.floor(Number(rawVal) || 0)));
  tracker.adminResetSandbox?.();
  soloState.bonusXp = xpVal;
  saveSoloState({ sync: false, rerender: true });
  tracker.refreshIdentity?.();
  updatePipelineStats();
  syncSandboxPanel();
  if (account?.isSignedIn?.()) {
    await account.flushSync?.();
  }
  showToast(labelToast || `Synced +${xpVal.toLocaleString()} XP to Account & Rankings!`);
}

byId('sl-sandbox-xp-presets')?.querySelectorAll('[data-sandbox-xp]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!account?.isAdmin?.()) return;
    const xpVal = Number(btn.dataset.sandboxXp || 0);
    playSystemChime('levelup');
    applyAdminXpAndSync(xpVal, `Level / XP synced (+${xpVal.toLocaleString()} XP) — persists across refresh & Rankings!`);
  });
});
byId('sl-sandbox-xp-apply')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  const xpVal = Number(sandboxXpInput?.value || 0);
  playSystemChime('levelup');
  applyAdminXpAndSync(xpVal, `Synced +${Math.max(0, Math.floor(xpVal)).toLocaleString()} XP to Account & Rankings!`);
});
byId('sl-sandbox-xp-reset')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  applyAdminXpAndSync(0, 'Bonus XP cleared & synced — restored to natural application XP');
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
byId('sl-sandbox-stage-presets')?.querySelectorAll('[data-sandbox-stage]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!account?.isAdmin?.()) return;
    const stg = Number(btn.dataset.sandboxStage || 1);
    const res = tracker.adminSetStage?.(stg, null, { sync: false });
    if (res?.ok) {
      updatePipelineStats();
      syncSandboxPanel();
      playSystemChime('levelup');
      triggerShockwave(res.stageVis?.color || '#fbbf24');
      showToast(`Switched to Stage ${stg}: ${res.stageVis?.crest || '⚡'} ${res.stageVis?.name || res.hunterClass} (Local Preview)`);
    }
  });
});
byId('sl-sandbox-unlock-id')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  tracker.adminUnlockIdentity?.({ sync: true, resetPrompts: true });
  updatePipelineStats();
  syncSandboxPanel();
  showToast('Unlocked Name & Class + reset LV.20/LV.50 surprise popup flags!');
});
byId('sl-sandbox-trigger-evo')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  adminDialog?.close();
  openEvolveDialog(tracker.getEvolutionPayload?.(), { surprise: true });
});
byId('sl-sandbox-trigger-surge')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  adminDialog?.close();
  byId('sl-arise-btn')?.click();
});
byId('sl-sandbox-trigger-license')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
  adminDialog?.close();
  openHunterLicense();
});
byId('sl-sandbox-trigger-ladder')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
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

      resumeDraft = resumeText = '';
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
            const penaltyTax = Math.min(45, getCurrentGoldInfo().gold);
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

  const t1Done = appliedToday >= 8;
  const t2Done = reviewed >= 25;
  const t3Done = tailoredOrOutreach >= 4;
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
      element('span', '⚠ PENALTY ZONE ACTIVE (-45G Tax) — Bonus XP & Gold FROZEN! Inspect or apply to 1 Dungeon Gate to survive and unfreeze.'),
      button('⚔ Enter Live Gates', () => setActivePage('jobs'), 'mini-pill')
    );
    card.append(pBar);
  }

  const tasksWrap = element('div', '', 'sl-dq-tasks');
  for (const [label, cur, goal, done] of [
    ['Apply to Dungeon Gates', appliedToday, 8, t1Done],
    ['Review Live Gates', reviewed, 25, t2Done],
    ['Forge Draft / Send Outreach', tailoredOrOutreach, 4, t3Done],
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
    claim('xp', '⚡ +4 XP', () => {
      grantScaledReward({ bonusXp: 4 });
    });
    claim('ap', '✦ +6 XP + 🗝️ C-Key', () => {
      grantScaledReward({ bonusXp: 6 });
      soloState.dungeonKeys = { ...(soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 }), C: (soloState.dungeonKeys?.C || 0) + 1 };
    });
    claim('gold', '🪙 +12 Gold + 🗝️ C-Key', () => {
      grantScaledReward({ bonusGold: 12 });
      soloState.dungeonKeys = { ...(soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 }), C: (soloState.dungeonKeys?.C || 0) + 1 };
    });
    card.append(rewBar);
  } else if (soloState.daily.claimed) {
    const claimedNote = element('div', '', 'sl-dq-rewards');
    claimedNote.append(element('span', `✓ DAILY QUEST CLEARED TODAY · Reward claimed (${soloState.daily.reward || 'bonus'}) · Resets at midnight PHT.`));
    card.append(claimedNote);
  }

  // #2 0-100% Monarch Domain Gauge ("ULTIMATE DOMAIN EXPANSION")
  const activeClsNow = getActiveHunterClassDisplay();
  const dm = getClassDomainMeta(activeClsNow);
  const domActive = isDomainExpanded();
  const domRemMs = domActive ? Math.max(0, Number(soloState.domainActiveUntil) - Date.now()) : 0;
  const domCharge = domActive ? 100 : Math.min(100, Number(soloState.domainCharge) || 0);
  const domBox = element('div', '', `sl-domain-gauge-box${domActive ? ' is-expanded' : domCharge >= 100 ? ' is-ready' : ''}`);
  domBox.style.setProperty('--domain-color', dm.color);
  const domHead = element('div', '', 'sl-domain-gauge-head');
  domHead.append(
    element('strong', `${dm.icon} ${dm.ultimateName} · ${dm.ultimateJp}`),
    element(
      'span',
      domActive
        ? `⚡ ACTIVE ${String(Math.floor(domRemMs / 60000)).padStart(2, '0')}:${String(Math.floor((domRemMs % 60000) / 1000)).padStart(2, '0')} · 2× XP/G · 0 MP`
        : `${domCharge}% / 100% CHARGED`,
      'sl-domain-gauge-pct'
    )
  );
  const domTrack = element('div', '', 'sl-domain-track');
  const domFill = element('div', '', 'sl-domain-fill');
  domFill.style.width = `${domCharge}%`;
  domTrack.append(domFill);
  const domFoot = element('div', '', 'sl-domain-foot');
  if (domActive) {
    domFoot.append(element('span', `“${dm.battleCry}” — All rewards doubled & Active Skills cost 0% MP!`));
  } else if (domCharge >= 100) {
    domFoot.append(
      element('span', 'Domain Core at 100% Resonance!'),
      button(`⚡ Unleash ${dm.ultimateName}`, () => unleashDomainExpansion(), 'primary sl-domain-unleash-btn')
    );
  } else {
    domFoot.append(
      element('span', 'Charge: Inspect (+2%) · Skills (+5%) · Forge (+8%) · Apply (+12%)')
    );
  }
  domBox.append(domHead, domTrack, domFoot);
  card.append(domBox);

  // #6 7d / 14d / 30d Rune Streak Track & Sovereign Supply Chests
  const curStreakDays = tracker.getGamification?.()?.streakDays || 0;
  const streakTrack = evaluateStreakMilestones({
    streakDays: curStreakDays,
    claimedMilestones: soloState.claimedStreakMilestones || [],
    streakShields: soloState.streakShields || 0,
  });
  const stBox = element('div', '', 'sl-streak-track-box');
  const stHead = element('div', '', 'sl-streak-track-head');
  stHead.append(
    element('strong', `🔥 ${streakTrack.streakDays}D RUNE STREAK TRACK`),
    element(
      'span',
      streakTrack.armored ? `🛡️ ×${streakTrack.streakShields} STREAK SHIELD ARMORED` : '○ No Shield (Buy in Shop: 95 G)',
      `sl-streak-shield-pill${streakTrack.armored ? ' is-armored' : ''}`
    )
  );
  const stRail = element('div', '', 'sl-streak-rail');
  const stFill = element('div', '', 'sl-streak-rail-fill');
  stFill.style.width = `${streakTrack.progressPct}%`;
  stRail.append(stFill);
  const stNodes = element('div', '', 'sl-streak-nodes');
  for (const ms of streakTrack.milestones) {
    const label = ms.claimed
      ? `✓ ${ms.days}D Claimed`
      : ms.claimable
        ? `🎁 Claim ${ms.short} (+${ms.gold}G · ${ms.keyRank}-Key)`
        : `${ms.icon} ${ms.days}D (+${ms.gold}G · +${ms.xp}XP · ${ms.keyRank}-Key)`;
    const mBtn = button(
      label,
      () => {
        if (!ms.claimable) {
          showToast(
            ms.claimed
              ? `${ms.name} already claimed!`
              : `Reach a ${ms.days}-day active streak (${ms.days - streakTrack.streakDays}d to go) to unlock ${ms.name}!`
          );
          return;
        }
        soloState.claimedStreakMilestones = [...new Set([...(soloState.claimedStreakMilestones || []), ms.days])];
        const { xpGain, goldGain } = grantScaledReward({ bonusXp: ms.xp, bonusGold: ms.gold });
        const curK = soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 };
        soloState.dungeonKeys = { ...curK, [ms.keyRank]: (curK[ms.keyRank] || 0) + 1 };
        saveSoloState({ sync: true });
        tracker.refreshIdentity?.();
        playSystemChime('evo-fanfare');
        triggerShockwave(ms.color);
        triggerSystemAlert(
          `${ms.icon} ${ms.name.toUpperCase()}`,
          `+${goldGain} 🪙 G · +${xpGain} XP · 🔑 +1 ${ms.keyRank}-KEY!`,
          `${ms.days}-DAY STREAK MILESTONE`,
          { arise: true }
        );
      },
      ms.claimable ? 'primary sl-streak-node is-claimable' : `mini-pill sl-streak-node${ms.claimed ? ' is-claimed' : ''}`
    );
    stNodes.append(mBtn);
  }
  stBox.append(stHead, stRail, stNodes);
  card.append(stBox);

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
  const bossThumb = createItemArtElement('boss-beru', { size: 'lg' });
  const titleWrap = element('div', '', 'gw-jeju-lead');
  const titleCol = element('div', '');
  titleCol.append(
    element('span', raid.defeated ? '[ ! ] S-RANK RAID CLEARED · JEJU ISLAND' : '[ ! ] S-RANK WEEKLY RAID · JEJU ISLAND', 'sl-jeju-tag'),
    element('h3', 'ANT KING BERU', 'sl-jeju-title')
  );
  titleWrap.append(bossThumb, titleCol);
  head.append(titleWrap, element('span', `WEEK OF ${raid.weekStart}`, 'mini-pill'));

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
  const domActive = isDomainExpanded();
  const activeCls = getActiveHunterClassDisplay();
  const dm = getClassDomainMeta(activeCls);
  const combo = evaluateSkillChainCombo(soloState.skillActiveUntil, activeCls, now);
  document.documentElement.classList.toggle('sl-bloodlust-active', active.some(s => s.id === 'skill-bloodlust'));
  document.body?.classList.toggle('is-domain-expanded', domActive);
  if (domActive) document.body?.style.setProperty('--domain-color', dm.color);
  soloAudio.setBattleIntensity?.(domActive || Boolean(prepDialog?.open) || Boolean(byId('sl-cartenon-dialog')?.open));

  if (!active.length && !domActive && !combo.active) {
    bar.hidden = true;
    bar.replaceChildren();
    return;
  }
  bar.hidden = false;
  const pills = [];
  if (domActive) {
    const rem = Math.max(0, Number(soloState.domainActiveUntil) - now);
    const mins = String(Math.floor(rem / 60000)).padStart(2, '0');
    const secs = String(Math.floor((rem % 60000) / 1000)).padStart(2, '0');
    const dPill = element('span', `${dm.icon} ${dm.ultimateName} · ${mins}:${secs} (2× XP/G · 0 MP)`, 'sl-buff-pill is-domain-pill');
    dPill.style.setProperty('--buff-color', dm.color);
    pills.push(dPill);
  }
  if (combo.active) {
    const cRem = Math.max(0, combo.expiresAt - now);
    const mins = String(Math.floor(cRem / 60000)).padStart(2, '0');
    const secs = String(Math.floor((cRem % 60000) / 1000)).padStart(2, '0');
    const cPill = element('span', `⚡ ${combo.name} · ${mins}:${secs}`, 'sl-buff-pill is-combo-pill');
    cPill.style.setProperty('--buff-color', combo.color);
    cPill.title = combo.desc;
    pills.push(cPill);
  }
  for (const s of active) {
    const rem = Math.max(0, Number(soloState.skillActiveUntil[s.id]) - now);
    const mins = String(Math.floor(rem / 60000)).padStart(2, '0');
    const secs = String(Math.floor((rem % 60000) / 1000)).padStart(2, '0');
    const pill = element('span', `${s.icon} ${s.name} · ${mins}:${secs}`, 'sl-buff-pill');
    pill.style.setProperty('--buff-color', s.color);
    pill.title = s.effect;
    pills.push(pill);
  }
  bar.replaceChildren(element('span', 'ACTIVE BUFFS:', 'sl-modal-kicker'), ...pills);
}

function getEffectiveHunterMpPct() {
  const vitalsNow = tracker.getVitals?.() || { hpPct: 100, mpPct: 15, fatiguePct: 0 };
  const dailyCharge = Math.min(35, (soloState.daily?.reviewed || 0) * 2 + (soloState.daily?.tailored || 0) * 5);
  const vialBoost = Number(soloState.skillActiveUntil?.['item-mana-boost'] || 0) > Date.now() ? 40 : 0;
  return Math.min(100, (vitalsNow.mpPct || 15) + dailyCharge + vialBoost);
}

function renderSkillsModal() {
  const grid = byId('sl-skills-grid');
  const badge = byId('sl-skills-badge');
  if (!grid) return;
  const hunterClass = getActiveHunterClassDisplay();
  const baseClass = getBaseClass(hunterClass);
  const classStage = tracker.getClassStage?.() || (isEvolvedClass(hunterClass) ? 2 : 1);
  const effectiveMp = getEffectiveHunterMpPct();
  const domFree = isDomainExpanded();
  const now = Date.now();
  const combo = evaluateSkillChainCombo(soloState.skillActiveUntil, hunterClass, now);
  const personalSkills = getVisibleSkillsForClass(hunterClass);
  if (badge) {
    badge.textContent = domFree
      ? `DOMAIN ACTIVE · 0% MP COST · MP ${effectiveMp}%`
      : `${baseClass} · STAGE ${classStage}/5 · MP ${effectiveMp}%`;
  }

  const comboBanner = element('div', '', `sl-skill-combo-banner${combo.active ? ' is-active' : ''}`);
  comboBanner.style.setProperty('--combo-color', combo.color);
  comboBanner.innerHTML = combo.active
    ? `<strong>⚡ [ 2-SKILL CHAIN ACTIVE ] ${combo.name} · ${combo.jp}</strong><span>${combo.sharedSkill?.name} + ${combo.classSkill?.name} Resonating — ${combo.desc}</span>`
    : `<strong>◈ 2-SKILL CHAIN RESONANCE: ${combo.name}</strong><span>Cast any Shared Skill (Sprint / Ruler's Authority / Bloodlust) alongside any of your ${baseClass} Class Skills to awaken ${combo.desc}!</span>`;

  grid.replaceChildren(
    comboBanner,
    ...personalSkills.map(skill => {
      const check = canCastSkill(skill, hunterClass, { classStage });
      const reqStage = Number(skill.minStage) || 1;
      const mpCost = domFree ? 0 : (skill.mpCost || 15);
      const enoughMp = effectiveMp >= mpCost;
      const activeUntil = Number(soloState.skillActiveUntil?.[skill.id] || 0);
      const cdUntil = Number(soloState.skillCooldowns?.[skill.id] || 0);
      const isActive = activeUntil > now;
      const onCd = cdUntil > now;
      const card = element(
        'div',
        '',
        `sl-skill-card${isActive ? ' is-active-buff' : ''}${!check.ok ? ' is-stage-locked' : ''}`
      );
      card.style.setProperty('--item-color', skill.color);

      const top = element('div', '', 'sl-skill-top');
      const costText = domFree ? '0% MP · DOMAIN' : `${mpCost}% MP`;
      const tierLabel = skill.kind === 'shared'
        ? `SYSTEM · ${costText}`
        : reqStage >= 4
          ? `👑 STG 4 MONARCH · ${costText}`
          : reqStage === 2
            ? `⚡ STG 2 AWAKENED · ${costText}`
            : `✓ ${baseClass} · ${costText}`;
      const scopeTag = element('span', check.ok ? tierLabel : `🔒 STAGE ${reqStage} (LV.${reqStage >= 4 ? 75 : 25})`, `sl-class-lock-pill${check.ok ? ' is-ok' : ''}`);

      const titleStack = element('span', '', 'sl-skill-title-stack');
      titleStack.append(element('span', skill.name));
      if (skill.jpName) {
        titleStack.append(element('small', skill.jpName, 'sl-skill-jp-sub'));
      }
      const titleLead = element('strong', '', 'gw-card-title-with-art');
      titleLead.append(createItemArtElement(skill.id, { size: 'md' }), titleStack);

      const vaPreviewBtn = button('🔊', () => {
        const curMode = getVoiceMode();
        const previewMode = curMode === 'en' ? 'en' : 'jp';
        announceSystemVoice(`${skill.name}. ${skill.effect}`, { forceMode: previewMode });
        showToast(previewMode === 'jp'
          ? `🗣 Raphael VA: 「${skill.jpName || skill.name}」`
          : `🗣 System VA: ${skill.name}`);
      }, 'sl-skill-va-btn');
      vaPreviewBtn.title = `Hear ${skill.name} Voice Chant (Raphael JP / EN)`;
      vaPreviewBtn.setAttribute('aria-label', `Preview ${skill.name} voice`);

      const rightPills = element('div', '', 'sl-skill-top-right');
      rightPills.append(vaPreviewBtn, scopeTag);
      top.append(titleLead, rightPills);

      const desc = element('p', skill.effect, 'sl-skill-desc');

      let btnLabel = domFree ? '⚡ Cast Free (0% MP · Domain)' : `⚡ Cast Skill (${mpCost}% MP)`;
      let blockedReason = '';
      if (!check.ok) {
        btnLabel = `🔒 Unlock at Stage ${reqStage} (LV.${reqStage >= 4 ? 75 : 25})`;
        blockedReason = check.reason;
      } else if (isActive) {
        const remS = Math.ceil((activeUntil - now) / 1000);
        btnLabel = `✦ Active (${Math.floor(remS / 60)}m ${remS % 60}s)`;
        blockedReason = `${skill.name} is already active!`;
      } else if (onCd) {
        const remS = Math.ceil((cdUntil - now) / 1000);
        btnLabel = `⏳ Cooldown (${Math.floor(remS / 60)}m ${remS % 60}s)`;
        blockedReason = `${skill.name} is cooling down — drink a 🔮 Mana Crystal Vial in Shop to reset cooldowns!`;
      } else if (!enoughMp) {
        btnLabel = `🔒 Need ${mpCost}% MP (Have ${effectiveMp}%)`;
        blockedReason = `Need ${mpCost}% MP (have ${effectiveMp}%) — charge MP by reviewing/forging quests, leveling INT, or buying a 🔮 Mana Crystal Vial (120 G) in Shop!`;
      }

      const castBtn = button(btnLabel, () => {
        if (blockedReason) {
          playSystemChime('ping');
          showToast(blockedReason);
          return;
        }
        const liveStage = tracker.getClassStage?.() || 1;
        const verify = canCastSkill(skill, tracker.getHunterClass?.() || 'ASSASSIN', { classStage: liveStage });
        if (!verify.ok) {
          showToast(verify.reason);
          return;
        }
        const curMp = getEffectiveHunterMpPct();
        if (curMp < mpCost) {
          showToast(`Need ${mpCost}% MP to cast ${skill.name}!`);
          return;
        }
        const castAt = Date.now();
        const activeClsBefore = getActiveHunterClassDisplay();
        const comboBefore = evaluateSkillChainCombo(soloState.skillActiveUntil, activeClsBefore, castAt).active;
        soloState.skillCooldowns = { ...(soloState.skillCooldowns || {}), [skill.id]: castAt + skill.cooldownMs };
        if (skill.durationMs > 0) {
          soloState.skillActiveUntil = { ...(soloState.skillActiveUntil || {}), [skill.id]: castAt + skill.durationMs };
        }
        addDomainCharge(5 + (Number(skill.instantDomain) || 0));
        if (skill.instantXp > 0) {
          grantScaledReward({ bonusXp: skill.instantXp });
        }
        if (skill.clearPenalty) {
          soloState.penaltyActive = false;
        }
        const comboAfter = evaluateSkillChainCombo(soloState.skillActiveUntil, activeClsBefore, castAt);
        if (skill.id === 'skill-ruler' || skill.id === 'skill-mana-spear') {
          skillsDialog?.close();
          setActivePage('jobs');
          if (sort) sort.value = 'smart';
          setGateRankFilter('SA');
        } else if (skill.id === 'skill-stealth') {
          skillsDialog?.close();
          setActivePage('jobs');
          setGateRankFilter('fresh');
        } else if (skill.id === 'skill-overclock') {
          if (sort) { sort.value = 'match'; resetResults({ sync: false }); }
        } else if (skill.id === 'skill-hawkeye' || skill.id === 'skill-astral-railgun') {
          skillsDialog?.close();
          setActivePage('jobs');
          if (sort) sort.value = 'pay';
          setGateRankFilter('pay');
        }
        tracker.refreshIdentity?.();
        saveSoloState({ sync: true });
        if (!comboBefore && comboAfter.active) {
          addDomainCharge(8);
          saveSoloState({ sync: true });
          playSystemChime('evo-fanfare');
          triggerShockwave(comboAfter.color);
          triggerSystemAlert(`⚡ ${comboAfter.name}`, `${comboAfter.jp} · ${comboAfter.desc}`, '2-SKILL CHAIN RESONANCE', { arise: true });
        } else {
          playSystemChime('levelup');
          triggerShockwave(skill.color);
          triggerSystemAlert(`${skill.icon} ${skill.name}`, skill.effect, 'ACTIVE SKILL CAST', { arise: true });
        }
        renderSkillsModal();
      }, check.ok && !blockedReason ? 'primary' : 'mini-pill is-soft-disabled');
      if (blockedReason) castBtn.setAttribute('aria-disabled', 'true');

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

function resetOrbDisplay() {
  cancelAnimationFrame(orbRaf);
  orbStartMs = 0;
  orbCrystalBtn?.classList.remove('is-channeling', 'is-shattered', 'is-crack-tier-1', 'is-crack-tier-2');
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
  orbCrystalBtn?.classList.remove('is-crack-tier-1', 'is-crack-tier-2');
  if (reading.shattered) {
    orbCrystalBtn?.classList.add('is-shattered');
    playSystemChime('levelup');
    triggerShockwave('#c084fc');
    triggerSystemAlert('💥 CRYSTAL SHATTERED', 'MANA OUTPUT UNMEASURABLE — NATIONAL / MONARCH PRESENCE!', 'RE-EVALUATION ERROR', { arise: true });
  } else {
    if (reading.score >= 1050) orbCrystalBtn?.classList.add('is-crack-tier-2');
    else if (reading.score >= 680) orbCrystalBtn?.classList.add('is-crack-tier-1');
    playSystemChime('reward');
    triggerShockwave(reading.color);
    announceSystemVoice(`Mana Measurement complete. ${reading.grade} detected.`);
  }
}

function startOrbChannel({ auto = false } = {}) {
  if (!orbDialog?.open || orbStartMs) return;
  orbCrystalBtn?.classList.remove('is-shattered');
  orbCrystalBtn?.classList.add('is-channeling');
  orbCrystalBtn.dataset.orbAuto = auto ? '1' : '';
  playSystemChime('quest');
  orbStartMs = performance.now();
  const duration = auto ? 1050 : 1600;
  const step = now => {
    const pct = Math.min(1, (now - orbStartMs) / duration);
    if (orbMeterFill) orbMeterFill.style.width = `${Math.round(pct * 100)}%`;
    if (orbReadoutEl) orbReadoutEl.textContent = `${Math.round(pct * 100)}%`;
    if (pct >= 1) {
      orbStartMs = 0;
      if (orbCrystalBtn) orbCrystalBtn.dataset.orbAuto = '';
      completeOrbMeasurement();
      return;
    }
    orbRaf = requestAnimationFrame(step);
  };
  orbRaf = requestAnimationFrame(step);
}

function cancelOrbChannel({ fromRelease = false } = {}) {
  if (!orbStartMs) return;
  if (fromRelease) {
    // If user did a quick tap/click (< 360ms) or auto-measure is active, continue auto-channeling smoothly to 100%!
    if (orbCrystalBtn?.dataset.orbAuto === '1' || performance.now() - orbStartMs < 360) {
      if (orbCrystalBtn) orbCrystalBtn.dataset.orbAuto = '1';
      return;
    }
  }
  cancelAnimationFrame(orbRaf);
  orbStartMs = 0;
  if (orbCrystalBtn) orbCrystalBtn.dataset.orbAuto = '';
  orbCrystalBtn?.classList.remove('is-channeling');
  if (orbReadoutEl) orbReadoutEl.textContent = 'HOLD';
  if (orbMeterFill) orbMeterFill.style.width = '0%';
}

orbCrystalBtn?.addEventListener('pointerdown', e => {
  e.preventDefault();
  startOrbChannel({ auto: false });
});
byId('sl-orb-measure-btn')?.addEventListener('click', () => {
  startOrbChannel({ auto: true });
});
window.addEventListener('pointerup', () => cancelOrbChannel({ fromRelease: true }));
orbDialog?.addEventListener('keydown', e => {
  if (e.code === 'Space' && !e.repeat) {
    e.preventDefault();
    startOrbChannel({ auto: false });
  }
});
orbDialog?.addEventListener('keyup', e => {
  if (e.code === 'Space') cancelOrbChannel({ fromRelease: true });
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
    const sb = gb.setBonus || { active: false, pieces: 0, name: `${baseClass} Regalia`, previewText: '' };
    const setBadge = element(
      'div',
      sb.active
        ? `👑 [ 3/3 SET RESONANCE ACTIVE${sb.hasMythicResonance ? ' · MYTHIC OVERDRIVE' : ''} ] ${sb.name} (+${sb.xpBonusPct}% XP · +${sb.goldBonusPct}% G · -${sb.fatigueReductionPct}% Fatigue · +${sb.powerScore} PWR)`
        : `◈ SET RESONANCE (${sb.pieces}/3): Equip 1 Weapon + 1 Armor + 1 Relic to awaken ${sb.name} (${sb.previewText})`,
      `sl-gear-set-banner${sb.active ? ' is-active' : ''}`
    );
    if (sb.color) setBadge.style.setProperty('--set-color', sb.color);
    banner.replaceChildren(
      element('span', `ACTIVE BASE CLASS: ${baseClass} · STRICT CLASS WEAPON & ARMOR LOCK ENABLED`),
      element('span', `TOTAL BONUSES: +${gb.xpBonusPct}% XP · +${gb.goldBonusPct}% GOLD · -${gb.fatigueReductionPct}% FATIGUE · ⚡ ${gb.powerScore} PWR`),
      setBadge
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
        const eqTitle = element('strong', '', item ? 'gw-card-title-with-art' : '');
        if (item) {
          eqTitle.append(createItemArtElement(item.id, { size: 'sm' }), element('span', item.name));
        } else {
          eqTitle.textContent = '— Empty Slot —';
        }
        box.append(
          element('small', label),
          eqTitle,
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

      const title = element('strong', '', 'gw-card-title-with-art');
      title.append(createItemArtElement(item.id, { size: 'lg' }), element('span', item.name));
      const desc = element('p', item.desc, 'sl-gear-desc');
      const perks = element('small', `+${item.xpPct}% XP · +${item.goldPct}% G · -${item.fatiguePct}% Fatigue · ⚡ ${item.power} PWR`, 'sl-admin-foot-note');

      const actions = element('div', '', 'sl-gear-actions');
      if (!check.ok) {
        const lockedBtn = button(`🔒 ${item.allowedBases.join('/')} Only`, () => {
          playSystemChime('ping');
          showToast(check.reason);
        }, 'mini-pill is-soft-disabled');
        lockedBtn.setAttribute('aria-disabled', 'true');
        actions.append(lockedBtn);
      } else if (equipped) {
        actions.append(
          button('Unequip', () => {
            soloState.equippedGear = { ...(soloState.equippedGear || {}), [item.slot]: '' };
            saveSoloState({ sync: true });
            tracker.refreshIdentity?.();
            playSystemChime('ping');
            announceSystemVoice(`Unequipped ${item.name}.`);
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
            announceSystemVoice(`Equipped ${item.name}. +${item.xpPct}% XP, +${item.goldPct}% Gold.`);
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
          const curGold = getCurrentGoldInfo().gold;
          if (curGold < item.price) {
            playSystemChime('ping');
            showToast(`Need ${item.price - curGold} more Hunter Gold (have ${curGold} G) — earn Gold from Applying (+4G), Interviews (+15G), Daily Quests (+20G), or Keys!`);
            return;
          }
          soloState.goldSpent = (soloState.goldSpent || 0) + item.price;
          soloState.ownedGearIds = [...new Set([...(soloState.ownedGearIds || []), item.id])];
          soloState.equippedGear = { ...(soloState.equippedGear || {}), [item.slot]: item.id };
          saveSoloState({ sync: true });
          tracker.refreshIdentity?.();
          playSystemChime('reward');
          triggerShockwave(item.color);
          announceSystemVoice(`Forged and equipped ${item.name}. +${item.xpPct}% XP, +${item.goldPct}% Gold.`);
          showToast(`Forged & equipped ${item.icon} ${item.name}!`);
          renderGearModal();
        }, canAfford ? 'primary' : 'mini-pill is-soft-disabled');
        if (!canAfford) buyBtn.setAttribute('aria-disabled', 'true');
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
      const keyLead = element('strong', '', 'gw-card-title-with-art');
      keyLead.append(createItemArtElement(`key-${tier.rank}`, { size: 'md' }), element('span', tier.name));
      top.append(
        keyLead,
        element('span', `OWNED: ${count}`, 'sl-gear-tier-pill')
      );
      const desc = element('p', `Opens a Secret Instant Dungeon (top 8 hidden-gem roles) and awards +${tier.bonusGold} 🪙 G & +${tier.bonusXp} XP!`, 'sl-skill-desc');
      const actions = element('div', '', 'sl-key-actions');

      const openBtn = button(count > 0 ? `🚪 Open ${tier.rank}-Dungeon` : 'No Keys', () => {
        if ((soloState.dungeonKeys?.[tier.rank] || 0) <= 0) {
          playSystemChime('ping');
          showToast(`No ${tier.name}s owned — earn Keys from Daily Quests & Jeju Island Raids, or forge one for ${tier.price} G!`);
          return;
        }
        const pool = currentMatches.length
          ? currentMatches
          : allJobs.map(j => ({ job: j, resumeMatch: profile ? analyzeJobFit(j, profile) : 0 }));
        if (!pool.length) {
          if (!loading) refreshJobs();
          playSystemChime('ping');
          showToast('⏳ Live Dungeon Gates are still scanning — your key was preserved! Try again in a few seconds.');
          return;
        }
        soloState.dungeonKeys = { ...(soloState.dungeonKeys || {}), [tier.rank]: (soloState.dungeonKeys[tier.rank] || 1) - 1 };
        const { xpGain, goldGain } = grantScaledReward({ bonusXp: tier.bonusXp, bonusGold: tier.bonusGold });
        saveSoloState({ sync: true });
        tracker.refreshIdentity?.();
        playSystemChime('levelup');
        triggerShockwave(tier.color);
        const curated = curateInstantDungeonJobs(pool, tier.rank, 8);
        triggerSystemAlert(`${tier.icon} INSTANT DUNGEON OPENED`, `${tier.name} · +${goldGain} 🪙 G · +${xpGain} XP!`, 'SECRET GATE', { arise: true });
        renderVaultKeysModal({ tier, curated });
      }, count > 0 ? 'primary' : 'mini-pill is-soft-disabled');
      if (count <= 0) openBtn.setAttribute('aria-disabled', 'true');

      const canAfford = goldInfo.gold >= tier.price;
      const buyBtn = button(`Buy · ${tier.price} G`, () => {
        const curGold = getCurrentGoldInfo().gold;
        if (curGold < tier.price) {
          playSystemChime('ping');
          showToast(`Need ${tier.price - curGold} more Hunter Gold (have ${curGold} G) to forge ${tier.name}!`);
          return;
        }
        soloState.goldSpent = (soloState.goldSpent || 0) + tier.price;
        soloState.dungeonKeys = { ...(soloState.dungeonKeys || {}), [tier.rank]: (soloState.dungeonKeys?.[tier.rank] || 0) + 1 };
        saveSoloState({ sync: true });
        playSystemChime('reward');
        showToast(`Forged 1 ${tier.name}!`);
        renderVaultKeysModal(activeDungeon);
      }, canAfford ? 'mini-pill' : 'mini-pill is-soft-disabled');
      if (!canAfford) buyBtn.setAttribute('aria-disabled', 'true');

      actions.append(openBtn, buyBtn);
      card.append(top, desc, actions);
      return card;
    }),
    createKeyAlchemyBar({
      soloState,
      onTransmute: fromRank => {
        const res = transmuteDungeonKeys(soloState.dungeonKeys, fromRank);
        if (!res.ok) {
          playSystemChime('ping');
          showToast(res.reason);
          return;
        }
        soloState.dungeonKeys = res.keys;
        saveSoloState({ sync: true });
        playSystemChime('reward');
        triggerShockwave('#38bdf8');
        showToast(`⚗️ Transmuted ${res.recipe.label}!`);
        renderVaultKeysModal(activeDungeon);
      },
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
              const { percent } = getGateRating(m.resumeMatch, Boolean(profile));
    const scoreTxt = percent === null ? '' : ` · ${percent}% match`;
              meta.append(
                element('strong', `${m.job.title} — ${m.job.company || 'Employer'}`),
                element('small', `${m.job.location || 'Remote'} · ${m.job.source || 'Gate'}${scoreTxt}`)
              );
              const inspectBtn = button('Inspect →', () => {
                vaultKeysDialog?.close();
                setActivePage('jobs');
                viewListing(m.job);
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
      const shopLead = element('strong', '', 'gw-card-title-with-art');
      shopLead.append(createItemArtElement(item.id, { size: 'md' }), element('span', item.name));
      head.append(
        shopLead,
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
          const curGold = getCurrentGoldInfo().gold;
          if (curGold < item.price) {
            playSystemChime('ping');
            showToast(`Need ${item.price - curGold} more Hunter Gold (have ${curGold} G) — earn Gold from Applying (+4G), Outreach (+5G), Interviews (+15G), Offers (+50G), or Daily Quests (+20G)!`);
            return;
          }
          soloState.goldSpent = (soloState.goldSpent || 0) + item.price;
          if (item.id === 'item-mana') {
            soloState.skillCooldowns = {};
            soloState.skillActiveUntil = { ...(soloState.skillActiveUntil || {}), 'item-mana-boost': Date.now() + 60 * 60 * 1000 };
            showToast('🔮 Drank Mana Crystal Vial — +40% MP for 60m & all Skill Cooldowns reset!');
          } else if (item.id === 'item-shield') {
            soloState.streakShields = Math.min(10, (soloState.streakShields || 0) + 1);
            showToast('🛡 Purchased Streak Shield Scroll!');
          } else if (item.id === 'item-elixir') {
            soloState.bonusXp = (soloState.bonusXp || 0) + 10;
            addSessionXp(10);
            tracker.refreshIdentity?.();
            showToast('🧪 Drank Sovereign XP Elixir — +10 Bonus XP!');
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
        }, canAfford ? 'primary' : 'mini-pill is-soft-disabled');
        if (!canAfford) actionBtn.setAttribute('aria-disabled', 'true');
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

function renderLeaderboardView(data) {
  if (!lbListEl || !data) return;
  const list = Array.isArray(data.rankings) ? data.rankings : [];
  const guilds = Array.isArray(data.guildRankings) ? data.guildRankings : [];
  const selfId = data.currentUserHunterId || (account?.getUser?.()?.id ? formatPublicHunterId(account.getUser().id) : '');

  const crestSel = byId('sl-guild-crest-select');
  const mottoIn = byId('sl-guild-motto-input');
  if (crestSel && soloState?.guildCrest) crestSel.value = soloState.guildCrest;
  if (mottoIn && document.activeElement !== mottoIn) mottoIn.value = soloState?.guildMotto || '';

  if (activeLeaderboardTab === 'guilds') {
    if (lbBadgeEl) lbBadgeEl.textContent = `${guilds.length} GUILDS · RAID LIVE`;
    if (lbStatusEl) {
      lbStatusEl.textContent = guilds.length
        ? `Co-op World Boss Raid active + Top ${guilds.length} Hunter Guilds ranked by combined Guild XP.`
        : 'Co-op World Boss Raid active — set your Guild name on your Status Window to found #1!';
    }
    const raid = computeKamishGuildRaidState({
      guildRankings: guilds,
      selfGuild: tracker.getHunterProfile?.()?.guild || '',
      localEntries: tracker.list?.() || [],
      localOutreach: readLocal('gatework-outreach-v1', []) || [],
      localBossClears: soloState.bossClears || 0,
      claimedWeek: soloState.kamishClaimedWeek || '',
    });
    const raidCard = element('section', '', `sl-kamish-raid-card${raid.defeated ? ' is-defeated' : ''}`);
    const raidHead = element('div', '', 'sl-kamish-raid-head');
    const raidArt = createItemArtElement('wpn-kamish', { size: 'lg' });
    const raidTitleCol = element('div', '', 'sl-kamish-title-col');
    raidTitleCol.append(
      element('span', `🐉 CO-OP GUILD WORLD BOSS · WEEK OF ${raid.weekStart}`, 'sl-kamish-kicker'),
      element('strong', "KAMISH · HUMANITY'S GREATEST CALAMITY"),
      element('small', 'All Hunter Guild Applications (+160), Interviews (+360), Offers (+800) & Boss Clears (+240) deal shared World Raid damage!')
    );
    const raidHpBadge = element(
      'span',
      raid.defeated ? '⚡ CALAMITY SLAIN!' : `${raid.hp.toLocaleString()} / ${raid.maxHp.toLocaleString()} HP`,
      `sl-kamish-hp-badge${raid.defeated ? ' is-slain' : ''}`
    );
    raidHead.append(raidArt, raidTitleCol, raidHpBadge);

    const hpTrack = element('div', '', 'sl-kamish-hp-track');
    const hpFill = element('div', '', 'sl-kamish-hp-fill');
    hpFill.style.width = `${raid.hpPct}%`;
    hpTrack.append(hpFill);

    const dmgRow = element('div', '', 'sl-kamish-dmg-row');
    dmgRow.append(
      element('span', `⚔ Your DMG: ${raid.personalDamage.toLocaleString()}`, 'sl-admin-pill'),
      element('span', `🛡 Guild DMG: ${raid.selfGuildDamage.toLocaleString()}`, 'sl-admin-pill'),
      ...raid.topGuilds.map((cg, idx) =>
        element('span', `#${idx + 1} ${cg.crest} ${cg.name}: ${cg.damage.toLocaleString()} DMG`, 'sl-admin-pill is-mythic')
      )
    );

    const raidFoot = element('div', '', 'sl-kamish-foot');
    if (raid.claimed) {
      const doneBtn = button(`✓ Dragon-Scale Chest Claimed (${raid.weekStart})`, () => {}, 'mini-pill is-soft-disabled');
      doneBtn.disabled = true;
      raidFoot.append(doneBtn);
    } else if (raid.milestoneReady) {
      const claimBtn = button('🎁 Claim Kamish Dragon-Scale Chest (+55 G · +12 XP · +1 B-Key)', () => {
        if (soloState.kamishClaimedWeek === raid.weekStart) return;
        soloState.kamishClaimedWeek = raid.weekStart;
        soloState.bonusGold = (soloState.bonusGold || 0) + 55;
        soloState.bonusXp = (soloState.bonusXp || 0) + 12;
        addSessionXp(12);
        const curK = soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 };
        soloState.dungeonKeys = { ...curK, B: (curK.B || 0) + 1 };
        saveSoloState({ sync: true });
        tracker.refreshIdentity?.();
        playSystemChime('evo-fanfare');
        triggerShockwave('#f43f5e');
        announceSystemVoice("Kamish World Raid Bounty claimed. Dragon-Scale Chest unlocked.");
        showToast('🐉 Claimed Kamish Dragon-Scale Chest! +55 G · +12 XP · +1 B-Rank Key!');
        renderLeaderboardView(data);
      }, 'primary sl-kamish-claim-btn');
      raidFoot.append(claimBtn);
    } else {
      const needed = Math.max(0, 2400 - raid.personalDamage);
      raidFoot.append(
        element('span', `Deal ${needed.toLocaleString()} more Personal DMG (or reach 8,000 Guild DMG) this week to unlock Kamish's Dragon-Scale Chest!`, 'sl-kamish-hint')
      );
    }
    raidCard.append(raidHead, hpTrack, dmgRow, raidFoot);

    lbListEl.replaceChildren(
      raidCard,
      ...guilds.map(g => {
        const row = element('div', '', `sl-lb-row${g.hasSelf ? ' is-self' : ''}`);
        const left = element('div', '', 'sl-lb-left');
        const medal = g.rank === 1 ? '🥇' : g.rank === 2 ? '🥈' : g.rank === 3 ? '🥉' : `#${g.rank}`;
        left.append(element('span', medal, 'sl-lb-rank'));
        const idCol = element('div', '', 'sl-admin-user-id');
        const nameLine = document.createElement('strong');
        nameLine.textContent = `${g.crest || '🛡'} ${g.name || g.guild}`;
        if (g.hasSelf) nameLine.append(document.createTextNode(' '), element('span', 'YOUR GUILD', 'sl-admin-pill'));
        const subParts = [`${g.members} ${g.members === 1 ? 'Hunter' : 'Hunters'}`, `Lead: ${g.topHunter || g.topMember || 'Hunter'}`];
        if (g.motto) subParts.push(`"${g.motto}"`);
        idCol.append(nameLine, element('span', subParts.join(' · ')));
        left.append(idCol);
        const right = element('div', '', 'sl-admin-user-badges');
        right.append(
          element('span', `AVG LV.${g.avgLevel}`, 'sl-admin-pill'),
          element('span', `${Number(g.totalXp || 0).toLocaleString()} XP`, 'sl-admin-pill is-mythic')
        );
        const bosses = g.totalBossClears ?? g.totalBosses ?? 0;
        if (bosses) right.append(element('span', `⚔ ${bosses} Bosses`, 'sl-admin-pill'));
        row.append(left, right);
        return row;
      })
    );
    return;
  }

  if (lbBadgeEl) {
    lbBadgeEl.textContent = data.currentUserRank
      ? `YOUR RANK #${data.currentUserRank}${selfId ? ` · ID #${selfId}` : ''}`
      : `${data.totalHunters || list.length} HUNTERS`;
  }
  if (lbStatusEl) {
    const idSuffix = selfId ? ` · Your Hunter ID: #${selfId}` : '';
    lbStatusEl.textContent = list.length
      ? `Showing top ${list.length} opted-in Hunters across GATEWORK${idSuffix}.`
      : `No public Hunters ranked yet — sign in and complete quests to claim #1${idSuffix}!`;
  }
  lbListEl.replaceChildren(
    ...list.map(h => {
      const row = element('div', '', `sl-lb-row${h.isSelf ? ' is-self' : ''}`);
      const left = element('div', '', 'sl-lb-left');
      const medal = h.rank === 1 ? '🥇' : h.rank === 2 ? '🥈' : h.rank === 3 ? '🥉' : `#${h.rank}`;
      left.append(element('span', medal, 'sl-lb-rank'));
      const idCol = element('div', '', 'sl-admin-user-id');
      const nameLine = document.createElement('strong');
      nameLine.className = 'gw-lb-name-line';
      const hunterTag = h.publicHunterId || formatPublicHunterId(`${h.callsign}:${h.rank}`);
      const activeHunterCls = h.mythicAscended && h.mythicName ? h.mythicName : h.hunterClass;
      const clsArtWrap = document.createElement('span');
      clsArtWrap.innerHTML = renderClassArtHtml(activeHunterCls, { size: 'xs', preferHero: true });
      if (clsArtWrap.firstElementChild) nameLine.append(clsArtWrap.firstElementChild);
      nameLine.append(
        document.createTextNode(h.callsign),
        element('span', `#${hunterTag}`, 'sl-hunter-id-tag')
      );
      if (h.equippedTitle) {
        nameLine.append(document.createTextNode(' '), element('span', `🏅 ${h.equippedTitle}`, 'sl-admin-pill'));
      }
      if (h.isSelf) {
        nameLine.append(document.createTextNode(' '), element('span', 'YOU', 'sl-admin-pill'));
      }
      const classLabel = h.mythicAscended && h.mythicName ? `👑 ${h.mythicName}` : h.hunterClass;
      idCol.append(nameLine, element('span', `${classLabel}${h.guild ? ` · ${h.guildCrest || '🛡'} ${h.guild}` : ''}`));
      left.append(idCol);

      const right = element('div', '', 'sl-admin-user-badges');
      right.append(
        element('span', `LV.${h.level} [${h.rankGrade}]`, `sl-admin-pill${h.mythicAscended ? ' is-mythic' : ''}`),
        element('span', `${h.xp.toLocaleString()} XP`, 'sl-admin-pill')
      );
      if (h.bossClears) right.append(element('span', `⚔ ${h.bossClears} Bosses`, 'sl-admin-pill'));
      right.append(element('span', 'Dossier ↗', 'sl-admin-pill sl-dossier-open-chip'));
      row.classList.add('is-clickable-dossier');
      row.tabIndex = 0;
      row.setAttribute('role', 'button');
      row.title = `Inspect ${h.callsign}'s Public Hunter Dossier`;
      const openRowDossier = () => openPublicDossierModal(leaderboardRowToDossier(h));
      row.addEventListener('click', openRowDossier);
      row.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openRowDossier();
        }
      });
      row.append(left, right);
      return row;
    })
  );
}

async function loadLeaderboard() {
  if (!lbListEl) return;
  if (leaderboardInFlight) return leaderboardInFlight;
  if (lbOptInCheck) lbOptInCheck.checked = soloState.leaderboardOptIn !== false;
  if (lbStatusEl) lbStatusEl.textContent = 'Syncing Hunter telemetry & scanning Registry…';
  leaderboardInFlight = (async () => {
    try {
      if (account?.isSignedIn?.() && account?.hasPendingSync?.()) {
        await account.flushSync?.();
      }
      const resp = await fetch('/api/leaderboard', { credentials: 'same-origin' });
      const data = await resp.json().catch(() => null);
      if (!resp.ok || !data?.ok) {
        if (lbStatusEl) lbStatusEl.textContent = data?.error || 'Could not load rankings.';
        return;
      }
      latestLeaderboardData = data;
      renderLeaderboardView(data);
    } catch {
      if (lbStatusEl) lbStatusEl.textContent = 'Network error loading Hunters Association Rankings.';
    } finally {
      leaderboardInFlight = null;
    }
  })();
  return leaderboardInFlight;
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

// #9 & #5 3-Mode Procedural Raid BGM Ostinato Toggle (Off -> Abyss Drone -> Monarch Battle Pulse)
function syncBgmButton() {
  if (!ambBtn) return;
  const mode = soloAudio.getBgmMode?.() || 'off';
  ambBtn.setAttribute('aria-pressed', String(mode !== 'off'));
  const labelText = mode === 'pulse' ? '🎵 BGM: Raid' : mode === 'drone' ? '🎵 BGM: Abyss' : '🎵 Drone: Off';
  ambBtn.textContent = labelText;
  const qmBgm = byId('sl-qm-bgm');
  if (qmBgm) qmBgm.textContent = mode === 'off' ? '🎵 BGM: Off' : labelText;
  ambBtn.title =
    mode === 'pulse'
      ? 'Monarch Raid Ostinato Pulse active (auto-intensifies in Boss Battles, Domain Expansion & Temple Trials)'
      : mode === 'drone'
        ? 'Abyss Dungeon Sub-Drone active (click for Monarch Raid Ostinato Pulse)'
        : 'Enable Procedural Dungeon BGM (Off → Abyss Drone → Monarch Raid Pulse)';
}
syncBgmButton();
ambBtn?.addEventListener('click', () => {
  const next = soloAudio.cycleBgmMode ? soloAudio.cycleBgmMode() : (soloAudio.setAmbience(!soloAudio.isAmbienceOn()) ? 'drone' : 'off');
  soloState.bgmMode = next;
  soloAudio.setBattleIntensity?.(isDomainExpanded() || Boolean(prepDialog?.open) || Boolean(byId('sl-cartenon-dialog')?.open));
  saveSoloState({ sync: false, rerender: false });
  syncBgmButton();
  showToast(
    next === 'pulse'
      ? '🎵 Monarch Raid Ostinato BGM ON (auto-intensifies in Boss, Domain & Double Dungeon!)'
      : next === 'drone'
        ? '🎵 Abyss Dungeon Sub-Drone ON (click again for Monarch Raid Ostinato!)'
        : '🎵 Dungeon BGM OFF'
  );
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
  if (!account?.isAdmin?.()) return;
  adminDialog?.close();
  launchAwakeningSequence({ force: true });
});
byId('sl-sandbox-test-cutscene')?.addEventListener('click', () => {
  if (!account?.isAdmin?.()) return;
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
      triggerSystemAlert(`WELCOME, ${callsign}`, 'GATEWORK SYSTEM ONLINE', 'SYSTEM INITIALIZED');
    }, 650);
  }
} catch {}

document.addEventListener('pointerdown', event => {
  if (fxMode !== 'max' || document.documentElement.dataset.theme === 'light' || Date.now() < typingUntil) return;
  const cta = event.target?.closest?.(
    'button.primary, .sl-arise-btn, .sl-gen-app-btn, #apply-current-job, .quick-apply-pill, .sl-boss-strike-btn, #theme-toggle, .sl-evo-btn'
  );
  if (!cta) return;
  const clsCol = tracker?.getActiveStageVisual?.()?.color || getComputedStyle(document.documentElement).getPropertyValue('--mint').trim() || '#38bdf8';
  slashRipples.push({
    x: event.clientX,
    y: event.clientY,
    angle: -0.62 + (Math.random() - 0.5) * 0.42,
    t: 0,
    color: clsCol,
  });
  if (slashRipples.length > 8) slashRipples.shift();
}, { passive: true });

document.addEventListener('pointermove', event => {
  const now = Date.now();
  if (now < manaSurgeUntil && fxMode === 'max') {
    cursorTrails.push({ x: event.clientX, y: event.clientY, r: 3.4, a: 0.9 });
    if (cursorTrails.length > 36) cursorTrails.shift();
  }
  if (fxMode === 'max' && now >= typingUntil && heroSection) {
    const px = ((event.clientX / Math.max(1, window.innerWidth)) - 0.5) * 10;
    heroSection.style.setProperty('--px', `${px.toFixed(1)}px`);
  }
  const card = event.target?.closest?.('.job-row, .telemetry-card, .board-card, .tracker-row, .sl-gear-card, .sl-shop-card');
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`);
  card.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`);
}, { passive: true });

// Floating Class-Signature Mana Particles & Dagger Slash Ripples (Zero-lag cached colors, no shadowBlur, pauses when modals open)
(() => {
  const canvas = byId('mana-canvas');
  if (!canvas || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  let w = 0;
  let h = 0;
  let cachedMint = '#38bdf8';
  let cachedMint2 = '#818cf8';
  let cachedBaseCls = 'ASSASSIN';
  let lastThemeCheck = 0;
  let lastFrameAt = 0;
  let modalOpenCached = false;
  let lastModalCheck = 0;
  let surgeBodyActive = false;

  const refreshPalette = () => {
    const cs = getComputedStyle(document.documentElement);
    cachedMint = cs.getPropertyValue('--mint').trim() || '#38bdf8';
    cachedMint2 = cs.getPropertyValue('--mint-2').trim() || '#818cf8';
    try {
      cachedBaseCls = getBaseClass(tracker?.getHunterClass?.() || 'ASSASSIN');
    } catch {
      cachedBaseCls = 'ASSASSIN';
    }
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
      r: deep ? (0.8 + Math.random() * 1.1) : (1.5 + Math.random() * 2.1),
      vy: deep ? (-0.14 - Math.random() * 0.26) : (-0.42 - Math.random() * 0.72),
      vx: (Math.random() - 0.5) * (deep ? 0.16 : 0.34),
      a: deep ? (0.16 + Math.random() * 0.28) : (0.32 + Math.random() * 0.56),
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.04,
      deep,
    };
  });

  function drawClassParticle(p, r) {
    const x = p.x;
    const y = p.y;
    ctx.beginPath();
    if (cachedBaseCls === 'ASSASSIN') {
      // Tapered rising Shadow Monarch / Assassin flame-dagger wisp
      ctx.moveTo(x, y - r * 2.0);
      ctx.lineTo(x + r * 0.9, y + r * 0.35);
      ctx.lineTo(x, y + r * 1.45);
      ctx.lineTo(x - r * 0.9, y + r * 0.35);
      ctx.closePath();
      ctx.fill();
    } else if (cachedBaseCls === 'MAGE') {
      // Rotating arcane diamond rune
      const c = Math.cos(p.rot) * r * 1.45;
      const s = Math.sin(p.rot) * r * 1.45;
      ctx.moveTo(x + c, y + s);
      ctx.lineTo(x - s, y + c);
      ctx.lineTo(x - c, y - s);
      ctx.lineTo(x + s, y - c);
      ctx.closePath();
      ctx.fill();
    } else if (cachedBaseCls === 'FIGHTER') {
      // Molten ember shard
      ctx.moveTo(x, y - r * 1.7);
      ctx.lineTo(x + r * 1.25, y + r * 1.1);
      ctx.lineTo(x - r * 1.05, y + r * 0.9);
      ctx.closePath();
      ctx.fill();
    } else if (cachedBaseCls === 'RANGER') {
      // Precision star-crosshair mote
      ctx.moveTo(x - r * 1.6, y);
      ctx.lineTo(x + r * 1.6, y);
      ctx.moveTo(x, y - r * 1.6);
      ctx.lineTo(x, y + r * 1.6);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    } else if (cachedBaseCls === 'HEALER') {
      // 4-point celestial star mote
      const outer = r * 1.75;
      const inner = r * 0.55;
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? outer : inner;
        const ang = (k * Math.PI) / 4;
        const px = x + Math.cos(ang) * rad;
        const py = y + Math.sin(ang) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      // TANK hexagonal bastion mote
      for (let k = 0; k < 6; k++) {
        const ang = p.rot + (k * Math.PI) / 3;
        const px = x + Math.cos(ang) * r * 1.35;
        const py = y + Math.sin(ang) * r * 1.35;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  function tick(ts) {
    const now = Date.now();
    const isSurgingNow = now < manaSurgeUntil;
    if (isSurgingNow !== surgeBodyActive) {
      surgeBodyActive = isSurgingNow;
      document.body.classList.toggle('is-shadow-surge', isSurgingNow);
    }
    const surging = isSurgingNow || shockwaves.length > 0 || cursorTrails.length > 0 || slashRipples.length > 0;
    if (ts - lastModalCheck > 200) {
      modalOpenCached = Boolean(document.querySelector('dialog[open]'));
      lastModalCheck = ts;
    }
    const minInterval = surging ? 16 : 40;
    if (!document.hidden && !modalOpenCached && now >= typingUntil && document.documentElement.dataset.theme !== 'light' && fxMode === 'max' && ts - lastFrameAt >= minInterval) {
      lastFrameAt = ts;
      if (ts - lastThemeCheck > 1500) {
        refreshPalette();
        lastThemeCheck = ts;
      }
      ctx.clearRect(0, 0, w, h);
      const speedMul = isSurgingNow ? 4.0 : 1;
      const accent = isSurgingNow ? activeSurgeColor : cachedMint;
      const accent2 = isSurgingNow ? cachedMint : cachedMint2;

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

      // #13 Twin-Arc Mana Dagger Slash Ripples on CTA Clicks
      for (let k = slashRipples.length - 1; k >= 0; k--) {
        const sl = slashRipples[k];
        sl.t += 0.085;
        if (sl.t >= 1) {
          slashRipples.splice(k, 1);
          continue;
        }
        const alpha = (1 - sl.t) * 0.9;
        const len = 18 + sl.t * 34;
        ctx.save();
        ctx.translate(sl.x, sl.y);
        ctx.rotate(sl.angle);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = sl.color;
        ctx.lineWidth = 2.2 * (1 - sl.t * 0.5);
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.quadraticCurveTo(0, -7 * (1 - sl.t), len, 0);
        ctx.stroke();
        ctx.rotate(Math.PI * 0.44);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4 * (1 - sl.t * 0.5);
        ctx.beginPath();
        ctx.moveTo(-len * 0.65, 0);
        ctx.lineTo(len * 0.65, 0);
        ctx.stroke();
        ctx.restore();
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
        p.rot += p.vrot * speedMul;
        if (p.y < -14) { p.y = h + 14; p.x = Math.random() * w; }
        if (p.x < -14) p.x = w + 14;
        if (p.x > w + 14) p.x = -14;
        const r = isSurgingNow ? p.r * 1.38 : p.r;
        const col = i % 3 === 0 ? accent2 : accent;
        const alpha = isSurgingNow ? Math.min(1, p.a + 0.28) : p.a;
        ctx.fillStyle = col;
        ctx.strokeStyle = col;
        if (!p.deep) {
          ctx.globalAlpha = alpha * 0.22;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha;
          drawClassParticle(p, r);
        } else {
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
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
 
function saveFromFindJobs(job) {
  const saved = tracker.save(job);
  if (saved) {
    jobHunt?.remember?.(job);
    const memo = preSaveNotes.get(job.id);
    if (memo) tracker.setNotes?.(job, memo);
  }
  return saved;
}

// #20 Collapsible Filter Dock
function syncFiltersCollapsed() {
  if (!filterDockBody || !collapseFiltersBtn) return;
  filterDockBody.hidden = filtersCollapsed;
  collapseFiltersBtn.setAttribute('aria-expanded', String(!filtersCollapsed));
  collapseFiltersBtn.textContent = filtersCollapsed ? '▼ Expand filters' : '▲ Compact';
  byId('filters')?.classList.toggle('is-collapsed', filtersCollapsed);
  updateFilterBadges();
}
syncFiltersCollapsed();
collapseFiltersBtn?.addEventListener('click', () => {
  filtersCollapsed = !filtersCollapsed;
  writeLocal('gatework-filters-collapsed', filtersCollapsed);
  syncFiltersCollapsed();
});

// #3 Share Search Deep-Link Button + URL Hydration on Boot
byId('share-search-btn')?.addEventListener('click', async () => {
  const deepUrl = syncShareUrl(false);
  try {
    await navigator.clipboard.writeText(deepUrl);
    showToast('Shareable search link copied ✓');
  } catch {
    showToast(deepUrl);
  }
});

(function hydrateFromUrlParams() {
  try {
    const sp = new URLSearchParams(window.location.search);
    let touched = false;
    if (sp.has('q')) { role.value = sp.get('q') || ''; touched = true; }
    if (sp.has('loc') && [...locationInput.options].some(o => o.value === sp.get('loc') || o.text === sp.get('loc'))) {
      locationInput.value = sp.get('loc');
      touched = true;
    }
    if (sp.has('mode') && ['all', 'remote', 'onsite'].includes(sp.get('mode'))) {
      workMode = sp.get('mode');
      document.querySelectorAll('#work-mode-group [data-work-mode]').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.workMode === workMode));
      });
      touched = true;
    }
    if (sp.has('rank') && radarRankFilters.has(sp.get('rank'))) {
      gateRankFilter = sp.get('rank');
      syncGateRankButtons();
      touched = true;
    }
    const targetJobId = sp.get('job');
    if (targetJobId) {
      const found = allJobs.find(j => j.id === targetJobId);
      if (found) viewListing(found);
    }
    if (touched) {
      updateFilterBadges();
      resetResults({ sync: false });
    }
  } catch {}
})();

// #6 1-Click Export Current Matches to CSV
byId('fj-export-csv')?.addEventListener('click', () => {
  if (!currentMatches.length) {
    showToast('No matching jobs to export');
    return;
  }
  const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const header = ['Title', 'Company', 'Location', 'Setup', 'Est_PHP_Monthly', 'Disclosed_Pay', 'PH_Eligibility', 'Shift_PHT', 'Gate_Rank', 'Source', 'Apply_URL'].join(',');
  const rows = currentMatches.map(m => {
    const j = m.job;
    const loc = formatJobLocation(j);
    const rawPay = extractCompensation(j.description);
    const pInfo = parseCompensationPhp(j.description);
    const rate = getGateRating(m.resumeMatch, Boolean(profile));
    const shift = detectPhShiftMeta(j)?.label || '';
    return [
      j.title,
      j.company,
      loc.short,
      loc.workplace || (isRemoteJob(j) ? 'Remote' : ''),
      pInfo?.phpMonthly || '',
      rawPay || '',
      jobEligibility(j).label,
      shift,
      rate.percent !== null ? `${rate.tier.toUpperCase()}-RANK (${rate.percent}%)` : '',
      j.source || '',
      externalUrl(j.applyUrl || j.url) || '',
    ].map(csvEsc).join(',');
  });
  const blob = new Blob(['\uFEFF' + [header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `gatework-matches-${getPhtDateString()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1200);
  showToast(`Exported ${currentMatches.length} matches to CSV ✓`);
});

// #17 Bulk Multi-Select Mode
function renderBatchBar() {
  const bar = byId('fj-batch-bar');
  const toggle = byId('fj-batch-toggle');
  if (toggle) toggle.setAttribute('aria-pressed', String(batchMode));
  if (!bar) return;
  bar.hidden = !batchMode;
  if (!batchMode) return;
  const count = batchSelectedIds.size;
  bar.replaceChildren(
    element('span', `${count} selected`),
    button('Select Visible', () => {
      for (const row of results.querySelectorAll('.job-row')) {
        if (row.dataset.jobId) batchSelectedIds.add(row.dataset.jobId);
      }
      renderResults();
    }, 'mini-pill'),
    button(`Save Selected (${count})`, () => {
      let savedCount = 0;
      for (const id of batchSelectedIds) {
        const found = currentMatches.find(m => m.job.id === id)?.job;
        if (found && saveFromFindJobs(found)) savedCount++;
      }
      batchSelectedIds.clear();
      renderResults();
      showToast(`Saved ${savedCount} quest${savedCount === 1 ? '' : 's'} to Pipeline ✓`);
    }, 'mini-pill primary'),
    button(`Hide Selected (${count})`, () => {
      let hiddenCount = 0;
      for (const id of batchSelectedIds) {
        const found = currentMatches.find(m => m.job.id === id)?.job;
        if (found) {
          hiddenIds.add(found.id);
          hiddenLabels.set(found.id, found.title);
          hiddenCount++;
        }
      }
      writeLocal(hiddenJobsKey, [...hiddenIds]);
      writeLocal(hiddenLabelsKey, [...hiddenLabels]);
      batchSelectedIds.clear();
      renderSavedSearches();
      renderResults();
      showToast(`Hid ${hiddenCount} listing${hiddenCount === 1 ? '' : 's'}`);
    }, 'mini-pill'),
    button('Done', () => {
      batchMode = false;
      batchSelectedIds.clear();
      renderResults();
    }, 'mini-pill')
  );
}

function syncShowTrackedBtn() {
  if (!showTrackedBtn) return;
  showTrackedBtn.setAttribute('aria-pressed', String(showTrackedInAll));
  showTrackedBtn.textContent = showTrackedInAll ? '👁 Hide applied/tracked' : '👁 Show applied/tracked';
}
syncShowTrackedBtn();
showTrackedBtn?.addEventListener('click', () => {
  const td = byId('fj-tools-dropdown');
  if (td) td.open = false;
  showTrackedInAll = !showTrackedInAll;
  writeLocal(showTrackedKey, showTrackedInAll);
  syncShowTrackedBtn();
  renderResults();
  showToast(showTrackedInAll ? 'Showing applied & tracked quests in All' : 'Hiding already-applied quests from All');
});

byId('fj-batch-toggle')?.addEventListener('click', () => {
  const td = byId('fj-tools-dropdown');
  if (td) td.open = false;
  batchMode = !batchMode;
  if (!batchMode) batchSelectedIds.clear();
  renderResults();
});

document.addEventListener('pointerdown', e => {
  const td = byId('fj-tools-dropdown');
  if (td?.open && !td.contains(e.target)) td.open = false;
});
document.addEventListener('keydown', e => {
  const td = byId('fj-tools-dropdown');
  if (e.key === 'Escape' && td?.open) td.open = false;
});

// #19 Daily Quest Pill click -> open Pipeline Daily Quest
byId('fj-daily-quest-pill')?.addEventListener('click', () => {
  setActivePage('pipeline');
  byId('sl-daily-quest-mount')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
updateDailyQuestToolbarPill();
renderRecentDropdown();
updateRoleSuggestionsDatalist();

// #1 Interactive Telemetry Cards (Active Gates -> Feed Health, Available Quests -> Job List)
byId('stat-feeds-card')?.addEventListener('click', openFeedHealthDialog);
byId('stat-matches-card')?.addEventListener('click', () => {
  if (gateRankFilter !== 'all') setGateRankFilter('all');
  byId('job-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// #2 Live Rotating [ ! ] SYSTEM FEED Ticker
function rotateSystemTicker() {
  const tickerEl = byId('sl-ticker-text');
  if (!tickerEl || document.hidden) return;
  const lines = [];
  const medStr = marketMedianPhp > 10000 ? ` · Live PH Remote Median: ~₱${Math.round(marketMedianPhp / 1000)}k/mo` : '';
  lines.push(`${allJobs.length || 500}+ Philippine & Remote Dungeon Gates active${medStr} · Press / to search or Ctrl+K for Console.`);
  if (profile && currentMatches.length) {
    const topM = currentMatches[0];
    const r = getGateRating(topM.resumeMatch, true);
    if (r.percent !== null) {
      lines.push(`TOP LOCKED GATE: [${r.tier.toUpperCase()}-RANK · ${r.percent}%] ${topM.job.title} @ ${topM.job.company || 'Employer'}`);
    }
  } else if (currentMatches[0]?.job) {
    lines.push(`FRESH GATE DETECTED: ${currentMatches[0].job.title} @ ${currentMatches[0].job.company || 'Employer'}`);
  }
  if (topSkills.length) {
    lines.push(`HIGH-DEMAND SKILLS TODAY: ${topSkills.slice(0, 5).map(s => `${s.label} (${s.count})`).join(' · ')}`);
  }
  const todayPht = getPhtDateString();
  const appToday = tracker.list().filter(e => e.appliedAt === todayPht).length;
  lines.push(`DAILY QUEST STATUS: ${Math.min(3, appToday)}/3 Applications submitted today · Press D for Instant Random Quest.`);
  tickerStep = (tickerStep + 1) % lines.length;
  tickerEl.textContent = lines[tickerStep];
}
setInterval(rotateSystemTicker, 7000);

// #3 Slim Hero HUD Toggle
function syncHeroSlimMode() {
  heroSection?.classList.toggle('is-slim-hud', heroSlimMode);
  if (heroSlimBtn) {
    heroSlimBtn.setAttribute('aria-pressed', String(heroSlimMode));
    heroSlimBtn.textContent = heroSlimMode ? '▼ Expand HUD' : '▲ Slim HUD';
  }
}
syncHeroSlimMode();
heroSlimBtn?.addEventListener('click', () => {
  heroSlimMode = !heroSlimMode;
  writeLocal('gatework-hero-slim', heroSlimMode);
  syncHeroSlimMode();
});

// #5 Paste Plain-Text Résumé Option in Vault
if (resumePasteInput) {
  if (resumeText) resumePasteInput.value = resumeText;
  resumePasteInput.addEventListener('input', () => {
    resumeDraft = resumePasteInput.value;
  });
}

// #7 1-Click Build Smart Search from Active Résumé
byId('resume-auto-query')?.addEventListener('click', () => {
  const activeProf = profile || (resumeDraft.trim().length >= 25 ? resumeProfile(resumeDraft) : null);
  if (!activeProf) {
    showToast('Upload or paste your résumé first to generate a tailored search');
    resumePasteInput?.focus();
    return;
  }
  const groups = activeProf.groups.slice(0, 3).map(g => g.label);
  const terms = activeProf.terms.slice(0, 3);
  const built = (groups.length ? groups : terms).join(' OR ');
  if (!built) {
    showToast('Add more skill keywords to your résumé first');
    return;
  }
  role.value = built;
  sort.value = 'ph-fit';
  updateFilterBadges();
  resetResults({ sync: true });
  if (resumePanel) resumePanel.open = false;
  byId('live-jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast(`🎯 Smart search built: ${built}`);
});

// #15 Seamless Auto-Pagination on Scroll inside #job-results
results?.addEventListener('scroll', () => {
  if (loading || visibleCount >= currentMatches.length) return;
  if (results.scrollTop + results.clientHeight >= results.scrollHeight - 130) {
    const prevCount = visibleCount;
    visibleCount = Math.min(currentMatches.length, visibleCount + pageSize);
    if (visibleCount > prevCount) {
      const nextRows = currentMatches.slice(prevCount, visibleCount).map(makeRow);
      results.append(...nextRows);
      const moreBtn = byId('more-jobs');
      if (moreBtn) {
        moreBtn.hidden = currentMatches.length <= visibleCount;
        if (!moreBtn.hidden) {
          const nextChunk = Math.min(pageSize, currentMatches.length - visibleCount);
          moreBtn.textContent = `Showing ${visibleCount} of ${currentMatches.length} · Load ${nextChunk} more`;
        }
      }
    }
  }
}, { passive: true });

jobHunt = initJobHunt({
  huntMount: document.querySelector('#live-jobs .sl-live-actions'),
  outcomesMount: byId('application-tracker')?.querySelector('.tracker-view-switch') || byId('application-tracker'),
  getMatches: () => currentMatches,
  getCriteria: () => [currentSearch.query, currentSearch.scope, locationInput.value, sourceInput.value, workMode, age.value, findJobsTools.view].join('|'),
  getSearch: job => currentMatches.some(item => item.job.id === job.id) ? currentSearch : openedSearch?.id === job.id ? openedSearch.search : null,
  getEntries: () => tracker.list(),
  getAccountId: () => account?.getUser?.()?.id,
  wasViewed: job => postingKeys(job).some(id => viewedIds.has(id)),
  isSaved: job => tracker.isSaved(job),
  isAvailable: job => !deadJobIds.has(job.id) && !['closed', 'recheck'].includes(findJobsTools.history.verification(job).status),
  save: job => {
    const saved = saveFromFindJobs(job);
    if (saved) showToast('Saved to Pipeline', () => undoSave(job));
    return saved;
  },
  open: job => {
    viewListing(job);
    detail.focus({ preventScroll: true });
    detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  forge: job => {
    application.open(job);
  },
  describe: job => {
    const location = formatJobLocation(job);
    const eligibility = jobEligibility(job).label;
    const rawPay = extractCompensation(job.description);
    const payInfo = parseCompensationPhp(job.description);
    const pay = rawPay ? formatNormalizedPayBadge(rawPay, payInfo) : '';
    const fit = profile ? analyzeJobFit(job, profile) : null;
    const rating = getGateRating(fit, Boolean(profile));
    const shift = detectPhShiftMeta(job)?.label || '';
    const facts = [eligibility !== 'Eligibility unclear' ? eligibility : '', location.workplace, pay ? 'Pay: ' + pay : ''].filter(Boolean);
    return {
      location: location.short,
      rank: rating.percent !== null ? `${rating.tier.toUpperCase()}-RANK · ${rating.percent}%` : '',
      pay,
      eligibility: eligibility !== 'Eligibility unclear' ? eligibility : '',
      shift,
      reason: facts.length ? facts.join(' · ') : 'A strong match for your current filters.',
    };
  },
});

(function initWorkbenchSplitResizer() {
  const resizer = byId('fj-split-resizer');
  const workbench = resizer?.closest('.workbench');
  if (!resizer || !workbench) return;
  const splitStorageKey = 'gatework-workbench-split';
  const clampPct = v => Math.max(30, Math.min(52, Number(v) || 39.5));

  const applySplitPct = pct => {
    const clean = Number(clampPct(pct).toFixed(1));
    workbench.style.setProperty('--fj-left-col', `${clean}%`);
    resizer.setAttribute('aria-valuenow', String(clean));
    return clean;
  };

  resizer.setAttribute('aria-valuemin', '30');
  resizer.setAttribute('aria-valuemax', '52');
  const storedSplit = Number(readLocal(splitStorageKey, 0));
  if (storedSplit >= 30 && storedSplit <= 52) {
    applySplitPct(storedSplit);
  } else {
    resizer.setAttribute('aria-valuenow', '39.5');
  }

  let dragging = false;
  resizer.addEventListener('pointerdown', e => {
    if (e.button !== 0 || matchMedia('(max-width: 860px)').matches) return;
    dragging = true;
    resizer.classList.add('is-dragging');
    resizer.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  resizer.addEventListener('pointermove', e => {
    if (!dragging) return;
    const rect = workbench.getBoundingClientRect();
    if (rect.width < 560) return;
    const rawPct = ((e.clientX - rect.left) / rect.width) * 100;
    applySplitPct(rawPct);
  });

  const endDrag = e => {
    if (!dragging) return;
    dragging = false;
    resizer.classList.remove('is-dragging');
    try { resizer.releasePointerCapture(e.pointerId); } catch {}
    const cur = Number(resizer.getAttribute('aria-valuenow') || 39.5);
    writeLocal(splitStorageKey, cur);
  };
  resizer.addEventListener('pointerup', endDrag);
  resizer.addEventListener('pointercancel', endDrag);

  resizer.addEventListener('dblclick', () => {
    workbench.style.removeProperty('--fj-left-col');
    resizer.setAttribute('aria-valuenow', '39.5');
    try { localStorage.removeItem(splitStorageKey); } catch {}
    showToast('Split view width reset');
  });

  resizer.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const cur = Number(resizer.getAttribute('aria-valuenow') || 39.5);
    const next = applySplitPct(cur + (e.key === 'ArrowRight' ? 2 : -2));
    writeLocal(splitStorageKey, next);
  });

  document.querySelectorAll('[data-split-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pct = Number(btn.dataset.splitPreset) || 39.5;
      const clean = applySplitPct(pct);
      writeLocal(splitStorageKey, clean);
      const td = byId('fj-tools-dropdown');
      if (td) td.open = false;
      showToast(`Split layout set to ${Math.round(clean)}/${100 - Math.round(clean)}`);
    });
  });
})();

// ===== Tracks 3, 8, 9 & 10 Endgame, Immersion, Triage & PWA Wiring =====
(function initEndgameAndTracks() {
  const closeHudMenu = () => {
    const m = byId('sl-hud-menu');
    if (m) m.open = false;
  };

  function buildEndgameStats() {
    const entries = tracker?.list?.() || [];
    const outreach = tracker?.getOutreach?.() || [];
    const g = tracker?.getGamification?.();
    const xp = g?.xp || 0;
    const level = xpToLevel(xp);
    const hp = tracker?.getHunterState?.() || {};
    const enhVals = Object.values(soloState?.gearEnhancements || {}).map(Number).filter(Number.isFinite);
    return {
      entries,
      level,
      xp,
      hasResume: Boolean(resumeText.trim()),
      totalEntries: entries.length,
      appliedTotal: entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length,
      interviewsTotal: entries.filter(e => ['Interviewing', 'Offer'].includes(e.status)).length,
      offersTotal: entries.filter(e => e.status === 'Offer').length,
      outreachCount: outreach.length,
      bossClears: Number(soloState?.bossClears) || 0,
      streakDays: Number(g?.streak) || 0,
      vaultCount: Array.isArray(resumeVault) ? resumeVault.length : 0,
      guildName: hp.hunterGuild || '',
      ownedGearCount: Array.isArray(soloState?.ownedGearIds) ? soloState.ownedGearIds.length : 0,
      maxEnhance: enhVals.length ? Math.max(...enhVals) : 0,
      hasRune: Object.keys(soloState?.weaponRunes || {}).length > 0,
      towerClaimedFloor: Number(soloState?.towerClaimedFloor) || 0,
    };
  }

  // #23 Rapid Flashcard Triage Deck
  byId('fj-triage-btn')?.addEventListener('click', () => {
    if (!currentMatches.length) {
      showToast('Wait for live Dungeon Gates to finish scanning first');
      return;
    }
    playSystemChime('unfold');
    openTriageDeckModal({
      matches: currentMatches,
      isViewed: id => viewedIds.has(id),
      onInspect: job => viewListing(job),
      notify: showToast,
      onSave: job => {
        if (saveFromFindJobs(job)) showToast(`Saved "${job.title}" ✓`);
      },
      onApply: job => {
        const url = externalUrl(job.applyUrl || job.url);
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
        tracker.markApplied(job);
        showToast(`Opened & marked "${job.title}" Applied ✓`);
      },
      onHide: job => hideListing(job),
      onSnooze: job => {
        findJobsTools.snoozeJob?.(job, 72);
        renderResults();
        showToast('Snoozed for 72h');
      },
      onForge: job => application.open(job),
    });
  });

  // #33 Batch Open Top 5 & Export Study Packet
  byId('fj-open-top5')?.addEventListener('click', () => {
    const td = byId('fj-tools-dropdown');
    if (td) td.open = false;
    const top5 = currentMatches.slice(0, 5).map(m => m.job);
    if (!top5.length) {
      showToast('No matching quests to open');
      return;
    }
    top5.forEach(j => {
      saveFromFindJobs(j);
      const u = externalUrl(j.applyUrl || j.url);
      if (u) window.open(u, '_blank', 'noopener,noreferrer');
    });
    showToast(`Saved & launched top ${top5.length} quests ↗`);
  });

  byId('fj-export-study')?.addEventListener('click', () => {
    const td = byId('fj-tools-dropdown');
    if (td) td.open = false;
    const top5 = currentMatches.slice(0, 5).map(m => m.job);
    if (!top5.length) {
      showToast('No matching quests to export');
      return;
    }
    const md = [
      `# GATEWORK — Top ${top5.length} Raid Study Packet (${getPhtDateString()})`,
      ...top5.map((j, idx) => [
        `\n## ${idx + 1}. ${j.title} — ${j.company || 'Employer'}`,
        `- **Location:** ${formatJobLocation(j).short}`,
        `- **Pay:** ${extractCompensation(j.description) || 'Not disclosed'}`,
        `- **Apply URL:** ${externalUrl(j.applyUrl || j.url) || 'N/A'}`,
        `\n${String(j.description || '').slice(0, 2200)}`,
      ].join('\n')),
    ].join('\n\n---\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `gatework-study-packet-${getPhtDateString()}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1200);
    showToast(`Exported Top ${top5.length} Study Packet (.md) ✓`);
  });

  // #76 & #77 Guild Leaderboard Tab & Guild Banner Save
  byId('sl-lb-tabs')?.querySelectorAll('[data-lb-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLeaderboardTab = btn.dataset.lbTab || 'hunters';
      byId('sl-lb-tabs')?.querySelectorAll('[data-lb-tab]').forEach(b => {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.setAttribute('aria-pressed', String(active));
      });
      if (latestLeaderboardData) renderLeaderboardView(latestLeaderboardData);
      else loadLeaderboard();
    });
  });

  byId('sl-guild-meta-save')?.addEventListener('click', async () => {
    const crest = byId('sl-guild-crest-select')?.value || '⚔';
    const motto = (byId('sl-guild-motto-input')?.value || '').trim().slice(0, 80);
    soloState.guildCrest = crest;
    soloState.guildMotto = motto;
    saveSoloState({ sync: true });
    if (account?.isSignedIn?.()) await account.flushSync?.();
    playSystemChime('quest');
    showToast('Saved Guild Crest & Motto ✓');
    loadLeaderboard();
  });

  // #78 Hunter Titles Codex + #86 Chronicle + #95 Evolution Tree
  byId('sl-titles-btn')?.addEventListener('click', () => {
    closeHudMenu();
    playSystemChime('unfold');
    openHunterTitlesModal({
      stats: buildEndgameStats(),
      soloState,
      hunterState: tracker?.getHunterState?.() || {},
      onEquipTitle: nextTitle => {
        soloState.equippedTitle = nextTitle;
        saveSoloState({ sync: true });
        tracker?.refreshIdentity?.();
        updatePipelineStats();
        playSystemChime('reward');
        if (nextTitle) announceSystemVoice(`Title Equipped: ${nextTitle}.`);
        showToast(nextTitle ? `🏅 Equipped Title: "${nextTitle}"!` : 'Unequipped Hunter Title');
      },
      onOpenEvoMap: () => {
        launchConstellationTree();
      },
    });
  });

  // #80 Demon Castle 100-Floor Career Tower
  byId('sl-tower-btn')?.addEventListener('click', () => {
    closeHudMenu();
    playSystemChime('unfold');
    openDemonCastleModal({
      stats: buildEndgameStats(),
      soloState,
      onClaimFloor: floorObj => {
        soloState.towerClaimedFloor = Math.max(soloState.towerClaimedFloor || 0, floorObj.floor);
        soloState.bonusGold = (soloState.bonusGold || 0) + floorObj.gold;
        if (floorObj.keyRank) {
          const curK = soloState.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 };
          soloState.dungeonKeys = { ...curK, [floorObj.keyRank]: (curK[floorObj.keyRank] || 0) + 1 };
        }
        saveSoloState({ sync: true });
        playSystemChime('levelup');
        triggerShockwave('#fbbf24');
        announceSystemVoice(`Floor ${floorObj.floor}: ${floorObj.boss} conquered! +${floorObj.gold} Gold${floorObj.keyRank ? `, +1 ${floorObj.keyRank}-Key` : ''}.`);
        showToast(`🏰 Floor ${floorObj.floor} Conquered! +${floorObj.gold} G${floorObj.keyRank ? ` & +1 ${floorObj.keyRank}-Key` : ''}!`);
      },
    });
  });

  // #81 & #82 Blacksmith Rune Anvil
  byId('sl-anvil-btn')?.addEventListener('click', () => {
    closeHudMenu();
    playSystemChime('unfold');
    openBlacksmithAnvilModal({
      soloState,
      getGold: () => getCurrentGoldInfo().gold,
      onEnhanceGear: (itemId, nextLvl, cost) => {
        const curGold = getCurrentGoldInfo().gold;
        if (curGold < cost) {
          playSystemChime('ping');
          showToast(`Need ${cost - curGold} more Hunter Gold to temper to +${nextLvl}`);
          return;
        }
        soloState.goldSpent = (soloState.goldSpent || 0) + cost;
        soloState.gearEnhancements = { ...(soloState.gearEnhancements || {}), [itemId]: nextLvl };
        saveSoloState({ sync: true });
        tracker?.refreshIdentity?.();
        playSystemChime('reward');
        triggerShockwave('#fbbf24');
        announceSystemVoice(`Anvil tempered ${GEAR_BY_ID[itemId]?.name || 'Gear'} to +${nextLvl}.`);
        showToast(`🔨 Tempered ${GEAR_BY_ID[itemId]?.name || 'Gear'} to +${nextLvl}!`);
      },
      onSocketRune: (weaponId, rune) => {
        const curGold = getCurrentGoldInfo().gold;
        if (curGold < rune.price) {
          playSystemChime('ping');
          showToast(`Need ${rune.price - curGold} more Hunter Gold to socket ${rune.name}`);
          return;
        }
        soloState.goldSpent = (soloState.goldSpent || 0) + rune.price;
        soloState.weaponRunes = { ...(soloState.weaponRunes || {}), [weaponId]: rune.id };
        saveSoloState({ sync: true });
        tracker?.refreshIdentity?.();
        playSystemChime('reward');
        triggerShockwave('#38bdf8');
        announceSystemVoice(`Socketed ${rune.name} onto ${GEAR_BY_ID[weaponId]?.name || 'Weapon'}.`);
        showToast(`${rune.icon} Socketed ${rune.name}!`);
      },
    });
  });

  // #79 Class-Adaptive Offline Recon Patrol (Shadow Soldiers ONLY for Shadow Monarch!)
  const launchPatrol = (hrs = 4) => {
    const freshPool = (currentMatches.length ? currentMatches.map(m => m.job) : allJobs).slice(0, 3);
    const activeCls = tracker?.getActiveStageVisual?.()?.name || tracker?.getHunterClass?.() || 'ASSASSIN';
    const pm = getClassPatrolMeta(activeCls);
    openShadowPatrolModal({
      freshJobs: freshPool,
      hoursAway: hrs,
      hunterClass: activeCls,
      onOpenJob: j => {
        setActivePage('jobs');
        viewListing(j);
      },
      onClaimPatrol: () => {
        const todayPht = getPhtDateString();
        if (soloState.lastPatrolDate === todayPht) {
          showToast(`${pm.patrolName} bounty already claimed today`);
          return;
        }
        soloState.lastPatrolDate = todayPht;
        grantScaledReward({ bonusGold: 3 });
        saveSoloState({ sync: true });
        playSystemChime('reward');
        showToast(`${pm.icon} Claimed +3 G ${pm.patrolName} Bounty!`);
      },
    });
  };
  byId('sl-patrol-btn')?.addEventListener('click', () => {
    closeHudMenu();
    playSystemChime('unfold');
    launchPatrol(lastVisitTs ? Math.max(1, (Date.now() - lastVisitTs) / 3600000) : 4);
  });
  if (lastVisitTs > 0 && Date.now() - lastVisitTs >= 4 * 3600000 && !shadowPatrolShown) {
    shadowPatrolShown = true;
    setTimeout(() => {
      if (!document.querySelector('dialog[open]') && allJobs.length) {
        launchPatrol((Date.now() - lastVisitTs) / 3600000);
      }
    }, 3800);
  }

  // #99 & #103 System Diagnostics & 5-Point Restore
  const launchDiagnostics = () => {
    closeHudMenu();
    byId('account-dialog')?.close?.();
    playSystemChime('unfold');
    openDiagnosticsAndRestoreModal({
      account,
      feedsCount: feeds.length + remoteBoardNames.length,
      jobsCount: allJobs.length,
      workerActive: Boolean(searchWorker),
      onRestoreSnapshot: snapState => {
        if (!snapState) return;
        applyCloudWorkspaceState(snapState);
        if (Array.isArray(snapState.applications)) tracker.replaceAll?.(snapState.applications);
        account?.scheduleSync?.();
        showToast('Restored workspace snapshot ✓');
      },
    });
  };
  byId('sl-diagnostics-btn')?.addEventListener('click', launchDiagnostics);
  byId('account-open-diagnostics')?.addEventListener('click', launchDiagnostics);

  // #87 Dual-Language System Voice Announcer (Off / EN / JP Isekai Anime), #92 Sound Pack & #96 Streamer Privacy Blur
  const voiceBtn = byId('sl-voice-toggle');
  const syncVoiceBtn = () => {
    const mode = getVoiceMode();
    const on = mode !== 'off';
    voiceBtn?.setAttribute('aria-pressed', String(on));
    const vText = mode === 'jp' ? '🗣 Voice: RAPHAEL JP' : mode === 'en' ? '🗣 Voice: EN' : '🗣 Voice: Off';
    if (voiceBtn) voiceBtn.textContent = vText;
    const qmVoice = byId('sl-qm-voice');
    if (qmVoice) qmVoice.textContent = vText;
  };
  syncVoiceBtn();
  voiceBtn?.addEventListener('click', () => {
    const next = cycleVoiceMode();
    syncVoiceBtn();
    if (next === 'jp') {
      announceSystemVoice('Raphael Japanese System Voice online.', { forceMode: 'jp' });
      showToast('🗣 System Voice: RAPHAEL JAPANESE (大賢者 · 智慧之王ラファエル)');
    } else if (next === 'en') {
      announceSystemVoice('System Notification. English Hunter Voice online.', { forceMode: 'en' });
      showToast('🗣 System Voice: ENGLISH (Hunter System)');
    } else {
      try { window.speechSynthesis?.cancel?.(); } catch {}
      showToast('🗣 System Voice Announcer OFF');
    }
  });

  const packBtn = byId('sl-soundpack-btn');
  const syncPackBtn = () => {
    const p = getSoundPack();
    const label = p === 'monarch' ? 'Monarch' : p === 'minimal' ? 'Minimal' : 'Classic';
    if (packBtn) packBtn.textContent = `🎹 ${label}`;
  };
  syncPackBtn();
  packBtn?.addEventListener('click', () => {
    const next = cycleSoundPack();
    syncPackBtn();
    playSystemChime('quest');
    showToast(`HUD Sound Pack: ${next.toUpperCase()}`);
  });

  const blurBtn = byId('sl-privacy-blur-btn');
  setPrivacyBlurEnabled(isPrivacyBlurEnabled());
  const syncBlurBtn = () => {
    const on = isPrivacyBlurEnabled();
    blurBtn?.setAttribute('aria-pressed', String(on));
    if (blurBtn) blurBtn.textContent = on ? '👁 Blur: On' : '👁 Blur: Off';
  };
  syncBlurBtn();
  blurBtn?.addEventListener('click', () => {
    const next = setPrivacyBlurEnabled(!isPrivacyBlurEnabled());
    syncBlurBtn();
    showToast(next ? '👁 Streamer Privacy Blur ON (emails, notes & résumé hidden)' : '👁 Streamer Privacy Blur OFF');
  });

  // #101 Device-Only Gemini Key Lock & Encrypted Server Vault Manager
  const devGemCheck = byId('account-device-only-gemini');
  if (devGemCheck) {
    try { devGemCheck.checked = localStorage.getItem('gatework-device-only-gemini') === '1'; } catch {}
    devGemCheck.addEventListener('change', async () => {
      try { localStorage.setItem('gatework-device-only-gemini', devGemCheck.checked ? '1' : '0'); } catch {}
      if (devGemCheck.checked && account?.isSignedIn?.()) {
        await fetch('/api/polish', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'clear-key' }),
        }).catch(() => null);
        account.setHasVaultAiKey?.(false);
      }
      account?.refreshVaultUi?.();
      showToast(devGemCheck.checked ? '🔒 Device-only mode ON (server vault cleared)' : '☁ Encrypted Server Vault enabled for AI key');
    });
  }
  byId('account-ai-vault-btn')?.addEventListener('click', async () => {
    const entered = await slPrompt({
      tag: 'HUNTER VAULT · AES-256-GCM ENCRYPTED API KEY',
      title: 'Manage Gemini API Key',
      message: 'Paste a Gemini API key to store it encrypted on the server, or submit empty to wipe it.',
      detail: 'Raw API keys are never returned to the browser, never placed in URLs, and never exported in backups.',
      linkHref: 'https://aistudio.google.com/apikey',
      linkText: '✦ Get a free key at Google AI Studio ↗',
      placeholder: 'AIzaSy… (leave empty to clear)',
      secret: true,
      allowEmpty: true,
      confirmText: '🔒 Save to Vault',
      cancelText: 'Cancel',
      tone: 'system',
    });
    if (entered === null) return;
    const cleaned = entered.trim().replace(/^["']|["']$/g, '');
    if (!cleaned) {
      try { localStorage.removeItem('job-radar-gemini-key'); } catch {}
      if (account?.isSignedIn?.()) {
        await fetch('/api/polish', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'clear-key' }),
        }).catch(() => null);
        account.setHasVaultAiKey?.(false);
      }
      account?.refreshVaultUi?.();
      showToast('🔑 Cleared Gemini API key from vault & browser');
      return;
    }
    let deviceOnly = false;
    try { deviceOnly = localStorage.getItem('gatework-device-only-gemini') === '1'; } catch {}
    if (account?.isSignedIn?.() && !deviceOnly) {
      const res = await fetch('/api/polish', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save-key', apiKey: cleaned }),
      }).catch(() => null);
      const data = await res?.json?.().catch(() => null);
      if (res?.ok && data?.ok) {
        try { localStorage.removeItem('job-radar-gemini-key'); } catch {}
        account.setHasVaultAiKey?.(true);
        showToast(`🔒 Encrypted & stored in Hunter Vault (${data.maskedKey || 'hidden'}) ✓`);
        return;
      }
      showToast(data?.error || 'Invalid API key format.');
      return;
    }
    try { localStorage.setItem('job-radar-gemini-key', cleaned); } catch {}
    account?.refreshVaultUi?.();
    showToast('🔒 Saved Gemini API key on this device only');
  });

  // #102 Mobile Sticky Bottom HUD Navigation Bar
  byId('sl-mobile-bottom-nav')?.querySelectorAll('[data-mobile-nav]').forEach(btn => {
    btn.addEventListener('click', e => {
      const target = btn.dataset.mobileNav;
      if (target === 'modules') {
        e.stopPropagation();
        const hud = byId('sl-hud-menu');
        if (hud) {
          hud.open = !hud.open;
          btn.setAttribute('aria-expanded', String(hud.open));
          if (hud.open) {
            hud.querySelector('.sl-hud-popover button')?.focus({ preventScroll: true });
          }
        }
        return;
      }
      const hud = byId('sl-hud-menu');
      if (hud?.open) hud.open = false;
      setActivePage(target);
      byId('sl-mobile-bottom-nav')?.querySelectorAll('[data-mobile-nav]').forEach(b => {
        if (b === btn) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
    });
  });

  // #84 Emergency Quest Flash Challenge (Once per PHT day)
  const emBanner = byId('sl-emergency-banner');
  const checkEmergencyQuest = () => {
    if (!emBanner || soloState.emergencyClaimedDate === getPhtDateString() || !currentMatches.length) return;
    const target = currentMatches[0]?.job;
    if (!target) return;
    emBanner.hidden = false;
    emBanner.replaceChildren(
      element('strong', '🚨 [ EMERGENCY QUEST ] FLASH GATE BREAK:'),
      element('span', `${target.title} @ ${target.company || 'Employer'} — Inspect & Save for +8 G!`),
      button('⚡ Claim Raid', () => {
        saveFromFindJobs(target);
        viewListing(target);
        soloState.emergencyClaimedDate = getPhtDateString();
        soloState.bonusGold = (soloState.bonusGold || 0) + 8;
        saveSoloState({ sync: true });
        emBanner.hidden = true;
        playSystemChime('levelup');
        triggerShockwave('#f43f5e');
        showToast('🚨 Emergency Quest Cleared! +8 🪙 Hunter Gold!');
      }, 'mini-pill primary'),
      button('×', () => { emBanner.hidden = true; }, 'mini-pill')
    );
  };
  setTimeout(checkEmergencyQuest, 4500);

  // #98 & #105 Fetch Edge Snapshot / Global Admin Broadcast Banner
  const bcBanner = byId('sl-broadcast-banner');
  const renderBroadcast = msg => {
    if (!bcBanner) return;
    const clean = String(msg || '').trim();
    if (!clean) {
      bcBanner.hidden = true;
      bcBanner.replaceChildren();
      return;
    }
    bcBanner.hidden = false;
    bcBanner.replaceChildren(
      element('strong', '📡 [ ASSOCIATION BROADCAST ]'),
      element('span', clean),
      button('×', () => { bcBanner.hidden = true; }, 'mini-pill')
    );
    const adminIn = byId('sl-admin-broadcast-input');
    if (adminIn && !adminIn.value) adminIn.value = clean;
  };
  fetch('/api/feeds-snapshot', { credentials: 'same-origin' })
    .then(r => (r.ok ? r.json() : null))
    .then(d => {
      if (d?.broadcast) renderBroadcast(d.broadcast);
    })
    .catch(() => {});

  const saveAdminBroadcast = async text => {
    if (!account?.isAdmin?.()) return;
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set-broadcast', message: text }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        renderBroadcast(data.broadcast);
        showToast(data.broadcast ? '📡 Published Global Broadcast Banner ✓' : 'Broadcast Banner cleared');
      }
    } catch {
      showToast('Unable to update broadcast banner');
    }
  };
  byId('sl-admin-broadcast-save')?.addEventListener('click', () => {
    saveAdminBroadcast(byId('sl-admin-broadcast-input')?.value || '');
  });
  byId('sl-admin-broadcast-clear')?.addEventListener('click', () => {
    const inp = byId('sl-admin-broadcast-input');
    if (inp) inp.value = '';
    saveAdminBroadcast('');
  });

  // #9 Auto-open Shareable Public Hunter Dossier when ?dossier= or ?hunter= URL param is visited
  try {
    const bootSearch = typeof location !== 'undefined' ? String(location.search || '') : '';
    if (bootSearch) {
      const bootParams = new URLSearchParams(bootSearch);
      const rawDossier = bootParams.get('dossier');
      const rawHunterId = (bootParams.get('hunter') || '').replace(/^#/, '').trim();
      if (rawDossier) {
        const parsed = decodePublicDossier(rawDossier);
        if (parsed) setTimeout(() => openPublicDossierModal(parsed), 240);
      } else if (rawHunterId) {
        fetch('/api/leaderboard', { credentials: 'same-origin' })
          .then(r => (r.ok ? r.json() : null))
          .then(d => {
            const hit = (d?.rankings || []).find(
              x => String(x.publicHunterId || '').toUpperCase() === rawHunterId.toUpperCase()
            );
            if (hit) openPublicDossierModal(leaderboardRowToDossier(hit));
          })
          .catch(() => {});
      }
    }
  } catch {}

  // Wire Always-Visible Hunter System Command Deck (#sl-quick-modules-bar)
  byId('sl-quick-modules-bar')?.addEventListener('click', e => {
    const btn = e.target?.closest?.('button');
    if (!btn) return;
    if (btn.dataset.qmOpen === 'license') {
      openHunterLicense();
      return;
    }
    if (btn.dataset.qmOpen === 'evolve') {
      openEvolveDialog(tracker.getEvolutionPayload?.());
      return;
    }
    const targetId = btn.dataset.qmClick;
    if (targetId) {
      byId(targetId)?.click();
    }
  });

  // Activate Universal Solo Leveling Vector Rune Renderer across all live DOM text & mutations
  initGateworkDomVectorizer();

  // #97 Register PWA Service Worker safely on HTTPS / localhost
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
