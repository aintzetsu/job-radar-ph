import {
  ensureAccountSchema,
  getDatabaseUrl,
  getSql,
  isAdminEmail,
  isSameOriginRequest,
  jsonResponse,
  resolveAuthenticatedUser,
  sanitizeUserState,
} from '../lib/server/auth-core.js';
import { computeRankProgress, computeWeeklyGoalAndStreak, formatPublicHunterId, getBaseClass, getMythicEvolution, isEvolvedClass, xpToLevel } from '../gamify.js';
import { computeGearBonuses } from '../hunter-arsenal.js';
import { computeAnvilBonuses, computeEquippedTitleBonuses } from '../hunter-endgame.js';

function toIsoOrNull(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function summarizeUserRow(row, adminEmails) {
  const cleanState = sanitizeUserState({
    resumeText: row.resume_text,
    applications: row.applications,
    filters: row.filters,
    theme: row.theme,
  });
  const apps = cleanState.applications;
  const outreach = Array.isArray(cleanState.filters?.outreach) ? cleanState.filters.outreach : [];
  const hp = cleanState.filters?.hunterProfile || {};
  const hunterClass = hp.hunterClass || 'ASSASSIN';
  const baseClass = getBaseClass(hunterClass);
  const evolved = isEvolvedClass(hunterClass);
  const mythicAscended = Boolean(hp.mythicAscended && evolved);
  const mythicForm = mythicAscended ? getMythicEvolution(hunterClass) : null;

  const ss = cleanState.filters?.soloSystem || {};
  const goalStats = computeWeeklyGoalAndStreak({
    entries: apps,
    outreach,
    weeklyGoal: Number(cleanState.filters?.weeklyGoal) || 15,
  });
  const gearBonuses = computeGearBonuses(ss.equippedGear, hunterClass);
  const anvilBonuses = computeAnvilBonuses(ss, gearBonuses.equipped);
  const titleBonuses = computeEquippedTitleBonuses(ss.equippedTitle);
  const totalXpPct = (gearBonuses.xpBonusPct || 0) + (anvilBonuses.xpBonusPct || 0) + (titleBonuses.xpBonusPct || 0);
  const baseBonusXp = Number(ss.bonusXp) || 0;
  const preGear = computeRankProgress({
    entries: apps,
    outreach,
    streakDays: goalStats.streakDays,
    statAlloc: hp.statAlloc || null,
    bonusXp: baseBonusXp,
  });
  const gearXp = totalXpPct > 0 ? Math.round(preGear.xp * (totalXpPct / 100)) : 0;
  const rankStats = gearXp > 0
    ? computeRankProgress({
        entries: apps,
        outreach,
        streakDays: goalStats.streakDays,
        statAlloc: hp.statAlloc || null,
        bonusXp: baseBonusXp + gearXp,
      })
    : preGear;
  const hunterLevel = xpToLevel(rankStats.xp);

  const stageCounts = { Saved: 0, Applied: 0, Interviewing: 0, Offer: 0, Closed: 0 };
  for (const entry of apps) {
    if (stageCounts[entry.status] !== undefined) stageCounts[entry.status] += 1;
  }

  const candidateTimestamps = [
    toIsoOrNull(row.last_login_at),
    toIsoOrNull(row.latest_seen_at),
    toIsoOrNull(row.updated_at),
  ].filter(Boolean);
  let lastActiveAt = toIsoOrNull(row.last_login_at);
  let latestMs = lastActiveAt ? Date.parse(lastActiveAt) : 0;
  for (const iso of candidateTimestamps) {
    const ms = Date.parse(iso);
    if (Number.isFinite(ms) && ms > latestMs) {
      latestMs = ms;
      lastActiveAt = iso;
    }
  }
  const isOnlineNow = Boolean(latestMs && Date.now() - latestMs <= 5 * 60 * 1000);

  return {
    id: row.id,
    publicHunterId: formatPublicHunterId(row.id),
    email: row.email,
    displayName: row.display_name || row.email.split('@')[0],
    isAdmin: isAdminEmail(row.email, adminEmails),
    createdAt: toIsoOrNull(row.created_at),
    lastLoginAt: lastActiveAt,
    lastActiveAt,
    isOnlineNow,
    updatedAt: toIsoOrNull(row.updated_at),
    activeSessions: Number(row.active_sessions || 0),
    hunterName: hp.hunterName || 'HUNTER',
    hunterClass,
    baseClass,
    isEvolved: evolved,
    mythicAscended,
    mythicName: mythicForm?.name || '',
    hunterGuild: hp.hunterGuild || '',
    classLocked: Boolean(hp.classLocked),
    nameLocked: Boolean(hp.nameLocked),
    statAlloc: hp.statAlloc || { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 },
    xp: rankStats.xp,
    level: hunterLevel,
    rankGrade: rankStats.rank?.grade || 'E',
    hasResume: Boolean(cleanState.resumeText.trim()),
    resumeChars: cleanState.resumeText.length,
    applicationsCount: apps.length,
    stageCounts,
    outreachCount: outreach.length,
    theme: cleanState.theme || 'dark',
  };
}

export async function GET(request, { sqlClient = null, adminEmails = process.env.ADMIN_EMAILS || '' } = {}) {
  if (!getDatabaseUrl() && !sqlClient) {
    return jsonResponse({ ok: false, error: 'Database is not configured.' }, 503);
  }

  try {
    const sql = sqlClient || getSql();
    await ensureAccountSchema(sql);
    const user = await resolveAuthenticatedUser(request, sql);
    if (!user) {
      return jsonResponse({ ok: false, error: 'Sign in required.' }, 401);
    }
    if (!isAdminEmail(user.email, adminEmails)) {
      return jsonResponse({ ok: false, error: 'Admin privileges required.' }, 403);
    }

    const rows = await sql`
      SELECT
        u.id,
        u.email,
        u.display_name,
        u.created_at,
        u.last_login_at,
        st.resume_text,
        st.applications,
        st.filters,
        st.theme,
        st.updated_at,
        COALESCE(sess.active_sessions, 0)::int AS active_sessions,
        sess.latest_seen_at
      FROM jr_users u
      LEFT JOIN jr_user_state st ON st.user_id = u.id
      LEFT JOIN (
        SELECT user_id, COUNT(*)::int AS active_sessions, MAX(last_seen_at) AS latest_seen_at
        FROM jr_sessions
        WHERE expires_at > NOW()
        GROUP BY user_id
      ) sess ON sess.user_id = u.id
      ORDER BY GREATEST(
        COALESCE(u.last_login_at, TIMESTAMPTZ '1970-01-01'),
        COALESCE(sess.latest_seen_at, TIMESTAMPTZ '1970-01-01'),
        COALESCE(st.updated_at, TIMESTAMPTZ '1970-01-01')
      ) DESC, u.created_at DESC
      LIMIT 500
    `;

    const users = rows
      .map(row => summarizeUserRow(row, adminEmails))
      .sort((a, b) => (Date.parse(b.lastActiveAt || '') || 0) - (Date.parse(a.lastActiveAt || '') || 0));
    const now = Date.now();
    const dayMs = 86400000;
    const classBreakdown = {};
    let active24h = 0;
    let active7d = 0;
    let totalApplications = 0;
    let totalApplied = 0;
    let totalInterviews = 0;
    let totalOffers = 0;
    let usersWithResume = 0;
    let evolvedCount = 0;
    let mythicCount = 0;

    for (const u of users) {
      const loginTs = u.lastLoginAt ? Date.parse(u.lastLoginAt) : 0;
      if (loginTs && now - loginTs <= dayMs) active24h += 1;
      if (loginTs && now - loginTs <= 7 * dayMs) active7d += 1;
      totalApplications += u.applicationsCount;
      totalApplied += u.stageCounts.Applied + u.stageCounts.Interviewing + u.stageCounts.Offer;
      totalInterviews += u.stageCounts.Interviewing + u.stageCounts.Offer;
      totalOffers += u.stageCounts.Offer;
      if (u.hasResume) usersWithResume += 1;
      if (u.isEvolved) evolvedCount += 1;
      if (u.mythicAscended) mythicCount += 1;
      classBreakdown[u.hunterClass] = (classBreakdown[u.hunterClass] || 0) + 1;
    }

    return jsonResponse({
      ok: true,
      admin: { id: user.id, email: user.email, displayName: user.displayName },
      summary: {
        totalUsers: users.length,
        active24h,
        active7d,
        totalApplications,
        totalApplied,
        totalInterviews,
        totalOffers,
        usersWithResume,
        evolvedCount,
        mythicCount,
        classBreakdown,
      },
      users,
    });
  } catch (error) {
    console.error('[api/admin GET]', error);
    return jsonResponse({ ok: false, error: 'Unable to load registered accounts.' }, 500);
  }
}

export async function POST(request, { sqlClient = null, adminEmails = process.env.ADMIN_EMAILS || '' } = {}) {
  if (!isSameOriginRequest(request)) {
    return jsonResponse({ ok: false, error: 'Cross-origin requests are not allowed.' }, 403);
  }
  if (!getDatabaseUrl() && !sqlClient) {
    return jsonResponse({ ok: false, error: 'Database is not configured.' }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  try {
    const sql = sqlClient || getSql();
    await ensureAccountSchema(sql);
    const user = await resolveAuthenticatedUser(request, sql);
    if (!user) {
      return jsonResponse({ ok: false, error: 'Sign in required.' }, 401);
    }
    if (!isAdminEmail(user.email, adminEmails)) {
      return jsonResponse({ ok: false, error: 'Admin privileges required.' }, 403);
    }

    const action = typeof body?.action === 'string' ? body.action.trim() : '';
    if (action === 'set-broadcast') {
      const broadcastText = typeof body?.message === 'string' ? body.message.trim().slice(0, 280) : '';
      await sql`
        CREATE TABLE IF NOT EXISTS jr_system_meta (
          meta_key TEXT PRIMARY KEY,
          meta_value TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        INSERT INTO jr_system_meta (meta_key, meta_value, updated_at)
        VALUES ('system_broadcast', ${broadcastText}, NOW())
        ON CONFLICT (meta_key)
        DO UPDATE SET meta_value = EXCLUDED.meta_value, updated_at = NOW()
      `;
      return jsonResponse({ ok: true, broadcast: broadcastText });
    }

    const targetUserId = typeof body?.targetUserId === 'string' ? body.targetUserId.trim() : '';
    if (!targetUserId || targetUserId.length > 100) {
      return jsonResponse({ ok: false, error: 'Valid targetUserId is required.' }, 400);
    }

    if (action === 'unlock-profile') {
      const existing = await sql`
        SELECT resume_text, applications, filters, theme
        FROM jr_user_state
        WHERE user_id = ${targetUserId}
        LIMIT 1
      `;
      if (!existing.length) {
        return jsonResponse({ ok: true, updated: false, message: 'No saved hunter profile found yet for this user.' });
      }
      const row = existing[0];
      const clean = sanitizeUserState({
        resumeText: row.resume_text,
        applications: row.applications,
        filters: row.filters,
        theme: row.theme,
      });
      const hp = clean.filters.hunterProfile || {
        hunterName: 'HUNTER',
        nameLocked: false,
        hunterGuild: '',
        hunterClass: 'ASSASSIN',
        classLocked: false,
        statAlloc: { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 },
      };
      const resetClass = Boolean(body?.resetClassToBase);
      const nextHp = {
        ...hp,
        nameLocked: false,
        classLocked: false,
        hunterClass: resetClass ? getBaseClass(hp.hunterClass) : hp.hunterClass,
      };
      if (resetClass || body?.resetMythic) {
        delete nextHp.mythicAscended;
      }
      const nextFilters = { ...clean.filters, hunterProfile: nextHp };
      await sql`
        UPDATE jr_user_state
        SET filters = ${JSON.stringify(nextFilters)}::jsonb,
            updated_at = NOW()
        WHERE user_id = ${targetUserId}
      `;
      return jsonResponse({ ok: true, updated: true, hunterProfile: nextHp });
    }

    if (action === 'reset-workspace') {
      await sql`DELETE FROM jr_user_state WHERE user_id = ${targetUserId}`;
      return jsonResponse({ ok: true, reset: true });
    }

    if (action === 'revoke-sessions') {
      if (targetUserId === user.id) {
        await sql`DELETE FROM jr_sessions WHERE user_id = ${targetUserId} AND token_hash <> ${user.tokenHash}`;
      } else {
        await sql`DELETE FROM jr_sessions WHERE user_id = ${targetUserId}`;
      }
      return jsonResponse({ ok: true, revoked: true });
    }

    if (action === 'delete-user') {
      if (targetUserId === user.id) {
        return jsonResponse({ ok: false, error: 'You cannot delete your own active admin account.' }, 400);
      }
      const deleted = await sql`DELETE FROM jr_users WHERE id = ${targetUserId} RETURNING id, email`;
      if (!deleted.length) {
        return jsonResponse({ ok: false, error: 'User not found.' }, 404);
      }
      return jsonResponse({ ok: true, deleted: deleted[0] });
    }

    return jsonResponse({ ok: false, error: 'Unsupported admin action.' }, 400);
  } catch (error) {
    console.error('[api/admin POST]', error);
    return jsonResponse({ ok: false, error: 'Unable to complete admin action.' }, 500);
  }
}
