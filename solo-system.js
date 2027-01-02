/**
 * GATEWORK — Solo Leveling System Engine (solo-system.js)
 * Houses:
 *  - #1 First-Time Player Awakening Intro ("Will you accept?")
 *  - #2 Daily Quest ("Strength Training") + Penalty Zone + Midnight PHT Timer
 *  - #3 Interactive Dungeon Boss Battle (Interview Prep)
 *  - #4 Interactive Shadow Extraction ("ARISE") + Named Commander Ranks
 *  - #5 Red Gate & Double Dungeon Live Feed Modifiers
 *  - #6 System Shop & Hunter Gold (Monarch Auras, License Frames, Consumables)
 *  - #7 Live Mana Gate Radar Scanner
 *  - #8 Hunters Association Global Leaderboard
 *  - #9 Expanded WebAudio System Soundscape & Optional Dungeon Ambient Drone
 *  - #10 LV.20 & LV.50 Dramatic Awakening Cutscene
 *  - #11 "GATE CLEARED!" Victory Card PNG Generator
 *  - #12 Typewriter System Narration
 */

import { CLASS_PROFILES, getClassPatrolMeta, getClassRosterMeta, getMythicEvolution, isEvolvedClass, isShadowMonarchClass, RANKS } from './gamify.js';
import { loadCanvasArtImage, renderClassArtHtml, renderCommanderCrestHtml, resolveClassCanvasImage, resolveItemCanvasImage } from './gatework-visuals.js';
import { getVisibleSkillsForClass } from './hunter-arsenal.js';
import { announceSystemVoice } from './hunter-endgame.js';
import { renderWorldRadar } from './world-radar.js';

export const SOLO_STATE_KEY = 'gatework-solo-system-v1';
export const AWAKENED_INTRO_KEY = 'gatework-awakened-intro-v1';

export const SHOP_ITEMS = [
  {
    id: 'aura-abyss',
    kind: 'aura',
    accent: 'abyss',
    name: 'Ashborn Abyss Aura',
    icon: '🌑',
    price: 1250,
    color: '#9333ea',
    desc: 'Deep Shadow Monarch indigo-violet energy field with electric amethyst rails.',
  },
  {
    id: 'aura-dragon',
    kind: 'aura',
    accent: 'dragon',
    name: 'Antares Dragonflame Aura',
    icon: '🐉',
    price: 2200,
    color: '#f97316',
    desc: 'Monarch of Destruction molten crimson-ember glow across the System HUD.',
  },
  {
    id: 'aura-radiance',
    kind: 'aura',
    accent: 'radiance',
    name: "Ruler's Radiance Aura",
    icon: '✨',
    price: 2900,
    color: '#38bdf8',
    desc: 'Celestial brilliance of the Rulers — diamond white-cyan & gold energy refraction.',
  },
  {
    id: 'frame-obsidian',
    kind: 'frame',
    frame: 'obsidian',
    name: 'Obsidian Holo License Frame',
    icon: '🖤',
    price: 850,
    color: '#6366f1',
    desc: 'Upgrades your 3D Hunter License & PNG export with dark obsidian prism plating.',
  },
  {
    id: 'frame-goldfoil',
    kind: 'frame',
    frame: 'goldfoil',
    name: 'S-Rank Gold Foil License Frame',
    icon: '👑',
    price: 1650,
    color: '#fbbf24',
    desc: 'National-Level Hunter brushed gold foil border & imperial seal glow.',
  },
  {
    id: 'frame-glitch',
    kind: 'frame',
    frame: 'glitch',
    name: 'Shadow Monarch Glitch Frame',
    icon: '⚡',
    price: 3400,
    color: '#c084fc',
    desc: 'Chromatic violet-cyan sovereign glitch aura on your Hunter Association License.',
  },
  {
    id: 'item-mana',
    kind: 'consumable',
    name: 'Mana Crystal Vial',
    icon: '🔮',
    price: 320,
    color: '#a855f7',
    desc: 'Restores +40% MP for 60 minutes and immediately resets all Active Skill cooldowns.',
  },
  {
    id: 'item-shield',
    kind: 'consumable',
    name: 'Streak Shield Scroll',
    icon: '🛡',
    price: 780,
    color: '#22c55e',
    desc: 'Automatically absorbs 1 missed day to block the Penalty Zone and protect your momentum.',
  },
  {
    id: 'item-elixir',
    kind: 'consumable',
    name: 'Sovereign XP Elixir',
    icon: '🧪',
    price: 980,
    color: '#38bdf8',
    desc: 'Drink immediately to infuse +10 Bonus XP into your Hunter Awakening progression.',
  },
];

/** Return current date string (YYYY-MM-DD) in Asia/Manila (PHT). */
export function getPhtDateString(nowMs = Date.now()) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(nowMs));
    const y = parts.find(p => p.type === 'year')?.value;
    const m = parts.find(p => p.type === 'month')?.value;
    const d = parts.find(p => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {}
  const d = new Date(nowMs + 8 * 3600000);
  return d.toISOString().slice(0, 10);
}

/** Return milliseconds remaining until next midnight Asia/Manila (PHT). */
export function getMsUntilPhtMidnight(nowMs = Date.now()) {
  const phtMs = nowMs + 8 * 3600000;
  const dayMs = 86400000;
  return dayMs - (phtMs % dayMs);
}

/** Format milliseconds as HH:MM:SS countdown string. */
export function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/**
 * #5 Red Gate & Double Dungeon Live Feed Classifier.
 * Flags ultra-fresh high-match or high-compensation gates with special Solo Leveling events.
 */
export function getGateModifier(job, matchScore = 0, { phpMonthly = 0, nowMs = Date.now() } = {}) {
  const ageHrs = job?.date ? Math.max(0, (nowMs - Number(job.date)) / 3600000) : Infinity;
  const score = Number(matchScore) || 0;
  const pay = Number(phpMonthly) || 0;
  if ((ageHrs <= 8 && score >= 74) || pay >= 110000 || (score >= 86 && ageHrs <= 48)) {
    return {
      kind: 'double',
      badge: '🌀 DOUBLE DUNGEON · +10 GOLD',
      short: '🌀 DOUBLE',
      mult: 2,
      bonusGold: 10,
      className: 'is-double-dungeon',
      tip: 'Rare Double Dungeon detected — elite match or top-tier pay! Apply for +10 Bonus Gold & System glory.',
    };
  }
  if ((ageHrs <= 24 && score >= 62) || pay >= 70000 || (ageHrs <= 6 && score >= 45)) {
    return {
      kind: 'red',
      badge: '🔴 RED GATE · +4 GOLD',
      short: '🔴 RED GATE',
      mult: 1.5,
      bonusGold: 4,
      className: 'is-red-gate',
      tip: 'Fresh high-priority Red Gate! Early applicants get massive interview advantage.',
    };
  }
  return null;
}

/** #4 Named Commander Grade for Extracted Roles (tailored per class — Shadow Monarch gets iconic Igris/Beru/Bellion!). */
export function getCommanderGrade(hunterClass = 'ASSASSIN', status = 'Interviewing', index = 0) {
  const isShadow = isShadowMonarchClass(hunterClass);
  if (isShadow) {
    if (status === 'Offer') {
      const top = ['BELLION · GRAND MARSHAL', 'BERU · MARSHAL GRADE', 'IGRIS · COMMANDER GRADE'];
      return { rank: 'MARSHAL', title: top[index % top.length], icon: '👑', color: '#c084fc' };
    }
    const mid = ['IGRIS · KNIGHT COMMANDER', 'TANK · ELITE KNIGHT', 'TUSK · HIGH ORC MAGE', 'IRON · VANGUARD KNIGHT'];
    return { rank: 'ELITE KNIGHT', title: mid[index % mid.length], icon: '⚔️', color: '#a855f7' };
  }
  const rm = getClassRosterMeta(hunterClass);
  const unitLabel =
    status === 'Offer'
      ? (rm.offerTiers?.[index % (rm.offerTiers?.length || 1)] || rm.rosterTitle || 'COMMANDER')
      : (rm.interviewTiers?.[index % (rm.interviewTiers?.length || 1)] || rm.rosterTitle || 'VANGUARD');
  if (status === 'Offer') {
    return { rank: 'S-GRADE', title: `APEX ${String(unitLabel).toUpperCase()}`, icon: '👑', color: rm.color || '#fbbf24' };
  }
  return { rank: 'A-GRADE', title: `ELITE ${String(unitLabel).toUpperCase()}`, icon: '✦', color: rm.color || '#38bdf8' };
}

/** #6 Compute total Hunter Gold earned minus spent. */
export function computeHunterGold({ entries = [], outreach = [], streakDays = 0, soloState = null } = {}) {
  const applied = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
  const interviews = entries.filter(e => e.status === 'Interviewing').length;
  const offers = entries.filter(e => e.status === 'Offer').length;
  const extracted = entries.filter(e => e.extracted).length;
  const earned =
    applied * 4 +
    interviews * 15 +
    offers * 50 +
    outreach.length * 5 +
    extracted * 6 +
    streakDays * 2 +
    (Number(soloState?.bonusGold) || 0);
  const spent = Number(soloState?.goldSpent) || 0;
  return {
    gold: Math.max(0, earned - spent),
    earned,
    spent,
  };
}

export function defaultSoloState(todayPht = getPhtDateString()) {
  return {
    bonusXp: 0,
    bonusGold: 0,
    goldSpent: 0,
    unlockedShopIds: [],
    licenseFrame: 'default',
    streakShields: 0,
    leaderboardOptIn: true,
    bossClears: 0,
    penaltyActive: false,
    lastActiveDate: '',
    ownedGearIds: [],
    equippedGear: { weapon: '', armor: '', accessory: '' },
    dungeonKeys: { C: 0, B: 0, A: 0, S: 0 },
    skillCooldowns: {},
    skillActiveUntil: {},
    jejuClaimedWeek: '',
    kamishClaimedWeek: '',
    orbBestGrade: '',
    lastSRankReconDate: '',
    equippedTitle: '',
    guildMotto: '',
    guildCrest: '⚔',
    towerClaimedFloor: 0,
    gearEnhancements: {},
    weaponRunes: {},
    emergencyClaimedDate: '',
    domainCharge: 0,
    domainActiveUntil: 0,
    claimedStreakMilestones: [],
    clearedDoubleDungeons: [],
    bgmMode: 'off',
    daily: {
      date: todayPht,
      reviewed: 0,
      tailored: 0,
      claimed: false,
      reward: '',
    },
  };
}

