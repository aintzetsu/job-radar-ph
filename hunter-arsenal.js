/**
 * GATEWORK — Class-Restricted Gear, Active Skills, Mana Crystal Orb,
 * Dungeon Keys & Jeju Island Weekly Raid Engine (hunter-arsenal.js)
 */

import { getBaseClass, isShadowMonarchClass } from './gamify.js';

/**
 * #2 Equippable Weapons, Armor & Accessories.
 * STRICT CLASS RESTRICTION: Every weapon & armor specifies `allowedBases`.
 * A class CANNOT equip weapons/armor not suitable for its Base Class family.
 */
export const GEAR_CATALOG = [
  // ===== ASSASSIN WEAPONS (Daggers ONLY) =====
  { id: 'wpn-kasaka', slot: 'weapon', allowedBases: ['ASSASSIN'], tier: 'B-RANK', name: "Kasaka's Venom Fang", icon: '🗡️', price: 950, color: '#38bdf8', xpPct: 8, goldPct: 10, fatiguePct: 0, power: 180, desc: 'Assassins only. Poison-etched fang dagger granting +8% XP & +10% Gold.' },
  { id: 'wpn-baruka', slot: 'weapon', allowedBases: ['ASSASSIN'], tier: 'A-RANK', name: "Baruka's Tanto", icon: '❄️', price: 2200, color: '#7dd3fc', xpPct: 14, goldPct: 18, fatiguePct: 8, power: 360, desc: 'Assassins only. Ice-elf assassin blade granting +14% XP, +18% Gold & -8% Fatigue.' },
  { id: 'wpn-kamish', slot: 'weapon', allowedBases: ['ASSASSIN'], tier: 'MYTHIC', name: "Kamish's Wrath", icon: '🐉', price: 6200, color: '#c084fc', xpPct: 24, goldPct: 30, fatiguePct: 15, power: 720, desc: 'Assassins only. Twin dragon-tooth daggers forged from Humanity’s Greatest Calamity.' },

  // ===== MAGE WEAPONS (Staves / Orbs ONLY) =====
  { id: 'wpn-avarice', slot: 'weapon', allowedBases: ['MAGE'], tier: 'B-RANK', name: 'Orb of Avarice', icon: '🔮', price: 950, color: '#e879f9', xpPct: 10, goldPct: 12, fatiguePct: 0, power: 185, desc: 'Mages only. Doubles arcane resonance: +10% XP & +12% Gold.' },
  { id: 'wpn-tusk', slot: 'weapon', allowedBases: ['MAGE'], tier: 'A-RANK', name: "Tusk's Crimson Staff", icon: '🔥', price: 2200, color: '#f97316', xpPct: 16, goldPct: 16, fatiguePct: 8, power: 370, desc: 'Mages only. High Orc Shaman focus amplifying ATS alchemy (+16% XP, +16% Gold).' },
  { id: 'wpn-grimoire', slot: 'weapon', allowedBases: ['MAGE'], tier: 'MYTHIC', name: "Architect's Astral Grimoire", icon: '📘', price: 6200, color: '#38bdf8', xpPct: 26, goldPct: 28, fatiguePct: 15, power: 730, desc: 'Mages only. Primordial System codex bending every hiring rubric to your will.' },

  // ===== FIGHTER WEAPONS (Greatswords / Gauntlets ONLY) =====
  { id: 'wpn-knightkiller', slot: 'weapon', allowedBases: ['FIGHTER'], tier: 'B-RANK', name: 'Knight Killer Blade', icon: '⚔️', price: 950, color: '#ef4444', xpPct: 10, goldPct: 10, fatiguePct: 5, power: 190, desc: 'Fighters only. Heavy armor-piercing edge built for high-volume raids.' },
  { id: 'wpn-baran', slot: 'weapon', allowedBases: ['FIGHTER'], tier: 'A-RANK', name: "Demon King's Longsword", icon: '⚡', price: 2200, color: '#60a5fa', xpPct: 16, goldPct: 18, fatiguePct: 10, power: 380, desc: 'Fighters only. Storm-lightning blade of Demon King Baran (+16% XP, +18% Gold).' },
  { id: 'wpn-antares', slot: 'weapon', allowedBases: ['FIGHTER'], tier: 'MYTHIC', name: "Antares' Dragon Fangblade", icon: '🔥', price: 6200, color: '#f43f5e', xpPct: 25, goldPct: 30, fatiguePct: 15, power: 740, desc: 'Fighters only. Molten sovereign greatsword shattering every S-Rank gate.' },

  // ===== TANK WEAPONS (Shields / Bulwarks ONLY) =====
  { id: 'wpn-ironshield', slot: 'weapon', allowedBases: ['TANK'], tier: 'B-RANK', name: "Iron's Tower Shield", icon: '🛡️', price: 950, color: '#94a3b8', xpPct: 8, goldPct: 10, fatiguePct: 12, power: 180, desc: 'Tanks only. Heavy vanguard tower shield cutting daily Fatigue by 12%.' },
  { id: 'wpn-bulwark', slot: 'weapon', allowedBases: ['TANK'], tier: 'A-RANK', name: 'High Orc Citadel Bulwark', icon: '🏰', price: 2200, color: '#f59e0b', xpPct: 14, goldPct: 16, fatiguePct: 18, power: 365, desc: 'Tanks only. Impenetrable fortress shield granting +14% XP & -18% Fatigue.' },
  { id: 'wpn-aegis', slot: 'weapon', allowedBases: ['TANK'], tier: 'MYTHIC', name: 'Aegis of the Iron Body', icon: '💠', price: 6200, color: '#e2e8f0', xpPct: 22, goldPct: 26, fatiguePct: 28, power: 725, desc: 'Tanks only. Immortal Monarch bulwark — near-zero burnout on marathon hunts.' },

  // ===== HEALER WEAPONS (Sacred Staves / Censers ONLY) =====
  { id: 'wpn-censer', slot: 'weapon', allowedBases: ['HEALER'], tier: 'B-RANK', name: 'Sanctuary Censer', icon: '✨', price: 950, color: '#fde047', xpPct: 10, goldPct: 12, fatiguePct: 8, power: 180, desc: 'Healers only. Soothing golden censer boosting outreach Gold & XP.' },
  { id: 'wpn-seraphstaff', slot: 'weapon', allowedBases: ['HEALER'], tier: 'A-RANK', name: 'Seraphic Halo Staff', icon: '👼', price: 2200, color: '#f472b6', xpPct: 15, goldPct: 20, fatiguePct: 12, power: 365, desc: 'Healers only. Radiant staff elevating networking resonance (+20% Gold).' },
  { id: 'wpn-chalice', slot: 'weapon', allowedBases: ['HEALER'], tier: 'MYTHIC', name: 'Chalice of Brilliant Light', icon: '☀️', price: 6200, color: '#fef08a', xpPct: 24, goldPct: 32, fatiguePct: 20, power: 730, desc: 'Healers only. Sacred Ruler relic overflowing with charisma & recovery.' },

  // ===== RANGER WEAPONS (Bows / Greatbows ONLY) =====
  { id: 'wpn-recurve', slot: 'weapon', allowedBases: ['RANGER'], tier: 'B-RANK', name: 'Shadowstrike Recurve', icon: '🏹', price: 950, color: '#22d3ee', xpPct: 10, goldPct: 10, fatiguePct: 5, power: 185, desc: 'Rangers only. Precision carbon bow engineered for S-Rank role sniping.' },
  { id: 'wpn-tempestbow', slot: 'weapon', allowedBases: ['RANGER'], tier: 'A-RANK', name: 'Tempest Piercer Longbow', icon: '⚡', price: 2200, color: '#38bdf8', xpPct: 16, goldPct: 18, fatiguePct: 8, power: 375, desc: 'Rangers only. Lightning-strung longbow accelerating precision volleys.' },
  { id: 'wpn-beastbow', slot: 'weapon', allowedBases: ['RANGER'], tier: 'MYTHIC', name: "Beast King's Greatbow", icon: '🐺', price: 6200, color: '#f87171', xpPct: 24, goldPct: 30, fatiguePct: 14, power: 735, desc: 'Rangers only. Apex Monarch greatbow with zero-miss S-Rank tracking.' },

  // ===== CLASS-RESTRICTED ARMOR (1 Signature Set per Base Class) =====
  { id: 'arm-shadowcloak', slot: 'armor', allowedBases: ['ASSASSIN'], tier: 'A-RANK', name: 'Shadow Stalker Cloak', icon: '🧥', price: 1650, color: '#a855f7', xpPct: 8, goldPct: 10, fatiguePct: 12, power: 260, desc: 'Assassins only. Weightless nightweave cloak (+8% XP, -12% Fatigue).' },
  { id: 'arm-astralrobe', slot: 'armor', allowedBases: ['MAGE'], tier: 'A-RANK', name: 'Archmage Astral Robe', icon: '👘', price: 1650, color: '#38bdf8', xpPct: 10, goldPct: 8, fatiguePct: 12, power: 260, desc: 'Mages only. Runic mantle amplifying spellcraft (+10% XP, -12% Fatigue).' },
  { id: 'arm-warplate', slot: 'armor', allowedBases: ['FIGHTER'], tier: 'A-RANK', name: 'Red Knight Battleplate', icon: '🥋', price: 1650, color: '#ef4444', xpPct: 8, goldPct: 12, fatiguePct: 10, power: 265, desc: 'Fighters only. Blood-Red Commander Igris battleplate (+12% Gold).' },
  { id: 'arm-citadelplate', slot: 'armor', allowedBases: ['TANK'], tier: 'A-RANK', name: 'Iron Body Citadel Armor', icon: '🛡️', price: 1650, color: '#cbd5e1', xpPct: 6, goldPct: 8, fatiguePct: 22, power: 270, desc: 'Tanks only. Heavy fortress plate slashing daily Fatigue by 22%.' },
  { id: 'arm-seraphrobe', slot: 'armor', allowedBases: ['HEALER'], tier: 'A-RANK', name: 'Seraphic Sanctuary Vestments', icon: '🕊️', price: 1650, color: '#fde047', xpPct: 8, goldPct: 14, fatiguePct: 14, power: 260, desc: 'Healers only. Luminous vestments (+14% Gold, -14% Fatigue).' },
  { id: 'arm-rangercoat', slot: 'armor', allowedBases: ['RANGER'], tier: 'A-RANK', name: 'Frontier Phantom Coat', icon: '🦺', price: 1650, color: '#34d399', xpPct: 9, goldPct: 11, fatiguePct: 12, power: 260, desc: 'Rangers only. Weatherproof scout trench (+9% XP, +11% Gold).' },

  // ===== UNIVERSAL MONARCH RELICS (Accessory Slot — All Classes) =====
  { id: 'acc-igrishelm', slot: 'accessory', allowedBases: ['ASSASSIN', 'MAGE', 'FIGHTER', 'TANK', 'HEALER', 'RANGER'], tier: 'S-RANK', name: "Red Knight's Helmet", icon: '⛑️', price: 2600, color: '#f43f5e', xpPct: 10, goldPct: 10, fatiguePct: 8, power: 300, desc: 'All classes. Igris’s prized crimson helm (+10% XP, +10% Gold).' },
  { id: 'acc-demonring', slot: 'accessory', allowedBases: ['ASSASSIN', 'MAGE', 'FIGHTER', 'TANK', 'HEALER', 'RANGER'], tier: 'S-RANK', name: "Demon King's Ring", icon: '💍', price: 3400, color: '#fbbf24', xpPct: 12, goldPct: 16, fatiguePct: 6, power: 350, desc: 'All classes. Demon Castle trophy granting +12% XP & +16% Gold.' },
  { id: 'acc-blackheart', slot: 'accessory', allowedBases: ['ASSASSIN', 'MAGE', 'FIGHTER', 'TANK', 'HEALER', 'RANGER'], tier: 'MYTHIC', name: "Ashborn's Black Heart", icon: '🖤', price: 5400, color: '#c084fc', xpPct: 20, goldPct: 20, fatiguePct: 15, power: 600, desc: 'All classes. Vast sovereign mana core (+20% XP, +20% Gold, -15% Fatigue).' },
];

