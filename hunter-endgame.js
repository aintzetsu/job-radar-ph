/**
 * GATEWORK — Tracks 8, 9 & 10 Endgame RPG, Immersion & Diagnostics Engine (hunter-endgame.js)
 * Covers:
 * - #78 Hunter Titles & Achievements Codex (25 unlockable titles with passive XP/Gold perks)
 * - #79 Shadow Patrol Offline 4h+ Recon Briefing
 * - #80 Demon Castle 100-Floor Career Tower + Loot Chests
 * - #81 Blacksmith Rune Anvil (+1..+5 Gear Enhancement)
 * - #82 Weapon Elemental Rune Stone Sockets
 * - #84 Emergency Quest Flash Challenge
 * - #85 Key Alchemy Transmutation (3 Lower Keys -> 1 Higher Key)
 * - #86 Hunter Awakening Chronicle Logbook
 * - #87 Web Speech System Voice Announcer
 * - #92 Custom HUD Sound Pack Selector (Classic / Monarch Bass / Minimal)
 * - #95 Interactive 5-Stage Evolution Tree Map Preview
 * - #96 Streamer / Share Privacy Blur Mode
 * - #99 & #103 System Diagnostics, Storage Quota & 5-Point Restore Vault
 */

import { BASE_CLASSES, CLASS_EVOLUTIONS, CLASS_PROFILES, getBaseClass, getClassPatrolMeta, getStage3Branches, MYTHIC_EVOLUTIONS, STAGE2_CLASSES, STAGE4_MONARCHS, STAGE5_MYTHICS } from './gamify.js';
import { GEAR_BY_ID } from './hunter-arsenal.js';
import { renderClassArtHtml, renderItemArtHtml, renderTitleMedallionHtml } from './gatework-visuals.js';

export const VOICE_KEY = 'gatework-voice-announcer';
export const VOICE_MODE_KEY = 'gatework-voice-mode';
export const SOUND_PACK_KEY = 'gatework-sound-pack';
export const PRIVACY_BLUR_KEY = 'gatework-privacy-blur';

// ===== #78 25 Unlockable Hunter Titles & Achievements Codex =====
export const HUNTER_TITLES = [
  { id: 'awakened-one', name: 'The Awakened One', icon: '⚡', xpPct: 1, goldPct: 1, reqText: 'Reach Hunter LV.3+ (no free LV.1 unlock)', check: s => s.level >= 3 },
  { id: 'resume-forged', name: 'Mana Signature Inscribed', icon: '📜', xpPct: 2, goldPct: 1, reqText: 'Upload Résumé & submit 2+ applications', check: s => s.hasResume && s.appliedTotal >= 2 },
  { id: 'wolf-slayer', name: 'Wolf Slayer', icon: '🐺', xpPct: 2, goldPct: 2, reqText: 'Submit 3+ job applications', check: s => s.appliedTotal >= 3 },
  { id: 'first-vanguard', name: 'Raid Vanguard', icon: '⚔️', xpPct: 2, goldPct: 3, reqText: 'Submit 10+ job applications', check: s => s.appliedTotal >= 10 },
  { id: 'relentless-raider', name: 'Relentless Gate Raider', icon: '🔥', xpPct: 3, goldPct: 3, reqText: 'Submit 35+ job applications', check: s => s.appliedTotal >= 35 },
  { id: 'centurion-hunter', name: 'Dungeon Centurion', icon: '🛡️', xpPct: 4, goldPct: 4, reqText: 'Submit 100+ job applications', check: s => s.appliedTotal >= 100 },
  { id: 'portal-scout', name: 'Association Portal Scout', icon: '🌐', xpPct: 1, goldPct: 3, reqText: 'Save 10+ quests into your Pipeline', check: s => s.totalEntries >= 10 },
  { id: 'vault-archivist', name: 'Grand Vault Archivist', icon: '🗂️', xpPct: 2, goldPct: 2, reqText: 'Store 4+ tailored résumés in your Résumé Vault', check: s => s.vaultCount >= 4 },
  { id: 'outreach-phantom', name: 'Outreach Phantom', icon: '📡', xpPct: 2, goldPct: 3, reqText: 'Log 2+ recruiter outreach touchpoints', check: s => s.outreachCount >= 2 },
  { id: 'network-diplomat', name: 'Silver-Tongued Envoy', icon: '🤝', xpPct: 3, goldPct: 4, reqText: 'Log 15+ recruiter outreach touchpoints', check: s => s.outreachCount >= 15 },
  { id: 'boss-challenger', name: 'Boss Arena Challenger', icon: '👹', xpPct: 2, goldPct: 3, reqText: 'Defeat 2+ Mock Interview Bosses', check: s => s.bossClears >= 2 },
  { id: 'boss-breaker', name: 'Red Gate Boss Breaker', icon: '💥', xpPct: 3, goldPct: 4, reqText: 'Defeat 12+ Mock Interview Bosses', check: s => s.bossClears >= 12 },
  { id: 'red-gate-survivor', name: 'Red Gate Finalist', icon: '🎯', xpPct: 4, goldPct: 4, reqText: 'Reach Interviewing on 1+ quests & 5+ Applied', check: s => s.interviewsTotal >= 1 && s.appliedTotal >= 5 },
  { id: 'elite-finalist', name: 'S-Rank Raid Leader', icon: '🦅', xpPct: 4, goldPct: 5, reqText: 'Reach Interviewing on 8+ quests', check: s => s.interviewsTotal >= 8 },
  { id: 'offer-sovereign', name: 'First Offer Sovereign', icon: '👑', xpPct: 5, goldPct: 5, reqText: 'Unlock an Offer & 5+ Applied quests', check: s => s.offersTotal >= 1 && s.appliedTotal >= 5 },
  { id: 'streak-spark', name: 'Iron Routine', icon: '📅', xpPct: 2, goldPct: 2, reqText: 'Maintain a 7+ day active hunting streak', check: s => s.streakDays >= 7 },
  { id: 'streak-immortal', name: 'Streak Immortal', icon: '♾️', xpPct: 4, goldPct: 4, reqText: 'Maintain a 21+ day active hunting streak', check: s => s.streakDays >= 21 },
  { id: 'guild-founder', name: 'Guild Founder', icon: '🏰', xpPct: 2, goldPct: 2, reqText: 'Inscribe a Hunter Guild & reach LV.5+', check: s => Boolean(s.guildName) && s.level >= 5 },
  { id: 'arsenal-bearer', name: 'Armed & Awakened', icon: '🗡️', xpPct: 2, goldPct: 3, reqText: 'Forge 2+ class weapons, armor, or relics', check: s => s.ownedGearCount >= 2 },
  { id: 'rune-forgemaster', name: 'Blacksmith Forgemaster', icon: '🔨', xpPct: 3, goldPct: 4, reqText: 'Temper gear to +3 or socket a Weapon Rune', check: s => s.maxEnhance >= 3 || s.hasRune },
  { id: 'demon-climber', name: 'Demon Castle Climber', icon: '🗼', xpPct: 3, goldPct: 3, reqText: 'Claim Floor 40+ rewards in Demon Castle Tower', check: s => s.towerClaimedFloor >= 40 },
  { id: 'demon-conqueror', name: 'Demon Castle Conqueror', icon: '🔱', xpPct: 5, goldPct: 5, reqText: 'Conquer Floor 100 of Demon Castle Tower', check: s => s.towerClaimedFloor >= 100 },
  { id: 'second-awakening', name: 'Double Awakened (LV.25)', icon: '✦', xpPct: 3, goldPct: 3, reqText: 'Reach Hunter LV.25 (Stage 2 Class Evolution)', check: s => s.level >= 25 },
  { id: 'monarch-heir', name: "Monarch's Heir (LV.75)", icon: '🌌', xpPct: 4, goldPct: 5, reqText: 'Reach Hunter LV.75 (Monarch Ascension)', check: s => s.level >= 75 },
  { id: 'shadow-sovereign', name: 'Sovereign of the Abyss (LV.100)', icon: '🖤', xpPct: 5, goldPct: 5, reqText: 'Reach Hunter LV.100 Mythic Apex', check: s => s.level >= 100 },
];

export function evaluateHunterTitles(stats = {}) {
  return HUNTER_TITLES.map(t => ({
    ...t,
    unlocked: Boolean(t.check(stats)),
  }));
}

export function computeEquippedTitleBonuses(equippedTitleName = '', stats = null) {
  if (!equippedTitleName) return { xpBonusPct: 0, goldBonusPct: 0, title: null };
  const found = HUNTER_TITLES.find(t => t.name === equippedTitleName || t.id === equippedTitleName);
  if (!found) return { xpBonusPct: 0, goldBonusPct: 0, title: null };
  if (stats && !found.check(stats)) return { xpBonusPct: 0, goldBonusPct: 0, title: null };
  return { xpBonusPct: found.xpPct, goldBonusPct: found.goldPct, title: found };
}

