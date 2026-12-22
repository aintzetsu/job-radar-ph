export {
  computeFiveStageEvolution,
  getStage3Branches,
  getStageClassRanks,
  getStageClassTitles,
  getStageRosterMeta,
  getStageStatCap,
  pickDominantBranch,
  STAGE_THRESHOLDS,
  STAGE2_CLASSES,
  STAGE4_MONARCHS,
  STAGE5_MYTHICS,
  XP_PER_LEVEL,
  xpToLevel,
} from './evolution-tree.js';
import { XP_PER_LEVEL, xpToLevel } from './evolution-tree.js';

export const BASE_CLASSES = [
  'ASSASSIN',
  'MAGE',
  'FIGHTER',
  'TANK',
  'HEALER',
  'RANGER',
];

export const EVOLUTION_MIN_LEVEL = 20;
export const EVOLUTION_MIN_XP = (EVOLUTION_MIN_LEVEL - 1) * XP_PER_LEVEL; // 2,280 XP = LV.20
export const MYTHIC_MIN_LEVEL = 50;
export const MYTHIC_MIN_XP = (MYTHIC_MIN_LEVEL - 1) * XP_PER_LEVEL; // 5,880 XP = LV.50

export const MYTHIC_EVOLUTIONS = {
  'SHADOW MONARCH': { name: 'ETERNAL SHADOW MONARCH', crest: '🌌', surgeTitle: 'ARISE: ETERNAL LEGION', surgeLabel: '🌌 ETERNAL ARISE', color: '#c084fc', blurb: 'Ashborn’s true heir — an infinite Shadow Legion answering your every command.' },
  'FROST MONARCH': { name: 'ABSOLUTE ZERO MONARCH', crest: '🧊', surgeTitle: 'GLACIAL AGE', surgeLabel: '🧊 GLACIAL AGE', color: '#e0f2fe', blurb: 'Freezes entire hiring timelines in crystalline perfection.' },
  SAMURAI: { name: 'HEAVENLY KENSEI', crest: '⛩️', surgeTitle: 'HEAVENLY SEVER', surgeLabel: '⛩️ HEAVENLY SEVER', color: '#fb7185', blurb: 'The myth of one impossible cut — zero wasted applications, pure precision.' },
  'NIGHT REAPER': { name: 'ECLIPSE DEATH LORD', crest: '🌑', surgeTitle: 'ECLIPSE HARVEST', surgeLabel: '🌑 ECLIPSE HARVEST', color: '#f43f5e', blurb: 'Reaps S-Rank roles across every darkened board in a single sweep.' },
  'PHANTOM SPY': { name: 'ARCHITECT OF SHADOWS', crest: '🕶️', surgeTitle: 'BLACKOUT PROTOCOL', surgeLabel: '🕶️ BLACKOUT', color: '#cbd5e1', blurb: 'Unseen master of every hidden backdoor, referral, and executive channel.' },
  ARTIFICER: { name: 'COSMIC ARCHITECT', crest: '🪐', surgeTitle: 'SINGULARITY FORGE', surgeLabel: '🪐 SINGULARITY', color: '#38bdf8', blurb: 'Builds career systems so sharp they bend the entire ATS to your will.' },
  ORACLE: { name: 'ASTRAL SEER OF FATE', crest: '🌠', surgeTitle: 'OMNISCIENCE', surgeLabel: '🌠 OMNISCIENCE', color: '#f0abfc', blurb: 'Sees every question, rubric, and offer term before the call begins.' },
  ALCHEMIST: { name: 'GRAND MAGNUM OPUS', crest: '🏆', surgeTitle: 'PHILOSOPHER OVERDRIVE', surgeLabel: '🏆 MAGNUM OPUS', color: '#bef264', blurb: 'Transmutes every single bullet and experience into pure S-Rank gold.' },
  BATTLEMAGE: { name: 'SUPERNOVA WARCASTER', crest: '💥', surgeTitle: 'SUPERNOVA CATACLYSM', surgeLabel: '💥 SUPERNOVA', color: '#fb923c', blurb: 'Unleashes star-shattering velocity fused with razor technical mastery.' },
  CHRONOMANCER: { name: 'LORD OF ETERNITY', crest: '♾️', surgeTitle: 'ETERNAL TIME STOP', surgeLabel: '♾️ TIME LORD', color: '#22d3ee', blurb: 'Commands time itself — unbroken streaks and instant strike velocity.' },
  BERSERKER: { name: 'MONARCH OF DESTRUCTION', crest: '🐉', surgeTitle: 'DRAGON FEAR', surgeLabel: '🐉 DRAGON FEAR', color: '#ef4444', blurb: 'Antares-tier relentless momentum that shatters every application gate.' },
  DRAGOON: { name: 'CELESTIAL DRAGON LANCER', crest: '🐲', surgeTitle: 'HEAVENFALL LANCE', surgeLabel: '🐲 HEAVENFALL', color: '#60a5fa', blurb: 'Dives from the clouds straight onto flagship S-Rank offers.' },
  MONK: { name: 'ENLIGHTENED IMMORTAL', crest: '🪷', surgeTitle: 'NIRVANA PULSE', surgeLabel: '🪷 NIRVANA', color: '#fdba74', blurb: 'Absolute calm — untouched by rejection, radiating effortless mastery.' },
  'SWORD SAINT': { name: 'TRANSCENDENT SWORD EMPEROR', crest: '👑', surgeTitle: 'EMPEROR SEVER', surgeLabel: '👑 SWORD EMPEROR', color: '#93c5fd', blurb: 'The peak of human craft — surgical preparation and flawless execution.' },
  GLADIATOR: { name: 'UNDEFEATED EMPEROR', crest: '🦁', surgeTitle: 'IMPERIAL TRIUMPH', surgeLabel: '🦁 IMPERIAL ROAR', color: '#fde047', blurb: 'Commands every interview room like a roaring coliseum of allies.' },
  PALADIN: { name: "RULER'S CRUSADER", crest: '⚜️', surgeTitle: 'DIVINE JUDGMENT', surgeLabel: '⚜️ DIVINE VOW', color: '#fcd34d', blurb: 'A vessel of Radiant Honor trusted by every hiring leader.' },
  JUGGERNAUT: { name: 'WORLD-BREAKER TITAN', crest: '🌋', surgeTitle: 'TITAN CATACLYSM', surgeLabel: '🌋 WORLD BREAKER', color: '#f97316', blurb: 'No gate, queue, or screening wall can withstand your advance.' },
  'IRON MONARCH': { name: 'IMMORTAL IRON MONARCH', crest: '💠', surgeTitle: 'ABSOLUTE IRON BODY', surgeLabel: '💠 IMMORTAL BODY', color: '#e2e8f0', blurb: 'True Monarch of the Iron Body — zero fatigue, infinite endurance.' },
  'RUNE GUARDIAN': { name: 'PRIMORDIAL AEGIS', crest: '🔷', surgeTitle: 'ABSOLUTE WARD', surgeLabel: '🔷 PRIMORDIAL WARD', color: '#818cf8', blurb: 'Impenetrable analytical foresight guarding every stage of your pipeline.' },
  'VANGUARD KNIGHT': { name: 'SOVEREIGN OF THE GRAND CHARGE', crest: '⚡', surgeTitle: 'ROYAL THUNDER CHARGE', surgeLabel: '⚡ GRAND CHARGE', color: '#7dd3fc', blurb: 'First across every finish line with unstoppable streak momentum.' },
  BARD: { name: 'CELESTIAL VIRTUOSO', crest: '🎼', surgeTitle: 'SYMPHONY OF LEGENDS', surgeLabel: '🎼 GRAND OPUS', color: '#f472b6', blurb: 'Your story echoes across entire industries before you even apply.' },
  SUMMONER: { name: 'DIMENSION SOVEREIGN', crest: '🌀', surgeTitle: 'DIMENSIONAL RIFT', surgeLabel: '🌀 RIFT CALL', color: '#a78bfa', blurb: 'Orchestrates multi-company loops and referrals across every plane.' },
  SERAPH: { name: 'RULER OF BRILLIANT LIGHT', crest: '☀️', surgeTitle: 'BRILLIANT LIGHT', surgeLabel: '☀️ BRILLIANT LIGHT', color: '#fef08a', blurb: 'Fragment of Brilliant Light — pure charisma, poise, and leadership.' },
  VALKYRIE: { name: 'QUEEN OF VALHALLA', crest: '🪽', surgeTitle: 'VALHALLA ASCENSION', surgeLabel: '🪽 VALHALLA', color: '#f9a8d4', blurb: 'Leads fearless frontline outreach with luminous executive presence.' },
  DRUID: { name: 'PRIMORDIAL WORLDTREE', crest: '🌳', surgeTitle: 'WORLDTREE BLOOM', surgeLabel: '🌳 WORLDTREE', color: '#34d399', blurb: 'Infinite adaptability thriving across every market and discipline.' },
  DEADEYE: { name: 'PHANTOM GODSHOT', crest: '✴️', surgeTitle: 'ZERO-MISS SINGULARITY', surgeLabel: '✴️ GODSHOT', color: '#67e8f9', blurb: 'One shot, one S-Rank offer — perfection measured to the millimeter.' },
  'BEAST MONARCH': { name: 'SUPREME MONARCH OF FANGS', crest: '🐺', surgeTitle: 'PRIMAL MONARCH ROAR', surgeLabel: '🐺 MONARCH FANG', color: '#f87171', blurb: 'True Monarch of Fangs — apex predator of every competitive hunt.' },
  'TEMPEST ARCHER': { name: 'SOVEREIGN OF THE ETERNAL STORM', crest: '🌩️', surgeTitle: 'SKY-SHATTERING VOLLEY', surgeLabel: '🌩️ ETERNAL STORM', color: '#38bdf8', blurb: 'Rains high-INT precision strikes across every remote frontier.' },
  FALCONER: { name: 'ALL-SEEING SKY EMPEROR', crest: '🦅', surgeTitle: 'EMPEROR HORIZON', surgeLabel: '🦅 SKY EMPEROR', color: '#fbbf24', blurb: 'Spots elite hidden openings and referral paths from miles above.' },
  WARDEN: { name: 'ETERNAL FRONTIER GUARDIAN', crest: '🏔️', surgeTitle: 'IMMORTAL ROOTS', surgeLabel: '🏔️ ETERNAL ROOTS', color: '#4ade80', blurb: 'Outlasts every rival in the toughest multi-round hiring marathons.' },
};

export function getMythicEvolution(hunterClass = '') {
  return MYTHIC_EVOLUTIONS[hunterClass] || null;
}

export const CLASS_EVOLUTIONS = {
  ASSASSIN: [
    { target: 'SHADOW MONARCH', stat: 'INT', label: 'INT · Necromancer Path', blurb: 'High-INT mana mastery unlocks the Shadow Army & ARISE.' },
    { target: 'FROST MONARCH', stat: 'VIT', label: 'VIT · Glacial Path', blurb: 'High-VIT cold composure unlocks the Glacial Legion.' },
    { target: 'SAMURAI', stat: 'AGI', label: 'AGI · Single-Strike Path', blurb: 'High-AGI speed & streak discipline unlocks Blade Ledger.' },
    { target: 'NIGHT REAPER', stat: 'STR', label: 'STR · Scythe Path', blurb: 'High-STR relentless hunting volume unlocks the Reaper Scythe.' },
    { target: 'PHANTOM SPY', stat: 'PER', label: 'PER · Infiltration Path', blurb: 'High-PER referral & recruiter stealth unlocks the Cipher Network.' },
  ],
  MAGE: [
    { target: 'ARTIFICER', stat: 'INT', label: 'INT · Arcane Forge Path', blurb: 'High-INT engineering precision unlocks the Blueprint Vault.' },
    { target: 'ORACLE', stat: 'PER', label: 'PER · Foresight Path', blurb: 'High-PER outreach & intel unlocks the Prophecy Codex.' },
    { target: 'ALCHEMIST', stat: 'VIT', label: 'VIT · Transmutation Path', blurb: 'High-VIT refinement unlocks the Reagent Shelf.' },
    { target: 'BATTLEMAGE', stat: 'STR', label: 'STR · Spellblade Path', blurb: 'High-STR frontline spell velocity unlocks the Rune Arsenal.' },
    { target: 'CHRONOMANCER', stat: 'AGI', label: 'AGI · Temporal Path', blurb: 'High-AGI rapid streak mastery unlocks the Temporal Nexus.' },
  ],
  FIGHTER: [
    { target: 'BERSERKER', stat: 'STR', label: 'STR · Fury Path', blurb: 'High-STR relentless application output unlocks Warpath Bounties.' },
    { target: 'DRAGOON', stat: 'AGI', label: 'AGI · Skyfall Path', blurb: 'High-AGI aerial momentum unlocks Skyward Lances.' },
    { target: 'MONK', stat: 'VIT', label: 'VIT · Stillness Path', blurb: 'High-VIT rejection immunity unlocks Temple Scrolls.' },
    { target: 'SWORD SAINT', stat: 'INT', label: 'INT · Precision Duel Path', blurb: 'High-INT tactical mastery unlocks the Sword Sanctum.' },
    { target: 'GLADIATOR', stat: 'PER', label: 'PER · Arena Legend Path', blurb: 'High-PER magnetic presence unlocks the Arena Hall.' },
  ],
  TANK: [
    { target: 'PALADIN', stat: 'PER', label: 'PER · Sacred Oath Path', blurb: 'High-PER honor & network mastery unlocks Crusade Oaths.' },
    { target: 'JUGGERNAUT', stat: 'STR', label: 'STR · Siege Path', blurb: 'High-STR unstoppable frontline volume unlocks Siege Ledger.' },
    { target: 'IRON MONARCH', stat: 'VIT', label: 'VIT · Iron Body Path', blurb: 'High-VIT immortal defense unlocks Adamant Citadel.' },
    { target: 'RUNE GUARDIAN', stat: 'INT', label: 'INT · Ward Matrix Path', blurb: 'High-INT analytical defense unlocks the Ward Archive.' },
    { target: 'VANGUARD KNIGHT', stat: 'AGI', label: 'AGI · Cavalry Path', blurb: 'High-AGI rapid response streaks unlock the Cavalry Banner.' },
  ],
  HEALER: [
    { target: 'BARD', stat: 'PER', label: 'PER · Charisma Path', blurb: 'High-PER magnetic storytelling unlocks the Ballad Book.' },
    { target: 'SUMMONER', stat: 'INT', label: 'INT · Pact Path', blurb: 'High-INT multi-pipeline synergy unlocks Familiar Pact.' },
    { target: 'SERAPH', stat: 'VIT', label: 'VIT · Radiant Path', blurb: 'High-VIT restorative grace unlocks Halo Sanctum.' },
    { target: 'VALKYRIE', stat: 'STR', label: 'STR · Shieldmaiden Path', blurb: 'High-STR fearless frontline outreach unlocks Valhalla Roster.' },
    { target: 'DRUID', stat: 'AGI', label: 'AGI · Living Wilds Path', blurb: 'High-AGI adaptive versatility unlocks the Grove Circle.' },
  ],
  RANGER: [
    { target: 'DEADEYE', stat: 'AGI', label: 'AGI · Marksman Path', blurb: 'High-AGI surgical sniper precision unlocks Killshot Dossier.' },
    { target: 'BEAST MONARCH', stat: 'STR', label: 'STR · Alpha Pack Path', blurb: 'High-STR primal hunt velocity unlocks the Alpha Pack.' },
    { target: 'TEMPEST ARCHER', stat: 'INT', label: 'INT · Storm Volley Path', blurb: 'High-INT tactical barrage unlocks Storm Quiver.' },
    { target: 'FALCONER', stat: 'PER', label: 'PER · Sky Recon Path', blurb: 'High-PER aerial intel & referrals unlock the Skyward Eyrie.' },
    { target: 'WARDEN', stat: 'VIT', label: 'VIT · Frontier Path', blurb: 'High-VIT unyielding endurance unlocks the Frontier Watch.' },
  ],
};