export const GEAR_BY_ID = Object.fromEntries(GEAR_CATALOG.map(g => [g.id, g]));

/** Strict class-compatibility check: prevents equipping weapons/armor unsuitable for the player's class family. */
export function canEquipGear(itemOrId, hunterClass = 'ASSASSIN') {
  const item = typeof itemOrId === 'string' ? GEAR_BY_ID[itemOrId] : itemOrId;
  if (!item) return { ok: false, reason: 'Unknown item.' };
  const base = getBaseClass(hunterClass);
  if (!item.allowedBases.includes(base)) {
    return {
      ok: false,
      reason: `Class restricted: only ${item.allowedBases.join(' / ')} can equip ${item.name} (your Base Class is ${base}).`,
    };
  }
  return { ok: true, item };
}

/** Auto-strip any equipped gear that no longer matches the player's Base Class. */
export function sanitizeEquippedGear(equipped = {}, hunterClass = 'ASSASSIN') {
  const out = { weapon: '', armor: '', accessory: '' };
  for (const slot of ['weapon', 'armor', 'accessory']) {
    const id = typeof equipped?.[slot] === 'string' ? equipped[slot] : '';
    if (!id) continue;
    const item = GEAR_BY_ID[id];
    if (item && item.slot === slot && canEquipGear(item, hunterClass).ok) {
      out[slot] = id;
    }
  }
  return out;
}

