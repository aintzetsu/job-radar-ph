/**
 * GATEWORK — 5-Stage Stat-Combo Class Evolution Tree (evolution-tree.js)
 *
 * Nightmare Progression Curve: 120 XP per Level
 * Stage 1 (LV.1   /     0 XP): 6 Starting Base Classes
 * Stage 2 (LV.25  /  2880 XP): 2nd Class Promotion — NO Monarchs · 5 stat branches per Base Class (30 classes)
 * Stage 3 (LV.50  /  5880 XP): 3rd Class Mastery   — NO Monarchs · 5 stat-COMBO branches per (Base + Stage 2 Stat) (150 unique combos!)
 * Stage 4 (LV.75  /  8880 XP): Monarch Ascension   — 5 Sovereign Monarchs per Base Class (30 Monarchs)
 * Stage 5 (LV.100 / 11880 XP): Mythic Class        — 5 Transcendent Mythics per Base Class (30 Mythics)
 */

export const XP_PER_LEVEL = 120;

export function xpToLevel(xp = 0) {
  return Math.max(1, Math.floor(Math.max(0, Number(xp) || 0) / XP_PER_LEVEL) + 1);
}

export const STAGE_THRESHOLDS = {
  1: { stage: 1, minLevel: 1, minXp: 0, requiredStatPts: 0, statCap: 25, label: 'STAGE 1 · BASE CLASS' },
  2: { stage: 2, minLevel: 25, minXp: 2880, requiredStatPts: 25, statCap: 50, label: 'STAGE 2 · 2ND CLASS' },
  3: { stage: 3, minLevel: 50, minXp: 5880, requiredStatPts: 50, statCap: 75, label: 'STAGE 3 · 3RD CLASS (STAT COMBO)' },
  4: { stage: 4, minLevel: 75, minXp: 8880, requiredStatPts: 75, statCap: 100, label: 'STAGE 4 · MONARCH ASCENSION' },
  5: { stage: 5, minLevel: 100, minXp: 11880, requiredStatPts: 100, statCap: 100, label: 'STAGE 5 · MYTHIC CLASS' },
};

/** Maximum allowed allocated points per individual stat at the given Evolution Stage (strict — no exceeding!). */
export function getStageStatCap(currentStage = 1) {
  const stg = Math.max(1, Math.min(5, Math.floor(Number(currentStage) || 1)));
  return STAGE_THRESHOLDS[stg]?.statCap || 100;
}

/** Stage 2 — 2nd Class (NO Monarchs yet! 5 stat branches per Base Class). */
export const STAGE2_CLASSES = {
  ASSASSIN: [
    { stat: 'INT', name: 'NECROMANCER', crest: '💀', color: '#a855f7', legacyTarget: 'SHADOW MONARCH', surgeTitle: 'SOUL SUMMON', surgeLabel: '💀 SOUL SUMMON', blurb: 'Channels high-INT mana to command spectral energy before Monarch awakening.' },
    { stat: 'VIT', name: 'FROST BLADE', crest: '❄️', color: '#7dd3fc', legacyTarget: 'FROST MONARCH', surgeTitle: 'FROST SLASH', surgeLabel: '❄️ FROST SLASH', blurb: 'Cold VIT endurance and glacial dagger strikes that never falter.' },
    { stat: 'AGI', name: 'RONIN', crest: '⛩️', color: '#fb7185', legacyTarget: 'SAMURAI', surgeTitle: 'IAIJUTSU', surgeLabel: '⛩️ IAIJUTSU', blurb: 'Razor-sharp AGI velocity and one-cut application precision.' },
    { stat: 'STR', name: 'NIGHT REAPER', crest: '🌙', color: '#f43f5e', legacyTarget: 'NIGHT REAPER', surgeTitle: 'MOON REAP', surgeLabel: '🌙 MOON REAP', blurb: 'Relentless STR hunting force carving through stacked job queues.' },
    { stat: 'PER', name: 'PHANTOM SPY', crest: '🕵️', color: '#94a3b8', legacyTarget: 'PHANTOM SPY', surgeTitle: 'CIPHER VEIL', surgeLabel: '🕵️ CIPHER VEIL', blurb: 'Silent PER reconnaissance uncovering hidden referrals and direct recruiters.' },
  ],
  MAGE: [
    { stat: 'INT', name: 'ARCHMAGE', crest: '⚙️', color: '#38bdf8', legacyTarget: 'ARTIFICER', surgeTitle: 'ARCANE FORGE', surgeLabel: '⚙️ ARCANE FORGE', blurb: 'Pure INT spellcraft engineering ATS-beating résumés with surgical clarity.' },
    { stat: 'PER', name: 'ORACLE', crest: '👁️', color: '#e879f9', legacyTarget: 'ORACLE', surgeTitle: 'FORESIGHT', surgeLabel: '👁️ FORESIGHT', blurb: 'High-PER foresight anticipating hiring rubrics and recruiter replies.' },
    { stat: 'VIT', name: 'ALCHEMIST', crest: '🧪', color: '#a3e635', legacyTarget: 'ALCHEMIST', surgeTitle: 'TRANSMUTE', surgeLabel: '🧪 TRANSMUTE', blurb: 'Steady VIT transmutation turning raw drafts into gold-tier applications.' },
    { stat: 'STR', name: 'BATTLEMAGE', crest: '🔥', color: '#f97316', legacyTarget: 'BATTLEMAGE', surgeTitle: 'SPELLSTRIKE', surgeLabel: '🔥 SPELLSTRIKE', blurb: 'Frontline STR spellcaster blasting high-volume technical applications.' },
    { stat: 'AGI', name: 'CHRONOMANCER', crest: '⏳', color: '#22d3ee', legacyTarget: 'CHRONOMANCER', surgeTitle: 'TIME SHIFT', surgeLabel: '⏳ TIME SHIFT', blurb: 'High-AGI temporal specialist striking fresh postings minutes after launch.' },
  ],
  FIGHTER: [
    { stat: 'STR', name: 'BERSERKER', crest: '🪓', color: '#ef4444', legacyTarget: 'BERSERKER', surgeTitle: 'RAGE DRIVE', surgeLabel: '🪓 RAGE DRIVE', blurb: 'Raw STR frontline grit smashing through daily application goals.' },
    { stat: 'AGI', name: 'DRAGOON', crest: '🔱', color: '#60a5fa', legacyTarget: 'DRAGOON', surgeTitle: 'SKYFALL', surgeLabel: '🔱 SKYFALL', blurb: 'High-AGI aerial lancer diving straight onto high-priority S-Rank roles.' },
    { stat: 'VIT', name: 'MONK', crest: '☯️', color: '#fb923c', legacyTarget: 'MONK', surgeTitle: 'INNER FOCUS', surgeLabel: '☯️ INNER FOCUS', blurb: 'Unshakeable VIT discipline immune to rejection fatigue and burnout.' },
    { stat: 'INT', name: 'SWORD SAINT', crest: '⚔️', color: '#93c5fd', legacyTarget: 'SWORD SAINT', surgeTitle: 'TRUE CUT', surgeLabel: '⚔️ TRUE CUT', blurb: 'High-INT duelist mastering tactical interview precision and crisp delivery.' },
    { stat: 'PER', name: 'GLADIATOR', crest: '🏟️', color: '#facc15', legacyTarget: 'GLADIATOR', surgeTitle: 'ARENA ROAR', surgeLabel: '🏟️ ARENA ROAR', blurb: 'Magnetic PER champion winning over hiring panels with commanding presence.' },
  ],
  TANK: [
    { stat: 'PER', name: 'PALADIN', crest: '⚜️', color: '#fbbf24', legacyTarget: 'PALADIN', surgeTitle: 'SACRED OATH', surgeLabel: '⚜️ SACRED OATH', blurb: 'High-PER honorable vanguard earning rapid trust across networks.' },
    { stat: 'STR', name: 'JUGGERNAUT', crest: '🏰', color: '#f97316', legacyTarget: 'JUGGERNAUT', surgeTitle: 'SIEGE BREAK', surgeLabel: '🏰 SIEGE BREAK', blurb: 'Unstoppable STR momentum bulldozing through tough screening funnels.' },
    { stat: 'VIT', name: 'BASTION', crest: '🛡️', color: '#94a3b8', legacyTarget: 'IRON MONARCH', surgeTitle: 'IRON GUARD', surgeLabel: '🛡️ IRON GUARD', blurb: 'Indestructible VIT fortress built for relentless long-haul career campaigns.' },
    { stat: 'INT', name: 'RUNE GUARDIAN', crest: '🔷', color: '#818cf8', legacyTarget: 'RUNE GUARDIAN', surgeTitle: 'RUNE WARD', surgeLabel: '🔷 RUNE WARD', blurb: 'High-INT defensive strategist analyzing every rubric before engaging.' },
    { stat: 'AGI', name: 'VANGUARD KNIGHT', crest: '🏇', color: '#38bdf8', legacyTarget: 'VANGUARD KNIGHT', surgeTitle: 'CHARGE', surgeLabel: '🏇 CHARGE', blurb: 'Armored AGI cavalry hitting fresh gates first with unbroken streaks.' },
  ],
  HEALER: [
    { stat: 'PER', name: 'BARD', crest: '🎻', color: '#f472b6', legacyTarget: 'BARD', surgeTitle: 'BALLAD', surgeLabel: '🎻 BALLAD', blurb: 'High-PER storyteller turning cold outreach into warm recruiter calls.' },
    { stat: 'INT', name: 'SUMMONER', crest: '🐉', color: '#a78bfa', legacyTarget: 'SUMMONER', surgeTitle: 'PACT CALL', surgeLabel: '🐉 PACT CALL', blurb: 'High-INT tactician coordinating multi-company loops in harmony.' },
    { stat: 'VIT', name: 'SERAPH', crest: '👼', color: '#fde047', legacyTarget: 'SERAPH', surgeTitle: 'HALO GRACE', surgeLabel: '👼 HALO GRACE', blurb: 'Restorative VIT poise maintaining calm executive clarity under pressure.' },
    { stat: 'STR', name: 'VALKYRIE', crest: '🪽', color: '#fb7185', legacyTarget: 'VALKYRIE', surgeTitle: 'SKY SPEAR', surgeLabel: '🪽 SKY SPEAR', blurb: 'Fearless STR battle-healer charging directly into top-tier interviews.' },
    { stat: 'AGI', name: 'DRUID', crest: '🌿', color: '#34d399', legacyTarget: 'DRUID', surgeTitle: 'WILD BLOOM', surgeLabel: '🌿 WILD BLOOM', blurb: 'Agile cross-functional specialist adapting effortlessly to any role.' },
  ],
  RANGER: [
    { stat: 'AGI', name: 'DEADEYE', crest: '🎯', color: '#22d3ee', legacyTarget: 'DEADEYE', surgeTitle: 'KILLSHOT', surgeLabel: '🎯 KILLSHOT', blurb: 'Pinpoint AGI sniper locking onto exact high-match postings.' },
    { stat: 'STR', name: 'BEAST TAMER', crest: '🐺', color: '#f87171', legacyTarget: 'BEAST MONARCH', surgeTitle: 'PACK HUNT', surgeLabel: '🐺 PACK HUNT', blurb: 'Fierce STR hunter driving relentless high-volume pursuit.' },
    { stat: 'INT', name: 'TEMPEST ARCHER', crest: '⚡', color: '#38bdf8', legacyTarget: 'TEMPEST ARCHER', surgeTitle: 'STORM VOLLEY', surgeLabel: '⚡ STORM VOLLEY', blurb: 'High-INT storm archer unleashing tailored precision volleys.' },
    { stat: 'PER', name: 'FALCONER', crest: '🦅', color: '#fbbf24', legacyTarget: 'FALCONER', surgeTitle: 'SKY RECON', surgeLabel: '🦅 SKY RECON', blurb: 'High-PER aerial scout spotting elite referrals before anyone else.' },
    { stat: 'VIT', name: 'WARDEN', crest: '🌲', color: '#4ade80', legacyTarget: 'WARDEN', surgeTitle: 'ROOT WATCH', surgeLabel: '🌲 ROOT WATCH', blurb: 'Unyielding VIT frontier tracker built to outlast multi-stage loops.' },
  ],
};