// ===== #80 Demon Castle 100-Floor Career Tower =====
export const DEMON_CASTLE_FLOORS = [
  { floor: 1, boss: 'Cerberus, Gatekeeper of Hell', icon: '🐕‍🦺', reqText: 'Upload or paste your Résumé', gold: 10, keyRank: '', check: s => s.hasResume || s.level >= 2 },
  { floor: 10, boss: 'Lower Demon Patrol', icon: '👺', reqText: 'Track 2+ roles in Pipeline or reach LV.3', gold: 18, keyRank: '', check: s => s.totalEntries >= 2 || s.level >= 3 },
  { floor: 20, boss: 'Vulcan, Lord of Avidity', icon: '🔥', reqText: 'Submit 1+ job application or reach LV.6', gold: 28, keyRank: 'C', check: s => s.appliedTotal >= 1 || s.level >= 6 },
  { floor: 30, boss: 'Metus, Guide of Souls', icon: '💀', reqText: 'Log 1+ Outreach or submit 3+ applications', gold: 40, keyRank: '', check: s => s.outreachCount >= 1 || s.appliedTotal >= 3 || s.level >= 10 },
  { floor: 40, boss: 'Esil Radiru Noble Spire', icon: '⚔️', reqText: 'Submit 5+ applications or reach LV.14', gold: 55, keyRank: '', check: s => s.appliedTotal >= 5 || s.level >= 14 },
  { floor: 50, boss: 'Halfway Spire Guardian', icon: '🛡️', reqText: 'Defeat 1+ Mock Boss or reach LV.18', gold: 75, keyRank: 'B', check: s => s.bossClears >= 1 || s.level >= 18 },
  { floor: 60, boss: 'Kargalgan High Shaman', icon: '🔮', reqText: 'Submit 10+ applications or reach LV.25', gold: 95, keyRank: '', check: s => s.appliedTotal >= 10 || s.level >= 25 },
  { floor: 75, boss: 'Archdemon Nobles Council', icon: '🩸', reqText: 'Maintain 3d+ streak or reach LV.35', gold: 120, keyRank: 'B', check: s => s.streakDays >= 3 || s.level >= 35 },
  { floor: 85, boss: 'Kaisel Sky Wyvern', icon: '🐉', reqText: 'Reach 1+ Interview stage or LV.45', gold: 160, keyRank: 'A', check: s => s.interviewsTotal >= 1 || s.level >= 45 },
  { floor: 100, boss: 'Demon King Baran, Monarch of White Flames', icon: '⚡', reqText: 'Unlock 1+ Job Offer or reach LV.50', gold: 280, keyRank: 'S', check: s => s.offersTotal >= 1 || s.level >= 50 },
];

export function computeDemonCastleProgress(stats = {}, claimedFloor = 0) {
  let highestCleared = 0;
  let chainIntact = true;
  const floors = DEMON_CASTLE_FLOORS.map(f => {
    const met = Boolean(f.check(stats));
    const cleared = chainIntact && met;
    if (!cleared) chainIntact = false;
    if (cleared && f.floor > highestCleared) highestCleared = f.floor;
    const claimed = Number(claimedFloor || 0) >= f.floor;
    return {
      ...f,
      cleared,
      claimed,
      claimable: cleared && !claimed,
    };
  });
  return { highestCleared, claimedFloor: Number(claimedFloor || 0), floors };
}

// ===== #81 & #82 Blacksmith Rune Anvil (+1..+5 Gear & Weapon Runes) =====
export const WEAPON_RUNES = [
  { id: 'haste', name: 'Rune of Haste', icon: '⚡', xpPct: 5, goldPct: 0, power: 40, fatiguePct: 0, price: 680, desc: '+5% Bonus XP & +40 Gear Power' },
  { id: 'wealth', name: 'Rune of Avarice', icon: '🪙', xpPct: 0, goldPct: 8, power: 40, fatiguePct: 0, price: 680, desc: '+8% Bonus Gold & +40 Gear Power' },
  { id: 'precision', name: 'Rune of Precision', icon: '🎯', xpPct: 3, goldPct: 3, power: 85, fatiguePct: 0, price: 850, desc: '+3% XP, +3% Gold & +85 Gear Power' },
  { id: 'ironwill', name: 'Rune of Iron Will', icon: '🛡️', xpPct: 2, goldPct: 2, power: 50, fatiguePct: 10, price: 760, desc: '-10% Daily Fatigue, +2% XP/Gold & +50 Power' },
];

export function getEnhanceCost(nextLevel) {
  return Math.max(380, nextLevel * 380);
}

export function computeAnvilBonuses(soloState = {}, equipped = {}) {
  const enhMap = soloState?.gearEnhancements && typeof soloState.gearEnhancements === 'object' ? soloState.gearEnhancements : {};
  const runeMap = soloState?.weaponRunes && typeof soloState.weaponRunes === 'object' ? soloState.weaponRunes : {};
  let xpBonusPct = 0;
  let goldBonusPct = 0;
  let fatigueReductionPct = 0;
  let powerScore = 0;
  for (const slot of ['weapon', 'armor', 'accessory']) {
    const id = equipped?.[slot];
    if (!id || !GEAR_BY_ID[id]) continue;
    const lvl = Math.max(0, Math.min(5, Number(enhMap[id]) || 0));
    if (lvl > 0) {
      xpBonusPct += lvl * 2;
      goldBonusPct += lvl * 2;
      powerScore += lvl * 45;
    }
    if (slot === 'weapon' && runeMap[id]) {
      const rune = WEAPON_RUNES.find(r => r.id === runeMap[id]);
      if (rune) {
        xpBonusPct += rune.xpPct;
        goldBonusPct += rune.goldPct;
        fatigueReductionPct += rune.fatiguePct;
        powerScore += rune.power;
      }
    }
  }
  return { xpBonusPct, goldBonusPct, fatigueReductionPct, powerScore };
}

// ===== #85 Key Alchemy (3 Lower Keys -> 1 Higher Key) =====
export const KEY_TRANSMUTE_RECIPES = [
  { from: 'C', to: 'B', cost: 3, label: '3× C-Keys → 1× B-Key', icon: '⚗️' },
  { from: 'B', to: 'A', cost: 3, label: '3× B-Keys → 1× A-Key', icon: '🔮' },
  { from: 'A', to: 'S', cost: 3, label: '3× A-Keys → 1× S-Key', icon: '👑' },
];

export function transmuteDungeonKeys(dungeonKeys = {}, fromRank = 'C') {
  const recipe = KEY_TRANSMUTE_RECIPES.find(r => r.from === fromRank);
  if (!recipe) return { ok: false, reason: 'Invalid key alchemy recipe.' };
  const cur = {
    C: Math.max(0, Number(dungeonKeys.C) || 0),
    B: Math.max(0, Number(dungeonKeys.B) || 0),
    A: Math.max(0, Number(dungeonKeys.A) || 0),
    S: Math.max(0, Number(dungeonKeys.S) || 0),
  };
  if (cur[recipe.from] < recipe.cost) {
    return { ok: false, reason: `Need ${recipe.cost} ${recipe.from}-Rank Keys to transmute 1 ${recipe.to}-Rank Key (you have ${cur[recipe.from]}).` };
  }
  cur[recipe.from] -= recipe.cost;
  cur[recipe.to] += 1;
  return { ok: true, keys: cur, recipe };
}

export function createKeyAlchemyBar({ soloState, onTransmute }) {
  const wrap = document.createElement('div');
  wrap.className = 'sl-key-alchemy-bar';
  const head = document.createElement('div');
  head.className = 'sl-key-alchemy-head';
  head.innerHTML = `<strong>⚗️ KEY ALCHEMY TRANSMUTATION</strong><small>Fuse 3 lower-rank keys into 1 higher-rank Instant Dungeon key</small>`;
  const row = document.createElement('div');
  row.className = 'sl-key-alchemy-btns';
  const keys = soloState?.dungeonKeys || { C: 0, B: 0, A: 0, S: 0 };
  for (const r of KEY_TRANSMUTE_RECIPES) {
    const canFuse = (Number(keys[r.from]) || 0) >= r.cost;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = canFuse ? 'mini-pill primary' : 'mini-pill is-soft-disabled';
    btn.textContent = `${r.icon} ${r.label} (${keys[r.from] || 0}/${r.cost})`;
    btn.addEventListener('click', () => onTransmute?.(r.from));
    row.append(btn);
  }
  wrap.append(head, row);
  return wrap;
}

// ===== #87 Web Speech Voice Announcer (Off / English / Japanese Isekai Anime System) & #92 Sound Pack & #96 Streamer Privacy Blur =====
export const VOICE_MODES = ['off', 'en', 'jp'];
let memoryVoiceMode = 'off';

let cachedSpeechVoices = [];
function refreshSpeechVoices() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const list = window.speechSynthesis.getVoices();
      if (Array.isArray(list) && list.length) cachedSpeechVoices = list;
    }
  } catch {}
  return cachedSpeechVoices;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshSpeechVoices();
  try {
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshSpeechVoices);
  } catch {}
}

export function getVoiceMode() {
  try {
    const savedMode = localStorage.getItem(VOICE_MODE_KEY);
    if (savedMode && VOICE_MODES.includes(savedMode)) {
      memoryVoiceMode = savedMode;
      return savedMode;
    }
    if (localStorage.getItem(VOICE_KEY) === '1') {
      memoryVoiceMode = 'en';
      return 'en';
    }
  } catch {
    return memoryVoiceMode;
  }
  return memoryVoiceMode;
}

export function setVoiceMode(mode = 'off') {
  const clean = VOICE_MODES.includes(mode) ? mode : 'off';
  memoryVoiceMode = clean;
  try {
    localStorage.setItem(VOICE_MODE_KEY, clean);
    localStorage.setItem(VOICE_KEY, clean === 'off' ? '0' : '1');
  } catch {}
  return clean;
}

