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
  'FROST MONARCH',
  'SHADOW MONARCH',
];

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
    surgeLabel: '🗡️ SHADOW STEP',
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
  { name: 'Scout', slTitle: 'Dungeon Survivor', grade: 'E+', minXp: 30, badge: '📡', color: '#38bdf8', perk: 'Passed the Cartenon Temple trial', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>' },
  { name: 'Tracker', slTitle: 'System Player', grade: 'D', minXp: 75, badge: '🎯', color: '#22d3ee', perk: 'Accepted the System · Daily Quests active', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>' },
  { name: 'Pathfinder', slTitle: 'Instant Gate Clearer', grade: 'D+', minXp: 140, badge: '🗺️', color: '#06b6d4', perk: 'Solo-clearing Hapjeong Subway Gates', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>' },
  { name: 'Hunter', slTitle: 'Strike Squad Raider', grade: 'C', minXp: 230, badge: '🏹', color: '#10b981', perk: 'Consistent raid velocity across live boards', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>' },
  { name: 'Ranger', slTitle: 'Assassin Class', grade: 'B', minXp: 350, badge: '🛡️', color: '#84cc16', perk: 'Precision ATS daggers & lethal outreach', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' },
  { name: 'Striker', slTitle: 'Necromancer', grade: 'B+', minXp: 500, badge: '⚡', color: '#a855f7', perk: 'Job Change Quest cleared · Shadows awaken', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' },
  { name: 'Specialist', slTitle: 'Red Gate Conqueror', grade: 'A', minXp: 700, badge: '⭐', color: '#f97316', perk: 'Converting high-difficulty boss interviews', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
  { name: 'Vanguard', slTitle: 'Guild Master', grade: 'A+', minXp: 950, badge: '💎', color: '#8b5cf6', perk: 'Ahjin Guild discipline & elite follow-ups', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 21 2 9 6 3"/><line x1="2" y1="9" x2="22" y2="9"/></svg>' },
  { name: 'Commander', slTitle: 'S-Rank Awakened', grade: 'S', minXp: 1300, badge: '⚔️', color: '#ec4899', perk: 'Jeju Island S-Rank Raid tier authority', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>' },
  { name: 'Grandmaster', slTitle: 'National Level Hunter', grade: 'NAT', minXp: 1800, badge: '👑', color: '#fbbf24', perk: 'Ruler-vessel offer strategist', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z"/><path d="M5 20h14"/></svg>' },
  { name: 'Apex Legend', slTitle: 'Shadow Monarch', grade: 'MON', minXp: 2500, badge: '🏆', color: '#c084fc', perk: 'ARISE — Unstoppable offer-closing Sovereign', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>' },
];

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
    describe: alloc => `+${alloc * 2}% Applied Quest XP bonus`,
    nextHint: alloc => `Next +10% tier at +${Math.ceil((alloc + 1) / 5) * 5} alloc`,
  },
  AGI: {
    name: 'Agility · Streak Velocity',
    source: 'Daily streak',
    shortPerk: '+Streak XP',
    describe: alloc => `+${Math.floor(alloc / 3)} bonus XP per active streak day`,
    nextHint: alloc => `Next +1 XP/day at +${Math.floor(alloc / 3) * 3 + 3} alloc`,
  },
  INT: {
    name: 'Intelligence · Boss Precision',
    source: 'Interview rate',
    shortPerk: '+Boss XP',
    describe: alloc => `+${Math.floor(alloc / 3) * 2} bonus XP per Interview quest`,
    nextHint: alloc => `Next +2 XP/boss at +${Math.floor(alloc / 3) * 3 + 3} alloc`,
  },
  PER: {
    name: 'Perception · Outreach Intel',
    source: 'Outreach logs',
    shortPerk: '+Outreach XP',
    describe: alloc => `+${Math.floor(alloc / 3) * 2} bonus XP per Outreach action`,
    nextHint: alloc => `Next +2 XP/log at +${Math.floor(alloc / 3) * 3 + 3} alloc`,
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
  'FROST MONARCH': ['INT', 'VIT', 'PER', 'STR', 'AGI'],
  'SHADOW MONARCH': ['INT', 'STR', 'AGI', 'PER', 'VIT'],
};

export function normalizeStatAlloc(raw = {}) {
  const out = { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 };
  if (!raw || typeof raw !== 'object') return out;
  for (const k of STAT_KEYS) {
    out[k] = Math.max(0, Math.min(99, Math.floor(Number(raw[k]) || 0)));
  }
  return out;
}

export function computeStatBonuses(statAlloc = {}) {
  const s = normalizeStatAlloc(statAlloc);
  return {
    appliedXpMult: s.STR * 0.02,
    streakXpPerDay: Math.floor(s.AGI / 3),
    interviewXpBonus: Math.floor(s.INT / 3) * 2,
    outreachXpBonus: Math.floor(s.PER / 3) * 2,
    hpShield: Math.floor(s.VIT / 3),
    fatiguePerAction: Math.max(4, 9 - Math.floor(s.VIT / 2)),
  };
}

export function allocateClassBuild(hunterClass = 'ASSASSIN', availPts = 0, currentAlloc = {}) {
  const out = normalizeStatAlloc(currentAlloc);
  let left = Math.max(0, Math.floor(Number(availPts) || 0));
  const order = CLASS_STAT_BUILDS[hunterClass] || CLASS_STAT_BUILDS.ASSASSIN;
  const weights = [3, 2, 2, 1, 1];
  let safety = 0;
  while (left > 0 && safety < 500) {
    safety += 1;
    let progressed = false;
    for (let i = 0; i < order.length && left > 0; i++) {
      const k = order[i];
      const take = Math.min(left, weights[i], 99 - out[k]);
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

export function computeRankProgress({ entries = [], outreach = [], streakDays = 0, statAlloc = null }) {
  const applied = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
  const interviews = entries.filter(e => e.status === 'Interviewing').length;
  const offers = entries.filter(e => e.status === 'Offer').length;
  const outreachCount = outreach.length;
  const totalInterviews = interviews + offers;

  const baseXp = applied * 10 + outreachCount * 15 + interviews * 30 + offers * 50 + streakDays * 5;
  const statBonuses = computeStatBonuses(statAlloc);
  const statBonusXp =
    Math.round(applied * 10 * statBonuses.appliedXpMult) +
    streakDays * statBonuses.streakXpPerDay +
    totalInterviews * statBonuses.interviewXpBonus +
    outreachCount * statBonuses.outreachXpBonus;
  const xp = baseXp + statBonusXp;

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
