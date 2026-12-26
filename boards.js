const PINNED_KEY = 'gatework-pinned-portals-v1';
const SWEPT_KEY = 'gatework-swept-portals-v1';
const CUSTOM_PORTALS_KEY = 'gatework-custom-portals-v1';
const SWEEP_DAILY_KEY = 'gatework-portal-sweep-daily-v1';

const urlWith = (base, params) => {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  return url.href;
};

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function todayPhtStr() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  } catch {
    return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  }
}

function formatSweptAgo(ts) {
  if (!ts) return 'Unchecked today';
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'Swept just now';
  if (diffMin < 60) return `Swept ${diffMin}m ago`;
  const hrs = Math.floor(diffMin / 60);
  if (hrs < 24) return `Swept ${hrs}h ago`;
  return `Swept ${Math.floor(hrs / 24)}d ago`;
}

function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export const ATS_XRAY_SITES = [
  ['greenhouse', 'Greenhouse', 'site:boards.greenhouse.io OR site:job-boards.greenhouse.io'],
  ['lever', 'Lever', 'site:jobs.lever.co'],
  ['ashby', 'Ashby', 'site:jobs.ashbyhq.com'],
  ['workday', 'Workday', 'site:myworkdayjobs.com'],
  ['bamboohr', 'BambooHR', 'site:bamboohr.com/careers OR site:bamboohr.com/jobs'],
  ['smartrecruiters', 'SmartRecruiters', 'site:jobs.smartrecruiters.com'],
  ['pinpoint', 'Pinpoint', 'site:pinpointhq.com'],
  ['teamtailor', 'Teamtailor', 'site:teamtailor.com/jobs'],
  ['breezy', 'BreezyHR', 'site:breezy.hr'],
  ['recruitee', 'Recruitee', 'site:recruitee.com/o/'],
  ['jazzhr', 'JazzHR', 'site:applytojob.com'],
];

export function countCuratedPortals() {
  return platforms('QA', 'Philippines', 7).length + officialPlatforms.length;
}

export function buildAtsXrayUrl({
  keyword = '',
  atsIds = ['greenhouse', 'lever', 'ashby', 'workday', 'bamboohr'],
  phOnly = true,
  remoteOnly = true,
  recency = 'w', // 'd' 24h, 'w' 7d, 'm' 30d, '' any
  excludeSenior = true,
  linkedinPosts = false,
} = {}) {
  const cleanKw = String(keyword || '').trim();
  if (linkedinPosts) {
    const parts = [
      'site:linkedin.com/posts',
      '"hiring"',
      cleanKw ? `"${cleanKw.replace(/"/g, '')}"` : '("remote" OR "virtual assistant" OR "annotator" OR "analyst")',
      phOnly ? '("Philippines" OR "Filipino" OR "PH" OR "APAC")' : '',
      remoteOnly ? '("remote" OR "work from home" OR "WFH")' : '',
      excludeSenior ? '-senior -director -principal' : '',
    ].filter(Boolean);
    return urlWith('https://www.google.com/search', {
      q: parts.join(' '),
      tbs: recency ? `qdr:${recency}` : 'qdr:w',
    });
  }
  const chosen = ATS_XRAY_SITES.filter(([id]) => atsIds.includes(id)).map(([, , expr]) => expr);
  const siteClause = chosen.length ? `(${chosen.join(' OR ')})` : '(site:job-boards.greenhouse.io OR site:jobs.lever.co OR site:jobs.ashbyhq.com)';
  const parts = [
    siteClause,
    cleanKw || '',
    phOnly ? '("Philippines" OR "Manila" OR "APAC" OR "Worldwide")' : '',
    remoteOnly ? '("Remote" OR "Work from Home")' : '',
    excludeSenior ? '-senior -lead -principal -director -phd' : '',
  ].filter(Boolean);
  return urlWith('https://www.google.com/search', {
    q: parts.join(' '),
    tbs: recency ? `qdr:${recency}` : '',
  });
}

