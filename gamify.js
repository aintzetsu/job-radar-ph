export const RANKS = [
  { name: 'Scout', minXp: 0, badge: '◎', perk: 'Starting the hunt' },
  { name: 'Pathfinder', minXp: 50, badge: '◈', perk: 'Building momentum' },
  { name: 'Hunter', minXp: 150, badge: '✦', perk: 'Consistent daily outreach' },
  { name: 'Striker', minXp: 350, badge: '⚡', perk: 'High-volume precision' },
  { name: 'Vanguard', minXp: 700, badge: '◆', perk: 'Top-tier pipeline discipline' },
  { name: 'Apex Closer', minXp: 1200, badge: '♛', perk: 'Elite offer-closing machine' },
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

export function computeWeeklyGoalAndStreak({ entries = [], outreach = [], weeklyGoal = 15, now = Date.now() }) {
  const todayStr = new Date(now).toISOString().slice(0, 10);
  const weekAgoStr = new Date(now - 6 * 86400000).toISOString().slice(0, 10);

  const appliedDates = entries
    .filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status) && e.appliedAt)
    .map(e => e.appliedAt);
  const outreachDates = outreach.map(o => o.date).filter(Boolean);

  const allDates = [...appliedDates, ...outreachDates];
  const thisWeekCount = allDates.filter(d => d >= weekAgoStr && d <= todayStr).length;
  const goal = Math.max(1, Number(weeklyGoal) || 15);
  const goalPct = Math.min(100, Math.round((thisWeekCount / goal) * 100));
  const streakDays = computeStreakDays(allDates, todayStr);

  return { thisWeekCount, weeklyGoal: goal, goalPct, streakDays };
}

export function computeRankProgress({ entries = [], outreach = [], streakDays = 0 }) {
  const applied = entries.filter(e => ['Applied', 'Interviewing', 'Offer'].includes(e.status)).length;
  const interviews = entries.filter(e => e.status === 'Interviewing').length;
  const offers = entries.filter(e => e.status === 'Offer').length;
  const outreachCount = outreach.length;

  const xp = applied * 10 + outreachCount * 15 + interviews * 30 + offers * 50 + streakDays * 5;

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