export const HUNTER_CLASSES = [
  'ASSASSIN',
  'MAGE',
  'FIGHTER',
  'TANK',
  'HEALER',
  'RANGER',
  'BERSERKER',
  'PALADIN',
  'SUMMONER',
  'ARTIFICER',
  'SAMURAI',
  'MONK',
  'BARD',
  'DRAGOON',
  'ALCHEMIST',
  'ORACLE',
  'JUGGERNAUT',
  'IRON MONARCH',
  'SERAPH',
  'DEADEYE',
  'BEAST MONARCH',
  'TEMPEST ARCHER',
  'NIGHT REAPER',
  'PHANTOM SPY',
  'BATTLEMAGE',
  'CHRONOMANCER',
  'SWORD SAINT',
  'GLADIATOR',
  'RUNE GUARDIAN',
  'VANGUARD KNIGHT',
  'VALKYRIE',
  'DRUID',
  'FALCONER',
  'WARDEN',
  'FROST MONARCH',
  'SHADOW MONARCH',
];

export function getBaseClass(hunterClass = 'ASSASSIN') {
  if (BASE_CLASSES.includes(hunterClass)) return hunterClass;
  for (const [base, branches] of Object.entries(CLASS_EVOLUTIONS)) {
    if (branches.some(b => b.target === hunterClass)) return base;
  }
  return 'ASSASSIN';
}

export function isEvolvedClass(hunterClass = 'ASSASSIN') {
  return !BASE_CLASSES.includes(hunterClass) && HUNTER_CLASSES.includes(hunterClass);
}

export function getEvolutionStatus({ hunterClass = 'ASSASSIN', xp = 0, statAlloc = {}, statsMap = null, mythicAscended = false } = {}) {
  const baseClass = getBaseClass(hunterClass);
  const evolved = isEvolvedClass(hunterClass);
  const alloc = normalizeStatAlloc(statAlloc);
  const rawBranches = CLASS_EVOLUTIONS[baseClass] || CLASS_EVOLUTIONS.ASSASSIN;
  const enriched = rawBranches.map(b => {
    const allocValue = alloc[b.stat] || 0;
    const totalValue = statsMap && typeof statsMap[b.stat] === 'number' ? statsMap[b.stat] : allocValue;
    return { ...b, allocValue, totalValue };
  });
  const hasBuildInvested = enriched.some(b => b.allocValue > 0);
  // Strict build winner: highest allocated branch stat (tie-broken by total stat, then order)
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
  const branches = enriched.map((b, idx) => ({
    ...b,
    isMatch: idx === winnerIdx,
    neededPoints: idx === winnerIdx ? 0 : Math.max(1, bestAlloc - b.allocValue + 1),
  }));
  const numericXp = Math.max(0, Number(xp) || 0);
  const currentLevel = xpToLevel(numericXp);
  const xpNeeded = Math.max(0, EVOLUTION_MIN_XP - numericXp);
  const mythicForm = evolved ? getMythicEvolution(hunterClass) : null;
  const mythicXpNeeded = Math.max(0, MYTHIC_MIN_XP - numericXp);
  const isMythic = Boolean(evolved && mythicAscended && mythicForm);
  const mythicReady = Boolean(evolved && !isMythic && mythicXpNeeded === 0 && mythicForm);
  return {
    baseClass,
    currentClass: hunterClass,
    currentLevel,
    isEvolved: evolved,
    minXp: EVOLUTION_MIN_XP,
    minLevel: EVOLUTION_MIN_LEVEL,
    xpNeeded,
    unlocked: xpNeeded === 0,
    mythicMinXp: MYTHIC_MIN_XP,
    mythicMinLevel: MYTHIC_MIN_LEVEL,
    mythicXpNeeded,
    mythicReady,
    isMythic,
    mythicForm,
    hasBuildInvested,
    branches,
    recommendedBranch: branches[winnerIdx],
  };
}

