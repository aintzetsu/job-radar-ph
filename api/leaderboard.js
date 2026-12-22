import {
  ensureAccountSchema,
  getDatabaseUrl,
  getSql,
  jsonResponse,
  resolveAuthenticatedUser,
  sanitizeUserState,
} from '../lib/server/auth-core.js';
import {
  CLASS_PROFILES,
  computeRankProgress,
  formatPublicHunterId,
  getBaseClass,
  getClassRanks,
  getMythicEvolution,
  isEvolvedClass,
  RANKS,
  xpToLevel,
} from '../gamify.js';

export async function GET(request, { sqlClient = null } = {}) {
  if (!getDatabaseUrl() && !sqlClient) {
    return jsonResponse({ ok: true, configured: false, rankings: [], totalHunters: 0, currentUserRank: null, currentUserHunterId: null });
  }

  try {
    const sql = sqlClient || getSql();
    await ensureAccountSchema(sql);
    const currentUser = await resolveAuthenticatedUser(request, sql).catch(() => null);
    const currentUserHunterId = currentUser?.id ? formatPublicHunterId(currentUser.id) : null;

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

      const rankStats = computeRankProgress({
        entries: clean.applications,
        outreach,
        streakDays: 0,
        statAlloc: hp.statAlloc || null,
        bonusXp: ss?.bonusXp || 0,
      });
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
        xp: rankStats.xp,
        level,
        rankGrade: classRank.grade || 'E',
        rankTitle: classRank.slTitle || classRank.name,
        appliedCount,
        offersCount,
        bossClears: ss?.bossClears || 0,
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

    return jsonResponse({
      ok: true,
      configured: true,
      totalHunters: entries.length,
      currentUserRank,
      currentUserHunterId,
      rankings,
    });
  } catch (error) {
    console.error('[api/leaderboard GET]', error);
    return jsonResponse({ ok: false, error: 'Unable to load Hunters Association Rankings.' }, 500);
  }
}