/**
 * Stage 3 — 3rd Class Mastery (NO Monarchs yet!).
 * Driven by the COMBINATION of (Base Class + Stage 2 Stat + Stage 3 Dominant Stat).
 * Pure Path (s2 === s3) unlocks Pure Apex Mastery; Hybrid Path (s2 !== s3) unlocks a Hybrid Mastery Class!
 */
const STAGE3_COMBO_TABLE = {
  ASSASSIN: {
    INT: {
      INT: ['GRAND NECROMANCER', '💀', '#c084fc', 'Pure INT mastery — commands vast spectral mana without sacrificing precision.'],
      STR: ['DEATH KNIGHT', '⚔️', '#a855f7', 'INT × STR hybrid — fuses dark necromancy with relentless frontline strike force.'],
      AGI: ['WRAITH BLADE', '👻', '#818cf8', 'INT × AGI hybrid — phase-shifts across fresh job boards at phantom speed.'],
      PER: ['SOUL INQUISITOR', '👁️', '#e879f9', 'INT × PER hybrid — reads recruiter intent and hidden hiring rubrics effortlessly.'],
      VIT: ['DREAD LICH', '🕯️', '#6366f1', 'INT × VIT hybrid — immortal composure with endless mana endurance.'],
    },
    VIT: {
      VIT: ['ABSOLUTE GLACIER', '🧊', '#bae6fd', 'Pure VIT mastery — zero burnout, sub-zero focus across every interview round.'],
      INT: ['CRYO WEAVER', '❄️', '#38bdf8', 'VIT × INT hybrid — freezes ATS keywords into razor-clean tailored drafts.'],
      STR: ['FROST REAVER', '🪓', '#60a5fa', 'VIT × STR hybrid — glacial brute force shattering competitive gates.'],
      AGI: ['BLIZZARD STALKER', '🌨️', '#67e8f9', 'VIT × AGI hybrid — fast, silent snowstorm raids with unbroken streaks.'],
      PER: ['WINTER SENTINEL', '💠', '#93c5fd', 'VIT × PER hybrid — calm, icy networking mastery that wins long loops.'],
    },
    AGI: {
      AGI: ['KENSEI BLADE', '⛩️', '#fb7185', 'Pure AGI mastery — transcendent single-strike speed and zero wasted motion.'],
      INT: ['SPELLBLADE RONIN', '⚡', '#f472b6', 'AGI × INT hybrid — merges lightning draw speed with arcane ATS precision.'],
      STR: ['CRIMSON SHOGUN', '🩸', '#ef4444', 'AGI × STR hybrid — overwhelming strike speed backed by heavy output.'],
      PER: ['SILENT DUELIST', '🎭', '#fda4af', 'AGI × PER hybrid — charms panels with poised, rapid-fire brilliance.'],
      VIT: ['IRON SAMURAI', '🛡️', '#f97316', 'AGI × VIT hybrid — disciplined blade mastery that never cracks under stress.'],
    },
    STR: {
      STR: ['CRIMSON EXECUTIONER', '🩸', '#f43f5e', 'Pure STR mastery — relentless volume and unstoppable closing power.'],
      INT: ['HEX REAPER', '🔮', '#c084fc', 'STR × INT hybrid — heavy scythe momentum paired with surgical keyword craft.'],
      AGI: ['TEMPEST REAPER', '🌪️', '#fb7185', 'STR × AGI hybrid — blinding harvest velocity across newly posted roles.'],
      PER: ['BLOOD BROKER', '🃏', '#fbbf24', 'STR × PER hybrid — aggressive outreach that turns cold leads into offers.'],
      VIT: ['UNDYING REAPER', '☠️', '#dc2626', 'STR × VIT hybrid — tireless juggernaut harvesting offers through marathon weeks.'],
    },
    PER: {
      PER: ['GRAND CIPHER', '🕶️', '#cbd5e1', 'Pure PER mastery — invisible network architect commanding elite referrals.'],
      INT: ['ARCANE INFILTRATOR', '📡', '#38bdf8', 'PER × INT hybrid — cracks company signals and tailors insider pitches.'],
      AGI: ['MIRAGE AGENT', '💨', '#22d3ee', 'PER × AGI hybrid — instant outreach timing that lands inboxes first.'],
      STR: ['SHADOW OPERATIVE', '🗡️', '#94a3b8', 'PER × STR hybrid — blends high-volume raids with direct hiring-manager DMs.'],
      VIT: ['DEEP COVER MASTER', '🔐', '#64748b', 'PER × VIT hybrid — patient, resilient multi-month executive networking.'],
    },
  },
  MAGE: {
    INT: {
      INT: ['GRAND ARCHMAGE', '✨', '#38bdf8', 'Pure INT mastery — supreme arcane blueprint architect of the ATS.'],
      STR: ['ARCANE WARLORD', '🔥', '#f97316', 'INT × STR hybrid — high-output technical spellcraft at frontline speed.'],
      AGI: ['ASTRAL WEAVER', '⚡', '#22d3ee', 'INT × AGI hybrid — rapid-cast tailored applications on ultra-fresh roles.'],
      PER: ['HIGH MAGUS', '👁️', '#e879f9', 'INT × PER hybrid — blends deep technical mastery with persuasive outreach.'],
      VIT: ['ETERNAL SAGE', '📜', '#818cf8', 'INT × VIT hybrid — boundless analytical stamina through tough loops.'],
    },
    PER: {
      PER: ['GRAND PROPHET', '🔮', '#f0abfc', 'Pure PER mastery — foresees every question, rubric, and salary band.'],
      INT: ['CHRONICLE SEER', '📖', '#c084fc', 'PER × INT hybrid — turns deep company research into hypnotic cover letters.'],
      AGI: ['OMEN RUNNER', '🌠', '#38bdf8', 'PER × AGI hybrid — spots breaking opportunities hours before the crowd.'],
      STR: ['FATE BREAKER', '⚡', '#fb7185', 'PER × STR hybrid — bold high-volume outreach backed by sharp intuition.'],
      VIT: ['STARLIGHT AUGUR', '🌟', '#fbbf24', 'PER × VIT hybrid — serene long-game relationship mastery.'],
    },
    VIT: {
      VIT: ['PHILOSOPHER ALCHEMIST', '⚗️', '#bef264', 'Pure VIT mastery — transmutes every experience into flawless gold.'],
      INT: ['ARCANE TRANSMUTER', '🧪', '#4ade80', 'VIT × INT hybrid — scientific ATS keyword alchemy with zero fluff.'],
      STR: ['VOLATILE ARTIFICER', '💥', '#fb923c', 'VIT × STR hybrid — explosive application craft built for rapid raids.'],
      AGI: ['QUICKSILVER CHEMIST', '💧', '#22d3ee', 'VIT × AGI hybrid — rapid iteration and streak-powered refinement.'],
      PER: ['ELIXIR DIPLOMAT', '✨', '#fde047', 'VIT × PER hybrid — brews irresistible pitches for hiring managers.'],
    },
    STR: {
      STR: ['CATACLYSM WARMAGE', '🌋', '#ef4444', 'Pure STR mastery — overwhelming spell-fire across every target gate.'],
      INT: ['RUNE SPELLBLADE', '⚔️', '#f97316', 'STR × INT hybrid — combines heavy output with surgical technical proofs.'],
      AGI: ['PLASMA STRIKER', '⚡', '#fbbf24', 'STR × AGI hybrid — hyper-fast frontline raid cadence.'],
      PER: ['FLAME HERALD', '🔥', '#fb7185', 'STR × PER hybrid — charismatic direct-outreach powerhouse.'],
      VIT: ['OBSIDIAN WARCASTER', '🛡️', '#dc2626', 'STR × VIT hybrid — armored spellcaster built to crush long gauntlets.'],
    },
    AGI: {
      AGI: ['TIME WEAVER', '⏳', '#22d3ee', 'Pure AGI mastery — bends deadlines and streaks into permanent momentum.'],
      INT: ['PARADOX SCHOLAR', '🌀', '#38bdf8', 'AGI × INT hybrid — instant high-IQ tailoring on brand-new listings.'],
      STR: ['TEMPORAL BREAKER', '⚡', '#60a5fa', 'AGI × STR hybrid — compresses weeks of job hunting into rapid wins.'],
      PER: ['EPOCH MESSENGER', '🕊️', '#a78bfa', 'AGI × PER hybrid — impeccably timed follow-ups and recruiter DMs.'],
      VIT: ['ENDLESS HOURGLASS', '♾️', '#34d399', 'AGI × VIT hybrid — sustainable daily streak mastery without fatigue.'],
    },
  },
  FIGHTER: {
    STR: {
      STR: ['WARLORD TITAN', '🪓', '#ef4444', 'Pure STR mastery — unstoppable siege-level application drive.'],
      AGI: ['BLITZ BERSERKER', '⚡', '#f97316', 'STR × AGI hybrid — ferocious streak velocity and rapid-fire raids.'],
      INT: ['TACTICAL WARLORD', '⚔️', '#fb7185', 'STR × INT hybrid — fierce volume fused with razor ATS strategy.'],
      PER: ['CONQUEROR', '🦁', '#fbbf24', 'STR × PER hybrid — dominates both volume and recruiter conversations.'],
      VIT: ['IRON BERSERKER', '🛡️', '#dc2626', 'STR × VIT hybrid — zero-fatigue juggernaut built for tough markets.'],
    },
    AGI: {
      AGI: ['SKY LANCER', '🔱', '#60a5fa', 'Pure AGI mastery — lightning-fast aerial strikes onto flagship openings.'],
      STR: ['STORM DRAGOON', '🌩️', '#38bdf8', 'AGI × STR hybrid — explosive velocity backed by relentless output.'],
      INT: ['ASTRAL LANCER', '✨', '#818cf8', 'AGI × INT hybrid — precision-targeted strikes on high-match tech gates.'],
      PER: ['VALIANT CAVALIER', '🦅', '#fbbf24', 'AGI × PER hybrid — rapid networking and magnetic interview charm.'],
      VIT: ['WIND GUARDIAN', '🌪️', '#22d3ee', 'AGI × VIT hybrid — enduring streak mastery across every week.'],
    },
    VIT: {
      VIT: ['GRANDMASTER ASCETIC', '🪷', '#fdba74', 'Pure VIT mastery — total rejection immunity and serene focus.'],
      INT: ['ZEN TACTICIAN', '☯️', '#fb923c', 'VIT × INT hybrid — calm, deeply analytical interview preparation.'],
      STR: ['IRON FIST MASTER', '🥊', '#f97316', 'VIT × STR hybrid — unbreakable stamina paired with heavy raid output.'],
      AGI: ['FLOWING STRIKER', '💨', '#38bdf8', 'VIT × AGI hybrid — effortless daily cadence and streak resilience.'],
      PER: ['SERENE MENTOR', '☀️', '#fde047', 'VIT × PER hybrid — warm, unshakeable poise that wins panels over.'],
    },
    INT: {
      INT: ['TRANSCENDENT BLADEMASTER', '⚔️', '#93c5fd', 'Pure INT mastery — flawless technical duel execution.'],
      STR: ['SOVEREIGN DUELIST', '🗡️', '#60a5fa', 'INT × STR hybrid — sharp strategy amplified by high quest volume.'],
      AGI: ['FLASH SWORDSMAN', '⚡', '#38bdf8', 'INT × AGI hybrid — instant tailored responses on fresh postings.'],
      PER: ['NOBLE FENCER', '⚜️', '#e879f9', 'INT × PER hybrid — eloquent, persuasive storytelling in interviews.'],
      VIT: ['STEADFAST BLADE', '🛡️', '#818cf8', 'INT × VIT hybrid — methodical, fatigue-proof precision across rounds.'],
    },
    PER: {
      PER: ['GRAND CHAMPION', '🏟️', '#fde047', 'Pure PER mastery — undefeated charisma commanding every room.'],
      STR: ['COLISEUM CONQUEROR', '🔥', '#f59e0b', 'PER × STR hybrid — loud, unstoppable outreach and application output.'],
      AGI: ['ARENA FLASH', '⚡', '#fbbf24', 'PER × AGI hybrid — fast follow-ups and streak-driven networking.'],
      INT: ['MASTER STRATEGIST', '♟️', '#38bdf8', 'PER × INT hybrid — persuasive narrative backed by airtight metrics.'],
      VIT: ['UNBROKEN GLADIATOR', '🛡️', '#fb923c', 'PER × VIT hybrid — tireless presence across grueling multi-round loops.'],
    },
  },
  TANK: {
    PER: {
      PER: ['HIGH TEMPLAR', '⚜️', '#fcd34d', 'Pure PER mastery — radiant honor that commands immediate trust.'],
      INT: ['SACRED ARCHIVIST', '📜', '#fbbf24', 'PER × INT hybrid — ethical leadership paired with crystal ATS proof.'],
      STR: ['CRUSADE COMMANDER', '⚔️', '#f59e0b', 'PER × STR hybrid — leads relentless frontline outreach campaigns.'],
      AGI: ['DAWN CHEVALIER', '☀️', '#38bdf8', 'PER × AGI hybrid — swift, polished follow-ups on every active lead.'],
      VIT: ['HOLY BULWARK', '🛡️', '#fde047', 'PER × VIT hybrid — unshakeable poise and zero-burnout resilience.'],
    },
    STR: {
      STR: ['SIEGE COLOSSUS', '🌋', '#f97316', 'Pure STR mastery — flattens every screening wall in its path.'],
      VIT: ['FORTRESS BREAKER', '🏰', '#ef4444', 'STR × VIT hybrid — armored endurance with massive daily volume.'],
      INT: ['WAR ENGINEER', '⚙️', '#fb923c', 'STR × INT hybrid — heavy pipeline throughput backed by sharp ATS data.'],
      AGI: ['RAMMING VANGUARD', '⚡', '#f59e0b', 'STR × AGI hybrid — fast-striking heavy raids on newly opened roles.'],
      PER: ['IRON MARSHAL', '🦁', '#fbbf24', 'STR × PER hybrid — commanding frontline presence with hiring teams.'],
    },
    VIT: {
      VIT: ['ADAMANT CITADEL', '💎', '#e2e8f0', 'Pure VIT mastery — total endurance, zero fatigue, impenetrable calm.'],
      STR: ['DREADNOUGHT', '🛡️', '#94a3b8', 'VIT × STR hybrid — relentless armored push across big quest queues.'],
      INT: ['AEGIS ARCHITECT', '🔷', '#818cf8', 'VIT × INT hybrid — calm defensive precision and airtight résumé craft.'],
      AGI: ['STEEL STRIDER', '⚡', '#38bdf8', 'VIT × AGI hybrid — rock-solid unbroken daily hunting streaks.'],
      PER: ['GUARDIAN CAPTAIN', '⚜️', '#cbd5e1', 'VIT × PER hybrid — dependable follow-up mastery recruiters love.'],
    },
    INT: {
      INT: ['GRAND WARDEN OF RUNES', '🔷', '#818cf8', 'Pure INT mastery — impenetrable analytical foresight across every gate.'],
      VIT: ['ETERNAL SENTINEL', '🛡️', '#6366f1', 'INT × VIT hybrid — calm, methodical multi-round defensive mastery.'],
      STR: ['RUNE BREAKER', '⚔️', '#a855f7', 'INT × STR hybrid — sharp technical proof deployed at high volume.'],
      AGI: ['GLYPH LANCER', '⚡', '#38bdf8', 'INT × AGI hybrid — swift precision strikes on fresh engineering roles.'],
      PER: ['SIGIL KEEPER', '👁️', '#c084fc', 'INT × PER hybrid — decodes recruiter signals and builds strong rapport.'],
    },
    AGI: {
      AGI: ['THUNDER CAVALIER', '🏇', '#7dd3fc', 'Pure AGI mastery — first-in-line cavalry response on every hot gate.'],
      STR: ['LANCE CHARGER', '⚡', '#38bdf8', 'AGI × STR hybrid — rapid high-volume frontline raids.'],
      VIT: ['IRON OUTRIDER', '🛡️', '#60a5fa', 'AGI × VIT hybrid — unstoppable long-distance streak momentum.'],
      INT: ['TACTICAL HUSSAR', '🎯', '#818cf8', 'AGI × INT hybrid — fast, razor-tailored strikes on S-Rank postings.'],
      PER: ['BANNER HERALD', '🚩', '#fbbf24', 'AGI × PER hybrid — swift networking and memorable follow-up timing.'],
    },
  },
  HEALER: {
    PER: {
      PER: ['GRAND VIRTUOSO', '🎼', '#f472b6', 'Pure PER mastery — magnetic storytelling that wins instant callbacks.'],
      INT: ['LOREWEAVER', '📖', '#e879f9', 'PER × INT hybrid — crafts deeply researched, resonant applications.'],
      AGI: ['TEMPO MINSTREL', '⚡', '#fb7185', 'PER × AGI hybrid — effortless daily outreach streaks and fast replies.'],
      STR: ['WAR SKALD', '🥁', '#f97316', 'PER × STR hybrid — bold high-volume outreach with unstoppable energy.'],
      VIT: ['ETERNAL TROUBADOUR', '✨', '#fde047', 'PER × VIT hybrid — warm, resilient charm through every hiring cycle.'],
    },
    INT: {
      INT: ['GRAND CONJURER', '🌀', '#a78bfa', 'Pure INT mastery — orchestrates parallel company loops effortlessly.'],
      PER: ['PACT ENVOY', '🕊️', '#c084fc', 'INT × PER hybrid — builds high-trust referral alliances across boards.'],
      VIT: ['SPIRIT KEEPER', '💠', '#818cf8', 'INT × VIT hybrid — calm, fatigue-free management of huge pipelines.'],
      STR: ['BATTLE CONJURER', '🔥', '#a855f7', 'INT × STR hybrid — aggressive multi-gate pursuit with strong tailoring.'],
      AGI: ['RIFT CALLER', '⚡', '#38bdf8', 'INT × AGI hybrid — rapid-response coordination across fresh postings.'],
    },
    VIT: {
      VIT: ['ARCHANGEL OF GRACE', '☀️', '#fef08a', 'Pure VIT mastery — luminous calm, poise, and total burnout immunity.'],
      PER: ['RADIANT CHANCELLOR', '👑', '#fde047', 'VIT × PER hybrid — warm executive presence that inspires hiring teams.'],
      INT: ['LIGHT SCHOLAR', '✨', '#fbbf24', 'VIT × INT hybrid — crystal-clear analytical clarity under pressure.'],
      STR: ['DAWN PALADIN', '⚔️', '#f59e0b', 'VIT × STR hybrid — steady, fearless drive across ambitious targets.'],
      AGI: ['WINGED SERAPH', '🪽', '#7dd3fc', 'VIT × AGI hybrid — graceful daily momentum and spotless streaks.'],
    },
    STR: {
      STR: ['WAR VALKYRIE', '🪽', '#f9a8d4', 'Pure STR mastery — fearless frontline charge into top-tier roles.'],
      PER: ['SHIELDMAIDEN CAPTAIN', '⚜️', '#fb7185', 'STR × PER hybrid — bold, charismatic leadership in every outreach DM.'],
      AGI: ['STORM VALKYRIE', '⚡', '#f472b6', 'STR × AGI hybrid — blazing streak velocity and rapid applications.'],
      INT: ['RUNE VALKYRIE', '🔮', '#c084fc', 'STR × INT hybrid — aggressive hunting paired with sharp ATS tailoring.'],
      VIT: ['IMMORTAL SHIELDMAIDEN', '🛡️', '#fbbf24', 'STR × VIT hybrid — unyielding stamina through multi-stage interviews.'],
    },
    AGI: {
      AGI: ['ARCHDRUID OF WINDS', '🌿', '#34d399', 'Pure AGI mastery — infinite adaptability across any market shift.'],
      VIT: ['ELDER GROVEKEEPER', '🌳', '#10b981', 'AGI × VIT hybrid — sustainable long-term career resilience.'],
      INT: ['VERDANT SAGE', '🍃', '#22d3ee', 'AGI × INT hybrid — quick cross-domain ATS mastery and sharp tailoring.'],
      PER: ['WILD HARMONIST', '🌸', '#4ade80', 'AGI × PER hybrid — natural, authentic rapport with every recruiter.'],
      STR: ['THORN VANGUARD', '🌵', '#84cc16', 'AGI × STR hybrid — relentless, adaptable high-volume job hunting.'],
    },
  },
  RANGER: {
    AGI: {
      AGI: ['PHANTOM MARKSMAN', '🎯', '#67e8f9', 'Pure AGI mastery — surgical zero-miss sniping on S-Rank postings.'],
      INT: ['RAILGUN SNIPER', '⚡', '#22d3ee', 'AGI × INT hybrid — hyper-accurate ATS keyword targeting at speed.'],
      STR: ['RAPID BARRAGE', '🏹', '#38bdf8', 'AGI × STR hybrid — high-velocity volume without sacrificing aim.'],
      PER: ['GHOST SPOTTER', '👁️', '#a78bfa', 'AGI × PER hybrid — instant recon and direct-to-recruiter precision.'],
      VIT: ['STEADY TRIGGER', '🧊', '#7dd3fc', 'AGI × VIT hybrid — ice-cold patience waiting for the perfect offer.'],
    },
    STR: {
      STR: ['ALPHA PACKLEADER', '🐺', '#f87171', 'Pure STR mastery — primal hunting velocity dominating every board.'],
      AGI: ['FERAL STALKER', '🐾', '#ef4444', 'STR × AGI hybrid — blazing streak speed and relentless pursuit.'],
      VIT: ['APEX PREDATOR', '🐻', '#f97316', 'STR × VIT hybrid — tireless endurance through grueling hiring marathons.'],
      INT: ['SAVANT HUNTER', '🦅', '#fb7185', 'STR × INT hybrid — fierce output fused with smart keyword precision.'],
      PER: ['PACK HOWLER', '🌕', '#fbbf24', 'STR × PER hybrid — commanding outreach that rallies strong referrals.'],
    },
    INT: {
      INT: ['SKYSTORM ARCHER', '🌩️', '#38bdf8', 'Pure INT mastery — rains precision-tailored strikes across remote gates.'],
      AGI: ['LIGHTNING VOLLEY', '⚡', '#22d3ee', 'INT × AGI hybrid — ultra-fast tailored applications on breaking roles.'],
      STR: ['THUNDER SIEGEBOW', '💥', '#60a5fa', 'INT × STR hybrid — massive tailored output on competitive targets.'],
      PER: ['GALE ORACLE', '🌬️', '#a78bfa', 'INT × PER hybrid — forecasts hiring trends and strikes with insider intel.'],
      VIT: ['MONSOON SENTINEL', '🌧️', '#818cf8', 'INT × VIT hybrid — calm, methodical precision through stormy markets.'],
    },
    PER: {
      PER: ['SKY MARSHAL', '🦅', '#fbbf24', 'Pure PER mastery — all-seeing aerial recon across hidden referrals.'],
      AGI: ['SWIFT HAWK', '💨', '#f59e0b', 'PER × AGI hybrid — spots fresh leads and sends outreach in minutes.'],
      INT: ['EAGLE ANALYST', '🔭', '#38bdf8', 'PER × INT hybrid — sharp company intel turned into winning pitches.'],
      STR: ['TALON STRIKER', '⚔️', '#f97316', 'PER × STR hybrid — assertive direct-outreach volume that converts.'],
      VIT: ['HORIZON WATCHER', '🌄', '#fde047', 'PER × VIT hybrid — patient, steady relationship building over months.'],
    },
    VIT: {
      VIT: ['FRONTIER SENTINEL', '🏔️', '#4ade80', 'Pure VIT mastery — outlasts every competitor in tough interview gauntlets.'],
      STR: ['IRON RANGER', '🪓', '#22c55e', 'VIT × STR hybrid — rugged, relentless high-volume hunting stamina.'],
      AGI: ['TRAILBLAZER', '🧭', '#34d399', 'VIT × AGI hybrid — unbroken streak navigation across every board.'],
      INT: ['PATHFINDER SCHOLAR', '🗺️', '#22d3ee', 'VIT × INT hybrid — deeply researched, calm, high-match role targeting.'],
      PER: ['OUTPOST CAPTAIN', '🏕️', '#a3e635', 'VIT × PER hybrid — dependable networking and spotless follow-up rhythm.'],
    },
  },
};

