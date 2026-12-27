/**
 * GATEWORK — Bespoke Solo Leveling Holographic Vector Rune & HUD Icon System
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 *
 * Design Language:
 *  - 24x24 architectural rune grid with 45° chamfered corners & diamond mana nodes
 *  - Dual-layer holographic depth: 18% mana-glass fill + crisp 1.7px runic vector stroke + glowing core node
 *  - Inherits `currentColor` & optional `--sl-core` highlight so every icon adapts automatically
 *    between ARISE (Dark), RULER (Light), Class Auras, S-Rank Gold, and Danger Crimson.
 */

export const GATEWORK_VECTOR_ICONS = {
  // ===== GROUP 1: HUNTER MODULES & TOPBAR HUD (8) =====
  orb: {
    label: 'Mana Crystal Orb',
    replaces: '🔮',
    category: 'Hunter Modules & Topbar',
    svg: `<circle cx="12" cy="11" r="6.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7"/>
      <ellipse cx="12" cy="11" rx="9.5" ry="3.6" transform="rotate(-24 12 11)" fill="none" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.3"/>
      <polygon points="12,7 15,11 12,15 9,11" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.3"/>
      <path d="M7.5 19.5L9.5 17.5H14.5L16.5 19.5H7.5Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  gear: {
    label: 'Hunter Arsenal (Twin Fangs)',
    replaces: '🗡️',
    category: 'Hunter Modules & Topbar',
    svg: `<polygon points="12,3 14.5,5.5 12,8 9.5,5.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.3"/>
      <path d="M4.5 4.5L10.5 7.5L16.5 16.5L14 14.5L7.5 10.5L4.5 4.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M19.5 4.5L13.5 7.5L7.5 16.5L10 14.5L16.5 10.5L19.5 4.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M15.5 15.5L19.5 19.5M18.5 15.5L15.5 18.5M8.5 15.5L4.5 19.5M5.5 15.5L8.5 18.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  skills: {
    label: 'Active Rune Skills',
    replaces: '⚡',
    category: 'Hunter Modules & Topbar',
    svg: `<polygon points="12,2.2 20,6.8 20,17.2 12,21.8 4,17.2 4,6.8" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.35"/>
      <polygon points="13.5,4.5 7.5,13 12,13 10.5,19.5 16.8,11 12.2,11" fill="currentColor" fill-opacity="0.34" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>`,
  },
  keys: {
    label: 'Instant Dungeon Gate Key',
    replaces: '🔑',
    category: 'Hunter Modules & Topbar',
    svg: `<polygon points="8,4 12.5,8.5 8,13 3.5,8.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="8,6.7 9.8,8.5 8,10.3 6.2,8.5" fill="currentColor"/>
      <path d="M11.3 11.8L20 20.5M16.5 17L19 14.5M18.5 19L21 16.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`,
  },
  shop: {
    label: 'System Treasury & Gold',
    replaces: '🪙',
    category: 'Hunter Modules & Topbar',
    svg: `<polygon points="12,2.5 19.5,6.8 19.5,17.2 12,21.5 4.5,17.2 4.5,6.8" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,6.5 16,12 12,17.5 8,12" fill="currentColor" fill-opacity="0.36" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="1.3" fill="currentColor"/>`,
  },
  rankings: {
    label: 'Association Global Rankings',
    replaces: '🏆',
    category: 'Hunter Modules & Topbar',
    svg: `<path d="M7 4H17V9.5C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 9.5V4Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M7 6H4V8.5C4 10.5 5.3 11.8 7 12M17 6H20V8.5C20 10.5 18.7 11.8 17 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <polygon points="12,6.5 13.8,9.2 12,11.9 10.2,9.2" fill="currentColor"/>
      <path d="M12 15V18.5M8.5 20H15.5L14.5 18.5H9.5L8.5 20Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  admin: {
    label: 'Monarch Sovereign Crown',
    replaces: '👑',
    category: 'Hunter Modules & Topbar',
    svg: `<polygon points="12,2.5 13.8,4.5 12,6.5 10.2,4.5" fill="currentColor"/>
      <path d="M3.5 8.5L7.5 13L12 7.5L16.5 13L20.5 8.5L18.8 18.5H5.2L3.5 8.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <line x1="5.5" y1="20.8" x2="18.5" y2="20.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  ariseSurge: {
    label: 'Shadow Patrol Recon Crescent',
    replaces: '🌑',
    category: 'Hunter Modules & Topbar',
    svg: `<path d="M15.8 3.5C10.2 4 6.2 8.7 6.8 14.2C7.4 18.8 11.5 21.6 16.5 20.4C12.5 19.3 10.3 15.8 10.7 11.7C11.1 7.9 13.1 5.1 15.8 3.5Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <polygon points="16.8,9.2 19.5,12 16.8,14.8 14.1,12" fill="currentColor"/>`,
  },

  // ===== GROUP 2: 6 BASE CLASS CREST SIGILS (6) =====
  classAssassin: {
    label: 'Assassin Class Sigil',
    replaces: '🗡️',
    category: '6 Base Class Sigils',
    svg: `<polygon points="12,2.5 21,12 12,21.5 3,12" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.25"/>
      <path d="M7 5.5C9.5 7 11.5 10.5 16.5 17.5M17 5.5C14.5 7 12.5 10.5 7.5 17.5" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>
      <polygon points="12,9.2 14,12 12,14.8 10,12" fill="currentColor"/>`,
  },
  classMage: {
    label: 'Mage Class Sigil',
    replaces: '🔮',
    category: '6 Base Class Sigils',
    svg: `<polygon points="12,2.8 19.8,16.5 4.2,16.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="12,21.2 19.8,7.5 4.2,7.5" fill="none" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="2.6" fill="currentColor"/>`,
  },
  classFighter: {
    label: 'Fighter Class Sigil',
    replaces: '⚔️',
    category: '6 Base Class Sigils',
    svg: `<polygon points="12,2.5 14.5,7 14,15 12,16.5 10,15 9.5,7" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M6.5 15.5L12 17L17.5 15.5M12 17V21.5M9.5 21.5H14.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  classTank: {
    label: 'Tank Class Sigil',
    replaces: '🛡️',
    category: '6 Base Class Sigils',
    svg: `<path d="M12 2.8L19.5 5.8V12.2C19.5 16.8 16.3 19.8 12 21.5C7.7 19.8 4.5 16.8 4.5 12.2V5.8L12 2.8Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <path d="M12 6.2V17.8M7.8 11.5H16.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  classHealer: {
    label: 'Healer Class Sigil',
    replaces: '✨',
    category: '6 Base Class Sigils',
    svg: `<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.3" stroke-dasharray="3 2.5"/>
      <path d="M12 3.2L14.2 9.8L20.8 12L14.2 14.2L12 20.8L9.8 14.2L3.2 12L9.8 9.8L12 3.2Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>`,
  },
  classRanger: {
    label: 'Ranger Class Sigil',
    replaces: '🏹',
    category: '6 Base Class Sigils',
    svg: `<path d="M6.5 4.5C13.5 5.2 18.8 10.5 19.5 17.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="6.5" y1="4.5" x2="19.5" y2="17.5" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.3"/>
      <path d="M5 19L18.5 5.5M18.5 5.5H13.5M18.5 5.5V10.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
  },

  // ===== GROUP 3: GATE RANKS & SYSTEM SEALS (6) =====
  rankS: {
    label: 'S-Rank Sovereign Gate Crest',
    replaces: '👑',
    category: 'Gate Ranks & System Seals',
    svg: `<path d="M2.5 9L7.5 11L12 3.5L16.5 11L21.5 9L18.5 16.5L12 20.5L5.5 16.5L2.5 9Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,8.5 14.5,12.5 12,16.5 9.5,12.5" fill="currentColor"/>`,
  },
  rankA: {
    label: 'A-Rank Commander Gate Crest',
    replaces: '🟣',
    category: 'Gate Ranks & System Seals',
    svg: `<polygon points="12,2.5 20,8.5 17,19.5 7,19.5 4,8.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M8.5 14.5L12 8.5L15.5 14.5M9.8 12.8H14.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  rankB: {
    label: 'B-Rank Tactical Gate Crest',
    replaces: '🔵',
    category: 'Gate Ranks & System Seals',
    svg: `<polygon points="12,3 19.5,12 12,21 4.5,12" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,7.5 15.8,12 12,16.5 8.2,12" fill="currentColor" fill-opacity="0.45"/>`,
  },
  lockPermanent: {
    label: 'Permanent Stat Binding Seal',
    replaces: '🔒',
    category: 'Gate Ranks & System Seals',
    svg: `<path d="M8 10V7.2C8 4.9 9.8 3.2 12 3.2C14.2 3.2 16 4.9 16 7.2V10" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <polygon points="6,10 18,10 19.5,11.5 19.5,19.5 18,21 6,21 4.5,19.5 4.5,11.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,13 13.8,15.5 12,18 10.2,15.5" fill="currentColor"/>`,
  },
  systemWarn: {
    label: 'System Warning Diamond [!]',
    replaces: '⚠️',
    category: 'Gate Ranks & System Seals',
    svg: `<polygon points="12,2.2 21.8,12 12,21.8 2.2,12" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <line x1="12" y1="7.5" x2="12" y2="13.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <circle cx="12" cy="16.4" r="1.15" fill="currentColor"/>`,
  },
  verifiedAts: {
    label: 'Verified Direct ATS Seal',
    replaces: '✓',
    category: 'Gate Ranks & System Seals',
    svg: `<polygon points="12,2.5 19.5,6.8 19.5,17.2 12,21.5 4.5,17.2 4.5,6.8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M8.5 12.2L11 14.8L15.8 9.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
  },

  // ===== GROUP 4: FIND JOBS & WORKBENCH ACTIONS (12) =====
  forgeAi: {
    label: 'AI Application Forge',
    replaces: '✨',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<path d="M4 15.5H17.5L20 13H6.5L4 15.5Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M8.5 15.5L7 20H16L14.5 15.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M12 3L13.3 6.7L17 8L13.3 9.3L12 13L10.7 9.3L7 8L10.7 6.7L12 3Z" fill="currentColor"/>`,
  },
  mockBoss: {
    label: 'Boss Interview Arena',
    replaces: '⚔',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<path d="M5 4L8.5 8.5H15.5L19 4L17.8 13.5L12 19.5L6.2 13.5L5 4Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M8.8 11.5L10.8 12.8M15.2 11.5L13.2 12.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  triageDeck: {
    label: 'Rapid Gate Triage',
    replaces: '⚡',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<path d="M4.5 6.5L10 12L4.5 17.5M10.5 6.5L16 12L10.5 17.5" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="18.2,9.2 21,12 18.2,14.8 15.4,12" fill="currentColor"/>`,
  },
  offerScale: {
    label: 'PH Net Offer Comparator',
    replaces: '⚖',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<polygon points="12,3 13.8,5 12,7 10.2,5" fill="currentColor"/>
      <path d="M4.5 7H19.5M12 7V19.5M8 20H16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      <path d="M4.5 7L2.5 13H6.5L4.5 7ZM19.5 7L17.5 13H21.5L19.5 7Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  funnelRadar: {
    label: 'Funnel & Ghosted Telemetry',
    replaces: '📊',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<rect x="4" y="13.5" width="3.5" height="6.5" rx="0.8" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>
      <rect x="10.25" y="9.5" width="3.5" height="10.5" rx="0.8" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5"/>
      <rect x="16.5" y="5" width="3.5" height="15" rx="0.8" fill="currentColor" fill-opacity="0.38" stroke="currentColor" stroke-width="1.5"/>
      <path d="M4.5 10L10.5 6.5L16.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
  },
  hotVelocity: {
    label: 'High-Velocity Hiring Surge',
    replaces: '🔥',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<path d="M12.5 2.8C13.2 6.2 17.8 8.2 17.8 13.5C17.8 17.4 15.1 20.5 11.8 20.5C8.3 20.5 6 17.6 6 14.2C6 11.6 7.5 9.4 9.2 8.2C9 10.2 10.2 11.2 10.2 11.2C10.1 7.8 11.1 5 12.5 2.8Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,13 13.8,16 12,18.5 10.2,16" fill="currentColor"/>`,
  },
  pinBeacon: {
    label: 'Pinned Target Beacon',
    replaces: '★',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<path d="M12 2.5L14.3 9.7L21.5 12L14.3 14.3L12 21.5L9.7 14.3L2.5 12L9.7 9.7L12 2.5Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="1.6" fill="currentColor"/>`,
  },
  snoozeChrono: {
    label: 'Temporal Snooze Rune',
    replaces: '⏰',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<polygon points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M12 7.5V12.2L15.4 14.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  dailyReticle: {
    label: 'Daily Quest Target Reticle',
    replaces: '🎯',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<circle cx="12" cy="12" r="7.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.65"/>
      <path d="M12 2.5V6M12 18V21.5M2.5 12H6M18 12H21.5" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>
      <polygon points="12,9.2 14.8,12 12,14.8 9.2,12" fill="currentColor"/>`,
  },
  guildCitadel: {
    label: 'Hunter Guild & Employer Dossier',
    replaces: '🏰',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<path d="M4 20V8.5L7 6.5L10 8.5V20M14 20V8.5L17 6.5L20 8.5V20M10 12H14M3 20H21" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="12,3 13.8,5 12,7 10.2,5" fill="currentColor"/>`,
  },
  portalXray: {
    label: 'Dimensional Portal & ATS X-Ray',
    replaces: '🌐',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.65"/>
      <ellipse cx="12" cy="12" rx="4" ry="8.5" fill="none" stroke="currentColor" stroke-width="1.45"/>
      <line x1="3.8" y1="12" x2="20.2" y2="12" stroke="currentColor" stroke-width="1.45"/>`,
  },
  quickBolt: {
    label: '2-Min Quick Apply Surge',
    replaces: '⚡',
    category: 'Find Jobs & Tactical Workbench',
    svg: `<polygon points="13.8,2.8 6.2,13.2 11.6,13.2 10.2,21.2 17.8,10.8 12.4,10.8" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>`,
  },

  // ===== GROUP 5: ENDGAME TOWER, ANVIL & MONARCH RELICS (8) =====
  demonTower: {
    label: 'Demon Castle 100F Spire',
    replaces: '🗼',
    category: 'Endgame Tower & Relics',
    svg: `<path d="M12 2.5L14.5 7.5H9.5L12 2.5ZM8.5 7.5H15.5L16.8 13.5H7.2L8.5 7.5ZM6 13.5H18L19.5 20.5H4.5L6 13.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <line x1="12" y1="16" x2="12" y2="20.5" stroke="currentColor" stroke-width="1.8"/>`,
  },
  runeAnvil: {
    label: 'Blacksmith Rune Anvil & Forge Hammer',
    replaces: '🔨',
    category: 'Endgame Tower & Relics',
    svg: `<path d="M3 13.5H16.5L21 15.2L16.5 17H14.5L16.2 20.5H6.5L8.2 17H4.8L3 13.5Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M6.5 9.5L12.5 3.5M10.5 3L15.2 7.7L13.2 9.7L8.5 5L10.5 3Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  titlesCodex: {
    label: 'Hunter Titles & Chronicle',
    replaces: '🏅',
    category: 'Endgame Tower & Relics',
    svg: `<path d="M8 3.5H16L14 9.5H10L8 3.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>
      <polygon points="12,9.5 17.5,15 12,20.5 6.5,15" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="12" cy="15" r="1.5" fill="currentColor"/>`,
  },
  blackHeart: {
    label: "Ashborn's Sovereign Black Heart",
    replaces: '🖤',
    category: 'Endgame Tower & Relics',
    svg: `<polygon points="12,6.2 16.5,3.8 20.5,8.5 18.5,14.5 12,20.5 5.5,14.5 3.5,8.5 7.5,3.8" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,9.5 14.5,12.5 12,16 9.5,12.5" fill="currentColor"/>`,
  },
  elixirFlask: {
    label: 'Elixir of Life & Mana Vial',
    replaces: '🧪',
    category: 'Endgame Tower & Relics',
    svg: `<path d="M9.5 3.5H14.5M10.5 3.5V8.2L5.5 15.8L7.5 20.2H16.5L18.5 15.8L13.5 8.2V3.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="12,12.5 14,15.2 12,17.8 10,15.2" fill="currentColor"/>`,
  },
  shadowWolf: {
    label: 'Shadow Fang / Wolf Slayer',
    replaces: '🐺',
    category: 'Endgame Tower & Relics',
    svg: `<path d="M5 4L9.2 8.2H14.8L19 4L18.2 13.2L12 20.5L5.8 13.2L5 4Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <polygon points="9.2,12 11,13 9.5,14" fill="currentColor"/>
      <polygon points="14.8,12 13,13 14.5,14" fill="currentColor"/>`,
  },
  dragonWyvern: {
    label: 'Kamish / Kaisel Wyvern Crest',
    replaces: '🐉',
    category: 'Endgame Tower & Relics',
    svg: `<path d="M3.5 8.5L9 5L12 9.5L15 5L20.5 8.5L16.5 14.5L12 20.5L7.5 14.5L3.5 8.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M12 9.5V16.5" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
  },
  healthPulse: {
    label: 'System Diagnostics & Vault Health',
    replaces: '🩺',
    category: 'Endgame Tower & Relics',
    svg: `<polygon points="12,2.8 19.8,6.5 19.8,14.5 12,21.2 4.2,14.5 4.2,6.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <path d="M6.5 12.5H9.2L10.8 8.8L13.2 15.8L14.8 12.5H17.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
};

/** Render any GATEWORK vector icon as an accessible inline `<svg>` string. */
export function renderGateworkIconSvg(name, { size = 18, className = 'gw-icon' } = {}) {
  const entry = GATEWORK_VECTOR_ICONS[name];
  if (!entry) return '';
  return `<svg class="${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${entry.svg}</svg>`;
}
