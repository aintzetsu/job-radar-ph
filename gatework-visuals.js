/**
 * GATEWORK — Unified Custom Art, 246-Class Evolution Emblem & Universal Vector Rune Engine
 *
 * Powers two coordinated visual layers across GATEWORK:
 *  1) Rich Full-Color RPG Art Cards & Crests:
 *     - 28 Painted Hero Illustrations & 512x512 Boss/Relic Artworks (`./assets/illustrations/`)
 *     - 246 Unique 128x128 5-Stage Class Evolution Vector Emblems (`renderEvolutionCrestSvg`)
 *     - 64 Bespoke 96x96 Arsenal, Skill, Shop, Key, Rune & Raid Boss Vector Cards (`GATEWORK_ARSENAL_SVGS`)
 *     - 32 Bespoke 96x96 Hunter Title Medallions & Shadow Army Commander Crests
 *  2) Universal Live DOM Vectorizer (`initGateworkDomVectorizer`):
 *     - Automatically converts 100% of all 218 inline emojis/dingbats in live DOM TextNodes
 *       into crisp Solo Leveling 24x24 vector runes while keeping pure data/JSON/tests intact,
 *       and scrubs native OS emojis from `<option>`, `placeholder`, and `title` attributes.
 */

import { GATEWORK_ARSENAL_SVGS } from './assets/vectors/gatework-arsenal-art.js';
import { buildUniversalEmojiRegistry, stripVariationSelector } from './assets/vectors/gatework-emoji-registry.js';
import { renderEvolutionCrestSvg } from './assets/vectors/gatework-evolution-emblems.js';
import { GATEWORK_SHADOW_COMMANDER_CRESTS, GATEWORK_TITLE_MEDALLIONS } from './assets/vectors/gatework-titles-rosters.js';
import { getStage3Branches, STAGE2_CLASSES, STAGE4_MONARCHS, STAGE5_MYTHICS } from './evolution-tree.js';

const BASE_CLASS_LIST = ['ASSASSIN', 'MAGE', 'FIGHTER', 'TANK', 'HEALER', 'RANGER'];
const BASE_DEFAULT_COLORS = {
  ASSASSIN: '#38bdf8',
  MAGE: '#818cf8',
  FIGHTER: '#f97316',
  TANK: '#10b981',
  HEALER: '#fde047',
  RANGER: '#22d3ee',
};

/** Painted Hero Artworks mapped by exact Class Name (Stage 1 Base + Stage 5 Flagship & Alternate Mythics). */
export const CLASS_HERO_ART = {
  ASSASSIN: './assets/illustrations/class-assassin-crest.jpg',
  MAGE: './assets/illustrations/class-mage-crest.jpg',
  FIGHTER: './assets/illustrations/class-fighter-crest.jpg',
  TANK: './assets/illustrations/class-tank-crest.jpg',
  HEALER: './assets/illustrations/class-healer-crest.jpg',
  RANGER: './assets/illustrations/class-ranger-crest.jpg',
  'ETERNAL SHADOW SOVEREIGN': './assets/illustrations/mythic-assassin-eternal-shadow-sovereign.jpg',
  'COSMIC ARCHITECT': './assets/illustrations/mythic-mage-cosmic-architect.jpg',
  'PRIMORDIAL VOID DEITY': './assets/illustrations/evo-s5-mage-alt.jpg',
  'ANTARES · DRAGON EMPEROR': './assets/illustrations/mythic-fighter-antares-dragon-emperor.jpg',
  'IMMORTAL IRON SOVEREIGN': './assets/illustrations/mythic-tank-immortal-iron-sovereign.jpg',
  'FRAGMENT OF BRILLIANT LIGHT': './assets/illustrations/mythic-healer-fragment-brilliant-light.jpg',
  'SUPREME MONARCH OF FANGS': './assets/illustrations/mythic-ranger-supreme-monarch-fangs.jpg',
};