export function cycleVoiceMode() {
  const cur = getVoiceMode();
  const next = VOICE_MODES[(VOICE_MODES.indexOf(cur) + 1) % VOICE_MODES.length];
  return setVoiceMode(next);
}

export function isVoiceAnnouncerEnabled() {
  return getVoiceMode() !== 'off';
}

export function setVoiceAnnouncerEnabled(val) {
  const next = typeof val === 'string' && VOICE_MODES.includes(val) ? val : (val ? 'en' : 'off');
  return setVoiceMode(next) !== 'off';
}

function pickBestVoiceForLang(mode = 'en') {
  const voices = refreshSpeechVoices();
  if (!voices.length) return null;
  if (mode === 'jp') {
    const jaVoices = voices.filter(v => /^ja(?:-|_|$)/i.test(v.lang || '') || /japanese|日本語/i.test(v.name || ''));
    if (!jaVoices.length) return null;
    // Prefer crisp Great-Sage / Isekai Anime System female & neural Japanese voices
    const preferred = [/nanami/i, /google\s*日本語/i, /kyoko/i, /haruka/i, /sayaka/i, /o-ren/i, /ayumi/i, /natural/i];
    for (const re of preferred) {
      const hit = jaVoices.find(v => re.test(v.name || ''));
      if (hit) return hit;
    }
    return jaVoices[0];
  }
  const enVoices = voices.filter(v => /^en(?:-|_|$)/i.test(v.lang || ''));
  if (!enVoices.length) return null;
  const preferredEn = [/aria/i, /jenny/i, /guy/i, /google us english/i, /samantha/i, /daniel/i, /natural/i];
  for (const re of preferredEn) {
    const hit = enVoices.find(v => re.test(v.name || ''));
    if (hit) return hit;
  }
  return enVoices[0];
}

/** Map GATEWORK English System Alerts to authentic Isekai Anime "Great Sage / System" Japanese lines + phonetic fallback. */
export function toJapaneseIsekaiSpeech(rawText = '') {
  const s = String(rawText || '').toUpperCase();
  if (/VOICE.*ONLINE|ISEKAI|JAPANESE/.test(s)) {
    return {
      ja: '告。システム音声、日本語モード起動。ようこそ、プレイヤー。',
      romaji: 'Koku. Shisutemu onsei, Nihongo moodo kidou. Youkoso, Pureiyaa.',
    };
  }
  if (/CRYSTAL SHATTERED|UNMEASURABLE/.test(s)) {
    return {
      ja: '警告！マナ測定クリスタル破損！規格外の魔力を検知しました！',
      romaji: 'Keikoku! Mana sokutei kurisutaru hason! Kikakugai no maryoku wo kenchi shimashita!',
    };
  }
  if (/JEJU|BERU/.test(s)) {
    return {
      ja: '告。済州島エスランクレイド制覇！蟻の王を討伐しました！',
      romaji: 'Koku. Chejutou esu-ranku reido seiha! Ari no ou wo toubatsu shimashita!',
    };
  }
  if (/QUALIFICATION|ACCEPT THE SYSTEM/.test(s)) {
    return {
      ja: '告。プレイヤーとなる資格を獲得しました。システムの招待を受諾しますか？',
      romaji: 'Koku. Pureiyaa to naru shikaku wo kakutoku shimashita. Shisutemu no shoutai wo judaku shimasu ka?',
    };
  }
  if (/HEART|ZERO POINT ZERO TWO/.test(s)) {
    return {
      ja: '警告！拒否すれば、ゼロコンマゼロ二秒後に心臓が停止します！受諾してください！',
      romaji: 'Keikoku! Kyohi sureba, zero konma zero ni byougo ni shinzou ga teishi shimasu!',
    };
  }
  if (/SEAL RESONANCE|PREPARING STAGE/.test(s)) {
    return {
      ja: '告。魔力共鳴を確認。クラス進化の封印解放を開始します！',
      romaji: 'Koku. Maryoku kyoumei wo kakunin. Kurasu shinka no fuuin kaihou wo kaishi shimasu!',
    };
  }
  if (/STAGE\s*\d|EVOLV|MYTHIC|AWAKENED.*STAGE/.test(s)) {
    return {
      ja: '封印破砕！クラス進化完了！新たな階位へ覚醒せよ！',
      romaji: 'Fuuin hasai! Kurasu shinka kanryou! Aratana kaii e kakusei seyo!',
    };
  }
  if (/LEVEL\s*UP|RANK\s*UP/.test(s)) {
    return {
      ja: '告。レベルアップ！ステータスが上昇しました。',
      romaji: 'Koku. Reberu appu! Suteetasu ga joushou shimashita.',
    };
  }
  if (/ARISE|SHADOW EXTRACT|EXTRACTED/.test(s)) {
    return {
      ja: 'シャドウ抽出…起きろ、アライズ！',
      romaji: 'Shadou chuushutsu... Okiro, Araizu!',
    };
  }
  if (/DOMAIN EXPANSION|ULTIMATE DOMAIN/.test(s)) {
    return {
      ja: '告。領域展開、発動！十分間、獲得報酬二倍、スキル消費マナゼロ！',
      romaji: 'Koku. Ryouiki tenkai, hatsudou! Juuppun-kan, kakutoku houshuu nibai, sukiru shouhi mana zero!',
    };
  }
  if (/CARTENON|DOUBLE DUNGEON TRIAL|3 COMMANDMENTS/.test(s)) {
    return {
      ja: '告。カルテノン神殿、二重ダンジョンの試練を突破しました！特別な報酬を授与します。',
      romaji: 'Koku. Karutenon shinden, nijuu danjon no shiren wo toppa shimashita! Tokubetsuna houshuu wo juyo shimasu.',
    };
  }
  if (/CHAIN RESONANCE|CHAIN COMBO/.test(s)) {
    return {
      ja: '告。スキル連鎖共鳴、発動！追加報酬と鍵ドロップ率が上昇しました！',
      romaji: 'Koku. Sukiru rensa kyoumei, hatsudou! Tsuika houshuu to kagi doroppu-ritsu ga joushou shimashita!',
    };
  }
  if (/INSTANT DUNGEON/.test(s)) {
    return {
      ja: '告。インスタンスダンジョン開放。シークレットゲートへ突入します。',
      romaji: 'Koku. Insutansu danjon kaihou. Shiikuretto geeto e totsunyuu shimasu.',
    };
  }
  if (/ACTIVE SKILL|SPRINT|RULER'S AUTHORITY|BLOODLUST|STEALTH|OVERCLOCK|BERSERK|FORTRESS|BLESSING|HAWK EYE/.test(s)) {
    return {
      ja: '告。ユニークスキル発動！魔力バフを展開します。',
      romaji: 'Koku. Yuniiku sukiru hatsudou! Maryoku bafu wo tenkai shimasu.',
    };
  }
  if (/DAILY QUEST/.test(s)) {
    return {
      ja: '告。デイリークエスト達成！報酬を獲得しました。',
      romaji: 'Koku. Deirii kuesuto tassei! Houshuu wo kakutoku shimashita.',
    };
  }
  if (/EMERGENCY/.test(s)) {
    return {
      ja: '緊急クエスト発生！ただちにゲートを確認してください！',
      romaji: 'Kinkyuu kuesuto hassei! Tadachini geeto wo kakunin shite kudasai!',
    };
  }
  if (/PENALTY/.test(s)) {
    return {
      ja: '警告！ペナルティゾーン発生。至急クエストを遂行してください。',
      romaji: 'Keikoku! Penaruti zoon hassei. Shikyuu kuesuto wo suikou shite kudasai.',
    };
  }
  if (/BOSS|CRITICAL/.test(s)) {
    return {
      ja: '告。ダンジョンボス討伐完了！見事な一撃です。',
      romaji: 'Koku. Danjon bosu toubatsu kanryou! Migotona ichigeki desu.',
    };
  }
  if (/CLASS:/.test(s)) {
    return {
      ja: '告。ジョブチェンジ完了。クラスがシステムに刻印されました。',
      romaji: 'Koku. Jobu chenji kanryou. Kurasu ga shisutemu ni kokuin saremashita.',
    };
  }
  if (/OFFER/.test(s)) {
    return {
      ja: '祝福します！オファー獲得、ダンジョン完全攻略です！',
      romaji: 'Shukufuku shimasu! Ofaa kakutoku, danjon kanzen kouryaku desu!',
    };
  }
  if (/INTERVIEW/.test(s)) {
    return {
      ja: '告。ボス戦、面接フェーズへ進行しました。',
      romaji: 'Koku. Bosu-sen, mensetsu feezu e shinkou shimashita.',
    };
  }
  if (/QUEST|APPLIED|SAVED/.test(s)) {
    return {
      ja: '告。クエストを受諾しました。健闘を祈ります。',
      romaji: 'Koku. Kuesuto wo judaku shimashita. Kentou wo inorimasu.',
    };
  }
  return {
    ja: '告。システム通知を確認しました。',
    romaji: 'Koku. Shisutemu tsuuchi wo kakunin shimashita.',
  };
}