/** #11 3-Piece Class Regalia Set Resonance Definitions (Weapon + Armor + S-Rank/Mythic Relic). */
export const CLASS_GEAR_SETS = {
  ASSASSIN: { id: 'set-assassin', name: "Shadow Monarch's Regalia", xpBonusPct: 12, goldBonusPct: 15, fatigueReductionPct: 8, powerScore: 160, color: '#a855f7' },
  MAGE: { id: 'set-mage', name: "Architect's Astral Regalia", xpBonusPct: 14, goldBonusPct: 12, fatigueReductionPct: 8, powerScore: 160, color: '#38bdf8' },
  FIGHTER: { id: 'set-fighter', name: "Dragon Emperor's Regalia", xpBonusPct: 12, goldBonusPct: 15, fatigueReductionPct: 8, powerScore: 170, color: '#ef4444' },
  TANK: { id: 'set-tank', name: 'Immortal Iron Bastion Set', xpBonusPct: 10, goldBonusPct: 12, fatigueReductionPct: 15, powerScore: 170, color: '#cbd5e1' },
  HEALER: { id: 'set-healer', name: 'Brilliant Light Sanctuary Set', xpBonusPct: 12, goldBonusPct: 16, fatigueReductionPct: 10, powerScore: 160, color: '#fde047' },
  RANGER: { id: 'set-ranger', name: 'Monarch of Fangs Regalia', xpBonusPct: 12, goldBonusPct: 15, fatigueReductionPct: 8, powerScore: 165, color: '#22d3ee' },
};

export function computeGearSetResonance(equipped = {}, hunterClass = 'ASSASSIN') {
  const base = getBaseClass(hunterClass);
  const clean = sanitizeEquippedGear(equipped, hunterClass);
  const setDef = CLASS_GEAR_SETS[base] || CLASS_GEAR_SETS.ASSASSIN;
  const pieces = ['weapon', 'armor', 'accessory'].filter(slot => Boolean(GEAR_BY_ID[clean[slot]])).length;
  const hasMythicPiece = ['weapon', 'armor', 'accessory'].some(slot => GEAR_BY_ID[clean[slot]]?.tier === 'MYTHIC');
  const active = pieces === 3;
  const mythicBoost = active && hasMythicPiece ? 4 : 0;
  return {
    active,
    pieces,
    requiredPieces: 3,
    hasMythicResonance: Boolean(active && hasMythicPiece),
    id: setDef.id,
    name: setDef.name,
    baseClass: base,
    color: setDef.color,
    xpBonusPct: active ? setDef.xpBonusPct + mythicBoost : 0,
    goldBonusPct: active ? setDef.goldBonusPct + mythicBoost : 0,
    fatigueReductionPct: active ? setDef.fatigueReductionPct : 0,
    powerScore: active ? setDef.powerScore + (hasMythicPiece ? 60 : 0) : 0,
    previewText: `+${setDef.xpBonusPct}% XP · +${setDef.goldBonusPct}% Gold · -${setDef.fatigueReductionPct}% Fatigue · +${setDef.powerScore} PWR`,
  };
}

/** Sum passive perks from currently equipped class-valid gear. */
export function computeGearBonuses(equipped = {}, hunterClass = 'ASSASSIN') {
  const clean = sanitizeEquippedGear(equipped, hunterClass);
  let xpBonusPct = 0;
  let goldBonusPct = 0;
  let fatigueReductionPct = 0;
  let powerScore = 0;
  const items = [];
  for (const slot of ['weapon', 'armor', 'accessory']) {
    const item = GEAR_BY_ID[clean[slot]];
    if (!item) continue;
    items.push(item);
    xpBonusPct += item.xpPct || 0;
    goldBonusPct += item.goldPct || 0;
    fatigueReductionPct += item.fatiguePct || 0;
    powerScore += item.power || 0;
  }
  const setBonus = computeGearSetResonance(clean, hunterClass);
  return { xpBonusPct, goldBonusPct, fatigueReductionPct, powerScore, items, equipped: clean, setBonus };
}

/**
 * #3 Castable Active Skills (3 Shared Hunter Skills + 18 Own-Class Progression Skills: 3 per Base Class across Stages 1, 2 & 4).
 * Enforces strict class suitability AND hides foreign-class skills from the Hunter's personal skill tome!
 */