/** Stage-distinct painted dark-fantasy Evolution Portraits for every Base Class lineage across Stages 1..5. */
export const STAGE_CLASS_HERO_ART = {
  ASSASSIN: {
    1: './assets/illustrations/class-assassin-crest.jpg',
    2: './assets/illustrations/evo-s2-assassin.jpg',
    3: './assets/illustrations/evo-s3-assassin.jpg',
    4: './assets/illustrations/evo-s4-assassin.jpg',
    5: './assets/illustrations/mythic-assassin-eternal-shadow-sovereign.jpg',
  },
  MAGE: {
    1: './assets/illustrations/class-mage-crest.jpg',
    2: './assets/illustrations/evo-s2-mage.jpg',
    3: './assets/illustrations/evo-s3-mage.jpg',
    4: './assets/illustrations/evo-s4-mage.jpg',
    5: './assets/illustrations/evo-s5-mage-alt.jpg',
  },
  FIGHTER: {
    1: './assets/illustrations/class-fighter-crest.jpg',
    2: './assets/illustrations/evo-s2-fighter.jpg',
    3: './assets/illustrations/evo-s3-fighter.jpg',
    4: './assets/illustrations/evo-s4-fighter.jpg',
    5: './assets/illustrations/mythic-fighter-antares-dragon-emperor.jpg',
  },
  TANK: {
    1: './assets/illustrations/class-tank-crest.jpg',
    2: './assets/illustrations/evo-s2-tank.jpg',
    3: './assets/illustrations/evo-s3-tank.jpg',
    4: './assets/illustrations/evo-s4-tank.jpg',
    5: './assets/illustrations/mythic-tank-immortal-iron-sovereign.jpg',
  },
  HEALER: {
    1: './assets/illustrations/class-healer-crest.jpg',
    2: './assets/illustrations/evo-s2-healer.jpg',
    3: './assets/illustrations/evo-s3-healer.jpg',
    4: './assets/illustrations/evo-s4-healer.jpg',
    5: './assets/illustrations/mythic-healer-fragment-brilliant-light.jpg',
  },
  RANGER: {
    1: './assets/illustrations/class-ranger-crest.jpg',
    2: './assets/illustrations/evo-s2-ranger.jpg',
    3: './assets/illustrations/evo-s3-ranger.jpg',
    4: './assets/illustrations/evo-s4-ranger.jpg',
    5: './assets/illustrations/mythic-ranger-supreme-monarch-fangs.jpg',
  },
};