function platforms(q, location, days) {
  const remote = location === 'Remote';
  const place = remote ? 'Philippines' : location === 'Anywhere' ? '' : location;
  const keyword = remote && q ? `${q} remote` : q || (remote ? 'remote' : '');
  const slug = value => encodeURIComponent(value.toLowerCase().trim().replace(/\s+/g, '-'));
  const indexed = days ? (days === 1 ? 'qdr:d' : days === 7 ? 'qdr:w' : days === 30 ? 'qdr:m' : 'qdr:d3') : '';
  const linkedinDays = days === 3 ? 7 : days;

  return [
    ['in', 'LinkedIn Jobs', 'Global + PH', 'Newest openings · filter by Remote & PH', urlWith('https://www.linkedin.com/jobs/search/', { keywords: q, location: place, f_TPR: linkedinDays ? `r${linkedinDays * 86400}` : '', f_WT: remote ? '2' : '', sortBy: 'DD' }), 'Direct Employer & Agency', 'ph remote tech'],
    ['LP', 'LinkedIn Hiring Posts X-Ray', 'Recruiter Posts', 'Live Google X-Ray of recruiter "hiring" posts in PH/Remote', buildAtsXrayUrl({ keyword: q, phOnly: place !== '', remoteOnly: true, recency: days === 1 ? 'd' : 'w', linkedinPosts: true }), '0% Cut · Direct Recruiter', 'ph remote tech'],
    ['i', 'Indeed Philippines', 'PH Aggregator', 'Philippine & remote employer feed sorted by date', urlWith('https://ph.indeed.com/jobs', { q: keyword, l: place, fromage: days || '', sort: 'date' }), 'Direct & Local PH', 'ph remote'],
    ['JS', 'JobStreet PH', 'PH Local', 'Top local corporations, HMO roles, & hybrid/WFH hubs', urlWith(`https://ph.jobstreet.com/${keyword ? `${slug(keyword)}-jobs` : 'jobs'}${remote || !place || place === 'Philippines' ? '' : `/in-${slug(place)}`}`, { daterange: days || '', sortmode: 'ListedDate' }), 'PH Entity · 13th Mo + HMO', 'ph'],
    ['OJ', 'OnlineJobs.ph', 'PH Remote', 'Largest direct-client marketplace for Filipino remote talent', urlWith('https://www.onlinejobs.ph/jobseekers/jobsearch', { jobkeyword: keyword }), '0% Cut · Direct Client', 'ph remote'],
    ['VS', 'VirtualStaff.ph', 'PH Remote', 'Direct international clients hiring Filipino remote staff', urlWith('https://virtualstaff.ph/find-jobs', { search: keyword }), 'Direct Client · USD/PHP', 'ph remote'],
    ['K', 'Kalibrr', 'PH Startup & Tech', 'Tech, QA, BPO, and remote teams recruiting in PH', urlWith(keyword ? `https://www.kalibrr.com/job-board/te/${encodeURIComponent([keyword, remote || place === 'Philippines' ? '' : place].filter(Boolean).join(' '))}/1` : 'https://www.kalibrr.com/job-board/1', {}), 'PH Startups & Enterprise', 'ph tech'],
    ['MYN', 'Mynimo', 'Cebu & PH Local', 'Strong Cebu, VisMin, & Metro Manila employer listings', urlWith('https://www.mynimo.com/jobs', { q: keyword }), 'PH Local & Hybrid', 'ph'],
    ['SW', 'Somewhere (SupportShepherd)', 'PH Remote Agency', 'US startup remote roles (USD payout) tailored for PH talent', 'https://jobs.somewhere.com/', 'USD Monthly · Zero Fee', 'ph remote'],
    ['BW', 'BruntWork', 'PH WFH Staffing', '100% remote WFH operations, support, & analyst roles', 'https://www.bruntworkcareers.co/', '100% WFH · PH Friendly', 'ph remote'],
    ['AT', 'Athena', 'Executive VA PH', 'Long-term executive partner & remote operations track', 'https://www.athena.com/careers', 'MacBook + HMO Track', 'ph remote'],
    ['CB', 'Cyberbacker', 'PH Remote Ops', 'Remote admin, social, & operations roles for PH applicants', 'https://cyberbacker.com/apply/', '100% WFH · PH Hub', 'ph remote'],
    ['BP', 'Booth & Partners', 'PH EOR + HMO', 'Foreign clients with full PH statutory benefits & Day-1 HMO', 'https://boothandpartners.com/careers/', 'PH EOR · HMO + 13th Mo', 'ph remote'],
    ['OS', 'Outsourced.ph', 'PH Remote IT/Ops', 'ISO-certified PH remote staffing with full HMO & benefits', 'https://outsourced.ph/remote-jobs-philippines/', 'PH EOR · Full Benefits', 'ph remote tech'],
    ['CS', 'Cloudstaff', 'PH Remote / BPO', 'Philippine remote tech, QA, accounting, & support careers', urlWith('https://jobs.cloudstaff.com/', { q: keyword }), 'PH Entity · Equipment + HMO', 'ph remote tech'],
    ['CNX', 'Concentrix PH', 'PH BPO & Tech', 'Customer experience, non-voice moderation, & tech support', urlWith('https://jobs.concentrix.com/global/en/search-results', { keywords: keyword, location: 'Philippines' }), 'PH Entity · HMO + Allowances', 'ph'],
    ['G', 'All-ATS Google X-Ray', 'Direct ATS', 'Search Greenhouse, Lever, Ashby & Workday directly', urlWith('https://www.google.com/search', { q: [keyword, place, '(site:boards.greenhouse.io OR site:job-boards.greenhouse.io OR site:jobs.lever.co OR site:jobs.ashbyhq.com OR site:myworkdayjobs.com)'].filter(Boolean).join(' '), tbs: indexed }), 'Direct ATS · 0% Middleman', 'ph remote tech'],
    ['U', 'Upwork', 'Global Freelance', 'Hourly & fixed contracts · USD payouts via Wise/Direct Local', urlWith('https://www.upwork.com/nx/search/jobs/', { q, sort: 'recency' }), 'USD Weekly · Escrow', 'remote tech'],
    ['RM', 'Remotive', 'Global Remote', 'Curated remote tech, AI, support, & operations jobs', urlWith('https://remotive.com/remote-jobs', { query: q }), 'Global Remote · USD', 'remote tech'],
    ['WW', 'We Work Remotely', 'Global Remote', 'Worldwide async & APAC-friendly remote companies', urlWith('https://weworkremotely.com/remote-jobs/search', { term: q }), '0% Cut · Direct Employer', 'remote tech'],
    ['HM', 'Himalayas.app', 'Global Remote', 'Remote jobs with transparent salary & timezone filters', urlWith('https://himalayas.app/jobs', { q }), 'Timezone & Pay Transparent', 'remote tech'],
    ['WF', 'Wellfound (AngelList)', 'VC Startups', 'Direct founder hiring at Y Combinator & VC-backed startups', 'https://wellfound.com/jobs', 'Startup Equity + USD', 'remote tech'],
    ['WN', 'Working Nomads', 'Async Remote', ' curated work-from-anywhere digital nomad & async jobs', 'https://www.workingnomads.com/jobs', 'Work From Anywhere', 'remote tech'],
    ['F', 'Foundit PH', 'Corporate & IT', 'IT, shared services, analyst, and corporate openings in PH', urlWith('https://www.foundit.com.ph/srp/results', { query: keyword, locations: place }), 'PH Corporate & IT', 'ph tech'],
    ['J', 'Jora Philippines', 'PH Aggregator', 'Broad regional aggregator indexing smaller PH job boards', urlWith('https://ph.jora.com/j', { q: keyword, l: place, sp: days ? 'date' : '', d: days || '', sort: 'date' }), 'PH Regional Index', 'ph'],
  ];
}