export const ACTIVE_SKILLS = [
  // Shared System Skills (All Classes)
  { id: 'skill-sprint', name: 'SPRINT', jpName: '疾走（スプリント）', icon: '⚡', kind: 'shared', minStage: 1, mpCost: 15, bonusGoldOnApply: 4, allowedBases: ['ASSASSIN', 'MAGE', 'FIGHTER', 'TANK', 'HEALER', 'RANGER'], durationMs: 15 * 60 * 1000, cooldownMs: 20 * 60 * 1000, color: '#38bdf8', effect: '15m Speed Raid: +4 bonus Gold on every Dungeon Gate applied! (Req: 15% MP)' },
  { id: 'skill-ruler', name: "RULER'S AUTHORITY", jpName: '支配者の権能（ルーラーズ・オーソリティ）', icon: '👑', kind: 'shared', minStage: 1, mpCost: 15, bonusGoldOnApply: 0, allowedBases: ['ASSASSIN', 'MAGE', 'FIGHTER', 'TANK', 'HEALER', 'RANGER'], durationMs: 10 * 60 * 1000, cooldownMs: 3 * 60 * 1000, color: '#fbbf24', effect: '10m Telekinetic Lock: Pulls & focuses top S/A-Rank matching gates and links 2-Skill Chain Combos! (Req: 15% MP)' },
  { id: 'skill-bloodlust', name: 'BLOODLUST', jpName: '殺気（ブラッドラスト）', icon: '🩸', kind: 'shared', minStage: 1, mpCost: 15, bonusGoldOnApply: 0, allowedBases: ['ASSASSIN', 'MAGE', 'FIGHTER', 'TANK', 'HEALER', 'RANGER'], durationMs: 15 * 60 * 1000, cooldownMs: 5 * 60 * 1000, color: '#f43f5e', effect: 'Exposes ghost/caution jobs in crimson pulse & sharpens S-Rank gate contrast. (Req: 15% MP)' },

  // ===== ASSASSIN PERSONAL SKILL LINEAGE (Stages 1 · 2 · 4) =====
  { id: 'skill-stealth', name: 'SHADOW STEALTH', jpName: '隠密（シャドウ・ステルス）', icon: '🌑', kind: 'class', minStage: 1, mpCost: 25, bonusGoldOnApply: 2, allowedBases: ['ASSASSIN'], durationMs: 15 * 60 * 1000, cooldownMs: 15 * 60 * 1000, color: '#a855f7', effect: 'Stage 1 Signature: Locks onto <24h fresh gates & grants +2 Bonus Gold on Applied for 15m. (Req: 25% MP)' },
  { id: 'skill-vital-strike', name: 'VITAL POINT STRIKE', jpName: '急所突き（バイタル・ストライク）', icon: '🗡️', kind: 'class', minStage: 2, mpCost: 20, instantXp: 6, bonusGoldOnApply: 5, allowedBases: ['ASSASSIN'], durationMs: 15 * 60 * 1000, cooldownMs: 14 * 60 * 1000, color: '#38bdf8', effect: 'Stage 2 Awakened: Instant +6 Bonus XP critical burst & +5 Bonus Gold on Applied Gates for 15m! (Req: Stage 2 · 20% MP)' },
  { id: 'skill-shadow-domain', name: "MONARCH'S SHADOW EXCHANGE", jpName: '影の交換（シャドウ・エクスチェンジ）', icon: '👑', kind: 'class', minStage: 4, mpCost: 30, instantXp: 10, instantDomain: 15, clearPenalty: true, bonusGoldOnApply: 8, allowedBases: ['ASSASSIN'], durationMs: 20 * 60 * 1000, cooldownMs: 18 * 60 * 1000, color: '#c084fc', effect: 'Stage 4 Monarch Ultimate: +10 XP, +15% Domain Charge, clears Penalty & +8 Bonus Gold on Applied for 20m! (Req: Stage 4 · 30% MP)' },

  // ===== MAGE PERSONAL SKILL LINEAGE (Stages 1 · 2 · 4) =====
  { id: 'skill-overclock', name: 'ARCANE OVERCLOCK', jpName: '魔力暴走（アルカナ・オーバークロック）', icon: '🔮', kind: 'class', minStage: 1, mpCost: 25, instantXp: 5, bonusGoldOnApply: 0, allowedBases: ['MAGE'], durationMs: 15 * 60 * 1000, cooldownMs: 15 * 60 * 1000, color: '#38bdf8', effect: 'Stage 1 Signature: Infuses +5 Bonus XP burst & sharpens best-match sorting for 15m. (Req: 25% MP)' },
  { id: 'skill-mana-spear', name: 'ASTRAL MANA SPEAR', jpName: '星霊魔槍（アストラル・マナスピア）', icon: '✨', kind: 'class', minStage: 2, mpCost: 20, instantXp: 7, bonusGoldOnApply: 4, allowedBases: ['MAGE'], durationMs: 15 * 60 * 1000, cooldownMs: 14 * 60 * 1000, color: '#818cf8', effect: 'Stage 2 Awakened: Instant +7 Bonus XP arcane pierce & +4 Bonus Gold on Applied Gates for 15m! (Req: Stage 2 · 20% MP)' },
  { id: 'skill-grand-spell', name: "SOVEREIGN'S CATACLYSM", jpName: '君主大魔法（ソブリン・カタクリズム）', icon: '🌌', kind: 'class', minStage: 4, mpCost: 30, instantXp: 12, instantDomain: 15, bonusGoldOnApply: 7, allowedBases: ['MAGE'], durationMs: 20 * 60 * 1000, cooldownMs: 18 * 60 * 1000, color: '#e879f9', effect: 'Stage 4 Monarch Ultimate: Instant +12 Bonus XP, +15% Domain Charge & +7 Bonus Gold on Applied for 20m! (Req: Stage 4 · 30% MP)' },

  // ===== FIGHTER PERSONAL SKILL LINEAGE (Stages 1 · 2 · 4) =====
  { id: 'skill-berserk', name: 'BERSERKER RUSH', jpName: '狂戦士突撃（バーサーカー・ラッシュ）', icon: '🔥', kind: 'class', minStage: 1, mpCost: 25, bonusGoldOnApply: 4, allowedBases: ['FIGHTER'], durationMs: 15 * 60 * 1000, cooldownMs: 15 * 60 * 1000, color: '#ef4444', effect: 'Stage 1 Signature: +4 Bonus Gold on every job marked Applied for 15m! (Req: 25% MP)' },
  { id: 'skill-crimson-cleave', name: 'VIOLENT SLASH', jpName: '猛烈斬撃（ヴァイオレント・スラッシュ）', icon: '⚔️', kind: 'class', minStage: 2, mpCost: 20, instantXp: 6, bonusGoldOnApply: 6, allowedBases: ['FIGHTER'], durationMs: 15 * 60 * 1000, cooldownMs: 14 * 60 * 1000, color: '#f97316', effect: 'Stage 2 Awakened: Instant +6 Bonus XP impact & +6 Bonus Gold on Applied Gates for 15m! (Req: Stage 2 · 20% MP)' },
  { id: 'skill-dragon-roar', name: "DRAGON EMPEROR'S ROAR", jpName: '竜帝の咆哮（ドラゴンズ・ロア）', icon: '🐉', kind: 'class', minStage: 4, mpCost: 30, instantXp: 10, instantDomain: 15, clearPenalty: true, bonusGoldOnApply: 9, allowedBases: ['FIGHTER'], durationMs: 20 * 60 * 1000, cooldownMs: 18 * 60 * 1000, color: '#f43f5e', effect: 'Stage 4 Monarch Ultimate: +10 XP, +15% Domain Charge, shatters Fatigue & +9 Bonus Gold on Applied for 20m! (Req: Stage 4 · 30% MP)' },

  // ===== TANK PERSONAL SKILL LINEAGE (Stages 1 · 2 · 4) =====
  { id: 'skill-fortress', name: 'IRON FORTRESS', jpName: '鋼鉄城塞（アイアン・フォートレス）', icon: '🛡️', kind: 'class', minStage: 1, mpCost: 25, clearPenalty: true, bonusGoldOnApply: 2, allowedBases: ['TANK'], durationMs: 30 * 60 * 1000, cooldownMs: 15 * 60 * 1000, color: '#94a3b8', effect: 'Stage 1 Signature: Clears Penalty Zone, negates Exhaustion & grants +1 HP Shield for 30m. (Req: 25% MP)' },
  { id: 'skill-shield-slam', name: 'AEGIS TAUNT SLAM', jpName: '守護者の盾撃（イージス・スラム）', icon: '🏰', kind: 'class', minStage: 2, mpCost: 20, instantXp: 6, clearPenalty: true, bonusGoldOnApply: 4, allowedBases: ['TANK'], durationMs: 20 * 60 * 1000, cooldownMs: 14 * 60 * 1000, color: '#10b981', effect: 'Stage 2 Awakened: Instant +6 Bonus XP, restores Vigor & +4 Bonus Gold on Applied Gates for 20m! (Req: Stage 2 · 20% MP)' },
  { id: 'skill-immortal-bastion', name: 'IMMORTAL CITADEL DOMAIN', jpName: '不滅の城郭（イモータル・バスティオン）', icon: '💠', kind: 'class', minStage: 4, mpCost: 30, instantXp: 10, instantDomain: 15, clearPenalty: true, bonusGoldOnApply: 7, allowedBases: ['TANK'], durationMs: 30 * 60 * 1000, cooldownMs: 18 * 60 * 1000, color: '#2dd4bf', effect: 'Stage 4 Monarch Ultimate: +10 XP, +15% Domain Charge, zero Fatigue for 30m & +7 Bonus Gold on Applied! (Req: Stage 4 · 30% MP)' },

  // ===== HEALER PERSONAL SKILL LINEAGE (Stages 1 · 2 · 4) =====
  { id: 'skill-blessing', name: 'RADIANT BLESSING', jpName: '光輝の祝福（ラディアント・ブレッシング）', icon: '✨', kind: 'class', minStage: 1, mpCost: 25, clearPenalty: true, bonusGoldOnApply: 3, allowedBases: ['HEALER'], durationMs: 15 * 60 * 1000, cooldownMs: 15 * 60 * 1000, color: '#fde047', effect: 'Stage 1 Signature: Restores vigor, clears Penalty & grants +3 Bonus Gold on Applied for 15m. (Req: 25% MP)' },
  { id: 'skill-holy-sanctuary', name: "ARCHANGEL'S HYMN", jpName: '大天使の聖歌（アークエンジェル・ヒム）', icon: '👼', kind: 'class', minStage: 2, mpCost: 20, instantXp: 6, clearPenalty: true, bonusGoldOnApply: 5, allowedBases: ['HEALER'], durationMs: 15 * 60 * 1000, cooldownMs: 14 * 60 * 1000, color: '#f472b6', effect: 'Stage 2 Awakened: Instant +6 Bonus XP, clears Exhaustion & +5 Bonus Gold on Applied Gates for 15m! (Req: Stage 2 · 20% MP)' },
  { id: 'skill-brilliant-revival', name: 'BRILLIANT LIGHT BENEDICTION', jpName: '燦爛たる光の恩寵（ブリリアント・ベネディクション）', icon: '☀️', kind: 'class', minStage: 4, mpCost: 30, instantXp: 11, instantDomain: 15, clearPenalty: true, bonusGoldOnApply: 8, allowedBases: ['HEALER'], durationMs: 25 * 60 * 1000, cooldownMs: 18 * 60 * 1000, color: '#fef08a', effect: 'Stage 4 Monarch Ultimate: +11 XP, +15% Domain Charge, full Vigor recovery & +8 Bonus Gold on Applied for 25m! (Req: Stage 4 · 30% MP)' },

  // ===== RANGER PERSONAL SKILL LINEAGE (Stages 1 · 2 · 4) =====
  { id: 'skill-hawkeye', name: 'HAWK EYE SNIPE', jpName: '鷹の目狙撃（ホークアイ・スナイプ）', icon: '🎯', kind: 'class', minStage: 1, mpCost: 25, bonusGoldOnApply: 2, allowedBases: ['RANGER'], durationMs: 15 * 60 * 1000, cooldownMs: 10 * 60 * 1000, color: '#22d3ee', effect: 'Stage 1 Signature: Filters Live Gates straight to highest disclosed-pay S/A-Rank targets & +2 Gold. (Req: 25% MP)' },
  { id: 'skill-storm-volley', name: 'TEMPEST ARROW VOLLEY', jpName: '暴風連射（テンペスト・ボレー）', icon: '🏹', kind: 'class', minStage: 2, mpCost: 20, instantXp: 6, bonusGoldOnApply: 5, allowedBases: ['RANGER'], durationMs: 15 * 60 * 1000, cooldownMs: 14 * 60 * 1000, color: '#38bdf8', effect: 'Stage 2 Awakened: Instant +6 Bonus XP & +5 Bonus Gold on every Applied Gate for 15m! (Req: Stage 2 · 20% MP)' },
  { id: 'skill-astral-railgun', name: "MONARCH'S STARFALL ARROW", jpName: '星落の神矢（スターフォール・アロー）', icon: '⚡', kind: 'class', minStage: 4, mpCost: 30, instantXp: 10, instantDomain: 15, bonusGoldOnApply: 8, allowedBases: ['RANGER'], durationMs: 20 * 60 * 1000, cooldownMs: 18 * 60 * 1000, color: '#f87171', effect: 'Stage 4 Monarch Ultimate: +10 XP, +15% Domain Charge, locks top S-Rank pay gates & +8 Bonus Gold for 20m! (Req: Stage 4 · 30% MP)' },
];