/** Painted Dark-Fantasy Artworks mapped by exact Arsenal Gear (27/27), Active Skill (21/21), Shop, Key & Boss ID. */
export const ITEM_HERO_ART = {
  // Assassin Weapons (3/3)
  'wpn-kasaka': './assets/illustrations/wpn-kasaka-venom-fang.jpg',
  'wpn-baruka': './assets/illustrations/wpn-baruka-tanto.jpg',
  'wpn-kamish': './assets/illustrations/wpn-kamish-wrath.jpg',

  // Mage Weapons (3/3)
  'wpn-avarice': './assets/illustrations/wpn-orb-of-avarice.jpg',
  'wpn-tusk': './assets/illustrations/wpn-tusk-crimson-staff.jpg',
  'wpn-grimoire': './assets/illustrations/wpn-astral-grimoire.jpg',

  // Fighter Weapons (3/3)
  'wpn-knightkiller': './assets/illustrations/wpn-knight-killer.jpg',
  'wpn-baran': './assets/illustrations/wpn-baran-demon-longsword.jpg',
  'wpn-antares': './assets/illustrations/wpn-antares-fangblade.jpg',

  // Tank Weapons (3/3)
  'wpn-ironshield': './assets/illustrations/wpn-iron-tower-shield.jpg',
  'wpn-bulwark': './assets/illustrations/wpn-citadel-bulwark.jpg',
  'wpn-aegis': './assets/illustrations/wpn-aegis-iron-body.jpg',

  // Healer Weapons (3/3)
  'wpn-censer': './assets/illustrations/wpn-sanctuary-censer.jpg',
  'wpn-seraphstaff': './assets/illustrations/wpn-seraphic-halo-staff.jpg',
  'wpn-chalice': './assets/illustrations/wpn-chalice-brilliant-light.jpg',

  // Ranger Weapons (3/3)
  'wpn-recurve': './assets/illustrations/wpn-shadowstrike-recurve.jpg',
  'wpn-tempestbow': './assets/illustrations/wpn-tempest-longbow.jpg',
  'wpn-beastbow': './assets/illustrations/wpn-beast-king-greatbow.jpg',

  // Class Armors (6/6)
  'arm-shadowcloak': './assets/illustrations/arm-shadow-stalker-cloak.jpg',
  'arm-astralrobe': './assets/illustrations/arm-archmage-astral-robe.jpg',
  'arm-warplate': './assets/illustrations/arm-igris-blood-red-armor.jpg',
  'arm-citadelplate': './assets/illustrations/arm-citadel-plate.jpg',
  'arm-seraphrobe': './assets/illustrations/arm-seraphic-vestments.jpg',
  'arm-rangercoat': './assets/illustrations/arm-frontier-phantom-coat.jpg',

  // Universal Relics (3/3)
  'acc-igrishelm': './assets/illustrations/relic-igris-crimson-helm.jpg',
  'acc-demonring': './assets/illustrations/relic-demon-kings-ring.jpg',
  'acc-blackheart': './assets/illustrations/relic-ashborn-black-heart.jpg',

  // Shared & Class Active Skills (21/21 painted dark-fantasy spell artworks)
  'skill-sprint': './assets/illustrations/skill-sprint-bolt.jpg',
  'skill-ruler': './assets/illustrations/skill-rulers-authority.jpg',
  'skill-bloodlust': './assets/illustrations/skill-bloodlust-eye.jpg',
  'skill-stealth': './assets/illustrations/skill-assassin-shadow.jpg',
  'skill-vital-strike': './assets/illustrations/wpn-kasaka-venom-fang.jpg',
  'skill-shadow-domain': './assets/illustrations/evo-s4-assassin.jpg',
  'skill-overclock': './assets/illustrations/skill-mage-arcane.jpg',
  'skill-mana-spear': './assets/illustrations/evo-s2-mage.jpg',
  'skill-grand-spell': './assets/illustrations/evo-s5-mage-alt.jpg',
  'skill-berserk': './assets/illustrations/skill-fighter-fury.jpg',
  'skill-crimson-cleave': './assets/illustrations/wpn-knight-killer.jpg',
  'skill-dragon-roar': './assets/illustrations/wpn-antares-fangblade.jpg',
  'skill-fortress': './assets/illustrations/skill-tank-bastion.jpg',
  'skill-shield-slam': './assets/illustrations/wpn-citadel-bulwark.jpg',
  'skill-immortal-bastion': './assets/illustrations/wpn-aegis-iron-body.jpg',
  'skill-blessing': './assets/illustrations/skill-healer-grace.jpg',
  'skill-holy-sanctuary': './assets/illustrations/wpn-seraphic-halo-staff.jpg',
  'skill-brilliant-revival': './assets/illustrations/wpn-chalice-brilliant-light.jpg',
  'skill-hawkeye': './assets/illustrations/skill-ranger-snipe.jpg',
  'skill-storm-volley': './assets/illustrations/wpn-tempest-longbow.jpg',
  'skill-astral-railgun': './assets/illustrations/wpn-beast-king-greatbow.jpg',

  // Keys, Shop, Orb & Raid Bosses
  'key-S': './assets/illustrations/relic-srank-dungeon-key.jpg',
  'item-elixir': './assets/illustrations/shop-sovereign-elixirs.jpg',
  'boss-beru': './assets/illustrations/boss-ant-king-beru.jpg',
  'floor-1': './assets/illustrations/boss-cerberus-gatekeeper.jpg',
  'floor-100': './assets/illustrations/boss-demon-king-baran.jpg',
  'orb-crystal': './assets/illustrations/relic-mana-crystal-orb.jpg',
};

