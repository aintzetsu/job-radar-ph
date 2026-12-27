/**
 * GATEWORK — Complete 25 Hunter Titles Codex Medallions & Shadow Army / Class Roster Summon Cards
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 *
 * Mapped 1-to-1 to:
 *  - All 25 `HUNTER_TITLES` IDs in `hunter-endgame.js`
 *  - Named Shadow Legion Commanders (Igris, Beru, Tusk, Iron, Tank, Kaisel, Bellion)
 *    & Class Roster Summon Archetypes from `gamify.js`
 */

function medalSvg(id, primary, secondary, motif) {
  return `<svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="tm-${id}" cx="50%" cy="48%" r="55%">
        <stop offset="0%" stop-color="${primary}" stop-opacity="0.48"/>
        <stop offset="68%" stop-color="#0a1228" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="#040814"/>
      </radialGradient>
      <linearGradient id="tl-${id}" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="50%" stop-color="${primary}"/>
        <stop offset="100%" stop-color="${secondary}"/>
      </linearGradient>
    </defs>
    <polygon points="48,6 84,26 84,70 48,90 12,70 12,26" fill="url(#tm-${id})" stroke="url(#tl-${id})" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="48" cy="48" r="29" stroke="${primary}" stroke-opacity="0.34" stroke-width="1.2" stroke-dasharray="4 3"/>
    ${motif}
  </svg>`;
}