export const CLASS_PROFILES = {
  ASSASSIN: {
    tagline: 'Lethal speed, stealth precision, and surgical ATS targeting.',
    crest: '🗡️',
    color: '#38bdf8',
    tiers: [
      ['Weakest Hunter', 'Awakened in the shadows of the Double Dungeon'],
      ['Back-Alley Scout', 'Silent reconnaissance across live boards'],
      ['Dagger Initiate', 'Precision keyword strikes unlocked'],
      ['Shadow Stalker', 'Solo-clearing instant employer gates'],
      ['Night Blade', 'High-velocity applications without wasted motion'],
      ['Phantom Assassin', 'Master of stealth tailoring & rapid outreach'],
      ['Crimson Ripper', 'Bloodlust precision cutting through ATS filters'],
      ['Silent Executioner', 'Converting Red Gate interviews cleanly'],
      ['Night Guild Leader', 'Commanding elite stealth pipelines'],
      ['S-Rank Shadow Blade', 'Top-tier Assassin feared across every raid'],
      ['National Phantom', 'Unmatched speed & offer-closing lethality'],
      ['Sovereign of Shadows', 'Absolute pinnacle of the Assassin path'],
    ],
    titles: [
      { id: 't1', name: 'Silent Blade', icon: '🗡️' },
      { id: 't2', name: 'First Blood', icon: '🩸' },
      { id: 't3', name: 'Stealth Raider', icon: '◈' },
      { id: 't4', name: 'Phantom Slayer', icon: '⚡' },
      { id: 't5', name: 'Bloodlust Chosen', icon: '👑' },
      { id: 't6', name: 'Shadow Step', icon: '🔥' },
      { id: 't7', name: 'Grand Assassin', icon: '❖' },
    ],
  },
  MAGE: {
    tagline: 'Master of arcane intelligence, ATS alchemy, and high-INT precision.',
    crest: '🔮',
    color: '#818cf8',
    tiers: [
      ['Weakest Hunter', 'First spark of mana awakened'],
      ['Mana Apprentice', 'Reading live employer rune signatures'],
      ['Rune Reader', 'Decoding ATS keywords with arcane focus'],
      ['Spell Weaver', 'Forging tailored résumés with precision'],
      ['Elemental Caster', 'Consistent multi-gate spell velocity'],
      ['High Mage', 'Channeling deep technical mastery'],
      ['Arcane Conjurer', 'Commanding wide-area job discovery'],
      ['Cataclysm Mage', 'Overwhelming Red Gate interview trials'],
      ['Tower Archmage', 'Grand strategist of the career tower'],
      ['S-Rank Archmage', 'S-Rank mana resonance across every board'],
      ['National Sorcerer', 'Ruler-tier arcane mastery & leverage'],
      ['Monarch of Transfiguration', 'Supreme Sovereign of Arcane Mastery'],
    ],
    titles: [
      { id: 't1', name: 'Mana Awakened', icon: '✦' },
      { id: 't2', name: 'Arcane Spark', icon: '🔮' },
      { id: 't3', name: 'Rift Caster', icon: '◈' },
      { id: 't4', name: 'Archmage Slayer', icon: '⚡' },
      { id: 't5', name: 'Astral Chosen', icon: '👑' },
      { id: 't6', name: 'Endless Mana', icon: '🔥' },
      { id: 't7', name: 'Supreme Archmage', icon: '❖' },
    ],
  },
  FIGHTER: {
    tagline: 'Relentless frontline drive, iron discipline, and unstoppable grit.',
    crest: '🥊',
    color: '#f97316',
    tiers: [
      ['Weakest Hunter', 'Stepping into the arena for the first time'],
      ['Street Brawler', 'Testing strength against live gates'],
      ['Iron Fist', 'Locked into relentless daily questing'],
      ['Combat Raider', 'Clearing early employer dungeons solo'],
      ['Berserk Striker', 'High-output daily application momentum'],
      ['Martial Master', 'Battle-hardened résumé & sharp follow-ups'],
      ['Fury Breaker', 'Shattering ATS bottlenecks head-on'],
      ['Red Gate Crusher', 'Dominating high-pressure boss interviews'],
      ['Champion Warlord', 'Commanding multiple active offer loops'],
      ['S-Rank Berserker', 'Unrivaled S-Rank frontline dominance'],
      ['National Champion', 'Nation-class closer with iron composure'],
      ['Monarch of Destruction', 'Unstoppable Sovereign of Pure Power'],
    ],
    titles: [
      { id: 't1', name: 'Brawler Awakened', icon: '🥊' },
      { id: 't2', name: 'First Knockout', icon: '💥' },
      { id: 't3', name: 'Arena Challenger', icon: '◈' },
      { id: 't4', name: 'Titan Breaker', icon: '⚡' },
      { id: 't5', name: "Champion's Crown", icon: '👑' },
      { id: 't6', name: 'Unbreakable Fist', icon: '🔥' },
      { id: 't7', name: 'Warlord Sovereign', icon: '❖' },
    ],
  },
  TANK: {
    tagline: 'Unshakable resilience, rejection immunity, and iron-clad follow-up.',
    crest: '🛡️',
    color: '#10b981',
    tiers: [
      ['Weakest Hunter', 'Raising your shield at the first gate'],
      ['Shield Recruit', 'Holding the line across employer feeds'],
      ['Gate Guard', 'Steady discipline & zero missed follow-ups'],
      ['Iron Defender', 'Absorbing setbacks without losing momentum'],
      ['Steel Vanguard', 'Anchoring consistent weekly quest streaks'],
      ['Heavy Knight', 'Armored portfolio & fortified résumé'],
      ['Aegis Warden', 'Zero-gap pipeline defense & follow-ups'],
      ['Red Gate Bastion', 'Standing firm through tough boss rounds'],
      ['Citadel Master', 'Commanding an impenetrable career fortress'],
      ['S-Rank Juggernaut', 'Indestructible S-Rank raid protector'],
      ['National Colossus', 'Immovable Nation-level titan'],
      ['Monarch of Iron Body', 'Immortal Sovereign of Unbreakable Will'],
    ],
    titles: [
      { id: 't1', name: 'Iron Awakened', icon: '🛡️' },
      { id: 't2', name: 'Shield Bearer', icon: '⚔' },
      { id: 't3', name: 'Vanguard Wall', icon: '◈' },
      { id: 't4', name: 'Juggernaut Slayer', icon: '⚡' },
      { id: 't5', name: 'Bastion Chosen', icon: '👑' },
      { id: 't6', name: 'Immortal Aegis', icon: '🔥' },
      { id: 't7', name: 'Fortress Monarch', icon: '❖' },
    ],
  },
  HEALER: {
    tagline: 'High-PER empathy, network synergy, and radiant outreach mastery.',
    crest: '✨',
    color: '#fbbf24',
    tiers: [
      ['Weakest Hunter', 'First ray of restorative light awakened'],
      ['Novice Medic', 'Supporting your first live job scans'],
      ['Mana Mender', 'Refining résumé gaps into strengths'],
      ['Field Cleric', 'Sustaining calm, steady outreach momentum'],
      ['Sanctuary Priest', 'Trusted communicator across recruiters'],
      ['High Bishop', 'Radiant networking & referral synergy'],
      ['Lifebringer', 'Reviving cold applications with sharp follow-ups'],
      ['Red Gate Savior', 'Turning high-stakes interviews into allies'],
      ['Temple Archon', 'Guiding elite career opportunities'],
      ['S-Rank Saint', 'Rare S-Rank support revered by every Guild'],
      ['National Luminary', 'Shining Nation-level beacon of excellence'],
      ['Ruler of Brilliant Light', 'Ascendant Sovereign of Pure Radiance'],
    ],
    titles: [
      { id: 't1', name: 'Light Awakened', icon: '✨' },
      { id: 't2', name: 'Mercy Touch', icon: '🕊️' },
      { id: 't3', name: 'Sanctuary Keeper', icon: '◈' },
      { id: 't4', name: 'Curse Purifier', icon: '⚡' },
      { id: 't5', name: "Saint's Blessing", icon: '👑' },
      { id: 't6', name: 'Eternal Grace', icon: '🔥' },
      { id: 't7', name: 'Divine Seraph', icon: '❖' },
    ],
  },
  'SHADOW MONARCH': {
    tagline: 'Hidden Necromancer path — ARISE your Shadow Army from cleared gates.',
    crest: '👑',
    color: '#a855f7',
    tiers: [
      ['Weakest Hunter', 'Awakened at the Double Dungeon gate'],
      ['Dungeon Survivor', 'Passed the Cartenon Temple trial'],
      ['System Player', 'Accepted the System · Daily Quests active'],
      ['Instant Gate Clearer', 'Solo-clearing Hapjeong Subway Gates'],
      ['Strike Squad Raider', 'Consistent raid velocity across live boards'],
      ['Shadow Initiate', 'Job Change Quest unlocked · Darkness gathers'],
      ['Necromancer', 'Job Change Quest cleared · Shadows awaken'],
      ['Red Gate Conqueror', 'Converting high-difficulty boss interviews'],
      ['Ahjin Guild Master', 'Commanding elite loops & follow-ups'],
      ['S-Rank Awakened', 'Jeju Island S-Rank Raid tier authority'],
      ['National Level Hunter', 'Ruler-vessel offer strategist'],
      ['Shadow Monarch', 'ARISE — Unstoppable offer-closing Sovereign'],
    ],
    titles: [
      { id: 't1', name: 'Awakened One', icon: '✦' },
      { id: 't2', name: 'First Extraction', icon: '⚔' },
      { id: 't3', name: 'Dungeon Raider', icon: '◈' },
      { id: 't4', name: 'Boss Slayer', icon: '⚡' },
      { id: 't5', name: "Monarch's Chosen", icon: '👑' },
      { id: 't6', name: 'Iron Will', icon: '🔥' },
      { id: 't7', name: 'Shadow Sovereign', icon: '❖' },
    ],
  },
  RANGER: {
    tagline: 'Long-range radar scouting, hawk-eye timing, and pinpoint role sniping.',
    crest: '🏹',
    color: '#22c55e',
    tiers: [
      ['Weakest Hunter', 'Spotting first tracks outside the gate'],
      ['Trail Scout', 'Mapping remote feeds with keen focus'],
      ['Fletched Bowman', 'Zeroing in on exact-fit opportunities'],
      ['Canopy Marksman', 'Fast, accurate hits on fresh openings'],
      ['Wind Strider', 'Sustained long-range raid velocity'],
      ['Falcon Eye', 'Picking off high-priority recruiter leads'],
      ['Gale Sniper', 'Cutting through noise to land interviews'],
      ['Red Gate Tracker', 'Never losing sight of final-stage bosses'],
      ['Wilds Pathfinder', 'Charting elite global remote contracts'],
      ['S-Rank Deadeye', 'Impossible-to-miss S-Rank precision'],
      ['National Marksman', 'Nation-tier sharpshooter of top offers'],
      ['Monarch of the Wilds', 'Apex Sovereign of Vision & Precision'],
    ],
    titles: [
      { id: 't1', name: 'Sharp Sight', icon: '🏹' },
      { id: 't2', name: 'True Shot', icon: '🎯' },
      { id: 't3', name: 'Gale Scout', icon: '◈' },
      { id: 't4', name: 'Apex Sniper', icon: '⚡' },
      { id: 't5', name: 'Horizon Crown', icon: '👑' },
      { id: 't6', name: 'Unbroken Arrow', icon: '🔥' },
      { id: 't7', name: 'Sovereign Eagle', icon: '❖' },
    ],
  },
  BERSERKER: {
    tagline: 'High-STR relentless pursuit, bloodlust stamina, and fearless interview pressure.',
    crest: '🪓',
    color: '#ef4444',
    tiers: [
      ['Weakest Hunter', 'Picking up the battleaxe in the vanguard'],
      ['Rage Initiate', 'Charging into tough job gates headfirst'],
      ['Crimson Cleaver', 'Turning setbacks into extra fuel'],
      ['Frenzy Raider', 'Non-stop daily applications without fatigue'],
      ['Scarred Vanguard', 'Outlasting brutal multi-stage loops'],
      ['Bloodaxe Knight', 'Breaking through stalled pipelines'],
      ['Rampage Warden', 'Turning cold leads into live interviews'],
      ['Red Gate Ravager', 'Overpowering high-difficulty technical panels'],
      ['Warpath Chieftain', 'Commanding fierce offer negotiations'],
      ['S-Rank Ravager', 'Unstoppable S-Rank juggernaut of willpower'],
      ['National Conqueror', 'Feared across every top-tier raid board'],
      ['Monarch of Carnage', 'Relentless Sovereign of Pure Strength'],
    ],
    titles: [
      { id: 't1', name: 'Fury Awakened', icon: '🪓' },
      { id: 't2', name: 'Iron Blood', icon: '🩸' },
      { id: 't3', name: 'Stormbreaker', icon: '◈' },
      { id: 't4', name: 'Colossus Slayer', icon: '⚡' },
      { id: 't5', name: 'Crimson Crown', icon: '👑' },
      { id: 't6', name: 'Undying Rage', icon: '🔥' },
      { id: 't7', name: 'Carnage Sovereign', icon: '❖' },
    ],
  },
  PALADIN: {
    tagline: 'Balanced oathbound leadership, steady VIT endurance, and executive poise.',
    crest: '⚜️',
    color: '#eab308',
    tiers: [
      ['Weakest Hunter', 'Taking the first vow before the gate'],
      ['Squire Sentinel', 'Disciplined preparation on every quest'],
      ['Oath Keeper', 'Honoring every follow-up without fail'],
      ['Templar Knight', 'Steadfast presence in screening rounds'],
      ['Lightbringer', 'Inspiring confidence across hiring panels'],
      ['Vanguard Commander', 'Leading calm, structured interview arcs'],
      ['Crusade Warden', 'Elevating portfolio & résumé polish'],
      ['Red Gate Champion', 'Unshaken under intense panel trials'],
      ['High Justicar', 'Commanding multiple late-stage offers'],
      ['S-Rank Templar', 'Gold-standard S-Rank guild leader'],
      ['National Paragon', 'Respected Nation-level career exemplar'],
      ['Sovereign of Oathlight', 'Radiant Sovereign of Honor & Victory'],
    ],
    titles: [
      { id: 't1', name: 'Oathbound', icon: '⚜️' },
      { id: 't2', name: 'Radiant Vow', icon: '⚔' },
      { id: 't3', name: 'Silver Crusade', icon: '◈' },
      { id: 't4', name: 'Dawn Champion', icon: '⚡' },
      { id: 't5', name: 'Aurelia Crown', icon: '👑' },
      { id: 't6', name: 'Unbroken Oath', icon: '🔥' },
      { id: 't7', name: 'Paragon Sovereign', icon: '❖' },
    ],
  },
  SUMMONER: {
    tagline: 'Spirit-pact networking, wide outreach swarms, and multi-channel synergy.',
    crest: '🐉',
    color: '#14b8a6',
    tiers: [
      ['Weakest Hunter', 'Hearing the first spirit whisper in the rift'],
      ['Pact Apprentice', 'Binding initial recruiter contacts'],
      ['Spirit Caller', 'Coordinating referrals across platforms'],
      ['Beast Tamer', 'Keeping multiple pipelines moving together'],
      ['Rift Conduit', 'Turning network chatter into interviews'],
      ['Familiar Master', 'Running automated outreach cadences'],
      ['Astral Binder', 'Orchestrating warm intros & referrals'],
      ['Red Gate Summoner', 'Bringing overwhelming preparation to bosses'],
      ['Primeval Envoy', 'Backed by a chorus of guild advocates'],
      ['S-Rank Conjurer', 'S-Rank mastery of network & swarm raids'],
      ['National Pactbearer', 'Commanding global connections effortlessly'],
      ['Monarch of Beasts', 'Supreme Sovereign of Allied Spirits'],
    ],
    titles: [
      { id: 't1', name: 'Pact Awakened', icon: '🐉' },
      { id: 't2', name: 'First Familiar', icon: '🪶' },
      { id: 't3', name: 'Swarm Keeper', icon: '◈' },
      { id: 't4', name: 'Leviathan Tamer', icon: '⚡' },
      { id: 't5', name: 'Drake Chosen', icon: '👑' },
      { id: 't6', name: 'Eternal Pact', icon: '🔥' },
      { id: 't7', name: 'Spirit Sovereign', icon: '❖' },
    ],
  },
  ARTIFICER: {
    tagline: 'System crafting, tailored résumé blueprints, and high-precision automation.',
    crest: '⚙️',
    color: '#f59e0b',
    tiers: [
      ['Weakest Hunter', 'Calibrating your first toolset outside the gate'],
      ['Spark Tinker', 'Building modular résumé variants'],
      ['Gearwright', 'Automating outreach templates & follow-ups'],
      ['Rune Machinist', 'Tuning ATS keyword alignment cleanly'],
      ['Clockwork Raider', 'Systematic daily execution with zero waste'],
      ['Forge Master', 'Crafting bespoke applications at scale'],
      ['Tech Alchemist', 'Engineering standout portfolio proofs'],
      ['Red Gate Architect', 'Solving system design bosses with ease'],
      ['Grand Engineer', 'Commanding precision pipelines & analytics'],
      ['S-Rank Artificer', 'Peak S-Rank craftsmanship across every stage'],
      ['National Inventor', 'Revolutionizing every raid you enter'],
      ['Grand Architect', 'Master Sovereign of Systems & Creation'],
    ],
    titles: [
      { id: 't1', name: 'Spark Forged', icon: '⚙️' },
      { id: 't2', name: 'First Blueprint', icon: '📐' },
      { id: 't3', name: 'Chrono Builder', icon: '◈' },
      { id: 't4', name: 'Automaton Slayer', icon: '⚡' },
      { id: 't5', name: 'Masterwork Crown', icon: '👑' },
      { id: 't6', name: 'Overclocked Mind', icon: '🔥' },
      { id: 't7', name: 'Grand Architect', icon: '❖' },
    ],
  },
  'FROST MONARCH': {
    tagline: 'Ice-cold composure under Red Gate pressure, slowing chaos into crisp wins.',
    crest: '❄️',
    color: '#67e8f9',
    tiers: [
      ['Weakest Hunter', 'First frost crystal forming at the gate'],
      ['Rime Seeker', 'Calm focus amidst noisy job boards'],
      ['Glacier Scout', 'Freezing wasted effort · targeting high-fit roles'],
      ['Permafrost Knight', 'Steadfast calm across early screens'],
      ['Blizzard Weaver', 'Steady, chilling precision in every pitch'],
      ['Winter Sovereign', 'Unflappable composure in live coding rounds'],
      ['Absolute Ward', 'Shutting down anxiety & overdue follow-ups'],
      ['Red Gate Cryomancer', 'Freezing out competition in final interviews'],
      ['Glacial Lord', 'Commanding serene leverage at the table'],
      ['S-Rank Cryo Monarch', 'S-Rank authority with zero hesitation'],
      ['National Frost', 'Legendary calm recognized everywhere'],
      ['Monarch of White Flames', 'Absolute Sovereign of the Eternal Winter'],
    ],
    titles: [
      { id: 't1', name: 'Frost Awakened', icon: '❄️' },
      { id: 't2', name: 'Cold Clarity', icon: '💎' },
      { id: 't3', name: 'Glacier Walker', icon: '◈' },
      { id: 't4', name: 'Blizzard Slayer', icon: '⚡' },
      { id: 't5', name: 'Winter Crown', icon: '👑' },
      { id: 't6', name: 'Absolute Zero', icon: '🔥' },
      { id: 't7', name: 'Frost Sovereign', icon: '❖' },
    ],
  },
  SAMURAI: {
    tagline: 'One clean cut: disciplined focus, honed craft, and decisive single-strike applications.',
    crest: '⛩️',
    color: '#f43f5e',
    tiers: [
      ['Weakest Hunter', 'Kneeling at the dojo gate for the first time'],
      ['Wandering Ronin', 'Walking the boards without a banner'],
      ['Bamboo Disciple', 'Daily kata of tailored applications'],
      ['Iaido Initiate', 'Drawing the perfect cover letter in one motion'],
      ['Katana Adept', 'Sharp, deliberate strikes on high-fit roles'],
      ['Bushido Retainer', 'Unwavering honor in every follow-up'],
      ['Crimson Blade', 'Cutting cleanly through screening rounds'],
      ['Red Gate Duelist', 'Calm, single-stroke answers under pressure'],
      ['Daimyo Vanguard', 'Commanding loyal referrals and offers'],
      ['S-Rank Kensei', 'Sword-saint precision across every raid'],
      ['National Shogun', 'Nation-level master of the decisive close'],
      ['Sovereign of the Blade', 'Peerless Sovereign of the Single Strike'],
    ],
    titles: [
      { id: 't1', name: 'Ronin Awakened', icon: '⛩️' },
      { id: 't2', name: 'First Draw', icon: '🗡️' },
      { id: 't3', name: 'Dojo Raider', icon: '◈' },
      { id: 't4', name: 'Oni Cleaver', icon: '⚡' },
      { id: 't5', name: 'Shogun Crown', icon: '👑' },
      { id: 't6', name: 'Unsheathed Will', icon: '🔥' },
      { id: 't7', name: 'Blade Sovereign', icon: '❖' },
    ],
  },
  MONK: {
    tagline: 'Inner calm, rejection immunity, and steady daily rituals that compound into offers.',
    crest: '☯️',
    color: '#fb923c',
    tiers: [
      ['Weakest Hunter', 'First breath of focus at the temple steps'],
      ['Temple Novice', 'Sweeping noise from your job feed'],
      ['Stillwater Acolyte', 'Calm, consistent daily questing'],
      ['Iron Palm', 'Absorbing rejections without breaking stride'],
      ['Flowing Fist', 'Effortless rhythm of apply and follow up'],
      ['Mountain Ascetic', 'Deep preparation before every boss round'],
      ['Chi Master', 'Channeling focus into crisp interviews'],
      ['Red Gate Sage', 'Serene answers in high-pressure panels'],
      ['Abbot of Peaks', 'Guiding a balanced, sustainable pipeline'],
      ['S-Rank Enlightened', 'S-Rank clarity no setback can shake'],
      ['National Grandmaster', 'Nation-level master of steady momentum'],
      ['Sovereign of Inner Peace', 'Transcendent Sovereign of Balance'],
    ],
    titles: [
      { id: 't1', name: 'Mind Awakened', icon: '☯️' },
      { id: 't2', name: 'First Stillness', icon: '🪷' },
      { id: 't3', name: 'Temple Walker', icon: '◈' },
      { id: 't4', name: 'Demon Calmer', icon: '⚡' },
      { id: 't5', name: 'Lotus Crown', icon: '👑' },
      { id: 't6', name: 'Unshaken Spirit', icon: '🔥' },
      { id: 't7', name: 'Balance Sovereign', icon: '❖' },
    ],
  },
  BARD: {
    tagline: 'Silver-tongued storytelling, magnetic personal brand, and charismatic interviews.',
    crest: '🎻',
    color: '#ec4899',
    tiers: [
      ['Weakest Hunter', 'Tuning your voice at the tavern door'],
      ['Street Minstrel', 'Sharing your first story with recruiters'],
      ['Verse Weaver', 'Turning experience into a memorable narrative'],
      ['Lute Skald', 'Crafting cover letters people remember'],
      ['Ballad Raider', 'Charming your way past screening calls'],
      ['Hall Troubadour', 'A personal brand that travels ahead of you'],
      ['Chorus Leader', 'Rallying referrals and warm introductions'],
      ['Red Gate Virtuoso', 'Captivating final-round panels'],
      ['Court Laureate', 'Negotiating offers with poise and charm'],
      ['S-Rank Maestro', 'S-Rank storyteller every guild wants'],
      ['National Bard', 'Nation-level voice of inspiration'],
      ['Sovereign of Song', 'Legendary Sovereign of Story & Charm'],
    ],
    titles: [
      { id: 't1', name: 'Voice Awakened', icon: '🎻' },
      { id: 't2', name: 'First Encore', icon: '🎶' },
      { id: 't3', name: 'Tavern Legend', icon: '◈' },
      { id: 't4', name: 'Siren Breaker', icon: '⚡' },
      { id: 't5', name: 'Laurel Crown', icon: '👑' },
      { id: 't6', name: 'Endless Refrain', icon: '🔥' },
      { id: 't7', name: 'Song Sovereign', icon: '❖' },
    ],
  },
  DRAGOON: {
    tagline: 'High-altitude leaps: bold stretch roles, fast momentum, and aerial career jumps.',
    crest: '🔱',
    color: '#3b82f6',
    tiers: [
      ['Weakest Hunter', 'Gripping the lance at the foot of the gate'],
      ['Lance Cadet', 'Training jumps on entry-level gates'],
      ['Sky Squire', 'Leaping across multiple job boards'],
      ['Wyvern Rider', 'Fast pivots toward stretch opportunities'],
      ['Gale Lancer', 'Momentum that carries across weeks'],
      ['Highwind Knight', 'Diving straight into priority roles'],
      ['Storm Impaler', 'Piercing through stalled pipelines'],
      ['Red Gate Diver', 'Plunging fearlessly into boss interviews'],
      ['Skyfall Commander', 'Leading bold, ambitious career moves'],
      ['S-Rank Dragoon', 'S-Rank aerial mastery over every raid'],
      ['National Skylord', 'Nation-level master of the great leap'],
      ['Sovereign of the Heavens', 'Soaring Sovereign of Ambition'],
    ],
    titles: [
      { id: 't1', name: 'Wings Awakened', icon: '🔱' },
      { id: 't2', name: 'First Leap', icon: '🪽' },
      { id: 't3', name: 'Skyline Raider', icon: '◈' },
      { id: 't4', name: 'Wyrm Piercer', icon: '⚡' },
      { id: 't5', name: 'Azure Crown', icon: '👑' },
      { id: 't6', name: 'Endless Ascent', icon: '🔥' },
      { id: 't7', name: 'Heaven Sovereign', icon: '❖' },
    ],
  },
  ALCHEMIST: {
    tagline: 'Transmuting raw experience into gold: résumé refinement and skill synthesis.',
    crest: '⚗️',
    color: '#84cc16',
    tiers: [
      ['Weakest Hunter', 'Lighting the first flask in a cramped lab'],
      ['Herb Gatherer', 'Collecting raw skills and experiences'],
      ['Flask Apprentice', 'Distilling résumé bullets to their essence'],
      ['Tincture Brewer', 'Mixing keywords into potent applications'],
      ['Elixir Crafter', 'Reliable formulas for every role type'],
      ['Catalyst Adept', 'Accelerating callbacks with refined drafts'],
      ['Philosopher Seeker', 'Synthesizing new skills from old ones'],
      ['Red Gate Transmuter', 'Turning hard interviews into wins'],
      ['Grand Distiller', 'Commanding a lab of tailored variants'],
      ['S-Rank Alchemist', 'S-Rank mastery of résumé transmutation'],
      ['National Magnum Opus', 'Nation-level master of the Great Work'],
      ['Sovereign of Transmutation', 'Golden Sovereign of Refinement'],
    ],
    titles: [
      { id: 't1', name: 'Flask Awakened', icon: '⚗️' },
      { id: 't2', name: 'First Brew', icon: '🧪' },
      { id: 't3', name: 'Reagent Hunter', icon: '◈' },
      { id: 't4', name: 'Chimera Breaker', icon: '⚡' },
      { id: 't5', name: 'Golden Crown', icon: '👑' },
      { id: 't6', name: 'Eternal Elixir', icon: '🔥' },
      { id: 't7', name: 'Opus Sovereign', icon: '❖' },
    ],
  },
  ORACLE: {
    tagline: 'Market foresight, company research, and reading interview questions before they come.',
    crest: '👁️',
    color: '#e879f9',
    tiers: [
      ['Weakest Hunter', 'First flicker of foresight at the gate'],
      ['Omen Reader', 'Spotting fresh openings before others'],
      ['Star Gazer', 'Mapping hiring trends across boards'],
      ['Rune Seer', 'Researching companies with uncanny depth'],
      ['Fate Weaver', 'Choosing gates with the best odds'],
      ['Veil Piercer', 'Predicting interview questions accurately'],
      ['Prophet of Paths', 'Charting a clear long-term career arc'],
      ['Red Gate Visionary', 'Prepared for every boss-round twist'],
      ['High Augur', 'Guiding guilds with market insight'],
      ['S-Rank Oracle', 'S-Rank foresight nothing escapes'],
      ['National Prophet', 'Nation-level voice of career foresight'],
      ['Sovereign of Fate', 'All-seeing Sovereign of Destiny'],
    ],
    titles: [
      { id: 't1', name: 'Sight Awakened', icon: '👁️' },
      { id: 't2', name: 'First Omen', icon: '🔮' },
      { id: 't3', name: 'Star Mapper', icon: '◈' },
      { id: 't4', name: 'Doom Foreseer', icon: '⚡' },
      { id: 't5', name: 'Celestial Crown', icon: '👑' },
      { id: 't6', name: 'Endless Vision', icon: '🔥' },
      { id: 't7', name: 'Fate Sovereign', icon: '❖' },
    ],
  },
  JUGGERNAUT: {
    tagline: 'Unstoppable siege engine — crushing bottlenecks with sheer armored momentum.',
    crest: '🏰',
    color: '#ea580c',
    tiers: [
      ['Weakest Hunter', 'Stepping up to the fortress ramparts'],
      ['Ram Recruit', 'Charging straight into live gates'],
      ['Iron Charger', 'Breaking silence with high-volume discipline'],
      ['Gate Breacher', 'Forcing open stubborn employer pipelines'],
      ['Steel Battering', 'Relentless momentum no rejection slows'],
      ['Siege Captain', 'Dominating application streaks with power'],
      ['Fortress Breaker', 'Smashing through tough screening stages'],
      ['Red Gate Titan', 'Towering presence in boss-round interviews'],
      ['War Engine', 'Commanding multiple active offer sieges'],
      ['S-Rank Juggernaut', 'Indomitable S-Rank armored powerhouse'],
      ['National Titan', 'Nation-level colossus of closing force'],
      ['Sovereign of Siege', 'Unstoppable Sovereign of Armored Might'],
    ],
    titles: [
      { id: 't1', name: 'Siege Awakened', icon: '🏰' },
      { id: 't2', name: 'First Breach', icon: '💥' },
      { id: 't3', name: 'Gate Crusher', icon: '◈' },
      { id: 't4', name: 'Colossus Slayer', icon: '⚡' },
      { id: 't5', name: 'Bastion Crown', icon: '👑' },
      { id: 't6', name: 'Iron Momentum', icon: '🔥' },
      { id: 't7', name: 'Siege Sovereign', icon: '❖' },
    ],
  },
  'IRON MONARCH': {
    tagline: 'Monarch of Iron Body — zero fatigue, impenetrable defense, and unshakable composure.',
    crest: '💎',
    color: '#64748b',
    tiers: [
      ['Weakest Hunter', 'Forging your first layer of iron resolve'],
      ['Steel Disciple', 'Standing firm through early rejections'],
      ['Alloy Warden', 'Zero-miss follow-up shield established'],
      ['Diamond Guard', 'Unflappable calm under tight deadlines'],
      ['Bastion Knight', 'Steadfast weekly streak with zero cracks'],
      ['Titanium Lord', 'Hardened portfolio & ironclad metrics'],
      ['Adamant Vessel', 'Impervious to interview pressure'],
      ['Red Gate Fortress', 'Holding the line through final panels'],
      ['Citadel Sovereign', 'Ruling an unbreakable career stronghold'],
      ['S-Rank Iron Body', 'Peak S-Rank indestructibility'],
      ['National Aegis', 'Nation-level pillar of absolute resilience'],
      ['Monarch of Iron Body', 'Immortal Monarch of the Unbreakable Body'],
    ],
    titles: [
      { id: 't1', name: 'Iron Body', icon: '💎' },
      { id: 't2', name: 'First Bulwark', icon: '🛡️' },
      { id: 't3', name: 'Citadel Keeper', icon: '◈' },
      { id: 't4', name: 'Anvil Breaker', icon: '⚡' },
      { id: 't5', name: 'Adamant Crown', icon: '👑' },
      { id: 't6', name: 'Zero Fatigue', icon: '🔥' },
      { id: 't7', name: 'Iron Sovereign', icon: '❖' },
    ],
  },
  SERAPH: {
    tagline: 'Ascended radiance — turning every interview and network connection into loyal allies.',
    crest: '👼',
    color: '#fde047',
    tiers: [
      ['Weakest Hunter', 'First golden feather of grace awakened'],
      ['Dawn Acolyte', 'Bringing clarity to your job search'],
      ['Radiant Cleric', 'Uplifting outreach that earns replies'],
      ['Winged Envoy', 'Effortless warmth in recruiter conversations'],
      ['Halo Keeper', 'Steady restorative rhythm without burnout'],
      ['Archangel Adept', 'Inspiring confidence across hiring panels'],
      ['Sanctum Light', 'Guiding stalled applications back to life'],
      ['Red Gate Seraph', 'Shining composure in high-stakes interviews'],
      ['Celestial Choir', 'Multiple teams competing for your presence'],
      ['S-Rank Seraph', 'Rare S-Rank radiance admired by every guild'],
      ['National Archangel', 'Nation-level beacon of leadership'],
      ['Ruler of Brilliant Light', 'Ascendant Sovereign of Eternal Radiance'],
    ],
    titles: [
      { id: 't1', name: 'Wings Awakened', icon: '👼' },
      { id: 't2', name: 'First Grace', icon: '✨' },
      { id: 't3', name: 'Dawn Walker', icon: '◈' },
      { id: 't4', name: 'Shadow Purifier', icon: '⚡' },
      { id: 't5', name: 'Halo Crown', icon: '👑' },
      { id: 't6', name: 'Radiant Will', icon: '🔥' },
      { id: 't7', name: 'Seraph Sovereign', icon: '❖' },
    ],
  },
  DEADEYE: {
    tagline: 'One bullet, one offer — ultra-selective AGI sniper precision on S-Rank openings.',
    crest: '🎯',
    color: '#06b6d4',
    tiers: [
      ['Weakest Hunter', 'Zeroing your scope on the first live gate'],
      ['Range Spotter', 'Filtering out noise with cold precision'],
      ['Crosshair Adept', 'Locking onto high-fit remote roles'],
      ['Longshot Scout', 'Landing callbacks from selective boards'],
      ['Marksman Prime', 'Every tailored application hits bullseye'],
      ['Phantom Sniper', 'Surgical accuracy with zero wasted clicks'],
      ['Hawk Sovereign', 'Spotting fresh S-Rank openings minutes in'],
      ['Red Gate Marksman', 'Pinpoint answers under boss-round pressure'],
      ['Ace Sharpshooter', 'Elite interview-to-offer conversion rate'],
      ['S-Rank Deadeye', 'S-Rank marksman who never misses a target'],
      ['National Sniper', 'Nation-level precision across global boards'],
      ['Sovereign of Precision', 'Peerless Sovereign of the Perfect Shot'],
    ],
    titles: [
      { id: 't1', name: 'Scope Awakened', icon: '🎯' },
      { id: 't2', name: 'First Bullseye', icon: '🏹' },
      { id: 't3', name: 'Range Hunter', icon: '◈' },
      { id: 't4', name: 'Headshot Ace', icon: '⚡' },
      { id: 't5', name: 'Eagle Crown', icon: '👑' },
      { id: 't6', name: 'Steady Hand', icon: '🔥' },
      { id: 't7', name: 'Deadeye Sovereign', icon: '❖' },
    ],
  },
  'BEAST MONARCH': {
    tagline: 'Monarch of Fangs — primal STR hunting instincts that overwhelm every competition.',
    crest: '🐺',
    color: '#ef4444',
    tiers: [
      ['Weakest Hunter', 'Catching the scent of your first live gate'],
      ['Pack Tracker', 'Stalking fresh employer feeds relentlessly'],
      ['Dire Hunter', 'Swift, aggressive daily quest bursts'],
      ['Fang Raider', 'Tearing through early application queues'],
      ['Alpha Prowler', 'Unstoppable predatory search velocity'],
      ['Apex Predator', 'Commanding presence across every role'],
      ['Bloodmoon Alpha', 'Dominating competitive interview gauntlets'],
      ['Red Gate Beast', 'Fearless dominance in tough boss rounds'],
      ['Pack Sovereign', 'Leading an unstoppable hunting rhythm'],
      ['S-Rank Alpha', 'Top-of-the-food-chain S-Rank predator'],
      ['National Apex', 'Nation-level primal force of nature'],
      ['Monarch of Fangs', 'Supreme Beast Monarch of the Hunt'],
    ],
    titles: [
      { id: 't1', name: 'Fangs Awakened', icon: '🐺' },
      { id: 't2', name: 'First Hunt', icon: '🐾' },
      { id: 't3', name: 'Alpha Stalker', icon: '◈' },
      { id: 't4', name: 'Apex Slayer', icon: '⚡' },
      { id: 't5', name: 'Fang Crown', icon: '👑' },
      { id: 't6', name: 'Primal Streak', icon: '🔥' },
      { id: 't7', name: 'Beast Sovereign', icon: '❖' },
    ],
  },
  'TEMPEST ARCHER': {
    tagline: 'Storm-charged tactical archery — intelligent multi-vector volleys across tech & AI gates.',
    crest: '⚡',
    color: '#38bdf8',
    tiers: [
      ['Weakest Hunter', 'Drawing your first spark-charged bowstring'],
      ['Gale Scout', 'Reading wind shifts across hiring markets'],
      ['Spark Fletcher', 'Crafting lightning-fast tailored drafts'],
      ['Storm Archer', 'Covering wide ATS boards with accuracy'],
      ['Thunder Volley', 'High-INT multi-role synergy unlocked'],
      ['Cyclone Ranger', 'Rapid follow-up volleys that spark replies'],
      ['Lightning Striker', 'Electrifying technical interview answers'],
      ['Red Gate Tempest', 'Calm eye of the storm in final panels'],
      ['Skyward Marshal', 'Commanding high-velocity global loops'],
      ['S-Rank Tempest', 'S-Rank stormcaller across remote markets'],
      ['National Thunderbolt', 'Nation-level speed & tactical mastery'],
      ['Sovereign of Storms', 'Unmatched Sovereign of the Tempest'],
    ],
    titles: [
      { id: 't1', name: 'Storm Awakened', icon: '⚡' },
      { id: 't2', name: 'First Volley', icon: '🌩️' },
      { id: 't3', name: 'Gale Raider', icon: '◈' },
      { id: 't4', name: 'Thunder Slayer', icon: '💥' },
      { id: 't5', name: 'Tempest Crown', icon: '👑' },
      { id: 't6', name: 'Static Focus', icon: '🔥' },
      { id: 't7', name: 'Storm Sovereign', icon: '❖' },
    ],
  },
  'NIGHT REAPER': {
    tagline: 'Crimson scythe executioner — sweeping entire boards with relentless STR precision.',
    crest: '🩸',
    color: '#e11d48',
    tiers: [
      ['Weakest Hunter', 'Drawing the curved edge at midnight'],
      ['Dusk Harvester', 'Reaping your first wave of open roles'],
      ['Scythe Initiate', 'Swift daily application sweeps'],
      ['Blood Stalker', 'Relentless pursuit of high-fit openings'],
      ['Crimson Sweeper', 'Clearing employer boards with zero hesitation'],
      ['Soul Cutter', 'Cutting clean through crowded applicant pools'],
      ['Eclipse Reaper', 'High-output momentum under tight deadlines'],
      ['Red Gate Executioner', 'Decisive finishes in tough boss interviews'],
      ['Harvester Lord', 'Commanding a sweeping pipeline of offers'],
      ['S-Rank Reaper', 'S-Rank executioner feared across every board'],
      ['National Harvester', 'Nation-level master of decisive closings'],
      ['Sovereign of the Scythe', 'Peerless Sovereign of the Midnight Harvest'],
    ],
    titles: [
      { id: 't1', name: 'Scythe Awakened', icon: '🩸' },
      { id: 't2', name: 'First Harvest', icon: '🌙' },
      { id: 't3', name: 'Midnight Sweeper', icon: '◈' },
      { id: 't4', name: 'Dread Executioner', icon: '⚡' },
      { id: 't5', name: 'Crimson Crown', icon: '👑' },
      { id: 't6', name: 'Relentless Edge', icon: '🔥' },
      { id: 't7', name: 'Reaper Sovereign', icon: '❖' },
    ],
  },
  'PHANTOM SPY': {
    tagline: 'Master of social infiltration — turning recruiter DMs and warm referrals into secret backdoors.',
    crest: '🎭',
    color: '#94a3b8',
    tiers: [
      ['Weakest Hunter', 'Slipping past the outer perimeter'],
      ['Cipher Novice', 'Gathering intel on target companies'],
      ['Whisper Agent', 'Opening quiet conversations with recruiters'],
      ['Mask Operative', 'Tailoring every pitch to the exact insider'],
      ['Double Agent', 'Bypassing cold portals via warm referrals'],
      ['Ghost Handler', 'Orchestrating multiple hidden lead channels'],
      ['Velvet Infiltrator', 'Winning hiring managers before final rounds'],
      ['Red Gate Phantom', 'Unreadable composure in executive panels'],
      ['Spymaster', 'Commanding an elite network of allies'],
      ['S-Rank Phantom', 'S-Rank operative who enters every locked door'],
      ['National Shadow Agent', 'Nation-level master of insider opportunity'],
      ['Sovereign of Secrets', 'Unseen Sovereign of the Hidden Network'],
    ],
    titles: [
      { id: 't1', name: 'Mask Awakened', icon: '🎭' },
      { id: 't2', name: 'First Contact', icon: '🗝️' },
      { id: 't3', name: 'Cipher Agent', icon: '◈' },
      { id: 't4', name: 'Vault Breacher', icon: '⚡' },
      { id: 't5', name: 'Phantom Crown', icon: '👑' },
      { id: 't6', name: 'Ghost Protocol', icon: '🔥' },
      { id: 't7', name: 'Cipher Sovereign', icon: '❖' },
    ],
  },
  BATTLEMAGE: {
    tagline: 'Frontline warcaster — fusing heavy STR output with lethal arcane ATS mastery.',
    crest: '☄️',
    color: '#f97316',
    tiers: [
      ['Weakest Hunter', 'Igniting your first arcane blade'],
      ['Ember Scribe', 'Charging applications with raw momentum'],
      ['Spellblade Novice', 'Balancing high volume with sharp tailoring'],
      ['Flare Caster', 'Blasting through competitive queues'],
      ['War Arcanist', 'Sustained frontline raids across tech boards'],
      ['Starfire Knight', 'Combining technical depth with unstoppable grit'],
      ['Meteor Striker', 'High-impact pitches that demand attention'],
      ['Red Gate Warcaster', 'Overwhelming technical boss interviews'],
      ['Arcane Warmaster', 'Leading simultaneous high-value loops'],
      ['S-Rank Battlemage', 'S-Rank warcaster uniting brains and force'],
      ['National Spellblade', 'Nation-level tempest of steel and mana'],
      ['Sovereign of Starfire', 'Blazing Sovereign of Arcane War'],
    ],
    titles: [
      { id: 't1', name: 'Flame Awakened', icon: '☄️' },
      { id: 't2', name: 'First Impact', icon: '🔥' },
      { id: 't3', name: 'Spellblade Raider', icon: '◈' },
      { id: 't4', name: 'Meteor Slayer', icon: '⚡' },
      { id: 't5', name: 'Starfire Crown', icon: '👑' },
      { id: 't6', name: 'Blazing Drive', icon: '💥' },
      { id: 't7', name: 'Warcaster Sovereign', icon: '❖' },
    ],
  },
  CHRONOMANCER: {
    tagline: 'Master of time & velocity — applying within minutes of posting and never breaking a streak.',
    crest: '⏳',
    color: '#00f0ff',
    tiers: [
      ['Weakest Hunter', 'Hearing the first tick of the System clock'],
      ['Sand Watcher', 'Catching fresh roles the moment they drop'],
      ['Pulse Keeper', 'Building unbroken daily quest streaks'],
      ['Time Weaver', 'Perfect follow-up timing on every role'],
      ['Tempo Mage', 'Outpacing every other applicant by hours'],
      ['Hourglass Adept', 'Zero wasted minutes across the workbench'],
      ['Epoch Walker', 'Compounding momentum week after week'],
      ['Red Gate Chronos', 'Calm mastery of timed technical rounds'],
      ['Aeon Architect', 'Bending interview timelines in your favor'],
      ['S-Rank Chronomancer', 'S-Rank sovereign of speed and timing'],
      ['National Timekeeper', 'Nation-level master of instant execution'],
      ['Sovereign of Eternity', 'Timeless Sovereign of Velocity'],
    ],
    titles: [
      { id: 't1', name: 'Time Awakened', icon: '⏳' },
      { id: 't2', name: 'First Second', icon: '⏱️' },
      { id: 't3', name: 'Streak Keeper', icon: '◈' },
      { id: 't4', name: 'Paradox Slayer', icon: '⚡' },
      { id: 't5', name: 'Aeon Crown', icon: '👑' },
      { id: 't6', name: 'Unbroken Clock', icon: '🔥' },
      { id: 't7', name: 'Chrono Sovereign', icon: '❖' },
    ],
  },
  'SWORD SAINT': {
    tagline: 'Pure tactical mastery — dissecting every role with high-INT discipline and surgical answers.',
    crest: '⚔️',
    color: '#60a5fa',
    tiers: [
      ['Weakest Hunter', 'Holding a wooden practice blade'],
      ['Form Student', 'Studying job descriptions with keen eyes'],
      ['Steel Tactician', 'Turning keywords into crisp bullet points'],
      ['Duelist Prime', 'Outthinking every screening hurdle'],
      ['Blade Strategist', 'High-precision targeting over blind volume'],
      ['Grand Fencer', 'Graceful mastery of system design & QA'],
      ['Sky Cutter', 'Slicing cleanly through technical interviews'],
      ['Red Gate Master', 'Effortless poise in final-round duels'],
      ['Sanctum Elder', 'Revered master of craft and preparation'],
      ['S-Rank Sword Saint', 'S-Rank paragon of disciplined excellence'],
      ['National Blademaster', 'Nation-level peak of skill and intellect'],
      ['Sovereign of the Sanctum', 'Transcendent Sovereign of Pure Craft'],
    ],
    titles: [
      { id: 't1', name: 'Blade Awakened', icon: '⚔️' },
      { id: 't2', name: 'First Parry', icon: '✨' },
      { id: 't3', name: 'Duelist Prime', icon: '◈' },
      { id: 't4', name: 'Master Slayer', icon: '⚡' },
      { id: 't5', name: 'Sanctum Crown', icon: '👑' },
      { id: 't6', name: 'Mind Like Steel', icon: '🔥' },
      { id: 't7', name: 'Saint Sovereign', icon: '❖' },
    ],
  },
  GLADIATOR: {
    tagline: 'Charismatic arena champion — winning over panels, recruiters, and teams with bold energy.',
    crest: '🏟️',
    color: '#fbbf24',
    tiers: [
      ['Weakest Hunter', 'Stepping onto the coliseum sand'],
      ['Pit Challenger', 'Making your presence known to recruiters'],
      ['Arena Contender', 'Confident outreach that sparks conversations'],
      ['Crowd Favorite', 'Memorable interviews that stand out immediately'],
      ['Golden Striker', 'Turning warm networks into fast-track loops'],
      ['Coliseum Vet', 'Thriving under high-visibility panel spotlight'],
      ['Triumph Victor', 'Winning tough negotiations with bold poise'],
      ['Red Gate Champion', 'Roaring through final-round gauntlets'],
      ['Grand Lanista', 'Commanding respect across hiring leaders'],
      ['S-Rank Gladiator', 'Undefeated S-Rank star of every room'],
      ['National Champion', 'Nation-level icon of charisma and grit'],
      ['Sovereign of the Arena', 'Immortal Sovereign of Victory'],
    ],
    titles: [
      { id: 't1', name: 'Arena Awakened', icon: '🏟️' },
      { id: 't2', name: 'First Roar', icon: '🦁' },
      { id: 't3', name: 'Crowd Favorite', icon: '◈' },
      { id: 't4', name: 'Champion Slayer', icon: '⚡' },
      { id: 't5', name: 'Victor Crown', icon: '👑' },
      { id: 't6', name: 'Bold Presence', icon: '🔥' },
      { id: 't7', name: 'Arena Sovereign', icon: '❖' },
    ],
  },
  'RUNE GUARDIAN': {
    tagline: 'Arcane shield strategist — combining deep INT preparation with bulletproof follow-up wards.',
    crest: '🔮',
    color: '#6366f1',
    tiers: [
      ['Weakest Hunter', 'Etching your first defensive sigil'],
      ['Ward Apprentice', 'Organizing applications with analytical rigor'],
      ['Sigil Keeper', 'Zero-error résumé tailoring & checks'],
      ['Glyph Sentinel', 'Mapping ATS patterns like protective runes'],
      ['Barrier Adept', 'Never blindsided by tricky interview questions'],
      ['Runic Warden', 'Fortifying every stage with sharp prep'],
      ['Matrix Keeper', 'Interlocking skills, projects, and proof'],
      ['Red Gate Sentinel', 'Unbreakable calm in deep technical panels'],
      ['Archive Guardian', 'Commanding a master vault of tailored drafts'],
      ['S-Rank Rune Guardian', 'S-Rank master of airtight preparation'],
      ['National Bastion', 'Nation-level strategist with zero blind spots'],
      ['Sovereign of Wards', 'Supreme Sovereign of Arcane Defense'],
    ],
    titles: [
      { id: 't1', name: 'Ward Awakened', icon: '🔮' },
      { id: 't2', name: 'First Sigil', icon: '🛡️' },
      { id: 't3', name: 'Glyph Keeper', icon: '◈' },
      { id: 't4', name: 'Null Breaker', icon: '⚡' },
      { id: 't5', name: 'Matrix Crown', icon: '👑' },
      { id: 't6', name: 'Airtight Logic', icon: '🔥' },
      { id: 't7', name: 'Ward Sovereign', icon: '❖' },
    ],
  },
  'VANGUARD KNIGHT': {
    tagline: 'Swift armored cavalry — first on the scene for fresh openings with unbroken daily streaks.',
    crest: '🏇',
    color: '#38bdf8',
    tiers: [
      ['Weakest Hunter', 'Mounting up at the guild gates'],
      ['Outrider Squire', 'First to spot freshly posted roles'],
      ['Lance Runner', 'Rapid daily submissions with steady rhythm'],
      ['Banner Rider', 'Leading the charge into high-fit openings'],
      ['Steel Lancer', 'Fast follow-ups that keep loops moving'],
      ['Cavalry Captain', 'Consistent streak speed across weeks'],
      ['Storm Charger', 'Sweeping into interviews ahead of the pack'],
      ['Red Gate Cavalier', 'Fearless momentum through rapid-fire rounds'],
      ['Royal Marshal', 'Commanding an elite fast-track pipeline'],
      ['S-Rank Vanguard', 'S-Rank cavalry first across every finish line'],
      ['National Chevalier', 'Nation-level paragon of speed and honor'],
      ['Sovereign of the Charge', 'Unstoppable Sovereign of the Vanguard'],
    ],
    titles: [
      { id: 't1', name: 'Banner Awakened', icon: '🏇' },
      { id: 't2', name: 'First Charge', icon: '🚩' },
      { id: 't3', name: 'Swift Lancer', icon: '◈' },
      { id: 't4', name: 'Line Breaker', icon: '⚡' },
      { id: 't5', name: 'Royal Crown', icon: '👑' },
      { id: 't6', name: 'Relentless Pace', icon: '🔥' },
      { id: 't7', name: 'Vanguard Sovereign', icon: '❖' },
    ],
  },
  VALKYRIE: {
    tagline: 'Fearless shieldmaiden — blending radiant outreach grace with relentless STR frontline action.',
    crest: '⚡',
    color: '#f472b6',
    tiers: [
      ['Weakest Hunter', 'Lifting a shining spear at the dawn gate'],
      ['Winged Initiate', 'Boldly applying & messaging decision makers'],
      ['Shieldmaiden', 'Unstoppable blend of warmth and high output'],
      ['Spear Envoy', 'Turning cold outreach into fast interviews'],
      ['Sky Chooser', 'Relentless daily raids with radiant energy'],
      ['Battle Cleric', 'Lifting team spirit in every conversation'],
      ['Storm Maiden', 'Commanding tough rooms with fierce grace'],
      ['Red Gate Valkyrie', 'Soaring past elite boss-round hurdles'],
      ['Valhalla Captain', 'Multiple teams rallying to recruit you'],
      ['S-Rank Valkyrie', 'S-Rank warrior-envoy of unmatched drive'],
      ['National Shieldmaiden', 'Nation-level legend of courage and grace'],
      ['Sovereign of Valhalla', 'Ascendant Sovereign of Winged Victory'],
    ],
    titles: [
      { id: 't1', name: 'Spear Awakened', icon: '⚡' },
      { id: 't2', name: 'First Descent', icon: '🪽' },
      { id: 't3', name: 'Shieldmaiden', icon: '◈' },
      { id: 't4', name: 'Foe Vanquisher', icon: '💥' },
      { id: 't5', name: 'Valhalla Crown', icon: '👑' },
      { id: 't6', name: 'Fierce Grace', icon: '🔥' },
      { id: 't7', name: 'Valkyrie Sovereign', icon: '❖' },
    ],
  },
  DRUID: {
    tagline: 'Adaptive shapeshifter — morphing résumés swiftly across diverse roles with organic AGI flow.',
    crest: '🌿',
    color: '#10b981',
    tiers: [
      ['Weakest Hunter', 'Planting the first seed in your career grove'],
      ['Grove Novice', 'Adapting quickly to shifting job markets'],
      ['Wild Weaver', 'Tailoring versatile skills for every niche'],
      ['Shape Adept', 'Seamlessly pivoting across remote industries'],
      ['Canopy Runner', 'Fast, sustainable daily application streaks'],
      ['Verdant Sage', 'Growing a thriving ecosystem of leads'],
      ['Primal Shifter', 'Effortless agility in cross-functional panels'],
      ['Red Gate Archdruid', 'Thriving in unpredictable interview formats'],
      ['Elder of Groves', 'Commanding abundant, diverse offer paths'],
      ['S-Rank Archdruid', 'S-Rank master of adaptation and longevity'],
      ['National Worldtree', 'Nation-level force of organic growth'],
      ['Sovereign of the Wilds', 'Eternal Sovereign of Living Adaptation'],
    ],
    titles: [
      { id: 't1', name: 'Grove Awakened', icon: '🌿' },
      { id: 't2', name: 'First Bloom', icon: '🌱' },
      { id: 't3', name: 'Wild Shifter', icon: '◈' },
      { id: 't4', name: 'Blight Purger', icon: '⚡' },
      { id: 't5', name: 'Verdant Crown', icon: '👑' },
      { id: 't6', name: 'Living Rhythm', icon: '🔥' },
      { id: 't7', name: 'Grove Sovereign', icon: '❖' },
    ],
  },
  FALCONER: {
    tagline: 'Sky-high reconnaissance — using eagle-eyed PER networking to uncover hidden referrals first.',
    crest: '🦅',
    color: '#f59e0b',
    tiers: [
      ['Weakest Hunter', 'Releasing your first scout into the sky'],
      ['Eyrie Novice', 'Surveying hiring managers from above'],
      ['Wing Tracker', 'Spotting warm referral links others miss'],
      ['Hawk Handler', 'Direct outreach that lands right on target'],
      ['Sky Sentinel', 'Mapping hidden opportunities across guilds'],
      ['Talon Envoy', 'Building trusted alliances across recruiters'],
      ['Wind Sovereign', 'Soaring past crowded front-door queues'],
      ['Red Gate Falconer', 'Sharp situational awareness in every panel'],
      ['High Eyrie Lord', 'Commanding wide-horizon career intel'],
      ['S-Rank Falconer', 'S-Rank scout with unmatched network sight'],
      ['National Skywatcher', 'Nation-level master of high-altitude intel'],
      ['Sovereign of the Eyrie', 'All-Seeing Sovereign of the Sky'],
    ],
    titles: [
      { id: 't1', name: 'Wings Released', icon: '🦅' },
      { id: 't2', name: 'First Flight', icon: '🪶' },
      { id: 't3', name: 'Sky Scout', icon: '◈' },
      { id: 't4', name: 'Talon Strike', icon: '⚡' },
      { id: 't5', name: 'Eyrie Crown', icon: '👑' },
      { id: 't6', name: 'Hawk Vision', icon: '🔥' },
      { id: 't7', name: 'Falcon Sovereign', icon: '❖' },
    ],
  },
  WARDEN: {
    tagline: 'Frontier survivalist — unshakable VIT stamina built for long, competitive hiring marathons.',
    crest: '🌲',
    color: '#22c55e',
    tiers: [
      ['Weakest Hunter', 'Lighting the watchfire at the border gate'],
      ['Trail Keeper', 'Keeping steady logs with zero burnout'],
      ['Border Scout', 'Outlasting every setback with quiet grit'],
      ['Pine Sentinel', 'Disciplined follow-ups that never drop'],
      ['Wilds Watcher', 'Deep stamina across multi-week pipelines'],
      ['Frontier Ranger', 'Battle-hardened calm in long processes'],
      ['Root Warden', 'Grounded confidence no market dip shakes'],
      ['Red Gate Survivor', 'Enduring multi-round boss gauntlets cleanly'],
      ['Highland Lord', 'Master of sustainable, long-horizon wins'],
      ['S-Rank Warden', 'S-Rank survivor who outlasts every rival'],
      ['National Sentinel', 'Nation-level pillar of tireless endurance'],
      ['Sovereign of the Frontier', 'Unyielding Sovereign of Endurance'],
    ],
    titles: [
      { id: 't1', name: 'Watch Awakened', icon: '🌲' },
      { id: 't2', name: 'First Camp', icon: '🏕️' },
      { id: 't3', name: 'Trail Keeper', icon: '◈' },
      { id: 't4', name: 'Apex Survivor', icon: '⚡' },
      { id: 't5', name: 'Frontier Crown', icon: '👑' },
      { id: 't6', name: 'Iron Roots', icon: '🔥' },
      { id: 't7', name: 'Warden Sovereign', icon: '❖' },
    ],
  },
};