/** Precomputed 246-Class -> Evolution Crest Metadata Lookup (including legacy Stage-2/4 aliases). */
const CLASS_META_BY_NAME = (() => {
  const map = new Map();
  let seq = 1;
  for (const base of BASE_CLASS_LIST) {
    map.set(base, {
      id: `c1-${seq++}`,
      baseClass: base,
      stage: 1,
      stage2Stat: 'INT',
      stage3Stat: '',
      primaryColor: BASE_DEFAULT_COLORS[base] || '#38bdf8',
    });
    for (const s2 of STAGE2_CLASSES[base] || []) {
      const meta2 = {
        id: `c2-${seq++}`,
        baseClass: base,
        stage: 2,
        stage2Stat: s2.stat,
        stage3Stat: '',
        primaryColor: s2.color || BASE_DEFAULT_COLORS[base],
      };
      map.set(s2.name, meta2);
      if (s2.legacyTarget && !map.has(s2.legacyTarget)) {
        map.set(s2.legacyTarget, { ...meta2, id: `c2l-${seq++}` });
      }
      for (const s3 of getStage3Branches(base, s2.stat)) {
        map.set(s3.name, {
          id: `c3-${seq++}`,
          baseClass: base,
          stage: 3,
          stage2Stat: s2.stat,
          stage3Stat: s3.stat,
          primaryColor: s3.color || s2.color || BASE_DEFAULT_COLORS[base],
        });
      }
    }
    for (const s4 of STAGE4_MONARCHS[base] || []) {
      const meta4 = {
        id: `c4-${seq++}`,
        baseClass: base,
        stage: 4,
        stage2Stat: s4.stat,
        stage3Stat: '',
        primaryColor: s4.color || BASE_DEFAULT_COLORS[base],
      };
      map.set(s4.name, meta4);
      if (s4.legacyTarget && !map.has(s4.legacyTarget)) {
        map.set(s4.legacyTarget, { ...meta4, id: `c4l-${seq++}` });
      }
    }
    for (const s5 of STAGE5_MYTHICS[base] || []) {
      map.set(s5.name, {
        id: `c5-${seq++}`,
        baseClass: base,
        stage: 5,
        stage2Stat: s5.stat,
        stage3Stat: '',
        primaryColor: s5.color || '#c084fc',
      });
    }
  }
  return map;
})();

let uniqueSvgCounter = 0;

/** Resolve any of the 246 Class Names (or explicit stage params) into its bespoke 128x128 Full-Color Evolution SVG. */
export function resolveClassEmblemSvg(className = 'ASSASSIN', overrides = {}) {
  const key = String(className || 'ASSASSIN').trim().toUpperCase();
  const found = CLASS_META_BY_NAME.get(key) || CLASS_META_BY_NAME.get(overrides.baseClass) || CLASS_META_BY_NAME.get('ASSASSIN');
  const uid = `${found.id}-${(++uniqueSvgCounter) % 9999}`;
  return renderEvolutionCrestSvg({
    id: uid,
    baseClass: overrides.baseClass || found.baseClass,
    stage: overrides.stage || found.stage,
    stage2Stat: overrides.stage2Stat || found.stage2Stat,
    stage3Stat: overrides.stage3Stat !== undefined ? overrides.stage3Stat : found.stage3Stat,
    primaryColor: overrides.primaryColor || found.primaryColor,
  });
}

const STAGE_ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };

/** Resolve any of the 246 Class Names into its stage-distinct painted Hero Portrait URL (`.jpg`). */
export function resolveClassHeroArt(className = 'ASSASSIN', overrides = {}) {
  const key = String(className || 'ASSASSIN').trim().toUpperCase();
  const found = CLASS_META_BY_NAME.get(key) || CLASS_META_BY_NAME.get(overrides.baseClass) || CLASS_META_BY_NAME.get('ASSASSIN');
  const base = overrides.baseClass || found?.baseClass || 'ASSASSIN';
  const stg = Math.max(1, Math.min(5, Number(overrides.stage || found?.stage) || 1));
  if (CLASS_HERO_ART[key] && (stg === 1 || !BASE_CLASS_LIST.includes(key))) {
    return CLASS_HERO_ART[key];
  }
  return STAGE_CLASS_HERO_ART[base]?.[stg] || CLASS_HERO_ART[key] || CLASS_HERO_ART[base] || CLASS_HERO_ART.ASSASSIN;
}

