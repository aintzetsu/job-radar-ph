/**
 * GATEWORK — Bucket 1: 5-Stage Evolution Tree, Monarch, Mythic & Class Roster Vector Runes
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 *
 * Covers every unique crest & summon symbol across `evolution-tree.js` and `gamify.js`
 * (Stage 2 promotions, 150 Stage 3 stat-combo classes, Stage 4 Monarchs, Stage 5 Mythics,
 * and Class Roster minions) in GATEWORK's dual-layer 24x24 Solo Leveling runic geometry.
 */

export const GATEWORK_EVOLUTION_VECTORS = {
  evoNecromancer: {
    label: 'Necromancer / Soul Skull', replaces: ['💀', '☠'],
    svg: `<path d="M6 10.5C6 6.6 8.7 4 12 4C15.3 4 18 6.6 18 10.5C18 12.8 16.9 14.5 15.5 15.5V19.5H8.5V15.5C7.1 14.5 6 12.8 6 10.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="9.5,9.5 11,11 9.5,12.5 8,11" fill="currentColor"/><polygon points="14.5,9.5 16,11 14.5,12.5 13,11" fill="currentColor"/>
      <path d="M10.8 16.5V19.5M13.2 16.5V19.5" stroke="currentColor" stroke-width="1.5"/>`,
  },
  evoFrost: {
    label: 'Frost Monarch / Cryo Crystal', replaces: ['❄', '🧊', '🌨'],
    svg: `<path d="M12 2.5V21.5M3.8 7.2L20.2 16.8M20.2 7.2L3.8 16.8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      <polygon points="12,7.2 16.2,12 12,16.8 7.8,12" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  evoRonin: {
    label: 'Ronin / Kensei Torii Blade', replaces: ['⛩'],
    svg: `<path d="M3.5 6C8.5 7.5 15.5 7.5 20.5 6M5 9.5H19M7.5 6.8V20.5M16.5 6.8V20.5M12 6.8V9.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <polygon points="12,12.5 14,15.5 12,18.5 10,15.5" fill="currentColor" fill-opacity="0.35"/>`,
  },
  evoMoonReaper: {
    label: 'Night Reaper / Eclipse Crescent', replaces: ['🌙', '🌕'],
    svg: `<path d="M15.5 3.8C10.2 4.4 6.5 8.8 7.2 14.1C7.8 18.4 11.5 21 16 20.2C11.8 18.8 10.2 14.8 10.8 10.8C11.3 7.5 13.2 5.1 15.5 3.8Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="16.8,9.5 18.5,12 16.8,14.5 15.1,12" fill="currentColor"/>`,
  },
  evoCipherSpy: {
    label: 'Phantom Spy / Cipher Visor', replaces: ['🕵', '🕶'],
    svg: `<polygon points="3,10 10.5,10 9.2,15 4.2,15" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="13.5,10 21,10 19.8,15 14.8,15" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M10.5 11.5H13.5M5.5 7L12 4.5L18.5 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
  evoArtificer: {
    label: 'Artificer / Arcane Mechanism', replaces: ['⚙', '📐'],
    svg: `<polygon points="12,5.5 17.6,8.8 17.6,15.2 12,18.5 6.4,15.2 6.4,8.8" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M12 2.5V5.5M12 18.5V21.5M3.8 7.2L6.4 8.8M17.6 15.2L20.2 16.8M20.2 7.2L17.6 8.8M6.4 15.2L3.8 16.8" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <polygon points="12,9.5 14.2,12 12,14.5 9.8,12" fill="currentColor"/>`,
  },
  evoOracleEye: {
    label: 'Oracle / All-Seeing Foresight', replaces: ['👁', '🔭'],
    svg: `<path d="M2.5 12C5.2 7.2 8.6 5.5 12 5.5C15.4 5.5 18.8 7.2 21.5 12C18.8 16.8 15.4 18.5 12 18.5C8.6 18.5 5.2 16.8 2.5 12Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,8.2 15.2,12 12,15.8 8.8,12" fill="currentColor" fill-opacity="0.45" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="12" cy="12" r="1.4" fill="currentColor"/>`,
  },
  evoChrono: {
    label: 'Chronomancer / Temporal Hourglass', replaces: ['⏳', '⏱'],
    svg: `<path d="M6.5 3.5H17.5M6.5 20.5H17.5M7.5 3.5L12 11.5L16.5 3.5M7.5 20.5L12 12.5L16.5 20.5" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="12,14.8 14.2,18.2 9.8,18.2" fill="currentColor"/>`,
  },
  evoBerserkAxe: {
    label: 'Berserker / Sovereign Waraxe', replaces: ['🪓'],
    svg: `<line x1="12" y1="3.5" x2="12" y2="21" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
      <path d="M12 5.5C16.5 4 19.8 6.2 20.2 10.5C19.8 14.2 16.5 15.8 12 14V5.5Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M12 6.8C8.8 5.8 6.2 7.2 5.8 10.2C6.2 12.8 8.8 13.8 12 12.8" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  evoDragoonTrident: {
    label: 'Dragoon / Skyfall Trident', replaces: ['🔱'],
    svg: `<path d="M12 3V21M6.5 5.5V10.5L12 13.5L17.5 10.5V5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="12,2.2 14,5.5 10,5.5" fill="currentColor"/>
      <polygon points="6.5,4 8,6.5 5,6.5" fill="currentColor"/><polygon points="17.5,4 19,6.5 16,6.5" fill="currentColor"/>`,
  },
  evoMonkBalance: {
    label: 'Monk / Inner Stillness Sigil', replaces: ['☯', '🪷'],
    svg: `<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.7"/>
      <path d="M12 3.5C15.5 3.5 15.5 12 12 12C8.5 12 8.5 20.5 12 20.5" fill="none" stroke="currentColor" stroke-width="1.65"/>
      <circle cx="12" cy="7.8" r="1.4" fill="currentColor"/><circle cx="12" cy="16.2" r="1.4" fill="currentColor" fill-opacity="0.5"/>`,
  },
  evoGladiatorArena: {
    label: 'Gladiator / Arena Colosseum', replaces: ['🏟', '🏛'],
    svg: `<path d="M3.5 9.5L12 4.5L20.5 9.5V19.5H3.5V9.5Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M7.5 19.5V13.5H10V19.5M14 19.5V13.5H16.5V19.5" stroke="currentColor" stroke-width="1.6"/>`,
  },
  evoPaladinOath: {
    label: 'Paladin / Sacred Fleur Crest', replaces: ['⚜'],
    svg: `<path d="M12 3C13.8 6 13.8 10 12 13.5C10.2 10 10.2 6 12 3Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.65"/>
      <path d="M12 12C8 9.5 4.5 11 5.2 14.5C6 16.5 9 16 12 14M12 12C16 9.5 19.5 11 18.8 14.5C18 16.5 15 16 12 14M8 17.2H16M12 13.5V21" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
  },
  evoRuneWard: {
    label: 'Rune Guardian / Faceted Ward', replaces: ['🔷', '💠', '💎'],
    svg: `<polygon points="12,2.5 20.5,12 12,21.5 3.5,12" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <polygon points="12,6.8 16.5,12 12,17.2 7.5,12" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="12" cy="12" r="1.5" fill="currentColor"/>`,
  },
  evoVanguardSteed: {
    label: 'Vanguard Knight / Cavalry Crest', replaces: ['🏇', '♟'],
    svg: `<path d="M7 19.5H17.5L16.5 16L13.5 14L16.5 9.5L14.5 5L9.5 6.5L6.5 11L9.5 11.5L7 19.5Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="13" cy="8" r="1" fill="currentColor"/>`,
  },
  evoBardLyre: {
    label: 'Bard / Harmonic Resonance Lyre', replaces: ['🎻', '🎼', '🎵', '🎶', '🥁', '🎹'],
    svg: `<path d="M6.5 5.5C4.5 9.5 6 15.5 12 18.5C18 15.5 19.5 9.5 17.5 5.5" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
      <path d="M10 6.5V17.2M14 6.5V17.2M8 20H16M5.5 5.5H18.5" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`,
  },
  evoSeraphWing: {
    label: 'Seraph & Valkyrie / Celestial Wing', replaces: ['👼', '🪽', '🕊', '🪶'],
    svg: `<path d="M4 18.5C5.5 11.5 10.5 6.2 19.8 4.2C18.5 9.2 15.5 12.2 11.8 13.5C14.8 13.8 16.5 15.2 17.2 16.5C13.2 16.8 9.2 17.5 4 18.5Z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>`,
  },
  evoWorldtree: {
    label: 'Druid & Warden / Primordial Worldtree', replaces: ['🌿', '🌲', '🌳', '🍃', '🌸', '🌵', '🌱'],
    svg: `<polygon points="12,3 19,12.5 15,12.5 18,17 6,17 9,12.5 5,12.5" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M12 17V21M9 21H15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  evoSkyEagle: {
    label: 'Falconer / All-Seeing Sky Hawk', replaces: ['🦅'],
    svg: `<path d="M2.5 9.5L9 7.5L12 4.5L15 7.5L21.5 9.5L16.5 14L12 19.5L7.5 14L2.5 9.5Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,8.5 13.8,11.5 12,14.5 10.2,11.5" fill="currentColor"/>`,
  },
  evoWraithGhost: {
    label: 'Wraith / Ghosted Signal', replaces: ['👻'],
    svg: `<path d="M6.5 19.5V10.5C6.5 6.8 8.9 4.2 12 4.2C15.1 4.2 17.5 6.8 17.5 10.5V19.5L14.8 17.4L12 19.5L9.2 17.4L6.5 19.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="10" cy="10.5" r="1.2" fill="currentColor"/><circle cx="14" cy="10.5" r="1.2" fill="currentColor"/>`,
  },
  evoCosmosAbyss: {
    label: 'Cosmic Monarch / Dimensional Rift', replaces: ['🌌', '🌀', '🪐', '🌠', '🌟', '✴', '☄', '⭐'],
    svg: `<ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(-28 12 12)" fill="none" stroke="currentColor" stroke-width="1.55"/>
      <path d="M12 3.5L13.8 10.2L20.5 12L13.8 13.8L12 20.5L10.2 13.8L3.5 12L10.2 10.2L12 3.5Z" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
  },
  evoBeastPredator: {
    label: 'Beast Monarch / Apex Lion & Bear', replaces: ['🦁', '🐻', '🐾', '🐲'],
    svg: `<path d="M4.5 7.5L8.2 5L12 7L15.8 5L19.5 7.5L18.2 15.2L12 20.2L5.8 15.2L4.5 7.5Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M8.8 11.5L10.8 12.8M15.2 11.5L13.2 12.8M10.5 16L12 17.5L13.5 16" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`,
  },
  evoStormTempest: {
    label: 'Tempest / Storm Vortex & Surge', replaces: ['🌩', '🌪', '💨', '🌬', '🌧', '💧'],
    svg: `<path d="M5 8.5H17.5C19.2 8.5 20 9.8 19 11.2C18.2 12.2 16.8 12.2 15.5 12.2H6.5M7.5 15.5H15.5C17 15.5 17.5 17 16.2 18.2C15.2 19 13.8 19 12.5 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <polygon points="10.5,3.5 12.5,5.5 10.5,7.5 8.5,5.5" fill="currentColor"/>`,
  },
  evoVolcanoPeak: {
    label: 'Magma Monarch & Frontier Peak', replaces: ['🌋', '🏔', '🌄', '🏕'],
    svg: `<path d="M3 19.5L9.5 7.5L12 10.5L14.5 7.5L21 19.5H3Z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <polygon points="12,2.8 13.8,5.5 12,7.8 10.2,5.5" fill="currentColor"/>`,
  },
  evoBloodDrop: {
    label: 'Bloodlust / Crimson Sovereign Seal', replaces: ['🩸'],
    svg: `<path d="M12 3.2C12 3.2 18.2 10.2 18.2 14.8C18.2 18.2 15.4 20.8 12 20.8C8.6 20.8 5.8 18.2 5.8 14.8C5.8 10.2 12 3.2 12 3.2Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.7"/>
      <polygon points="12,11.5 14,15 12,17.8 10,15" fill="currentColor"/>`,
  },
  evoCombatGauntlet: {
    label: 'Striker Gauntlet & Duelist Mask', replaces: ['🥊', '🎭', '🃏', '🕯', '♾', '☢', '⚗'],
    svg: `<polygon points="7,4.5 17,4.5 19.5,9.5 16.5,19.5 7.5,19.5 4.5,9.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M8.8 10.5L11 12M15.2 10.5L13 12M9.5 15.5H14.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`,
  },
};