/** Return ONLY Shared System Skills + the active Hunter's OWN Base Class skill lineage (zero foreign-class cards). */
export function getVisibleSkillsForClass(hunterClass = 'ASSASSIN') {
  const base = getBaseClass(hunterClass);
  return ACTIVE_SKILLS.filter(s => s.kind === 'shared' || s.allowedBases.includes(base));
}

/** Real gameplay multiplier driven by Penalty Zone, Critical HP (<=40%) and Exhausted Fatigue (>=100%). */
export function computeVitalsMultiplier({ hpPct = 100, fatiguePct = 0, penaltyActive = false, restored = false } = {}) {
  if (penaltyActive) {
    return {
      xpMult: 0,
      goldMult: 0,
      hpDebuff: false,
      fatigueDebuff: false,
      status: 'PENALTY',
      reason: 'Penalty Zone active — Bonus XP & Gold FROZEN until you inspect/apply to 1 gate!',
    };
  }
  const hpDebuff = Number(hpPct) <= 40;
  const fatigueDebuff = Number(fatiguePct) >= 100 && !restored;
  const mult = (hpDebuff ? 0.5 : 1) * (fatigueDebuff ? 0.5 : 1);
  const reasons = [];
  if (hpDebuff) reasons.push('Critical HP (≤40%)');
  if (fatigueDebuff) reasons.push('Exhausted Fatigue (100%)');
  return {
    xpMult: mult,
    goldMult: mult,
    hpDebuff,
    fatigueDebuff,
    status: reasons.length ? 'DEBUFFED' : 'OPTIMAL',
    reason: reasons.length ? `${reasons.join(' + ')} — Bonus XP & Gold ×${mult}` : 'All vitals nominal',
  };
}

