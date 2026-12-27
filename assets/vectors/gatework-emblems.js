/**
 * GATEWORK — Full-Color Multi-Layered Solo Leveling RPG Crest & Relic Emblems (128x128 SVG)
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 *
 * Unlike monochrome 24x24 UI runes, these 12 showcase emblems feature multi-stop metallic
 * and mana gradients, obsidian facets, runic geometric halos, and luminous core highlights
 * designed for Class Selection cards, Hunter Licenses, Gear Vaults, and Boss Raids.
 */

export const GATEWORK_ILLUSTRATED_EMBLEMS = [
  {
    id: 'emblem-assassin',
    title: 'ASSASSIN · SHADOW MONARCH',
    subtitle: "Twin Kamish Venom Fangs & Sovereign Abyss Sigil",
    accent: '#a855f7',
    svg: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ass-bg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#7e22ce" stop-opacity="0.45"/>
          <stop offset="65%" stop-color="#0f172a" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#040816"/>
        </radialGradient>
        <linearGradient id="ass-blade" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f0f9ff"/>
          <stop offset="45%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#9333ea"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="18" fill="url(#ass-bg)" stroke="#a855f7" stroke-opacity="0.55" stroke-width="2"/>
      <polygon points="64,14 112,64 64,114 16,64" fill="#a855f7" fill-opacity="0.08" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="1.5"/>
      <circle cx="64" cy="64" r="38" stroke="#c084fc" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="4 4"/>
      <path d="M28 26L56 44L92 92L78 86L44 56L28 26Z" fill="url(#ass-blade)" stroke="#e9d5ff" stroke-width="2" stroke-linejoin="round"/>
      <path d="M100 26L72 44L36 92L50 86L84 56L100 26Z" fill="url(#ass-blade)" stroke="#e9d5ff" stroke-width="2" stroke-linejoin="round"/>
      <path d="M88 86L104 102M99 85L87 97M40 86L24 102M29 85L41 97" stroke="#f0abfc" stroke-width="3" stroke-linecap="round"/>
      <polygon points="64,46 74,64 64,82 54,64" fill="#050b1a" stroke="#38bdf8" stroke-width="2.2"/>
      <polygon points="64,53 69,64 64,75 59,64" fill="#e879f9"/>
    </svg>`,
  },
  {
    id: 'emblem-mage',
    title: 'MAGE · ASTRAL ARCHMAGE',
    subtitle: "Architect's Hexagram & Crystalline Resonance Core",
    accent: '#38bdf8',
    svg: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="mag-bg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#0284c7" stop-opacity="0.48"/>
          <stop offset="68%" stop-color="#0f172a" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#040816"/>
        </radialGradient>
        <linearGradient id="mag-gem" x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="40%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#d946ef"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="18" fill="url(#mag-bg)" stroke="#38bdf8" stroke-opacity="0.6" stroke-width="2"/>
      <circle cx="64" cy="64" r="45" stroke="#38bdf8" stroke-opacity="0.4" stroke-width="1.5"/>
      <polygon points="64,20 102,86 26,86" fill="#38bdf8" fill-opacity="0.08" stroke="#7dd3fc" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="64,108 102,42 26,42" fill="#e879f9" fill-opacity="0.07" stroke="#f0abfc" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="64,38 84,64 64,90 44,64" fill="url(#mag-gem)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="64,48 75,64 64,80 53,64" fill="#ffffff" fill-opacity="0.55"/>
    </svg>`,
  },
  {
    id: 'emblem-fighter',
    title: 'FIGHTER · BLOOD-RED COMMANDER',
    subtitle: "Antares Sovereign Fangblade & Plumed War Crest",
    accent: '#f43f5e',
    svg: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="fig-bg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#be123c" stop-opacity="0.48"/>
          <stop offset="68%" stop-color="#0f172a" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#040816"/>
        </radialGradient>
        <linearGradient id="fig-sword" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stop-color="#fff1f2"/>
          <stop offset="45%" stop-color="#fb7185"/>
          <stop offset="100%" stop-color="#e11d48"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="18" fill="url(#fig-bg)" stroke="#f43f5e" stroke-opacity="0.6" stroke-width="2"/>
      <polygon points="64,15 106,38 106,90 64,113 22,90 22,38" fill="#f43f5e" fill-opacity="0.08" stroke="#fb7185" stroke-opacity="0.45" stroke-width="1.6"/>
      <polygon points="64,18 74,38 71,82 64,90 57,82 54,38" fill="url(#fig-sword)" stroke="#ffe4e6" stroke-width="2" stroke-linejoin="round"/>
      <path d="M36 80L64 90L92 80L84 72L64 80L44 72L36 80Z" fill="#fbbf24" stroke="#fef08a" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M64 90V110M52 110H76" stroke="#fde047" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="64" y1="28" x2="64" y2="76" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'emblem-tank',
    title: 'TANK · IRON BODY CITADEL',
    subtitle: "Immortal Monarch Bulwark & Hex Forcefield",
    accent: '#fbbf24',
    svg: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="tnk-bg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#d97706" stop-opacity="0.42"/>
          <stop offset="68%" stop-color="#0f172a" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#040816"/>
        </radialGradient>
        <linearGradient id="tnk-plate" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="50%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#334155"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="18" fill="url(#tnk-bg)" stroke="#fbbf24" stroke-opacity="0.58" stroke-width="2"/>
      <path d="M64 18L102 33V65C102 89 85 104 64 112C43 104 26 89 26 65V33L64 18Z" fill="url(#tnk-plate)" stroke="#fde68a" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M64 28L92 39V64C92 82 79 94 64 101C49 94 36 82 36 64V39L64 28Z" fill="#0b1329" stroke="#38bdf8" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M64 38V90M44 62H84" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
      <polygon points="64,51 74,62 64,73 54,62" fill="#fbbf24" stroke="#ffffff" stroke-width="1.6"/>
    </svg>`,
  },
  {
    id: 'emblem-healer',
    title: 'HEALER · RULER OF BRILLIANT LIGHT',
    subtitle: "Celestial Sanctuary Star & Seraphic Halo",
    accent: '#fde047',
    svg: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="hlr-bg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#eab308" stop-opacity="0.42"/>
          <stop offset="68%" stop-color="#0f172a" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#040816"/>
        </radialGradient>
        <linearGradient id="hlr-star" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="50%" stop-color="#fef08a"/>
          <stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="18" fill="url(#hlr-bg)" stroke="#fde047" stroke-opacity="0.58" stroke-width="2"/>
      <circle cx="64" cy="64" r="42" stroke="#fef08a" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="6 4"/>
      <circle cx="64" cy="64" r="30" stroke="#38bdf8" stroke-opacity="0.5" stroke-width="1.4"/>
      <path d="M64 16L74 54L112 64L74 74L64 112L54 74L16 64L54 54L64 16Z" fill="url(#hlr-star)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="64,50 73,64 64,78 55,64" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: 'emblem-ranger',
    title: 'RANGER · TEMPEST GODSHOT',
    subtitle: "Zero-Miss Lightning Recurve & Singularity Reticle",
    accent: '#22d3ee',
    svg: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="rng-bg" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stop-color="#0d9488" stop-opacity="0.48"/>
          <stop offset="68%" stop-color="#0f172a" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#040816"/>
        </radialGradient>
        <linearGradient id="rng-bow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ecfeff"/>
          <stop offset="50%" stop-color="#22d3ee"/>
          <stop offset="100%" stop-color="#10b981"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="18" fill="url(#rng-bg)" stroke="#22d3ee" stroke-opacity="0.6" stroke-width="2"/>
      <circle cx="64" cy="64" r="38" stroke="#34d399" stroke-opacity="0.35" stroke-width="1.4"/>
      <path d="M34 26C72 30 98 56 102 94" stroke="url(#rng-bow)" stroke-width="5" stroke-linecap="round"/>
      <line x1="34" y1="26" x2="102" y2="94" stroke="#a7f3d0" stroke-opacity="0.6" stroke-width="1.8"/>
      <path d="M26 102L98 30M98 30H74M98 30V54" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="64,54 74,64 64,74 54,64" fill="#34d399" fill-opacity="0.55" stroke="#ecfeff" stroke-width="1.5"/>
    </svg>`,
  },
  {
    id: 'emblem-mana-orb',
    title: 'ASSOCIATION MANA CRYSTAL ORB',
    subtitle: "S-Rank Hunter Resonance Measurement Sphere",
    accent: '#c084fc',
    svg: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="orb-core" cx="42%" cy="38%" r="55%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="32%" stop-color="#38bdf8"/>
          <stop offset="72%" stop-color="#9333ea"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </radialGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="18" fill="#060d20" stroke="#c084fc" stroke-opacity="0.58" stroke-width="2"/>
      <ellipse cx="64" cy="58" rx="48" ry="18" transform="rotate(-22 64 58)" stroke="#38bdf8" stroke-opacity="0.65" stroke-width="2"/>
      <ellipse cx="64" cy="58" rx="48" ry="18" transform="rotate(22 64 58)" stroke="#e879f9" stroke-opacity="0.45" stroke-width="1.5"/>
      <circle cx="64" cy="58" r="30" fill="url(#orb-core)" stroke="#e0f2fe" stroke-width="2.2"/>
      <polygon points="64,38 78,58 64,78 50,58" fill="#ffffff" fill-opacity="0.42"/>
      <path d="M38 104L48 92H80L90 104H38Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,
  },
  {
    id: 'emblem-srank-key',
    title: 'S-RANK INSTANT DUNGEON KEY',
    subtitle: "Dimensional Crimson-Gold Sovereign Skeleton Key",
    accent: '#fbbf24',
    svg: `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="key-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="50%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="116" height="116" rx="18" fill="#060d20" stroke="#fbbf24" stroke-opacity="0.6" stroke-width="2"/>
      <polygon points="44,20 68,44 44,68 20,44" fill="#1e1b4b" stroke="url(#key-gold)" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="44,32 56,44 44,56 32,44" fill="#f43f5e" stroke="#fecdd3" stroke-width="1.8"/>
      <path d="M60 60L104 104M86 86L98 74M95 95L107 83" stroke="url(#key-gold)" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="92" cy="36" r="3" fill="#38bdf8"/>
      <circle cx="32" cy="92" r="2.5" fill="#f43f5e"/>
    </svg>`,
  },
];