/** Stage 4 — Monarch Ascension (LV.50 / 1,225 XP — 5 Sovereign Monarchs per Base Class). */
export const STAGE4_MONARCHS = {
  ASSASSIN: [
    { stat: 'INT', name: 'SHADOW MONARCH', crest: '👑', color: '#a855f7', legacyTarget: 'SHADOW MONARCH', surgeTitle: 'ARISE', surgeLabel: '⚡ ARISE', blurb: 'True Monarch of Shadows — commands the Shadow Army & ARISE.' },
    { stat: 'VIT', name: 'FROST MONARCH', crest: '❄️', color: '#7dd3fc', legacyTarget: 'FROST MONARCH', surgeTitle: 'FROST DOMAIN', surgeLabel: '❄️ FROST DOMAIN', blurb: 'Sovereign of White Flames — freezes every hiring gate in crystalline clarity.' },
    { stat: 'AGI', name: 'BLADE MONARCH', crest: '⛩️', color: '#fb7185', legacyTarget: 'SAMURAI', surgeTitle: 'MONARCH SEVER', surgeLabel: '⛩️ MONARCH SEVER', blurb: 'Sovereign of the Unseen Cut — impossible strike velocity.' },
    { stat: 'STR', name: 'REAPER MONARCH', crest: '🌑', color: '#f43f5e', legacyTarget: 'NIGHT REAPER', surgeTitle: 'DEATH HARVEST', surgeLabel: '🌑 DEATH HARVEST', blurb: 'Monarch of the Crimson Scythe — reaps S-Rank offers relentlessly.' },
    { stat: 'PER', name: 'ECLIPSE MONARCH', crest: '🕶️', color: '#cbd5e1', legacyTarget: 'PHANTOM SPY', surgeTitle: 'TOTAL ECLIPSE', surgeLabel: '🕶️ ECLIPSE', blurb: 'Monarch of Hidden Realms — masters every unseen referral network.' },
  ],
  MAGE: [
    { stat: 'INT', name: 'ARCANE MONARCH', crest: '🪐', color: '#38bdf8', legacyTarget: 'ARTIFICER', surgeTitle: 'ARCANE SOVEREIGNTY', surgeLabel: '🪐 ARCANE NOVA', blurb: 'Sovereign of Pure Mana — bends every ATS rubric to your blueprint.' },
    { stat: 'PER', name: 'ASTRAL MONARCH', crest: '🌠', color: '#f0abfc', legacyTarget: 'ORACLE', surgeTitle: 'FATE WEAVE', surgeLabel: '🌠 FATE WEAVE', blurb: 'Monarch of Prophecy — foresees every interview and offer outcome.' },
    { stat: 'VIT', name: 'PLAGUE MONARCH', crest: '🧪', color: '#a3e635', legacyTarget: 'ALCHEMIST', surgeTitle: 'MAGNUM TRANSMUTE', surgeLabel: '🧪 MAGNUM OPUS', blurb: 'Monarch of Transmutation — converts raw grit into flawless career gold.' },
    { stat: 'STR', name: 'CATACLYSM MONARCH', crest: '💥', color: '#fb923c', legacyTarget: 'BATTLEMAGE', surgeTitle: 'METEOR CATACLYSM', surgeLabel: '💥 CATACLYSM', blurb: 'Monarch of Ruinfire — overwhelms competitive funnels with raw technical power.' },
    { stat: 'AGI', name: 'CHRONO MONARCH', crest: '♾️', color: '#22d3ee', legacyTarget: 'CHRONOMANCER', surgeTitle: 'TIME DOMINION', surgeLabel: '♾️ TIME STOP', blurb: 'Monarch of Eternity — total command over timing, streaks, and speed.' },
  ],
  FIGHTER: [
    { stat: 'STR', name: 'DESTRUCTION MONARCH', crest: '🐉', color: '#ef4444', legacyTarget: 'BERSERKER', surgeTitle: 'DRAGON FEAR', surgeLabel: '🐉 DRAGON FEAR', blurb: 'Antares-tier Monarch of Destruction — shatters every barrier.' },
    { stat: 'AGI', name: 'DRAGON MONARCH', crest: '🐲', color: '#60a5fa', legacyTarget: 'DRAGOON', surgeTitle: 'HEAVENFALL', surgeLabel: '🐲 HEAVENFALL', blurb: 'Monarch of Sky Dragons — dives straight onto flagship S-Rank offers.' },
    { stat: 'VIT', name: 'IMMORTAL MONARCH', crest: '🪷', color: '#fdba74', legacyTarget: 'MONK', surgeTitle: 'NIRVANA FIELD', surgeLabel: '🪷 NIRVANA', blurb: 'Monarch of Stillness — untouched by rejection or burnout.' },
    { stat: 'INT', name: 'SWORD MONARCH', crest: '⚔️', color: '#93c5fd', legacyTarget: 'SWORD SAINT', surgeTitle: 'IMPERIAL CUT', surgeLabel: '⚔️ IMPERIAL CUT', blurb: 'Monarch of the Blade — absolute mastery of technical craft.' },
    { stat: 'PER', name: 'WAR MONARCH', crest: '🦁', color: '#fde047', legacyTarget: 'GLADIATOR', surgeTitle: 'SOVEREIGN ROAR', surgeLabel: '🦁 WAR ROAR', blurb: 'Monarch of the Arena — commands every panel with royal authority.' },
  ],
  TANK: [
    { stat: 'VIT', name: 'IRON MONARCH', crest: '💠', color: '#e2e8f0', legacyTarget: 'IRON MONARCH', surgeTitle: 'IRON BODY', surgeLabel: '💠 IRON BODY', blurb: 'Monarch of the Iron Body — infinite endurance and zero fatigue.' },
    { stat: 'STR', name: 'TITAN MONARCH', crest: '🌋', color: '#f97316', legacyTarget: 'JUGGERNAUT', surgeTitle: 'TITAN CRUSH', surgeLabel: '🌋 TITAN CRUSH', blurb: 'Monarch of Giants — unstoppable siege momentum across all gates.' },
    { stat: 'PER', name: 'RADIANT MONARCH', crest: '⚜️', color: '#fcd34d', legacyTarget: 'PALADIN', surgeTitle: 'DIVINE AEGIS', surgeLabel: '⚜️ DIVINE AEGIS', blurb: 'Monarch of Sacred Oaths — trusted immediately by hiring leaders.' },
    { stat: 'INT', name: 'AEGIS MONARCH', crest: '🔷', color: '#818cf8', legacyTarget: 'RUNE GUARDIAN', surgeTitle: 'ABSOLUTE WARD', surgeLabel: '🔷 ABSOLUTE WARD', blurb: 'Monarch of Primordial Wards — zero-error analytical mastery.' },
    { stat: 'AGI', name: 'THUNDER MONARCH', crest: '⚡', color: '#7dd3fc', legacyTarget: 'VANGUARD KNIGHT', surgeTitle: 'GRAND CHARGE', surgeLabel: '⚡ GRAND CHARGE', blurb: 'Monarch of the Storm Charge — first to every flagship opening.' },
  ],
  HEALER: [
    { stat: 'VIT', name: 'SERAPHIC MONARCH', crest: '☀️', color: '#fef08a', legacyTarget: 'SERAPH', surgeTitle: 'BRILLIANT LIGHT', surgeLabel: '☀️ BRILLIANT LIGHT', blurb: 'Vessel of Brilliant Light — radiant charisma and executive calm.' },
    { stat: 'INT', name: 'SPIRIT MONARCH', crest: '🌀', color: '#a78bfa', legacyTarget: 'SUMMONER', surgeTitle: 'DIMENSIONAL PACT', surgeLabel: '🌀 RIFT PACT', blurb: 'Monarch of Dimensions — harmonizes multiple active offer loops.' },
    { stat: 'PER', name: 'HARMONY MONARCH', crest: '🎼', color: '#f472b6', legacyTarget: 'BARD', surgeTitle: 'GRAND SYMPHONY', surgeLabel: '🎼 GRAND OPUS', blurb: 'Monarch of Resonance — turns every message into an eager reply.' },
    { stat: 'STR', name: 'JUDGMENT MONARCH', crest: '🪽', color: '#f9a8d4', legacyTarget: 'VALKYRIE', surgeTitle: 'VALHALLA STRIKE', surgeLabel: '🪽 VALHALLA', blurb: 'Monarch of Valkyries — leads fearless high-conversion outreach.' },
    { stat: 'AGI', name: 'ZEPHYR MONARCH', crest: '🌳', color: '#34d399', legacyTarget: 'DRUID', surgeTitle: 'WORLDTREE BLOOM', surgeLabel: '🌳 WORLDTREE', blurb: 'Monarch of Living Wilds — thrives effortlessly in any industry.' },
  ],
  RANGER: [
    { stat: 'STR', name: 'BEAST MONARCH', crest: '🐺', color: '#f87171', legacyTarget: 'BEAST MONARCH', surgeTitle: 'MONARCH FANG', surgeLabel: '🐺 MONARCH FANG', blurb: 'Monarch of Fangs — apex predator of every competitive hunt.' },
    { stat: 'AGI', name: 'PHANTOM BOW MONARCH', crest: '✴️', color: '#67e8f9', legacyTarget: 'DEADEYE', surgeTitle: 'GODSHOT', surgeLabel: '✴️ GODSHOT', blurb: 'Monarch of True Sight — one surgical shot, one S-Rank offer.' },
    { stat: 'INT', name: 'TEMPEST MONARCH', crest: '🌩️', color: '#38bdf8', legacyTarget: 'TEMPEST ARCHER', surgeTitle: 'ETERNAL STORM', surgeLabel: '🌩️ ETERNAL STORM', blurb: 'Monarch of the Sky Tempest — precision volleys across remote boards.' },
    { stat: 'PER', name: 'HORIZON MONARCH', crest: '🦅', color: '#fbbf24', legacyTarget: 'FALCONER', surgeTitle: 'EMPEROR EYE', surgeLabel: '🦅 EMPEROR EYE', blurb: 'Monarch of the Skies — spots hidden openings from miles above.' },
    { stat: 'VIT', name: 'VERDANT MONARCH', crest: '🏔️', color: '#4ade80', legacyTarget: 'WARDEN', surgeTitle: 'ETERNAL ROOTS', surgeLabel: '🏔️ ETERNAL ROOTS', blurb: 'Monarch of the Frontier — outlasts every rival in elite gauntlets.' },
  ],
};

