/**
 * GATEWORK — Bucket 3 & 4: Topbar Audio, Privacy, Hunter License, Cloud, Vault Utility
 * & Remaining Hunter Titles Codex Vector Runes
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 */

export const GATEWORK_UTILITY_TITLE_VECTORS = {
  audioOn: {
    label: 'System Soundscape Active', replaces: ['🔊'],
    svg: `<polygon points="4,9.5 8,9.5 13,5.5 13,18.5 8,14.5 4,14.5" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M16 9.2C17.4 10.6 17.4 13.4 16 14.8M18.6 6.8C21.2 9.6 21.2 14.4 18.6 17.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  soundPackSynth: {
    label: 'HUD Sound Pack Equalizer', replaces: ['🎹'],
    svg: `<path d="M6 4.5V19.5M12 4.5V19.5M18 4.5V19.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      <rect x="4" y="8" width="4" height="3.2" rx="0.9" fill="currentColor"/>
      <rect x="10" y="13" width="4" height="3.2" rx="0.9" fill="currentColor"/>
      <rect x="16" y="6.5" width="4" height="3.2" rx="0.9" fill="currentColor"/>`,
  },
  ambientDroneNote: {
    label: 'Dungeon Ambient Drone Chime', replaces: ['🎵', '🎶'],
    svg: `<path d="M9 17.5V6.5L19 4.5V15.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9 9.5L19 7.5" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="6.8" cy="17.5" r="2.4" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.6"/>
      <circle cx="16.8" cy="15.5" r="2.4" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.6"/>`,
  },
  voiceAnnouncer: {
    label: 'System Voice Announcer', replaces: ['🗣'],
    svg: `<path d="M9.5 5C6.8 5 4.8 7.2 4.8 10C4.8 12 5.8 13.5 7 14.5V18.5H12.5V15.5H14.5L15.5 11.5L14 10C13.8 7 12 5 9.5 5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M17.8 9.2L20.5 8M18.2 12H21M17.8 14.8L20.5 16" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
  },
  maskSecret: {
    label: 'Conceal API Key / Privacy Blur', replaces: ['🙈'],
    svg: `<path d="M3 12C5.6 7.6 8.8 6 12 6C15.2 6 18.4 7.6 21 12C18.4 16.4 15.2 18 12 18C8.8 18 5.6 16.4 3 12Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.65"/>
      <line x1="4.5" y1="4.5" x2="19.5" y2="19.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  },
  hunterLicense: {
    label: '3D Hunter Association License', replaces: ['🪪'],
    svg: `<rect x="3" y="5.5" width="18" height="13" rx="1.8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <polygon points="8,9 10.5,12 8,15 5.5,12" fill="currentColor"/>
      <path d="M13 9.8H18M13 13.5H16.8" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
  },
  cloudSync: {
    label: 'Hunter Association Cloud Sync', replaces: ['☁'],
    svg: `<path d="M7 17.5H17.2C19.3 17.5 20.8 16 20.8 14C20.8 12.2 19.5 10.7 17.7 10.5C17 7.3 14.3 5.2 11.2 5.5C8.4 5.8 6.3 8 6.2 10.8C4.4 11.2 3.2 12.7 3.2 14.5C3.2 16.2 4.8 17.5 7 17.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
  },
  exportBundle: {
    label: 'Quest Archive Crate', replaces: ['📦'],
    svg: `<polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M4 7.5L12 12L20 7.5M12 12V21" stroke="currentColor" stroke-width="1.65"/>`,
  },
  purgeTrash: {
    label: 'Purge / Delete Quest', replaces: ['🗑'],
    svg: `<path d="M5 7H19M9.5 7V4.5H14.5V7M7 7L8 19.5H16L17 7" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  editInscribe: {
    label: 'Inscribe Quest Note', replaces: ['✎', '📝'],
    svg: `<path d="M15.5 4.5L19.5 8.5L9 19H5V15L15.5 4.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <line x1="13.2" y1="6.8" x2="17.2" y2="10.8" stroke="currentColor" stroke-width="1.6"/>`,
  },
  copyDocument: {
    label: 'Forged Résumé & Clipboard', replaces: ['📋', '📄'],
    svg: `<rect x="6" y="4.5" width="12" height="15.5" rx="1.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <path d="M9 9.5H15M9 13H15M9 16.5H12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  resumeVault: {
    label: 'Multi-Résumé Vault Tabs', replaces: ['🗂'],
    svg: `<path d="M3.5 7.5H9.5L11.2 9.5H20.5V19H3.5V7.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M6 5H12L13.5 6.8" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`,
  },
  saveSnapshot: {
    label: 'Save Restore Snapshot', replaces: ['💾'],
    svg: `<path d="M5 4.5H16.5L19.5 7.5V19.5H5V4.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <rect x="8.5" y="13" width="7" height="6.5" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.4"/>`,
  },
  outreachMail: {
    label: 'Recruiter Outreach Dispatch', replaces: ['✉'],
    svg: `<rect x="3.5" y="6" width="17" height="12" rx="1.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <path d="M4 7L12 12.8L20 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  randomGate: {
    label: 'Random Gate Fate Cube', replaces: ['🎲'],
    svg: `<rect x="4.5" y="4.5" width="15" height="15" rx="2.4" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/>
      <circle cx="8.8" cy="8.8" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="15.2" cy="15.2" r="1.3" fill="currentColor"/>`,
  },
  systemAlertBell: {
    label: 'Emergency Quest Siren', replaces: ['🔔', '🚨'],
    svg: `<path d="M6.5 16.5V10.5C6.5 7.2 8.9 4.8 12 4.8C15.1 4.8 17.5 7.2 17.5 10.5V16.5H6.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M4.5 16.5H19.5M10.2 19.5H13.8" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
  },
  permalinkChain: {
    label: 'Direct Posting Link', replaces: ['🔗'],
    svg: `<path d="M10 14L14 10M8.5 16.5L6.8 18.2C5.2 19.8 2.8 17.4 4.4 15.8L6.8 13.4M15.5 7.5L17.2 5.8C18.8 4.2 21.2 6.6 19.6 8.2L17.2 10.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  printPdf: {
    label: 'Export Clean PDF', replaces: ['🖨'],
    svg: `<path d="M7 8V4.5H17V8M6 16H4V9.5H20V16H18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <rect x="7" y="13.5" width="10" height="6" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6"/>`,
  },
  tacticalTip: {
    label: 'ATS Strategy Insight', replaces: ['💡'],
    svg: `<path d="M9 16.5C7.2 15.2 6.2 13.2 6.2 10.8C6.2 7.5 8.8 5 12 5C15.2 5 17.8 7.5 17.8 10.8C17.8 13.2 16.8 15.2 15 16.5V18.5H9V16.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <line x1="9.8" y1="20.8" x2="14.2" y2="20.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  keybindMatrix: {
    label: 'Hunter Keybind Matrix', replaces: ['⌨'],
    svg: `<rect x="3" y="6.5" width="18" height="11" rx="1.6" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <path d="M6.5 10H8M11.2 10H12.8M16 10H17.5M7.5 14H16.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  theaterFrame: {
    label: 'Fullscreen Radar & Victory Card', replaces: ['⛶', '🖼'],
    svg: `<path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="12,9.2 14.8,12 12,14.8 9.2,12" fill="currentColor"/>`,
  },
  restoreRewind: {
    label: 'Restore Previous Vault Point', replaces: ['⏪'],
    svg: `<polygon points="11.5,6.5 4.5,12 11.5,17.5" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="19,6.5 12,12 19,17.5" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
  },
  podiumMedal: {
    label: 'Top-3 Sovereign Podium Crest', replaces: ['🥇', '🥈', '🥉'],
    svg: `<path d="M8.5 3.5L10.5 9H13.5L15.5 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="12" cy="14.5" r="5.5" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.75"/>
      <polygon points="12,11.5 14.2,14.5 12,17.5 9.8,14.5" fill="currentColor"/>`,
  },
  guildHunters: {
    label: 'Hunter Guild Roster & Profile', replaces: ['👥', '👤'],
    svg: `<circle cx="12" cy="8.2" r="3.4" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7"/>
      <path d="M5.2 19.5C5.8 15.6 8.5 13.8 12 13.8C15.5 13.8 18.2 15.6 18.8 19.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  envoyPact: {
    label: 'Silver-Tongued Envoy Alliance', replaces: ['🤝'],
    svg: `<path d="M3.5 11.5L8.5 7.5L12.5 10.5L15.5 7.5L20.5 11.5L15 17.5L9 17.5L3.5 11.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
  },
  bossOniMask: {
    label: 'Boss Arena Challenger Oni', replaces: ['👹', '👺'],
    svg: `<path d="M5 4.5L8.5 8H15.5L19 4.5L18 14.5L12 20L6 14.5L5 4.5Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M8.5 11.5L10.8 12.8M15.5 11.5L13.2 12.8M9.5 16H14.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  criticalBurst: {
    label: 'Boss Shatter / Gate Cleared Nova', replaces: ['💥', '🎉'],
    svg: `<polygon points="12,2.2 14.6,8.2 21,6.5 16.8,12 21,17.5 14.6,15.8 12,21.8 9.4,15.8 3,17.5 7.2,12 3,6.5 9.4,8.2" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>`,
  },
  portalExit: {
    label: 'Dimensional Gate Exit', replaces: ['🚪'],
    svg: `<rect x="5.5" y="3.5" width="11" height="17" rx="1.2" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <path d="M13.5 12H20.5M18 9.5L20.5 12L18 14.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  gateUnlock: {
    label: 'Unsealed Runic Shackle', replaces: ['🔓', '🔐'],
    svg: `<path d="M8.5 10.5V7.2C8.5 5 10.2 3.4 12.4 3.4C14.3 3.4 15.8 4.6 16.2 6.4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/>
      <polygon points="12,13.2 13.6,15.2 12,17.2 10.4,15.2" fill="currentColor"/>`,
  },
  statHelix: {
    label: 'Hunter Awakening Helix', replaces: ['🧬'],
    svg: `<path d="M7 4C7 9.5 17 14.5 17 20M17 4C17 9.5 7 14.5 7 20M8.5 7.5H15.5M8.5 16.5H15.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
  },
  systemQuery: {
    label: 'System Info & Rubric Guide', replaces: ['❓', 'ℹ'],
    svg: `<polygon points="12,2.5 21.5,12 12,21.5 2.5,12" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M10.2 9.2C10.5 7.8 13.5 7.8 13.8 9.5C14 10.8 12 11.4 12 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="12" cy="16" r="1.1" fill="currentColor"/>`,
  },
  phtClock: {
    label: 'Manila PHT Chronometer', replaces: ['🕒', '🕘'],
    svg: `<circle cx="12" cy="12" r="8.4" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7"/>
      <path d="M12 7.2V12L15.6 13.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  verifiedBox: {
    label: 'Quest Objective Complete', replaces: ['✅', '☑'],
    svg: `<rect x="4" y="4" width="16" height="16" rx="2.4" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7"/>
      <path d="M8.2 12.2L10.8 14.8L16 9.5" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  chronicleScroll: {
    label: 'Awakening Chronicle Scroll', replaces: ['📜'],
    svg: `<path d="M6.5 4.5H17.5V17.5C17.5 19 16.3 20 15 20H5.5C4.5 20 4 19 4 18H14.5V4.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M9 8.5H14.5M9 12H14.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  typoGlyphs: {
    label: 'Tactical Diamond Runes', replaces: ['❖', '✦'],
    svg: `<polygon points="12,3.5 20.5,12 12,20.5 3.5,12" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7"/>
      <polygon points="12,8 16,12 12,16 8,12" fill="currentColor"/>`,
  },
  externalLaunchArrow: {
    label: 'Portal External Launch [↗]', replaces: ['↗'],
    svg: `<path d="M7 17L17 7M10 7H17V14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  exportDownloadRune: {
    label: 'System Data Export [⬇]', replaces: ['⬇'],
    svg: `<path d="M12 4.5V15.5M7.5 11.5L12 16L16.5 11.5M5 19.5H19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  playExecuteRune: {
    label: 'Execute Action Blade [▶]', replaces: ['▶'],
    svg: `<polygon points="7,5 19,12 7,19" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`,
  },
  miniSquareBullet: {
    label: 'Runic Bullet [▪]', replaces: ['▪'],
    svg: `<polygon points="12,7 17,12 12,17 7,12" fill="currentColor"/>`,
  },
  closeCross: {
    label: 'System Modal Dismiss [✕]', replaces: ['✕'],
    svg: `<path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  },
  pinOutline: {
    label: 'Unpinned Beacon [☆]', replaces: ['☆'],
    svg: `<path d="M12 3L14.2 9.8L21 12L14.2 14.2L12 21L9.8 14.2L3 12L9.8 9.8L12 3Z" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>`,
  },
  menuStack: {
    label: 'Compact HUD Stack [☰]', replaces: ['☰'],
    svg: `<path d="M4.5 7H19.5M4.5 12H19.5M4.5 17H19.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>`,
  },
  cerberusFangRune: {
    label: 'Cerberus Hellhound Gatekeeper Rune', replaces: ['🐕‍🦺', '🐕'],
    svg: `<path d="M5 9L3.5 4.5L8.5 7.5H15.5L20.5 4.5L19 9L21 13.5L16.5 19.5H7.5L3 13.5L5 9Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="8.5,11.5 10.5,12.5 9,14" fill="currentColor"/>
      <polygon points="15.5,11.5 13.5,12.5 15,14" fill="currentColor"/>
      <path d="M9.5 16.5L12 18.2L14.5 16.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  windowRestore: {
    label: 'System Pane Restore [🗗]', replaces: ['🗗'],
    svg: `<rect x="4" y="7.5" width="12.5" height="12.5" rx="1.6" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7"/>
      <path d="M8 7.5V5.2C8 4.5 8.5 4 9.2 4H18.8C19.5 4 20 4.5 20 5.2V14.8C20 15.5 19.5 16 18.8 16H16.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
};
