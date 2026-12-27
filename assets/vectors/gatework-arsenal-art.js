/**
 * GATEWORK — Complete 64-Item Custom SVG RPG Arsenal, Skill, Shop, Key, Rune & Boss Art Pack
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 *
 * Mapped 1-to-1 by exact GATEWORK IDs from `hunter-arsenal.js`, `solo-system.js`, and `hunter-endgame.js`.
 * Every card renders a bespoke 96x96 multi-layered Solo Leveling holographic dark-fantasy vector painting
 * with tier-reactive metallic frames, radial mana lighting, and unique item/boss silhouettes.
 */

function frameWrap(id, accent, tierGlow, innerPaths) {
  return `<svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="rg-${id}" cx="50%" cy="46%" r="56%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.44"/>
        <stop offset="68%" stop-color="#0a1226" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#040814"/>
      </radialGradient>
      <linearGradient id="lg-${id}" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="48%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="${tierGlow}"/>
      </linearGradient>
    </defs>
    <rect x="4" y="4" width="88" height="88" rx="14" fill="url(#rg-${id})" stroke="${accent}" stroke-opacity="0.62" stroke-width="1.8"/>
    <path d="M14 4H26M70 4H82M4 14V26M92 14V26M14 92H26M70 92H82M4 70V82M92 70V82" stroke="${tierGlow}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="48" cy="48" r="31" stroke="${accent}" stroke-opacity="0.24" stroke-width="1" stroke-dasharray="3 3"/>
    ${innerPaths}
  </svg>`;
}