/** Stage 5 — Mythic Transcendence (LV.80 / 1,975 XP — 5 Transcendent Mythic Classes per Base Class). */
export const STAGE5_MYTHICS = {
  ASSASSIN: [
    { stat: 'INT', name: 'ETERNAL SHADOW SOVEREIGN', crest: '🌌', color: '#c084fc', surgeTitle: 'ARISE: ETERNAL LEGION', surgeLabel: '🌌 ETERNAL ARISE', blurb: 'Ashborn’s true transcendent heir — an infinite Shadow Legion answering your will.' },
    { stat: 'VIT', name: 'ABSOLUTE ZERO EMPEROR', crest: '🧊', color: '#e0f2fe', surgeTitle: 'ABSOLUTE ZERO', surgeLabel: '🧊 ABSOLUTE ZERO', blurb: 'Freezes time and doubt alike in diamond-sharp crystalline mastery.' },
    { stat: 'AGI', name: 'HEAVENLY KENSEI', crest: '⛩️', color: '#fb7185', surgeTitle: 'HEAVENLY SEVER', surgeLabel: '⛩️ HEAVENLY SEVER', blurb: 'Mythic master of the single impossible cut — perfection without effort.' },
    { stat: 'STR', name: 'ECLIPSE DEATH GOD', crest: '🌑', color: '#f43f5e', surgeTitle: 'ECLIPSE HARVEST', surgeLabel: '🌑 ECLIPSE GOD', blurb: 'Mythic harvester sweeping S-Rank offers across every darkened gate.' },
    { stat: 'PER', name: 'ARCHITECT OF THE VOID', crest: '👁️', color: '#cbd5e1', surgeTitle: 'VOID PROTOCOL', surgeLabel: '👁️ VOID ARCHITECT', blurb: 'Unseen Mythic sovereign pulling every thread of the hiring cosmos.' },
  ],
  MAGE: [
    { stat: 'INT', name: 'COSMIC ARCHITECT', crest: '🪐', color: '#38bdf8', surgeTitle: 'SINGULARITY FORGE', surgeLabel: '🪐 SINGULARITY', blurb: 'Rewrites the laws of the System itself — every résumé becomes legend.' },
    { stat: 'PER', name: 'OMNISCIENT STAR SEER', crest: '🌠', color: '#f0abfc', surgeTitle: 'OMNISCIENCE', surgeLabel: '🌠 OMNISCIENCE', blurb: 'Peers beyond fate — knows every question and offer before day one.' },
    { stat: 'VIT', name: 'SOVEREIGN MAGNUM OPUS', crest: '⚗️', color: '#bef264', surgeTitle: 'PHILOSOPHER APEX', surgeLabel: '⚗️ MAGNUM OPUS', blurb: 'Mythic alchemist turning every single line of history into pure gold.' },
    { stat: 'STR', name: 'SUPERNOVA GODCASTER', crest: '💥', color: '#fb923c', surgeTitle: 'SUPERNOVA', surgeLabel: '💥 SUPERNOVA', blurb: 'Unleashes star-shattering velocity fused with mythic technical mastery.' },
    { stat: 'AGI', name: 'LORD OF ETERNITY', crest: '♾️', color: '#22d3ee', surgeTitle: 'ETERNAL TIME STOP', surgeLabel: '♾️ TIME LORD', blurb: 'Stands outside time — unbroken streaks and instant strike sovereignty.' },
  ],
  FIGHTER: [
    { stat: 'STR', name: 'ANTARES · DRAGON EMPEROR', crest: '🐉', color: '#ef4444', surgeTitle: 'BREATH OF DESTRUCTION', surgeLabel: '🐉 DRAGON BREATH', blurb: 'Supreme Mythic Apex of Destruction — no gate on Earth can resist you.' },
    { stat: 'AGI', name: 'CELESTIAL DRAGON LANCER', crest: '🐲', color: '#60a5fa', surgeTitle: 'STARFALL LANCE', surgeLabel: '🐲 STARFALL', blurb: 'Mythic sky sovereign descending straight onto flagship offers.' },
    { stat: 'VIT', name: 'ENLIGHTENED IMMORTAL', crest: '🪷', color: '#fdba74', surgeTitle: 'NIRVANA ASCEND', surgeLabel: '🪷 IMMORTAL', blurb: 'Transcendent stillness — zero fatigue, infinite clarity, absolute mastery.' },
    { stat: 'INT', name: 'TRANSCENDENT SWORD EMPEROR', crest: '👑', color: '#93c5fd', surgeTitle: 'EMPEROR SEVER', surgeLabel: '👑 SWORD EMPEROR', blurb: 'Mythic peak of blade craft — surgical prep and flawless execution.' },
    { stat: 'PER', name: 'UNDEFEATED IMPERIAL SOVEREIGN', crest: '🦁', color: '#fde047', surgeTitle: 'IMPERIAL TRIUMPH', surgeLabel: '🦁 IMPERIAL ROAR', blurb: 'Mythic legend turning every interview room into loyal allies.' },
  ],
  TANK: [
    { stat: 'VIT', name: 'IMMORTAL IRON SOVEREIGN', crest: '💠', color: '#e2e8f0', surgeTitle: 'ABSOLUTE IRON BODY', surgeLabel: '💠 IMMORTAL BODY', blurb: 'True Mythic peak of endurance — unbreakable, tireless, eternal.' },
    { stat: 'STR', name: 'WORLD-BREAKER TITAN', crest: '🌋', color: '#f97316', surgeTitle: 'WORLD CATACLYSM', surgeLabel: '🌋 WORLD BREAKER', blurb: 'Mythic colossus shattering every career ceiling in one stride.' },
    { stat: 'PER', name: "RULER'S RADIANT CRUSADER", crest: '⚜️', color: '#fcd34d', surgeTitle: 'DIVINE JUDGMENT', surgeLabel: '⚜️ DIVINE VOW', blurb: 'Mythic vessel of Radiant Honor trusted at executive scale.' },
    { stat: 'INT', name: 'PRIMORDIAL AEGIS', crest: '🔷', color: '#818cf8', surgeTitle: 'PRIMORDIAL WARD', surgeLabel: '🔷 PRIMORDIAL', blurb: 'Mythic analytical shield anticipating every edge case in advance.' },
    { stat: 'AGI', name: 'SOVEREIGN OF THE GRAND CHARGE', crest: '⚡', color: '#7dd3fc', surgeTitle: 'ROYAL THUNDER', surgeLabel: '⚡ ROYAL CHARGE', blurb: 'Mythic vanguard crossing every finish line first with thunder speed.' },
  ],
  HEALER: [
    { stat: 'VIT', name: 'FRAGMENT OF BRILLIANT LIGHT', crest: '☀️', color: '#fef08a', surgeTitle: 'SUPREME RADIANCE', surgeLabel: '☀️ RADIANT APEX', blurb: 'Mythic Ruler of Brilliant Light — effortless charisma and poise.' },
    { stat: 'INT', name: 'DIMENSION SOVEREIGN', crest: '🌀', color: '#a78bfa', surgeTitle: 'COSMIC RIFT', surgeLabel: '🌀 COSMIC RIFT', blurb: 'Mythic coordinator weaving parallel offers across global markets.' },
    { stat: 'PER', name: 'CELESTIAL VIRTUOSO', crest: '🎼', color: '#f472b6', surgeTitle: 'LEGENDARY OPUS', surgeLabel: '🎼 CELESTIAL OPUS', blurb: 'Mythic storyteller whose name resonates before the interview starts.' },
    { stat: 'STR', name: 'QUEEN OF VALHALLA', crest: '🪽', color: '#f9a8d4', surgeTitle: 'VALHALLA ASCENSION', surgeLabel: '🪽 VALHALLA APEX', blurb: 'Mythic battle-healer leading bold, high-impact frontline outreach.' },
    { stat: 'AGI', name: 'PRIMORDIAL WORLDTREE', crest: '🌳', color: '#34d399', surgeTitle: 'WORLDTREE APEX', surgeLabel: '🌳 WORLDTREE', blurb: 'Mythic adaptability thriving across every discipline and frontier.' },
  ],
  RANGER: [
    { stat: 'STR', name: 'SUPREME MONARCH OF FANGS', crest: '🐺', color: '#f87171', surgeTitle: 'PRIMAL APEX ROAR', surgeLabel: '🐺 PRIMAL APEX', blurb: 'Mythic apex predator reigning over every competitive talent hunt.' },
    { stat: 'AGI', name: 'PHANTOM GODSHOT', crest: '✴️', color: '#67e8f9', surgeTitle: 'ZERO-MISS SINGULARITY', surgeLabel: '✴️ GODSHOT', blurb: 'Mythic marksman landing impossible S-Rank offers with zero misses.' },
    { stat: 'INT', name: 'SOVEREIGN OF THE ETERNAL STORM', crest: '🌩️', color: '#38bdf8', surgeTitle: 'SKY-SHATTER VOLLEY', surgeLabel: '🌩️ SKY SHATTER', blurb: 'Mythic storm-archer dominating remote tech frontiers worldwide.' },
    { stat: 'PER', name: 'ALL-SEEING SKY EMPEROR', crest: '🦅', color: '#fbbf24', surgeTitle: 'EMPEROR HORIZON', surgeLabel: '🦅 SKY EMPEROR', blurb: 'Mythic visionary spotting flagship roles and referrals from orbit.' },
    { stat: 'VIT', name: 'ETERNAL FRONTIER GUARDIAN', crest: '🏔️', color: '#4ade80', surgeTitle: 'IMMORTAL ROOTS', surgeLabel: '🏔️ IMMORTAL ROOTS', blurb: 'Mythic endurance outlasting every challenger in elite loops.' },
  ],
};

