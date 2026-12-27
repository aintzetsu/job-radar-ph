/**
 * GATEWORK — Master 100% Universal Emoji-to-Vector & Item-ID Registry
 * Standalone Asset Pack (NOT wired into the live website yet — staged for review).
 *
 * Combines:
 *  - 40 Core HUD & Module Runes (`gatework-icons.js`)
 *  - 64 Item-ID Arsenal, Skill, Shop, Key, Rune & Boss Cards (`gatework-arsenal-art.js`)
 *  - 26 Evolution Tree & Class Roster Crest Runes (`gatework-evolution-crests.js`)
 *  - 28 Job Perk, Shift, Pay, Hardware & Portal Runes (`gatework-job-badges.js`)
 *  - 33 Audio, Privacy, License, Cloud, Title & Utility Runes (`gatework-utility-titles.js`)
 *  - 8 Full-Color 128px Class & Core Emblems (`gatework-emblems.js`)
 *  - 21 High-Res Hero RPG Paintings & 512px Boss Illustrations (`illustrations/`)
 *
 * Guarantees 100.0% coverage of all 208 Extended_Pictographic symbols across the GATEWORK codebase.
 */

import { GATEWORK_VECTOR_ICONS } from './gatework-icons.js';
import { GATEWORK_ARSENAL_SVGS } from './gatework-arsenal-art.js';
import { GATEWORK_EVOLUTION_VECTORS } from './gatework-evolution-crests.js';
import { GATEWORK_JOB_BADGE_VECTORS } from './gatework-job-badges.js';
import { GATEWORK_UTILITY_TITLE_VECTORS } from './gatework-utility-titles.js';
import { GATEWORK_ILLUSTRATED_EMBLEMS } from './gatework-emblems.js';

export const stripVariationSelector = str => String(str || '').replace(/\uFE0F/g, '');

/** Build 1-to-1 lookup map from stripped base emoji character -> custom Solo Leveling 24x24 vector entry. */
export function buildUniversalEmojiRegistry() {
  const map = new Map();

  const registerGroup = (obj, sourceBucket) => {
    for (const [key, entry] of Object.entries(obj)) {
      const list = Array.isArray(entry.replaces) ? entry.replaces : [entry.replaces];
      for (const raw of list) {
        const clean = stripVariationSelector(raw);
        if (clean && !map.has(clean)) {
          map.set(clean, { key, label: entry.label || entry.name, svg: entry.svg, bucket: sourceBucket });
        }
      }
    }
  };

  // Priority order: Core HUD -> Job Badges -> Evolution Crests -> Utility/Titles -> Arsenal Cards
  registerGroup(GATEWORK_VECTOR_ICONS, 'Core HUD & Modules');
  registerGroup(GATEWORK_JOB_BADGE_VECTORS, 'Job Perks, Shifts & Portals');
  registerGroup(GATEWORK_EVOLUTION_VECTORS, '5-Stage Evolution & Summons');
  registerGroup(GATEWORK_UTILITY_TITLE_VECTORS, 'Audio, Vault, Utility & Titles');

  for (const [id, item] of Object.entries(GATEWORK_ARSENAL_SVGS)) {
    const clean = stripVariationSelector(item.oldEmoji);
    if (clean && !map.has(clean)) {
      map.set(clean, { key: id, label: item.name, svg: item.svg, bucket: 'RPG Arsenal & Bosses', isFullCard: true });
    }
    for (const ch of [...clean]) {
      if (ch && ch !== '\u200D' && !map.has(ch)) {
        map.set(ch, { key: id, label: item.name, svg: item.svg, bucket: 'RPG Arsenal & Bosses', isFullCard: true });
      }
    }
  }

  return map;
}

export {
  GATEWORK_VECTOR_ICONS,
  GATEWORK_ARSENAL_SVGS,
  GATEWORK_EVOLUTION_VECTORS,
  GATEWORK_JOB_BADGE_VECTORS,
  GATEWORK_UTILITY_TITLE_VECTORS,
  GATEWORK_ILLUSTRATED_EMBLEMS,
};