/** Normalize persisted soloSystem object safely. */
export function normalizeSoloState(raw, todayPht = getPhtDateString()) {
  const base = defaultSoloState(todayPht);
  if (!raw || typeof raw !== 'object') return base;
  const d = raw.daily && typeof raw.daily === 'object' ? raw.daily : {};
  const sameDay = d.date === todayPht;
  const eq = raw.equippedGear && typeof raw.equippedGear === 'object' ? raw.equippedGear : {};
  const dk = raw.dungeonKeys && typeof raw.dungeonKeys === 'object' ? raw.dungeonKeys : null;
  const cleanTimers = obj => {
    if (!obj || typeof obj !== 'object') return {};
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0) out[String(k).slice(0, 40)] = n;
    }
    return out;
  };
  return {
    bonusXp: Math.max(0, Math.min(50000, Math.floor(Number(raw.bonusXp) || 0))),
    bonusGold: Math.max(0, Math.min(100000, Math.floor(Number(raw.bonusGold) || 0))),
    goldSpent: Math.max(0, Math.min(100000, Math.floor(Number(raw.goldSpent) || 0))),
    unlockedShopIds: Array.isArray(raw.unlockedShopIds) ? [...new Set(raw.unlockedShopIds.map(String))].slice(0, 20) : [],
    licenseFrame: ['default', 'obsidian', 'goldfoil', 'glitch'].includes(raw.licenseFrame) ? raw.licenseFrame : 'default',
    streakShields: Math.max(0, Math.min(10, Math.floor(Number(raw.streakShields) || 0))),
    leaderboardOptIn: raw.leaderboardOptIn !== false,
    bossClears: Math.max(0, Math.min(500, Math.floor(Number(raw.bossClears) || 0))),
    penaltyActive: Boolean(raw.penaltyActive),
    lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : '',
    ownedGearIds: Array.isArray(raw.ownedGearIds) ? [...new Set(raw.ownedGearIds.map(String))].slice(0, 40) : [],
    equippedGear: {
      weapon: typeof eq.weapon === 'string' ? eq.weapon.slice(0, 40) : '',
      armor: typeof eq.armor === 'string' ? eq.armor.slice(0, 40) : '',
      accessory: typeof eq.accessory === 'string' ? eq.accessory.slice(0, 40) : '',
    },
    dungeonKeys: dk
      ? {
          C: Math.max(0, Math.min(99, Math.floor(Number(dk.C) || 0))),
          B: Math.max(0, Math.min(99, Math.floor(Number(dk.B) || 0))),
          A: Math.max(0, Math.min(99, Math.floor(Number(dk.A) || 0))),
          S: Math.max(0, Math.min(99, Math.floor(Number(dk.S) || 0))),
        }
      : { C: 0, B: 0, A: 0, S: 0 },
    skillCooldowns: cleanTimers(raw.skillCooldowns),
    skillActiveUntil: cleanTimers(raw.skillActiveUntil),
    jejuClaimedWeek: typeof raw.jejuClaimedWeek === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.jejuClaimedWeek) ? raw.jejuClaimedWeek : '',
    kamishClaimedWeek: typeof raw.kamishClaimedWeek === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.kamishClaimedWeek) ? raw.kamishClaimedWeek : '',
    orbBestGrade: typeof raw.orbBestGrade === 'string' ? raw.orbBestGrade.slice(0, 24) : '',
    lastSRankReconDate: typeof raw.lastSRankReconDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastSRankReconDate) ? raw.lastSRankReconDate : '',
    equippedTitle: typeof raw.equippedTitle === 'string' ? raw.equippedTitle.trim().slice(0, 60) : '',
    guildMotto: typeof raw.guildMotto === 'string' ? raw.guildMotto.trim().slice(0, 80) : '',
    guildCrest: typeof raw.guildCrest === 'string' && raw.guildCrest.trim() ? raw.guildCrest.trim().slice(0, 8) : '⚔',
    domainCharge: Math.max(0, Math.min(100, Math.floor(Number(raw.domainCharge) || 0))),
    domainActiveUntil: Number.isFinite(Number(raw.domainActiveUntil)) && Number(raw.domainActiveUntil) > 0 ? Number(raw.domainActiveUntil) : 0,
    claimedStreakMilestones: Array.isArray(raw.claimedStreakMilestones)
      ? [...new Set(raw.claimedStreakMilestones.map(Number).filter(n => [7, 14, 30].includes(n)))]
      : [],
    clearedDoubleDungeons: Array.isArray(raw.clearedDoubleDungeons)
      ? [...new Set(raw.clearedDoubleDungeons.map(s => String(s).slice(0, 80)).filter(Boolean))].slice(0, 60)
      : [],
    bgmMode: ['off', 'drone', 'pulse'].includes(raw.bgmMode) ? raw.bgmMode : 'off',
    towerClaimedFloor: Math.max(0, Math.min(100, Math.floor(Number(raw.towerClaimedFloor) || 0))),
    gearEnhancements: (() => {
      if (!raw.gearEnhancements || typeof raw.gearEnhancements !== 'object') return {};
      const out = {};
      for (const [k, v] of Object.entries(raw.gearEnhancements)) {
        const lvl = Math.max(0, Math.min(5, Math.floor(Number(v) || 0)));
        if (lvl > 0) out[String(k).slice(0, 40)] = lvl;
      }
      return out;
    })(),
    weaponRunes: (() => {
      if (!raw.weaponRunes || typeof raw.weaponRunes !== 'object') return {};
      const out = {};
      for (const [k, v] of Object.entries(raw.weaponRunes)) {
        if (typeof v === 'string' && v.trim()) out[String(k).slice(0, 40)] = v.trim().slice(0, 24);
      }
      return out;
    })(),
    emergencyClaimedDate: typeof raw.emergencyClaimedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.emergencyClaimedDate) ? raw.emergencyClaimedDate : '',
    daily: sameDay
      ? {
          date: todayPht,
          reviewed: Math.max(0, Math.min(99, Math.floor(Number(d.reviewed) || 0))),
          tailored: Math.max(0, Math.min(99, Math.floor(Number(d.tailored) || 0))),
          claimed: Boolean(d.claimed),
          reward: typeof d.reward === 'string' ? d.reward : '',
        }
      : { date: todayPht, reviewed: 0, tailored: 0, claimed: false, reward: '' },
  };
}

