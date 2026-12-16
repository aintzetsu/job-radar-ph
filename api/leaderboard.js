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
  getBaseClass,
  getClassRanks,
  getMythicEvolution,
  isEvolvedClass,
  RANKS,
} from '../gamify.js';

export async function GET(request, { sqlClient = null } = {}) {
  if (!getDatabaseUrl() && !sqlClient) {
    return jsonResponse({ ok: true, configured: false, rankings: [], totalHunters: 0, currentUserRank: null });
  }

  try {
    const sql = sqlClient || getSql();
    await ensureAccountSchema(sql);
    const currentUser = await resolveAuthenticatedUser(request, sql).catch(() => null);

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
      const level = Math.max(1, Math.floor(rankStats.xp / 25) + 1);
      const offersCount = clean.applications.filter(a => a.status === 'Offer').length;
      const appliedCount = clean.applications.filter(a => ['Applied', 'Interviewing', 'Offer'].includes(a.status)).length;
      const callsign = hp.hunterName && hp.hunterName !== 'HUNTER'
        ? hp.hunterName
        : String(row.display_name || 'HUNTER').trim().toUpperCase().slice(0, 24) || 'HUNTER';

      entries.push({
        isSelf: Boolean(currentUser && currentUser.id === row.id),
        callsign,
        hunterClass,
        baseClass,
        crest: mythicForm?.crest || CLASS_PROFILES[hunterClass]?.crest || '⚔',
        color: mythicForm?.color || CLASS_PROFILES[hunterClass]?.color || '#38bdf8',
        isEvolved: evolved,
        mythicAscended,
        mythicName: mythicForm?.name || '',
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
      rankings,
    });
  } catch (error) {
    console.error('[api/leaderboard GET]', error);
    return jsonResponse({ ok: false, error: 'Unable to load Hunters Association Rankings.' }, 500);
  }
}
