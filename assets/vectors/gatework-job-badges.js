/**
 * GATEWORK — Bucket 2: Job Card Perks, Shifts, Compensation, Hardware & Portal Vector Runes
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 */

export const GATEWORK_JOB_BADGE_VECTORS = {
  shiftDay: {
    label: 'PH Day Shift (Sun Sigil)', replaces: ['☀'],
    svg: `<circle cx="12" cy="12" r="4.5" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7"/>
      <path d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  shiftMid: {
    label: 'Mid-Shift Overlap (Horizon Sigil)', replaces: ['🌆'],
    svg: `<path d="M3 16.5H21M5.5 19.5H18.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <path d="M6.5 16.5C6.5 13.5 9 11 12 11C15 11 17.5 13.5 17.5 16.5" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7"/>
      <path d="M12 4.5V8M6.5 7.5L8.5 9.5M17.5 7.5L15.5 9.5" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
  },
  globalEarth: {
    label: 'Worldwide / Global Remote', replaces: ['🌍'],
    svg: `<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/>
      <path d="M8.5 4.2C9.5 7.5 8 10.5 10.5 12.5C13 14.5 12.5 17.5 11.5 20.2M15.5 5.2C14.2 8.2 16.5 10.2 18.8 11.5" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`,
  },
  perkWorkstation: {
    label: 'Provided Laptop / Rig', replaces: ['💻', '🖥'],
    svg: `<rect x="4.5" y="5" width="15" height="10.5" rx="1.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/>
      <path d="M2.5 18.5H21.5M9 15.5L8 18.5M15 15.5L16 18.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <polygon points="12,8.2 14,10.2 12,12.2 10,10.2" fill="currentColor"/>`,
  },
  perkHmo: {
    label: 'HMO & Medical Coverage', replaces: ['🏥'],
    svg: `<path d="M12 3L19.5 6V12.2C19.5 16.6 16.2 19.6 12 21.2C7.8 19.6 4.5 16.6 4.5 12.2V6L12 3Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M12 8V16M8 12H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  },
  perkPto: {
    label: 'Paid Time Off / Leave Oasis', replaces: ['🌴'],
    svg: `<path d="M12 20.5V9.5M8.5 20.5H15.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <path d="M12 9.5C9 5.5 4.8 6.5 4 9.5C7.2 9.2 9.8 9.5 12 9.5ZM12 9.5C15 5.5 19.2 6.5 20 9.5C16.8 9.2 14.2 9.5 12 9.5ZM12 9.5C10.5 4.5 13.5 3.5 15.5 5" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`,
  },
  perkBonusChest: {
    label: '13th-Month Pay & Signing Bonus', replaces: ['🎁'],
    svg: `<rect x="4.5" y="9.5" width="15" height="10.5" rx="1.2" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/>
      <path d="M3.5 9.5H20.5V6.8H3.5V9.5ZM12 6.8V20" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M12 6.8C9.5 6.8 8 4.2 10 3.5C11.2 3.1 12 5 12 6.8ZM12 6.8C14.5 6.8 16 4.2 14 3.5C12.8 3.1 12 5 12 6.8Z" stroke="currentColor" stroke-width="1.55"/>`,
  },
  perkLearning: {
    label: 'Learning & Upskilling Codex', replaces: ['📚', '📖', '📘'],
    svg: `<path d="M3.5 6L12 8.2L20.5 6V18L12 20.2L3.5 18V6Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <line x1="12" y1="8.2" x2="12" y2="20.2" stroke="currentColor" stroke-width="1.65"/>`,
  },
  perkAsyncVideo: {
    label: 'Async Video / Cutscene Frame', replaces: ['🎥', '🎬'],
    svg: `<rect x="3.5" y="6.5" width="12.5" height="11" rx="1.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/>
      <polygon points="16,10 20.8,7.5 20.8,16.5 16,14" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>`,
  },
  payCurrency: {
    label: 'Disclosed Pay & Wise/Deel FX Rail', replaces: ['💸', '💵', '💰'],
    svg: `<rect x="3" y="6" width="18" height="12" rx="1.8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/>
      <polygon points="12,8.8 14.8,12 12,15.2 9.2,12" fill="currentColor"/>
      <path d="M6 9V15M18 9V15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  },
  perkPowerUps: {
    label: 'Backup Power / Fiber Stipend', replaces: ['🔋'],
    svg: `<rect x="3.5" y="7" width="15" height="10" rx="1.6" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <line x1="20.8" y1="10" x2="20.8" y2="14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <polygon points="11.8,8.8 9,12.2 11.5,12.2 10.2,15.2 13.2,11.8 10.8,11.8" fill="currentColor"/>`,
  },
  voiceHeadset: {
    label: 'Voice Support / Call Comms', replaces: ['🎧'],
    svg: `<path d="M5 13V11C5 7.1 8.1 4 12 4C15.9 4 19 7.1 19 11V13" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <rect x="3.5" y="12.5" width="3.5" height="6" rx="1.2" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.6"/>
      <rect x="17" y="12.5" width="3.5" height="6" rx="1.2" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.6"/>`,
  },
  nonVoiceSilent: {
    label: 'Non-Voice / Written Async Role', replaces: ['🔇'],
    svg: `<polygon points="4.5,9.5 8.5,9.5 13.5,5.5 13.5,18.5 8.5,14.5 4.5,14.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M16.5 9.5L20.5 14.5M20.5 9.5L16.5 14.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  taxLedger: {
    label: 'BIR 8% / EOR Tax Ledger', replaces: ['🧾'],
    svg: `<path d="M6 3.5H18V20.5L15.5 18.8L13.2 20.5L10.8 18.8L8.5 20.5L6 18.8V3.5Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M9 8.5H15M9 12H15M9 15.5H12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  employerHq: {
    label: 'Employer HQ / Enterprise Role', replaces: ['🏢', '💼'],
    svg: `<rect x="5" y="4" width="14" height="16.5" rx="1.2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <path d="M9 8H10.5M13.5 8H15M9 11.5H10.5M13.5 11.5H15M10.5 20.5V16H13.5V20.5" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
  },
  wfhSanctum: {
    label: '100% Home Office Sanctum', replaces: ['🏠'],
    svg: `<path d="M3.5 11L12 4L20.5 11M6 9.5V19.5H18V9.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="12,11.5 14,14 12,16.5 10,14" fill="currentColor"/>`,
  },
  travelWing: {
    label: 'Team Retreat / Visa Sponsorship', replaces: ['✈'],
    svg: `<path d="M3.5 14.5L10.5 12L19.5 4.5L16.5 13.5L19 19.5L13 15.5L8.5 19.5V15.5L3.5 14.5Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>`,
  },
  retainerCycle: {
    label: 'Long-Term Retainer Loop', replaces: ['♻'],
    svg: `<path d="M7 7.5L12 4L17 7.5M18.5 12.5L16 18.5H8L5.5 12.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="12,10 14,12.5 12,15 10,12.5" fill="currentColor"/>`,
  },
  aiNeural: {
    label: 'AI / RLHF & LLM Specialist', replaces: ['🤖'],
    svg: `<rect x="5" y="7" width="14" height="12" rx="2.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/>
      <path d="M12 3.5V7M3 12H5M19 12H21M9.5 15.5H14.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="9.2" cy="11.5" r="1.3" fill="currentColor"/><circle cx="14.8" cy="11.5" r="1.3" fill="currentColor"/>`,
  },
  reconCompass: {
    label: 'Tactical Recon Compass & Atlas', replaces: ['🧭', '🗺'],
    svg: `<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/>
      <polygon points="16.2,7.8 13.5,13.5 7.8,16.2 10.5,10.5" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
  },
  fastLaunch: {
    label: 'Fast-Track Portal Launch', replaces: ['🚀'],
    svg: `<path d="M19.5 4.5C14.5 4.8 10.5 7.8 8.2 12.2L11.8 15.8C16.2 13.5 19.2 9.5 19.5 4.5Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M8.2 12.2L4.8 13.2L6.8 15.5M11.8 15.8L10.8 19.2L8.5 17.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  remoteSignal: {
    label: 'Satellite / Outreach Signal Dish', replaces: ['🛰', '📡'],
    svg: `<path d="M6.5 17.5C4.2 15.2 4.2 11.2 6.8 8.5L15.5 17.2C12.8 19.8 8.8 19.8 6.5 17.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/>
      <path d="M11.5 12.5L16.5 7.5M14.5 5C17.2 5.2 18.8 6.8 19 9.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  scheduleGrid: {
    label: 'Hunt Activity Calendar', replaces: ['📅', '🗓'],
    svg: `<rect x="4" y="5.5" width="16" height="14.5" rx="1.6" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <path d="M4 9.8H20M8.5 3.5V7M15.5 3.5V7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      <polygon points="12,12.2 14.2,14.8 12,17.4 9.8,14.8" fill="currentColor"/>`,
  },
  xraySearch: {
    label: 'Google X-Ray & Keyword Scanner', replaces: ['🔍', '🔎'],
    svg: `<circle cx="10.8" cy="10.8" r="6.3" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.75"/>
      <line x1="15.5" y1="15.5" x2="20.2" y2="20.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <polygon points="10.8,8.2 13,10.8 10.8,13.4 8.6,10.8" fill="currentColor"/>`,
  },
  chatThread: {
    label: 'Recruiter & Interview Comms', replaces: ['💬'],
    svg: `<path d="M4.5 6H19.5V15.5H10.5L6 19V15.5H4.5V6Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M8.5 10.8H15.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  pinBanner: {
    label: 'Pinned Tactical Flag', replaces: ['📌', '🚩'],
    svg: `<line x1="6.5" y1="3.5" x2="6.5" y2="20.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M6.5 4.8H18.5L15.8 9.2L18.5 13.5H6.5V4.8Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
  },
  blockExclude: {
    label: 'Deal-Breaker / Excluded Ward', replaces: ['🚫'],
    svg: `<circle cx="12" cy="12" r="8.2" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.75"/>
      <line x1="6.4" y1="6.4" x2="17.6" y2="17.6" stroke="currentColor" stroke-width="1.85"/>`,
  },
  statusManaOrb: {
    label: 'Faceted Mana Status Node', replaces: ['🟢', '🟡', '🟠', '🔴'],
    svg: `<polygon points="12,3.5 20.5,12 12,20.5 3.5,12" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="2.6" fill="currentColor"/>`,
  },
  phArchipelagoSun: {
    label: 'Philippine 8-Ray Sun & 3-Star Gate Sigil', replaces: ['🇵🇭'],
    svg: `<polygon points="12,2.4 21.6,12 12,21.6 2.4,12" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="3" fill="currentColor"/>
      <path d="M12 5.8V7.6M12 16.4V18.2M5.8 12H7.6M16.4 12H18.2M7.6 7.6L8.9 8.9M15.1 15.1L16.4 16.4M16.4 7.6L15.1 8.9M8.9 15.1L7.6 16.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  },
  bilingualPolyglotRune: {
    label: 'Bilingual / International Language Gate Sigil', replaces: ['🇯🇵', '🇰🇷', '🇨🇳', '🇪🇸', '🇫🇷', '🇩🇪', '🇬🇧', '🇺🇸', '🇦🇺', '🇸🇬'],
    svg: `<circle cx="12" cy="12" r="8.4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/>
      <ellipse cx="12" cy="12" rx="4.2" ry="8.4" fill="none" stroke="currentColor" stroke-width="1.45"/>
      <path d="M4.2 9.5H19.8M4.2 14.5H19.8" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>`,
  },
};