/** Return HTML markup for a Class Emblem (`preferHero: true` renders stage-distinct painted portraits across ALL 5 Evolution Stages). */
export function renderClassArtHtml(className = 'ASSASSIN', { size = 'md', preferHero = true, ...overrides } = {}) {
  const key = String(className || 'ASSASSIN').trim().toUpperCase();
  const found = CLASS_META_BY_NAME.get(key) || CLASS_META_BY_NAME.get(overrides.baseClass) || CLASS_META_BY_NAME.get('ASSASSIN');
  const resolvedStage = Math.max(1, Math.min(5, Number(overrides.stage || found?.stage) || 1));
  const accent = overrides.primaryColor || found?.primaryColor || '#38bdf8';
  const heroSrc = preferHero !== false ? resolveClassHeroArt(key, { ...overrides, stage: resolvedStage }) : '';
  const fallbackSvg = resolveClassEmblemSvg(key, overrides);
  const stagePip = resolvedStage >= 2 && size !== 'xs' && size !== 'fill'
    ? `<i class="gw-art-stage-pip is-stg-${resolvedStage}" aria-hidden="true">${STAGE_ROMAN[resolvedStage]}</i>`
    : '';
  if (heroSrc) {
    return `<span class="gw-art-badge gw-art-${size} has-hero-img is-evo-stage-${resolvedStage}" data-evo-stage="${resolvedStage}" data-gw-art="${key}" style="--evo-accent:${accent}">
      <img src="${heroSrc}" alt="" decoding="async" width="96" height="96" onerror="this.remove()">
      ${stagePip}
      <span class="gw-art-svg-fallback" aria-hidden="true">${fallbackSvg}</span>
    </span>`;
  }
  return `<span class="gw-art-badge gw-art-${size} is-evo-stage-${resolvedStage}" data-evo-stage="${resolvedStage}" data-gw-art="${key}" style="--evo-accent:${accent}" aria-hidden="true">${fallbackSvg}</span>`;
}

/** Return a DOM Element containing the bespoke 96x96 / painted Hero Card for any Gear, Skill, Shop, Key, Rune, or Boss ID. */
export function createItemArtElement(itemId, { size = 'md' } = {}) {
  const wrap = document.createElement('span');
  wrap.className = `gw-art-badge gw-art-${size}`;
  wrap.setAttribute('aria-hidden', 'true');
  const heroSrc = ITEM_HERO_ART[itemId] || '';
  const vecEntry = GATEWORK_ARSENAL_SVGS[itemId];
  const svgHtml = vecEntry?.svg || '';
  if (heroSrc) {
    wrap.classList.add('has-hero-img');
    wrap.innerHTML = `<img src="${heroSrc}" alt="" decoding="async" width="96" height="96" onerror="this.remove()">${svgHtml ? `<span class="gw-art-svg-fallback">${svgHtml}</span>` : ''}`;
  } else if (svgHtml) {
    wrap.innerHTML = svgHtml;
  }
  return wrap;
}

/** Return HTML string for any Gear, Skill, Shop, Key, Rune, or Boss ID (`wpn-*`, `skill-*`, `floor-*`, `boss-beru`, etc.). */
export function renderItemArtHtml(itemId, { size = 'md' } = {}) {
  const heroSrc = ITEM_HERO_ART[itemId] || '';
  const svgHtml = GATEWORK_ARSENAL_SVGS[itemId]?.svg || '';
  if (heroSrc) {
    return `<span class="gw-art-badge gw-art-${size} has-hero-img" aria-hidden="true"><img src="${heroSrc}" alt="" decoding="async" width="96" height="96" onerror="this.remove()">${svgHtml ? `<span class="gw-art-svg-fallback">${svgHtml}</span>` : ''}</span>`;
  }
  if (svgHtml) {
    return `<span class="gw-art-badge gw-art-${size}" aria-hidden="true">${svgHtml}</span>`;
  }
  return '';
}

