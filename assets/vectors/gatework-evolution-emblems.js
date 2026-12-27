/**
 * GATEWORK — Complete 246-Class 5-Stage Evolution Full-Color 128x128 Vector Emblem Engine
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 *
 * Covers ALL 246 Classes in `evolution-tree.js`:
 *  - Stage 1:   6 Base Hunter Classes
 *  - Stage 2:  30 Second-Class Promotions (6 Base × 5 Primary Stats)
 *  - Stage 3: 150 Stat-Combo Masteries (6 Base × 5 Stage-2 Stats × 5 Stage-3 Stats — Pure & Hybrid!)
 *  - Stage 4:  30 Sovereign Monarchs
 *  - Stage 5:  30 Transcendent Mythic Forms
 *
 * Every single one of the 246 classes produces a visually distinct 128x128 multi-gradient Solo Leveling
 * SVG emblem combining:
 *  1) 30 bespoke `(Base × Stat)` centerpiece vector sculptures (+ 6 Base sculptures)
 *  2) Stage-progressive ascension frames (Base Hex -> 2nd Class Rune Ring -> 3rd Class Dual-Tone Hybrid
 *     + Secondary Stat Medallion -> Stage 4 Monarch Wings & 3-Spire Crown -> Stage 5 12-Ray Mythic Halo
 *     & 5-Spire Imperial Crown with floating astral shards).
 */

export const STAT_ACCENT_COLORS = {
  STR: '#f43f5e',
  AGI: '#22d3ee',
  INT: '#38bdf8',
  PER: '#fbbf24',
  VIT: '#34d399',
};

/** Secondary Stat-Combo Medallion overlaid at Stage 3 (y=90..114) to distinguish all 150 Pure & Hybrid branches. */
const STAGE3_STAT_MEDALLIONS = {
  STR: col => `<circle cx="64" cy="102" r="11" fill="#050b1a" stroke="${col}" stroke-width="1.8"/>
    <path d="M58 108L70 96M60 96L70 106" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>`,
  AGI: col => `<circle cx="64" cy="102" r="11" fill="#050b1a" stroke="${col}" stroke-width="1.8"/>
    <polygon points="66,94 59,103 64,103 62,110 69,101 64,101" fill="#ffffff"/>`,
  INT: col => `<circle cx="64" cy="102" r="11" fill="#050b1a" stroke="${col}" stroke-width="1.8"/>
    <polygon points="64,94 71,102 64,110 57,102" fill="${col}" stroke="#ffffff" stroke-width="1.3"/>`,
  PER: col => `<circle cx="64" cy="102" r="11" fill="#050b1a" stroke="${col}" stroke-width="1.8"/>
    <path d="M56 102C59 98 69 98 72 102C69 106 59 106 56 102Z" fill="${col}" stroke="#ffffff" stroke-width="1.3"/>
    <circle cx="64" cy="102" r="1.8" fill="#ffffff"/>`,
  VIT: col => `<circle cx="64" cy="102" r="11" fill="#050b1a" stroke="${col}" stroke-width="1.8"/>
    <path d="M64 94L70 97V103C70 107 67 109 64 110C61 109 58 107 58 103V97L64 94Z" fill="${col}" stroke="#ffffff" stroke-width="1.3"/>`,
};