export function announceSystemVoice(text, { forceMode = '' } = {}) {
  const mode = forceMode || getVoiceMode();
  if (mode === 'off' || !text) return;
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (mode === 'jp') {
      const jpVoice = pickBestVoiceForLang('jp');
      const line = toJapaneseIsekaiSpeech(text);
      const utter = new SpeechSynthesisUtterance(jpVoice ? line.ja : line.romaji);
      if (jpVoice) {
        utter.voice = jpVoice;
        utter.lang = jpVoice.lang || 'ja-JP';
      } else {
        utter.lang = 'ja-JP';
      }
      // Cool, crystalline Isekai Anime "Great Sage / System" cadence
      utter.rate = 1.05;
      utter.pitch = 1.12;
      utter.volume = 0.82;
      window.speechSynthesis.speak(utter);
      return;
    }
    const enVoice = pickBestVoiceForLang('en');
    const cleanEn = String(text).replace(/[^\w\s.,!:-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleanEn) return;
    const utter = new SpeechSynthesisUtterance(cleanEn);
    if (enVoice) {
      utter.voice = enVoice;
      utter.lang = enVoice.lang || 'en-US';
    } else {
      utter.lang = 'en-US';
    }
    utter.rate = 1.03;
    utter.pitch = 0.9;
    utter.volume = 0.78;
    window.speechSynthesis.speak(utter);
  } catch {}
}

export const SOUND_PACKS = ['classic', 'monarch', 'minimal'];
export function getSoundPack() {
  try {
    const v = localStorage.getItem(SOUND_PACK_KEY) || 'classic';
    return SOUND_PACKS.includes(v) ? v : 'classic';
  } catch {
    return 'classic';
  }
}

export function cycleSoundPack() {
  const cur = getSoundPack();
  const next = SOUND_PACKS[(SOUND_PACKS.indexOf(cur) + 1) % SOUND_PACKS.length];
  try { localStorage.setItem(SOUND_PACK_KEY, next); } catch {}
  return next;
}

export function isPrivacyBlurEnabled() {
  try { return localStorage.getItem(PRIVACY_BLUR_KEY) === '1'; } catch { return false; }
}

export function setPrivacyBlurEnabled(enabled) {
  const next = Boolean(enabled);
  try { localStorage.setItem(PRIVACY_BLUR_KEY, next ? '1' : '0'); } catch {}
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('is-privacy-blur', next);
  }
  return next;
}

// ===== #86 Hunter Chronicle Logbook =====
export function buildHunterChronicleEntries({ entries = [], soloState = {}, hunterState = {}, level = 1 } = {}) {
  const logs = [];
  logs.push({ date: 'AWAKENING', icon: '⚡', text: `Inscribed as ${hunterState.hunterName || 'HUNTER'} (${hunterState.hunterClass || 'ASSASSIN'}) — Current Level LV.${level}.` });
  if (soloState.equippedTitle) {
    logs.push({ date: 'TITLE', icon: '🏅', text: `Bearing Association Title: "${soloState.equippedTitle}".` });
  }
  if (soloState.towerClaimedFloor > 0) {
    logs.push({ date: 'TOWER', icon: '🏰', text: `Conquered Floor ${soloState.towerClaimedFloor} of the Demon Castle Career Tower.` });
  }
  if (soloState.bossClears > 0) {
    logs.push({ date: 'ARENA', icon: '👹', text: `Defeated ${soloState.bossClears} Interview Boss${soloState.bossClears === 1 ? '' : 'es'} in STAR Arena.` });
  }
  const sorted = [...entries]
    .filter(e => e && e.job)
    .sort((a, b) => String(b.appliedAt || b.savedAt || '').localeCompare(String(a.appliedAt || a.savedAt || '')))
    .slice(0, 10);
  for (const e of sorted) {
    const icon = e.status === 'Offer' ? '👑' : e.status === 'Interviewing' ? '🎯' : e.status === 'Applied' ? '⚔️' : '📌';
    logs.push({
      date: e.appliedAt || e.savedAt || 'RECENT',
      icon,
      text: `[${e.status}] ${e.job.title || 'Role'} at ${e.job.company || 'Employer'}`,
    });
  }
  return logs;
}

// ===== Modal Helpers for Endgame Systems =====
function ensureEndgameModal(id, titleText) {
  let dlg = document.getElementById(id);
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = id;
    dlg.className = 'sl-console-dialog sl-endgame-dialog';
    dlg.setAttribute('aria-label', titleText);
    dlg.addEventListener('click', e => {
      if (e.target === dlg) dlg.close();
    });
    document.body.append(dlg);
  }
  return dlg;
}