export function canCastSkill(skillOrId, hunterClass = 'ASSASSIN', { classStage = 0 } = {}) {
  const skill = typeof skillOrId === 'string' ? ACTIVE_SKILLS.find(s => s.id === skillOrId) : skillOrId;
  if (!skill) return { ok: false, reason: 'Unknown skill.' };
  const base = getBaseClass(hunterClass);
  if (!skill.allowedBases.includes(base)) {
    return {
      ok: false,
      reason: `Class locked: ${skill.name} is exclusive to ${skill.allowedBases.join(' / ')} (your Base Class is ${base}).`,
    };
  }
  const reqStage = Number(skill.minStage) || 1;
  if (classStage > 0 && reqStage > 1 && classStage < reqStage) {
    const reqLv = reqStage >= 4 ? 75 : reqStage === 3 ? 50 : 25;
    return {
      ok: false,
      stageLocked: true,
      minStage: reqStage,
      reason: `Evolution locked: Awaken to Stage ${reqStage} (LV.${reqLv}) to unlock ${skill.name}!`,
    };
  }
  return { ok: true, skill };
}

/** #1 Mana Measurement Crystal Orb power calculation (Shatters at >= 1500 power -> UNMEASURABLE!). */
export function computeManaReading({ xp = 0, level = 1, resumeWords = 0, gearPower = 0, bossClears = 0, classStage = 1 } = {}) {
  const score =
    Math.round(xp * 0.9) +
    level * 18 +
    Math.min(350, resumeWords * 1.4) +
    gearPower +
    bossClears * 90 +
    (classStage - 1) * 280;

  if (score >= 2800 || classStage >= 4) {
    return {
      score,
      grade: 'UNMEASURABLE',
      shattered: true,
      color: '#c084fc',
      label: 'ERROR: MANA CRYSTAL SHATTERED — NATIONAL / MONARCH-CLASS PRESENCE!',
    };
  }
  if (score >= 1850) return { score, grade: 'S-RANK', shattered: false, color: '#fbbf24', label: 'S-RANK AWAKENED — Elite raid-leader mana output detected.' };
  if (score >= 1150) return { score, grade: 'A-RANK', shattered: false, color: '#f43f5e', label: 'A-RANK HUNTER — Strike-squad caliber output.' };
  if (score >= 680) return { score, grade: 'B-RANK', shattered: false, color: '#38bdf8', label: 'B-RANK HUNTER — Strong rising mana signature.' };
  if (score >= 220) return { score, grade: 'C-RANK', shattered: false, color: '#22c55e', label: 'C-RANK HUNTER — Solid field readiness.' };
  if (score >= 90) return { score, grade: 'D-RANK', shattered: false, color: '#60a5fa', label: 'D-RANK HUNTER — Growing mana core.' };
  return { score, grade: 'E-RANK', shattered: false, color: '#94a3b8', label: 'E-RANK AWAKENED — Keep clearing quests & equipping gear to break the crystal!' };
}