/** #12 Smooth 60fps time-synced anime System Typewriter narrator (never crawls or stutters). */
export function typewriteText(el, text, { speed = 8, maxDurationMs = 460, onTick = null, signal = null } = {}) {
  if (!el) return Promise.resolve();
  const full = String(text ?? '');
  const reduced =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.fx === 'calm');
  if (reduced || !full || typeof requestAnimationFrame !== 'function') {
    el.textContent = full;
    return Promise.resolve();
  }
  el.textContent = '';
  // Cap total duration so headlines & subtitles snap in crisply (~0.25s–0.46s) at 60fps
  const totalMs = Math.max(140, Math.min(maxDurationMs, full.length * Math.min(speed, 10)));
  return new Promise(resolve => {
    const start = performance.now();
    let lastCount = 0;
    let lastTickAt = 0;
    const frame = now => {
      if (signal?.aborted) {
        el.textContent = full;
        resolve();
        return;
      }
      const progress = Math.min(1, (now - start) / totalMs);
      const count = Math.max(1, Math.floor(progress * full.length));
      if (count !== lastCount) {
        el.textContent = full.slice(0, count);
        if (onTick && now - lastTickAt >= 65 && full[count - 1] !== ' ') {
          lastTickAt = now;
          onTick();
        }
        lastCount = count;
      }
      if (progress >= 1) {
        el.textContent = full;
        resolve();
        return;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

/** #9 Expanded Pure-WebAudio System Soundscape + Optional Dungeon Ambient Drone. */
export function createSoloAudio({ isSfxEnabled = () => true } = {}) {
  let sfxCtx = null;
  let ambCtx = null;
  let ambNodes = null;
  let ambOn = false;

  function getSharedCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sfxCtx || sfxCtx.state === 'closed') {
      sfxCtx = new AudioCtx();
    }
    if (sfxCtx.state === 'suspended') {
      sfxCtx.resume().catch(() => {});
    }
    return sfxCtx;
  }

  function play(kind = 'ping') {
    if (!isSfxEnabled()) return;
    try {
      const ctx = getSharedCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      let pack = 'classic';
      try { pack = localStorage.getItem('gatework-sound-pack') || 'classic'; } catch {}
      const pitchMult = pack === 'monarch' ? 0.68 : pack === 'minimal' ? 1.18 : 1;
      const volMult = pack === 'minimal' ? 0.55 : pack === 'monarch' ? 1.12 : 1;
      const playNote = (freq, start, dur, type = 'sine', vol = 0.045) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = pack === 'minimal' && type === 'sawtooth' ? 'sine' : type;
        osc.frequency.setValueAtTime(freq * pitchMult, now + start);
        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.exponentialRampToValueAtTime(vol * volMult, now + start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.04);
      };

      if (kind === 'tick') {
        playNote(1320, 0, 0.025, 'square', 0.01);
      } else if (kind === 'unfold') {
        playNote(440, 0, 0.14, 'sine', 0.032);
        playNote(880, 0.04, 0.22, 'triangle', 0.035);
        playNote(1318.5, 0.09, 0.26, 'sine', 0.028);
      } else if (kind === 'heartbeat') {
        playNote(72, 0, 0.16, 'sine', 0.09);
        playNote(60, 0.18, 0.2, 'sine', 0.075);
      } else if (kind === 'crit') {
        playNote(196, 0, 0.12, 'sawtooth', 0.06);
        playNote(587.3, 0.03, 0.18, 'triangle', 0.055);
        playNote(1174.7, 0.07, 0.28, 'sine', 0.045);
      } else if (kind === 'reward') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => playNote(f, idx * 0.055, 0.36, 'triangle', 0.048));
      } else if (kind === 'penalty') {
        playNote(155.56, 0, 0.24, 'sawtooth', 0.05);
        playNote(146.83, 0.22, 0.32, 'sawtooth', 0.055);
      } else if (kind === 'cutscene' || kind === 'evo-charge') {
        // 1) Deep Abyssal Mana Riser + Accelerating Monarch Heartbeat Pulse (4 accelerating thumps)
        const riser = ctx.createOscillator();
        const rFilter = ctx.createBiquadFilter();
        const rGain = ctx.createGain();
        riser.type = 'sawtooth';
        riser.frequency.setValueAtTime(46 * pitchMult, now);
        riser.frequency.exponentialRampToValueAtTime(246 * pitchMult, now + 1.65);
        rFilter.type = 'lowpass';
        rFilter.frequency.setValueAtTime(120, now);
        rFilter.frequency.exponentialRampToValueAtTime(2200, now + 1.65);
        rGain.gain.setValueAtTime(0.0001, now);
        rGain.gain.exponentialRampToValueAtTime(0.085 * volMult, now + 0.18);
        rGain.gain.exponentialRampToValueAtTime(0.115 * volMult, now + 1.48);
        rGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.72);
        riser.connect(rFilter);
        rFilter.connect(rGain);
        rGain.connect(ctx.destination);
        riser.start(now);
        riser.stop(now + 1.76);

        // Accelerating Monarch Heartbeats
        [0.02, 0.52, 0.92, 1.24, 1.48].forEach((t, idx) => {
          playNote(74 + idx * 4, t, 0.15, 'sine', 0.095 + idx * 0.01);
          playNote(58 + idx * 3, t + 0.09, 0.17, 'sine', 0.08);
        });

        // Ascending Rune Circle Shimmer
        [146.83, 220, 293.66, 369.99, 440, 587.33, 739.99, 880].forEach((f, idx) =>
          playNote(f, idx * 0.18, 0.48, 'triangle', 0.048)
        );
      } else if (kind === 'evo-crack') {
        // Dimensional Lightning Snap + Tension Dominant Chord + Rapid Crystalline Seal Fracture
        const snapLen = Math.floor(ctx.sampleRate * 0.22);
        const snapBuf = ctx.createBuffer(1, snapLen, ctx.sampleRate);
        const sCh = snapBuf.getChannelData(0);
        for (let i = 0; i < snapLen; i++) sCh[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.06));
        const snap = ctx.createBufferSource();
        snap.buffer = snapBuf;
        const sFilter = ctx.createBiquadFilter();
        sFilter.type = 'highpass';
        sFilter.frequency.setValueAtTime(1600, now);
        const sGain = ctx.createGain();
        sGain.gain.setValueAtTime(0.14 * volMult, now);
        sGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        snap.connect(sFilter);
        sFilter.connect(sGain);
        sGain.connect(ctx.destination);
        snap.start(now);

        playNote(72, 0, 0.2, 'sine', 0.13);
        playNote(64, 0.14, 0.24, 'sine', 0.115);
        // Dramatic A7sus4 -> A7 dominant buildup chord
        [110, 220, 329.63, 392.0, 554.37].forEach(f => playNote(f, 0.04, 0.72, 'sawtooth', 0.036));
        [880, 1174.66, 1396.91, 1760, 2093, 2637.02].forEach((f, idx) =>
          playNote(f, idx * 0.1, 0.26, 'sawtooth', 0.05)
        );
      } else if (kind === 'evo-fanfare') {
        // 1) Crystalline Dimensional Reality-Shatter Burst + Lightning Thunderclap
        const bufLen = Math.floor(ctx.sampleRate * 0.48);
        const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.14));
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuf;
        const nFilter = ctx.createBiquadFilter();
        nFilter.type = 'bandpass';
        nFilter.frequency.setValueAtTime(2600, now);
        nFilter.Q.value = 1.2;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.2 * volMult, now);
        nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
        noise.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(ctx.destination);
        noise.start(now);

        // 2) Tectonic Sovereign 808 Sub-Bass Drop
        const sub = ctx.createOscillator();
        const subG = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(146, now);
        sub.frequency.exponentialRampToValueAtTime(38, now + 0.55);
        subG.gain.setValueAtTime(0.22 * volMult, now);
        subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
        sub.connect(subG);
        subG.connect(ctx.destination);
        sub.start(now);
        sub.stop(now + 1.3);

        // 3) 3-Chord Heroic Sovereign Orchestral Fanfare Progression (BbMaj -> C -> D Major Triumph!)
        const prog = [
          { at: 0.03, dur: 0.52, notes: [116.54, 233.08, 293.66, 349.23, 466.16] }, // Bb Major
          { at: 0.52, dur: 0.52, notes: [130.81, 261.63, 329.63, 392.0, 523.25] },  // C Major
          { at: 1.02, dur: 1.65, notes: [146.83, 220.0, 293.66, 369.99, 587.33, 739.99] }, // D Major Sovereign Apex
        ];
        for (const step of prog) {
          step.notes.forEach(f => {
            playNote(f, step.at, step.dur, 'sawtooth', 0.04);
            playNote(f * 1.004, step.at + 0.012, step.dur, 'triangle', 0.046);
          });
        }

        // 4) Celestial Sovereign Bell & Harp Cascade
        const cascade = [587.33, 739.99, 880, 1174.66, 1479.98, 1760, 2349.32];
        cascade.forEach((f, idx) => playNote(f, 0.1 + idx * 0.09, 0.9, 'sine', 0.055));
        cascade.slice(2).forEach((f, idx) => playNote(f, 1.05 + idx * 0.08, 1.05, 'sine', 0.05));
      } else if (kind === 'evo-claim') {
        // Metallic Sovereign Blade Lock + Ascending Power Claim Chord
        [293.66, 440, 587.33, 880, 1174.66, 1760].forEach((f, idx) =>
          playNote(f, idx * 0.045, 0.65, idx < 2 ? 'sawtooth' : 'triangle', 0.054)
        );
      } else if (kind === 'arise') {
        [146.8, 220, 440, 659.25].forEach((f, idx) => playNote(f, idx * 0.06, 0.72, idx === 0 ? 'sawtooth' : 'sine', 0.06));
      } else {
        playNote(659.25, 0, 0.24, 'sine', 0.04);
        playNote(987.77, 0.06, 0.28, 'sine', 0.035);
      }
    } catch {}
  }

  let bgmMode = 'off';
  let battleIntensity = false;
  let pulseTimer = 0;
  let pulseStep = 0;

  function stopBgmNodes() {
    if (pulseTimer) {
      clearInterval(pulseTimer);
      pulseTimer = 0;
    }
    if (ambNodes) {
      try {
        ambNodes.osc1?.stop?.();
        ambNodes.osc2?.stop?.();
        ambNodes.lfo?.stop?.();
      } catch {}
      ambNodes = null;
    }
    if (ambCtx) {
      ambCtx.close().catch(() => {});
      ambCtx = null;
    }
  }

  function schedulePulseStep() {
    if (!ambCtx || bgmMode !== 'pulse') return;
    try {
      if (ambCtx.state === 'suspended') ambCtx.resume().catch(() => {});
      const now = ambCtx.currentTime;
      // Dark D-minor Monarch Ostinato Riff (D2, D2, F2, A2, Bb2, A2, G2, A2)
      const riff = [73.42, 73.42, 87.31, 110.0, 116.54, 110.0, 98.0, 110.0];
      const freq = riff[pulseStep % riff.length];
      const osc = ambCtx.createOscillator();
      const filter = ambCtx.createBiquadFilter();
      const g = ambCtx.createGain();
      osc.type = battleIntensity ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(battleIntensity ? 760 : 340, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.19);
      const peak = battleIntensity ? 0.036 : 0.024;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
      osc.connect(filter);
      filter.connect(g);
      g.connect(ambCtx.destination);
      osc.start(now);
      osc.stop(now + 0.22);

      // Downbeat 808 Raid Thump + High-Intensity Sovereign Brass Harmonic
      if (pulseStep % 4 === 0) {
        const kick = ambCtx.createOscillator();
        const kg = ambCtx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(battleIntensity ? 112 : 92, now);
        kick.frequency.exponentialRampToValueAtTime(38, now + 0.16);
        kg.gain.setValueAtTime(battleIntensity ? 0.055 : 0.032, now);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        kick.connect(kg);
        kg.connect(ambCtx.destination);
        kick.start(now);
        kick.stop(now + 0.19);
      }
      if (battleIntensity && pulseStep % 2 === 0) {
        const lead = ambCtx.createOscillator();
        const lg = ambCtx.createGain();
        const leadNotes = [293.66, 349.23, 440.0, 466.16];
        lead.type = 'triangle';
        lead.frequency.setValueAtTime(leadNotes[(pulseStep / 2) % leadNotes.length], now);
        lg.gain.setValueAtTime(0.014, now);
        lg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        lead.connect(lg);
        lg.connect(ambCtx.destination);
        lead.start(now);
        lead.stop(now + 0.19);
      }
      pulseStep = (pulseStep + 1) % 16;
    } catch {}
  }

  function startPulseTimer() {
    if (pulseTimer) clearInterval(pulseTimer);
    if (bgmMode !== 'pulse') return;
    const stepMs = battleIntensity ? 195 : 235;
    schedulePulseStep();
    pulseTimer = setInterval(schedulePulseStep, stepMs);
  }

  function setBgmMode(nextMode = 'off') {
    const clean = ['off', 'drone', 'pulse'].includes(nextMode) ? nextMode : 'off';
    stopBgmNodes();
    bgmMode = clean;
    ambOn = clean !== 'off';
    if (clean === 'off') return 'off';
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        bgmMode = 'off';
        ambOn = false;
        return 'off';
      }
      ambCtx = new AudioCtx();
      const master = ambCtx.createGain();
      master.gain.value = clean === 'pulse' ? 0.016 : 0.022;
      const filter = ambCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = clean === 'pulse' ? 190 : 210;

      const osc1 = ambCtx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = clean === 'pulse' ? 36.71 : 55; // D1 / A1 sub bed
      const osc2 = ambCtx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = clean === 'pulse' ? 73.42 : 82.41;

      const lfo = ambCtx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.2;
      const lfoGain = ambCtx.createGain();
      lfoGain.gain.value = 60;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(master);
      master.connect(ambCtx.destination);
      osc1.start();
      osc2.start();
      lfo.start();
      ambNodes = { osc1, osc2, lfo, master };
      if (clean === 'pulse') {
        pulseStep = 0;
        startPulseTimer();
      }
      return clean;
    } catch {
      bgmMode = 'off';
      ambOn = false;
      return 'off';
    }
  }

  function cycleBgmMode() {
    const order = ['off', 'drone', 'pulse'];
    const next = order[(order.indexOf(bgmMode) + 1) % order.length];
    return setBgmMode(next);
  }

  function setBattleIntensity(high) {
    const next = Boolean(high);
    if (battleIntensity === next) return;
    battleIntensity = next;
    if (bgmMode === 'pulse' && ambCtx) {
      startPulseTimer();
    }
  }

  function setAmbience(enabled) {
    return setBgmMode(enabled ? 'drone' : 'off') !== 'off';
  }

  return {
    play,
    setAmbience,
    isAmbienceOn: () => ambOn,
    getBgmMode: () => bgmMode,
    setBgmMode,
    cycleBgmMode,
    setBattleIntensity,
  };
}