// #78 Titles & Chronicle Modal (+ #95 5-Stage Evolution Map button)
export function openHunterTitlesModal({ stats, soloState, hunterState, onEquipTitle, onOpenEvoMap }) {
  const dlg = ensureEndgameModal('sl-titles-dialog', 'Hunter Titles & Awakening Chronicle');
  const evaluated = evaluateHunterTitles(stats);
  const unlockedCount = evaluated.filter(t => t.unlocked).length;
  const chronicle = buildHunterChronicleEntries({
    entries: stats.entries || [],
    soloState,
    hunterState,
    level: stats.level || 1,
  });

  const render = () => {
    const activeTitle = soloState?.equippedTitle || '';
    dlg.innerHTML = `
      <div class="sl-console-shell" style="max-width:860px;">
        <div class="sl-console-head">
          <span class="sl-diamond" aria-hidden="true"><span>🏅</span></span>
          <strong>HUNTER TITLES CODEX &amp; AWAKENING CHRONICLE</strong>
          <kbd>${unlockedCount} / ${evaluated.length} UNLOCKED</kbd>
        </div>
        <div class="sl-shop-body" style="max-height:70vh;overflow:auto;padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
            <p class="sl-class-intro" style="margin:0;">Equip any unlocked Hunter Title for passive <strong>+XP%</strong> &amp; <strong>+Gold%</strong> bonuses and display it on Global Rankings &amp; your Hunter License.</p>
            <button type="button" class="mini-pill" id="sl-open-evo-tree-btn">🌳 View 5-Stage Class Evolution Tree</button>
          </div>
          <div class="sl-shop-grid" id="sl-titles-codex-grid"></div>
          <h3 style="margin:18px 0 8px;font-size:.86rem;letter-spacing:.08em;color:var(--mint,#38bdf8);">📜 HUNTER AWAKENING CHRONICLE</h3>
          <div class="sl-chronicle-list">
            ${chronicle.map(c => `<div class="sl-chronicle-row"><span>${c.icon} <strong>${c.date}</strong></span><span>${c.text.replace(/</g, '&lt;')}</span></div>`).join('')}
          </div>
        </div>
        <div class="sl-console-foot sl-class-foot">
          <span class="sl-admin-foot-note">Equipped Title: ${activeTitle ? `🏅 ${activeTitle}` : 'None (select an unlocked title above)'}</span>
          <button type="button" class="primary" data-close-dlg>Close</button>
        </div>
      </div>`;

    const grid = dlg.querySelector('#sl-titles-codex-grid');
    for (const t of evaluated) {
      const isEq = activeTitle === t.name;
      const card = document.createElement('div');
      card.className = `sl-shop-card${t.unlocked ? ' is-owned' : ' is-locked-title'}`;
      card.style.opacity = t.unlocked ? '1' : '0.62';
      card.innerHTML = `
        <div class="sl-shop-card-head">
          <strong class="gw-card-title-with-art">${renderTitleMedallionHtml(t.id, { size: 'md' })}<span>${t.name}</span></strong>
          <span class="sl-shop-price">+${t.xpPct}% XP · +${t.goldPct}% G</span>
        </div>
        <p>${t.reqText}</p>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      if (!t.unlocked) {
        btn.className = 'mini-pill is-soft-disabled';
        btn.textContent = '🔒 Locked';
        btn.disabled = true;
      } else if (isEq) {
        btn.className = 'mini-pill';
        btn.textContent = '✓ Equipped (Unequip)';
        btn.addEventListener('click', () => {
          onEquipTitle?.('');
          render();
        });
      } else {
        btn.className = 'primary';
        btn.textContent = '⚡ Equip Title';
        btn.addEventListener('click', () => {
          onEquipTitle?.(t.name);
          render();
        });
      }
      card.append(btn);
      grid.append(card);
    }
    dlg.querySelector('#sl-open-evo-tree-btn')?.addEventListener('click', () => {
      onOpenEvoMap?.();
    });
    dlg.querySelector('[data-close-dlg]')?.addEventListener('click', () => dlg.close());
  };

  render();
  if (!dlg.open) dlg.showModal();
}

// #95 & #2 Interactive 5-Stage Constellation Class Evolution Graph (All 246 Classes!)
export function openEvolutionTreePreviewModal({ currentClass = 'ASSASSIN', onPreviewCutscene = null } = {}) {
  const dlg = ensureEndgameModal('sl-evotree-dialog', '5-Stage Constellation Class Evolution Graph');
  let selectedBase = getBaseClass(currentClass) || 'ASSASSIN';
  let selectedS2Stat = (STAGE2_CLASSES[selectedBase]?.[0]?.stat) || 'INT';
  let inspectedNode = null;

  const syncDefaultInspect = () => {
    const s5 = (STAGE5_MYTHICS[selectedBase] || []).find(m => m.stat === selectedS2Stat) || STAGE5_MYTHICS[selectedBase]?.[0] || {};
    inspectedNode = {
      name: s5.name || selectedBase,
      stage: 5,
      req: `LV.100 (11,880 XP) · 100 ${selectedS2Stat}`,
      surge: s5.surgeLabel || 'MYTHIC SURGE',
      blurb: s5.blurb || CLASS_PROFILES[selectedBase]?.tagline || '',
      s2Stat: selectedS2Stat,
      s3Stat: '',
      color: s5.color || '#c084fc',
    };
  };
  syncDefaultInspect();

  const render = () => {
    const baseMeta = CLASS_PROFILES[selectedBase] || {};
    const s2List = STAGE2_CLASSES[selectedBase] || [];
    if (!s2List.some(b => b.stat === selectedS2Stat) && s2List[0]) {
      selectedS2Stat = s2List[0].stat;
      syncDefaultInspect();
    }
    const s3List = getStage3Branches(selectedBase, selectedS2Stat) || [];
    const s4List = STAGE4_MONARCHS[selectedBase] || [];
    const s5List = STAGE5_MYTHICS[selectedBase] || [];
    const activeS2Idx = Math.max(0, s2List.findIndex(b => b.stat === selectedS2Stat));
    const activeY = 20 + activeS2Idx * 20; // % anchor for SVG circuit beams

    const insp = inspectedNode || { name: selectedBase, stage: 1, req: 'LV.1 · Starting Class', surge: 'CLASS SURGE', blurb: baseMeta.tagline || '', s2Stat: selectedS2Stat, s3Stat: '', color: baseMeta.color || '#38bdf8' };

    dlg.innerHTML = `
      <div class="sl-console-shell" style="max-width:1040px;width:min(1040px,96vw);">
        <div class="sl-console-head">
          <span class="sl-diamond" aria-hidden="true"><span>🌌</span></span>
          <strong>5-STAGE CONSTELLATION EVOLUTION GRAPH · 246 CLASSES</strong>
          <kbd>${selectedBase} · [${selectedS2Stat}] LINEAGE</kbd>
        </div>
        <div class="sl-shop-body" style="max-height:76vh;overflow:auto;padding:16px;">
          <div class="gate-rank-pills" style="margin-bottom:12px;">
            ${BASE_CLASSES.map(b => `<button type="button" data-tree-base="${b}" aria-pressed="${b === selectedBase}">${renderClassArtHtml(b, { size: 'xs', preferHero: true })} <span>${b}</span></button>`).join('')}
          </div>

          <div class="sl-constellation-inspector" style="--insp-color:${insp.color || '#38bdf8'}">
            ${renderClassArtHtml(insp.name, { size: 'lg', preferHero: insp.stage === 1 || insp.stage === 5, baseClass: selectedBase, stage: insp.stage, stage2Stat: insp.s2Stat || selectedS2Stat, stage3Stat: insp.s3Stat || '', primaryColor: insp.color })}
            <div class="sl-constellation-insp-meta">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="sl-admin-pill is-mythic">STAGE ${insp.stage} / 5</span>
                <strong style="font-size:1.05rem;letter-spacing:.08em;">${insp.name}</strong>
                <span class="sl-admin-pill">${insp.req}</span>
                ${insp.surge ? `<span class="sl-admin-pill">SURGE: ${insp.surge}</span>` : ''}
              </div>
              <p style="margin:4px 0 0;font-size:.81rem;opacity:.9;">${insp.blurb}</p>
            </div>
            ${onPreviewCutscene ? `<button type="button" class="mini-pill is-highlight" id="sl-const-preview-cutscene" style="flex:0 0 auto;white-space:nowrap;">⚡ Preview Cutscene</button>` : ''}
          </div>

          <div class="sl-constellation-wrap">
            <svg class="sl-constellation-svg" viewBox="0 0 1000 320" preserveAspectRatio="none" aria-hidden="true">
              ${s2List.map((b, i) => {
                const y = 36 + i * 62;
                const isAct = b.stat === selectedS2Stat;
                return `<path d="M 110 160 C 175 160, 195 ${y}, 265 ${y}" stroke="${isAct ? (b.color || '#38bdf8') : 'rgba(148,163,184,0.22)'}" stroke-width="${isAct ? '3' : '1.4'}" fill="none" ${isAct ? '' : 'stroke-dasharray="4 4"'}/>`;
              }).join('')}
              ${s3List.map((c, i) => {
                const y2 = 36 + activeS2Idx * 62;
                const y3 = 36 + i * 62;
                return `<path d="M 355 ${y2} C 415 ${y2}, 435 ${y3}, 495 ${y3}" stroke="${c.color || '#38bdf8'}" stroke-opacity="0.65" stroke-width="1.9" fill="none"/>
                        <path d="M 585 ${y3} C 640 ${y3}, 660 ${y2}, 715 ${y2}" stroke="${c.color || '#a855f7'}" stroke-opacity="0.45" stroke-width="1.5" fill="none" stroke-dasharray="4 3"/>`;
              }).join('')}
              <path d="M 795 ${36 + activeS2Idx * 62} L 895 ${36 + activeS2Idx * 62}" stroke="#fde047" stroke-width="3.2" fill="none"/>
            </svg>

            <div class="sl-constellation-cols">
              <div class="sl-const-col">
                <small class="sl-const-head">STG 1 · LV.1 BASE</small>
                <button type="button" class="sl-const-node is-active" data-const-node="base" style="--node-color:${baseMeta.color || '#38bdf8'}">
                  ${renderClassArtHtml(selectedBase, { size: 'md', preferHero: true })}
                  <span><b>${selectedBase}</b><small>0 XP · Start</small></span>
                </button>
              </div>

              <div class="sl-const-col">
                <small class="sl-const-head">STG 2 · LV.25 (CLICK STAT)</small>
                ${s2List.map(b => `
                  <button type="button" class="sl-const-node${b.stat === selectedS2Stat ? ' is-active' : ''}" data-s2-stat="${b.stat}" style="--node-color:${b.color || '#38bdf8'}">
                    ${renderClassArtHtml(b.name, { size: 'sm', preferHero: false, baseClass: selectedBase, stage: 2, stage2Stat: b.stat, primaryColor: b.color })}
                    <span><b>${b.name}</b><small>[${b.stat} 25] Click branch</small></span>
                  </button>`).join('')}
              </div>

              <div class="sl-const-col">
                <small class="sl-const-head">STG 3 · LV.50 (${selectedS2Stat}×STAT)</small>
                ${s3List.map(c => `
                  <button type="button" class="sl-const-node${insp.name === c.name ? ' is-focused' : ''}" data-s3-stat="${c.stat}" style="--node-color:${c.color || '#38bdf8'}">
                    ${renderClassArtHtml(c.name, { size: 'sm', preferHero: false, baseClass: selectedBase, stage: 3, stage2Stat: selectedS2Stat, stage3Stat: c.stat, primaryColor: c.color })}
                    <span><b>${c.name}</b><small>${c.comboTag} · ${c.isPure ? 'Pure' : 'Hybrid'}</small></span>
                  </button>`).join('')}
              </div>

              <div class="sl-const-col">
                <small class="sl-const-head">STG 4 · LV.75 MONARCH</small>
                ${s4List.map(m => `
                  <button type="button" class="sl-const-node${m.stat === selectedS2Stat ? ' is-active' : ''}" data-s4-stat="${m.stat}" style="--node-color:${m.color || '#a855f7'}">
                    ${renderClassArtHtml(m.name, { size: 'sm', preferHero: false, baseClass: selectedBase, stage: 4, stage2Stat: m.stat, primaryColor: m.color })}
                    <span><b>${m.name}</b><small>[${m.stat} 75] Monarch</small></span>
                  </button>`).join('')}
              </div>

              <div class="sl-const-col">
                <small class="sl-const-head">STG 5 · LV.100 MYTHIC</small>
                ${s5List.map(m => `
                  <button type="button" class="sl-const-node is-mythic-node${m.stat === selectedS2Stat ? ' is-active' : ''}" data-s5-stat="${m.stat}" style="--node-color:${m.color || '#fde047'}">
                    ${renderClassArtHtml(m.name, { size: 'sm', preferHero: true, baseClass: selectedBase, stage: 5, stage2Stat: m.stat, primaryColor: m.color })}
                    <span><b>${m.name}</b><small>[${m.stat} 100] Mythic</small></span>
                  </button>`).join('')}
              </div>
            </div>
          </div>
        </div>
        <div class="sl-console-foot sl-class-foot">
          <span class="sl-admin-foot-note">Click any Stage 2 Stat Node to re-route the Constellation Circuits &amp; reveal all 5 Stage-3 Pure/Hybrid Stat-Combos · Active: ${currentClass}</span>
          <button type="button" class="primary" data-close-dlg>Close</button>
        </div>
      </div>`;

    dlg.querySelectorAll('[data-tree-base]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedBase = btn.dataset.treeBase;
        selectedS2Stat = STAGE2_CLASSES[selectedBase]?.[0]?.stat || 'INT';
        syncDefaultInspect();
        render();
      });
    });
    dlg.querySelector('[data-const-node="base"]')?.addEventListener('click', () => {
      inspectedNode = { name: selectedBase, stage: 1, req: 'LV.1 (0 XP) · Starting Base Class', surge: CLASS_PROFILES[selectedBase]?.tagline?.slice(0, 28) || 'BASE', blurb: baseMeta.tagline || '', s2Stat: selectedS2Stat, s3Stat: '', color: baseMeta.color || '#38bdf8' };
      render();
    });
    dlg.querySelectorAll('[data-s2-stat]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedS2Stat = btn.dataset.s2Stat;
        const hit = s2List.find(x => x.stat === selectedS2Stat) || {};
        inspectedNode = { name: hit.name, stage: 2, req: `LV.25 (2,880 XP) · 25 ${selectedS2Stat}`, surge: hit.surgeLabel || '', blurb: hit.blurb || '', s2Stat: selectedS2Stat, s3Stat: '', color: hit.color || '#38bdf8' };
        render();
      });
    });
    dlg.querySelectorAll('[data-s3-stat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const st3 = btn.dataset.s3Stat;
        const hit = s3List.find(x => x.stat === st3) || {};
        inspectedNode = { name: hit.name, stage: 3, req: `LV.50 (5,880 XP) · ${hit.comboTag} (50 ${st3})`, surge: hit.comboTag || '', blurb: hit.blurb || '', s2Stat: selectedS2Stat, s3Stat: st3, color: hit.color || '#38bdf8' };
        render();
      });
    });
    dlg.querySelectorAll('[data-s4-stat]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedS2Stat = btn.dataset.s4Stat;
        const hit = s4List.find(x => x.stat === selectedS2Stat) || {};
        inspectedNode = { name: hit.name, stage: 4, req: `LV.75 (8,880 XP) · 75 ${selectedS2Stat}`, surge: hit.surgeLabel || '', blurb: hit.blurb || '', s2Stat: selectedS2Stat, s3Stat: '', color: hit.color || '#a855f7' };
        render();
      });
    });
    dlg.querySelectorAll('[data-s5-stat]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedS2Stat = btn.dataset.s5Stat;
        const hit = s5List.find(x => x.stat === selectedS2Stat) || {};
        inspectedNode = { name: hit.name, stage: 5, req: `LV.100 (11,880 XP) · 100 ${selectedS2Stat}`, surge: hit.surgeLabel || '', blurb: hit.blurb || '', s2Stat: selectedS2Stat, s3Stat: '', color: hit.color || '#fde047' };
        render();
      });
    });
    dlg.querySelector('#sl-const-preview-cutscene')?.addEventListener('click', () => {
      dlg.close();
      document.getElementById('sl-titles-dialog')?.close?.();
      onPreviewCutscene?.({
        ...insp,
        baseClass: selectedBase,
        reopenTree: () => openEvolutionTreePreviewModal({ currentClass, onPreviewCutscene }),
      });
    });
    dlg.querySelector('[data-close-dlg]')?.addEventListener('click', () => dlg.close());
  };

  render();
  if (!dlg.open) dlg.showModal();
}

// #80 Demon Castle 100-Floor Career Tower Modal
export function openDemonCastleModal({ stats, soloState, onClaimFloor }) {
  const dlg = ensureEndgameModal('sl-tower-dialog', 'Demon Castle 100-Floor Career Tower');
  const render = () => {
    const prog = computeDemonCastleProgress(stats, soloState?.towerClaimedFloor || 0);
    dlg.innerHTML = `
      <div class="sl-console-shell" style="max-width:820px;">
        <div class="sl-console-head">
          <span class="sl-diamond" aria-hidden="true"><span>🏰</span></span>
          <strong>DEMON CASTLE · 100-FLOOR CAREER TOWER</strong>
          <kbd>FLOOR ${prog.highestCleared} / 100</kbd>
        </div>
        <div class="sl-shop-body" style="max-height:68vh;overflow:auto;padding:16px;">
          <p class="sl-class-intro">Ascend the 100-Floor Demon Castle by hitting real career &amp; Awakening milestones. Claim every cleared floor chest in order for massive Hunter Gold &amp; Dungeon Keys!</p>
          <div style="display:grid;gap:9px;" id="sl-tower-floors"></div>
        </div>
        <div class="sl-console-foot sl-class-foot">
          <span class="sl-admin-foot-note">Highest Claimed Chest: Floor ${prog.claimedFloor} · Defeat Baran at Floor 100 for +450 G &amp; 1 S-Key!</span>
          <button type="button" class="primary" data-close-dlg>Close</button>
        </div>
      </div>`;
    const list = dlg.querySelector('#sl-tower-floors');
    for (const f of prog.floors) {
      const row = document.createElement('div');
      row.className = `sl-shop-card${f.claimed ? ' is-owned' : ''}`;
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.gap = '12px';
      row.style.flexWrap = 'wrap';
      const rewardLabel = `🪙 +${f.gold}\u00A0G${f.keyRank ? ` · 🔑 +1\u00A0${f.keyRank}\u2011Key` : ''}`;
      row.innerHTML = `
        <div class="gw-boss-floor-head" style="flex:1 1 280px;min-width:0;">
          ${renderItemArtHtml(`floor-${f.floor}`, { size: 'md' })}
          <div style="min-width:0;">
            <strong>FLOOR ${f.floor} · ${f.boss}</strong>
            <p style="margin:3px 0 0;font-size:.8rem;opacity:.85;">Requirement: ${f.reqText} · Reward: <strong style="white-space:nowrap;">${rewardLabel}</strong></p>
          </div>
        </div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.whiteSpace = 'nowrap';
      btn.style.flexShrink = '0';
      if (f.claimed) {
        btn.className = 'mini-pill';
        btn.textContent = '✓ Chest Claimed';
        btn.disabled = true;
      } else if (f.claimable) {
        btn.className = 'primary';
        btn.textContent = `🎁 Claim ${rewardLabel}`;
        btn.addEventListener('click', () => {
          onClaimFloor?.(f);
          render();
        });
      } else {
        btn.className = 'mini-pill is-soft-disabled';
        btn.textContent = '🔒 Floor Locked';
        btn.disabled = true;
      }
      row.append(btn);
      list.append(row);
    }
    dlg.querySelector('[data-close-dlg]')?.addEventListener('click', () => dlg.close());
  };
  render();
  if (!dlg.open) dlg.showModal();
}