/** Return the 5 non-Monarch Stage 3 Stat-Combo branches for a given (baseClass, stage2Stat). */
export function getStage3Branches(baseClass = 'ASSASSIN', stage2Stat = 'INT') {
  const byBase = STAGE3_COMBO_TABLE[baseClass] || STAGE3_COMBO_TABLE.ASSASSIN;
  const byS2 = byBase[stage2Stat] || Object.values(byBase)[0];
  const statOrder = ['STR', 'AGI', 'INT', 'PER', 'VIT'];
  return statOrder.map(stat => {
    const [name, crest, color, blurb] = byS2[stat];
    const isPure = stat === stage2Stat;
    return {
      stat,
      comboTag: isPure ? `PURE ${stat}` : `${stage2Stat} × ${stat}`,
      isPure,
      name,
      crest,
      color,
      surgeTitle: name,
      surgeLabel: `${crest} ${name.split(' ')[0]}`,
      blurb,
    };
  });
}

/** Pick the winning branch stat from 5 stat choices using allocated build (capped cleanly at requiredStatPts). */
export function pickDominantBranch(branches, alloc = {}, statsMap = null, { requiredStatPts = 0 } = {}) {
  const req = Math.max(0, Math.floor(Number(requiredStatPts) || 0));
  const enriched = branches.map(b => {
    const rawAlloc = Math.max(0, Math.floor(Number(alloc?.[b.stat]) || 0));
    const allocValue = req > 0 ? Math.min(req, rawAlloc) : rawAlloc;
    const totalValue = statsMap && typeof statsMap[b.stat] === 'number' ? statsMap[b.stat] : allocValue;
    const missingForReq = req > 0 ? Math.max(0, req - allocValue) : 0;
    return { ...b, allocValue, rawAlloc, totalValue, missingForReq, meetsReq: req > 0 ? allocValue >= req : true };
  });
  const hasBuildInvested = enriched.some(b => b.allocValue > 0);
  let winnerIdx = 0;
  for (let i = 1; i < enriched.length; i++) {
    const cur = enriched[i];
    const best = enriched[winnerIdx];
    if (hasBuildInvested) {
      if (cur.allocValue > best.allocValue || (cur.allocValue === best.allocValue && cur.totalValue > best.totalValue)) {
        winnerIdx = i;
      }
    } else if (cur.totalValue > best.totalValue) {
      winnerIdx = i;
    }
  }
  const bestAlloc = enriched[winnerIdx].allocValue;
  return {
    winnerIdx,
    recommended: enriched[winnerIdx],
    branches: enriched.map((b, idx) => ({
      ...b,
      isMatch: idx === winnerIdx,
      neededPoints: req > 0 ? b.missingForReq : (idx === winnerIdx ? 0 : Math.max(1, bestAlloc - b.allocValue + 1)),
    })),
  };
}