/** #5 Dungeon Key Tiers & Secret Instant Dungeon Curator. */
export const DUNGEON_KEY_TIERS = [
  { rank: 'C', name: 'C-Rank Instant Dungeon Key', icon: '🗝️', color: '#22c55e', price: 480, bonusGold: 5, bonusXp: 2 },
  { rank: 'B', name: 'B-Rank Red Gate Key', icon: '🔑', color: '#38bdf8', price: 920, bonusGold: 9, bonusXp: 4 },
  { rank: 'A', name: 'A-Rank High-Pay Vault Key', icon: '🔑', color: '#f43f5e', price: 1650, bonusGold: 15, bonusXp: 7 },
  { rank: 'S', name: 'S-Rank Demon Castle Key', icon: '👑', color: '#fbbf24', price: 2900, bonusGold: 26, bonusXp: 12 },
];

export function curateInstantDungeonJobs(matches = [], rank = 'B', limit = 8) {
  const list = Array.isArray(matches) ? [...matches] : [];
  const now = Date.now();
  list.sort((a, b) => {
    const scoreOf = m => {
      const rm = typeof m.resumeMatch === 'number' ? m.resumeMatch * 2.1 : (m.resumeMatch?.score || 0);
      const ageHrs = m.job?.date ? Math.max(1, (now - m.job.date) / 3600000) : 999;
      const freshBonus = ageHrs <= 12 ? 35 : ageHrs <= 48 ? 18 : 0;
      const payBonus = /(?:\$|₱|USD|PHP)\s*\d/i.test(m.job?.description || '') ? (rank === 'S' || rank === 'A' ? 30 : 12) : 0;
      return rm + freshBonus + payBonus;
    };
    return scoreOf(b) - scoreOf(a);
  });
  return list.slice(0, limit);
}

/** #8 Jeju Island Weekly Raid ("Ant King Beru") — Monday-anchored Asia/Manila week key. */
export function getPhtWeekKey(nowMs = Date.now()) {
  const pht = new Date(nowMs + 8 * 3600000);
  const day = pht.getUTCDay(); // 0 Sun..6 Sat
  const diffToMon = (day + 6) % 7;
  pht.setUTCDate(pht.getUTCDate() - diffToMon);
  return pht.toISOString().slice(0, 10);
}

export function computeJejuRaidState({ entries = [], outreach = [], bossClearsThisWeek = 0, claimedWeek = '', nowMs = Date.now() } = {}) {
  const weekStart = getPhtWeekKey(nowMs);
  const maxHp = 2000;
  let dmg = 0;
  let appliedWeek = 0;
  let interviewWeek = 0;
  let offerWeek = 0;
  for (const e of entries) {
    const d = e.appliedAt || e.savedAt || '';
    if (!d || d < weekStart) continue;
    if (e.status === 'Offer') {
      dmg += 400;
      offerWeek += 1;
    } else if (e.status === 'Interviewing') {
      dmg += 200;
      interviewWeek += 1;
    } else if (e.status === 'Applied') {
      dmg += 100;
      appliedWeek += 1;
    }
  }
  const outreachWeek = outreach.filter(o => (o.date || '') >= weekStart).length;
  dmg += outreachWeek * 80;
  dmg += Math.max(0, Number(bossClearsThisWeek) || 0) * 150;

  const hp = Math.max(0, maxHp - dmg);
  const defeated = hp <= 0;
  const claimed = claimedWeek === weekStart;
  return {
    weekStart,
    maxHp,
    hp,
    damageDealt: Math.min(maxHp, dmg),
    hpPct: Math.round((hp / maxHp) * 100),
    defeated,
    claimed,
    stats: { appliedWeek, interviewWeek, offerWeek, outreachWeek },
  };
}

/** #10 Co-op Guild World Boss Raid ("KAMISH, HUMANITY'S GREATEST CALAMITY" — 25,000 HP Shared Guild Raid). */
export function computeKamishGuildRaidState({
  guildRankings = [],
  selfGuild = '',
  localEntries = [],
  localOutreach = [],
  localBossClears = 0,
  claimedWeek = '',
  nowMs = Date.now(),
} = {}) {
  const weekStart = getPhtWeekKey(nowMs);
  const maxHp = 25000;
  let personalDamage = 0;
  for (const e of localEntries) {
    const d = e?.appliedAt || e?.savedAt || '';
    if (!d || d < weekStart) continue;
    if (e.status === 'Offer') personalDamage += 800;
    else if (e.status === 'Interviewing') personalDamage += 360;
    else if (e.status === 'Applied') personalDamage += 160;
  }
  personalDamage += localOutreach.filter(o => (o?.date || '') >= weekStart).length * 120;
  personalDamage += Math.max(0, Number(localBossClears) || 0) * 240;

  let worldGuildDamage = 0;
  let selfGuildDamage = personalDamage;
  const cleanSelf = String(selfGuild || '').trim().toUpperCase();
  const contributors = [];

  for (const g of Array.isArray(guildRankings) ? guildRankings : []) {
    const gDmg =
      Math.round((Number(g.totalXp) || 0) * 1.8) +
      (Number(g.totalBossClears ?? g.totalBosses) || 0) * 260 +
      (Number(g.totalOffers) || 0) * 700;
    if (gDmg <= 0) continue;
    worldGuildDamage += gDmg;
    const isMyGuild = Boolean(g.hasSelf || (cleanSelf && String(g.name || g.guild || '').trim().toUpperCase() === cleanSelf));
    if (isMyGuild) selfGuildDamage = Math.max(selfGuildDamage, gDmg + personalDamage);
    contributors.push({
      name: g.name || g.guild || 'Hunter Guild',
      crest: g.crest || '🐉',
      members: g.members || 1,
      damage: gDmg,
      isSelf: isMyGuild,
    });
  }

  const totalDamage = Math.max(personalDamage, worldGuildDamage + personalDamage);
  const damageDealt = Math.min(maxHp, totalDamage);
  const hp = Math.max(0, maxHp - damageDealt);
  const hpPct = Math.round((hp / maxHp) * 100);
  const defeated = hp <= 0;
  const milestoneReady = defeated || personalDamage >= 2400 || selfGuildDamage >= 7500;
  const claimed = claimedWeek === weekStart;

  contributors.sort((a, b) => b.damage - a.damage);
  return {
    weekStart,
    maxHp,
    hp,
    hpPct,
    damageDealt,
    personalDamage,
    selfGuildDamage,
    defeated,
    milestoneReady,
    claimed,
    topGuilds: contributors.slice(0, 3),
  };
}