// #81 & #82 Blacksmith Rune Anvil Modal
export function openBlacksmithAnvilModal({ soloState, getGold, onEnhanceGear, onSocketRune }) {
  const dlg = ensureEndgameModal('sl-anvil-dialog', 'Blacksmith Rune Anvil');
  const render = () => {
    const ownedIds = Array.isArray(soloState?.ownedGearIds) ? soloState.ownedGearIds : [];
    const enhMap = soloState?.gearEnhancements || {};
    const runeMap = soloState?.weaponRunes || {};
    const gold = Number(getGold?.() || 0);
    const ownedItems = ownedIds.map(id => GEAR_BY_ID[id]).filter(Boolean);

    dlg.innerHTML = `
      <div class="sl-console-shell" style="max-width:840px;">
        <div class="sl-console-head">
          <span class="sl-diamond" aria-hidden="true"><span>🔨</span></span>
          <strong>HUNTER BLACKSMITH · RUNE ANVIL &amp; ENHANCEMENT</strong>
          <kbd>🪙 ${gold.toLocaleString()} G</kbd>
        </div>
        <div class="sl-shop-body" style="max-height:68vh;overflow:auto;padding:16px;">
          <p class="sl-class-intro">Temper owned weapons, armor &amp; relics up to <strong>+5</strong> (+2% XP, +2% Gold &amp; +45 Power per tier) and socket an Elemental Rune Stone onto your Weapons!</p>
          <div id="sl-anvil-items" style="display:grid;gap:12px;"></div>
        </div>
        <div class="sl-console-foot sl-class-foot">
          <span class="sl-admin-foot-note">Enhancements &amp; socketed Runes persist to Cloud Sync automatically.</span>
          <button type="button" class="primary" data-close-dlg>Close</button>
        </div>
      </div>`;

    const wrap = dlg.querySelector('#sl-anvil-items');
    if (!ownedItems.length) {
      wrap.innerHTML = `<div class="sl-shop-card"><p style="margin:0;">You haven't forged any gear yet. Open <strong>🗡️ Gear</strong> first to acquire a class weapon, armor, or relic, then temper it here!</p></div>`;
    } else {
      for (const item of ownedItems) {
        const lvl = Math.max(0, Math.min(5, Number(enhMap[item.id]) || 0));
        const nextCost = getEnhanceCost(lvl + 1);
        const curRune = runeMap[item.id] || '';
        const card = document.createElement('div');
        card.className = 'sl-shop-card';
        card.innerHTML = `
          <div class="sl-shop-card-head">
            <strong class="gw-card-title-with-art">${renderItemArtHtml(item.id, { size: 'md' })}<span>${item.name} ${lvl > 0 ? `<span style="color:#fbbf24;">+${lvl}</span>` : ''}</span></strong>
            <span class="sl-shop-price">${item.slot.toUpperCase()} · Base +${item.xpPct}% XP / +${item.goldPct}% G</span>
          </div>
          <p style="margin:4px 0 8px;">Anvil Bonus: +${lvl * 2}% XP · +${lvl * 2}% Gold · +${lvl * 45} Power</p>`;
        const actRow = document.createElement('div');
        actRow.style.display = 'flex';
        actRow.style.flexWrap = 'wrap';
        actRow.style.gap = '8px';

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        if (lvl >= 5) {
          upBtn.className = 'mini-pill';
          upBtn.textContent = '★ MAX +5 TEMPERED';
          upBtn.disabled = true;
        } else {
          upBtn.className = gold >= nextCost ? 'primary' : 'mini-pill is-soft-disabled';
          upBtn.textContent = `🔨 Temper to +${lvl + 1} (🪙 ${nextCost} G)`;
          upBtn.addEventListener('click', () => {
            onEnhanceGear?.(item.id, lvl + 1, nextCost);
            render();
          });
        }
        actRow.append(upBtn);

        if (item.slot === 'weapon') {
          for (const rune of WEAPON_RUNES) {
            const isSocketed = curRune === rune.id;
            const rBtn = document.createElement('button');
            rBtn.type = 'button';
            rBtn.className = isSocketed ? 'mini-pill is-highlight' : 'mini-pill';
            rBtn.title = rune.desc;
            rBtn.innerHTML = isSocketed
              ? `✓ ${renderItemArtHtml(`rune-${rune.id}`, { size: 'xs' })} <span>${rune.name}</span>`
              : `${renderItemArtHtml(`rune-${rune.id}`, { size: 'xs' })} <span>Socket ${rune.name} (${rune.price} G)</span>`;
            rBtn.disabled = isSocketed;
            rBtn.addEventListener('click', () => {
              onSocketRune?.(item.id, rune);
              render();
            });
            actRow.append(rBtn);
          }
        }
        card.append(actRow);
        wrap.append(card);
      }
    }
    dlg.querySelector('[data-close-dlg]')?.addEventListener('click', () => dlg.close());
  };
  render();
  if (!dlg.open) dlg.showModal();
}