/** #1 3-Step First-Time Player Awakening Intro: (1) Ask Name -> (2) "You have acquired the qualifications to be a Player" -> (3) Pick a Class. */
export function showAwakeningIntro({ audio, initialName = '', onSetName, onAccept, force = false } = {}) {
  if (!force) {
    try {
      if (localStorage.getItem(AWAKENED_INTRO_KEY) === '1') return false;
    } catch {}
  }
  const dlg = document.getElementById('sl-intro-dialog');
  if (!dlg) return false;
  const tagEl = dlg.querySelector('#sl-intro-title');
  const stepNameBox = dlg.querySelector('#sl-intro-step-callsign') || dlg.querySelector('#sl-intro-step-name');
  const nameHeadEl = dlg.querySelector('#sl-intro-callsign-head') || dlg.querySelector('#sl-intro-name-head');
  const nameInput = dlg.querySelector('#sl-intro-callsign') || dlg.querySelector('#sl-intro-name-input');
  const nameCount = dlg.querySelector('#sl-intro-callsign-count') || dlg.querySelector('#sl-intro-name-count');
  const nextBtn = dlg.querySelector('#sl-intro-callsign-next') || dlg.querySelector('#sl-intro-name-next');
  const stepAccept = dlg.querySelector('#sl-intro-step-accept');
  const line1 = dlg.querySelector('#sl-intro-line1');
  const line2 = dlg.querySelector('#sl-intro-line2');
  const warnEl = dlg.querySelector('#sl-intro-warn');
  const acceptBtn = dlg.querySelector('#sl-intro-accept');
  const declineBtn = dlg.querySelector('#sl-intro-decline');

  let chosenName = String(initialName || '').trim().toUpperCase().slice(0, 24);
  if (chosenName === 'HUNTER') chosenName = '';
  let declineClicks = 0;
  let ctrl = new AbortController();

  // Reset to Step 1 (Ask Callsign)
  if (tagEl) tagEl.textContent = 'STEP 1/3 · HUNTER CALLSIGN · 覚醒登録';
  if (stepNameBox) stepNameBox.hidden = false;
  if (stepAccept) stepAccept.hidden = true;
  if (warnEl) warnEl.hidden = true;
  if (line1) line1.textContent = '';
  if (line2) line2.textContent = '';
  dlg.classList.remove('is-danger-shake');
  if (nameInput) nameInput.value = chosenName;
  const syncCount = () => {
    if (nameCount && nameInput) nameCount.textContent = `${nameInput.value.length}/24`;
  };
  syncCount();

  audio?.play('unfold');
  if (!dlg.open) dlg.showModal();
  if (nameHeadEl) {
    typewriteText(nameHeadEl, 'IDENTIFY YOURSELF, CANDIDATE.', {
      speed: 20,
      onTick: () => audio?.play('tick'),
      signal: ctrl.signal,
    });
  }
  requestAnimationFrame(() => nameInput?.focus());

  const goStep2 = () => {
    ctrl.abort();
    ctrl = new AbortController();
    if (tagEl) tagEl.textContent = 'STEP 2/3 · SYSTEM INVITATION · 資格獲得';
    if (stepNameBox) stepNameBox.hidden = true;
    if (stepAccept) stepAccept.hidden = false;
    audio?.play('unfold');
    announceSystemVoice(`Player qualification acquired. Welcome, ${chosenName}. Will you accept the System invitation?`);
    (async () => {
      await typewriteText(
        line1,
        `${chosenName}, YOU HAVE ACQUIRED THE QUALIFICATIONS TO BE A PLAYER.`,
        {
          speed: 22,
          onTick: () => audio?.play('tick'),
          signal: ctrl.signal,
        }
      );
      await typewriteText(
        line2,
        'Will you accept the System invitation, choose your starting Class, and enter 500+ Live Dungeon Gates?',
        {
          speed: 16,
          signal: ctrl.signal,
        }
      );
    })();
  };

  const handleInputKeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleNameSubmit(e);
    }
  };

  const cleanup = () => {
    ctrl.abort();
    stepNameBox?.removeEventListener('submit', handleNameSubmit);
    nextBtn?.removeEventListener('click', handleNameSubmit);
    nameInput?.removeEventListener('keydown', handleInputKeydown);
    nameInput?.removeEventListener('input', syncCount);
    acceptBtn?.removeEventListener('click', handleAccept);
    declineBtn?.removeEventListener('click', handleDecline);
    dlg.removeEventListener('cancel', handleNativeCancel);
  };

  const handleNameSubmit = e => {
    e?.preventDefault?.();
    const cleaned = String(nameInput?.value || '').trim().toUpperCase().slice(0, 24);
    if (!cleaned) {
      if (nameInput) {
        nameInput.classList.remove('sl-field-invalid');
        void nameInput.offsetWidth;
        nameInput.classList.add('sl-field-invalid');
        nameInput.focus();
      }
      return;
    }
    chosenName = cleaned;
    onSetName?.(chosenName);
    goStep2();
  };

  const handleAccept = () => {
    cleanup();
    try { localStorage.setItem(AWAKENED_INTRO_KEY, '1'); } catch {}
    if (dlg.open) dlg.close();
    audio?.play('arise');
    onAccept?.(chosenName);
  };

  const handleDecline = () => {
    declineClicks += 1;
    audio?.play('heartbeat');
    dlg.classList.remove('is-danger-shake');
    void dlg.offsetWidth;
    dlg.classList.add('is-danger-shake');
    if (warnEl) {
      warnEl.hidden = false;
      warnEl.textContent =
        declineClicks === 1
          ? '[ ! ] WARNING: Your heart will stop in 0.02 seconds if you refuse. Will you accept?'
          : declineClicks === 2
            ? '[ ! ] SYSTEM OVERRIDE: 0.01 SECONDS REMAINING — ACCEPT TO AWAKEN!'
            : '[ ! ] THE SYSTEM HAS CHOSEN YOU. PRESS [ ✓ ACCEPT & CHOOSE CLASS ] TO CONTINUE.';
      announceSystemVoice('Penalty Warning! Refusal will terminate player heart in zero point zero two seconds.');
    }
  };

  const handleNativeCancel = () => {
    cleanup();
  };

  stepNameBox?.addEventListener('submit', handleNameSubmit);
  nextBtn?.addEventListener('click', handleNameSubmit);
  nameInput?.addEventListener('keydown', handleInputKeydown);
  nameInput?.addEventListener('input', syncCount);
  acceptBtn?.addEventListener('click', handleAccept);
  declineBtn?.addEventListener('click', handleDecline);
  dlg.addEventListener('cancel', handleNativeCancel);
  return true;
}