/** 6 Stage-1 Base Sculptures (centered at 64,64). */
const BASE_SCULPTURES = {
  ASSASSIN: id => `<path d="M34 32L56 46L88 88L76 82L46 56L34 32Z" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.8"/>
    <path d="M94 32L72 46L40 88L52 82L82 56L94 32Z" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.8"/>
    <polygon points="64,50 72,64 64,78 56,64" fill="#050b1a" stroke="#ffffff" stroke-width="1.8"/>`,
  MAGE: id => `<polygon points="64,28 94,80 34,80" stroke="url(#fg-${id})" stroke-width="2"/>
    <polygon points="64,100 94,48 34,48" stroke="url(#fg-${id})" stroke-width="2"/>
    <polygon points="64,44 80,64 64,84 48,64" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.8"/>`,
  FIGHTER: id => `<polygon points="64,24 73,42 70,78 64,86 58,78 55,42" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.8"/>
    <path d="M42 78L64 86L86 78L78 71L64 78L50 71Z" fill="#fbbf24"/><path d="M64 86V102M54 102H74" stroke="#fde047" stroke-width="2.8" stroke-linecap="round"/>`,
  TANK: id => `<path d="M64 26L94 38V64C94 84 80 96 64 103C48 96 34 84 34 64V38L64 26Z" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="2"/>
    <path d="M64 38V90M44 62H84" stroke="#050b1a" stroke-width="3" stroke-linecap="round"/>`,
  HEALER: id => `<circle cx="64" cy="64" r="28" stroke="url(#fg-${id})" stroke-width="1.6" stroke-dasharray="5 3"/>
    <path d="M64 24L73 55L104 64L73 73L64 104L55 73L24 64L55 55L64 24Z" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.8"/>`,
  RANGER: id => `<path d="M38 30C70 34 94 58 98 90" stroke="url(#fg-${id})" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M32 96L94 34M94 34H74M94 34V54" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
};

/** 30 Bespoke Archetype Vector Sculptures — 1 unique design per `(BaseClass:Stage2Stat)` evolution lineage! */
const ARCHETYPE_SCULPTURES = {
  // ===== ASSASSIN LINEAGES (5) =====
  'ASSASSIN:INT': id => `<!-- Necromancer / Shadow Monarch: Crowned Abyss Skull + Twin Spectral Fangs -->
    <path d="M30 88L46 66L36 38L52 54M98 88L82 66L92 38L76 54" stroke="url(#fg-${id})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44 58C44 43 53 34 64 34C75 34 84 43 84 58C84 67 79 73 74 77V88H54V77C49 73 44 67 44 58Z" fill="url(#fg-${id})" fill-opacity="0.34" stroke="#ffffff" stroke-width="2"/>
    <polygon points="55,56 60,61 55,66 50,61" fill="#ffffff"/><polygon points="73,56 78,61 73,66 68,61" fill="#ffffff"/>
    <path d="M60 80V88M68 80V88" stroke="#ffffff" stroke-width="1.8"/>`,
  'ASSASSIN:VIT': id => `<!-- Frost Blade / Frost Monarch: Glacial Twin-Blades & 8-Ray Cryo Star -->
    <path d="M64 26V102M26 64H102M37 37L91 91M91 37L37 91" stroke="url(#fg-${id})" stroke-width="2.2" stroke-linecap="round"/>
    <polygon points="64,34 78,64 64,94 50,64" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="2"/>
    <polygon points="34,64 64,50 94,64 64,78" fill="url(#fg-${id})" fill-opacity="0.55" stroke="#ffffff" stroke-width="1.6"/>`,
  'ASSASSIN:AGI': id => `<!-- Ronin / Blade Monarch / Heavenly Kensei: Torii Shrine & Iaijutsu Katana Arc -->
    <path d="M32 42C52 47 76 47 96 42M38 53H90M46 45V92M82 45V92" stroke="url(#fg-${id})" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M28 84Q64 34 100 46" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    <polygon points="64,58 71,70 64,82 57,70" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.5"/>`,
  'ASSASSIN:STR': id => `<!-- Night Reaper / Reaper Monarch / Eclipse Death God: Blood-Eclipse Crescent Scythe -->
    <path d="M84 32C54 28 34 50 38 78C42 96 64 102 82 94C58 90 50 72 54 54C57 40 70 33 84 32Z" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="2"/>
    <line x1="42" y1="94" x2="88" y2="36" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round"/>`,
  'ASSASSIN:PER': id => `<!-- Phantom Spy / Eclipse Monarch / Void Architect: All-Seeing Cipher Visor & Reticle -->
    <polygon points="28,64 64,40 100,64 64,88" fill="url(#fg-${id})" fill-opacity="0.28" stroke="url(#fg-${id})" stroke-width="2.2"/>
    <circle cx="64" cy="64" r="14" fill="#050b1a" stroke="#ffffff" stroke-width="2"/>
    <polygon points="64,55 71,64 64,73 57,64" fill="url(#fg-${id})"/>`,

  // ===== MAGE LINEAGES (5) =====
  'MAGE:INT': id => `<!-- Archmage / Arcane Monarch / Cosmic Architect: Planetary Astrolabe & Singularity Core -->
    <ellipse cx="64" cy="64" rx="38" ry="15" transform="rotate(-28 64 64)" stroke="url(#fg-${id})" stroke-width="2.2"/>
    <ellipse cx="64" cy="64" rx="38" ry="15" transform="rotate(28 64 64)" stroke="url(#fg-${id})" stroke-width="2.2"/>
    <polygon points="64,40 82,64 64,88 46,64" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="2"/>
    <circle cx="64" cy="64" r="5" fill="#ffffff"/>`,
  'MAGE:PER': id => `<!-- Oracle / Astral Monarch / Star Seer: 8-Point Celestial Prophecy Star & Eye -->
    <path d="M64 24L72 52L100 64L72 76L64 104L56 76L28 64L56 52L64 24Z" fill="url(#fg-${id})" fill-opacity="0.4" stroke="#ffffff" stroke-width="2"/>
    <circle cx="64" cy="64" r="11" fill="#050b1a" stroke="url(#fg-${id})" stroke-width="2"/>
    <circle cx="64" cy="64" r="4.5" fill="#ffffff"/>`,
  'MAGE:VIT': id => `<!-- Alchemist / Plague Monarch / Magnum Opus: Philosopher Alembic & Transmutation Hex -->
    <polygon points="64,28 94,46 94,82 64,100 34,82 34,46" stroke="url(#fg-${id})" stroke-width="2"/>
    <path d="M56 36H72M59 36V48L42 74L48 88H80L86 74L69 48V36" fill="url(#fg-${id})" fill-opacity="0.45" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
    <polygon points="64,62 71,72 64,82 57,72" fill="#ffffff"/>`,
  'MAGE:STR': id => `<!-- Battlemage / Cataclysm Monarch / Supernova Godcaster: Runic Spellblade & Meteor Orbs -->
    <polygon points="64,24 72,40 70,76 64,84 58,76 56,40" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="2"/>
    <circle cx="38" cy="54" r="6" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.5"/>
    <circle cx="90" cy="54" r="6" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.5"/>
    <path d="M46 80H82M64 84V98" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>`,
  'MAGE:AGI': id => `<!-- Chronomancer / Chrono Monarch / Lord of Eternity: Temporal Hourglass & Infinity Loop -->
    <path d="M44 32H84M44 96H84M48 32L64 62L80 32M48 96L64 66L80 96" fill="url(#fg-${id})" fill-opacity="0.35" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="64" cy="64" r="32" stroke="url(#fg-${id})" stroke-width="1.6" stroke-dasharray="6 4"/>`,

  // ===== FIGHTER LINEAGES (5) =====
  'FIGHTER:STR': id => `<!-- Berserker / Destruction Monarch / Antares Dragon Emperor: Dragon-Wing Fangblade & Twin Axes -->
    <path d="M64 22L74 38L71 78L64 88L57 78L54 38L64 22Z" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="2"/>
    <path d="M28 50C40 42 50 48 54 60L36 72C30 64 26 56 28 50ZM100 50C88 42 78 48 74 60L92 72C98 64 102 56 100 50Z" fill="url(#fg-${id})" fill-opacity="0.45" stroke="#ffffff" stroke-width="1.8"/>`,
  'FIGHTER:AGI': id => `<!-- Dragoon / Dragon Monarch / Celestial Lancer: Skyfall Dragon Trident-Halberd -->
    <path d="M64 22V102M42 38L46 60L64 70L82 60L86 38" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <polygon points="64,18 72,36 64,44 56,36" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.6"/>
    <path d="M32 76L64 56L96 76" stroke="url(#fg-${id})" stroke-width="2.4" stroke-linecap="round"/>`,
  'FIGHTER:VIT': id => `<!-- Monk / Immortal Monarch / Enlightened Immortal: 8-Petal Golden Nirvana Lotus -->
    <path d="M64 30C72 44 74 60 64 74C54 60 56 44 64 30Z" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.8"/>
    <path d="M64 74C48 64 38 48 42 38C52 44 60 56 64 74ZM64 74C80 64 90 48 86 38C76 44 68 56 64 74Z" fill="url(#fg-${id})" fill-opacity="0.55" stroke="#ffffff" stroke-width="1.8"/>
    <path d="M32 78C46 86 82 86 96 78" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`,
  'FIGHTER:INT': id => `<!-- Sword Saint / Sword Monarch / Sword Emperor: 5-Blade Imperial Sword Formation -->
    <line x1="64" y1="22" x2="64" y2="96" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="46" y1="32" x2="52" y2="90" stroke="url(#fg-${id})" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="82" y1="32" x2="76" y2="90" stroke="url(#fg-${id})" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="32" y1="46" x2="42" y2="86" stroke="url(#fg-${id})" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"/>
    <line x1="96" y1="46" x2="86" y2="86" stroke="url(#fg-${id})" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"/>`,
  'FIGHTER:PER': id => `<!-- Gladiator / War Monarch / Imperial Sovereign: Roaring Imperial Lion Crest -->
    <polygon points="36,42 50,30 64,38 78,30 92,42 88,76 64,96 40,76" fill="url(#fg-${id})" fill-opacity="0.4" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M48 56L58 62M80 56L70 62M54 78L64 84L74 78" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`,

  // ===== TANK LINEAGES (5) =====
  'TANK:PER': id => `<!-- Paladin / Radiant Monarch / Radiant Crusader: Winged Sun-Cross Greatshield -->
    <path d="M64 26L92 38V64C92 84 79 95 64 102C49 95 36 84 36 64V38L64 26Z" fill="url(#fg-${id})" fill-opacity="0.38" stroke="#ffffff" stroke-width="2.2"/>
    <path d="M64 36V90M44 58H84" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
    <polygon points="64,49 73,58 64,67 55,58" fill="#ffffff"/>`,
  'TANK:STR': id => `<!-- Juggernaut / Titan Monarch / World-Breaker Titan: Volcanic Siege Colossus Bulwark -->
    <polygon points="38,30 90,30 98,52 84,94 64,102 44,94 30,52" fill="url(#fg-${id})" fill-opacity="0.42" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M44 78L58 50L64 62L72 46L84 78Z" fill="#ffffff"/>`,
  'TANK:VIT': id => `<!-- Bastion / Iron Monarch / Immortal Iron Sovereign: Triple Diamond Citadel Core -->
    <polygon points="64,22 98,64 64,106 30,64" fill="url(#fg-${id})" fill-opacity="0.35" stroke="#ffffff" stroke-width="2.4"/>
    <polygon points="64,36 86,64 64,92 42,64" fill="#050b1a" stroke="url(#fg-${id})" stroke-width="2.2"/>
    <polygon points="64,48 76,64 64,80 52,64" fill="#ffffff"/>`,
  'TANK:INT': id => `<!-- Rune Guardian / Aegis Monarch / Primordial Aegis: Concentric Hex-Matrix Ward -->
    <polygon points="64,24 98,44 98,84 64,104 30,84 30,44" fill="url(#fg-${id})" fill-opacity="0.28" stroke="#ffffff" stroke-width="2.2"/>
    <polygon points="64,38 86,51 86,77 64,90 42,77 42,51" fill="none" stroke="url(#fg-${id})" stroke-width="2"/>
    <circle cx="64" cy="64" r="8" fill="#ffffff"/>`,
  'TANK:AGI': id => `<!-- Vanguard Knight / Thunder Monarch / Grand Charge: Thunder Lancer Shield & Bolt -->
    <path d="M40 32H88L94 58L64 98L34 58L40 32Z" fill="url(#fg-${id})" fill-opacity="0.34" stroke="#ffffff" stroke-width="2.2"/>
    <polygon points="68,36 50,64 63,64 58,90 78,60 65,60" fill="#ffffff"/>`,

  // ===== HEALER LINEAGES (5) =====
  'HEALER:PER': id => `<!-- Bard / Harmony Monarch / Celestial Virtuoso: Winged Golden Celestial Lyre -->
    <path d="M42 36C30 52 38 78 64 92C90 78 98 52 86 36" fill="url(#fg-${id})" fill-opacity="0.3" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M56 40V86M64 36V88M72 40V86M38 36H90M48 94H80" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`,
  'HEALER:INT': id => `<!-- Summoner / Spirit Monarch / Dimension Sovereign: Twin Interlocking Dimensional Portals -->
    <circle cx="64" cy="64" r="30" stroke="url(#fg-${id})" stroke-width="2.4" stroke-dasharray="8 4"/>
    <path d="M64 32C82 32 88 58 64 64C40 70 46 96 64 96" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
    <polygon points="64,52 74,64 64,76 54,64" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.6"/>`,
  'HEALER:VIT': id => `<!-- Seraph / Seraphic Monarch / Brilliant Light: 6-Winged Radiant Sun-Diamond -->
    <path d="M26 50L52 58L32 76M102 50L76 58L96 76" stroke="url(#fg-${id})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M64 24L74 54L104 64L74 74L64 104L54 74L24 64L54 54L64 24Z" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="2"/>
    <circle cx="64" cy="64" r="7" fill="#ffffff"/>`,
  'HEALER:STR': id => `<!-- Valkyrie / Judgment Monarch / Queen of Valhalla: Winged Valkyrie Spear -->
    <line x1="64" y1="22" x2="64" y2="102" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    <polygon points="64,20 74,42 64,50 54,42" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.8"/>
    <path d="M64 52C44 40 28 46 30 66C42 62 54 64 64 70M64 52C84 40 100 46 98 66C86 62 74 64 64 70" fill="url(#fg-${id})" fill-opacity="0.5" stroke="#ffffff" stroke-width="1.8"/>`,
  'HEALER:AGI': id => `<!-- Druid / Zephyr Monarch / Primordial Worldtree: Luminous Yggdrasil Canopy & Roots -->
    <circle cx="64" cy="52" r="24" fill="url(#fg-${id})" fill-opacity="0.38" stroke="#ffffff" stroke-width="2"/>
    <path d="M64 96V54M64 68L50 54M64 64L78 50M46 96C56 90 72 90 82 96" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`,

  // ===== RANGER LINEAGES (5) =====
  'RANGER:AGI': id => `<!-- Deadeye / Phantom Bow Monarch / Phantom Godshot: Singularity Sniper Reticle & Rail-Arrow -->
    <circle cx="64" cy="64" r="26" stroke="url(#fg-${id})" stroke-width="2.2"/>
    <path d="M64 24V44M64 84V104M24 64H44M84 64H104" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
    <polygon points="64,52 76,64 64,76 52,64" fill="url(#fg-${id})" stroke="#ffffff" stroke-width="1.6"/>`,
  'RANGER:STR': id => `<!-- Beast Tamer / Beast Monarch / Monarch of Fangs: Apex Shadow-Wolf Fangs -->
    <path d="M32 32L50 48H78L96 32L90 72L64 98L38 72L32 32Z" fill="url(#fg-${id})" fill-opacity="0.42" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="48,60 58,66 50,72" fill="#ffffff"/><polygon points="80,60 70,66 78,72" fill="#ffffff"/>`,
  'RANGER:INT': id => `<!-- Tempest Archer / Tempest Monarch / Eternal Storm: Lightning Greatbow & Storm Volley -->
    <path d="M36 30C70 34 94 58 98 92" stroke="url(#fg-${id})" stroke-width="4" stroke-linecap="round"/>
    <path d="M30 96L92 34M42 72L80 34M56 86L94 48" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>`,
  'RANGER:PER': id => `<!-- Falconer / Horizon Monarch / Sky Emperor: Imperial Soaring Eagle Crest -->
    <path d="M22 52L50 46L64 28L78 46L106 52L82 74L64 98L46 74L22 52Z" fill="url(#fg-${id})" fill-opacity="0.44" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="64" cy="56" r="5" fill="#ffffff"/>`,
  'RANGER:VIT': id => `<!-- Warden / Verdant Monarch / Eternal Frontier: Twin Sovereign Mountain Peaks & Star -->
    <path d="M26 90L52 42L64 62L78 36L102 90H26Z" fill="url(#fg-${id})" fill-opacity="0.42" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="64,22 69,32 64,42 59,32" fill="#ffffff"/>`,
};