// #79 Class-Adaptive Offline 4h+ Recon Patrol Modal (Shadow Soldiers ONLY for Shadow Monarch!)
export function openShadowPatrolModal({ freshJobs = [], hoursAway = 4, hunterClass = 'ASSASSIN', onOpenJob, onClaimPatrol } = {}) {
  const pm = getClassPatrolMeta(hunterClass);
  const dlg = ensureEndgameModal('sl-patrol-dialog', `${pm.patrolName} Recon Briefing`);
  dlg.setAttribute('aria-label', `${pm.patrolName} Recon Briefing`);
  const picks = freshJobs.slice(0, 3);
  dlg.innerHTML = `
    <div class="sl-console-shell" style="max-width:660px;">
      <div class="sl-console-head">
        <span class="sl-diamond" aria-hidden="true"><span>${pm.icon}</span></span>
        <strong>${pm.patrolTitle}</strong>
        <kbd>${Math.max(1, Math.round(hoursAway))}H PATROL</kbd>
      </div>
      <div class="sl-shop-body" style="padding:16px;">
        <p class="sl-class-intro">Your ${pm.unitNames} patrolled live Philippine &amp; Remote employer gates while you were offline and isolated ${picks.length || 'the latest'} high-priority targets:</p>
        <div id="sl-patrol-list" style="display:grid;gap:8px;margin-bottom:12px;"></div>
      </div>
      <div class="sl-console-foot sl-class-foot">
        <button type="button" class="mini-pill" id="sl-patrol-claim">🪙 Claim +3 G ${pm.patrolName} Bounty</button>
        <button type="button" class="primary" data-close-dlg>Dismiss Report</button>
      </div>
    </div>`;
  const list = dlg.querySelector('#sl-patrol-list');
  if (!picks.length) {
    list.innerHTML = `<p style="opacity:.8;font-size:.85rem;">Live gates are currently synchronizing — click Scan in Find jobs to deploy a fresh ${pm.sweepNoun}.</p>`;
  } else {
    for (const job of picks) {
      const row = document.createElement('div');
      row.className = 'sl-inst-job-row';
      row.innerHTML = `<div class="sl-inst-job-meta"><strong>${(job.title || 'Role').replace(/</g, '&lt;')}</strong><small>${(job.company || 'Employer').replace(/</g, '&lt;')} · ${(job.location || 'Remote').replace(/</g, '&lt;')}</small></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'primary';
      btn.textContent = 'Inspect →';
      btn.addEventListener('click', () => {
        dlg.close();
        onOpenJob?.(job);
      });
      row.append(btn);
      list.append(row);
    }
  }
  const claimBtn = dlg.querySelector('#sl-patrol-claim');
  claimBtn?.addEventListener('click', () => {
    claimBtn.disabled = true;
    claimBtn.textContent = '✓ +3 G Claimed';
    onClaimPatrol?.();
  });
  dlg.querySelector('[data-close-dlg]')?.addEventListener('click', () => dlg.close());
  if (!dlg.open) dlg.showModal();
}

// #99 & #103 System Diagnostics, Storage Health & 5-Point Restore Vault
export function openDiagnosticsAndRestoreModal({ account, feedsCount = 0, jobsCount = 0, workerActive = false, onRestoreSnapshot }) {
  const dlg = ensureEndgameModal('sl-diagnostics-dialog', 'System Diagnostics & Restore Vault');
  let usedBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      usedBytes += (k.length + (localStorage.getItem(k) || '').length) * 2;
    }
  } catch {}
  const usedKb = Math.round(usedBytes / 1024);
  const pctQuota = Math.min(100, Math.round((usedKb / 5120) * 100));
  const swActive = Boolean(typeof navigator !== 'undefined' && navigator.serviceWorker?.controller);
  const snapshots = account?.getSnapshots?.() || [];
  const signedIn = Boolean(account?.isSignedIn?.());

  dlg.innerHTML = `
    <div class="sl-console-shell" style="max-width:760px;">
      <div class="sl-console-head">
        <span class="sl-diamond" aria-hidden="true"><span>🩺</span></span>
        <strong>SYSTEM DIAGNOSTICS, STORAGE HEALTH &amp; 5-POINT RESTORE</strong>
        <kbd>${usedKb} KB (${pctQuota}%)</kbd>
      </div>
      <div class="sl-shop-body" style="max-height:68vh;overflow:auto;padding:16px;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px;">
          <div class="sl-shop-card"><strong>Storage Quota</strong><p style="margin:4px 0 0;">${usedKb} KB / ~5,120 KB (${pctQuota}%)</p></div>
          <div class="sl-shop-card"><strong>Live Gate Feeds</strong><p style="margin:4px 0 0;">${feedsCount} sources · ${jobsCount} roles</p></div>
          <div class="sl-shop-card"><strong>Search Worker</strong><p style="margin:4px 0 0;">${workerActive ? '✓ Off-Thread Active' : 'Main-Thread Fallback'}</p></div>
          <div class="sl-shop-card"><strong>Cloud &amp; PWA Shell</strong><p style="margin:4px 0 0;">${signedIn ? '✓ Cloud Synced' : 'Local Guest'} · ${swActive ? 'PWA Ready' : 'Web Live'}</p></div>
        </div>
        <h3 style="margin:12px 0 8px;font-size:.86rem;letter-spacing:.08em;color:var(--mint,#38bdf8);">⏪ 5-POINT AUTO-SNAPSHOT RESTORE HISTORY</h3>
        <div id="sl-restore-points-list" style="display:grid;gap:8px;"></div>
      </div>
      <div class="sl-console-foot sl-class-foot">
        <span class="sl-admin-foot-note">Snapshots auto-record before cloud merges and major syncs.</span>
        <button type="button" class="primary" data-close-dlg>Close</button>
      </div>
    </div>`;

  const list = dlg.querySelector('#sl-restore-points-list');
  if (!snapshots.length) {
    list.innerHTML = `<div class="sl-shop-card"><p style="margin:0;">No local snapshots recorded yet — make any pipeline or profile update to auto-capture restore points.</p></div>`;
  } else {
    snapshots.forEach((snap, idx) => {
      const row = document.createElement('div');
      row.className = 'sl-inst-job-row';
      const ts = snap.savedAt ? new Date(snap.savedAt).toLocaleString('en-PH', { timeZone: 'Asia/Manila' }) : `Point #${idx + 1}`;
      const qCount = Array.isArray(snap.state?.applications) ? snap.state.applications.length : 0;
      const bXp = Number(snap.state?.filters?.soloSystem?.bonusXp) || 0;
      row.innerHTML = `<div class="sl-inst-job-meta"><strong>Snapshot #${idx + 1} · ${ts} PHT</strong><small>${qCount} Pipeline quests · +${bXp} Bonus XP · ${(snap.state?.resumeText || '').length} résumé chars</small></div>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-pill primary';
      btn.textContent = '↺ Restore';
      btn.addEventListener('click', () => {
        onRestoreSnapshot?.(snap.state);
        dlg.close();
      });
      row.append(btn);
      list.append(row);
    });
  }
  dlg.querySelector('[data-close-dlg]')?.addEventListener('click', () => dlg.close());
  if (!dlg.open) dlg.showModal();
}

// ===== #3 Cartenon Temple "Double Dungeon Trial" Mini-Event (Architect's 3 Commandments) =====
export function buildCartenonTrialQuestions(job = {}) {
  const title = String(job?.title || 'Remote Specialist').trim();
  const company = String(job?.company || 'Employer').trim();
  const blob = `${title} ${job?.location || ''} ${job?.description || ''}`;
  const isRemote = /\b(?:remote|work from home|wfh|anywhere|distributed|async)\b/i.test(blob);
  const seed = Array.from(String(job?.id || title)).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rotate = (arr, shift) => arr.map((_, i) => arr[(i + shift) % arr.length]);

  const q1Opts = rotate(
    [
      { label: `${title} @ ${company}`, ok: true },
      { label: 'Unpaid Door-to-Door Field Canvasser (Commission Only)', ok: false },
      { label: 'Heavy Forklift Yard Loader (Mandatory Relocation)', ok: false },
    ],
    seed % 3
  );
  const q2Opts = rotate(
    [
      {
        label: isRemote
          ? 'Remote / Distributed Gate — Verify PH timezone overlap & async deliverables'
          : 'On-Site / Hybrid PH Gate — Verify office location & shift schedule',
        ok: true,
      },
      { label: 'Pay an upfront processing fee before reading the job description', ok: false },
      { label: 'Send an untailored blank file without checking qualifications', ok: false },
    ],
    (seed + 1) % 3
  );
  const q3Opts = rotate(
    [
      { label: 'Weave Missing ATS Keywords Truthfully & Strike While Gate Is Fresh', ok: true },
      { label: 'Fabricate fake degrees and copy-paste lorem ipsum', ok: false },
      { label: 'Abandon the Altar without logging or tracking the quest', ok: false },
    ],
    (seed + 2) % 3
  );

  return [
    {
      num: 'COMMANDMENT I',
      law: 'WORSHIP THE SOVEREIGN — IDENTIFY THE TRUE GATE',
      prompt: 'Which target contract stands before the Altar?',
      options: q1Opts,
    },
    {
      num: 'COMMANDMENT II',
      law: 'PRAISE THE SYSTEM — VERIFY TELEMETRY & SAFETY',
      prompt: 'What is the true tactical reading for this gate?',
      options: q2Opts,
    },
    {
      num: 'COMMANDMENT III',
      law: 'PROVE YOUR FAITH — SEAL THE RAID PROTOCOL',
      prompt: 'How does an Awakened Hunter clear this Double Dungeon?',
      options: q3Opts,
    },
  ];
}

export function openCartenonTrialModal({ job, alreadyCleared = false, audio = null, onTrialCleared, onOpenForge } = {}) {
  if (!job) return;
  const dlg = ensureEndgameModal('sl-cartenon-dialog', 'Cartenon Temple Double Dungeon Trial');
  const questions = buildCartenonTrialQuestions(job);
  const picks = [-1, -1, -1];
  let secondsLeft = 18;
  let finished = Boolean(alreadyCleared);
  let timerId = 0;

  const stopTimer = () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = 0;
    }
  };
  const closeClean = () => {
    stopTimer();
    audio?.setBattleIntensity?.(false);
    dlg.close();
  };

  audio?.setBattleIntensity?.(true);

  const render = (statusMsg = '', statusTone = '') => {
    const allCorrect = questions.every((q, idx) => q.options[picks[idx]]?.ok);
    const pct = Math.max(0, Math.round((secondsLeft / 18) * 100));
    dlg.innerHTML = `
      <div class="sl-console-shell sl-cartenon-shell" style="max-width:740px;">
        <div class="sl-console-head">
          <span class="sl-diamond" aria-hidden="true"><span>🌀</span></span>
          <strong>CARTENON TEMPLE · DOUBLE DUNGEON TRIAL · 神殿の試練</strong>
          <kbd id="sl-cartenon-timer">${finished ? 'SEAL BROKEN' : `${secondsLeft}S SURVIVAL`}</kbd>
        </div>
        <div class="sl-shop-body" style="max-height:74vh;overflow:auto;padding:16px;display:grid;gap:12px;">
          <div class="sl-cartenon-altar">
            <div class="sl-cartenon-altar-top">
              <span class="sl-admin-pill is-mythic">ARCHITECT'S 3 COMMANDMENTS</span>
              <strong>${(job.title || 'Double Dungeon Gate').replace(/</g, '&lt;')} · ${(job.company || 'Employer').replace(/</g, '&lt;')}</strong>
            </div>
            <p style="margin:4px 0 8px;font-size:.8rem;opacity:.88;">Obey all 3 Commandments of the Cartenon Temple Altar before the 18s timer expires to shatter the Hidden Statue Seal for <strong>+6 XP · +12 G · +10% Domain Charge · +1 C-Key</strong>!</p>
            <div class="sl-cartenon-timer-bar"><div id="sl-cartenon-timer-fill" style="width:${finished ? 100 : pct}%"></div></div>
          </div>
          ${statusMsg ? `<div class="sl-cartenon-feedback ${statusTone}">${statusMsg}</div>` : ''}
          <div style="display:grid;gap:10px;">
            ${questions.map((q, qi) => `
              <div class="sl-shop-card sl-cartenon-tablet">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <strong style="color:#c084fc;font-size:.8rem;letter-spacing:.08em;">${q.num} · ${q.law}</strong>
                  <span class="sl-admin-pill">${picks[qi] >= 0 ? (finished && q.options[picks[qi]]?.ok ? '✓ SEALED' : 'SELECTED') : 'AWAITING OATH'}</span>
                </div>
                <p style="margin:0 0 8px;font-size:.82rem;">${q.prompt}</p>
                <div style="display:grid;gap:6px;">
                  ${q.options.map((opt, oi) => `
                    <button type="button" class="sl-cartenon-opt${picks[qi] === oi ? ' is-picked' : ''}${finished && opt.ok ? ' is-correct' : ''}" data-q="${qi}" data-o="${oi}" ${finished ? 'disabled' : ''}>
                      <span>${['I', 'II', 'III'][oi]}. ${opt.label.replace(/</g, '&lt;')}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="sl-console-foot sl-class-foot">
          ${
            finished
              ? `<span class="sl-admin-foot-note">✦ Cartenon Temple Trial Conquered — Double Dungeon blessing unlocked!</span>
                 <button type="button" class="mini-pill is-highlight" id="sl-cartenon-forge">✨ Open Application Forge</button>
                 <button type="button" class="primary" id="sl-cartenon-close">Done</button>`
              : `<span class="sl-admin-foot-note">Select 1 answer on each of the 3 Stone Tablets, then strike the Altar!</span>
                 ${secondsLeft <= 0 ? `<button type="button" class="mini-pill" id="sl-cartenon-retry">↻ Retry Trial (25s)</button>` : `<button type="button" class="primary" id="sl-cartenon-submit" ${picks.some(p => p < 0) ? 'disabled' : ''}>⚡ Obey 3 Commandments</button>`}
                 <button type="button" class="mini-pill" id="sl-cartenon-close">Retreat</button>`
          }
        </div>
      </div>`;

    dlg.querySelectorAll('[data-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (finished || secondsLeft <= 0) return;
        const qi = Number(btn.dataset.q);
        const oi = Number(btn.dataset.o);
        picks[qi] = oi;
        audio?.play?.('ping');
        render();
      });
    });

    dlg.querySelector('#sl-cartenon-submit')?.addEventListener('click', () => {
      if (finished || picks.some(p => p < 0)) return;
      if (allCorrect) {
        finished = true;
        stopTimer();
        audio?.play?.('evo-fanfare');
        announceSystemVoice('Cartenon Temple Double Dungeon Trial cleared! Special rewards granted.');
        onTrialCleared?.(job);
        render('⚡ SEAL SHATTERED! You survived the Cartenon Temple Double Dungeon Trial (+6 XP · +12 G · +10% Domain · +1 C-Key)!', 'is-win');
      } else {
        audio?.play?.('penalty');
        render('⚠ THE STONE STATUE EYES GLOW CRIMSON — One or more Commandments were broken! Adjust your answers before time runs out!', 'is-err');
      }
    });

    dlg.querySelector('#sl-cartenon-retry')?.addEventListener('click', () => {
      secondsLeft = 18;
      picks[0] = -1; picks[1] = -1; picks[2] = -1;
      startCountdown();
      render();
    });

    dlg.querySelector('#sl-cartenon-forge')?.addEventListener('click', () => {
      closeClean();
      onOpenForge?.(job);
    });
    dlg.querySelector('#sl-cartenon-close')?.addEventListener('click', closeClean);
  };

  const startCountdown = () => {
    stopTimer();
    if (finished) return;
    timerId = setInterval(() => {
      if (!dlg.open || finished) {
        stopTimer();
        return;
      }
      secondsLeft = Math.max(0, secondsLeft - 1);
      const tEl = dlg.querySelector('#sl-cartenon-timer');
      const fEl = dlg.querySelector('#sl-cartenon-timer-fill');
      if (tEl) tEl.textContent = secondsLeft > 0 ? `${secondsLeft}S SURVIVAL` : 'TIME EXPIRED';
      if (fEl) fEl.style.width = `${Math.max(0, Math.round((secondsLeft / 18) * 100))}%`;
      if (secondsLeft <= 0) {
        stopTimer();
        audio?.play?.('penalty');
        render('⏳ SURVIVAL TIMER EXPIRED — Click "Retry Trial (25s)" to challenge the Architect again!', 'is-err');
      }
    }, 1000);
  };

  render(alreadyCleared ? '✓ You have already conquered this gate’s Cartenon Temple Trial!' : '', alreadyCleared ? 'is-win' : '');
  if (!dlg.open) dlg.showModal();
  if (!finished) startCountdown();
}