/** #4 2-Skill Chain Resonance Combos (Shared Skill + Class Signature Skill active simultaneously). */
export const CLASS_CHAIN_COMBOS = {
  SHADOW: {
    id: 'chain-shadow-eclipse',
    name: 'ECLIPSE MONARCH OVERDRIVE',
    jp: '連鎖共鳴 · 影王双撃',
    icon: '🌑',
    color: '#c084fc',
    xpBonusPct: 20,
    goldBonusPct: 20,
    keyDropChancePct: 35,
    desc: '+20% Bonus XP · +20% Gold · 35% Bonus Key Drop on Applied Gates',
  },
  ASSASSIN: {
    id: 'chain-phantom-blitz',
    name: 'PHANTOM BLITZ CHAIN',
    jp: '連鎖共鳴 · 閃光連撃',
    icon: '🗡️',
    color: '#38bdf8',
    xpBonusPct: 16,
    goldBonusPct: 18,
    keyDropChancePct: 35,
    desc: '+16% Bonus XP · +18% Gold · 35% Bonus Key Drop on Applied Gates',
  },
  MAGE: {
    id: 'chain-arcane-singularity',
    name: 'ARCANE SINGULARITY CHAIN',
    jp: '連鎖共鳴 · 魔導融合',
    icon: '🔮',
    color: '#818cf8',
    xpBonusPct: 22,
    goldBonusPct: 15,
    keyDropChancePct: 35,
    desc: '+22% Bonus XP · +15% Gold · 35% Bonus Key Drop on Applied Gates',
  },
  FIGHTER: {
    id: 'chain-dragon-fury',
    name: 'DRAGON FURY OVERDRIVE',
    jp: '連鎖共鳴 · 龍撃乱舞',
    icon: '🔥',
    color: '#f97316',
    xpBonusPct: 16,
    goldBonusPct: 22,
    keyDropChancePct: 35,
    desc: '+16% Bonus XP · +22% Gold · 35% Bonus Key Drop on Applied Gates',
  },
  TANK: {
    id: 'chain-immovable-aegis',
    name: 'IMMOVABLE AEGIS CHAIN',
    jp: '連鎖共鳴 · 絶対防壁',
    icon: '🛡️',
    color: '#10b981',
    xpBonusPct: 15,
    goldBonusPct: 18,
    keyDropChancePct: 35,
    desc: '+15% Bonus XP · +18% Gold · 35% Bonus Key Drop on Applied Gates',
  },
  HEALER: {
    id: 'chain-seraphim-halo',
    name: 'SERAPHIM HALO CHAIN',
    jp: '連鎖共鳴 · 聖光共鳴',
    icon: '✨',
    color: '#fbbf24',
    xpBonusPct: 16,
    goldBonusPct: 22,
    keyDropChancePct: 35,
    desc: '+16% Bonus XP · +22% Gold · 35% Bonus Key Drop on Applied Gates',
  },
  RANGER: {
    id: 'chain-tempest-deadeye',
    name: 'TEMPEST DEADEYE CHAIN',
    jp: '連鎖共鳴 · 疾風狙撃',
    icon: '🏹',
    color: '#22d3ee',
    xpBonusPct: 18,
    goldBonusPct: 18,
    keyDropChancePct: 35,
    desc: '+18% Bonus XP · +18% Gold · 35% Bonus Key Drop on Applied Gates',
  },
};

export function evaluateSkillChainCombo(skillActiveUntil = {}, hunterClass = 'ASSASSIN', nowMs = Date.now()) {
  const base = getBaseClass(hunterClass);
  const def = isShadowMonarchClass(hunterClass) ? CLASS_CHAIN_COMBOS.SHADOW : (CLASS_CHAIN_COMBOS[base] || CLASS_CHAIN_COMBOS.ASSASSIN);
  const activeShared = ACTIVE_SKILLS.find(
    s => s.kind === 'shared' && Number(skillActiveUntil?.[s.id] || 0) > nowMs
  );
  const activeClassSkill = ACTIVE_SKILLS.find(
    s => s.kind === 'class' && s.allowedBases.includes(base) && Number(skillActiveUntil?.[s.id] || 0) > nowMs
  );
  const active = Boolean(activeShared && activeClassSkill);
  const expiresAt = active
    ? Math.min(Number(skillActiveUntil[activeShared.id]), Number(skillActiveUntil[activeClassSkill.id]))
    : 0;
  return {
    ...def,
    baseClass: base,
    active,
    sharedSkill: activeShared || null,
    classSkill: activeClassSkill || null,
    expiresAt,
  };
}

/** #6 7-Day, 14-Day & 30-Day Rune Streak Track & Sovereign Supply Chests. */
export const STREAK_MILESTONES = [
  { days: 7, id: 'streak-7', name: '7D Vanguard Chest', short: '7D Chest', icon: '🔥', gold: 25, xp: 8, keyRank: 'C', color: '#38bdf8' },
  { days: 14, id: 'streak-14', name: '14D Monarch Chest', short: '14D Chest', icon: '⚡', gold: 65, xp: 20, keyRank: 'B', color: '#a855f7' },
  { days: 30, id: 'streak-30', name: '30D Sovereign Chest', short: '30D Chest', icon: '👑', gold: 180, xp: 50, keyRank: 'A', color: '#fbbf24' },
];

export function evaluateStreakMilestones({ streakDays = 0, claimedMilestones = [], streakShields = 0 } = {}) {
  const days = Math.max(0, Math.floor(Number(streakDays) || 0));
  const shields = Math.max(0, Math.floor(Number(streakShields) || 0));
  const claimedSet = new Set((Array.isArray(claimedMilestones) ? claimedMilestones : []).map(Number));
  const milestones = STREAK_MILESTONES.map(m => {
    const reached = days >= m.days;
    const claimed = claimedSet.has(m.days);
    return {
      ...m,
      reached,
      claimed,
      claimable: reached && !claimed,
    };
  });
  return {
    streakDays: days,
    streakShields: shields,
    armored: shields > 0,
    progressPct: Math.min(100, Math.round((days / 30) * 100)),
    milestones,
  };
}