/**
 * Resolve full 5-Stage Evolution Status:
 * Stage 1 (Base LV.1, cap 25) -> Stage 2 (LV.25 + 25/25 stat, cap 50)
 * -> Stage 3 (LV.50 + 50/50 stat combo, cap 75) -> Stage 4 (LV.75 + 75/75 Monarch, cap 100)
 * -> Stage 5 (LV.100 + 100/100 Mythic).
 * Requires BOTH Level/XP AND exact Stat Allocation (strictly capped — zero exceeding points!).
 */
export function computeFiveStageEvolution({
  baseClass = 'ASSASSIN',
  currentStage = 1,
  classHistory = null,
  xp = 0,
  statAlloc = {},
  statsMap = null,
} = {}) {
  const stage = Math.max(1, Math.min(5, Math.floor(Number(currentStage) || 1)));
  const currentLevel = xpToLevel(xp);
  const hist = classHistory && typeof classHistory === 'object' ? classHistory : {};
  const nextStage = stage < 5 ? stage + 1 : null;
  const nextThresh = nextStage ? STAGE_THRESHOLDS[nextStage] : null;
  const currentStatCap = getStageStatCap(stage);
  const requiredStatPts = nextThresh?.requiredStatPts || 100;
  const stage2Stat = hist.stage2Stat || 'INT';

  let rawNextBranches = [];
  if (nextStage === 2) rawNextBranches = STAGE2_CLASSES[baseClass] || STAGE2_CLASSES.ASSASSIN;
  else if (nextStage === 3) rawNextBranches = getStage3Branches(baseClass, stage2Stat);
  else if (nextStage === 4) rawNextBranches = STAGE4_MONARCHS[baseClass] || STAGE4_MONARCHS.ASSASSIN;
  else if (nextStage === 5) rawNextBranches = STAGE5_MYTHICS[baseClass] || STAGE5_MYTHICS.ASSASSIN;

  const picked = rawNextBranches.length
    ? pickDominantBranch(rawNextBranches, statAlloc, statsMap, { requiredStatPts })
    : { branches: [], recommended: null };

  const levelReady = Boolean(nextThresh && xp >= nextThresh.minXp);
  const recAlloc = picked.recommended?.allocValue || 0;
  const statReady = Boolean(nextThresh && picked.recommended && recAlloc >= requiredStatPts);
  const nextReady = levelReady && statReady;
  const nextXpNeeded = nextThresh ? Math.max(0, nextThresh.minXp - xp) : 0;
  const statPtsNeeded = nextThresh ? Math.max(0, requiredStatPts - recAlloc) : 0;

  return {
    baseClass,
    stage,
    currentLevel,
    xp,
    currentStatCap,
    requiredStatPts,
    nextStage,
    nextStageLabel: nextThresh?.label || 'MAX STAGE · MYTHIC APEX',
    nextMinLevel: nextThresh?.minLevel || 100,
    nextMinXp: nextThresh?.minXp || 11880,
    nextXpNeeded,
    levelReady,
    statReady,
    statPtsNeeded,
    nextReady,
    stage2Stat,
    recommendedNext: picked.recommended,
    nextBranches: picked.branches,
    history: {
      stage1: baseClass,
      stage2: hist.stage2 || null,
      stage2Stat: hist.stage2Stat || null,
      stage3: hist.stage3 || null,
      stage3Stat: hist.stage3Stat || null,
      stage3Combo: hist.stage3Combo || null,
      stage4: hist.stage4 || null,
      stage4Stat: hist.stage4Stat || null,
      stage5: hist.stage5 || null,
      stage5Stat: hist.stage5Stat || null,
    },
  };
}