export const GATEWORK_TITLE_MEDALLIONS = {
  'awakened-one': { name: 'The Awakened One', oldEmoji: '⚡', svg: medalSvg('t1', '#38bdf8', '#a855f7', '<polygon points="53,22 33,50 47,50 43,74 63,46 49,46" fill="url(#tl-t1)" stroke="#ffffff" stroke-width="1.6"/>') },
  'resume-forged': { name: 'Mana Signature Inscribed', oldEmoji: '📜', svg: medalSvg('t2', '#38bdf8', '#22d3ee', '<rect x="30" y="24" width="36" height="48" rx="4" fill="#0b1936" stroke="url(#tl-t2)" stroke-width="2"/><path d="M38 36H58M38 46H58M38 56H50" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>') },
  'wolf-slayer': { name: 'Wolf Slayer', oldEmoji: '🐺', svg: medalSvg('t3', '#f87171', '#fbbf24', '<path d="M28 28L40 40H56L68 28L64 56L48 74L32 56Z" fill="url(#tl-t3)" fill-opacity="0.45" stroke="#ffffff" stroke-width="1.8"/>') },
  'first-vanguard': { name: 'Raid Vanguard', oldEmoji: '⚔️', svg: medalSvg('t4', '#ef4444', '#fb7185', '<path d="M28 68L68 28M68 68L28 28" stroke="url(#tl-t4)" stroke-width="3.2" stroke-linecap="round"/><polygon points="48,40 56,48 48,56 40,48" fill="#ffffff"/>') },
  'relentless-raider': { name: 'Relentless Gate Raider', oldEmoji: '🔥', svg: medalSvg('t5', '#f97316', '#fde047', '<path d="M48 20C54 34 68 40 68 56C68 67 59 75 48 75C37 75 28 67 28 56C28 45 35 36 41 30L45 40Z" fill="url(#tl-t5)" stroke="#ffffff" stroke-width="1.8"/>') },
  'centurion-hunter': { name: 'Dungeon Centurion', oldEmoji: '🛡️', svg: medalSvg('t6', '#94a3b8', '#38bdf8', '<path d="M48 22L70 31V52C70 65 60 73 48 77C36 73 26 65 26 52V31Z" fill="url(#tl-t6)" stroke="#ffffff" stroke-width="2"/>') },
  'portal-scout': { name: 'Association Portal Scout', oldEmoji: '🌐', svg: medalSvg('t7', '#22d3ee', '#38bdf8', '<circle cx="48" cy="48" r="22" stroke="url(#tl-t7)" stroke-width="2.2"/><ellipse cx="48" cy="48" rx="10" ry="22" stroke="#ffffff" stroke-width="1.6"/><line x1="26" y1="48" x2="70" y2="48" stroke="#ffffff" stroke-width="1.6"/>') },
  'vault-archivist': { name: 'Grand Vault Archivist', oldEmoji: '🗂️', svg: medalSvg('t8', '#818cf8', '#38bdf8', '<path d="M26 36H42L46 41H70V68H26V36Z" fill="url(#tl-t8)" fill-opacity="0.45" stroke="#ffffff" stroke-width="1.8"/>') },
  'outreach-phantom': { name: 'Outreach Phantom', oldEmoji: '📡', svg: medalSvg('t9', '#a855f7', '#38bdf8', '<circle cx="48" cy="54" r="6" fill="#ffffff"/><path d="M34 42C42 34 54 34 62 42M26 34C38 22 58 22 70 34" stroke="url(#tl-t9)" stroke-width="2.4" stroke-linecap="round"/>') },
  'network-diplomat': { name: 'Silver-Tongued Envoy', oldEmoji: '🤝', svg: medalSvg('t10', '#34d399', '#38bdf8', '<polygon points="24,48 38,36 48,44 58,36 72,48 56,64 40,64" fill="url(#tl-t10)" stroke="#ffffff" stroke-width="1.8"/>') },
  'boss-challenger': { name: 'Boss Arena Challenger', oldEmoji: '👹', svg: medalSvg('t11', '#f43f5e', '#fbbf24', '<path d="M28 26L38 38H58L68 26L64 58L48 74L32 58Z" fill="url(#tl-t11)" fill-opacity="0.48" stroke="#ffffff" stroke-width="1.8"/>') },
  'boss-breaker': { name: 'Red Gate Boss Breaker', oldEmoji: '💥', svg: medalSvg('t12', '#ef4444', '#fde047', '<polygon points="48,18 55,36 74,30 61,48 74,66 55,60 48,78 41,60 22,66 35,48 22,30 41,36" fill="url(#tl-t12)" stroke="#ffffff" stroke-width="1.5"/>') },
  'red-gate-survivor': { name: 'Red Gate Finalist', oldEmoji: '🎯', svg: medalSvg('t13', '#f43f5e', '#38bdf8', '<circle cx="48" cy="48" r="20" stroke="url(#tl-t13)" stroke-width="2.4"/><polygon points="48,38 58,48 48,58 38,48" fill="#ffffff"/>') },
  'elite-finalist': { name: 'S-Rank Raid Leader', oldEmoji: '🦅', svg: medalSvg('t14', '#fbbf24', '#38bdf8', '<path d="M20 44L38 38L48 24L58 38L76 44L60 58L48 74L36 58Z" fill="url(#tl-t14)" stroke="#ffffff" stroke-width="1.8"/>') },
  'offer-sovereign': { name: 'First Offer Sovereign', oldEmoji: '👑', svg: medalSvg('t15', '#fbbf24', '#fef08a', '<path d="M24 38L36 50L48 26L60 50L72 38L66 66H30Z" fill="url(#tl-t15)" stroke="#ffffff" stroke-width="2"/>') },
  'streak-spark': { name: 'Iron Routine', oldEmoji: '📅', svg: medalSvg('t16', '#38bdf8', '#34d399', '<rect x="28" y="28" width="40" height="40" rx="5" fill="#0b1d36" stroke="url(#tl-t16)" stroke-width="2"/><path d="M38 48L45 55L58 41" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>') },
  'streak-immortal': { name: 'Streak Immortal', oldEmoji: '♾️', svg: medalSvg('t17', '#22d3ee', '#a855f7', '<path d="M34 40C24 40 24 56 34 56C42 56 54 40 62 40C72 40 72 56 62 56C54 56 42 40 34 40Z" stroke="url(#tl-t17)" stroke-width="3.4"/>') },
  'guild-founder': { name: 'Guild Founder', oldEmoji: '🏰', svg: medalSvg('t18', '#f59e0b', '#38bdf8', '<path d="M28 68V36L36 30L44 36V68M52 68V36L60 30L68 36V68M24 68H72" stroke="url(#tl-t18)" stroke-width="2.4" stroke-linecap="round"/>') },
  'arsenal-bearer': { name: 'Armed & Awakened', oldEmoji: '🗡️', svg: medalSvg('t19', '#38bdf8', '#c084fc', '<polygon points="66,22 70,30 40,64 32,56" fill="url(#tl-t19)" stroke="#ffffff" stroke-width="1.8"/><path d="M28 52L44 68M22 74L34 62" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>') },
  'rune-forgemaster': { name: 'Blacksmith Forgemaster', oldEmoji: '🔨', svg: medalSvg('t20', '#fb923c', '#fde047', '<path d="M30 28H58L66 36L58 44H30Z" fill="url(#tl-t20)" stroke="#ffffff" stroke-width="1.8"/><path d="M46 44V72M36 72H56" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>') },
  'demon-climber': { name: 'Demon Castle Climber', oldEmoji: '🗼', svg: medalSvg('t21', '#f43f5e', '#c084fc', '<path d="M48 20L56 36H40ZM36 36H60L64 54H32ZM28 54H68L72 72H24Z" fill="url(#tl-t21)" fill-opacity="0.45" stroke="#ffffff" stroke-width="1.8"/>') },
  'demon-conqueror': { name: 'Demon Castle Conqueror', oldEmoji: '🔱', svg: medalSvg('t22', '#38bdf8', '#fef08a', '<path d="M48 20V76M32 30V46L48 56L64 46V30" stroke="url(#tl-t22)" stroke-width="2.8" stroke-linecap="round"/>') },
  'second-awakening': { name: 'Double Awakened (LV.25)', oldEmoji: '✦', svg: medalSvg('t23', '#38bdf8', '#e879f9', '<path d="M48 18L56 40L78 48L56 56L48 78L40 56L18 48L40 40Z" fill="url(#tl-t23)" stroke="#ffffff" stroke-width="1.8"/>') },
  'monarch-heir': { name: "Monarch's Heir (LV.75)", oldEmoji: '🌌', svg: medalSvg('t24', '#a855f7', '#38bdf8', '<ellipse cx="48" cy="48" rx="28" ry="12" transform="rotate(-26 48 48)" stroke="#ffffff" stroke-width="1.8"/><polygon points="48,26 60,48 48,70 36,48" fill="url(#tl-t24)" stroke="#ffffff" stroke-width="1.8"/>') },
  'shadow-sovereign': { name: 'Sovereign of the Abyss (LV.100)', oldEmoji: '🖤', svg: medalSvg('t25', '#c084fc', '#fef08a', '<polygon points="48,26 62,18 74,34 68,56 48,76 28,56 22,34 34,18" fill="url(#tl-t25)" stroke="#ffffff" stroke-width="2"/><path d="M36 16L43 22L48 12L53 22L60 16" stroke="#fef08a" stroke-width="2"/>') },
};