/** #10 Cinematic Full-Screen 5-Stage Evolution Awakening Sequence with Before->After Portrait Transformation, Lightning Pillar, 3-Chord Symphony & Climax Claim Button. */
export function playAwakeningCutscene({
  stage = 'lv20',
  stageNum = 0,
  baseClass = 'ASSASSIN',
  previousClass = '',
  targetClass = 'SHADOW MONARCH',
  stat = 'MANA',
  surgeLabel = '',
  mythicForm = null,
  audio,
  onComplete,
} = {}) {
  const overlay = document.getElementById('sl-cutscene-overlay');
  if (!overlay) {
    onComplete?.();
    return;
  }
  const inner = overlay.querySelector('.sl-cutscene-inner');
  const tagEl = overlay.querySelector('#sl-cut-tag');
  const narEl = overlay.querySelector('#sl-cut-narration');
  const crestEl = overlay.querySelector('#sl-cut-crest');
  const nameEl = overlay.querySelector('#sl-cut-name');
  const subEl = overlay.querySelector('#sl-cut-sub');
  const skipBtn = overlay.querySelector('#sl-cut-skip');
  const isMythic = (stage === 'lv50' || stageNum >= 5) && Boolean(mythicForm || targetClass);
  const resolvedStage = stageNum || (isMythic ? 5 : 2);
  const activeName = isMythic && mythicForm?.name ? mythicForm.name : targetClass;
  const fromClass = String(previousClass || baseClass || 'ASSASSIN').toUpperCase();
  const prevStage = Math.max(1, resolvedStage - 1);
  const cutColor = (isMythic && mythicForm?.color) || CLASS_PROFILES[targetClass]?.color || CLASS_PROFILES[baseClass]?.color || '#a855f7';

  const stageHeaders = {
    2: '⚡ STAGE 2 · 2ND CLASS AWAKENING · 二次覚醒',
    3: '✦ STAGE 3 · STAT-COMBO GRANDMASTER · 三次極致',
    4: '👑 STAGE 4 · SOVEREIGN MONARCH ASCENSION · 君主覚醒',
    5: '🌌 STAGE 5 · TRANSCENDENT MYTHIC DIVINITY · 神話超越',
  };
  const stagePowerGain = { 2: 420, 3: 860, 4: 1650, 5: 3200 }[resolvedStage] || 420;
  const nextStatCap = { 2: 50, 3: 75, 4: 100, 5: 100 }[resolvedStage] || 50;

  // Check if this Evolution Stage unlocks a brand-new Class Active Skill (Stage 2 & Stage 4)
  const unlockedSkill = getVisibleSkillsForClass(baseClass).find(
    sk => sk.kind === 'class' && Number(sk.minStage) === resolvedStage
  );

  overlay.dataset.stage = isMythic ? 'mythic' : `stg${resolvedStage}`;
  overlay.style.setProperty('--cut-color', cutColor);
  overlay.classList.remove('is-quaking', 'is-shattered');
  overlay.hidden = false;

  if (tagEl) tagEl.textContent = stageHeaders[resolvedStage] || stageHeaders[2];
  if (skipBtn) {
    skipBtn.className = 'sl-close-btn sl-cut-skip';
    skipBtn.textContent = 'Skip Cutscene ›';
  }

  // Mount Before -> After Lineage Ribbon above the Magic Seal Arena
  let morphRibbon = overlay.querySelector('.sl-cut-morph-ribbon');
  if (!morphRibbon && narEl) {
    morphRibbon = document.createElement('div');
    morphRibbon.className = 'sl-cut-morph-ribbon';
    narEl.after(morphRibbon);
  }
  if (morphRibbon) {
    morphRibbon.classList.remove('is-evolved');
    morphRibbon.innerHTML = `
      <span class="sl-cut-morph-from">
        ${renderClassArtHtml(fromClass, { size: 'sm', preferHero: true, baseClass, stage: prevStage })}
        <span><small>STAGE ${prevStage} SEAL</small><b>${fromClass.replace(/</g, '&lt;')}</b></span>
      </span>
      <span class="sl-cut-morph-arrow" aria-hidden="true">⚡ ➔</span>
      <span class="sl-cut-morph-to">
        ${renderClassArtHtml(activeName, { size: 'sm', preferHero: true, baseClass, stage: resolvedStage, primaryColor: cutColor })}
        <span><small>STAGE ${resolvedStage} AWAKENED</small><b class="sl-cut-morph-target-name">???</b></span>
      </span>
    `;
  }

  // Mount live Spinning Triple-Ring Magic Seal + Lightning Pillar + Glass Shatter + Embers around #sl-cut-crest
  let sealArena = overlay.querySelector('.sl-cut-arena');
  if (!sealArena && crestEl && inner) {
    sealArena = document.createElement('div');
    sealArena.className = 'sl-cut-arena';
    crestEl.before(sealArena);
    sealArena.append(crestEl);
  }
  let sealSvgWrap = overlay.querySelector('.sl-cut-seal-wrap');
  if (!sealSvgWrap && sealArena) {
    sealSvgWrap = document.createElement('div');
    sealSvgWrap.className = 'sl-cut-seal-wrap';
    sealArena.prepend(sealSvgWrap);
  }
  if (sealSvgWrap) {
    sealSvgWrap.className = 'sl-cut-seal-wrap is-charging';
    const shards = Array.from({ length: 20 }, (_, i) => {
      const ang = i * 18;
      return `<span class="sl-cut-shard" style="--ang:${ang}deg;--dist:${110 + (i % 4) * 32}px"></span>`;
    }).join('');
    const embers = Array.from({ length: 24 }, (_, i) =>
      `<span class="sl-cut-ember" style="--ex:${-115 + i * 10}px;--ed:${0.75 + (i % 5) * 0.28}s;--edelay:${(i % 6) * 0.11}s"></span>`
    ).join('');
    sealSvgWrap.innerHTML = `
      <div class="sl-cut-pillar" aria-hidden="true"></div>
      <div class="sl-cut-shockring" aria-hidden="true"></div>
      <div class="sl-cut-shockring is-second" aria-hidden="true"></div>
      <div class="sl-cut-embers" aria-hidden="true">${embers}</div>
      <div class="sl-cut-shards" aria-hidden="true">${shards}</div>
      <svg class="sl-cut-lightning-svg" viewBox="0 0 260 260" fill="none" aria-hidden="true">
        <path d="M130 4 L118 52 L138 64 L122 118" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M252 68 L204 94 L212 108 L148 126" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M8 74 L58 98 L48 112 L112 128" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M238 206 L188 172 L196 158 L144 138" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M22 202 L72 168 L62 154 L116 138" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M132 256 L142 204 L124 192 L130 144" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
      <svg class="sl-cut-magic-circle" viewBox="0 0 220 220" fill="none" aria-hidden="true">
        <circle cx="110" cy="110" r="103" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.6" stroke-dasharray="8 5"/>
        <circle cx="110" cy="110" r="90" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="3 6"/>
        <circle cx="110" cy="110" r="78" stroke="currentColor" stroke-opacity="0.88" stroke-width="1.7"/>
        <polygon class="sl-cut-hex-a" points="110,20 188,155 32,155" stroke="currentColor" stroke-width="1.9" fill="currentColor" fill-opacity="0.08"/>
        <polygon class="sl-cut-hex-b" points="110,200 188,65 32,65" stroke="#ffffff" stroke-opacity="0.82" stroke-width="1.7" fill="none"/>
        <polygon points="110,50 170,110 110,170 50,110" stroke="currentColor" stroke-width="2.1" fill="currentColor" fill-opacity="0.16"/>
        <circle cx="110" cy="110" r="24" fill="currentColor" fill-opacity="0.36" stroke="#ffffff" stroke-width="2.2"/>
        <path class="sl-cut-cracks" d="M110 8L102 64L44 82M102 64L164 48M110 110L148 164L196 180M110 110L64 170L32 196M110 110L116 210M110 110L24 126M110 110L198 118" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/>
      </svg>
    `;
  }

  let flashEl = overlay.querySelector('.sl-cut-flash');
  if (!flashEl) {
    flashEl = document.createElement('div');
    flashEl.className = 'sl-cut-flash';
    overlay.append(flashEl);
  }
  flashEl.classList.remove('is-burst');

  let perksRow = overlay.querySelector('.sl-cut-perks');
  if (!perksRow && subEl) {
    perksRow = document.createElement('div');
    perksRow.className = 'sl-cut-perks';
    subEl.after(perksRow);
  }
  if (perksRow) {
    const activeSurge = surgeLabel || mythicForm?.surgeLabel || 'SOVEREIGN RESONANCE';
    perksRow.classList.remove('is-revealed');
    perksRow.innerHTML = `
      <span class="sl-cut-perk-chip is-power-counter" style="--pi:0">⚡ +<b id="sl-cut-pwr-num">0</b> AWAKENED POWER</span>
      <span class="sl-cut-perk-chip" style="--pi:1">✦ STAT CAP UNLOCKED ➔ ${nextStatCap}</span>
      <span class="sl-cut-perk-chip" style="--pi:2">👑 SURGE: ${String(activeSurge).replace(/</g, '&lt;')}</span>
      ${
        unlockedSkill
          ? `<span class="sl-cut-perk-chip is-new-skill" style="--pi:3">🔥 NEW SKILL AWAKENED: ${unlockedSkill.name.replace(/</g, '&lt;')}</span>`
          : `<span class="sl-cut-perk-chip" style="--pi:3">🌌 STAGE ${resolvedStage}/5 SEAL SHATTERED</span>`
      }
    `;
  }

  // Start crest showing Old Class Portrait dimly sealed before the shatter transforms it into the New Evolved Class Portrait!
  if (crestEl) {
    crestEl.innerHTML = renderClassArtHtml(fromClass, {
      size: 'xl',
      preferHero: true,
      baseClass,
      stage: prevStage,
    });
    crestEl.classList.remove('is-revealed');
    crestEl.classList.add('is-sealed-preview');
  }
  if (nameEl) {
    nameEl.textContent = activeName;
    nameEl.classList.remove('is-revealed');
  }
  if (subEl) {
    subEl.textContent = isMythic && mythicForm?.name && mythicForm.name !== targetClass
      ? `${fromClass} ▸ ${targetClass} ▸ ${activeName} · MYTHIC TRANSCENDENCE!`
      : `${fromClass} ▸ ${activeName} (${stat || 'MANA'} RESONANCE) · NEW SOVEREIGN POWER AWAKENED!`;
    subEl.classList.remove('is-revealed');
  }

  let finished = false;
  let climaxReady = false;
  const ctrl = new AbortController();
  const finish = () => {
    if (finished) return;
    finished = true;
    ctrl.abort();
    if (climaxReady) audio?.play('evo-claim');
    skipBtn?.removeEventListener('click', finish);
    crestEl?.classList.remove('is-sealed-preview');
    overlay.classList.remove('is-quaking', 'is-shattered');
    overlay.hidden = true;
    onComplete?.();
  };
  skipBtn?.addEventListener('click', finish);

  // Act I: Deep Mana Charge, Heartbeat Acceleration & Voice Buildup
  audio?.play('evo-charge');
  announceSystemVoice(`Evolution Seal Resonance confirmed. Preparing Stage ${resolvedStage} Class Awakening.`);

  (async () => {
    const beat1 = resolvedStage >= 5
      ? `THE ARCHITECT RECOGNIZES YOUR TRANSCENDENT SOVEREIGNTY, ${fromClass}...`
      : `DOMINANT [ ${stat || 'MANA'} ] RESONANCE DETECTED — COMPRESSING STAGE ${resolvedStage} MANA CORE...`;
    await typewriteText(narEl, beat1, { speed: 17, onTick: () => audio?.play('tick'), signal: ctrl.signal });
    if (finished) return;
    await new Promise(r => setTimeout(r, 420));
    if (finished) return;

    // Act II: Lightning Convergence, Dimensional Glass Fracture & Screen Quake!
    sealSvgWrap?.classList.add('is-cracking');
    overlay.classList.add('is-quaking');
    audio?.play('evo-crack');

    const beat2 = resolvedStage >= 5
      ? 'DIMENSIONAL LIMITERS SHATTERING — BEHOLD YOUR TRANSCENDENT MYTHIC DIVINITY!'
      : `STAGE ${resolvedStage} SEAL FRACTURING — TRANSCEND YOUR LIMITS AND A R I S E !`;
    await typewriteText(narEl, beat2, { speed: 16, onTick: () => audio?.play('tick'), signal: ctrl.signal });
    if (finished) return;
    await new Promise(r => setTimeout(r, 320));
    if (finished) return;

    // Act III: Prismatic Supernova Shatter + 3-Chord Sovereign Symphony + Portrait Transformation!
    overlay.classList.remove('is-quaking');
    overlay.classList.add('is-shattered');
    sealSvgWrap?.classList.remove('is-charging', 'is-cracking');
    sealSvgWrap?.classList.add('is-shattered');
    flashEl?.classList.add('is-burst');
    audio?.play('evo-fanfare');
    announceSystemVoice(`Stage ${resolvedStage} Class Evolved! Awakened into ${activeName}!`);

    if (crestEl) {
      crestEl.classList.remove('is-sealed-preview');
      crestEl.innerHTML = renderClassArtHtml(activeName, {
        size: 'xl',
        preferHero: true,
        baseClass,
        stage: resolvedStage,
        primaryColor: cutColor,
      });
      crestEl.classList.add('is-revealed');
    }
    if (morphRibbon) {
      morphRibbon.classList.add('is-evolved');
      const targetNameB = morphRibbon.querySelector('.sl-cut-morph-target-name');
      if (targetNameB) targetNameB.textContent = activeName;
    }
    nameEl?.classList.add('is-revealed');
    subEl?.classList.add('is-revealed');
    perksRow?.classList.add('is-revealed');

    // Act IV: Rolling Awakened Power Counter & Interactive [ ⚡ ARISE & CLAIM POWER ] Climax Button!
    climaxReady = true;
    if (skipBtn) {
      skipBtn.className = 'primary sl-cut-skip is-claim-ready';
      skipBtn.textContent = `⚡ ARISE AS ${activeName} ›`;
    }
    const pwrNumEl = overlay.querySelector('#sl-cut-pwr-num');
    if (pwrNumEl) {
      const dur = 1100;
      const t0 = performance.now();
      const roll = nowTs => {
        if (finished) return;
        const p = Math.min(1, (nowTs - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        pwrNumEl.textContent = Math.round(stagePowerGain * eased).toLocaleString();
        if (p < 1) requestAnimationFrame(roll);
      };
      requestAnimationFrame(roll);
    }

    await new Promise(r => setTimeout(r, 4600));
    finish();
  })();
}

/** #3 Interactive Dungeon Boss Battle inside Interview Prep Modal. */
export function mountBossBattle(container, { job, questionsCount = 4, onBossDefeated, audio } = {}) {
  if (!container) return null;
  const totalHits = Math.max(3, Math.min(6, questionsCount));
  let bossHp = 100;
  let hits = 0;
  let defeated = false;

  const box = document.createElement('section');
  box.className = 'sl-boss-arena';
  box.innerHTML = `
    <div class="sl-boss-head">
      <div>
        <span class="sl-boss-tag">⚔ DUNGEON BOSS ENCOUNTER</span>
        <strong class="sl-boss-name"></strong>
      </div>
      <span class="sl-boss-hp-num" id="sl-boss-hp-num">HP 100%</span>
    </div>
    <div class="sl-boss-track"><div class="sl-boss-fill" id="sl-boss-fill" style="width:100%"></div></div>
    <div class="sl-boss-foot">
      <span id="sl-boss-status">Master each interview question below to deal CRITICAL damage and clear the Dungeon!</span>
      <span class="sl-boss-reward">CLEAR REWARD: +15 XP · +40 🪙 G</span>
    </div>
    <div class="sl-boss-dmg-layer" id="sl-boss-dmg-layer" aria-hidden="true"></div>
  `;
  const bossNameEl = box.querySelector('.sl-boss-name');
  if (bossNameEl) {
    bossNameEl.textContent = `BOSS: ${(job?.company || 'EMPLOYER').toUpperCase()} — ${(job?.title || 'INTERVIEW GATE').toUpperCase()}`;
  }
  container.prepend(box);

  const hpNum = box.querySelector('#sl-boss-hp-num');
  const hpFill = box.querySelector('#sl-boss-fill');
  const statusEl = box.querySelector('#sl-boss-status');
  const dmgLayer = box.querySelector('#sl-boss-dmg-layer');

  function dealHit(label = 'CRITICAL HIT!') {
    if (defeated) return;
    hits += 1;
    const dmg = Math.ceil(100 / totalHits);
    bossHp = hits >= totalHits ? 0 : Math.max(0, bossHp - dmg);
    if (hpFill) hpFill.style.width = `${bossHp}%`;
    if (hpNum) hpNum.textContent = bossHp > 0 ? `HP ${bossHp}%` : 'DEFEATED ✦';
    box.classList.remove('is-hit');
    void box.offsetWidth;
    box.classList.add('is-hit');
    audio?.play('crit');

    if (dmgLayer) {
      const pop = document.createElement('span');
      pop.className = 'sl-boss-dmg-pop';
      pop.textContent = `${label} -${dmg}%`;
      pop.style.left = `${22 + Math.round(Math.random() * 54)}%`;
      dmgLayer.append(pop);
      setTimeout(() => pop.remove(), 950);
    }

    if (bossHp <= 0 && !defeated) {
      defeated = true;
      box.classList.add('is-cleared');
      if (statusEl) statusEl.textContent = '🏆 DUNGEON CLEARED! Interview Boss defeated — +15 Bonus XP & +40 Hunter Gold awarded!';
      audio?.play('reward');
      onBossDefeated?.(job);
    } else if (statusEl) {
      statusEl.textContent = `Boss staggered! ${totalHits - hits} more question${totalHits - hits === 1 ? '' : 's'} mastered to clear the Dungeon.`;
    }
  }

  return { dealHit };
}

/** #4 Interactive Shadow Extraction ("ARISE") Modal for Interviewing / Offer Roles. */
export function openExtractionModal({ job, status, hunterClass, audio, onConfirm } = {}) {
  const dlg = document.getElementById('sl-extract-dialog');
  if (!dlg || !job) return;
  const rm = getClassRosterMeta(hunterClass);
  const pm = getClassPatrolMeta(hunterClass);
  const grade = getCommanderGrade(hunterClass, status, Math.floor(Math.random() * 4));
  const isShadow = pm.isShadow;

  dlg.style.setProperty('--ext-color', grade.color || '#a855f7');
  const tagEl = dlg.querySelector('#sl-ext-tag');
  const titleEl = dlg.querySelector('#sl-ext-title');
  const descEl = dlg.querySelector('#sl-ext-desc');
  const gradeEl = dlg.querySelector('#sl-ext-grade');
  const confirmBtn = dlg.querySelector('#sl-ext-confirm');
  const skipBtn = dlg.querySelector('#sl-ext-skip');

  if (tagEl) tagEl.textContent = isShadow ? 'SHADOW EXTRACTION · 影の抽出' : `${String(hunterClass || 'HUNTER').toUpperCase()} RECRUITMENT · 精鋭招集`;
  if (titleEl) titleEl.textContent = isShadow ? 'A R I S E · 起きろ' : rm.surgeTitle;
  announceSystemVoice(isShadow ? 'Shadow Extraction ready. Command: Arise!' : `Elite Commander recruitment ready for ${rm.rosterTitle}.`);
  if (descEl) {
    descEl.textContent = isShadow
      ? `Dense shadow mana residue detected at ${job.company || 'Employer'} (${job.title}). Extract this ${status} shadow into your ${rm.rosterTitle} as a Named Shadow Commander?`
      : `${pm.residueIntro} at ${job.company || 'Employer'} (${job.title}). ${pm.recruitVerb} this ${status} quest into your ${rm.rosterTitle} as a ${pm.recruitNoun}?`;
  }
  if (gradeEl) {
    const cmdHtml = renderCommanderCrestHtml(grade.title, { size: 'sm' });
    gradeEl.innerHTML = `${cmdHtml || grade.icon} <span>${grade.title} · +30 🪙 G</span>`;
  }
  if (confirmBtn) confirmBtn.textContent = isShadow ? '⚡ ARISE — EXTRACT SHADOW' : `⚡ ${rm.surgeLabel} — RECRUIT`;

  const cleanup = () => {
    confirmBtn?.removeEventListener('click', handleYes);
    skipBtn?.removeEventListener('click', handleNo);
  };
  const handleYes = () => {
    cleanup();
    if (dlg.open) dlg.close();
    audio?.play('arise');
    onConfirm?.({ job, grade });
  };
  const handleNo = () => {
    cleanup();
    if (dlg.open) dlg.close();
  };

  confirmBtn?.addEventListener('click', handleYes);
  skipBtn?.addEventListener('click', handleNo);
  audio?.play('unfold');
  if (!dlg.open) dlg.showModal();
}

/** #7 Render Interactive Live Mana Gate Radar & World Radar inside #sl-mana-radar. */
export function renderManaRadar(container, matches, opts = {}) {
  const noopSelect = () => {};
  noopSelect.highlight = () => {};
  if (!container) return noopSelect;
  const {
    onSelectJob,
    mode = 'mana',
    onMode,
    activeRank = 'all',
    onRankFilter,
    onLocationFilter,
    getRating,
    hasResume = false,
    allMatches = null,
    unviewedOnly = false,
    onToggleUnviewed,
    wasViewed = () => false,
    selectedId = '',
    newIds = new Set(),
    pulseUntil = 0,
    describeJob,
    isSaved = () => false,
  } = opts;
  const pool = Array.isArray(allMatches) && allMatches.length ? allMatches : (matches || []);
  const rawDisplayList = (matches && matches.length) ? matches : pool;
  const filteredDisplay = unviewedOnly ? rawDisplayList.filter(m => !wasViewed(m.job)) : rawDisplayList;
  const displayList = filteredDisplay.length ? filteredDisplay : rawDisplayList;
  const top = displayList.slice(0, 12);
  if (!top.length && !pool.length) {
    container.hidden = true;
    return noopSelect;
  }
  container.hidden = false;

  const rateEntry = m => {
    if (typeof getRating === 'function') {
      const r = getRating(m);
      if (r && r.percent !== null && Number.isFinite(r.percent)) {
        const tier = String(r.tier || 'c').toLowerCase();
        return { tier, rank: tier.toUpperCase(), score: Math.round(r.percent), ranked: true };
      }
      return { tier: 'unranked', rank: 'GATE', score: null, ranked: false };
    }
    if (hasResume && typeof m?.resumeMatch === 'number' && Number.isFinite(m.resumeMatch)) {
      const pct = Math.min(98, Math.max(12, Math.round(m.resumeMatch * 2.1)));
      const tier = pct >= 80 ? 's' : pct >= 60 ? 'a' : pct >= 40 ? 'b' : 'c';
      return { tier, rank: tier.toUpperCase(), score: pct, ranked: true };
    }
    return { tier: 'unranked', rank: 'GATE', score: null, ranked: false };
  };

  const modeTabsHtml = onMode
    ? `<div class="sl-radar-mode-tabs" role="group" aria-label="Radar mode">
        ${onToggleUnviewed ? `<button type="button" class="mini-pill${unviewedOnly ? ' is-active' : ''}" data-radar-unviewed="1" aria-pressed="${unviewedOnly}" title="Plot only unviewed gates on radar">👁 Fresh</button>` : ''}
        <button type="button" class="mini-pill${mode !== 'world' ? ' is-active' : ''}" data-radar-mode="mana" aria-pressed="${mode !== 'world'}">◈ Mana Radar</button>
        <button type="button" class="mini-pill${mode === 'world' ? ' is-active' : ''}" data-radar-mode="world" aria-pressed="${mode === 'world'}">🌍 World Radar</button>
      </div>`
    : '';

  if (mode === 'world') {
    container.classList.add('is-world-mode');
    const worldEntries = displayList.map(m => {
      const r = rateEntry(m);
      return {
        ...m,
        tier: r.tier,
        percent: r.score,
        label: r.ranked ? `${r.rank}-RANK · ${r.score}%` : 'LIVE GATE',
      };
    });
    const worldApi = renderWorldRadar(worldEntries, job => onSelectJob?.(job), { newIds, pulseUntil, describeJob, isSaved, onLocationFilter });
    container.replaceChildren();
    if (modeTabsHtml) {
      const bar = document.createElement('div');
      bar.className = 'sl-radar-head';
      const tzActive = localStorage.getItem('gatework-world-tz-bands') === '1';
      bar.innerHTML = `<strong>🌍 WORLD GATE RADAR</strong><button type="button" class="mini-pill${tzActive ? ' is-active' : ''}" data-world-tz-toggle="1" aria-pressed="${tzActive}" title="Overlay Manila (PHT) timezone offset bands across the globe">🕒 PHT Zones</button>${modeTabsHtml}`;
      bar.querySelectorAll('[data-radar-mode]').forEach(btn => {
        btn.addEventListener('click', () => onMode?.(btn.dataset.radarMode));
      });
      bar.querySelector('[data-radar-unviewed]')?.addEventListener('click', () => onToggleUnviewed?.(!unviewedOnly));
      bar.querySelector('[data-world-tz-toggle]')?.addEventListener('click', e => {
        const next = localStorage.getItem('gatework-world-tz-bands') !== '1';
        try { localStorage.setItem('gatework-world-tz-bands', next ? '1' : '0'); } catch {}
        e.currentTarget.classList.toggle('is-active', next);
        e.currentTarget.setAttribute('aria-pressed', String(next));
        worldApi.root.classList.toggle('show-pht-bands', next);
        let bandStrip = worldApi.root.querySelector('.sl-world-tz-strip');
        if (next && !bandStrip) {
          bandStrip = document.createElement('div');
          bandStrip.className = 'sl-world-tz-strip';
          bandStrip.innerHTML = `
            <span>🌙 Americas (-15h to -12h PHT · Graveyard)</span>
            <span>🌆 UK / Europe (-8h to -6h PHT · Mid-Shift)</span>
            <span class="is-ph">☀ PH / APAC (+0h PHT · Daytime)</span>
            <span>☀ AU / NZ (+2h to +4h PHT · Morning)</span>
          `;
          worldApi.root.prepend(bandStrip);
        } else if (!next && bandStrip) {
          bandStrip.remove();
        }
      });
      if (tzActive) {
        worldApi.root.classList.add('show-pht-bands');
        const bandStrip = document.createElement('div');
        bandStrip.className = 'sl-world-tz-strip';
        bandStrip.innerHTML = `
          <span>🌙 Americas (-15h to -12h PHT · Graveyard)</span>
          <span>🌆 UK / Europe (-8h to -6h PHT · Mid-Shift)</span>
          <span class="is-ph">☀ PH / APAC (+0h PHT · Daytime)</span>
          <span>☀ AU / NZ (+2h to +4h PHT · Morning)</span>
        `;
        worldApi.root.prepend(bandStrip);
      }
      container.append(bar);
    }
    container.append(worldApi.root);
    if (selectedId) worldApi.select?.(selectedId);
    const updateWorld = id => worldApi.select?.(id);
    updateWorld.highlight = id => worldApi.highlight?.(id);
    return updateWorld;
  }

  container.classList.remove('is-world-mode');
  const poolRated = pool.map(rateEntry);
  const sCount = poolRated.filter(r => r.tier === 's').length;
  const aCount = poolRated.filter(r => r.tier === 'a').length;
  const bCount = poolRated.filter(r => r.tier === 'b').length;
  const cCount = poolRated.filter(r => r.tier === 'c').length;
  const anyRanked = poolRated.some(r => r.ranked);

  const scored = top.map((m, idx) => ({ item: m, ...rateEntry(m), idx }));

  // Wide-space 2D Vogel spiral + iterative repulsion so blips scatter naturally and never clump or line up on one ring
  const goldenAngle = 137.507764 * (Math.PI / 180);
  const count = scored.length;
  const pts = scored.map(({ item: m, score, ranked, idx }) => {
    const idStr = String(m.job.id || m.job.title || idx);
    let hash = 0;
    for (let c = 0; c < idStr.length; c++) hash = ((hash << 5) - hash + idStr.charCodeAt(c)) | 0;
    const jitterAngle = ((Math.abs(hash) % 100) / 100 - 0.5) * 0.42;
    // Fermat/Vogel spiral base radius across 14%..40% of dish radius
    const spiralR = 14 + Math.sqrt((idx + 0.55) / Math.max(1, count)) * 26;
    const rankTargetR = ranked ? (42 - ((score - 12) / 86) * 24) : spiralR;
    // Blend 68% spiral area-uniformity + 32% score gravity so equal-rank dots still scatter across the whole dish
    const r = spiralR * 0.68 + rankTargetR * 0.32;
    const theta = idx * goldenAngle + jitterAngle;
    return {
      x: 50 + Math.cos(theta) * r,
      y: 50 + Math.sin(theta) * r,
    };
  });

  // 28-pass repulsion solver enforcing wide spacing (minDist = 17.5% of dish width) while staying well inside the rim
  const minDist = count <= 8 ? 20 : count <= 10 ? 18.2 : 16.8;
  const maxRimR = 40.5;
  const minCenterR = 12.5;
  for (let pass = 0; pass < 28; pass++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        let dx = pts[j].x - pts[i].x;
        let dy = pts[j].y - pts[i].y;
        let d = Math.hypot(dx, dy);
        if (d < 0.01) { dx = 0.5; dy = 0.5; d = Math.hypot(dx, dy); }
        if (d < minDist) {
          const push = ((minDist - d) * 0.52) / d;
          pts[i].x -= dx * push;
          pts[i].y -= dy * push;
          pts[j].x += dx * push;
          pts[j].y += dy * push;
        }
      }
    }
    for (const p of pts) {
      const cx = p.x - 50;
      const cy = p.y - 50;
      const cr = Math.hypot(cx, cy);
      if (cr > maxRimR) {
        p.x = 50 + (cx / cr) * maxRimR;
        p.y = 50 + (cy / cr) * maxRimR;
      } else if (cr < minCenterR && cr > 0.01) {
        p.x = 50 + (cx / cr) * minCenterR;
        p.y = 50 + (cy / cr) * minCenterR;
      }
    }
  }

  const blipsHtml = scored
    .map(({ item: m, tier, rank, score, ranked, idx }) => {
      const { x, y } = pts[idx];
      const pressed = selectedId && m.job.id === selectedId ? 'true' : 'false';
      const isNew = newIds?.has?.(m.job.id) ? ' sl-radar-blip-new' : '';
      const blipClass = ranked ? `is-${tier}` : 'is-b';
      const tagText = ranked ? `[${rank}-RANK · ${score}%]` : '[LIVE GATE]';
      const safeTitle = String(m.job.title || '').replaceAll('"', '&quot;');
      const safeCo = String(m.job.company || '').replaceAll('"', '&quot;');
      return `<button type="button" class="sl-radar-blip ${blipClass}${isNew}" data-rank-tier="${tier}" data-radar-idx="${idx}" data-job-id="${String(m.job.id || '').replaceAll('"', '&quot;')}" aria-pressed="${pressed}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" title="${tagText} ${safeTitle} @ ${safeCo}" aria-label="${tagText} ${safeTitle}"><span class="sl-radar-marker"></span><span class="sl-radar-reticle" aria-hidden="true"></span></button>`;
    })
    .join('');

  const countsHeadline = anyRanked
    ? `${sCount} S-RANK · ${aCount} A-RANK · ${bCount} B-RANK`
    : `${displayList.length} LIVE GATES · ADD RÉSUMÉ FOR S/A/B/C RANKING`;

  const legendHtml = anyRanked
    ? `<div class="sl-radar-legend" role="group" aria-label="Filter by Mana Gate Rank">
        <button type="button" class="sl-radar-rank-btn${activeRank === 'S' ? ' is-active' : ''}" data-radar-rank="S" aria-pressed="${activeRank === 'S'}"><i class="dot-s" data-rank-tier="s"></i> S-Rank (${sCount})</button>
        <button type="button" class="sl-radar-rank-btn${activeRank === 'A' ? ' is-active' : ''}" data-radar-rank="A" aria-pressed="${activeRank === 'A'}"><i class="dot-a" data-rank-tier="a"></i> A-Rank (${aCount})</button>
        <button type="button" class="sl-radar-rank-btn${activeRank === 'B' ? ' is-active' : ''}" data-radar-rank="B" aria-pressed="${activeRank === 'B'}"><i class="dot-b" data-rank-tier="b"></i> B-Rank (${bCount})</button>
        ${cCount ? `<button type="button" class="sl-radar-rank-btn${activeRank === 'C' ? ' is-active' : ''}" data-radar-rank="C" aria-pressed="${activeRank === 'C'}">C-Rank (${cCount})</button>` : ''}
        ${activeRank !== 'all' ? `<button type="button" class="sl-radar-rank-btn is-reset" data-radar-rank="all">✕ Show All (${pool.length})</button>` : ''}
      </div>`
    : `<div class="sl-radar-legend" role="group" aria-label="Filter Live Gates">
        <button type="button" class="sl-radar-rank-btn${activeRank === 'fresh' ? ' is-active' : ''}" data-radar-rank="fresh" aria-pressed="${activeRank === 'fresh'}">⚡ 24h Fresh</button>
        <button type="button" class="sl-radar-rank-btn${activeRank === 'pay' ? ' is-active' : ''}" data-radar-rank="pay" aria-pressed="${activeRank === 'pay'}">💰 Disclosed Pay</button>
        ${activeRank !== 'all' ? `<button type="button" class="sl-radar-rank-btn is-reset" data-radar-rank="all">✕ Show All</button>` : ''}
      </div>`;

  container.innerHTML = `
      <div class="sl-radar-dish" aria-label="Live Mana Gate Radar">
        <div class="sl-radar-ring r1" data-radar-ring-rank="B" title="Outer Ring: Click to lock B-Rank Gates"></div>
        <div class="sl-radar-ring r2" data-radar-ring-rank="A" title="Middle Ring: Click to lock A-Rank Gates"></div>
        <div class="sl-radar-ring r3" data-radar-ring-rank="S" title="Inner Core: Click to lock S-Rank Gates"></div>
        <div class="sl-radar-cross"></div>
        <div class="sl-radar-sweep"></div>
        ${blipsHtml}
        <div class="sl-radar-tooltip" hidden></div>
      </div>
      <div class="sl-radar-info">
        <div class="sl-radar-head">
          <strong>◈ MANA GATE RADAR</strong>
          <span class="sl-radar-counts">${countsHeadline}</span>
          ${modeTabsHtml}
        </div>
        <p id="sl-radar-readout">${anyRanked ? 'Hover a blip to preview · Click a ring or rank pill below to lock the quest list.' : 'Upload your résumé in Résumé Vault above to unlock S/A/B/C match ranks.'}</p>
        ${legendHtml}
      </div>
    `;

  container.querySelectorAll('[data-radar-mode]').forEach(btn => {
    btn.addEventListener('click', () => onMode?.(btn.dataset.radarMode));
  });
  container.querySelector('[data-radar-unviewed]')?.addEventListener('click', () => {
    onToggleUnviewed?.(!unviewedOnly);
  });

  container.querySelectorAll('[data-radar-rank]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.radarRank;
      onRankFilter?.(target === activeRank ? 'all' : target);
    });
  });
  if (anyRanked) {
    container.querySelectorAll('[data-radar-ring-rank]').forEach(ring => {
      ring.style.pointerEvents = 'auto';
      ring.style.cursor = 'pointer';
      ring.addEventListener('click', e => {
        if (e.target !== ring) return;
        const target = ring.dataset.radarRingRank;
        onRankFilter?.(target === activeRank ? 'all' : target);
      });
    });
  }

  const readout = container.querySelector('#sl-radar-readout');
  const tooltip = container.querySelector('.sl-radar-tooltip');
  const blips = [...container.querySelectorAll('[data-radar-idx]')];
  blips.forEach(btn => {
    const idx = Number(btn.dataset.radarIdx);
    const entry = scored[idx];
    const item = entry?.item;
    if (!item) return;
    const showPreview = () => {
      const meta = describeJob ? describeJob(item.job) : {};
      const prefix = entry.ranked ? `[${entry.rank}-RANK · ${entry.score}%]` : '[LIVE GATE]';
      const p = pts[idx];
      const deg = Math.round(((Math.atan2(p.y - 50, p.x - 50) * 180) / Math.PI + 360) % 360);
      if (readout) {
        readout.textContent = `LOCKED [${deg}°]: ${prefix} ${item.job.title} @ ${item.job.company || 'Employer'}`;
      }
      if (tooltip) {
        tooltip.hidden = false;
        tooltip.replaceChildren();
        const strong = document.createElement('strong');
        strong.textContent = `${prefix} ${item.job.title}`;
        const sub = document.createElement('span');
        sub.textContent = [item.job.company, meta.pay !== 'Not disclosed' ? meta.pay : '', meta.eligibility].filter(Boolean).join(' · ');
        tooltip.append(strong, sub);
      }
    };
    btn.addEventListener('mouseenter', showPreview);
    btn.addEventListener('focus', showPreview);
    btn.addEventListener('mouseleave', () => { if (tooltip) tooltip.hidden = true; });
    btn.addEventListener('blur', () => { if (tooltip) tooltip.hidden = true; });
    btn.addEventListener('click', () => onSelectJob?.(item.job));
  });

  const updateSelection = jobId => {
    for (const btn of blips) {
      btn.setAttribute('aria-pressed', String(Boolean(jobId && btn.dataset.jobId === jobId)));
    }
  };
  updateSelection.highlight = jobId => {
    for (const btn of blips) {
      btn.classList.toggle('is-highlighted', Boolean(jobId && btn.dataset.jobId === jobId));
    }
  };
  return updateSelection;
}