function toTitleCase(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/\b([a-z])/g, m => m.toUpperCase())
    .replace(/\bOf\b/g, 'of')
    .replace(/\bThe\b/g, 'the');
}

function extractCoreWord(className = '') {
  const clean = String(className || '')
    .replace(/[·\-]/g, ' ')
    .replace(/\b(MONARCH|OF|THE|GRAND|ETERNAL|SUPREME|ABSOLUTE|PRIMORDIAL|IMMORTAL|TRANSCENDENT|FRAGMENT)\b/gi, '')
    .trim();
  const words = clean.split(/\s+/).filter(Boolean);
  return words[0] || String(className || 'HUNTER').split(/\s+/)[0] || 'HUNTER';
}

/**
 * Transform all 12 Awakening Ladder tiers dynamically for EVERY Evolution Stage (Stages 1..5).
 * Stage 2 & Stage 3 NEVER contain "Monarch" — Stage 4 unlocks Monarch tiers, Stage 5 unlocks Mythic Apex tiers!
 */
export function getStageClassRanks({
  stage = 1,
  activeName = 'ASSASSIN',
  activeColor = '#38bdf8',
  baseRanks = [],
  exactProfile = null,
} = {}) {
  const stg = Math.max(1, Math.min(5, Math.floor(Number(stage) || 1)));
  if (stg === 1 || !baseRanks.length) return baseRanks;

  const titleName = toTitleCase(activeName);
  const core = toTitleCase(extractCoreWord(activeName));

  // If Stage 2 has a hand-crafted non-Monarch profile in CLASS_PROFILES, use it (scrubbing any stray "Monarch" from tier 12)
  if (stg === 2 && exactProfile?.tiers?.length === 12) {
    return baseRanks.map((r, idx) => {
      const [rawTitle, rawPerk] = exactProfile.tiers[idx];
      const safeTitle = /monarch/i.test(rawTitle) ? `Grand ${titleName}` : rawTitle;
      const safePerk = /monarch/i.test(rawPerk) ? `Mastery peak of the ${titleName} path` : rawPerk;
      return { ...r, slTitle: safeTitle, perk: safePerk };
    });
  }

  // If Stage 4 has an exact hand-crafted Monarch profile (e.g. SHADOW MONARCH, FROST MONARCH, IRON MONARCH, BEAST MONARCH), keep its iconic ladder!
  if (stg === 4 && exactProfile?.tiers?.length === 12) {
    return baseRanks.map((r, idx) => {
      const [slTitle, perk] = exactProfile.tiers[idx];
      return { ...r, slTitle, perk };
    });
  }

  const tierTemplates =
    stg === 2
      ? [
          [`${titleName} Initiate`, `First awakening on the ${titleName} 2nd-class path`],
          [`${core} Disciple`, `Sharpening ${titleName} instincts across live gates`],
          [`${core} Seeker`, `Targeting high-fit openings with ${titleName} focus`],
          [`${core} Adept`, `Steady momentum and cleaner screening clears`],
          [`${titleName} Raider`, `Consistent raid velocity across active boards`],
          [`${core} Specialist`, `Dialed-in ${titleName} precision on tailored apps`],
          [`${core} Vanguard`, `Commanding attention in technical & recruiter screens`],
          [`Red Gate ${core}`, `Thriving under high-difficulty interview pressure`],
          [`${core} Guild Captain`, `Leading elite follow-up and referral loops`],
          [`S-Rank ${titleName}`, `S-Rank mastery of the ${titleName} discipline`],
          [`National ${core} Master`, `Nation-tier execution across flagship gates`],
          [`Grand ${titleName}`, `Peak 2nd-Class mastery — ready for LV.50 Stat-Combo`],
        ]
      : stg === 3
        ? [
            [`${titleName} Neophyte`, `Awakened 3rd-Class Stat-Combo: ${titleName}`],
            [`${core} Striker`, `Fusing dual-stat synergy into every application`],
            [`${core} Tactician`, `Precision gate targeting powered by combo stats`],
            [`${titleName} Blade`, `Cutting through early screening funnels effortlessly`],
            [`${core} Veteran`, `Unbroken raid cadence with hybrid versatility`],
            [`${titleName} Duelist`, `Dominating live interviews with dual-build agility`],
            [`${core} Commander`, `Orchestrating multi-company loops simultaneously`],
            [`Red Gate ${titleName}`, `Unstoppable under S-Rank boss interview gauntlets`],
            [`${core} High Lord`, `Commanding executive leverage and warm referrals`],
            [`S-Rank ${titleName}`, `S-Rank 3rd-Class Stat-Combo authority`],
            [`National ${titleName}`, `National-level mastery before Monarch Ascension`],
            [`Transcendent ${titleName}`, `Absolute 3rd-Class peak — ready for LV.75 Monarch`],
          ]
        : stg === 4
          ? [
              [`${core} Heir`, `First Monarch mana surging from ${titleName}`],
              [`${core} Vessel`, `Channeling sovereign presence into live raids`],
              [`${core} Sovereign-in-Waiting`, `Commanding high-match S/A-Rank gates`],
              [`${core} Marshal`, `Crushing early screens with Monarch authority`],
              [`${core} Warlord`, `Relentless sovereign output across remote boards`],
              [`${core} Archlord`, `Bending interview rubrics to your Monarch build`],
              [`${core} Dominion`, `Expanding your sovereign domain across offers`],
              [`Red Gate ${titleName}`, `Turning Red Gates into effortless triumphs`],
              [`Imperial ${core} Lord`, `Commanding top-band offers and referrals`],
              [`S-Rank ${titleName}`, `True S-Rank Monarch presence recognized worldwide`],
              [`National ${titleName}`, `National-Level Sovereign surpassing Association limits`],
              [`${titleName}`, `Crowned Stage 4 Sovereign — ${activeName}`],
            ]
          : [
              [`Mythic ${core} Spark`, `First transcendent echo of ${titleName}`],
              [`Mythic ${core} Herald`, `Unmeasurable mana radiating across every board`],
              [`Astral ${core} Walker`, `Effortlessly clearing flagship remote gates`],
              [`Celestial ${core}`, `Perfected ATS craft with mythic precision`],
              [`Sovereign ${core} Paragon`, `Unrivaled interview presence and composure`],
              [`Mythic ${core} Dominator`, `Sweeping multi-round boss gauntlets cleanly`],
              [`Eternal ${core} Warden`, `Zero fatigue, unbreakable career momentum`],
              [`Red Gate Mythic ${core}`, `Conquering Double Dungeons on first contact`],
              [`Transcendent ${core} Emperor`, `Commanding top-tier offers across global markets`],
              [`S-Rank Mythic ${core}`, `Beyond S-Rank — crystal-shattering authority`],
              [`Apex ${titleName}`, `Standing above National Hunters and Monarchs alike`],
              [`${titleName}`, `Stage 5 Mythic Transcendence — Absolute Peak`],
            ];

  return baseRanks.map((r, idx) => {
    const [slTitle, perk] = tierTemplates[idx] || [r.slTitle, r.perk];
    return {
      ...r,
      slTitle,
      perk,
      ...(idx === 11 && activeColor ? { color: activeColor } : {}),
    };
  });
}