export const officialPlatforms = [
  ['OL', 'Outlier AI', 'AI RLHF & Coding', 'Self-paced AI model evaluation, writing, stem & coding tasks.', 'https://outlier.ai/', 'USD Weekly · PayPal/AirTM', 'remote tech'],
  ['MC', 'Mercor', 'AI Expert Network', 'High-hourly remote AI rubric evaluation, domain & software contracts.', 'https://work.mercor.com/explore', 'USD Weekly · Stripe/Wise', 'remote tech'],
  ['DA', 'DataAnnotation.tech', 'AI Non-Voice', '100% async non-voice AI prompt evaluation, writing & coding.', 'https://www.dataannotation.tech/', 'Async · USD Hourly', 'remote tech'],
  ['AL', 'Alignerr (Labelbox)', 'AI Evaluation', 'Project-based AI training & domain calibration roles.', 'https://www.alignerr.com/', 'Async · AI Assessment', 'remote tech'],
  ['MD', 'Mindrift (Toloka)', 'AI Writing & QA', 'Generative AI text editing, fact-checking & domain tutoring.', 'https://mindrift.ai/', 'Non-Voice · Flexible Hours', 'remote tech'],
  ['LX', 'LXT AI', 'Speech & Data QA', 'Global AI speech collection, transcription & localization.', 'https://www.lxt.ai/jobs/', 'Async · Project Based', 'ph remote tech'],
  ['OF', 'OneForma (Centific)', 'AI & Localization', 'LLM evaluation, translation, OCR & search-relevance projects.', 'https://jobs.oneforma.com/', 'Non-Voice · Payoneer', 'ph remote tech'],
  ['PR', 'Prolific', 'Research Studies', 'Verified academic & AI evaluation micro-studies in GBP/USD.', 'https://www.prolific.com/', 'Instant GBP/USD Payout', 'remote tech'],
  ['RW', 'RWS TrainAI', 'AI & Language', 'Direct Lever board for AI training, audio & data QA projects.', 'https://jobs.lever.co/rws/', 'Direct ATS · Non-Voice', 'ph remote tech'],
  ['WD', 'Welo Data (Welocalize)', 'AI & Search QA', 'Philippines-filtered board for ads quality, speech & AI data.', 'https://jobs.lever.co/weloglobal/?location=Philippines', 'PH Eligible · Flexible', 'ph remote tech'],
  ['TD', 'TELUS Digital PH', 'AI & Digital Ops', 'Philippine AI community, search evaluation & CX hubs.', 'https://jobs.telusdigital.com/search/jobs/in/country/philippines', 'PH Entity & Crowd AI', 'ph remote tech'],
  ['IN', 'Innodata', 'AI Data Engineering', 'Direct Greenhouse board for data annotation and LLM QA.', 'https://job-boards.greenhouse.io/innodatainc', 'PH Hub · Direct ATS', 'ph remote tech'],
  ['SA', 'Scale AI', 'Frontier RLHF', 'Global AI training, rubric QA, and engineering openings.', 'https://job-boards.greenhouse.io/scaleai', 'Direct Greenhouse ATS', 'remote tech'],
  ['AP', 'Appen Crowd', 'AI Crowd Data', 'Remote annotation, linguistic QA, and data project listings.', 'https://job-boards.greenhouse.io/appen', 'Flexible WFH Projects', 'ph remote tech'],
  ['B', 'Bossjob Philippines', 'PH Chat Hiring', 'Fast direct-chat hiring with local & remote hiring managers.', 'https://bossjob.ph/en-us', 'Chat-First · Fast Reply', 'ph remote'],
  ['PH', 'PhilJobNet (DOLE)', 'Official DOLE', 'Accredited Philippine Department of Labor employer portal.', 'https://philjobnet.gov.ph/', 'DOLE Verified', 'ph'],
  ['CS', 'Civil Service Commission', 'PH Government', 'Official Philippine government & agency career vacancies.', 'https://csc.gov.ph/career/', 'Plantilla · Gov Benefits', 'ph'],
  ['AC', 'Accenture PH', 'Enterprise Tech', 'Cloud, software, data & BPO careers across Manila & Cebu.', 'https://www.accenture.com/ph-en/careers/jobsearch', 'HMO + 13th Mo + Signing', 'ph tech'],
  ['TU', 'TaskUs PH', 'BPO & AI Trust', 'Digital CX, trust & safety, and AI ops hubs across PH.', 'https://www.taskus.com/careers/', 'PH Hubs + WFH', 'ph'],
  ['GL', 'GitLab', '100% All-Remote', 'Handbook-first global software, support, and security roles.', 'https://job-boards.greenhouse.io/gitlab', '100% Async Remote', 'remote tech'],
  ['CV', 'Canva Philippines', 'Design & Tech PH', 'Manila & remote design, engineering, creative ops & QA.', 'https://www.lifeatcanva.com/en/jobs/', 'PH Entity · Equity + Perks', 'ph remote tech'],
  ['MY', 'Maya Philippines', 'PH FinTech', 'Philippine digital banking, payments, data, and engineering.', 'https://jobs.lever.co/maya', 'PH FinTech Leader', 'ph tech'],
  ['OA', 'OpenAI', 'Frontier AI Lab', 'Global AI research, safety, operations, and engineering.', 'https://jobs.ashbyhq.com/openai', 'Top Global Compensation', 'remote tech'],
  ['VC', 'Vercel', 'Frontend Cloud', 'Remote-first DX, support engineering, and platform roles.', 'https://job-boards.greenhouse.io/vercel', '100% Remote Tech', 'remote tech'],
];