/** #11 & #1 Export Illustrated 1200x630 "GATE CLEARED!" Social Victory Card PNG with Painted Crest, Rank Medallion & Equipped Arsenal. */
export async function exportVictoryCardPng({ profile, mythicForm = null, company = '', role = '', frame = 'default', equippedGear = null } = {}) {
  if (!profile) return;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isGold = frame === 'goldfoil' || Boolean(mythicForm);
  const accent = isGold ? '#fbbf24' : frame === 'glitch' ? '#c084fc' : profile.color || '#38bdf8';
  const activeClassName = mythicForm?.name || profile.hunterClass || 'ASSASSIN';
  const rankObj = RANKS.find(r => r.grade === (profile.grade || 'E')) || RANKS[0];

  const [crestImg, rankImg, wpnImg, armImg, accImg] = await Promise.all([
    resolveClassCanvasImage(activeClassName, { baseClass: profile.baseClass, stage: profile.classStage || (mythicForm ? 5 : 1), primaryColor: accent }),
    loadCanvasArtImage(rankObj?.icon || ''),
    resolveItemCanvasImage(equippedGear?.weapon || ''),
    resolveItemCanvasImage(equippedGear?.armor || ''),
    resolveItemCanvasImage(equippedGear?.accessory || ''),
  ]);

  const bg = ctx.createLinearGradient(0, 0, 1200, 630);
  bg.addColorStop(0, '#040a1a');
  bg.addColorStop(0.5, '#081530');
  bg.addColorStop(1, '#02050f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 630);

  const glow = ctx.createRadialGradient(200, 330, 15, 200, 330, 360);
  glow.addColorStop(0, `${accent}33`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 630);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1200; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 630); ctx.stroke();
  }
  for (let y = 0; y <= 630; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1200, y); ctx.stroke();
  }

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 1148, 578);

  const railGrad = ctx.createLinearGradient(120, 0, 1080, 0);
  railGrad.addColorStop(0, 'transparent');
  railGrad.addColorStop(0.45, accent);
  railGrad.addColorStop(0.5, '#ffffff');
  railGrad.addColorStop(0.55, accent);
  railGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = railGrad;
  ctx.fillRect(120, 24, 960, 5);
  ctx.fillRect(120, 601, 960, 5);

  ctx.fillStyle = accent;
  ctx.font = '700 21px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('[ ! ] SYSTEM NOTIFICATION  ·  GATEWORK HUNTER SYSTEM', 600, 82);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 64px sans-serif';
  ctx.fillText('DUNGEON GATE CLEARED!', 600, 164);

  const targetCompany = company || (profile.guild && profile.guild !== 'SOLO HUNTER' ? profile.guild : 'NEW CAREER MILESTONE');
  ctx.fillStyle = accent;
  ctx.font = '700 28px sans-serif';
  ctx.fillText(role ? `${role.toUpperCase().slice(0, 44)}  @  ${targetCompany.toUpperCase().slice(0, 26)}` : `GUILD JOINED: ${targetCompany.toUpperCase()}`, 600, 218);

  // Hunter Identity Block with Real Painted Class Crest & Equipped Arsenal!
  const classLabel = mythicForm ? `${mythicForm.name} [MYTHIC]` : activeClassName;
  ctx.fillStyle = 'rgba(7, 16, 38, 0.85)';
  ctx.fillRect(90, 254, 1020, 134);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(90, 254, 1020, 134);

  // Draw 106x106 Painted Class/Mythic Crest
  if (crestImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect?.(106, 268, 106, 106, 14);
    if (!ctx.roundRect) ctx.rect(106, 268, 106, 106);
    ctx.clip();
    ctx.drawImage(crestImg, 106, 268, 106, 106);
    ctx.restore();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(106, 268, 106, 106);
  }
  if (rankImg) {
    ctx.drawImage(rankImg, 186, 344, 38, 38);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px sans-serif';
  ctx.fillText(`${profile.name}  [${profile.grade || 'E'}-RANK]`, 236, 314);
  ctx.fillStyle = '#bae6fd';
  ctx.font = '600 21px monospace';
  ctx.fillText(`CLASS: ${classLabel}  ·  LV.${profile.level}  ·  ${Number(profile.xp || 0).toLocaleString()} XP`, 236, 354);

  // Draw Equipped Arsenal Art Icons on the right side of the identity bar
  const gearImgs = [wpnImg, armImg, accImg].filter(Boolean);
  gearImgs.forEach((gImg, idx) => {
    const gx = 1030 - idx * 72;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect?.(gx, 290, 62, 62, 10);
    if (!ctx.roundRect) ctx.rect(gx, 290, 62, 62);
    ctx.clip();
    ctx.drawImage(gImg, gx, 290, 62, 62);
    ctx.restore();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(gx, 290, 62, 62);
  });

  // 5 Stats Strip
  const stats = Array.isArray(profile.stats) ? profile.stats : [];
  stats.forEach(([k, v], i) => {
    const bx = 90 + i * 208;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.fillRect(bx, 414, 188, 104);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.strokeRect(bx, 414, 188, 104);
    ctx.fillStyle = accent;
    ctx.fillRect(bx, 414, 188, 3);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 18px monospace';
    ctx.fillText(k, bx + 20, 448);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 36px sans-serif';
    ctx.fillText(String(v), bx + 20, 498);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px monospace';
  ctx.fillText(`GATEWORK-APP.VERCEL.APP  ·  STREAK ${profile.streak || 0}D  ·  ILLUSTRATED HUNTER VICTORY RECORD`, 600, 572);

  const a = document.createElement('a');
  const slug = String(profile.name || 'hunter').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.href = canvas.toDataURL('image/png');
  a.download = `gatework-gate-cleared-${slug || 'hunter'}.png`;
  a.click();
}