export function getClassRanks(hunterClass = 'SHADOW MONARCH') {
  const profile = CLASS_PROFILES[hunterClass] || CLASS_PROFILES['SHADOW MONARCH'];
  return RANKS.map((r, i) => ({
    ...r,
    slTitle: profile.tiers[i]?.[0] || r.slTitle,
    perk: profile.tiers[i]?.[1] || r.perk,
  }));
}

export const CLASS_ROSTER_PROFILES = {
  ASSASSIN: {
    rosterTitle: 'MARKED CONTRACTS',
    unitPlural: 'ACTIVE TARGETS',
    emptyText: 'No targets marked yet — mark a quest Applied or Interviewing to lock on.',
    offerTiers: ['PRIORITY KILL', 'CONTRACT'],
    interviewTiers: ['HIGH VALUE', 'TARGET'],
    appliedTier: 'MARKED',
    actionLabel: '🗡️ MARK',
    actionTitle: 'Mark high-priority target in your Contracts',
    actionLog: 'Target Marked',
    alertTag: 'SHADOW STEP',
    surgeLabel: '⚔ SHADOW STEP',
    surgeTitle: 'SHADOW STEP',
    surgeSub: 'ASSASSIN OVERDRIVE ACTIVATED · STEALTH RADAR ONLINE',
    accent: 'cyan',
    color: '#38bdf8',
  },
  MAGE: {
    rosterTitle: 'ARCANE GRIMOIRE',
    unitPlural: 'ACTIVE SPELLS',
    emptyText: 'No arcane spells inscribed yet — mark a quest Applied or Interviewing to bind them.',
    offerTiers: ['GRAND RUNE', 'SIGIL'],
    interviewTiers: ['CIRCLE', 'GLYPH'],
    appliedTier: 'RUNE',
    actionLabel: '🔮 INSCRIBE',
    actionTitle: 'Inscribe quest into your Arcane Grimoire',
    actionLog: 'Spell Inscribed',
    alertTag: 'ARCANE RESONANCE',
    surgeLabel: '🔮 OVERCAST',
    surgeTitle: 'OVERCAST',
    surgeSub: 'ARCHMAGE MANA SURGE ACTIVATED · PRECISION GATES ONLINE',
    accent: 'cyan',
    color: '#818cf8',
  },
  FIGHTER: {
    rosterTitle: 'COMBAT ROSTER',
    unitPlural: 'ACTIVE BOUTS',
    emptyText: 'No arena bouts locked yet — mark a quest Applied or Interviewing to enter the ring.',
    offerTiers: ['CHAMPION', 'TITLE BOUT'],
    interviewTiers: ['MAIN EVENT', 'CONTENDER'],
    appliedTier: 'CHALLENGER',
    actionLabel: '🥊 LOCK BOUT',
    actionTitle: 'Promote bout to Champion priority in your Combat Roster',
    actionLog: 'Bout Locked',
    alertTag: 'BERSERK DRIVE',
    surgeLabel: '🔥 OVERDRIVE',
    surgeTitle: 'OVERDRIVE',
    surgeSub: 'FIGHTER BERSERK SURGE ACTIVATED · ALL ARENA GATES ONLINE',
    accent: 'solar',
    color: '#f97316',
  },
  TANK: {
    rosterTitle: 'CITADEL GARRISON',
    unitPlural: 'FORTIFIED GATES',
    emptyText: 'No gates fortified yet — mark a quest Applied or Interviewing to raise your shield.',
    offerTiers: ['BASTION', 'AEGIS'],
    interviewTiers: ['VANGUARD', 'BULWARK'],
    appliedTier: 'SENTINEL',
    actionLabel: '🛡️ FORTIFY',
    actionTitle: 'Fortify gate in your Citadel Garrison',
    actionLog: 'Gate Fortified',
    alertTag: 'IRON AEGIS',
    surgeLabel: '🛡️ BASTION',
    surgeTitle: 'IRON BASTION',
    surgeSub: 'CITADEL AEGIS ACTIVATED · ZERO-GAP FOLLOW-UPS ONLINE',
    accent: 'jade',
    color: '#10b981',
  },
  HEALER: {
    rosterTitle: 'SANCTUARY ALLIES',
    unitPlural: 'ACTIVE BONDS',
    emptyText: 'No sanctuary bonds formed yet — mark a quest Applied or Interviewing to link allies.',
    offerTiers: ['SERAPH', 'BLESSING'],
    interviewTiers: ['ARCHON', 'GUARDIAN'],
    appliedTier: 'ALLY',
    actionLabel: '✨ BLESS',
    actionTitle: 'Bless quest inside your Sanctuary',
    actionLog: 'Quest Blessed',
    alertTag: 'RADIANT LIGHT',
    surgeLabel: '✨ SANCTUARY',
    surgeTitle: 'SANCTUARY',
    surgeSub: 'RADIANT LIGHT ACTIVATED · OUTREACH NETWORK ONLINE',
    accent: 'amber',
    color: '#fbbf24',
  },
  'SHADOW MONARCH': {
    rosterTitle: 'SHADOW ARMY',
    unitPlural: 'ACTIVE SUMMONS',
    emptyText: 'No Shadow Soldiers extracted yet — mark a quest Applied or Interviewing to summon.',
    offerTiers: ['MARSHAL', 'GENERAL'],
    interviewTiers: ['COMMANDER', 'KNIGHT'],
    appliedTier: 'SOLDIER',
    actionLabel: '⚡ ARISE',
    actionTitle: 'Extract Shadow General into your Shadow Army',
    actionLog: 'Shadow Extracted',
    alertTag: 'A R I S E',
    surgeLabel: '⚡ ARISE',
    surgeTitle: 'A R I S E',
    surgeSub: 'SHADOW MONARCH MODE ACTIVATED · ALL GATES ONLINE',
    accent: 'violet',
    color: '#a855f7',
  },
  RANGER: {
    rosterTitle: 'HUNTING LOG',
    unitPlural: 'ACTIVE QUARRIES',
    emptyText: 'No quarries tracked yet — mark a quest Applied or Interviewing to lock sights.',
    offerTiers: ['APEX TROPHY', 'DEADEYE'],
    interviewTiers: ['TRACKED PREY', 'QUARRY'],
    appliedTier: 'SIGHTED',
    actionLabel: '🏹 PINPOINT',
    actionTitle: 'Pinpoint priority quarry in your Hunting Log',
    actionLog: 'Quarry Pinpointed',
    alertTag: 'HAWK EYE',
    surgeLabel: '🏹 SNIPER LOCK',
    surgeTitle: 'SNIPER LOCK',
    surgeSub: 'RANGER HAWK-EYE ACTIVATED · PINPOINT RADAR ONLINE',
    accent: 'emerald',
    color: '#22c55e',
  },
  BERSERKER: {
    rosterTitle: 'WARPATH BOUNTIES',
    unitPlural: 'ACTIVE SKIRMISHES',
    emptyText: 'No warpath bounties claimed yet — mark a quest Applied or Interviewing to charge.',
    offerTiers: ['WARLORD CLAIM', 'TROPHY'],
    interviewTiers: ['BLOOD DUEL', 'RIVAL'],
    appliedTier: 'SKIRMISH',
    actionLabel: '🪓 CLEAVE',
    actionTitle: 'Cleave priority bounty in your Warpath Bounties',
    actionLog: 'Bounty Cleaved',
    alertTag: 'BLOODLUST',
    surgeLabel: '🪓 BLOODLUST',
    surgeTitle: 'BLOODLUST',
    surgeSub: 'BERSERKER FURY ACTIVATED · FULL VANGUARD ONLINE',
    accent: 'crimson',
    color: '#ef4444',
  },
  PALADIN: {
    rosterTitle: 'CRUSADE OATHS',
    unitPlural: 'ACTIVE VOWS',
    emptyText: 'No crusade oaths sworn yet — mark a quest Applied or Interviewing to pledge.',
    offerTiers: ['EXALTED VOW', 'CHALICE'],
    interviewTiers: ['TRIAL BY LIGHT', 'SQUIRE'],
    appliedTier: 'OATH',
    actionLabel: '⚜️ CONSECRATE',
    actionTitle: 'Consecrate high-honor quest in your Crusade Oaths',
    actionLog: 'Oath Consecrated',
    alertTag: 'DIVINE AEGIS',
    surgeLabel: '⚜️ DIVINE AEGIS',
    surgeTitle: 'DIVINE AEGIS',
    surgeSub: 'PALADIN OATHLIGHT ACTIVATED · HONOR GATES ONLINE',
    accent: 'amber',
    color: '#eab308',
  },
  SUMMONER: {
    rosterTitle: 'FAMILIAR PACT',
    unitPlural: 'ACTIVE SPIRITS',
    emptyText: 'No spirit pacts sealed yet — mark a quest Applied or Interviewing to call allies.',
    offerTiers: ['ELDER WYRM', 'SPIRIT LORD'],
    interviewTiers: ['ALPHA BOND', 'FAMILIAR'],
    appliedTier: 'WISP',
    actionLabel: '🐉 BIND PACT',
    actionTitle: 'Bind elite spirit into your Familiar Pact',
    actionLog: 'Spirit Bound',
    alertTag: 'SPIRIT RESONANCE',
    surgeLabel: '🐉 SPIRIT CALL',
    surgeTitle: 'SPIRIT CALL',
    surgeSub: 'SUMMONER RIFT ACTIVATED · ALLIANCE GATES ONLINE',
    accent: 'jade',
    color: '#14b8a6',
  },
  ARTIFICER: {
    rosterTitle: 'BLUEPRINT FORGE',
    unitPlural: 'ACTIVE BUILDS',
    emptyText: 'No blueprints drafted yet — mark a quest Applied or Interviewing to fabricate.',
    offerTiers: ['MASTERWORK', 'PROTOTYPE'],
    interviewTiers: ['CALIBRATED', 'MODULE'],
    appliedTier: 'SCHEMATIC',
    actionLabel: '⚙️ FORGE',
    actionTitle: 'Upgrade quest to Masterwork inside your Blueprint Forge',
    actionLog: 'Blueprint Forged',
    alertTag: 'HYPERCLOCK',
    surgeLabel: '⚙️ HYPERCLOCK',
    surgeTitle: 'HYPERCLOCK',
    surgeSub: 'ARTIFICER FORGE ACTIVATED · PRECISION AUTOMATION ONLINE',
    accent: 'solar',
    color: '#f59e0b',
  },
  'FROST MONARCH': {
    rosterTitle: 'GLACIAL LEGION',
    unitPlural: 'FROST SIGILS',
    emptyText: 'No glacial sigils frozen yet — mark a quest Applied or Interviewing to crystallize.',
    offerTiers: ['ABSOLUTE CORE', 'GLACIER LORD'],
    interviewTiers: ['PERMAFROST', 'RIME GUARD'],
    appliedTier: 'SHARD',
    actionLabel: '❄️ CRYSTALLIZE',
    actionTitle: 'Crystallize key target into your Glacial Legion',
    actionLog: 'Target Crystallized',
    alertTag: 'ABSOLUTE ZERO',
    surgeLabel: '❄️ ABSOLUTE ZERO',
    surgeTitle: 'ABSOLUTE ZERO',
    surgeSub: 'FROST MONARCH DOMAIN ACTIVATED · ICE GATES ONLINE',
    accent: 'ice',
    color: '#67e8f9',
  },
  SAMURAI: {
    rosterTitle: 'BLADE LEDGER',
    unitPlural: 'ACTIVE DUELS',
    emptyText: 'No duels sworn yet — mark a quest Applied or Interviewing to draw your blade.',
    offerTiers: ['SHOGUN SEAL', 'DAIMYO'],
    interviewTiers: ['FINAL DUEL', 'RIVAL BLADE'],
    appliedTier: 'CHALLENGE',
    actionLabel: '⛩️ IAIDO',
    actionTitle: 'Strike a decisive duel into your Blade Ledger',
    actionLog: 'Duel Sealed',
    alertTag: 'ISSEN',
    surgeLabel: '⛩️ ISSEN',
    surgeTitle: 'ISSEN',
    surgeSub: 'SAMURAI FOCUS ACTIVATED · ONE-STRIKE GATES ONLINE',
    accent: 'crimson',
    color: '#f43f5e',
  },
  MONK: {
    rosterTitle: 'TEMPLE SCROLLS',
    unitPlural: 'ACTIVE MANTRAS',
    emptyText: 'No mantras recorded yet — mark a quest Applied or Interviewing to begin the ritual.',
    offerTiers: ['ENLIGHTENED', 'LOTUS'],
    interviewTiers: ['TRIAL OF CALM', 'DISCIPLE'],
    appliedTier: 'MANTRA',
    actionLabel: '☯️ CENTER',
    actionTitle: 'Center a priority quest in your Temple Scrolls',
    actionLog: 'Quest Centered',
    alertTag: 'ZEN STATE',
    surgeLabel: '☯️ ZEN STATE',
    surgeTitle: 'ZEN STATE',
    surgeSub: 'MONK STILLNESS ACTIVATED · BALANCED GATES ONLINE',
    accent: 'solar',
    color: '#fb923c',
  },
  BARD: {
    rosterTitle: 'BALLAD BOOK',
    unitPlural: 'ACTIVE VERSES',
    emptyText: 'No verses written yet — mark a quest Applied or Interviewing to start the song.',
    offerTiers: ['GRAND OPUS', 'ANTHEM'],
    interviewTiers: ['ENCORE', 'CHORUS'],
    appliedTier: 'VERSE',
    actionLabel: '🎻 SERENADE',
    actionTitle: 'Feature a standout quest in your Ballad Book',
    actionLog: 'Verse Featured',
    alertTag: 'CRESCENDO',
    surgeLabel: '🎻 CRESCENDO',
    surgeTitle: 'CRESCENDO',
    surgeSub: 'BARD ANTHEM ACTIVATED · CHARISMA GATES ONLINE',
    accent: 'violet',
    color: '#ec4899',
  },
  DRAGOON: {
    rosterTitle: 'SKYWARD LANCES',
    unitPlural: 'ACTIVE DIVES',
    emptyText: 'No dives launched yet — mark a quest Applied or Interviewing to take flight.',
    offerTiers: ['SKYFALL', 'HIGHWIND'],
    interviewTiers: ['PLUNGE', 'GLIDE'],
    appliedTier: 'LEAP',
    actionLabel: '🔱 JUMP',
    actionTitle: 'Launch a priority dive into your Skyward Lances',
    actionLog: 'Dive Launched',
    alertTag: 'SKYFALL',
    surgeLabel: '🔱 SKYFALL',
    surgeTitle: 'SKYFALL',
    surgeSub: 'DRAGOON ASCENT ACTIVATED · AERIAL GATES ONLINE',
    accent: 'cyan',
    color: '#3b82f6',
  },
  ALCHEMIST: {
    rosterTitle: 'REAGENT SHELF',
    unitPlural: 'ACTIVE BREWS',
    emptyText: 'No brews bubbling yet — mark a quest Applied or Interviewing to start distilling.',
    offerTiers: ['PHILOSOPHER STONE', 'ELIXIR'],
    interviewTiers: ['CATALYST', 'TINCTURE'],
    appliedTier: 'REAGENT',
    actionLabel: '⚗️ TRANSMUTE',
    actionTitle: 'Transmute a promising quest on your Reagent Shelf',
    actionLog: 'Brew Transmuted',
    alertTag: 'GREAT WORK',
    surgeLabel: '⚗️ GREAT WORK',
    surgeTitle: 'GREAT WORK',
    surgeSub: 'ALCHEMIST CRUCIBLE ACTIVATED · GOLDEN GATES ONLINE',
    accent: 'emerald',
    color: '#84cc16',
  },
  ORACLE: {
    rosterTitle: 'PROPHECY CODEX',
    unitPlural: 'ACTIVE VISIONS',
    emptyText: 'No visions foretold yet — mark a quest Applied or Interviewing to read the stars.',
    offerTiers: ['DESTINY', 'PORTENT'],
    interviewTiers: ['REVELATION', 'OMEN'],
    appliedTier: 'GLIMPSE',
    actionLabel: '👁️ FORESEE',
    actionTitle: 'Foretell a key quest in your Prophecy Codex',
    actionLog: 'Vision Foretold',
    alertTag: 'THIRD EYE',
    surgeLabel: '👁️ THIRD EYE',
    surgeTitle: 'THIRD EYE',
    surgeSub: 'ORACLE FORESIGHT ACTIVATED · FATE GATES ONLINE',
    accent: 'violet',
    color: '#e879f9',
  },
  JUGGERNAUT: {
    rosterTitle: 'SIEGE LEDGER',
    unitPlural: 'ACTIVE SIEGES',
    emptyText: 'No sieges underway yet — mark a quest Applied or Interviewing to breach the gate.',
    offerTiers: ['CITADEL CLAIMED', 'BREACH'],
    interviewTiers: ['GATE ASSAULT', 'RAM'],
    appliedTier: 'SIEGE',
    actionLabel: '🏰 BREACH',
    actionTitle: 'Flag a priority siege target in your Siege Ledger',
    actionLog: 'Gate Breached',
    alertTag: 'UNSTOPPABLE',
    surgeLabel: '🏰 UNSTOPPABLE',
    surgeTitle: 'UNSTOPPABLE',
    surgeSub: 'JUGGERNAUT CHARGE ACTIVATED · SIEGE GATES ONLINE',
    accent: 'solar',
    color: '#ea580c',
  },
  'IRON MONARCH': {
    rosterTitle: 'ADAMANT CITADEL',
    unitPlural: 'FORTIFIED POSTS',
    emptyText: 'No posts fortified yet — mark a quest Applied or Interviewing to reinforce your Adamant Citadel.',
    offerTiers: ['ADAMANT SEAL', 'BASTION'],
    interviewTiers: ['IRON TRIAL', 'BULWARK'],
    appliedTier: 'GARRISON',
    actionLabel: '💎 FORTIFY',
    actionTitle: 'Fortify a top role inside your Citadel Garrison',
    actionLog: 'Post Fortified',
    alertTag: 'IRON BODY',
    surgeLabel: '💎 IRON BODY',
    surgeTitle: 'IRON BODY',
    surgeSub: 'IRON MONARCH DEFENSE ACTIVATED · IMPENETRABLE GATES ONLINE',
    accent: 'ice',
    color: '#64748b',
  },
  SERAPH: {
    rosterTitle: 'HALO SANCTUM',
    unitPlural: 'BLESSED QUESTS',
    emptyText: 'No quests blessed yet — mark a quest Applied or Interviewing to light the Sanctum.',
    offerTiers: ['SERAPHIC GRACE', 'HALO'],
    interviewTiers: ['RADIANT CALL', 'BLESSING'],
    appliedTier: 'BEACON',
    actionLabel: '👼 BLESS',
    actionTitle: 'Bless a key opportunity inside your Halo Sanctum',
    actionLog: 'Quest Blessed',
    alertTag: 'DIVINE LIGHT',
    surgeLabel: '👼 DIVINE LIGHT',
    surgeTitle: 'DIVINE LIGHT',
    surgeSub: 'SERAPH RADIANCE ACTIVATED · GOLDEN GATES ONLINE',
    accent: 'amber',
    color: '#fde047',
  },
  DEADEYE: {
    rosterTitle: 'KILLSHOT DOSSIER',
    unitPlural: 'LOCKED TARGETS',
    emptyText: 'No targets zeroed yet — mark a quest Applied or Interviewing to lock crosshairs.',
    offerTiers: ['BULLSEYE', 'KILLSHOT'],
    interviewTiers: ['CROSSHAIR', 'SIGHTLINE'],
    appliedTier: 'ZEROED',
    actionLabel: '🎯 LOCK ON',
    actionTitle: 'Lock crosshairs on a priority target in your Killshot Dossier',
    actionLog: 'Target Zeroed',
    alertTag: 'BULLSEYE',
    surgeLabel: '🎯 BULLSEYE',
    surgeTitle: 'BULLSEYE',
    surgeSub: 'DEADEYE PRECISION ACTIVATED · SNIPER GATES ONLINE',
    accent: 'cyan',
    color: '#06b6d4',
  },
  'BEAST MONARCH': {
    rosterTitle: 'ALPHA PACK',
    unitPlural: 'ACTIVE HUNTS',
    emptyText: 'No hunts claimed yet — mark a quest Applied or Interviewing to expand the Pack.',
    offerTiers: ['APEX CLAIM', 'ALPHA'],
    interviewTiers: ['BLOODMOON', 'PROWL'],
    appliedTier: 'SCENT',
    actionLabel: '🐺 HUNT',
    actionTitle: 'Claim a high-priority quarry for your Alpha Pack',
    actionLog: 'Quarry Claimed',
    alertTag: 'FANG OVERDRIVE',
    surgeLabel: '🐺 FANG OVERDRIVE',
    surgeTitle: 'FANG OVERDRIVE',
    surgeSub: 'BEAST MONARCH INSTINCT ACTIVATED · APEX GATES ONLINE',
    accent: 'crimson',
    color: '#ef4444',
  },
  'TEMPEST ARCHER': {
    rosterTitle: 'STORM QUIVER',
    unitPlural: 'CHARGED VOLLEYS',
    emptyText: 'No volleys charged yet — mark a quest Applied or Interviewing to load your Quiver.',
    offerTiers: ['LIGHTNING STRIKE', 'THUNDERBOLT'],
    interviewTiers: ['GALE SHOT', 'SPARK'],
    appliedTier: 'ARROW',
    actionLabel: '⚡ CHARGE',
    actionTitle: 'Charge a priority shot inside your Storm Quiver',
    actionLog: 'Volley Charged',
    alertTag: 'THUNDER VOLLEY',
    surgeLabel: '⚡ THUNDER VOLLEY',
    surgeTitle: 'THUNDER VOLLEY',
    surgeSub: 'TEMPEST ARCHER VOLLEY ACTIVATED · STORM GATES ONLINE',
    accent: 'emerald',
    color: '#38bdf8',
  },
  'NIGHT REAPER': {
    rosterTitle: 'REAPER SCYTHE',
    unitPlural: 'HARVEST TARGETS',
    emptyText: 'No harvest targets marked yet — mark a quest Applied or Interviewing to swing the scythe.',
    offerTiers: ['SOUL REAPED', 'HARVEST'],
    interviewTiers: ['CRIMSON MARK', 'REAP'],
    appliedTier: 'MARKED',
    actionLabel: '🩸 REAP',
    actionTitle: 'Claim a high-priority target for your Reaper Scythe',
    actionLog: 'Target Reaped',
    alertTag: 'SOUL HARVEST',
    surgeLabel: '🩸 SOUL HARVEST',
    surgeTitle: 'SOUL HARVEST',
    surgeSub: 'NIGHT REAPER HARVEST ACTIVATED · CRIMSON GATES ONLINE',
    accent: 'crimson',
    color: '#e11d48',
  },
  'PHANTOM SPY': {
    rosterTitle: 'CIPHER NETWORK',
    unitPlural: 'COVERT ASSETS',
    emptyText: 'No covert assets logged yet — mark a quest Applied or Interviewing to expand the Cipher Network.',
    offerTiers: ['MASTER KEY', 'EXTRACTION'],
    interviewTiers: ['BACKDOOR', 'BRIEFING'],
    appliedTier: 'ASSET',
    actionLabel: '🎭 DECRYPT',
    actionTitle: 'Log a priority lead inside your Cipher Network',
    actionLog: 'Asset Decrypted',
    alertTag: 'GHOST PROTOCOL',
    surgeLabel: '🎭 GHOST PROTOCOL',
    surgeTitle: 'GHOST PROTOCOL',
    surgeSub: 'PHANTOM SPY PROTOCOL ACTIVATED · COVERT GATES ONLINE',
    accent: 'ice',
    color: '#94a3b8',
  },
  BATTLEMAGE: {
    rosterTitle: 'RUNE ARSENAL',
    unitPlural: 'CHARGED SPELLS',
    emptyText: 'No spells charged yet — mark a quest Applied or Interviewing to arm the Rune Arsenal.',
    offerTiers: ['SUPERNOVA', 'STARFIRE'],
    interviewTiers: ['BLAZE', 'IGNITION'],
    appliedTier: 'SPARK',
    actionLabel: '☄️ IGNITE',
    actionTitle: 'Overcharge a key role inside your Rune Arsenal',
    actionLog: 'Spell Ignited',
    alertTag: 'METEOR STRIKE',
    surgeLabel: '☄️ METEOR STRIKE',
    surgeTitle: 'METEOR STRIKE',
    surgeSub: 'BATTLEMAGE STARFIRE ACTIVATED · BLAZING GATES ONLINE',
    accent: 'solar',
    color: '#f97316',
  },
  CHRONOMANCER: {
    rosterTitle: 'TEMPORAL NEXUS',
    unitPlural: 'TIMELINE LOCKS',
    emptyText: 'No timelines locked yet — mark a quest Applied or Interviewing to anchor the Temporal Nexus.',
    offerTiers: ['ETERNITY SEAL', 'EPOCH'],
    interviewTiers: ['TIME WARP', 'PULSE'],
    appliedTier: 'ANCHOR',
    actionLabel: '⏳ FREEZE',
    actionTitle: 'Lock a priority timeline inside your Temporal Nexus',
    actionLog: 'Timeline Anchored',
    alertTag: 'TIME STOP',
    surgeLabel: '⏳ TIME STOP',
    surgeTitle: 'TIME STOP',
    surgeSub: 'CHRONOMANCER DOMAIN ACTIVATED · INSTANT GATES ONLINE',
    accent: 'cyan',
    color: '#00f0ff',
  },
  'SWORD SAINT': {
    rosterTitle: 'SWORD SANCTUM',
    unitPlural: 'HONORED DUELS',
    emptyText: 'No duels recorded yet — mark a quest Applied or Interviewing to enter the Sword Sanctum.',
    offerTiers: ['HEAVENLY CUT', 'VICTORY'],
    interviewTiers: ['GRAND DUEL', 'BOUT'],
    appliedTier: 'STANCE',
    actionLabel: '⚔️ HONE',
    actionTitle: 'Hone a top target inside your Sword Sanctum',
    actionLog: 'Blade Honed',
    alertTag: 'HEAVENLY SLASH',
    surgeLabel: '⚔️ HEAVENLY SLASH',
    surgeTitle: 'HEAVENLY SLASH',
    surgeSub: 'SWORD SAINT FOCUS ACTIVATED · PRECISION GATES ONLINE',
    accent: 'emerald',
    color: '#60a5fa',
  },
  GLADIATOR: {
    rosterTitle: 'ARENA HALL',
    unitPlural: 'ACTIVE BOUTS',
    emptyText: 'No bouts scheduled yet — mark a quest Applied or Interviewing to step into the Arena Hall.',
    offerTiers: ['GRAND VICTOR', 'LAUREL'],
    interviewTiers: ['MAIN EVENT', 'CLASH'],
    appliedTier: 'BOUT',
    actionLabel: '🏟️ ROAR',
    actionTitle: 'Spotlight a flagship bout in your Arena Hall',
    actionLog: 'Crowd Rallied',
    alertTag: 'CHAMPION ROAR',
    surgeLabel: '🏟️ CHAMPION ROAR',
    surgeTitle: 'CHAMPION ROAR',
    surgeSub: 'GLADIATOR TRIUMPH ACTIVATED · COLISEUM GATES ONLINE',
    accent: 'amber',
    color: '#fbbf24',
  },
  'RUNE GUARDIAN': {
    rosterTitle: 'WARD ARCHIVE',
    unitPlural: 'SEALED WARDS',
    emptyText: 'No wards sealed yet — mark a quest Applied or Interviewing to fortify the Ward Archive.',
    offerTiers: ['AEGIS CROWN', 'CITADEL'],
    interviewTiers: ['RUNE LOCK', 'BARRIER'],
    appliedTier: 'WARD',
    actionLabel: '🔮 SEAL',
    actionTitle: 'Seal a priority role inside your Ward Archive',
    actionLog: 'Ward Sealed',
    alertTag: 'AEGIS MATRIX',
    surgeLabel: '🔮 AEGIS MATRIX',
    surgeTitle: 'AEGIS MATRIX',
    surgeSub: 'RUNE GUARDIAN MATRIX ACTIVATED · FORTIFIED GATES ONLINE',
    accent: 'violet',
    color: '#6366f1',
  },
  'VANGUARD KNIGHT': {
    rosterTitle: 'CAVALRY BANNER',
    unitPlural: 'ACTIVE CHARGES',
    emptyText: 'No charges launched yet — mark a quest Applied or Interviewing to raise the Cavalry Banner.',
    offerTiers: ['ROYAL TRIUMPH', 'BANNER'],
    interviewTiers: ['JOUST', 'GALLOP'],
    appliedTier: 'RIDE',
    actionLabel: '🏇 RALLY',
    actionTitle: 'Rally a flagship charge under your Cavalry Banner',
    actionLog: 'Banner Raised',
    alertTag: 'ROYAL CHARGE',
    surgeLabel: '🏇 ROYAL CHARGE',
    surgeTitle: 'ROYAL CHARGE',
    surgeSub: 'VANGUARD CAVALRY ACTIVATED · HIGH-SPEED GATES ONLINE',
    accent: 'cyan',
    color: '#38bdf8',
  },
  VALKYRIE: {
    rosterTitle: 'VALHALLA ROSTER',
    unitPlural: 'CHOSEN QUESTS',
    emptyText: 'No quests chosen yet — mark a quest Applied or Interviewing to claim your Valhalla Roster.',
    offerTiers: ['VALHALLA SEAL', 'GLORY'],
    interviewTiers: ['SHIELD CALL', 'ASCENT'],
    appliedTier: 'VOW',
    actionLabel: '⚡ CLAIM',
    actionTitle: 'Claim a glorious role for your Valhalla Roster',
    actionLog: 'Quest Claimed',
    alertTag: 'VALKYRIE DESCENT',
    surgeLabel: '⚡ VALKYRIE DESCENT',
    surgeTitle: 'VALKYRIE DESCENT',
    surgeSub: 'VALKYRIE RADIANCE ACTIVATED · GLORIOUS GATES ONLINE',
    accent: 'violet',
    color: '#f472b6',
  },
  DRUID: {
    rosterTitle: 'GROVE CIRCLE',
    unitPlural: 'BLOOMING LEADS',
    emptyText: 'No leads blooming yet — mark a quest Applied or Interviewing to cultivate the Grove Circle.',
    offerTiers: ['WORLDTREE', 'HARVEST'],
    interviewTiers: ['FULL BLOOM', 'SPROUT'],
    appliedTier: 'SEED',
    actionLabel: '🌿 NURTURE',
    actionTitle: 'Nurture a priority lead inside your Grove Circle',
    actionLog: 'Lead Nurtured',
    alertTag: 'WILD BLOOM',
    surgeLabel: '🌿 WILD BLOOM',
    surgeTitle: 'WILD BLOOM',
    surgeSub: 'DRUID GROVE ACTIVATED · LIVING GATES ONLINE',
    accent: 'jade',
    color: '#10b981',
  },
  FALCONER: {
    rosterTitle: 'SKYWARD EYRIE',
    unitPlural: 'SPOTTED LEADS',
    emptyText: 'No leads spotted yet — mark a quest Applied or Interviewing to send your scout from the Eyrie.',
    offerTiers: ['APEX SWOOP', 'TALON'],
    interviewTiers: ['HIGH SIGHT', 'GLIDE'],
    appliedTier: 'SCOUT',
    actionLabel: '🦅 SWOOP',
    actionTitle: 'Mark a high-altitude target in your Skyward Eyrie',
    actionLog: 'Target Spotted',
    alertTag: 'HAWK EYE',
    surgeLabel: '🦅 HAWK EYE',
    surgeTitle: 'HAWK EYE',
    surgeSub: 'FALCONER VISION ACTIVATED · RECON GATES ONLINE',
    accent: 'amber',
    color: '#f59e0b',
  },
  WARDEN: {
    rosterTitle: 'FRONTIER WATCH',
    unitPlural: 'ACTIVE PATROLS',
    emptyText: 'No patrols active yet — mark a quest Applied or Interviewing to anchor your Frontier Watch.',
    offerTiers: ['BORDER CLAIM', 'KEEP'],
    interviewTiers: ['WATCHFIRE', 'PATROL'],
    appliedTier: 'POST',
    actionLabel: '🌲 ANCHOR',
    actionTitle: 'Anchor a long-horizon role on your Frontier Watch',
    actionLog: 'Post Anchored',
    alertTag: 'IRON ROOTS',
    surgeLabel: '🌲 IRON ROOTS',
    surgeTitle: 'IRON ROOTS',
    surgeSub: 'WARDEN STAMINA ACTIVATED · ENDURANCE GATES ONLINE',
    accent: 'jade',
    color: '#22c55e',
  },
};