/** Return HTML string for any of the 25 Hunter Titles Codex Medallions (`GATEWORK_TITLE_MEDALLIONS`). */
export function renderTitleMedallionHtml(titleIdOrName = '', { size = 'md' } = {}) {
  const entry =
    GATEWORK_TITLE_MEDALLIONS[titleIdOrName] ||
    Object.values(GATEWORK_TITLE_MEDALLIONS).find(m => m.name === titleIdOrName);
  if (!entry) return '';
  return `<span class="gw-art-badge gw-art-${size} is-medallion" aria-hidden="true">${entry.svg}</span>`;
}

/** Resolve named Shadow Commander (`IGRIS`, `BERU`, `BELLION`, `TUSK`, `KAISEL`, `IRON`, `TANK`) to its 96x96 crest HTML. */
export function renderCommanderCrestHtml(titleText = '', { size = 'xs' } = {}) {
  const upper = String(titleText || '').toUpperCase();
  for (const [key, entry] of Object.entries(GATEWORK_SHADOW_COMMANDER_CRESTS)) {
    if (upper.includes(key.toUpperCase())) {
      return `<span class="gw-art-badge gw-art-${size} is-commander" aria-hidden="true">${entry.svg}</span>`;
    }
  }
  return '';
}

/** Load a hero URL (`.jpg`/`.svg`) or inline `<svg>...</svg>` string into an HTMLImageElement for 2D Canvas export. */
export function loadCanvasArtImage(srcOrSvg = '') {
  return new Promise(resolve => {
    if (!srcOrSvg || typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 1600);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    const trimmed = String(srcOrSvg).trim();
    if (trimmed.startsWith('<svg')) {
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(trimmed)}`;
    } else {
      img.src = trimmed;
    }
  });
}

/** Load the Hunter's Painted Class/Evolution Portrait (with 246-Class SVG fallback) for Canvas PNG export. */
export async function resolveClassCanvasImage(className = 'ASSASSIN', overrides = {}) {
  const key = String(className || 'ASSASSIN').trim().toUpperCase();
  const heroUrl = resolveClassHeroArt(key, overrides);
  if (heroUrl) {
    const heroImg = await loadCanvasArtImage(heroUrl);
    if (heroImg) return heroImg;
  }
  return loadCanvasArtImage(resolveClassEmblemSvg(key, overrides));
}

/** Load any Arsenal Weapon/Armor/Relic/Key/Boss artwork for Canvas PNG export. */
export async function resolveItemCanvasImage(itemId = '') {
  if (!itemId) return null;
  if (ITEM_HERO_ART[itemId]) {
    const heroImg = await loadCanvasArtImage(ITEM_HERO_ART[itemId]);
    if (heroImg) return heroImg;
  }
  const svg = GATEWORK_ARSENAL_SVGS[itemId]?.svg || '';
  return svg ? loadCanvasArtImage(svg) : null;
}

// ============================================================================
// LAYER 2: UNIVERSAL LIVE DOM EMOJI -> SOLO LEVELING 24x24 VECTOR RUNE ENGINE
// ============================================================================

const EMOJI_REGISTRY = buildUniversalEmojiRegistry();
const EMOJI_TEST_RE = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'TITLE', 'NOSCRIPT', 'SVG', 'PATH', 'CODE', 'PRE']);

const GUILD_CREST_NAMES = {
  '⚔': '[I] Twin Blades',
  '⚔️': '[I] Twin Blades',
  '🐉': '[II] Dragon Sovereign',
  '🦅': '[III] Sky Falcon',
  '👑': '[IV] Monarch Crown',
  '🌑': '[V] Abyss Eclipse',
  '🔥': '[VI] Ruin Flame',
  '⚡': '[VII] Storm Bolt',
  '🛡': '[VIII] Iron Aegis',
  '🛡️': '[VIII] Iron Aegis',
};

const graphemeSegmenter = typeof Intl !== 'undefined' && Intl.Segmenter
  ? new Intl.Segmenter('en', { granularity: 'grapheme' })
  : null;

function splitGraphemes(str) {
  if (graphemeSegmenter) {
    const out = [];
    for (const { segment } of graphemeSegmenter.segment(str)) out.push(segment);
    return out;
  }
  return Array.from(str);
}

/** Return inline `<svg>` HTML for a single emoji character/grapheme, or '' if not an emoji. */
export function getInlineRuneSvgHtml(grapheme) {
  const clean = stripVariationSelector(grapheme);
  const entry = EMOJI_REGISTRY.get(clean) || EMOJI_REGISTRY.get(grapheme);
  if (!entry) return '';
  const raw = entry.svg.trim();
  if (raw.startsWith('<svg')) {
    return raw;
  }
  return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${raw}</svg>`;
}

/** Replace OS emojis in plain-text-only surfaces (`<option>`, `placeholder`, `title`) with clean Solo Leveling glyphs. */
function scrubPlainTextEmojis(text, { isGuildSelect = false } = {}) {
  if (!text || !EMOJI_TEST_RE.test(text)) return text;
  const trimmed = text.trim();
  if (isGuildSelect && GUILD_CREST_NAMES[trimmed]) {
    return GUILD_CREST_NAMES[trimmed];
  }
  const parts = splitGraphemes(text);
  let changed = false;
  const cleaned = parts
    .map(seg => {
      if (!EMOJI_TEST_RE.test(seg) || seg === '™' || seg === '©' || seg === '®') return seg;
      const clean = stripVariationSelector(seg);
      if (EMOJI_REGISTRY.has(clean) || EMOJI_REGISTRY.has(seg) || /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u.test(seg)) {
        changed = true;
        if (clean === '✓' || clean === '✅' || clean === '☑') return '[OK]';
        if (clean === '✕') return '×';
        if (clean === '🔒') return '[LOCKED]';
        if (clean === '⚠') return '[!]';
        return '';
      }
      return seg;
    })
    .join('')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return changed ? cleaned : text;
}

function vectorizeTextNode(textNode) {
  if (!textNode || textNode.nodeType !== 3) return;
  const raw = textNode.nodeValue || textNode.textContent || '';
  if (!raw || !EMOJI_TEST_RE.test(raw)) return;

  const parent = textNode.parentElement || textNode.parentNode;
  if (!parent || !parent.tagName) return;
  const tag = parent.tagName.toUpperCase();
  if (SKIP_TAGS.has(tag)) return;
  if (parent.closest && parent.closest('svg, .gw-vec-ico, script, style, textarea, pre, code')) return;

  // HTML <option> only supports plain text — scrub OS emojis cleanly
  if (tag === 'OPTION') {
    const selectParent = parent.parentElement;
    const isGuild = selectParent && selectParent.id === 'sl-guild-crest-select';
    const nextTxt = scrubPlainTextEmojis(raw, { isGuildSelect: Boolean(isGuild) });
    if (nextTxt !== raw) textNode.textContent = nextTxt;
    return;
  }

  const segments = splitGraphemes(raw);
  let hasMatch = false;
  for (const seg of segments) {
    if (EMOJI_TEST_RE.test(seg) && getInlineRuneSvgHtml(seg)) {
      hasMatch = true;
      break;
    }
  }
  if (!hasMatch) return;

  const frag = document.createDocumentFragment();
  let textBuf = '';
  const flushText = () => {
    if (textBuf) {
      frag.appendChild(document.createTextNode(textBuf));
      textBuf = '';
    }
  };

  for (const seg of segments) {
    if (EMOJI_TEST_RE.test(seg)) {
      const svgHtml = getInlineRuneSvgHtml(seg);
      if (svgHtml) {
        flushText();
        const span = document.createElement('span');
        span.className = 'gw-vec-ico';
        span.setAttribute('aria-hidden', 'true');
        span.innerHTML = svgHtml;
        frag.appendChild(span);
        continue;
      }
    }
    textBuf += seg;
  }
  flushText();

  if (typeof textNode.replaceWith === 'function') {
    textNode.replaceWith(frag);
  } else if (parent.insertBefore && parent.removeChild) {
    parent.insertBefore(frag, textNode);
    parent.removeChild(textNode);
  }
}

function scrubElementAttributes(el) {
  if (!el || el.nodeType !== 1 || typeof el.getAttribute !== 'function') return;
  for (const attr of ['placeholder', 'title']) {
    const val = el.getAttribute(attr);
    if (val && EMOJI_TEST_RE.test(val)) {
      const cleaned = scrubPlainTextEmojis(val);
      if (cleaned !== val) el.setAttribute(attr, cleaned);
    }
  }
}

export function vectorizeSubtree(root) {
  if (!root || typeof document === 'undefined') return;
  if (root.nodeType === 3) {
    vectorizeTextNode(root);
    return;
  }
  if (root.nodeType !== 1 && root.nodeType !== 11) return;
  if (root.nodeType === 1) {
    const tag = (root.tagName || '').toUpperCase();
    if (SKIP_TAGS.has(tag)) return;
    if (root.classList && root.classList.contains('gw-vec-ico')) return;
    scrubElementAttributes(root);
  }
  const kids = Array.from(root.childNodes || []);
  for (const child of kids) {
    vectorizeSubtree(child);
  }
}

let vectorizerStarted = false;

/** Boot live MutationObserver so every static & dynamic DOM update renders custom Solo Leveling vectors automatically. */
export function initGateworkDomVectorizer() {
  if (vectorizerStarted || typeof document === 'undefined' || !document.body) return;
  // Guard synthetic Node V8 test harness where globalThis.Node lacks browser TEXT_NODE constants
  if (!globalThis.Node || globalThis.Node.TEXT_NODE !== 3) return;
  vectorizerStarted = true;

  vectorizeSubtree(document.body);

  // Wire live Guild Crest SVG preview badge beside #sl-guild-crest-select
  const guildSelect = document.getElementById('sl-guild-crest-select');
  if (guildSelect && guildSelect.parentElement && !document.getElementById('sl-guild-crest-preview')) {
    const badge = document.createElement('span');
    badge.id = 'sl-guild-crest-preview';
    badge.className = 'gw-guild-crest-preview';
    badge.setAttribute('aria-hidden', 'true');
    const syncGuildPreview = () => {
      const svg = getInlineRuneSvgHtml(guildSelect.value || '⚔') || getInlineRuneSvgHtml('⚔');
      badge.innerHTML = svg;
    };
    syncGuildPreview();
    guildSelect.addEventListener('change', syncGuildPreview);
    if (typeof guildSelect.before === 'function') guildSelect.before(badge);
  }

  if (typeof MutationObserver !== 'function') return;
  const pendingRoots = new Set();
  let scheduled = false;

  const flush = () => {
    scheduled = false;
    const batch = Array.from(pendingRoots);
    pendingRoots.clear();
    for (const node of batch) {
      if (node && (node.isConnected !== false)) {
        vectorizeSubtree(node);
      }
    }
  };

  const scheduleFlush = () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(flush);
  };

  const observer = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.type === 'characterData') {
        pendingRoots.add(m.target);
        scheduleFlush();
      } else if (m.type === 'attributes') {
        scrubElementAttributes(m.target);
      } else if (m.type === 'childList') {
        for (const added of m.addedNodes || []) {
          if (added.nodeType === 1 && added.classList?.contains('gw-vec-ico')) continue;
          pendingRoots.add(added);
        }
        if (m.addedNodes?.length) scheduleFlush();
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title'],
  });
}