/** Named Shadow Army Commanders & Class Roster Summon Crests (`solo-system.js` & `gamify.js`). */
export const GATEWORK_SHADOW_COMMANDER_CRESTS = {
  igris: { name: 'Blood-Red Commander Igris', grade: 'MARSHAL', svg: medalSvg('sc1', '#f43f5e', '#c084fc', '<path d="M48 16C60 14 68 20 64 28" stroke="#f43f5e" stroke-width="3" stroke-linecap="round"/><path d="M32 34L48 24L64 34L62 62L48 74L34 62Z" fill="#18122b" stroke="#ffffff" stroke-width="2"/><path d="M38 46L45 50M58 46L51 50" stroke="#f43f5e" stroke-width="2.4" stroke-linecap="round"/>') },
  beru: { name: 'Shadow Ant King Beru', grade: 'MARSHAL', svg: medalSvg('sc2', '#a855f7', '#38bdf8', '<path d="M28 24L38 36H58L68 24L64 54L48 74L32 54Z" fill="#160b2e" stroke="#e879f9" stroke-width="2"/><path d="M36 46L44 50M60 46L52 50" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round"/>') },
  bellion: { name: 'Grand Marshal Bellion', grade: 'GRAND MARSHAL', svg: medalSvg('sc3', '#c084fc', '#fef08a', '<path d="M18 42L36 48L24 66M78 42L60 48L72 66" stroke="#e879f9" stroke-width="2.4" stroke-linecap="round"/><polygon points="48,18 56,36 53,68 48,76 43,68 40,36" fill="url(#tl-sc3)" stroke="#ffffff" stroke-width="1.8"/>') },
  tusk: { name: 'High Shaman Fang / Tusk', grade: 'GENERAL', svg: medalSvg('sc4', '#f97316', '#a855f7', '<circle cx="48" cy="46" r="18" fill="#1e0c2e" stroke="url(#tl-sc4)" stroke-width="2.2"/><polygon points="48,32 58,46 48,60 38,46" fill="#f97316"/>') },
  kaisel: { name: 'Sky Wyvern Kaisel', grade: 'COMMANDER', svg: medalSvg('sc5', '#8b5cf6', '#38bdf8', '<path d="M18 38L38 28L48 42L58 28L78 38L62 58L48 74L34 58Z" fill="url(#tl-sc5)" stroke="#ffffff" stroke-width="1.8"/>') },
  iron: { name: 'Shadow Vanguard Iron', grade: 'KNIGHT', svg: medalSvg('sc6', '#94a3b8', '#a855f7', '<path d="M48 22L70 32V54L48 76L26 54V32Z" fill="#1a1433" stroke="url(#tl-sc6)" stroke-width="2.2"/>') },
  tank: { name: 'Ice Bear Shadow Tank', grade: 'ELITE', svg: medalSvg('sc7', '#38bdf8', '#a855f7', '<polygon points="30,34 40,26 48,32 56,26 66,34 64,62 48,74 32,62" fill="#131c38" stroke="url(#tl-sc7)" stroke-width="2"/>') },
};