export function getClassRosterMeta(hunterClass = 'ASSASSIN') {
  return CLASS_ROSTER_PROFILES[hunterClass] || CLASS_ROSTER_PROFILES.ASSASSIN;
}

export function getClassTitles(hunterClass = 'SHADOW MONARCH', { entriesCount = 0, appliedCount = 0, interviewCount = 0, offerCount = 0, streakDays = 0 } = {}) {
  const profile = CLASS_PROFILES[hunterClass] || CLASS_PROFILES['SHADOW MONARCH'];
  const conds = [
    { unlocked: entriesCount >= 1, req: 'Track 1+ quest' },
    { unlocked: appliedCount >= 1, req: 'Apply to 1+ quest' },
    { unlocked: appliedCount >= 5, req: 'Apply to 5+ quests' },
    { unlocked: interviewCount >= 1, req: 'Unlock 1+ Interview' },
    { unlocked: offerCount >= 1, req: 'Earn 1+ Offer' },
    { unlocked: streakDays >= 3, req: '3-day active streak' },
    { unlocked: appliedCount >= 10, req: 'Apply to 10+ quests' },
  ];
  return profile.titles.map((t, i) => ({ ...t, ...conds[i] }));
}

export const RANKS = [
  { name: 'Rookie', slTitle: 'Weakest Hunter', grade: 'E', minXp: 0, badge: '🧭', color: '#64748b', perk: 'Awakened at the Double Dungeon gate', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>' },
  { name: 'Scout', slTitle: 'Dungeon Survivor', grade: 'E+', minXp: 150, badge: '📡', color: '#38bdf8', perk: 'Passed the Cartenon Temple trial', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>' },
  { name: 'Tracker', slTitle: 'System Player', grade: 'D', minXp: 360, badge: '🎯', color: '#22d3ee', perk: 'Accepted the System · Daily Quests active', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>' },
  { name: 'Pathfinder', slTitle: 'Instant Gate Clearer', grade: 'D+', minXp: 650, badge: '🗺️', color: '#06b6d4', perk: 'Solo-clearing Hapjeong Subway Gates', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>' },
  { name: 'Hunter', slTitle: 'Strike Squad Raider', grade: 'C', minXp: 1050, badge: '🏹', color: '#10b981', perk: 'Consistent raid velocity across live boards', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>' },
  { name: 'Ranger', slTitle: 'Assassin Class', grade: 'B', minXp: 1600, badge: '🛡️', color: '#84cc16', perk: 'Precision ATS daggers & lethal outreach', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' },
  { name: 'Striker', slTitle: 'Necromancer', grade: 'B+', minXp: 2300, badge: '⚡', color: '#a855f7', perk: 'Job Change Quest cleared · Shadows awaken', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' },
  { name: 'Specialist', slTitle: 'Red Gate Conqueror', grade: 'A', minXp: 3200, badge: '⭐', color: '#f97316', perk: 'Converting high-difficulty boss interviews', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
  { name: 'Vanguard', slTitle: 'Guild Master', grade: 'A+', minXp: 4400, badge: '💎', color: '#8b5cf6', perk: 'Ahjin Guild discipline & elite follow-ups', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 21 2 9 6 3"/><line x1="2" y1="9" x2="22" y2="9"/></svg>' },
  { name: 'Commander', slTitle: 'S-Rank Awakened', grade: 'S', minXp: 6000, badge: '⚔️', color: '#ec4899', perk: 'Jeju Island S-Rank Raid tier authority', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>' },
  { name: 'Grandmaster', slTitle: 'National Level Hunter', grade: 'NAT', minXp: 8400, badge: '👑', color: '#fbbf24', perk: 'Ruler-vessel offer strategist', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z"/><path d="M5 20h14"/></svg>' },
  { name: 'Apex Legend', slTitle: 'Shadow Monarch', grade: 'MON', minXp: 12000, badge: '👑', color: '#c084fc', perk: 'ARISE — Unstoppable offer-closing Sovereign', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 15 8l6-3-2.5 11h-13L3 5l6 3 3-6Z"/><path d="M5.5 20h13"/><polygon points="12,10 14,13 12,16 10,13" fill="currentColor" stroke="none"/></svg>' },
];

/** Bespoke Solo Leveling SVG Class Crest (reacts to Base Class, LV.20 Evolution & LV.50 Strongest Mythic Form). */
export function getClassCrestSvg({ baseClass = 'ASSASSIN', hunterClass = 'ASSASSIN', evolved = false, mythic = false } = {}) {
  const base = BASE_CLASSES.includes(baseClass) ? baseClass : getBaseClass(hunterClass);
  const outerRing = mythic
    ? '<polygon points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" fill="none" stroke="currentColor" stroke-width="1.8" opacity="0.9"/><polygon points="32,8 52,19.5 52,44.5 32,56 12,44.5 12,19.5" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3" opacity="0.65"/><path d="M23 11 27 16 32 9 37 16 41 11 39 19H25Z" fill="currentColor" opacity="0.95"/>'
    : evolved
      ? '<polygon points="32,4 56,18 56,46 32,60 8,46 8,18" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.8"/><circle cx="32" cy="32" r="23" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" opacity="0.5"/>'
      : '<polygon points="32,5 55,18.5 55,45.5 32,59 9,45.5 9,18.5" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.55"/>';

  const coreByBase = {
    // Crossed Kasaka's Fangs (twin curved assassin daggers)
    ASSASSIN: '<path d="M19 45 43 19l3 3-20 23-4 2-3-2Z" fill="currentColor" opacity="0.95"/><path d="M45 45 21 19l-3 3 20 23 4 2 3-2Z" fill="currentColor" opacity="0.72"/><polygon points="32,27 36,32 32,37 28,32" fill="#ffffff"/>',
    // Arcane Hexagram & Mana Star
    MAGE: '<polygon points="32,16 45,39 19,39" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="32,48 45,25 19,25" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="32" cy="32" r="4.5" fill="#ffffff"/>',
    // Crossed Greatswords & Vanguard Crest
    FIGHTER: '<path d="M18 46 44 18M44 18l-6 1M44 18l-1 6M46 46 20 18M20 18l6 1M20 18l1 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M22 40 28 46M42 40 36 46" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="32" r="3.5" fill="#ffffff"/>',
    // Citadel Aegis Tower Shield with Runic Core
    TANK: '<path d="M32 16 46 21v11c0 8.5-6 14.5-14 17-8-2.5-14-8.5-14-17V21l14-5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2.2"/><path d="M32 22v19M24 30h16" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>',
    // Radiant Winged Sanctuary Halo & Staff
    HEALER: '<path d="M32 18v28M23 28h18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M17 31c4-6 9-8 15-8s11 2 15 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="32" cy="28" r="4" fill="#ffffff"/>',
    // Sovereign Longbow & Target Crosshair
    RANGER: '<circle cx="32" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M32 15v8M32 41v8M15 32h8M41 32h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><polygon points="32,27 37,32 32,37 27,32" fill="#ffffff"/>',
  };

  // Special Shadow Monarch Sovereign Sigil (Crown + Shadow Eye + Twin Fangs)
  const core = hunterClass === 'SHADOW MONARCH'
    ? '<path d="M20 44 32 18l12 26-12-6-12 6Z" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><path d="M21 31c4-4 18-4 22 0-4 4-18 4-22 0Z" fill="#ffffff" opacity="0.95"/><circle cx="32" cy="31" r="2.6" fill="#030712"/>'
    : (coreByBase[base] || coreByBase.ASSASSIN);

  return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${outerRing}${core}</svg>`;
}

export function computeStreakDays(dates, todayStr) {
  const valid = new Set(dates.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d || '')));
  if (!valid.size) return 0;

  const base = todayStr ? new Date(todayStr + 'T00:00:00Z') : new Date();
  const iso = d => d.toISOString().slice(0, 10);

  let cursor = new Date(base);
  if (!valid.has(iso(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (!valid.has(iso(cursor))) return 0;
  }

  let streak = 0;
  while (valid.has(iso(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function computeWeeklyGoalAndStreak({ entries = [], outreach = [], weeklyGoal = 15, now = Date.now(), todayStr = '' }) {
  const effectiveToday = /^\d{4}-\d{2}-\d{2}$/.test(todayStr) ? todayStr : new Date(now).toISOString().slice(0, 10);
  const weekStartDate = new Date(`${effectiveToday}T00:00:00Z`);
  weekStartDate.setUTCDate(weekStartDate.getUTCDate() - 6);
  const weekAgoStr = weekStartDate.toISOString().slice(0, 10);

  const appliedDates = entries
    .filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status) && e.appliedAt)
    .map(e => e.appliedAt);
  const outreachDates = outreach.map(o => o.date).filter(Boolean);

  const allDates = [...appliedDates, ...outreachDates];
  const thisWeekCount = allDates.filter(d => d >= weekAgoStr && d <= effectiveToday).length;
  const goal = Math.max(1, Number(weeklyGoal) || 15);
  const goalPct = Math.min(100, Math.round((thisWeekCount / goal) * 100));
  const streakDays = computeStreakDays(allDates, effectiveToday);

  return { thisWeekCount, weeklyGoal: goal, goalPct, streakDays };
}

export const STAT_KEYS = ['STR', 'AGI', 'INT', 'PER', 'VIT'];

export const STAT_META = {
  STR: {
    name: 'Strength · Raid Power',
    source: 'Applied quests',
    shortPerk: '+Applied XP',
    describe: alloc => `+${(alloc * 0.5).toFixed(1).replace(/\.0$/, '')}% Applied Quest XP bonus`,
    nextHint: alloc => `Next +5% tier at +${Math.ceil((alloc + 1) / 10) * 10} alloc`,
  },
  AGI: {
    name: 'Agility · Streak Velocity',
    source: 'Daily streak',
    shortPerk: '+Streak XP',
    describe: alloc => `+${Math.floor(alloc / 8)} bonus XP per active streak day`,
    nextHint: alloc => `Next +1 XP/day at +${Math.floor(alloc / 8) * 8 + 8} alloc`,
  },
  INT: {
    name: 'Intelligence · Boss Precision',
    source: 'Interview rate',
    shortPerk: '+Boss XP',
    describe: alloc => `+${Math.floor(alloc / 6)} bonus XP per Interview quest`,
    nextHint: alloc => `Next +1 XP/boss at +${Math.floor(alloc / 6) * 6 + 6} alloc`,
  },
  PER: {
    name: 'Perception · Outreach Intel',
    source: 'Outreach logs',
    shortPerk: '+Outreach XP',
    describe: alloc => `+${Math.floor(alloc / 6)} bonus XP per Outreach action`,
    nextHint: alloc => `Next +1 XP/log at +${Math.floor(alloc / 6) * 6 + 6} alloc`,
  },
  VIT: {
    name: 'Vitality · Iron Endurance',
    source: 'Total tracked',
    shortPerk: 'HP Shield',
    describe: alloc => `Shields ${Math.floor(alloc / 3)} overdue alert(s) · ${Math.max(4, 9 - Math.floor(alloc / 2))}% Fatigue/action`,
    nextHint: alloc => `Next HP Shield at +${Math.floor(alloc / 3) * 3 + 3} alloc`,
  },
};

export const CLASS_STAT_BUILDS = {
  ASSASSIN: ['AGI', 'PER', 'STR', 'INT', 'VIT'],
  MAGE: ['INT', 'PER', 'VIT', 'AGI', 'STR'],
  FIGHTER: ['STR', 'VIT', 'AGI', 'PER', 'INT'],
  TANK: ['VIT', 'STR', 'PER', 'AGI', 'INT'],
  HEALER: ['PER', 'VIT', 'INT', 'AGI', 'STR'],
  RANGER: ['AGI', 'PER', 'INT', 'STR', 'VIT'],
  BERSERKER: ['STR', 'VIT', 'AGI', 'INT', 'PER'],
  PALADIN: ['VIT', 'PER', 'STR', 'INT', 'AGI'],
  SUMMONER: ['PER', 'INT', 'AGI', 'VIT', 'STR'],
  ARTIFICER: ['INT', 'AGI', 'PER', 'VIT', 'STR'],
  SAMURAI: ['STR', 'AGI', 'INT', 'VIT', 'PER'],
  MONK: ['VIT', 'AGI', 'INT', 'PER', 'STR'],
  BARD: ['PER', 'INT', 'AGI', 'VIT', 'STR'],
  DRAGOON: ['AGI', 'STR', 'VIT', 'PER', 'INT'],
  ALCHEMIST: ['INT', 'VIT', 'PER', 'AGI', 'STR'],
  ORACLE: ['INT', 'PER', 'AGI', 'VIT', 'STR'],
  JUGGERNAUT: ['STR', 'VIT', 'PER', 'AGI', 'INT'],
  'IRON MONARCH': ['VIT', 'STR', 'PER', 'INT', 'AGI'],
  SERAPH: ['VIT', 'PER', 'INT', 'AGI', 'STR'],
  DEADEYE: ['AGI', 'PER', 'INT', 'STR', 'VIT'],
  'BEAST MONARCH': ['STR', 'AGI', 'VIT', 'PER', 'INT'],
  'TEMPEST ARCHER': ['INT', 'AGI', 'PER', 'STR', 'VIT'],
  'NIGHT REAPER': ['STR', 'AGI', 'INT', 'PER', 'VIT'],
  'PHANTOM SPY': ['PER', 'AGI', 'INT', 'VIT', 'STR'],
  BATTLEMAGE: ['STR', 'INT', 'AGI', 'VIT', 'PER'],
  CHRONOMANCER: ['AGI', 'INT', 'PER', 'VIT', 'STR'],
  'SWORD SAINT': ['INT', 'STR', 'AGI', 'VIT', 'PER'],
  GLADIATOR: ['PER', 'STR', 'AGI', 'VIT', 'INT'],
  'RUNE GUARDIAN': ['INT', 'VIT', 'PER', 'STR', 'AGI'],
  'VANGUARD KNIGHT': ['AGI', 'VIT', 'STR', 'PER', 'INT'],
  VALKYRIE: ['STR', 'PER', 'VIT', 'AGI', 'INT'],
  DRUID: ['AGI', 'VIT', 'PER', 'INT', 'STR'],
  FALCONER: ['PER', 'AGI', 'INT', 'STR', 'VIT'],
  WARDEN: ['VIT', 'AGI', 'STR', 'PER', 'INT'],
  'FROST MONARCH': ['INT', 'VIT', 'PER', 'STR', 'AGI'],
  'SHADOW MONARCH': ['INT', 'STR', 'AGI', 'PER', 'VIT'],
};

export function normalizeStatAlloc(raw = {}, maxPerStat = 100) {
  const cap = Math.max(1, Math.min(100, Math.floor(Number(maxPerStat) || 100)));
  const out = { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 };
  if (!raw || typeof raw !== 'object') return out;
  for (const k of STAT_KEYS) {
    out[k] = Math.max(0, Math.min(cap, Math.floor(Number(raw[k]) || 0)));
  }
  return out;
}

export function computeStatBonuses(statAlloc = {}) {
  const s = normalizeStatAlloc(statAlloc);
  return {
    appliedXpMult: s.STR * 0.005,
    streakXpPerDay: Math.floor(s.AGI / 8),
    interviewXpBonus: Math.floor(s.INT / 6),
    outreachXpBonus: Math.floor(s.PER / 6),
    hpShield: Math.floor(s.VIT / 3),
    fatiguePerAction: Math.max(4, 9 - Math.floor(s.VIT / 2)),
  };
}

export function allocateClassBuild(hunterClass = 'ASSASSIN', availPts = 0, currentAlloc = {}, maxPerStat = 100) {
  const cap = Math.max(1, Math.min(100, Math.floor(Number(maxPerStat) || 100)));
  const out = normalizeStatAlloc(currentAlloc, cap);
  let left = Math.max(0, Math.floor(Number(availPts) || 0));
  const order = CLASS_STAT_BUILDS[hunterClass] || CLASS_STAT_BUILDS.ASSASSIN;
  const weights = [3, 2, 2, 1, 1];
  let safety = 0;
  while (left > 0 && safety < 500) {
    safety += 1;
    let progressed = false;
    for (let i = 0; i < order.length && left > 0; i++) {
      const k = order[i];
      const take = Math.min(left, weights[i], Math.max(0, cap - out[k]));
      if (take > 0) {
        out[k] += take;
        left -= take;
        progressed = true;
      }
    }
    if (!progressed) break;
  }
  return out;
}

export function computeRankProgress({ entries = [], outreach = [], streakDays = 0, statAlloc = null, bonusXp = 0 }) {
  const applied = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
  const interviews = entries.filter(e => e.status === 'Interviewing').length;
  const offers = entries.filter(e => e.status === 'Offer').length;
  const outreachCount = outreach.length;
  const totalInterviews = interviews + offers;

  const baseXp = applied * 2 + outreachCount * 3 + interviews * 8 + offers * 20 + streakDays * 1;
  const statBonuses = computeStatBonuses(statAlloc);
  const statBonusXp =
    Math.round(applied * 2 * statBonuses.appliedXpMult) +
    streakDays * statBonuses.streakXpPerDay +
    totalInterviews * statBonuses.interviewXpBonus +
    outreachCount * statBonuses.outreachXpBonus;
  const extraXp = Math.max(0, Math.floor(Number(bonusXp) || 0));
  const xp = baseXp + statBonusXp + extraXp;

  let currentIdx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) currentIdx = i;
  }
  const rank = RANKS[currentIdx];
  const nextRank = RANKS[currentIdx + 1] || null;
  const pct = nextRank
    ? Math.min(100, Math.round(((xp - rank.minXp) / (nextRank.minXp - rank.minXp)) * 100))
    : 100;
  const remainingXp = nextRank ? Math.max(0, nextRank.minXp - xp) : 0;

  return {
    xp,
    baseXp,
    statBonusXp,
    statBonuses,
    rank,
    nextRank,
    pct,
    remainingXp,
    stats: { applied, interviews, offers, outreachCount, streakDays },
  };
}

export function buildOutreachTemplates(contactName = '[Name]', company = '[Company]', role = '[Role]') {
  const who = contactName || '[Name]';
  const co = company || '[Company]';
  const r = role || '[Role]';
  return [
    {
      label: 'Cold LinkedIn DM',
      text: `Hi ${who} — I saw ${co} is hiring for ${r} and just submitted my application. My background aligns closely with the workflow & quality targets. Would love to connect if you're open to a quick look!`,
    },
    {
      label: 'Referral Request',
      text: `Hi ${who}, hope you're doing well! I'm applying for ${r} at ${co} and noticed your work there. If you're comfortable, I'd really appreciate a quick referral or any tips on what the team values most.`,
    },
    {
      label: 'Hiring Manager Note',
      text: `Hi ${who},\n\nI recently applied for the ${r} opening at ${co}. With hands-on experience delivering high-accuracy work under tight SLAs, I'd welcome a brief chat about how I can help your team.\n\nBest regards,\n[Your Name]`,
    },
  ];
}

export function getApplicationProgressStage(entry) {
  if (!entry || typeof entry !== 'object') return '';
  if (entry.status === 'Offer' || entry.status === 'Interviewing' || entry.status === 'Applied') {
    return entry.status;
  }
  return entry.appliedAt ? 'Applied' : '';
}

/**
 * Deterministic, privacy-safe 5-character Hunter Registry ID tag (e.g. "7F3A9")
 * derived from an account/user ID so duplicate Hunter names are always distinguishable
 * on Rankings and Admin views without exposing emails or raw database IDs.
 */
export function formatPublicHunterId(rawId) {
  const src = `gatework-hunter-id:${String(rawId || 'guest').trim()}`;
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < src.length; i++) {
    const code = src.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= code + i * 31;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  h1 ^= h1 >>> 16;
  h2 ^= h2 >>> 13;
  let tag = '';
  let mix = (h1 ^ (h2 << 1)) >>> 0;
  for (let k = 0; k < 5; k++) {
    const idx = ((mix >>> (k * 5)) ^ ((h2 >>> (k * 3)) & 31)) & 31;
    tag += alphabet[idx];
  }
  return tag;
}