/**
 * Transform all 7 Achievement Titles dynamically for EVERY Evolution Stage (Stages 1..5).
 */
export function getStageClassTitles({
  stage = 1,
  activeName = 'ASSASSIN',
  activeCrest = '⚔️',
  baseTitles = [],
  exactProfile = null,
} = {}) {
  const stg = Math.max(1, Math.min(5, Math.floor(Number(stage) || 1)));
  if (stg === 1 || !baseTitles.length) return baseTitles;

  // Stage 2 or Stage 4 exact hand-crafted titles if available
  if ((stg === 2 || stg === 4) && exactProfile?.titles?.length === 7) {
    return baseTitles.map((t, i) => {
      const custom = exactProfile.titles[i];
      const safeName = stg === 2 && /monarch/i.test(custom.name)
        ? custom.name.replace(/monarch/gi, 'Master')
        : custom.name;
      return { ...t, name: safeName, icon: custom.icon };
    });
  }

  const core = toTitleCase(extractCoreWord(activeName));
  const titleName = toTitleCase(activeName);
  const templates =
    stg === 2
      ? [
          [`${core} Awakened`, activeCrest],
          [`${core} First Strike`, '⚔️'],
          [`${core} Raider`, '◈'],
          [`${core} Boss Slayer`, '⚡'],
          [`${core} Chosen`, '👑'],
          [`${core} Iron Will`, '🔥'],
          [`Grand ${titleName}`, '❖'],
        ]
      : stg === 3
        ? [
            [`${core} Ascendant`, activeCrest],
            [`Combo First Blood`, '⚔️'],
            [`${core} Gate Breaker`, '◈'],
            [`${core} Vanquisher`, '⚡'],
            [`${core} Crowned`, '👑'],
            [`Unbroken ${core}`, '🔥'],
            [`Apex ${titleName}`, '❖'],
          ]
        : stg === 4
          ? [
              [`${core} Monarch Awakened`, activeCrest],
              [`Sovereign First Blood`, '⚔️'],
              [`${core} Dominion`, '◈'],
              [`Monarch Boss Slayer`, '⚡'],
              [`Sovereign Crown`, '👑'],
              [`Immortal ${core} Will`, '🔥'],
              [`${titleName}`, '👑'],
            ]
          : [
              [`Mythic Awakened`, activeCrest],
              [`Transcendent Blood`, '⚔️'],
              [`Cosmic Gate Raider`, '◈'],
              [`Mythic Godslayer`, '⚡'],
              [`Eternal Crown`, '👑'],
              [`Unmeasurable Will`, '🔥'],
              [`${titleName}`, '🌌'],
            ];

  return baseTitles.map((t, i) => ({
    ...t,
    name: templates[i]?.[0] || t.name,
    icon: templates[i]?.[1] || t.icon,
  }));
}

/**
 * Transform the Active Roster Box (e.g. CITADEL GARRISON -> BASTION GARRISON -> ADAMANT CITADEL GUARD -> IRON LEGION -> MYTHIC HOST)
 * dynamically for EVERY Evolution Stage (Stages 1..5). Keeps SHADOW ARMY & ARISE strictly exclusive to SHADOW MONARCH!
 */
export function getStageRosterMeta({
  stage = 1,
  activeName = 'ASSASSIN',
  activeCrest = '⚔️',
  activeColor = '#38bdf8',
  baseRoster = null,
  exactRoster = null,
} = {}) {
  const stg = Math.max(1, Math.min(5, Math.floor(Number(stage) || 1)));
  if (stg === 1 || !baseRoster) return baseRoster;
  if (activeName === 'SHADOW MONARCH' && exactRoster) return exactRoster;
  if ((stg === 2 || stg === 4) && exactRoster) return exactRoster;

  const upper = String(activeName || 'HUNTER').toUpperCase();
  const core = extractCoreWord(upper).toUpperCase();
  const suffix =
    stg === 2 ? 'ORDER' : stg === 3 ? 'VANGUARD' : stg === 4 ? 'DOMINION' : 'MYTHIC HOST';
  const unitPlural =
    stg === 2 ? 'ACTIVE DISCIPLES' : stg === 3 ? 'ELITE COMBO UNITS' : stg === 4 ? 'SOVEREIGN COMMANDERS' : 'MYTHIC CHAMPIONS';
  const surgeVerb =
    stg === 2 ? 'SURGE' : stg === 3 ? 'OVERDRIVE' : stg === 4 ? 'DOMINION' : 'TRANSCENDENCE';

  return {
    ...baseRoster,
    rosterTitle: `${upper} ${suffix}`,
    unitPlural,
    emptyText: `No ${unitPlural.toLowerCase()} yet — mark a quest Applied or Interviewing to rally your ${upper} ${suffix}.`,
    offerTiers: stg >= 5 ? [`MYTHIC ${core}`, 'TRANSCENDENT'] : stg === 4 ? [`${core} MARSHAL`, 'SOVEREIGN'] : [`GRAND ${core}`, 'APEX'],
    interviewTiers: stg >= 4 ? [`${core} GENERAL`, 'ELITE'] : [`${core} CAPTAIN`, 'STRIKER'],
    appliedTier: core,
    actionLabel: `${activeCrest} RALLY`,
    actionTitle: `Promote this role into your ${upper} ${suffix}`,
    actionLog: `${upper} Unit Promoted`,
    alertTag: `${upper} ${surgeVerb}`,
    surgeLabel: `${activeCrest} ${core} ${surgeVerb}`,
    surgeTitle: `${core} ${surgeVerb}`,
    surgeSub: `${upper} ${surgeVerb} ACTIVATED · PRIORITY GATES ONLINE`,
    color: activeColor || baseRoster.color,
  };
}