/**
 * Render a visually unique 128x128 Full-Color Multi-Stage Solo Leveling Emblem SVG
 * for ANY of the 246 classes (`stage` 1..5).
 */
export function renderEvolutionCrestSvg({
  id = 'evo',
  baseClass = 'ASSASSIN',
  stage = 1,
  stage2Stat = 'INT',
  stage3Stat = '',
  primaryColor = '#a855f7',
} = {}) {
  const safeId = String(id).replace(/[^a-z0-9_-]/gi, '');
  const stg = Math.max(1, Math.min(5, Number(stage) || 1));
  const secondaryColor = stg === 3 && stage3Stat
    ? (STAT_ACCENT_COLORS[stage3Stat] || primaryColor)
    : (stg >= 5 ? '#fef08a' : stg === 4 ? '#ffffff' : primaryColor);

  // Stage-progressive outer sovereign wings, crowns & halos
  const stageBackdrop = [
    // Stage 1: Clean Hex Hunter Seal
    `<polygon points="64,12 110,38 110,90 64,116 18,90 18,38" fill="${primaryColor}" fill-opacity="0.08" stroke="${primaryColor}" stroke-opacity="0.5" stroke-width="1.8"/>`,
    // Stage 2: 2nd Class Promotion — Rune Circle + 4 Corner Ascension Chevrons
    `<circle cx="64" cy="64" r="48" stroke="${primaryColor}" stroke-opacity="0.55" stroke-width="1.8" stroke-dasharray="6 4"/>
     <path d="M16 28L28 16M100 16L112 28M16 100L28 112M100 112L112 100" stroke="${primaryColor}" stroke-width="2.6" stroke-linecap="round"/>`,
    // Stage 3: 3rd Class Stat-Combo Mastery — Dual-Tone Diamond + Hybrid Stat Ring
    `<polygon points="64,10 118,64 64,118 10,64" fill="${secondaryColor}" fill-opacity="0.1" stroke="${secondaryColor}" stroke-opacity="0.65" stroke-width="2"/>
     <circle cx="64" cy="64" r="44" stroke="${primaryColor}" stroke-opacity="0.6" stroke-width="1.8"/>`,
    // Stage 4: Sovereign Monarch — Sweeping Monarch Wings + 3-Spire Sovereign Crown + Double Magic Ring
    `<path d="M8 52L26 42L18 76L8 66ZM120 52L102 42L110 76L120 66Z" fill="${primaryColor}" fill-opacity="0.5" stroke="#ffffff" stroke-width="1.5"/>
     <circle cx="64" cy="64" r="50" stroke="${primaryColor}" stroke-width="2"/>
     <circle cx="64" cy="64" r="43" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.3" stroke-dasharray="5 3"/>
     <path d="M46 20L54 27L64 11L74 27L82 20L79 30H49L46 20Z" fill="#fbbf24" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>`,
    // Stage 5: Transcendent Mythic — 12-Ray Divine Starburst Halo + 5-Spire Imperial Crown + Astral Shards
    `<path d="M64 4V16M64 112V124M4 64H16M112 64H124M20 20L30 30M98 98L108 108M108 20L98 30M30 98L20 108" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/>
     <circle cx="64" cy="64" r="51" stroke="#fef08a" stroke-width="2.2"/>
     <polygon points="64,12 116,64 64,116 12,64" fill="${primaryColor}" fill-opacity="0.14" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.6"/>
     <path d="M40 21L48 28L56 15L64 8L72 15L80 28L88 21L84 31H44L40 21Z" fill="#fef08a" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/>
     <polygon points="18,46 23,52 18,58 13,52" fill="#ffffff"/><polygon points="110,46 115,52 110,58 105,52" fill="#ffffff"/>`,
  ][stg - 1];

  const sculptureFn = stg === 1
    ? (BASE_SCULPTURES[baseClass] || BASE_SCULPTURES.ASSASSIN)
    : (ARCHETYPE_SCULPTURES[`${baseClass}:${stage2Stat}`] || BASE_SCULPTURES[baseClass] || BASE_SCULPTURES.ASSASSIN);

  const stage3Badge = stg === 3 && stage3Stat && STAGE3_STAT_MEDALLIONS[stage3Stat]
    ? STAGE3_STAT_MEDALLIONS[stage3Stat](secondaryColor)
    : '';

  return `<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg-${safeId}" cx="50%" cy="48%" r="58%">
        <stop offset="0%" stop-color="${primaryColor}" stop-opacity="${stg >= 4 ? '0.54' : '0.42'}"/>
        <stop offset="65%" stop-color="#0b132b" stop-opacity="0.94"/>
        <stop offset="100%" stop-color="#040816"/>
      </radialGradient>
      <linearGradient id="fg-${safeId}" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="48%" stop-color="${primaryColor}"/>
        <stop offset="100%" stop-color="${secondaryColor}"/>
      </linearGradient>
    </defs>
    <rect x="5" y="5" width="118" height="118" rx="18" fill="url(#bg-${safeId})" stroke="${stg >= 5 ? '#fef08a' : primaryColor}" stroke-opacity="0.72" stroke-width="${stg >= 4 ? '2.5' : '1.9'}"/>
    ${stageBackdrop}
    ${sculptureFn(safeId)}
    ${stage3Badge}
  </svg>`;
}