export const TOTAL_CURATED_PORTALS = 25 + officialPlatforms.length;

export function initBoards({
  onQuickLogPortal = null,
  onPortalSwept = null,
  getResumeSkills = () => [],
  onSelectSkillKeyword = null,
} = {}) {
  let pinnedSet = new Set(readJson(PINNED_KEY, ['OnlineJobs.ph', 'JobStreet PH', 'LinkedIn Jobs', 'Outlier AI']));
  let sweptMap = readJson(SWEPT_KEY, {});
  let customPortals = readJson(CUSTOM_PORTALS_KEY, []);
  if (!Array.isArray(customPortals)) customPortals = [];
  let lastQuery = '';
  let lastLocation = 'Philippines';
  let lastDays = 0;

  let xrayState = {
    atsIds: ['greenhouse', 'lever', 'ashby', 'workday', 'bamboohr', 'smartrecruiters'],
    phOnly: true,
    remoteOnly: true,
    recency: 'w',
    excludeSenior: true,
  };

  function getDailySweepState() {
    const today = todayPhtStr();
    const raw = readJson(SWEEP_DAILY_KEY, { date: today, portals: [], rewarded: false });
    if (!raw || raw.date !== today) return { date: today, portals: [], rewarded: false };
    return {
      date: today,
      portals: Array.isArray(raw.portals) ? raw.portals : [],
      rewarded: Boolean(raw.rewarded),
    };
  }

  function markPortalSwept(name) {
    sweptMap[name] = Date.now();
    writeJson(SWEPT_KEY, sweptMap);
    const ds = getDailySweepState();
    if (!ds.portals.includes(name)) ds.portals.push(name);
    let justRewarded = false;
    if (ds.portals.length >= 3 && !ds.rewarded) {
      ds.rewarded = true;
      justRewarded = true;
    }
    writeJson(SWEEP_DAILY_KEY, ds);
    onPortalSwept?.({ name, countToday: ds.portals.length, justRewarded, justHit3: justRewarded });
    renderAll();
  }

  function togglePin(name) {
    if (pinnedSet.has(name)) pinnedSet.delete(name);
    else pinnedSet.add(name);
    writeJson(PINNED_KEY, [...pinnedSet]);
    renderAll();
  }

  function sourceCard([initials, name, category, hint, href, intel = '', catTags = 'ph remote tech'], action, { isCustom = false, customId = '' } = {}) {
    const isPinned = pinnedSet.has(name);
    const sweptAt = sweptMap[name] || 0;
    const sweptToday = sweptAt && Date.now() - sweptAt < 18 * 3600000;

    const card = document.createElement('article');
    card.className = `card board-card${isPinned ? ' is-pinned-portal' : ''}${sweptToday ? ' is-swept-today' : ''}`;
    card.dataset.portalTags = `${catTags} ${name.toLowerCase()} ${category.toLowerCase()} ${intel.toLowerCase()}`;

    const top = el('div', '', 'card-top');
    const icon = el('span', initials, 'icon');
    icon.setAttribute('aria-hidden', 'true');

    const titleWrap = el('div', '', 'card-title-wrap');
    const h3 = el('h3', name);
    const tagRow = el('div', '', 'board-badge-row');
    tagRow.append(el('span', category, 'board-badge'));
    if (intel) {
      tagRow.append(el('span', ' · ', 'board-badge-sep'), el('span', intel, 'board-badge is-intel'));
    }
    titleWrap.append(h3, tagRow);

    const pinBtn = el('button', isPinned ? '★' : '☆', `mini-pill board-pin-btn${isPinned ? ' is-active' : ''}`);
    pinBtn.type = 'button';
    pinBtn.title = isPinned ? `Unpin ${name}` : `Pin ${name} to top & Multi-Launch`;
    pinBtn.setAttribute('aria-pressed', String(isPinned));
    pinBtn.addEventListener('click', () => togglePin(name));

    top.append(icon, titleWrap, pinBtn);

    const desc = el('p', hint);

    const metaRow = el('div', '', 'board-meta-row');
    const sweptBadge = el('small', formatSweptAgo(sweptAt), `board-swept-tag${sweptToday ? ' is-fresh' : ''}`);
    metaRow.append(sweptBadge);

    const ctaRow = el('div', '', 'board-cta-row');
    const link = el('a', `${action} ↗`, 'board-cta');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.addEventListener('click', () => markPortalSwept(name));
    ctaRow.append(link);

    if (onQuickLogPortal) {
      const logBtn = el('button', '+ Log Quest', 'mini-pill board-quicklog-btn');
      logBtn.type = 'button';
      logBtn.title = `Log a role from ${name} directly into your Pipeline`;
      logBtn.addEventListener('click', () => {
        onQuickLogPortal({ portalName: name, portalUrl: href, keyword: lastQuery });
      });
      ctaRow.append(logBtn);
    }

    if (isCustom && customId) {
      const delBtn = el('button', '✕', 'mini-pill');
      delBtn.type = 'button';
      delBtn.title = 'Remove custom bookmark';
      delBtn.addEventListener('click', () => {
        customPortals = customPortals.filter(c => c.id !== customId);
        writeJson(CUSTOM_PORTALS_KEY, customPortals);
        renderAll();
      });
      ctaRow.append(delBtn);
    }

    card.append(top, desc, metaRow, ctaRow);
    return card;
  }

  function ensureCommandDeckMounted() {
    const platformsEl = document.querySelector('#platforms');
    if (!platformsEl || document.getElementById('sl-portal-command-deck')) return;
    const deck = el('div', '', 'sl-portal-command-deck boards-command-center');
    deck.id = 'sl-portal-command-deck';
    platformsEl.parentElement?.insertBefore(deck, platformsEl);
  }

  function renderCommandDeck(allDynamicSources) {
    ensureCommandDeckMounted();
    const deck = document.getElementById('sl-portal-command-deck');
    if (!deck) return;

    const ds = getDailySweepState();
    const pinnedList = [
      ...allDynamicSources.filter(s => pinnedSet.has(s[1])),
      ...officialPlatforms.filter(s => pinnedSet.has(s[1])),
      ...customPortals.filter(c => pinnedSet.has(c.name)).map(c => [c.initials || '★', c.name, c.tag || 'Custom', c.url, c.url]),
    ];

    // 1. Top Sweep Streak + Multi-Launch + Skill Quick-Target Row
    const topBar = el('div', '', 'sl-portal-deck-bar');
    const streakPill = el(
      'span',
      ds.rewarded
        ? `✓ Daily Portal Sweep Complete (${ds.portals.length} swept · +10 G & +5 XP claimed)`
        : `🧭 Daily Portal Recon: [${Math.min(3, ds.portals.length)}/3] swept today (+10 🪙 G & +5 XP at 3)`,
      `job-tag ${ds.rewarded ? 'match' : 'pay'}`
    );

    const multiBtn = el(
      'button',
      `🚀 Multi-Launch Pinned (${Math.min(5, pinnedList.length)})`,
      'primary mini-pill'
    );
    multiBtn.type = 'button';
    multiBtn.title = 'Open up to 5 pinned portals with your active search keyword';
    multiBtn.addEventListener('click', () => {
      const targets = pinnedList.slice(0, 5);
      if (!targets.length) return;
      for (const item of targets) {
        window.open(item[4], '_blank', 'noopener,noreferrer');
        markPortalSwept(item[1]);
      }
    });

    topBar.append(streakPill, multiBtn);

    // Résumé Skill Quick-Target Chips (#10)
    const skills = (getResumeSkills?.() || []).slice(0, 7);
    if (skills.length) {
      const skillRow = el('div', '', 'sl-portal-skill-chips');
      skillRow.append(el('small', 'Résumé Quick-Aim:'));
      for (const sk of skills) {
        const chip = el('button', sk, `mini-pill${lastQuery.toLowerCase() === sk.toLowerCase() ? ' is-active' : ''}`);
        chip.type = 'button';
        chip.addEventListener('click', () => {
          onSelectSkillKeyword?.(sk);
        });
        skillRow.append(chip);
      }
      if (lastQuery) {
        const clearChip = el('button', '↺ All Roles', 'mini-pill');
        clearChip.type = 'button';
        clearChip.addEventListener('click', () => onSelectSkillKeyword?.(''));
        skillRow.append(clearChip);
      }
      topBar.append(skillRow);
    }

    // 2. Interactive Google X-Ray ATS Dork Builder (#2 & #11)
    const xrayBox = el('details', '', 'sl-xray-builder');
    const xraySum = el('summary', '🛰️ Google X-Ray ATS Dork Builder (11 Direct ATS Platforms + LinkedIn Hiring Posts)');
    const xrayBody = el('div', '', 'sl-xray-body');

    const atsChecks = el('div', '', 'sl-xray-ats-pills');
    for (const [id, label] of ATS_XRAY_SITES) {
      const active = xrayState.atsIds.includes(id);
      const pill = el('button', `${active ? '✓ ' : ''}${label}`, 'mini-pill');
      pill.type = 'button';
      pill.setAttribute('aria-pressed', String(active));
      pill.addEventListener('click', () => {
        if (active && xrayState.atsIds.length > 1) {
          xrayState.atsIds = xrayState.atsIds.filter(x => x !== id);
        } else if (!active) {
          xrayState.atsIds = [...xrayState.atsIds, id];
        }
        xrayBox.open = true;
        renderCommandDeck(allDynamicSources);
        const reopened = document.querySelector('#sl-portal-command-deck .sl-xray-builder');
        if (reopened) reopened.open = true;
      });
      atsChecks.append(pill);
    }

    const optRow = el('div', '', 'sl-xray-opt-row');
    for (const [key, label] of [
      ['phOnly', '🇵🇭 PH / APAC Eligible'],
      ['remoteOnly', '🌐 Remote / WFH'],
      ['excludeSenior', '🚫 Exclude Senior/Director/PhD'],
    ]) {
      const btn = el('button', `${xrayState[key] ? '✓ ' : ''}${label}`, 'mini-pill');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(Boolean(xrayState[key])));
      btn.addEventListener('click', () => {
        xrayState[key] = !xrayState[key];
        renderCommandDeck(allDynamicSources);
        const reopened = document.querySelector('#sl-portal-command-deck .sl-xray-builder');
        if (reopened) reopened.open = true;
      });
      optRow.append(btn);
    }
    for (const [rec, lbl] of [['d', '⏱ 24h'], ['w', '📅 7d'], ['m', '🗓 30d']]) {
      const btn = el('button', lbl, 'mini-pill');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(xrayState.recency === rec));
      btn.addEventListener('click', () => {
        xrayState.recency = rec;
        renderCommandDeck(allDynamicSources);
        const reopened = document.querySelector('#sl-portal-command-deck .sl-xray-builder');
        if (reopened) reopened.open = true;
      });
      optRow.append(btn);
    }

    const dorkUrl = buildAtsXrayUrl({ ...xrayState, keyword: lastQuery });
    const liPostsUrl = buildAtsXrayUrl({ ...xrayState, keyword: lastQuery, linkedinPosts: true });
    const launchRow = el('div', '', 'sl-xray-launch-row');
    const launchAts = el('a', `🔎 Launch 11-ATS X-Ray Raid${lastQuery ? ` ("${lastQuery}")` : ''} ↗`, 'board-cta');
    launchAts.href = dorkUrl;
    launchAts.target = '_blank';
    launchAts.rel = 'noopener noreferrer';
    launchAts.addEventListener('click', () => markPortalSwept('ATS X-Ray Builder'));

    const launchLi = el('a', '💬 X-Ray LinkedIn Recruiter "Hiring" Posts ↗', 'mini-pill');
    launchLi.href = liPostsUrl;
    launchLi.target = '_blank';
    launchLi.rel = 'noopener noreferrer';
    launchLi.addEventListener('click', () => markPortalSwept('LinkedIn Hiring Posts X-Ray'));

    launchRow.append(launchAts, launchLi);
    xrayBody.append(atsChecks, optRow, launchRow);
    xrayBox.append(xraySum, xrayBody);

    // 3. Custom Employer Career Bookmark Adder (#7)
    const customBox = el('details', '', 'sl-xray-builder');
    const customSum = el('summary', `📌 Custom Employer Career Bookmarks (${customPortals.length})`);
    const customForm = el('form', '', 'sl-custom-portal-form');
    const nameIn = document.createElement('input');
    nameIn.placeholder = 'Employer / Portal Name (e.g. Stripe PH)';
    nameIn.required = true;
    nameIn.maxLength = 48;
    const urlIn = document.createElement('input');
    urlIn.type = 'url';
    urlIn.placeholder = 'https://company.com/careers';
    urlIn.required = true;
    const tagIn = document.createElement('input');
    tagIn.placeholder = 'Tag (e.g. Direct ATS · USD)';
    tagIn.maxLength = 32;
    const addBtn = el('button', '+ Save Portal', 'primary mini-pill');
    addBtn.type = 'submit';
    customForm.append(nameIn, urlIn, tagIn, addBtn);
    customForm.addEventListener('submit', e => {
      e.preventDefault();
      const nm = nameIn.value.trim();
      const ur = urlIn.value.trim();
      if (!nm || !/^https?:\/\//i.test(ur)) return;
      const initials = nm.split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('') || '★';
      customPortals.unshift({
        id: `cp_${Date.now()}`,
        initials,
        name: nm,
        tag: tagIn.value.trim() || 'Custom Bookmark',
        url: ur,
      });
      writeJson(CUSTOM_PORTALS_KEY, customPortals.slice(0, 30));
      renderAll();
    });
    customBox.append(customSum, customForm);

    deck.replaceChildren(topBar, xrayBox, customBox);
  }

  function renderAll() {
    const dyn = platforms(lastQuery, lastLocation, lastDays);
    const customCards = customPortals.map(c =>
      sourceCard([c.initials || '★', c.name, 'Custom Portal', c.url, c.url, c.tag || 'Saved Career Page', 'ph remote tech'], 'Open career page', {
        isCustom: true,
        customId: c.id,
      })
    );
    const sortPinnedFirst = list => [...list].sort((a, b) => Number(pinnedSet.has(b[1])) - Number(pinnedSet.has(a[1])));

    renderCommandDeck(dyn);

    const platformsEl = document.querySelector('#platforms');
    if (platformsEl) {
      platformsEl.replaceChildren(
        ...customCards,
        ...sortPinnedFirst(dyn).map(source => sourceCard(source, 'Open search'))
      );
    }
    const officialEl = document.querySelector('#official-platforms');
    if (officialEl) {
      officialEl.replaceChildren(...sortPinnedFirst(officialPlatforms).map(source => sourceCard(source, 'Browse board')));
    }
  }

  renderAll();
  return (keyword = '', location = 'Philippines', days = 0) => {
    lastQuery = keyword;
    lastLocation = location;
    lastDays = days;
    renderAll();
  };
}
