import {
  ensureAccountSchema,
  getDatabaseUrl,
  getSql,
  isPlainHttpInProduction,
  jsonResponse,
  resolveAuthenticatedUser,
  safeErrorResponse,
  safeLogError,
  sanitizeUserState,
} from '../lib/server/auth-core.js';
import {
  CLASS_PROFILES,
  computeRankProgress,
  computeWeeklyGoalAndStreak,
  formatPublicHunterId,
  getBaseClass,
  getClassRanks,
  getMythicEvolution,
  isEvolvedClass,
  RANKS,
  xpToLevel,
} from '../gamify.js';
import { computeGearBonuses } from '../hunter-arsenal.js';
import { computeAnvilBonuses, computeEquippedTitleBonuses } from '../hunter-endgame.js';

export async function GET(request, { sqlClient = null } = {}) {
  if (isPlainHttpInProduction(request)) {
    return safeErrorResponse('HTTPS is required.', 403);
  }
  if (!getDatabaseUrl() && !sqlClient) {
    return jsonResponse({ ok: true, configured: false, rankings: [], guildRankings: [], totalHunters: 0, currentUserRank: null, currentUserHunterId: null });
  }

  try {
    const sql = sqlClient || getSql();
    await ensureAccountSchema(sql);
    const currentUser = await resolveAuthenticatedUser(request, sql, { touchPresence: false }).catch(() => null);
    const currentUserHunterId = currentUser?.id ? formatPublicHunterId(currentUser.id) : null;
    try {
      const u = new URL(request.url);
      if (u.searchParams.get('self') === '1') {
        return jsonResponse({
          ok: true,
          configured: true,
          currentUserHunterId,
        });
      }
    } catch {}

    const rows = await sql`
      SELECT
        u.id,
        u.display_name,
        u.last_login_at,
        st.applications,
        st.filters
      FROM jr_users u
      LEFT JOIN jr_user_state st ON st.user_id = u.id
      ORDER BY u.last_login_at DESC NULLS LAST
      LIMIT 300
    `;

    const entries = [];
    for (const row of rows) {
      const clean = sanitizeUserState({
        applications: row.applications,
        filters: row.filters,
      });
      const ss = clean.filters?.soloSystem;
      if (ss && ss.leaderboardOptIn === false) continue;

      const hp = clean.filters?.hunterProfile || {};
      const hunterClass = hp.hunterClass || 'ASSASSIN';
      const baseClass = getBaseClass(hunterClass);
      const evolved = isEvolvedClass(hunterClass);
      const mythicAscended = Boolean(hp.mythicAscended && evolved);
      const mythicForm = mythicAscended ? getMythicEvolution(hunterClass) : null;
      const hist = hp.classHistory || {};
      const stageNum = Number(hp.classStage) || (mythicAscended ? 5 : evolved ? 4 : 1);
      const activeClassTitle =
        (stageNum >= 5 && (hist.stage5 || mythicForm?.name)) ||
        (stageNum === 4 && (hist.stage4 || hunterClass)) ||
        (stageNum === 3 && hist.stage3) ||
        (stageNum === 2 && hist.stage2) ||
        (mythicForm?.name || hunterClass);
      const outreach = Array.isArray(clean.filters?.outreach) ? clean.filters.outreach : [];
      const weeklyGoal = Number(clean.filters?.weeklyGoal) || 15;
      const goalStats = computeWeeklyGoalAndStreak({ entries: clean.applications, outreach, weeklyGoal });
      const gearBonuses = computeGearBonuses(ss?.equippedGear, hunterClass);
      const setRes = gearBonuses.setBonus || { xpBonusPct: 0 };
      const anvilBonuses = computeAnvilBonuses(ss, gearBonuses.equipped);
      const titleBonuses = computeEquippedTitleBonuses(ss?.equippedTitle);
      const totalXpPct = (gearBonuses.xpBonusPct || 0) + (setRes.xpBonusPct || 0) + (anvilBonuses.xpBonusPct || 0) + (titleBonuses.xpBonusPct || 0);
      const baseBonusXp = Number(ss?.bonusXp) || 0;
      const preGearStats = computeRankProgress({
        entries: clean.applications,
        outreach,
        streakDays: goalStats.streakDays,
        statAlloc: hp.statAlloc || null,
        bonusXp: baseBonusXp,
      });
      const gearXpBonus = totalXpPct > 0 ? Math.round(preGearStats.xp * (totalXpPct / 100)) : 0;
      const rankStats = gearXpBonus > 0
        ? computeRankProgress({
            entries: clean.applications,
            outreach,
            streakDays: goalStats.streakDays,
            statAlloc: hp.statAlloc || null,
            bonusXp: baseBonusXp + gearXpBonus,
          })
        : preGearStats;
      const classRanks = getClassRanks(hunterClass);
      const curIdx = Math.max(0, RANKS.findIndex(r => r.name === rankStats.rank.name));
      const classRank = classRanks[curIdx] || rankStats.rank;
      const level = xpToLevel(rankStats.xp);
      const offersCount = clean.applications.filter(a => a.status === 'Offer').length;
      const appliedCount = clean.applications.filter(a => ['Applied', 'Interviewing', 'Offer'].includes(a.status)).length;
      const callsign = hp.hunterName && hp.hunterName !== 'HUNTER'
        ? hp.hunterName
        : String(row.display_name || 'HUNTER').trim().toUpperCase().slice(0, 24) || 'HUNTER';
      const publicHunterId = formatPublicHunterId(row.id);

      entries.push({
        isSelf: Boolean(currentUser && currentUser.id === row.id),
        publicHunterId,
        callsign,
        hunterClass: activeClassTitle,
        baseClass,
        crest: mythicForm?.crest || CLASS_PROFILES[hunterClass]?.crest || CLASS_PROFILES[baseClass]?.crest || '⚔',
        color: mythicForm?.color || CLASS_PROFILES[hunterClass]?.color || CLASS_PROFILES[baseClass]?.color || '#38bdf8',
        isEvolved: evolved || stageNum >= 2,
        mythicAscended: mythicAscended || stageNum >= 5,
        mythicName: stageNum >= 5 ? activeClassTitle : (mythicForm?.name || ''),
        guild: hp.hunterGuild || '',
        guildMotto: ss?.guildMotto || '',
        guildCrest: ss?.guildCrest || '🛡',
        equippedTitle: ss?.equippedTitle || '',
        xp: rankStats.xp,
        level,
        rankGrade: classRank.grade || 'E',
        rankTitle: classRank.slTitle || classRank.name,
        appliedCount,
        offersCount,
        bossClears: ss?.bossClears || 0,
        classStage: stageNum,
        towerFloor: Number(ss?.towerClaimedFloor) || 0,
        equippedGear: gearBonuses.equipped || { weapon: '', armor: '', accessory: '' },
      });
    }

    entries.sort((a, b) => b.xp - a.xp || b.offersCount - a.offersCount || b.appliedCount - a.appliedCount);

    let currentUserRank = null;
    const rankings = entries.slice(0, 50).map((item, idx) => {
      const rank = idx + 1;
      if (item.isSelf) currentUserRank = rank;
      return { rank, ...item };
    });
    if (currentUserRank === null) {
      const fullIdx = entries.findIndex(item => item.isSelf);
      if (fullIdx >= 0) currentUserRank = fullIdx + 1;
    }

    const guildMap = new Map();
    for (const item of entries) {
      const gRaw = String(item.guild || '').trim();
      if (!gRaw) continue;
      const gKey = gRaw.toUpperCase();
      const existing = guildMap.get(gKey) || {
        name: gRaw,
        crest: item.guildCrest || '🛡',
        motto: item.guildMotto || '',
        members: 0,
        totalXp: 0,
        totalOffers: 0,
        totalBossClears: 0,
        topHunter: item.callsign,
        topHunterId: item.publicHunterId,
        topXp: -1,
        hasSelf: false,
      };
      existing.members += 1;
      existing.totalXp += item.xp;
      existing.totalOffers += item.offersCount;
      existing.totalBossClears += item.bossClears;
      if (item.isSelf) existing.hasSelf = true;
      if (!existing.motto && item.guildMotto) existing.motto = item.guildMotto;
      if (item.xp > existing.topXp) {
        existing.topXp = item.xp;
        existing.topHunter = item.callsign;
        existing.topHunterId = item.publicHunterId;
      }
      guildMap.set(gKey, existing);
    }
    const guildRankings = [...guildMap.values()]
      .sort((a, b) => b.totalXp - a.totalXp || b.totalOffers - a.totalOffers || b.members - a.members)
      .slice(0, 30)
      .map((g, idx) => ({ rank: idx + 1, ...g, avgLevel: xpToLevel(Math.round(g.totalXp / Math.max(1, g.members))) }));

    return jsonResponse({
      ok: true,
      configured: true,
      totalHunters: entries.length,
      currentUserRank,
      currentUserHunterId,
      rankings,
      guildRankings,
    });
  } catch (error) {
    safeLogError('[api/leaderboard GET]', error);
    return safeErrorResponse('Unable to load Hunters Association Rankings.', 500);
  }
}