export const GATEWORK_ARSENAL_SVGS = {
  // ==================== 1. ASSASSIN WEAPONS (3) ====================
  'wpn-kasaka': {
    name: "Kasaka's Venom Fang", group: 'Weapons', tier: 'B-RANK', oldEmoji: '🗡️', accent: '#38bdf8',
    svg: frameWrap('kasaka', '#38bdf8', '#22d3ee', `
      <path d="M26 70L36 56L66 20C69 30 62 46 44 62L26 70Z" fill="url(#lg-kasaka)" stroke="#e0f2fe" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M22 74L34 62M27 59L37 69" stroke="#7dd3fc" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="64" cy="36" r="2.5" fill="#4ade80"/><circle cx="58" cy="46" r="1.8" fill="#4ade80"/>`),
  },
  'wpn-baruka': {
    name: "Baruka's Tanto", group: 'Weapons', tier: 'A-RANK', oldEmoji: '❄️', accent: '#7dd3fc',
    svg: frameWrap('baruka', '#7dd3fc', '#38bdf8', `
      <polygon points="68,18 72,26 42,62 34,54" fill="url(#lg-baruka)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M31 51L45 65M24 72L36 60" stroke="#bae6fd" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="28,28 32,34 28,40 24,34" fill="#e0f2fe"/><polygon points="66,54 70,60 66,66 62,60" fill="#7dd3fc"/>`),
  },
  'wpn-kamish': {
    name: "Kamish's Wrath", group: 'Weapons', tier: 'MYTHIC', oldEmoji: '🐉', accent: '#c084fc',
    svg: frameWrap('kamish', '#c084fc', '#f43f5e', `
      <path d="M22 22L44 36L70 70L58 65L34 44L22 22Z" fill="url(#lg-kamish)" stroke="#fae8ff" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M74 22L52 36L26 70L38 65L62 44L74 22Z" fill="url(#lg-kamish)" stroke="#fae8ff" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="48,38 55,48 48,58 41,48" fill="#f43f5e" stroke="#ffffff" stroke-width="1.5"/>`),
  },

  // ==================== 2. MAGE WEAPONS (3) ====================
  'wpn-avarice': {
    name: 'Orb of Avarice', group: 'Weapons', tier: 'B-RANK', oldEmoji: '🔮', accent: '#e879f9',
    svg: frameWrap('avarice', '#e879f9', '#c084fc', `
      <circle cx="48" cy="46" r="20" fill="url(#lg-avarice)" stroke="#fae8ff" stroke-width="2"/>
      <ellipse cx="48" cy="46" rx="28" ry="10" transform="rotate(-25 48 46)" stroke="#f0abfc" stroke-width="1.6"/>
      <polygon points="48,34 56,46 48,58 40,46" fill="#ffffff" fill-opacity="0.65"/>`),
  },
  'wpn-tusk': {
    name: "Tusk's Crimson Staff", group: 'Weapons', tier: 'A-RANK', oldEmoji: '🔥', accent: '#f97316',
    svg: frameWrap('tusk', '#f97316', '#ef4444', `
      <line x1="26" y1="74" x2="62" y2="34" stroke="#fed7aa" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M54 24C64 18 76 28 70 40C65 46 55 44 54 36" fill="none" stroke="url(#lg-tusk)" stroke-width="2.6" stroke-linecap="round"/>
      <polygon points="64,26 70,32 64,38 58,32" fill="#fde047" stroke="#ffffff" stroke-width="1.4"/>`),
  },
  'wpn-grimoire': {
    name: "Architect's Astral Grimoire", group: 'Weapons', tier: 'MYTHIC', oldEmoji: '📘', accent: '#38bdf8',
    svg: frameWrap('grimoire', '#38bdf8', '#a855f7', `
      <path d="M22 32L48 38L74 32V66L48 72L22 66V32Z" fill="#0f172a" stroke="url(#lg-grimoire)" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="48" y1="38" x2="48" y2="72" stroke="#7dd3fc" stroke-width="2"/>
      <polygon points="48,18 55,27 48,36 41,27" fill="url(#lg-grimoire)" stroke="#ffffff" stroke-width="1.5"/>`),
  },

  // ==================== 3. FIGHTER WEAPONS (3) ====================
  'wpn-knightkiller': {
    name: 'Knight Killer Blade', group: 'Weapons', tier: 'B-RANK', oldEmoji: '⚔️', accent: '#ef4444',
    svg: frameWrap('kk', '#ef4444', '#fb7185', `
      <polygon points="48,16 56,30 54,60 48,66 42,60 40,30" fill="url(#lg-kk)" stroke="#ffe4e6" stroke-width="1.8"/>
      <path d="M34 62H62M48 66V78" stroke="#fca5a5" stroke-width="2.8" stroke-linecap="round"/>`),
  },
  'wpn-baran': {
    name: "Demon King's Longsword", group: 'Weapons', tier: 'A-RANK', oldEmoji: '⚡', accent: '#60a5fa',
    svg: frameWrap('baran', '#60a5fa', '#e0f2fe', `
      <polygon points="68,18 72,28 38,64 30,56" fill="url(#lg-baran)" stroke="#ffffff" stroke-width="1.8"/>
      <path d="M26 52L42 68M20 76L32 64" stroke="#93c5fd" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M46 26L40 38H50L44 50" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`),
  },
  'wpn-antares': {
    name: "Antares' Dragon Fangblade", group: 'Weapons', tier: 'MYTHIC', oldEmoji: '🔥', accent: '#f43f5e',
    svg: frameWrap('antares', '#f43f5e', '#fbbf24', `
      <polygon points="48,12 60,30 56,62 48,70 40,62 36,30" fill="url(#lg-antares)" stroke="#fff1f2" stroke-width="2"/>
      <path d="M28 62L48 70L68 62L60 55L48 62L36 55L28 62Z" fill="#fbbf24" stroke="#ffffff" stroke-width="1.5"/>
      <path d="M48 70V82M40 82H56" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>`),
  },

  // ==================== 4. TANK WEAPONS (3) ====================
  'wpn-ironshield': {
    name: "Iron's Tower Shield", group: 'Weapons', tier: 'B-RANK', oldEmoji: '🛡️', accent: '#94a3b8',
    svg: frameWrap('ishield', '#94a3b8', '#cbd5e1', `
      <path d="M48 20L70 28V52C70 66 60 74 48 78C36 74 26 66 26 52V28L48 20Z" fill="url(#lg-ishield)" stroke="#f8fafc" stroke-width="2"/>
      <path d="M48 28V70M34 48H62" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>`),
  },
  'wpn-bulwark': {
    name: 'High Orc Citadel Bulwark', group: 'Weapons', tier: 'A-RANK', oldEmoji: '🏰', accent: '#f59e0b',
    svg: frameWrap('bulwark', '#f59e0b', '#fde047', `
      <path d="M30 22H66L72 34V56L48 78L24 56V34L30 22Z" fill="#1e293b" stroke="url(#lg-bulwark)" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="48,34 58,48 48,62 38,48" fill="url(#lg-bulwark)" stroke="#ffffff" stroke-width="1.5"/>`),
  },
  'wpn-aegis': {
    name: 'Aegis of the Iron Body', group: 'Weapons', tier: 'MYTHIC', oldEmoji: '💠', accent: '#38bdf8',
    svg: frameWrap('aegis', '#38bdf8', '#fbbf24', `
      <polygon points="48,16 74,30 70,60 48,80 26,60 22,30" fill="url(#lg-aegis)" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="48,28 62,46 48,66 34,46" fill="#09142b" stroke="#fbbf24" stroke-width="1.8"/>
      <circle cx="48" cy="46" r="5" fill="#ffffff"/>`),
  },

  // ==================== 5. HEALER WEAPONS (3) ====================
  'wpn-censer': {
    name: 'Sanctuary Censer', group: 'Weapons', tier: 'B-RANK', oldEmoji: '✨', accent: '#fde047',
    svg: frameWrap('censer', '#fde047', '#f59e0b', `
      <line x1="48" y1="18" x2="48" y2="38" stroke="#fef08a" stroke-width="2" stroke-dasharray="3 2"/>
      <polygon points="32,46 64,46 58,64 38,64" fill="url(#lg-censer)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="48,34 58,46 38,46" fill="#fde047" fill-opacity="0.4" stroke="#fef08a" stroke-width="1.5"/>`),
  },
  'wpn-seraphstaff': {
    name: 'Seraphic Halo Staff', group: 'Weapons', tier: 'A-RANK', oldEmoji: '👼', accent: '#f472b6',
    svg: frameWrap('sstaff', '#f472b6', '#fde047', `
      <line x1="48" y1="36" x2="48" y2="78" stroke="#fbcfe8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="48" cy="32" r="12" stroke="url(#lg-sstaff)" stroke-width="2.2"/>
      <path d="M24 34C30 26 36 28 38 34M72 34C66 26 60 28 58 34" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/>
      <polygon points="48,25 53,32 48,39 43,32" fill="#ffffff"/>`),
  },
  'wpn-chalice': {
    name: 'Chalice of Brilliant Light', group: 'Weapons', tier: 'MYTHIC', oldEmoji: '☀️', accent: '#fef08a',
    svg: frameWrap('chalice', '#fef08a', '#38bdf8', `
      <path d="M32 30H64C64 46 56 54 48 54C40 54 32 46 32 30Z" fill="url(#lg-chalice)" stroke="#ffffff" stroke-width="2"/>
      <path d="M48 54V72M36 74H60" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="48,14 52,22 60,24 52,26 48,34 44,26 36,24 44,22" fill="#ffffff"/>`),
  },

  // ==================== 6. RANGER WEAPONS (3) ====================
  'wpn-recurve': {
    name: 'Shadowstrike Recurve', group: 'Weapons', tier: 'B-RANK', oldEmoji: '🏹', accent: '#22d3ee',
    svg: frameWrap('recurve', '#22d3ee', '#38bdf8', `
      <path d="M28 22C58 26 70 38 74 68" stroke="url(#lg-recurve)" stroke-width="3.4" stroke-linecap="round"/>
      <line x1="28" y1="22" x2="74" y2="68" stroke="#bae6fd" stroke-opacity="0.6" stroke-width="1.4"/>
      <path d="M24 72L70 26M70 26H56M70 26V40" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`),
  },
  'wpn-tempestbow': {
    name: 'Tempest Piercer Longbow', group: 'Weapons', tier: 'A-RANK', oldEmoji: '⚡', accent: '#38bdf8',
    svg: frameWrap('tbow', '#38bdf8', '#34d399', `
      <path d="M26 20C60 24 72 36 76 70" stroke="url(#lg-tbow)" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M22 74L72 24M72 24H56M72 24V40" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  },
  'wpn-beastbow': {
    name: "Beast King's Greatbow", group: 'Weapons', tier: 'MYTHIC', oldEmoji: '🐺', accent: '#f87171',
    svg: frameWrap('bbow', '#f87171', '#fbbf24', `
      <path d="M24 18C62 22 74 34 78 72" stroke="url(#lg-bbow)" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M22 74L74 22M74 22H56M74 22V40" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="48,40 55,48 48,56 41,48" fill="#f43f5e" stroke="#ffffff" stroke-width="1.4"/>`),
  },

  // ==================== 7. CLASS ARMORS (6) ====================
  'arm-shadowcloak': {
    name: 'Shadow Stalker Cloak', group: 'Armor', tier: 'A-RANK', oldEmoji: '🧥', accent: '#a855f7',
    svg: frameWrap('scloak', '#a855f7', '#38bdf8', `
      <path d="M48 18L66 30L72 74L48 68L24 74L30 30L48 18Z" fill="#1e1b4b" stroke="url(#lg-scloak)" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="48,26 56,40 48,50 40,40" fill="#a855f7"/>`),
  },
  'arm-astralrobe': {
    name: 'Archmage Astral Robe', group: 'Armor', tier: 'A-RANK', oldEmoji: '👘', accent: '#38bdf8',
    svg: frameWrap('arobe', '#38bdf8', '#e879f9', `
      <path d="M36 22L48 28L60 22L72 38L64 44L66 74H30L32 44L24 38L36 22Z" fill="#0c1938" stroke="url(#lg-arobe)" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="48,36 54,48 48,60 42,48" fill="#38bdf8"/>`),
  },
  'arm-warplate': {
    name: 'Red Knight Battleplate', group: 'Armor', tier: 'A-RANK', oldEmoji: '🥋', accent: '#ef4444',
    svg: frameWrap('wplate', '#ef4444', '#fbbf24', `
      <path d="M26 26L40 22L48 30L56 22L70 26L74 42L64 46V74H32V46L22 42L26 26Z" fill="#2a0a18" stroke="url(#lg-wplate)" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="48" y1="32" x2="48" y2="68" stroke="#fb7185" stroke-width="2.2"/>`),
  },
  'arm-citadelplate': {
    name: 'Iron Body Citadel Armor', group: 'Armor', tier: 'A-RANK', oldEmoji: '🛡️', accent: '#cbd5e1',
    svg: frameWrap('cplate', '#cbd5e1', '#38bdf8', `
      <path d="M24 28L38 20H58L72 28V46L62 50V74H34V50L24 46V28Z" fill="#1e293b" stroke="url(#lg-cplate)" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="48,36 56,48 48,60 40,48" fill="#38bdf8"/>`),
  },
  'arm-seraphrobe': {
    name: 'Seraphic Sanctuary Vestments', group: 'Armor', tier: 'A-RANK', oldEmoji: '🕊️', accent: '#fde047',
    svg: frameWrap('srobe', '#fde047', '#38bdf8', `
      <path d="M34 22L48 30L62 22L72 38L62 46L66 74H30L34 46L24 38L34 22Z" fill="#1c1917" stroke="url(#lg-srobe)" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="48,36 53,46 63,48 53,50 48,60 43,50 33,48 43,46" fill="#fef08a"/>`),
  },
  'arm-rangercoat': {
    name: 'Frontier Phantom Coat', group: 'Armor', tier: 'A-RANK', oldEmoji: '🦺', accent: '#34d399',
    svg: frameWrap('rcoat', '#34d399', '#22d3ee', `
      <path d="M34 22H62L70 36L62 46L66 74H52L48 56L44 74H30L34 46L26 36L34 22Z" fill="#062825" stroke="url(#lg-rcoat)" stroke-width="2" stroke-linejoin="round"/>`),
  },

  // ==================== 8. UNIVERSAL MONARCH RELICS (3) ====================
  'acc-igrishelm': {
    name: "Red Knight's Helmet", group: 'Relics', tier: 'S-RANK', oldEmoji: '⛑️', accent: '#f43f5e',
    svg: frameWrap('igris', '#f43f5e', '#fbbf24', `
      <path d="M48 14C62 12 72 18 68 28" stroke="#f43f5e" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M30 34L48 22L66 34L64 64L48 76L32 64L30 34Z" fill="#18181b" stroke="url(#lg-igris)" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M36 46L45 50M60 46L51 50" stroke="#fb7185" stroke-width="2.6" stroke-linecap="round"/>`),
  },
  'acc-demonring': {
    name: "Demon King's Ring", group: 'Relics', tier: 'S-RANK', oldEmoji: '💍', accent: '#fbbf24',
    svg: frameWrap('dring', '#fbbf24', '#f43f5e', `
      <circle cx="48" cy="54" r="18" stroke="url(#lg-dring)" stroke-width="4.5"/>
      <polygon points="48,20 58,32 48,42 38,32" fill="#f43f5e" stroke="#fef08a" stroke-width="2"/>`),
  },
  'acc-blackheart': {
    name: "Ashborn's Black Heart", group: 'Relics', tier: 'MYTHIC', oldEmoji: '🖤', accent: '#c084fc',
    svg: frameWrap('bheart', '#c084fc', '#38bdf8', `
      <polygon points="48,28 62,20 74,34 68,56 48,76 28,56 22,34 34,20" fill="#1e1b4b" stroke="url(#lg-bheart)" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="48,38 56,48 48,60 40,48" fill="#e879f9" stroke="#ffffff" stroke-width="1.4"/>`),
  },

  // ==================== 9. ACTIVE SKILLS (9) ====================
  'skill-sprint': {
    name: 'SPRINT', group: 'Skills', tier: 'SHARED', oldEmoji: '⚡', accent: '#38bdf8',
    svg: frameWrap('sk-sprint', '#38bdf8', '#ffffff', `<polygon points="54,18 30,52 46,52 42,78 66,44 50,44" fill="url(#lg-sk-sprint)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>`),
  },
  'skill-ruler': {
    name: "RULER'S AUTHORITY", group: 'Skills', tier: 'SHARED', oldEmoji: '👑', accent: '#fbbf24',
    svg: frameWrap('sk-ruler', '#fbbf24', '#38bdf8', `<path d="M22 40L36 52L48 26L60 52L74 40L68 68H28L22 40Z" fill="url(#lg-sk-ruler)" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>`),
  },
  'skill-bloodlust': {
    name: 'BLOODLUST', group: 'Skills', tier: 'SHARED', oldEmoji: '🩸', accent: '#f43f5e',
    svg: frameWrap('sk-blood', '#f43f5e', '#fb7185', `<path d="M48 20C48 20 68 42 68 58C68 69 59 76 48 76C37 76 28 69 28 58C28 42 48 20 48 20Z" fill="url(#lg-sk-blood)" stroke="#ffe4e6" stroke-width="1.8"/><polygon points="48,46 54,58 48,66 42,58" fill="#ffffff"/>`),
  },
  'skill-stealth': {
    name: 'SHADOW STEALTH', group: 'Skills', tier: 'ASSASSIN', oldEmoji: '🌑', accent: '#a855f7',
    svg: frameWrap('sk-stealth', '#a855f7', '#38bdf8', `<path d="M56 22C40 24 28 38 30 54C32 68 46 76 62 72C48 70 42 58 42 46C42 34 48 26 56 22Z" fill="url(#lg-sk-stealth)" stroke="#f3e8ff" stroke-width="1.8"/>`),
  },
  'skill-overclock': {
    name: 'ARCANE OVERCLOCK', group: 'Skills', tier: 'MAGE', oldEmoji: '🔮', accent: '#38bdf8',
    svg: frameWrap('sk-over', '#38bdf8', '#e879f9', `<polygon points="48,20 72,62 24,62" stroke="#7dd3fc" stroke-width="2"/><polygon points="48,76 72,34 24,34" stroke="#f0abfc" stroke-width="2"/><circle cx="48" cy="48" r="8" fill="url(#lg-sk-over)"/>`),
  },
  'skill-berserk': {
    name: 'BERSERKER RUSH', group: 'Skills', tier: 'FIGHTER', oldEmoji: '🔥', accent: '#ef4444',
    svg: frameWrap('sk-ber', '#ef4444', '#fde047', `<path d="M48 18C54 32 70 38 70 56C70 68 60 76 48 76C36 76 26 68 26 56C26 44 34 34 40 28L44 40L48 18Z" fill="url(#lg-sk-ber)" stroke="#fff1f2" stroke-width="1.8"/>`),
  },
  'skill-fortress': {
    name: 'IRON FORTRESS', group: 'Skills', tier: 'TANK', oldEmoji: '🛡️', accent: '#94a3b8',
    svg: frameWrap('sk-fort', '#94a3b8', '#38bdf8', `<path d="M48 20L72 30V52C72 66 60 74 48 78C36 74 24 66 24 52V30L48 20Z" fill="url(#lg-sk-fort)" stroke="#ffffff" stroke-width="2"/>`),
  },
  'skill-blessing': {
    name: 'RADIANT BLESSING', group: 'Skills', tier: 'HEALER', oldEmoji: '✨', accent: '#fde047',
    svg: frameWrap('sk-bless', '#fde047', '#ffffff', `<path d="M48 18L55 41L78 48L55 55L48 78L41 55L18 48L41 41L48 18Z" fill="url(#lg-sk-bless)" stroke="#ffffff" stroke-width="1.8"/>`),
  },
  'skill-hawkeye': {
    name: 'HAWK EYE SNIPE', group: 'Skills', tier: 'RANGER', oldEmoji: '🎯', accent: '#22d3ee',
    svg: frameWrap('sk-hawk', '#22d3ee', '#34d399', `<circle cx="48" cy="48" r="22" stroke="#22d3ee" stroke-width="2.2"/><path d="M48 18V32M48 64V78M18 48H32M64 48H78" stroke="#ecfeff" stroke-width="2.2" stroke-linecap="round"/><polygon points="48,40 56,48 48,56 40,48" fill="#34d399"/>`),
  },

  // ==================== 10. SHOP, KEYS & RUNES (17) ====================
  'aura-abyss': { name: 'Ashborn Abyss Aura', group: 'Shop & Keys', tier: 'AURA', oldEmoji: '🌑', accent: '#9333ea', svg: frameWrap('sh-abyss', '#9333ea', '#c084fc', `<circle cx="48" cy="48" r="20" fill="#090418" stroke="url(#lg-sh-abyss)" stroke-width="3.5"/><polygon points="48,34 58,48 48,62 38,48" fill="#c084fc"/>`) },
  'aura-dragon': { name: 'Antares Dragonflame Aura', group: 'Shop & Keys', tier: 'AURA', oldEmoji: '🐉', accent: '#f97316', svg: frameWrap('sh-drag', '#f97316', '#f43f5e', `<polygon points="48,18 68,38 60,72 36,72 28,38" fill="url(#lg-sh-drag)" fill-opacity="0.45" stroke="#fed7aa" stroke-width="2"/><polygon points="48,34 56,48 48,62 40,48" fill="#fde047"/>`) },
  'aura-radiance': { name: "Ruler's Radiance Aura", group: 'Shop & Keys', tier: 'AURA', oldEmoji: '✨', accent: '#38bdf8', svg: frameWrap('sh-rad', '#38bdf8', '#fef08a', `<polygon points="48,18 56,40 78,48 56,56 48,78 40,56 18,48 40,40" fill="url(#lg-sh-rad)" stroke="#ffffff" stroke-width="1.8"/>`) },
  'frame-obsidian': { name: 'Obsidian Holo Frame', group: 'Shop & Keys', tier: 'FRAME', oldEmoji: '🖤', accent: '#6366f1', svg: frameWrap('sh-obs', '#6366f1', '#38bdf8', `<rect x="24" y="30" width="48" height="36" rx="5" fill="#090d1f" stroke="url(#lg-sh-obs)" stroke-width="2.6"/><line x1="32" y1="42" x2="54" y2="42" stroke="#818cf8" stroke-width="2.4"/>`) },
  'frame-goldfoil': { name: 'S-Rank Gold Foil Frame', group: 'Shop & Keys', tier: 'FRAME', oldEmoji: '👑', accent: '#fbbf24', svg: frameWrap('sh-gold', '#fbbf24', '#fef08a', `<rect x="24" y="30" width="48" height="36" rx="5" fill="#1c1505" stroke="url(#lg-sh-gold)" stroke-width="2.8"/><polygon points="48,40 54,48 48,56 42,48" fill="#fde047"/>`) },
  'frame-glitch': { name: 'Shadow Monarch Glitch Frame', group: 'Shop & Keys', tier: 'FRAME', oldEmoji: '⚡', accent: '#c084fc', svg: frameWrap('sh-glitch', '#c084fc', '#22d3ee', `<rect x="22" y="29" width="48" height="36" rx="5" stroke="#22d3ee" stroke-width="2"/><rect x="26" y="32" width="48" height="36" rx="5" fill="#120926" stroke="#e879f9" stroke-width="2"/>`) },
  'item-mana': { name: 'Mana Crystal Vial', group: 'Shop & Keys', tier: 'POTION', oldEmoji: '🔮', accent: '#a855f7', svg: frameWrap('sh-mana', '#a855f7', '#38bdf8', `<path d="M40 22H56M43 22V34L28 58L34 74H62L68 58L53 34V22" fill="url(#lg-sh-mana)" fill-opacity="0.5" stroke="#f3e8ff" stroke-width="2" stroke-linejoin="round"/>`) },
  'item-shield': { name: 'Streak Shield Scroll', group: 'Shop & Keys', tier: 'SCROLL', oldEmoji: '🛡', accent: '#22c55e', svg: frameWrap('sh-shld', '#22c55e', '#86efac', `<rect x="30" y="24" width="36" height="48" rx="4" fill="#062818" stroke="url(#lg-sh-shld)" stroke-width="2.2"/><polygon points="48,36 58,48 48,60 38,48" fill="#4ade80"/>`) },
  'item-elixir': { name: 'Sovereign XP Elixir', group: 'Shop & Keys', tier: 'ELIXIR', oldEmoji: '🧪', accent: '#38bdf8', svg: frameWrap('sh-elix', '#38bdf8', '#fef08a', `<path d="M40 20H56M43 20V32L26 58L34 74H62L70 58L53 32V20" fill="url(#lg-sh-elix)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>`) },

  'key-C': { name: 'C-Rank Dungeon Key', group: 'Shop & Keys', tier: 'C-KEY', oldEmoji: '🗝️', accent: '#22c55e', svg: frameWrap('kc', '#22c55e', '#86efac', `<polygon points="34,24 48,38 34,52 20,38" stroke="url(#lg-kc)" stroke-width="2.6"/><path d="M44 48L72 76M60 64L68 56" stroke="url(#lg-kc)" stroke-width="3" stroke-linecap="round"/>`) },
  'key-B': { name: 'B-Rank Red Gate Key', group: 'Shop & Keys', tier: 'B-KEY', oldEmoji: '🔑', accent: '#38bdf8', svg: frameWrap('kb', '#38bdf8', '#bae6fd', `<polygon points="34,24 48,38 34,52 20,38" fill="#0c2444" stroke="url(#lg-kb)" stroke-width="2.6"/><path d="M44 48L72 76M58 62L67 53M65 69L74 60" stroke="url(#lg-kb)" stroke-width="3" stroke-linecap="round"/>`) },
  'key-A': { name: 'A-Rank Vault Key', group: 'Shop & Keys', tier: 'A-KEY', oldEmoji: '🔑', accent: '#f43f5e', svg: frameWrap('ka', '#f43f5e', '#fda4af', `<polygon points="34,24 50,40 34,56 18,40" fill="#2d0a16" stroke="url(#lg-ka)" stroke-width="2.8"/><polygon points="34,33 41,40 34,47 27,40" fill="#fb7185"/><path d="M46 50L74 78M60 64L70 54M67 71L77 61" stroke="url(#lg-ka)" stroke-width="3.2" stroke-linecap="round"/>`) },
  'key-S': { name: 'S-Rank Demon Castle Key', group: 'Shop & Keys', tier: 'S-KEY', oldEmoji: '👑', accent: '#fbbf24', svg: frameWrap('ks', '#fbbf24', '#f43f5e', `<polygon points="34,22 52,40 34,58 16,40" fill="#1e1b4b" stroke="url(#lg-ks)" stroke-width="3"/><polygon points="34,31 43,40 34,49 25,40" fill="#f43f5e" stroke="#ffffff" stroke-width="1.2"/><path d="M47 51L76 80M60 64L71 53M68 72L79 61" stroke="url(#lg-ks)" stroke-width="3.5" stroke-linecap="round"/>`) },

  'rune-haste': { name: 'Rune of Haste', group: 'Shop & Keys', tier: 'RUNE', oldEmoji: '⚡', accent: '#38bdf8', svg: frameWrap('rn-h', '#38bdf8', '#ffffff', `<polygon points="48,18 68,36 62,70 34,70 28,36" fill="#0b1d3a" stroke="url(#lg-rn-h)" stroke-width="2.2"/><path d="M52 28L38 48H48L44 64" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`) },
  'rune-wealth': { name: 'Rune of Avarice', group: 'Shop & Keys', tier: 'RUNE', oldEmoji: '🪙', accent: '#fbbf24', svg: frameWrap('rn-w', '#fbbf24', '#fef08a', `<polygon points="48,18 68,36 62,70 34,70 28,36" fill="#241a06" stroke="url(#lg-rn-w)" stroke-width="2.2"/><polygon points="48,32 58,48 48,64 38,48" fill="#fbbf24"/>`) },
  'rune-precision': { name: 'Rune of Precision', group: 'Shop & Keys', tier: 'RUNE', oldEmoji: '🎯', accent: '#22d3ee', svg: frameWrap('rn-p', '#22d3ee', '#34d399', `<polygon points="48,18 68,36 62,70 34,70 28,36" fill="#06252c" stroke="url(#lg-rn-p)" stroke-width="2.2"/><circle cx="48" cy="48" r="10" stroke="#22d3ee" stroke-width="2"/><circle cx="48" cy="48" r="3" fill="#ffffff"/>`) },
  'rune-ironwill': { name: 'Rune of Iron Will', group: 'Shop & Keys', tier: 'RUNE', oldEmoji: '🛡️', accent: '#cbd5e1', svg: frameWrap('rn-i', '#cbd5e1', '#38bdf8', `<polygon points="48,18 68,36 62,70 34,70 28,36" fill="#1e293b" stroke="url(#lg-rn-i)" stroke-width="2.2"/><path d="M48 30V62M36 46H60" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/>`) },

  // ==================== 11. RAID & DEMON CASTLE BOSSES (11) ====================
  'boss-beru': {
    name: 'Ant King Beru (Jeju Raid)', group: 'Bosses', tier: 'S-RAID', oldEmoji: '🐜', accent: '#a855f7',
    svg: frameWrap('beru', '#a855f7', '#38bdf8', `
      <path d="M26 22L38 36H58L70 22L66 52L48 74L30 52L26 22Z" fill="#140928" stroke="url(#lg-beru)" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M36 46L44 50M60 46L52 50M40 68L34 78M56 68L62 78" stroke="#e879f9" stroke-width="2.4" stroke-linecap="round"/>`),
  },
  'floor-1': { name: '1F · Cerberus Gatekeeper', group: 'Bosses', tier: 'FLOOR 1', oldEmoji: '🐕‍🦺', accent: '#f97316', svg: frameWrap('f1', '#f97316', '#ef4444', `<path d="M22 36L32 24L40 36L48 20L56 36L64 24L74 36L66 64L48 74L30 64L22 36Z" fill="#270c0c" stroke="url(#lg-f1)" stroke-width="2"/>`) },
  'floor-10': { name: '10F · Lower Demon Patrol', group: 'Bosses', tier: 'FLOOR 10', oldEmoji: '👺', accent: '#ef4444', svg: frameWrap('f10', '#ef4444', '#fb7185', `<path d="M28 24L38 36H58L68 24L64 58L48 72L32 58L28 24Z" fill="#290a14" stroke="url(#lg-f10)" stroke-width="2"/>`) },
  'floor-20': { name: '20F · Vulcan, Lord of Avidity', group: 'Bosses', tier: 'FLOOR 20', oldEmoji: '🔥', accent: '#f97316', svg: frameWrap('f20', '#f97316', '#fde047', `<path d="M26 30L36 20L48 28L60 20L70 30L68 62L48 76L28 62L26 30Z" fill="#2e1206" stroke="url(#lg-f20)" stroke-width="2.2"/>`) },
  'floor-30': { name: '30F · Metus, Guide of Souls', group: 'Bosses', tier: 'FLOOR 30', oldEmoji: '💀', accent: '#94a3b8', svg: frameWrap('f30', '#94a3b8', '#38bdf8', `<path d="M32 38C32 26 64 26 64 38V56L56 64V72H40V64L32 56V38Z" fill="#0f172a" stroke="url(#lg-f30)" stroke-width="2"/><circle cx="42" cy="46" r="3" fill="#38bdf8"/><circle cx="54" cy="46" r="3" fill="#38bdf8"/>`) },
  'floor-40': { name: '40F · Esil Radiru Spire', group: 'Bosses', tier: 'FLOOR 40', oldEmoji: '⚔️', accent: '#ec4899', svg: frameWrap('f40', '#ec4899', '#f9a8d4', `<polygon points="48,16 58,40 48,78 38,40" fill="url(#lg-f40)" stroke="#ffffff" stroke-width="1.8"/>`) },
  'floor-50': { name: '50F · Halfway Spire Guardian', group: 'Bosses', tier: 'FLOOR 50', oldEmoji: '🛡️', accent: '#fbbf24', svg: frameWrap('f50', '#fbbf24', '#38bdf8', `<path d="M48 18L72 28V54L48 76L24 54V28L48 18Z" fill="#1e1b2e" stroke="url(#lg-f50)" stroke-width="2.2"/>`) },
  'floor-60': { name: '60F · Kargalgan High Shaman', group: 'Bosses', tier: 'FLOOR 60', oldEmoji: '🔮', accent: '#dc2626', svg: frameWrap('f60', '#dc2626', '#fde047', `<circle cx="48" cy="48" r="20" fill="#2a0808" stroke="url(#lg-f60)" stroke-width="2.4"/><polygon points="48,34 58,56 38,56" fill="#f87171"/>`) },
  'floor-75': { name: '75F · Archdemon Nobles', group: 'Bosses', tier: 'FLOOR 75', oldEmoji: '🩸', accent: '#e11d48', svg: frameWrap('f75', '#e11d48', '#c084fc', `<path d="M24 38L36 50L48 24L60 50L72 38L66 68H30L24 38Z" fill="#280718" stroke="url(#lg-f75)" stroke-width="2.2"/>`) },
  'floor-85': { name: '85F · Kaisel Sky Wyvern', group: 'Bosses', tier: 'FLOOR 85', oldEmoji: '🐉', accent: '#8b5cf6', svg: frameWrap('f85', '#8b5cf6', '#38bdf8', `<path d="M18 36L38 26L48 40L58 26L78 36L64 58L48 74L32 58L18 36Z" fill="#190e36" stroke="url(#lg-f85)" stroke-width="2.2"/>`) },
  'floor-100': { name: '100F · Demon King Baran', group: 'Bosses', tier: 'FINAL BOSS', oldEmoji: '⚡', accent: '#38bdf8', svg: frameWrap('f100', '#38bdf8', '#ffffff', `<path d="M22 20L36 38H60L74 20L68 58L48 76L28 58L22 20Z" fill="#081b38" stroke="url(#lg-f100)" stroke-width="2.4"/><path d="M48 26L40 44H52L44 62" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`) },
};
