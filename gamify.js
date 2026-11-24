export const RANKS = [
  { name: 'Rookie', minXp: 0, badge: '🧭', color: '#64748b', perk: 'First steps on the radar', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>' },
  { name: 'Scout', minXp: 30, badge: '📡', color: '#10b981', perk: 'Scanning live employer feeds', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1"/></svg>' },
  { name: 'Tracker', minXp: 75, badge: '🎯', color: '#14b8a6', perk: 'Locking onto matching roles', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>' },
  { name: 'Pathfinder', minXp: 140, badge: '🗺️', color: '#06b6d4', perk: 'Building steady pipeline momentum', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>' },
  { name: 'Hunter', minXp: 230, badge: '🏹', color: '#22c55e', perk: 'Consistent daily applications', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>' },
  { name: 'Ranger', minXp: 350, badge: '🛡️', color: '#84cc16', perk: 'Battle-tested résumé & outreach', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>' },
  { name: 'Striker', minXp: 500, badge: '⚡', color: '#eab308', perk: 'High-velocity ATS precision', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' },
  { name: 'Specialist', minXp: 700, badge: '⭐', color: '#f97316', perk: 'Converting applications to interviews', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
  { name: 'Vanguard', minXp: 950, badge: '💎', color: '#8b5cf6', perk: 'Top-tier pipeline discipline', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 21 2 9 6 3"/><line x1="2" y1="9" x2="22" y2="9"/></svg>' },
  { name: 'Commander', minXp: 1300, badge: '⚔️', color: '#ec4899', perk: 'Commanding multiple active loops', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>' },
  { name: 'Grandmaster', minXp: 1800, badge: '👑', color: '#f59e0b', perk: 'Offer-ready senior strategist', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z"/><path d="M5 20h14"/></svg>' },
  { name: 'Apex Legend', minXp: 2500, badge: '🏆', color: '#38bdf8', perk: 'Unstoppable offer-closing machine', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>' },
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
