import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  feeds,
  remoteBoardNames,
  externalUrl,
  formatCompactLocation,
  extractCompensation,
  parseCompensationPhp,
  estimatePhTakeHome,
  analyzeJobFlags,
  auditResume,
  computeMarketMedianPhp,
  dedupeJobs,
  extractTopSkills,
  isAtsNoiseLine,
  resumeProfile,
  analyzeJobFit,
  isRemoteJob,
  selectJobs,
  extractExperienceYears,
  extractJobPerks,
  extractLanguageBadge,
  extractHiringFriction,
  detectAtsPlatformTip,
  extractSearchSnippet,
  autoParsePastedPosting,
  expandPhSearchAliases,
  collapseMultiCityDuplicates,
  extractApplicationDeadline,
  explainJobFitBreakdown,
  annotateInlinePhpAmounts,
  classifyVoiceSetup,
  detectEmploymentArrangement,
  extractPayoutInfo,
  extractHardwareSpecs,
  computeHiringSignal,
  extractTechStackTools,
  matchesSourceFilter,
} from '../jobs.js';
import { evaluateDealBreakers } from '../find-jobs-tools.js';
import { parseRssItems } from '../api/feeds.js';
import { buildApplication, buildDocxBlob, buildPdfBlob, parseInlineBold } from '../application.js';
import { buildFollowUpTemplates, buildInterviewPrep, enhanceResumeBullets } from '../prep.js';
import { allocateClassBuild, BASE_CLASSES, buildOutreachTemplates, CLASS_EVOLUTIONS, CLASS_PROFILES, CLASS_STAT_BUILDS, computeFiveStageEvolution, computeRankProgress, computeStatBonuses, computeWeeklyGoalAndStreak, EVOLUTION_MIN_LEVEL, EVOLUTION_MIN_XP, getBaseClass, getClassRanks, getClassRosterMeta, getClassTitles, getEvolutionStatus, getMythicEvolution, getStage3Branches, getStageClassRanks, getStageClassTitles, getStageRosterMeta, getStageStatCap, HUNTER_CLASSES, isEvolvedClass, MYTHIC_EVOLUTIONS, MYTHIC_MIN_LEVEL, MYTHIC_MIN_XP, STAGE2_CLASSES, STAGE4_MONARCHS, STAGE5_MYTHICS, STAGE_THRESHOLDS } from '../gamify.js';
import { ACTIVE_SKILLS, canCastSkill, canEquipGear, computeGearBonuses, computeJejuRaidState, computeManaReading, computeVitalsMultiplier, curateInstantDungeonJobs, DUNGEON_KEY_TIERS, GEAR_CATALOG, getPhtWeekKey, sanitizeEquippedGear } from '../hunter-arsenal.js';
import {
  buildSessionCookieHeader,
  constantTimeHexEqual,
  generateOtpCode,
  hashOtpCode,
  hashSessionToken,
  isAdminEmail,
  isSameOriginRequest,
  maskEmail,
  mergeUserState,
  parseCookies,
  resetSchemaCacheForTests,
  sanitizeUserState,
  verifyDomainAcceptsMail,
} from '../lib/server/auth-core.js';
import { GET as authGet, POST as authPost } from '../api/auth.js';
import { GET as syncGet, PUT as syncPut } from '../api/sync.js';
import { GET as adminGet, POST as adminPost } from '../api/admin.js';
import { GET as leaderboardGet } from '../api/leaderboard.js';
import { computeHunterGold, getCommanderGrade, getGateModifier, normalizeSoloState, SHOP_ITEMS } from '../solo-system.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function createMockSql() {
  const users = new Map();
  const challenges = new Map();
  const sessions = new Map();
  const states = new Map();

  const sql = async (strings, ...values) => {
    const query = strings.join(' ').replace(/\s+/g, ' ').trim();

    if (query.startsWith('CREATE TABLE IF NOT EXISTS') || query.startsWith('ALTER TABLE jr_users ADD COLUMN IF NOT EXISTS')) {
      return [];
    }
    if (query.startsWith('DELETE FROM jr_otp_challenges WHERE expires_at')) {
      return [];
    }
    if (query.startsWith('DELETE FROM jr_sessions WHERE expires_at')) {
      return [];
    }
    if (query.startsWith('SELECT COUNT(*)::int AS total_recent')) {
      const email = values[0];
      const active = [...challenges.values()].filter(c => c.email === email);
      const latestMs = active.reduce((max, c) => Math.max(max, c.createdAtMs), 0);
      return [
        {
          total_recent: active.length,
          latest_age_seconds: latestMs ? (Date.now() - latestMs) / 1000 : null,
        },
      ];
    }
    if (query.startsWith('INSERT INTO jr_otp_challenges')) {
      const [id, email, code_salt, code_hash] = values;
      challenges.set(id, {
        id,
        email,
        code_salt,
        code_hash,
        attempts: 0,
        expiresAtMs: Date.now() + 600_000,
        used_at: null,
        createdAtMs: Date.now(),
      });
      return [];
    }
    if (query.startsWith('DELETE FROM jr_otp_challenges WHERE id =')) {
      challenges.delete(values[0]);
      return [];
    }
    if (query.startsWith('SELECT id, email, code_salt, code_hash, attempts FROM jr_otp_challenges')) {
      const row = challenges.get(values[0]);
      if (!row || row.used_at || row.expiresAtMs <= Date.now()) return [];
      return [row];
    }
    if (query.startsWith('UPDATE jr_otp_challenges SET attempts =')) {
      const [attempts, id] = values;
      const row = challenges.get(id);
      if (row) row.attempts = attempts;
      return [];
    }
    if (query.startsWith('UPDATE jr_otp_challenges SET used_at = NOW()')) {
      const row = challenges.get(values[0]);
      if (!row || row.used_at) return [];
      row.used_at = new Date().toISOString();
      return [{ id: row.id }];
    }
    if (query.startsWith('INSERT INTO jr_users')) {
      const hasPwdCol = query.includes('display_name, password_hash');
      const [id, email, display_name, maybePwd] = values;
      let user = [...users.values()].find(u => u.email === email);
      const nowIso = new Date().toISOString();
      if (!user) {
        user = {
          id,
          email,
          display_name,
          password_hash: hasPwdCol ? maybePwd : null,
          created_at: nowIso,
          last_login_at: nowIso,
        };
        users.set(id, user);
      } else {
        user.last_login_at = nowIso;
        if (!user.display_name) user.display_name = display_name;
        if (hasPwdCol && maybePwd) user.password_hash = maybePwd;
      }
      return [{ ...user, has_password: Boolean(user.password_hash) }];
    }
    if (query.startsWith('SELECT id, email, display_name, password_hash FROM jr_users WHERE email =')) {
      const user = [...users.values()].find(u => u.email === values[0]);
      return user ? [user] : [];
    }
    if (query.startsWith('SELECT id, password_hash FROM jr_users WHERE email =')) {
      const user = [...users.values()].find(u => u.email === values[0]);
      return user ? [{ id: user.id, password_hash: user.password_hash || null }] : [];
    }
    if (query.startsWith('SELECT password_hash FROM jr_users WHERE id =')) {
      const user = users.get(values[0]);
      return user ? [{ password_hash: user.password_hash || null }] : [];
    }
    if (query.startsWith('UPDATE jr_users SET password_hash =')) {
      const [password_hash, id] = values;
      const user = users.get(id);
      if (user) user.password_hash = password_hash;
      return [];
    }
    if (query.startsWith('SELECT id, email, display_name, created_at, last_login_at, (password_hash IS NOT NULL) AS has_password FROM jr_users')) {
      return [...users.values()].map(u => ({
        id: u.id,
        email: u.email,
        display_name: u.display_name,
        created_at: u.created_at,
        last_login_at: u.last_login_at,
        has_password: Boolean(u.password_hash),
      }));
    }
    if (query.startsWith('INSERT INTO jr_sessions')) {
      const [token_hash, user_id] = values;
      sessions.set(token_hash, {
        token_hash,
        user_id,
        expiresAtMs: Date.now() + 86_400_000,
        last_seen_at: new Date().toISOString(),
      });
      return [];
    }
    if (query.startsWith('DELETE FROM jr_sessions WHERE token_hash =')) {
      sessions.delete(values[0]);
      return [];
    }
    if (query.startsWith('SELECT u.id, u.email, u.display_name') && query.includes('FROM jr_sessions s')) {
      const sess = sessions.get(values[0]);
      if (!sess || sess.expiresAtMs <= Date.now()) return [];
      const user = users.get(sess.user_id);
      return user
        ? [{
            id: user.id,
            email: user.email,
            display_name: user.display_name,
            has_password: Boolean(user.password_hash),
            token_hash: sess.token_hash,
            last_seen_at: sess.last_seen_at || user.last_login_at,
          }]
        : [];
    }
    if (query.startsWith('UPDATE jr_sessions SET last_seen_at = NOW()')) {
      const sess = sessions.get(values[0]);
      if (sess) sess.last_seen_at = new Date().toISOString();
      return [];
    }
    if (query.startsWith('UPDATE jr_users SET last_login_at = NOW()')) {
      const user = users.get(values[0]);
      if (user) user.last_login_at = new Date().toISOString();
      return [];
    }
    if (query.startsWith('UPDATE jr_users SET display_name =')) {
      const [display_name, id] = values;
      const user = users.get(id);
      if (user) user.display_name = display_name;
      return [];
    }
    if (query.startsWith('SELECT user_id, resume_text, applications, filters, theme, updated_at FROM jr_user_state')) {
      return [...states.values()];
    }
    if (query.startsWith('SELECT resume_text, applications, filters, theme') && query.includes('FROM jr_user_state')) {
      const row = states.get(values[0]);
      return row ? [row] : [];
    }
    if (query.startsWith('INSERT INTO jr_user_state')) {
      const [user_id, resume_text, appsJson, filtersJson, theme] = values;
      const updated_at = new Date().toISOString();
      states.set(user_id, {
        user_id,
        resume_text,
        applications: JSON.parse(appsJson),
        filters: JSON.parse(filtersJson),
        theme,
        updated_at,
      });
      return [{ updated_at }];
    }
    if (query.includes('FROM jr_users u') && query.includes('LEFT JOIN jr_user_state st')) {
      return [...users.values()].map(u => {
        const st = states.get(u.id);
        const userSessions = [...sessions.values()].filter(s => s.user_id === u.id && s.expiresAtMs > Date.now());
        const latestSeen = userSessions
          .map(s => s.last_seen_at)
          .filter(Boolean)
          .sort()
          .pop() || null;
        return {
          id: u.id,
          email: u.email,
          display_name: u.display_name,
          created_at: u.created_at,
          last_login_at: u.last_login_at,
          resume_text: st?.resume_text ?? '',
          applications: st?.applications ?? [],
          filters: st?.filters ?? {},
          theme: st?.theme ?? 'dark',
          updated_at: st?.updated_at ?? null,
          active_sessions: userSessions.length,
          latest_seen_at: latestSeen,
        };
      });
    }
    if (query.startsWith('UPDATE jr_user_state SET filters =')) {
      const [filtersJson, userId] = values;
      const st = states.get(userId);
      if (st) {
        st.filters = JSON.parse(filtersJson);
        st.updated_at = new Date().toISOString();
      }
      return [];
    }
    if (query.startsWith('DELETE FROM jr_sessions WHERE user_id =')) {
      const [userId, keepToken] = values;
      for (const [k, s] of sessions.entries()) {
        if (s.user_id === userId && (!keepToken || s.token_hash !== keepToken)) {
          sessions.delete(k);
        }
      }
      return [];
    }
    if (query.startsWith('DELETE FROM jr_user_state WHERE user_id =')) {
      states.delete(values[0]);
      return [];
    }
    if (query.includes('FROM jr_user_secrets')) {
      sql._secrets = sql._secrets || new Map();
      const enc = sql._secrets.get(values[0]) || '';
      if (!enc) return [];
      return [{ has_key: true, encrypted_gemini_key: enc }];
    }
    if (query.startsWith('INSERT INTO jr_user_secrets')) {
      sql._secrets = sql._secrets || new Map();
      sql._secrets.set(values[0], values[1]);
      return [];
    }
    if (query.startsWith('DELETE FROM jr_user_secrets')) {
      sql._secrets = sql._secrets || new Map();
      sql._secrets.delete(values[0]);
      return [];
    }
    if (query.includes('jr_rate_limits')) {
      sql._rates = sql._rates || [];
      if (query.startsWith('SELECT COUNT')) {
        const hits = sql._rates.filter(r => r.key === values[0]).length;
        return [{ total_hits: hits }];
      }
      if (query.startsWith('INSERT INTO jr_rate_limits')) {
        sql._rates.push({ key: values[0], ts: Date.now() });
      }
      return [];
    }
    if (query.startsWith('INSERT INTO jr_audit_logs')) {
      sql._audits = sql._audits || [];
      sql._audits.push({ id: values[0], actor: values[1], action: values[2], target: values[3], ip: values[4] });
      return [];
    }
    if (query.includes('jr_daily_backups')) {
      sql._backups = sql._backups || new Map();
      if (query.startsWith('INSERT INTO jr_daily_backups')) {
        const [backup_date, execution_id, rowCountsJson, sha256_checksum, encrypted_payload] = values;
        sql._backups.set(backup_date, {
          backup_date,
          execution_id,
          row_counts: JSON.parse(rowCountsJson),
          sha256_checksum,
          encrypted_payload,
          created_at: new Date().toISOString(),
        });
        return [];
      }
      if (query.startsWith('SELECT backup_date')) {
        return [...sql._backups.values()];
      }
      return [];
    }
    if (query.includes('jr_system_meta')) {
      return [];
    }
    if (query.startsWith('DELETE FROM jr_users WHERE id =')) {
      const userId = values[0];
      const existing = users.get(userId);
      if (!existing) return [];
      users.delete(userId);
      states.delete(userId);
      for (const [k, s] of sessions.entries()) {
        if (s.user_id === userId) sessions.delete(k);
      }
      return [{ id: existing.id, email: existing.email }];
    }
    throw new Error(`Unexpected mock SQL query: ${query}`);
  };

  sql._challenges = challenges;
  sql._users = users;
  sql._sessions = sessions;
  return sql;
}

test('externalUrl allows only safe http(s) URLs', () => {
  assert.equal(externalUrl('https://jobs.lever.co/rws/123'), 'https://jobs.lever.co/rws/123');
  assert.equal(externalUrl('http://example.com/job'), 'http://example.com/job');
  assert.equal(externalUrl('javascript:alert(1)'), '');
  assert.equal(externalUrl('data:text/html,hi'), '');
  assert.equal(externalUrl('not a url'), '');
});

test('formatCompactLocation prioritizes PH/remote and summarizes long lists', () => {
  const result = formatCompactLocation('Toronto · Remote - Philippines · London · Manila', 2);
  assert.equal(result.extraCount, 2);
  assert.match(result.short, /Remote - Philippines/);
  assert.match(result.short, /Manila/);
  assert.match(result.short, /\(\+2\)$/);
  assert.equal(result.all.length, 4);
});

test('extractCompensation detects currency ranges and rejects noisy text', () => {
  assert.equal(extractCompensation('Pay: ₱35,000 - ₱45,000 / month plus HMO.'), '₱35,000 - ₱45,000 / month');
  assert.equal(extractCompensation('Rate is $18/hr USD remote contract.'), '$18/hr');
  assert.equal(extractCompensation('Competitive compensation and HMO benefits.'), '');
});

test('isAtsNoiseLine filters ATS tags and requisition metadata', () => {
  assert.equal(isAtsNoiseLine('#LI-CAN17'), true);
  assert.equal(isAtsNoiseLine('Vendor Type:'), true);
  assert.equal(isAtsNoiseLine('Requisition ID: REQ-4021'), true);
  assert.equal(isAtsNoiseLine('HMO coverage upon regularization'), false);
});

test('resumeProfile and analyzeJobFit extract strengths and match/missing keywords', () => {
  const profile = resumeProfile(
    'Maria Santos\nData Annotation & Audio Quality Specialist\nExperience in audio labeling, transcription QA, SQL, and search evaluation.'
  );
  assert.ok(profile);
  assert.ok(profile.groups.some(group => group.label === 'Data Annotation'));

  const fit = analyzeJobFit(
    {
      title: 'AI Data Annotation Specialist',
      description: 'Perform audio labeling, search evaluation, rubric scoring, and Python validation.',
    },
    profile
  );
  assert.ok(fit);
  assert.ok(fit.pct >= 12 && fit.pct <= 98);
});

test('selectJobs filters by location, source, workMode, recency, and sorting', () => {
  const now = Date.UTC(2026, 10, 24);
  const sample = [
    {
      id: '1',
      title: 'Data Annotation Specialist',
      company: 'Acme AI',
      source: 'RWS TrainAI',
      country: 'PH',
      location: 'Remote - Philippines',
      workplace: 'remote',
      description: 'Audio labeling and quality assurance guidelines.',
      date: now - 86400000,
    },
    {
      id: '2',
      title: 'Site Operations Lead',
      company: 'Bayan Corp',
      source: 'Innodata',
      country: 'PH',
      location: 'Quezon City, Metro Manila',
      workplace: 'onsite',
      description: 'On-site QA operations.',
      date: now - 10 * 86400000,
    },
  ];
  assert.equal(isRemoteJob(sample[0]), true);
  assert.equal(isRemoteJob(sample[1]), false);
  const remoteRecent = selectJobs(sample, { location: 'Philippines', workMode: 'remote', days: 7, now });
  assert.deepEqual(remoteRecent.map(i => i.job.id), ['1']);
});

test('buildApplication tailors resume and supports balanced, concise, and technical tones', async () => {
  const resume = 'Juan Dela Cruz\nSummary\nDetail-oriented specialist.\n• Annotated 15,000+ audio prompts with 98% QA accuracy.';
  const job = { title: 'Data Annotation Specialist', company: 'RWS TrainAI', description: 'Audio annotation and QA accuracy.' };
  const concise = buildApplication(resume, job, { tone: 'concise' });
  const technical = buildApplication(resume, job, { tone: 'technical' });
  assert.match(concise.cover, /I am writing to apply for Data Annotation Specialist/);
  assert.match(technical.cover, /verified attention to guidelines/);
  assert.ok(concise.cover.length < technical.cover.length);

  const runs = parseInlineBold('### **Work Experience** at **RWS**');
  assert.deepEqual(runs, [
    { text: 'Work Experience', bold: true },
    { text: ' at ', bold: false },
    { text: 'RWS', bold: true },
  ]);

  const pdfBlob = buildPdfBlob('Juan Dela Cruz\nSummary\n• **98% QA accuracy** in audio review.', 'resume');
  assert.equal(pdfBlob.type, 'application/pdf');
  const pdfText = await pdfBlob.text();
  assert.match(pdfText, /^%PDF-1\.4/);
  assert.match(pdfText, /\/Helvetica-Bold/);
  assert.match(pdfText, /\/F2 16 Tf/);
  assert.ok(!pdfText.includes('**'), 'PDF output must not contain raw markdown ** markers');

  const docxBlob = buildDocxBlob('Juan Dela Cruz\nSummary\n• **98% QA accuracy** in audio review.', 'resume');
  assert.equal(docxBlob.type, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  const docxBytes = new Uint8Array(await docxBlob.arrayBuffer());
  assert.equal(docxBytes[0], 0x50); // 'P'
  assert.equal(docxBytes[1], 0x4b); // 'K'

  const phpPay = parseCompensationPhp('Pay: $15/hr USD remote.');
  assert.ok(phpPay && phpPay.phpMonthly > 100000);
  const deduped = dedupeJobs([
    { id: 'a', title: 'QA Annotator', company: 'Acme', url: 'https://acme.example/jobs/qa', description: 'Short' },
    { id: 'b', title: 'QA Annotator', company: 'Acme', url: 'https://acme.example/jobs/qa', description: 'Much longer detailed description here.' },
  ]);
  assert.equal(deduped.length, 1);
  assert.equal(deduped[0].id, 'b');

  const flags = analyzeJobFlags({
    title: 'Data Annotator',
    description: 'Contact us via Telegram only. Pay for training fee required.',
    date: Date.now() - 75 * 86400000,
  });
  assert.ok(flags.some(f => f.level === 'warn'));
  assert.ok(flags.some(f => f.label.includes('Stale 60d+')));

  const takeHome = estimatePhTakeHome(80000);
  assert.ok(takeHome && takeHome.freelanceNet > takeHome.regularNet && takeHome.freelanceNet < 80000);

  const prep = buildInterviewPrep({ title: 'Audio QA', company: 'Acme', description: 'Audio annotation and QA.' }, '• Executed audio QA.');
  assert.ok(prep.length >= 3);
  const emails = buildFollowUpTemplates({ title: 'Audio QA', company: 'Acme' }, 'Maria');
  assert.equal(emails.length, 4);
  const rss = parseRssItems('<rss><channel><item><title>Collibra: Engineer</title><link>https://example.com/1</link><description>&lt;p&gt;&lt;strong&gt;Headquarters:&lt;/strong&gt; Remote&lt;/p&gt;</description></item></channel></rss>');
  assert.equal(rss.length, 1);
  assert.equal(rss[0].description, 'Headquarters: Remote');

  const bullets = enhanceResumeBullets('• Helped with audio labeling.', { title: 'Audio QA', description: 'QA accuracy' });
  assert.equal(bullets.length, 1);

  const now = Date.UTC(2026, 10, 25);
  const goalStats = computeWeeklyGoalAndStreak({
    entries: [
      { status: 'Applied', appliedAt: '2026-11-25' },
      { status: 'Interviewing', appliedAt: '2026-11-24' },
    ],
    outreach: [{ date: '2026-11-23' }],
    weeklyGoal: 10,
    now,
  });
  assert.equal(goalStats.thisWeekCount, 3);
  assert.equal(goalStats.streakDays, 3);
  assert.equal(goalStats.goalPct, 30);

  const rankStats = computeRankProgress({
    entries: [
      { status: 'Applied', appliedAt: '2026-11-25' },
      { status: 'Interviewing', appliedAt: '2026-11-24' },
    ],
    outreach: [{ date: '2026-11-23' }],
    streakDays: goalStats.streakDays,
  });
  // 2*2 + 1*3 + 1*8 + 3*1 = 18 XP -> Rookie (next: Scout at 150)
  assert.equal(rankStats.xp, 18);
  assert.equal(rankStats.statBonusXp, 0);
  assert.equal(rankStats.rank.name, 'Rookie');
  assert.equal(rankStats.nextRank.name, 'Scout');

  const bonuses = computeStatBonuses({ STR: 10, AGI: 8, INT: 6, PER: 6, VIT: 6 });
  assert.equal(bonuses.appliedXpMult, 0.05);
  assert.equal(bonuses.streakXpPerDay, 1);
  assert.equal(bonuses.interviewXpBonus, 1);
  assert.equal(bonuses.outreachXpBonus, 1);
  assert.equal(bonuses.hpShield, 2);
  assert.equal(bonuses.fatiguePerAction, 6);

  const boostedRank = computeRankProgress({
    entries: [
      { status: 'Applied', appliedAt: '2026-11-25' },
      { status: 'Interviewing', appliedAt: '2026-11-24' },
    ],
    outreach: [{ date: '2026-11-23' }],
    streakDays: goalStats.streakDays,
    statAlloc: { STR: 10, AGI: 8, INT: 6, PER: 6, VIT: 6 },
  });
  // Base 18 + STR(round(4*0.05)=0) + AGI(3*1=3) + INT(1) + PER(1) = 23 XP
  assert.equal(boostedRank.statBonusXp, 5);
  assert.equal(boostedRank.xp, 23);

  const built = allocateClassBuild('MAGE', 9, { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 });
  assert.equal(built.INT + built.PER + built.VIT + built.AGI + built.STR, 9);
  assert.ok(built.INT >= built.STR, 'MAGE auto-build should prioritize INT over STR');
  assert.equal(buildOutreachTemplates('Ana', 'Acme', 'QA').length, 3);

  const audit = auditResume('Juan Dela Cruz\njuan@example.com\nSummary\nExperience\nSkills\n• Executed 98% QA accuracy across 500+ tasks.\n• Audited and resolved 120+ tickets.');
  assert.ok(audit && audit.score >= 70);

  const phFormal = buildApplication('Juan Dela Cruz\n• Executed audio QA.', { title: 'Audio QA', company: 'Acme' }, { tone: 'ph-formal' });
  assert.match(phFormal.cover, /Respectfully yours,/);
  const casual = buildApplication('Juan Dela Cruz\n• Executed audio QA.', { title: 'Audio QA', company: 'Acme' }, { tone: 'casual' });
  assert.match(casual.cover, /Acme team/);

  const smartSorted = selectJobs(
    [
      { id: 'old-hi', title: 'Data Annotation QA', company: 'A', location: 'Remote - Philippines', description: 'annotation qa', date: now - 40 * 86400000 },
      { id: 'new-hi', title: 'Data Annotation QA', company: 'B', location: 'Remote - Philippines', description: 'annotation qa', date: now - 3600000 },
    ],
    { keyword: 'Data Annotation', location: 'Philippines', sort: 'smart', now }
  );
  assert.equal(smartSorted[0].job.id, 'new-hi');

  const median = computeMarketMedianPhp([
    { description: 'Pay: ₱40,000 / month' },
    { description: 'Pay: ₱60,000 / month' },
    { description: 'Pay: ₱80,000 / month' },
  ]);
  assert.equal(median, 60000);
  const top = extractTopSkills([{ title: 'Audio QA Specialist', description: 'Python and SQL' }]);
  assert.ok(top.some(s => s.label === 'Audio QA'));
});

test('auth-core primitives hash OTPs, cookies, origins, and merge state securely', async () => {
  const code = generateOtpCode();
  assert.match(code, /^\d{6}$/);
  assert.equal(constantTimeHexEqual(hashOtpCode(code, 'salt'), hashOtpCode(code, 'salt')), true);
  assert.equal(constantTimeHexEqual(hashOtpCode('000000', 'salt'), hashOtpCode('999999', 'salt')), false);
  assert.equal(maskEmail('edison.gaudicos@gmail.com'), 'ed***@gmail.com');
  assert.notEqual(hashSessionToken('abc'), 'abc');

  const cookie = buildSessionCookieHeader('tok123', { maxAge: 60, secure: true });
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
  assert.deepEqual(parseCookies('jr_session=tok123; other=val'), { jr_session: 'tok123', other: 'val' });

  const sameReq = new Request('https://job-radar-ph.vercel.app/api/auth', {
    method: 'POST',
    headers: { host: 'job-radar-ph.vercel.app', origin: 'https://job-radar-ph.vercel.app' },
  });
  const evilReq = new Request('https://job-radar-ph.vercel.app/api/auth', {
    method: 'POST',
    headers: { host: 'job-radar-ph.vercel.app', origin: 'https://evil.example' },
  });
  assert.equal(isSameOriginRequest(sameReq), true);
  assert.equal(isSameOriginRequest(evilReq), false);

  const blocked = await verifyDomainAcceptsMail('mailinator.com');
  assert.equal(blocked.valid, false);
  const gmail = await verifyDomainAcceptsMail('gmail.com');
  assert.equal(gmail.valid, true);

  const sanitized = sanitizeUserState({
    resumeText: 'QA Resume',
    applications: [
      { job: { id: 'j1', title: 'QA', url: 'javascript:alert(1)' }, status: 'Invalid', notes: 'Note' },
    ],
    theme: 'light',
  });
  assert.equal(sanitized.applications[0].job.url, '');
  assert.equal(sanitized.applications[0].status, 'Saved');

  const merged = mergeUserState(
    {
      resumeText: 'Cloud Resume',
      applications: [{ job: { id: 'j1', title: 'Cloud Role' }, status: 'Applied', notes: 'Applied' }],
      filters: { role: 'Transcription', location: 'Remote' },
      theme: 'light',
    },
    {
      resumeText: 'Local Resume',
      applications: [
        { job: { id: 'j1', title: 'Local Dup' }, status: 'Saved', notes: '' },
        { job: { id: 'j2', title: 'New Local Role' }, status: 'Saved', notes: 'Fresh' },
      ],
      filters: { role: 'Data Annotation' },
      theme: 'dark',
    }
  );
  assert.equal(merged.resumeText, 'Cloud Resume');
  assert.equal(merged.applications.length, 2);
  assert.equal(merged.theme, 'light');
});

test('OTP login, cooldown enforcement, attempt lockout, cloud sync, and logout work end-to-end', async () => {
  resetSchemaCacheForTests();
  const sql = createMockSql();
  const sentEmails = [];
  const mailer = async msg => sentEmails.push(msg);

  const unauthSync = await syncGet(new Request('https://job-radar-ph.vercel.app/api/sync'), { sqlClient: sql });
  assert.equal(unauthSync.status, 401);

  const otpReqResp = await authPost(
    new Request('https://job-radar-ph.vercel.app/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', host: 'job-radar-ph.vercel.app', origin: 'https://job-radar-ph.vercel.app' },
      body: JSON.stringify({ action: 'request-otp', email: 'applicant@gmail.com' }),
    }),
    { sqlClient: sql, mailer }
  );
  assert.equal(otpReqResp.status, 200);
  const otpReqBody = await otpReqResp.json();
  assert.ok(otpReqBody.challengeId.startsWith('otp_'));
  assert.equal(sentEmails.length, 1);

  const cooldownResp = await authPost(
    new Request('https://job-radar-ph.vercel.app/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request-otp', email: 'applicant@gmail.com' }),
    }),
    { sqlClient: sql, mailer }
  );
  assert.equal(cooldownResp.status, 429);

  const badCodeResp = await authPost(
    new Request('https://job-radar-ph.vercel.app/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify-otp', challengeId: otpReqBody.challengeId, code: '000001' }),
    }),
    { sqlClient: sql, mailer }
  );
  if (sentEmails[0].code !== '000001') {
    assert.equal(badCodeResp.status, 400);
  }

  const verifyResp = await authPost(
    new Request('https://job-radar-ph.vercel.app/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify-otp', challengeId: otpReqBody.challengeId, code: sentEmails[0].code }),
    }),
    { sqlClient: sql, mailer }
  );
  assert.equal(verifyResp.status, 200);
  const verifyBody = await verifyResp.json();
  assert.equal(verifyBody.authenticated, true);
  assert.equal(verifyBody.user.email, 'applicant@gmail.com');

  const setCookie = verifyResp.headers.get('set-cookie');
  const sessionCookie = setCookie.split(';')[0];

  const statusResp = await authGet(
    new Request('https://job-radar-ph.vercel.app/api/auth', {
      headers: { cookie: sessionCookie },
    }),
    { sqlClient: sql }
  );
  const statusBody = await statusResp.json();
  assert.equal(statusBody.authenticated, true);
  assert.equal(statusBody.user.email, 'applicant@gmail.com');

  const mergeResp = await syncPut(
    new Request('https://job-radar-ph.vercel.app/api/sync', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie: sessionCookie },
      body: JSON.stringify({
        mode: 'merge',
        state: {
          resumeText: 'Filipino Data Annotation Specialist',
          applications: [{ job: { id: 'rws-1', title: 'Annotator', company: 'RWS' }, status: 'Saved', notes: 'Submitted' }],
          filters: { role: 'Audio Annotation', location: 'Remote' },
          theme: 'light',
        },
      }),
    }),
    { sqlClient: sql }
  );
  assert.equal(mergeResp.status, 200);

  const cloudResp = await syncGet(
    new Request('https://job-radar-ph.vercel.app/api/sync', {
      headers: { cookie: sessionCookie },
    }),
    { sqlClient: sql }
  );
  const cloudBody = await cloudResp.json();
  assert.equal(cloudBody.state.resumeText, 'Filipino Data Annotation Specialist');
  assert.equal(cloudBody.state.applications[0].notes, 'Submitted');
  assert.equal(cloudBody.state.theme, 'light');

  const logoutResp = await authPost(
    new Request('https://job-radar-ph.vercel.app/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie: sessionCookie },
      body: JSON.stringify({ action: 'logout' }),
    }),
    { sqlClient: sql }
  );
  assert.equal(logoutResp.status, 200);

  const afterLogoutSync = await syncGet(
    new Request('https://job-radar-ph.vercel.app/api/sync', {
      headers: { cookie: sessionCookie },
    }),
    { sqlClient: sql }
  );
  assert.equal(afterLogoutSync.status, 401);
});

test('HTML bindings, expanded feeds, and RSS parser remain intact', async () => {
  assert.equal(feeds.length, 988);
  assert.equal(remoteBoardNames.length, 12);

  const rssSample = `
    <rss><channel>
      <item>
        <title><![CDATA[Acme PH: Senior QA Specialist]]></title>
        <link>https://weworkremotely.com/remote-jobs/acme-qa</link>
        <region>Anywhere in the World</region>
        <category>QA</category>
        <pubDate>Tue, 24 Nov 2026 02:00:00 +0000</pubDate>
        <description><![CDATA[<p>Remote QA testing.</p>]]></description>
      </item>
    </channel></rss>
  `;
  const parsed = parseRssItems(rssSample);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].company, 'Acme PH');
  assert.equal(parsed[0].title, 'Senior QA Specialist');
  assert.equal(parsed[0].source, 'We Work Remotely');

  const [html, dashboardCss] = await Promise.all([
    fs.readFile(path.join(rootDir, 'index.html'), 'utf8'),
    fs.readFile(path.join(rootDir, 'dashboard.css'), 'utf8'),
  ]);

  for (const id of [
    'theme-toggle',
    'account-btn',
    'account-dialog',
    'account-email-input',
    'account-otp-code',
    'stat-feeds',
    'stat-matches',
    'stat-resume',
    'stat-pipeline',
    'work-mode-group',
    'source-filter',
    'sort-jobs',
    'job-results',
    'job-detail',
    'application-tracker',
    'account-tile-hunter',
    'account-tile-stats',
    'sl-class-signin',
    'sl-lic-seal',
    'sl-lic-export',
    'sl-ladder-dialog',
  ]) {
    assert.ok(html.includes(`id="${id}"`), `Expected index.html to contain id="${id}"`);
  }

  assert.match(dashboardCss, /appearance:\s*none;/);
  assert.match(dashboardCss, /select::picker-icon/);
  assert.doesNotMatch(dashboardCss, /main,\s*\.topbar,\s*\.site-footer/);
  assert.match(dashboardCss, /\.sl-ladder-tier-copy\s+svg/);
});

test('getClassRosterMeta returns unique class-specific rosters and isolates Shadow Army to Shadow Monarch', () => {
  assert.equal(BASE_CLASSES.length, 6);
  assert.equal(HUNTER_CLASSES.length, 36);
  const validAccents = new Set(['emerald', 'cyan', 'violet', 'amber', 'crimson', 'jade', 'ice', 'solar']);
  const titles = new Set();
  for (const cls of HUNTER_CLASSES) {
    const profile = CLASS_PROFILES[cls];
    assert.ok(profile, `${cls} missing CLASS_PROFILES entry`);
    assert.equal(profile.tiers.length, 12, `${cls} should define 12 rank tiers`);
    assert.equal(profile.titles.length, 7, `${cls} should define 7 unlockable titles`);
    assert.equal((CLASS_STAT_BUILDS[cls] || []).length, 5, `${cls} should define 5-stat build order`);
    const ranks = getClassRanks(cls);
    assert.equal(ranks.length, 12);
    const meta = getClassRosterMeta(cls);
    assert.ok(meta.rosterTitle && meta.unitPlural && meta.emptyText, `${cls} missing roster copy`);
    assert.equal(meta.offerTiers.length, 2, `${cls} should define 2 offer tiers`);
    assert.equal(meta.interviewTiers.length, 2, `${cls} should define 2 interview tiers`);
    assert.ok(meta.appliedTier && meta.actionLabel && meta.actionLog && meta.surgeLabel && meta.color, `${cls} missing labels or color`);
    assert.ok(validAccents.has(meta.accent), `${cls} has unsupported accent ${meta.accent}`);
    assert.ok(!titles.has(meta.rosterTitle), `${cls} duplicated roster title ${meta.rosterTitle}`);
    titles.add(meta.rosterTitle);
    if (cls === 'SHADOW MONARCH') {
      assert.equal(meta.rosterTitle, 'SHADOW ARMY');
      assert.equal(meta.actionLabel, '⚡ ARISE');
      assert.equal(meta.surgeLabel, '⚡ ARISE');
    } else {
      assert.notEqual(meta.rosterTitle, 'SHADOW ARMY');
      assert.ok(!meta.actionLabel.includes('ARISE'), `${cls} should not use ARISE action`);
      assert.ok(!meta.surgeLabel.includes('ARISE'), `${cls} should not use ARISE surge`);
      assert.ok(!meta.emptyText.includes('Shadow Soldiers'), `${cls} emptyText leaked Shadow Soldiers`);
    }
  }
  assert.equal(getClassRosterMeta('MAGE').rosterTitle, 'ARCANE GRIMOIRE');
  assert.equal(getClassRosterMeta('FROST MONARCH').rosterTitle, 'GLACIAL LEGION');
  assert.equal(getClassRosterMeta('ORACLE').rosterTitle, 'PROPHECY CODEX');
  assert.equal(getClassRosterMeta('BEAST MONARCH').rosterTitle, 'ALPHA PACK');
  assert.equal(getClassRosterMeta('CHRONOMANCER').rosterTitle, 'TEMPORAL NEXUS');
  assert.equal(getClassRosterMeta('UNKNOWN_CLASS').rosterTitle, getClassRosterMeta('ASSASSIN').rosterTitle);
});

test('3-Stage Class Evolution maps 6 base classes -> 30 LV.20 evolutions -> 30 LV.50 Strongest Mythic Forms', () => {
  assert.equal(EVOLUTION_MIN_LEVEL, 20);
  assert.equal(EVOLUTION_MIN_XP, 2280);
  assert.equal(MYTHIC_MIN_LEVEL, 50);
  assert.equal(MYTHIC_MIN_XP, 5880);

  const seenTargets = new Set();
  const seenMythicNames = new Set();
  for (const base of BASE_CLASSES) {
    const branches = CLASS_EVOLUTIONS[base];
    assert.equal(branches.length, 5, `${base} should define 5 evolution branches (one per stat)`);
    const branchStats = new Set();
    for (const b of branches) {
      assert.ok(HUNTER_CLASSES.includes(b.target), `${b.target} missing from HUNTER_CLASSES`);
      assert.ok(!seenTargets.has(b.target), `Duplicate evolution target ${b.target}`);
      seenTargets.add(b.target);
      assert.ok(!branchStats.has(b.stat), `${base} has duplicate branch stat ${b.stat}`);
      branchStats.add(b.stat);
      assert.equal(getBaseClass(b.target), base);
      assert.equal(isEvolvedClass(b.target), true);

      const mythic = getMythicEvolution(b.target);
      assert.ok(mythic && mythic.name && mythic.crest && mythic.surgeLabel && mythic.blurb, `${b.target} missing LV.50 MYTHIC_EVOLUTIONS entry`);
      assert.ok(!seenMythicNames.has(mythic.name), `Duplicate LV.50 Mythic name ${mythic.name}`);
      seenMythicNames.add(mythic.name);
    }
    assert.equal(branchStats.size, 5, `${base} should cover all 5 stats (STR/AGI/INT/PER/VIT)`);
    assert.equal(isEvolvedClass(base), false);
    assert.equal(getMythicEvolution(base), null);
  }
  assert.equal(seenTargets.size, 30);
  assert.equal(Object.keys(MYTHIC_EVOLUTIONS).length, 30);
  assert.equal(seenMythicNames.size, 30);

  const locked = getEvolutionStatus({ hunterClass: 'ASSASSIN', xp: 2160, statAlloc: { INT: 3 } });
  assert.equal(locked.currentLevel, 19);
  assert.equal(locked.unlocked, false);
  assert.equal(locked.xpNeeded, EVOLUTION_MIN_XP - 2160);
  assert.equal(locked.recommendedBranch.target, 'SHADOW MONARCH');

  const frost = getEvolutionStatus({ hunterClass: 'ASSASSIN', xp: 2280, statAlloc: { VIT: 5, INT: 2, AGI: 1 } });
  assert.equal(frost.currentLevel, 20);
  assert.equal(frost.unlocked, true);
  assert.equal(frost.recommendedBranch.target, 'FROST MONARCH');

  const reaper = getEvolutionStatus({ hunterClass: 'ASSASSIN', xp: 2280, statAlloc: { STR: 6, INT: 1 } });
  assert.equal(reaper.recommendedBranch.target, 'NIGHT REAPER');

  const spy = getEvolutionStatus({ hunterClass: 'ASSASSIN', xp: 2280, statAlloc: { PER: 6, INT: 1 } });
  assert.equal(spy.recommendedBranch.target, 'PHANTOM SPY');

  const chrono = getEvolutionStatus({ hunterClass: 'MAGE', xp: 2400, statAlloc: { AGI: 5, INT: 1 } });
  assert.equal(chrono.recommendedBranch.target, 'CHRONOMANCER');

  // Stage 3: LV.50 Strongest Evolution (5,880 XP)
  const preMythic = getEvolutionStatus({ hunterClass: 'SHADOW MONARCH', xp: 5760, statAlloc: { INT: 10 }, mythicAscended: false });
  assert.equal(preMythic.isEvolved, true);
  assert.equal(preMythic.currentLevel, 49);
  assert.equal(preMythic.mythicReady, false);
  assert.equal(preMythic.mythicXpNeeded, 120);
  assert.equal(preMythic.isMythic, false);

  const readyMythic = getEvolutionStatus({ hunterClass: 'SHADOW MONARCH', xp: 5880, statAlloc: { INT: 10 }, mythicAscended: false });
  assert.equal(readyMythic.currentLevel, 50);
  assert.equal(readyMythic.mythicReady, true);
  assert.equal(readyMythic.mythicXpNeeded, 0);
  assert.equal(readyMythic.isMythic, false);

  const ascendedMythic = getEvolutionStatus({ hunterClass: 'SHADOW MONARCH', xp: 6000, statAlloc: { INT: 10 }, mythicAscended: true });
  assert.equal(ascendedMythic.isMythic, true);
  assert.equal(ascendedMythic.mythicReady, false);
  assert.equal(ascendedMythic.mythicForm.name, MYTHIC_EVOLUTIONS['SHADOW MONARCH'].name);

  // Cloud state preserves mythicAscended when true
  const mythicCloud = sanitizeUserState({
    filters: { hunterProfile: { hunterClass: 'SHADOW MONARCH', classLocked: true, mythicAscended: true } },
  });
  assert.equal(mythicCloud.filters.hunterProfile.mythicAscended, true);
});

test('sanitizeUserState and mergeUserState preserve and bind hunterProfile class, player, and stats', () => {
  const clean = sanitizeUserState({
    filters: {
      hunterProfile: {
        hunterName: '  jinwoo  ',
        nameLocked: true,
        hunterClass: 'MAGE',
        classLocked: true,
        statAlloc: { STR: 3, AGI: 2, INT: 5, PER: -4, VIT: 1 },
      },
    },
  });
  assert.deepEqual(clean.filters.hunterProfile, {
    hunterName: 'JINWOO',
    nameLocked: true,
    hunterGuild: '',
    hunterClass: 'MAGE',
    classLocked: true,
    statAlloc: { STR: 3, AGI: 2, INT: 5, PER: 0, VIT: 1 },
  });

  // Fresh cloud inherits local guest profile & stats on sign-in
  const freshMerged = mergeUserState(
    { filters: { role: 'QA' } },
    {
      filters: {
        hunterProfile: {
          hunterName: 'SHADOWSCRIBE',
          nameLocked: false,
          hunterClass: 'SHADOW MONARCH',
          classLocked: false,
          statAlloc: { STR: 1, AGI: 0, INT: 4, PER: 0, VIT: 0 },
        },
      },
    }
  );
  assert.equal(freshMerged.filters.hunterProfile.hunterClass, 'SHADOW MONARCH');
  assert.equal(freshMerged.filters.hunterProfile.hunterName, 'SHADOWSCRIBE');
  assert.equal(freshMerged.filters.hunterProfile.statAlloc.INT, 4);

  // Account-bound cloud profile takes precedence over incoming local guest state
  const boundMerged = mergeUserState(
    {
      filters: {
        hunterProfile: {
          hunterName: 'EDISON',
          nameLocked: true,
          hunterClass: 'TANK',
          classLocked: true,
          statAlloc: { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 7 },
        },
      },
    },
    {
      filters: {
        hunterProfile: {
          hunterName: 'GUEST123',
          nameLocked: false,
          hunterClass: 'FIGHTER',
          classLocked: false,
          statAlloc: { STR: 9, AGI: 0, INT: 0, PER: 0, VIT: 0 },
        },
      },
    }
  );
  assert.equal(boundMerged.filters.hunterProfile.hunterName, 'EDISON');
  assert.equal(boundMerged.filters.hunterProfile.nameLocked, true);
  assert.equal(boundMerged.filters.hunterProfile.hunterClass, 'TANK');
  assert.equal(boundMerged.filters.hunterProfile.classLocked, true);
  assert.equal(boundMerged.filters.hunterProfile.statAlloc.VIT, 7);
});

test('computeRankProgress applies INT XP bonus consistently when statAlloc is provided', () => {
  const sampleEntries = [
    { status: 'Applied', savedAt: '2026-12-01', appliedAt: '2026-12-01' },
    { status: 'Interviewing', savedAt: '2026-12-02', appliedAt: '2026-12-02' },
    { status: 'Offer', savedAt: '2026-12-03', appliedAt: '2026-12-03' },
  ];
  const base = computeRankProgress({ entries: sampleEntries, outreach: [], streakDays: 2, statAlloc: { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 } });
  const boosted = computeRankProgress({ entries: sampleEntries, outreach: [], streakDays: 2, statAlloc: { STR: 0, AGI: 0, INT: 10, PER: 0, VIT: 0 } });
  assert.ok(boosted.xp > base.xp, 'Allocated INT points should increase total XP for license & rank calculation');
  assert.ok(boosted.statBonusXp > 0);
  assert.ok(boosted.statBonuses.interviewXpBonus > 0);

  // Local calendar date anchoring prevents UTC midnight skew from dropping active streak
  const utcEveningNow = Date.UTC(2026, 11, 16, 17, 30); // Dec 17 01:30 AM PHT
  const phtAnchored = computeWeeklyGoalAndStreak({
    entries: [{ status: 'Applied', appliedAt: '2026-12-17' }, { status: 'Applied', appliedAt: '2026-12-16' }],
    outreach: [],
    weeklyGoal: 10,
    now: utcEveningNow,
    todayStr: '2026-12-17',
  });
  assert.equal(phtAnchored.thisWeekCount, 2);
  assert.equal(phtAnchored.streakDays, 2);

  // Sandbox bonusXp boosts XP cleanly for admin experimentation
  const sandboxBoost = computeRankProgress({ entries: [], outreach: [], streakDays: 0, bonusXp: 1225 });
  assert.equal(sandboxBoost.xp, 1225);
});

test('Admin RBAC & /api/admin enforce 401/403, list registered users, unlock profiles, and delete test accounts', async () => {
  resetSchemaCacheForTests();
  const sql = createMockSql();
  const adminEmail = 'gaudicosmedisonjr@gmail.com';
  const prevAdminEnv = process.env.ADMIN_EMAILS;
  process.env.ADMIN_EMAILS = adminEmail;

  try {
    assert.equal(isAdminEmail('gaudicosmedisonjr@gmail.com'), true);
    assert.equal(isAdminEmail('GAUDICOSMEDISONJR@GMAIL.COM'), true);
    assert.equal(isAdminEmail('random@gmail.com'), false);

    // 1. Unauthenticated caller gets 401
    const unauth = await adminGet(new Request('https://gatework-app.vercel.app/api/admin'), { sqlClient: sql, adminEmails: adminEmail });
    assert.equal(unauth.status, 401);

    // Helper to sign in a user via OTP
    async function signInAs(email) {
      const sent = [];
      const reqResp = await authPost(
        new Request('https://gatework-app.vercel.app/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app' },
          body: JSON.stringify({ action: 'request-otp', email }),
        }),
        { sqlClient: sql, mailer: async m => sent.push(m) }
      );
      const { challengeId } = await reqResp.json();
      const verResp = await authPost(
        new Request('https://gatework-app.vercel.app/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app' },
          body: JSON.stringify({ action: 'verify-otp', challengeId, code: sent[0].code }),
        }),
        { sqlClient: sql }
      );
      const body = await verResp.json();
      const cookie = verResp.headers.get('set-cookie').split(';')[0];
      return { user: body.user, cookie };
    }

    const normalUser = await signInAs('regular.hunter@gmail.com');
    assert.equal(normalUser.user.isAdmin, false);

    // Sync state for normal user
    await syncPut(
      new Request('https://gatework-app.vercel.app/api/sync', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', cookie: normalUser.cookie },
        body: JSON.stringify({
          mode: 'replace',
          state: {
            resumeText: 'Regular Hunter Resume',
            applications: [{ job: { id: 'j1', title: 'QA', company: 'RWS' }, status: 'Applied' }],
            filters: {
              hunterProfile: { hunterName: 'TESTER', nameLocked: true, hunterClass: 'SHADOW MONARCH', classLocked: true, mythicAscended: true },
            },
          },
        }),
      }),
      { sqlClient: sql }
    );

    // 2. Non-admin gets 403
    const forbidden = await adminGet(
      new Request('https://gatework-app.vercel.app/api/admin', { headers: { cookie: normalUser.cookie } }),
      { sqlClient: sql, adminEmails: adminEmail }
    );
    assert.equal(forbidden.status, 403);

    // 3. Admin signs in and gets isAdmin: true + full registered user directory
    const adminUser = await signInAs(adminEmail);
    assert.equal(adminUser.user.isAdmin, true);

    const dirResp = await adminGet(
      new Request('https://gatework-app.vercel.app/api/admin', { headers: { cookie: adminUser.cookie } }),
      { sqlClient: sql, adminEmails: adminEmail }
    );
    assert.equal(dirResp.status, 200);
    const dirBody = await dirResp.json();
    assert.equal(dirBody.summary.totalUsers, 2);
    assert.equal(dirBody.summary.evolvedCount, 1);
    assert.equal(dirBody.summary.mythicCount, 1);
    const regRow = dirBody.users.find(u => u.email === 'regular.hunter@gmail.com');
    assert.ok(regRow);
    assert.equal(regRow.hunterClass, 'SHADOW MONARCH');
    assert.equal(regRow.mythicAscended, true);
    assert.equal(regRow.hasResume, true);

    // 4. Admin can unlock profile & reset to base class
    const unlockResp = await adminPost(
      new Request('https://gatework-app.vercel.app/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app', cookie: adminUser.cookie },
        body: JSON.stringify({ action: 'unlock-profile', targetUserId: normalUser.user.id, resetClassToBase: true, resetMythic: true }),
      }),
      { sqlClient: sql, adminEmails: adminEmail }
    );
    assert.equal(unlockResp.status, 200);
    const unlockBody = await unlockResp.json();
    assert.equal(unlockBody.hunterProfile.classLocked, false);
    assert.equal(unlockBody.hunterProfile.hunterClass, 'ASSASSIN');
    assert.equal(unlockBody.hunterProfile.mythicAscended, undefined);

    // 5. Admin can wipe a workspace cleanly via reset-workspace without deleting the account
    const resetWsResp = await adminPost(
      new Request('https://gatework-app.vercel.app/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app', cookie: adminUser.cookie },
        body: JSON.stringify({ action: 'reset-workspace', targetUserId: normalUser.user.id }),
      }),
      { sqlClient: sql, adminEmails: adminEmail }
    );
    assert.equal(resetWsResp.status, 200);
    const afterResetDir = await (
      await adminGet(
        new Request('https://gatework-app.vercel.app/api/admin', { headers: { cookie: adminUser.cookie } }),
        { sqlClient: sql, adminEmails: adminEmail }
      )
    ).json();
    const wipedRow = afterResetDir.users.find(u => u.email === 'regular.hunter@gmail.com');
    assert.equal(wipedRow.applicationsCount, 0);
    assert.equal(wipedRow.hasResume, false);

    // 6. Admin cannot delete own account (400), but can delete test user (200)
    const selfDel = await adminPost(
      new Request('https://gatework-app.vercel.app/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app', cookie: adminUser.cookie },
        body: JSON.stringify({ action: 'delete-user', targetUserId: adminUser.user.id }),
      }),
      { sqlClient: sql, adminEmails: adminEmail }
    );
    assert.equal(selfDel.status, 400);

    const delResp = await adminPost(
      new Request('https://gatework-app.vercel.app/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app', cookie: adminUser.cookie },
        body: JSON.stringify({ action: 'delete-user', targetUserId: normalUser.user.id }),
      }),
      { sqlClient: sql, adminEmails: adminEmail }
    );
    assert.equal(delResp.status, 200);
  } finally {
    if (prevAdminEnv === undefined) delete process.env.ADMIN_EMAILS;
    else process.env.ADMIN_EMAILS = prevAdminEnv;
  }
});

test('Solo Leveling System: Gate Modifiers, Hunter Gold, Shop, Commander Grades & Privacy-Safe Leaderboard', async () => {
  // #5 Red Gate & Double Dungeon classifiers
  const nowMs = Date.UTC(2026, 11, 17, 6, 0);
  const doubleGate = getGateModifier({ date: nowMs - 2 * 3600000 }, 82, { phpMonthly: 90000, nowMs });
  assert.equal(doubleGate.kind, 'double');
  assert.equal(doubleGate.mult, 2);

  const redGate = getGateModifier({ date: nowMs - 10 * 3600000 }, 66, { phpMonthly: 55000, nowMs });
  assert.equal(redGate.kind, 'red');
  assert.equal(redGate.mult, 1.5);

  const normalGate = getGateModifier({ date: nowMs - 100 * 3600000 }, 30, { phpMonthly: 35000, nowMs });
  assert.equal(normalGate, null);

  // #4 Commander grades isolate Shadow Monarch iconic marshals (Igris/Beru/Bellion)
  const shadowCmd = getCommanderGrade('SHADOW MONARCH', 'Offer', 0);
  assert.match(shadowCmd.title, /BELLION|BERU|IGRIS/);
  const mageCmd = getCommanderGrade('MAGE', 'Offer', 0);
  assert.ok(!/BELLION|BERU|IGRIS/.test(mageCmd.title));

  // #6 Gold economy & Shop catalog
  assert.ok(SHOP_ITEMS.length >= 8);
  const ss = normalizeSoloState({ bonusGold: 100, goldSpent: 80, unlockedShopIds: ['aura-abyss'], licenseFrame: 'goldfoil' });
  const gold = computeHunterGold({
    entries: [{ status: 'Applied' }, { status: 'Offer', extracted: true }],
    outreach: [{ date: '2026-12-17' }],
    streakDays: 3,
    soloState: ss,
  });
  // Applied(4*2=8) + Offer(50) + Outreach(5) + Extracted(6) + Streak(6) + Bonus(100) - Spent(80) = 95
  assert.equal(gold.gold, 95);

  // Cloud sanitization preserves soloSystem & Monarch accents
  const cleanCloud = sanitizeUserState({
    filters: {
      accent: 'abyss',
      soloSystem: { bonusXp: 50, bonusGold: 200, goldSpent: 80, unlockedShopIds: ['aura-abyss'], licenseFrame: 'glitch', streakShields: 2, leaderboardOptIn: false, bossClears: 3 },
    },
  });
  assert.equal(cleanCloud.filters.accent, 'abyss');
  assert.equal(cleanCloud.filters.soloSystem.licenseFrame, 'glitch');
  assert.equal(cleanCloud.filters.soloSystem.leaderboardOptIn, false);

  // #8 Leaderboard returns ranked opted-in hunters and NEVER leaks emails or opted-out accounts
  resetSchemaCacheForTests();
  const sql = createMockSql();
  async function seedHunter(email, callsign, hunterClass, bonusXp, optIn = true) {
    const sent = [];
    const req = await authPost(
      new Request('https://gatework-app.vercel.app/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app' },
        body: JSON.stringify({ action: 'request-otp', email }),
      }),
      { sqlClient: sql, mailer: async m => sent.push(m) }
    );
    const { challengeId } = await req.json();
    const ver = await authPost(
      new Request('https://gatework-app.vercel.app/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app' },
        body: JSON.stringify({ action: 'verify-otp', challengeId, code: sent[0].code }),
      }),
      { sqlClient: sql }
    );
    const cookie = ver.headers.get('set-cookie').split(';')[0];
    await syncPut(
      new Request('https://gatework-app.vercel.app/api/sync', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify({
          mode: 'replace',
          state: {
            resumeText: 'Secret Resume',
            applications: [{ job: { id: 'j1', title: 'QA', company: 'RWS' }, status: 'Offer' }],
            filters: {
              hunterProfile: { hunterName: callsign, hunterClass, mythicAscended: hunterClass === 'SHADOW MONARCH' },
              soloSystem: { bonusXp, leaderboardOptIn: optIn, bossClears: 2 },
            },
          },
        }),
      }),
      { sqlClient: sql }
    );
    return cookie;
  }

  const c1 = await seedHunter('top@gmail.com', 'JINWOO', 'SHADOW MONARCH', 1300, true);
  await seedHunter('mid@gmail.com', 'CHAHAE', 'MAGE', 200, true);
  await seedHunter('hidden@gmail.com', 'STEALTH', 'ASSASSIN', 2000, false);

  const lbResp = await leaderboardGet(
    new Request('https://gatework-app.vercel.app/api/leaderboard', { headers: { cookie: c1 } }),
    { sqlClient: sql }
  );
  assert.equal(lbResp.status, 200);
  const lbBody = await lbResp.json();
  assert.equal(lbBody.totalHunters, 2);
  assert.equal(lbBody.rankings[0].callsign, 'JINWOO');
  assert.equal(lbBody.rankings[0].mythicAscended, true);
  assert.equal(lbBody.currentUserRank, 1);
  assert.equal(lbBody.rankings.some(r => r.callsign === 'STEALTH'), false);
  assert.equal('email' in lbBody.rankings[0], false, 'Leaderboard must never expose email addresses');
});

test('5-stage stat-combo evolution tree enforces non-Monarch Stage 2/3, 150 combos, Monarch Stage 4 & Mythic Stage 5', () => {
  assert.equal(STAGE_THRESHOLDS[2].minLevel, 25);
  assert.equal(STAGE_THRESHOLDS[3].minLevel, 50);
  assert.equal(STAGE_THRESHOLDS[4].minLevel, 75);
  assert.equal(STAGE_THRESHOLDS[5].minLevel, 100);

  let s2Count = 0;
  let s3Count = 0;
  let s4Count = 0;
  let s5Count = 0;
  for (const base of BASE_CLASSES) {
    const s2 = STAGE2_CLASSES[base];
    assert.equal(s2.length, 5, `${base} should have 5 Stage 2 classes`);
    for (const b of s2) {
      s2Count += 1;
      assert.equal(/MONARCH/i.test(b.name), false, `Stage 2 class "${b.name}" must NOT contain Monarch`);
      const s3 = getStage3Branches(base, b.stat);
      assert.equal(s3.length, 5, `${base} + ${b.stat} should have 5 Stage 3 stat-combo classes`);
      for (const c of s3) {
        s3Count += 1;
        assert.equal(/MONARCH/i.test(c.name), false, `Stage 3 combo class "${c.name}" must NOT contain Monarch`);
      }
    }
    assert.equal(STAGE4_MONARCHS[base].length, 5, `${base} should have 5 Stage 4 Monarchs`);
    s4Count += STAGE4_MONARCHS[base].length;
    assert.equal(STAGE5_MYTHICS[base].length, 5, `${base} should have 5 Stage 5 Mythics`);
    s5Count += STAGE5_MYTHICS[base].length;
  }
  assert.equal(s2Count, 30);
  assert.equal(s3Count, 150);
  assert.equal(s4Count, 30);
  assert.equal(s5Count, 30);

  // Strict stat requirements & exact stage caps (25 / 50 / 75 / 100 — no exceeding!)
  assert.equal(getStageStatCap(1), 25);
  assert.equal(getStageStatCap(2), 50);
  assert.equal(getStageStatCap(3), 75);
  assert.equal(getStageStatCap(4), 100);
  assert.equal(getStageStatCap(5), 100);

  // Having LV.25 XP (2,880 XP) WITHOUT 25/25 stat points MUST keep Stage 2 LOCKED!
  const s2MissingStats = computeFiveStageEvolution({
    baseClass: 'ASSASSIN',
    currentStage: 1,
    xp: 2880,
    statAlloc: { INT: 18 },
  });
  assert.equal(s2MissingStats.levelReady, true);
  assert.equal(s2MissingStats.statReady, false);
  assert.equal(s2MissingStats.nextReady, false);
  assert.equal(s2MissingStats.statPtsNeeded, 7);

  // Auto-build respects strict Stage 1 cap of 25/stat (zero exceeding!)
  const cappedBuild = allocateClassBuild('ASSASSIN', 75, { STR: 0, AGI: 0, INT: 0, PER: 0, VIT: 0 }, 25);
  assert.equal(Math.max(...Object.values(cappedBuild)), 25);

  // Pure INT -> INT (50/50) vs Hybrid INT -> STR (50/50) diverge cleanly at Stage 3 (LV.50 / 5,880 XP)
  const pureInt = computeFiveStageEvolution({
    baseClass: 'ASSASSIN',
    currentStage: 2,
    classHistory: { stage2: 'NECROMANCER', stage2Stat: 'INT' },
    xp: 5880,
    statAlloc: { INT: 50, STR: 10 },
  });
  assert.equal(pureInt.nextStage, 3);
  assert.equal(pureInt.nextReady, true);
  assert.equal(pureInt.recommendedNext.name, 'GRAND NECROMANCER');
  assert.equal(pureInt.recommendedNext.comboTag, 'PURE INT');

  const hybridIntStr = computeFiveStageEvolution({
    baseClass: 'ASSASSIN',
    currentStage: 2,
    classHistory: { stage2: 'NECROMANCER', stage2Stat: 'INT' },
    xp: 5880,
    statAlloc: { INT: 25, STR: 50 },
  });
  assert.equal(hybridIntStr.nextReady, true);
  assert.equal(hybridIntStr.recommendedNext.name, 'DEATH KNIGHT');
  assert.equal(hybridIntStr.recommendedNext.comboTag, 'INT × STR');

  // Stage 4 Monarch requires LV.75 (8,880 XP) AND 75/75 stat; Stage 5 Mythic requires LV.100 (11,880 XP) AND 100/100 stat
  const s4Blocked = computeFiveStageEvolution({ baseClass: 'ASSASSIN', currentStage: 3, xp: 8880, statAlloc: { INT: 60 } });
  assert.equal(s4Blocked.nextReady, false);
  const s4 = computeFiveStageEvolution({ baseClass: 'ASSASSIN', currentStage: 3, xp: 8880, statAlloc: { INT: 75 } });
  assert.equal(s4.nextStage, 4);
  assert.equal(s4.nextReady, true);
  assert.equal(s4.recommendedNext.name, 'SHADOW MONARCH');

  const s5Blocked = computeFiveStageEvolution({ baseClass: 'ASSASSIN', currentStage: 4, xp: 11880, statAlloc: { INT: 90 } });
  assert.equal(s5Blocked.nextReady, false);
  const s5 = computeFiveStageEvolution({ baseClass: 'ASSASSIN', currentStage: 4, xp: 11880, statAlloc: { INT: 100 } });
  assert.equal(s5.nextStage, 5);
  assert.equal(s5.nextReady, true);
  assert.equal(s5.recommendedNext.name, 'ETERNAL SHADOW SOVEREIGN');

  // Every Evolution Stage (2, 3, 4, 5) dynamically transforms all 12 Ladder Tiers, 7 Titles & Roster Box!
  const tankBaseRanks = getClassRanks('TANK');
  const tankBaseTitles = getClassTitles('TANK', { entriesCount: 1, appliedCount: 1 });
  const tankBaseRoster = getClassRosterMeta('TANK');

  const s2Ranks = getStageClassRanks({ stage: 2, activeName: 'BASTION', activeColor: '#94a3b8', baseRanks: tankBaseRanks });
  const s2Titles = getStageClassTitles({ stage: 2, activeName: 'BASTION', activeCrest: '🛡️', baseTitles: tankBaseTitles });
  const s2Roster = getStageRosterMeta({ stage: 2, activeName: 'BASTION', activeCrest: '🛡️', activeColor: '#94a3b8', baseRoster: tankBaseRoster });
  assert.notEqual(s2Ranks[11].slTitle, tankBaseRanks[11].slTitle);
  assert.equal(s2Ranks.some(r => /monarch/i.test(r.slTitle)), false, 'Stage 2 ladder must not contain Monarch');
  assert.equal(s2Titles.some(t => /monarch/i.test(t.name)), false, 'Stage 2 titles must not contain Monarch');
  assert.match(s2Roster.rosterTitle, /BASTION/);

  const s3Ranks = getStageClassRanks({ stage: 3, activeName: 'ADAMANT CITADEL', activeColor: '#e2e8f0', baseRanks: tankBaseRanks });
  const s3Titles = getStageClassTitles({ stage: 3, activeName: 'ADAMANT CITADEL', activeCrest: '💎', baseTitles: tankBaseTitles });
  const s3Roster = getStageRosterMeta({ stage: 3, activeName: 'ADAMANT CITADEL', activeCrest: '💎', activeColor: '#e2e8f0', baseRoster: tankBaseRoster });
  assert.notEqual(s3Ranks[11].slTitle, s2Ranks[11].slTitle);
  assert.equal(s3Ranks.some(r => /monarch/i.test(r.slTitle)), false, 'Stage 3 ladder must not contain Monarch');
  assert.match(s3Titles[6].name, /Adamant Citadel/i);
  assert.match(s3Roster.rosterTitle, /ADAMANT CITADEL/);

  const s4RosterShadow = getStageRosterMeta({
    stage: 4,
    activeName: 'SHADOW MONARCH',
    activeCrest: '👑',
    activeColor: '#a855f7',
    baseRoster: getClassRosterMeta('ASSASSIN'),
    exactRoster: getClassRosterMeta('SHADOW MONARCH'),
  });
  assert.equal(s4RosterShadow.rosterTitle, 'SHADOW ARMY');

  const s5Ranks = getStageClassRanks({ stage: 5, activeName: 'IMMORTAL IRON SOVEREIGN', activeColor: '#e2e8f0', baseRanks: tankBaseRanks });
  const s5Roster = getStageRosterMeta({ stage: 5, activeName: 'IMMORTAL IRON SOVEREIGN', activeCrest: '💠', activeColor: '#e2e8f0', baseRoster: tankBaseRoster });
  assert.equal(s5Ranks[11].slTitle, 'Immortal Iron Sovereign');
  assert.match(s5Roster.rosterTitle, /IMMORTAL IRON SOVEREIGN/);
});

test('strict class-restricted gear & skills block cross-class weapons, armor & skills', () => {
  assert.ok(GEAR_CATALOG.length >= 27);
  // Assassin can equip daggers & shadow cloak, plus evolved Shadow Monarch inherits ASSASSIN base
  assert.equal(canEquipGear('wpn-kasaka', 'ASSASSIN').ok, true);
  assert.equal(canEquipGear('wpn-kamish', 'SHADOW MONARCH').ok, true);
  assert.equal(canEquipGear('arm-shadowcloak', 'ASSASSIN').ok, true);
  // Assassin CANNOT equip Mage Staff, Fighter Greatsword, Tank Shield, Healer Staff, Ranger Bow, or Mage Robe
  assert.equal(canEquipGear('wpn-avarice', 'ASSASSIN').ok, false);
  assert.equal(canEquipGear('wpn-knightkiller', 'ASSASSIN').ok, false);
  assert.equal(canEquipGear('wpn-ironshield', 'ASSASSIN').ok, false);
  assert.equal(canEquipGear('wpn-censer', 'ASSASSIN').ok, false);
  assert.equal(canEquipGear('wpn-recurve', 'ASSASSIN').ok, false);
  assert.equal(canEquipGear('arm-astralrobe', 'ASSASSIN').ok, false);
  // Universal Monarch relics work on all classes
  assert.equal(canEquipGear('acc-blackheart', 'MAGE').ok, true);
  assert.equal(canEquipGear('acc-blackheart', 'TANK').ok, true);

  // Switching class auto-strips incompatible weapons & armor while keeping universal accessory
  const sanitized = sanitizeEquippedGear(
    { weapon: 'wpn-kamish', armor: 'arm-shadowcloak', accessory: 'acc-blackheart' },
    'MAGE'
  );
  assert.deepEqual(sanitized, { weapon: '', armor: '', accessory: 'acc-blackheart' });

  const bonuses = computeGearBonuses(
    { weapon: 'wpn-kasaka', armor: 'arm-shadowcloak', accessory: 'acc-igrishelm' },
    'ASSASSIN'
  );
  assert.equal(bonuses.xpBonusPct, 26);
  assert.equal(bonuses.goldBonusPct, 30);
  assert.equal(bonuses.fatigueReductionPct, 20);

  // Active Skills strict class lock + own-class progression kit (3 Shared + 18 Class/Evolution = 21 total)
  assert.equal(ACTIVE_SKILLS.length, 21);
  assert.equal(canCastSkill('skill-sprint', 'MAGE').ok, true);
  assert.equal(canCastSkill('skill-stealth', 'ASSASSIN').ok, true);
  assert.equal(canCastSkill('skill-stealth', 'SHADOW MONARCH').ok, true);
  assert.equal(canCastSkill('skill-stealth', 'MAGE').ok, false);
  assert.equal(canCastSkill('skill-overclock', 'ASSASSIN').ok, false);
  assert.equal(canCastSkill('skill-fortress', 'TANK').ok, true);
  assert.equal(canCastSkill('skill-fortress', 'RANGER').ok, false);
  assert.equal(ACTIVE_SKILLS.find(s => s.id === 'skill-sprint')?.mpCost, 15);
  assert.equal(ACTIVE_SKILLS.find(s => s.id === 'skill-stealth')?.mpCost, 25);

  // Vitals & Penalty Zone real gameplay multipliers
  assert.equal(computeVitalsMultiplier({ hpPct: 100, fatiguePct: 20, penaltyActive: false }).xpMult, 1);
  assert.equal(computeVitalsMultiplier({ hpPct: 35, fatiguePct: 20, penaltyActive: false }).xpMult, 0.5);
  assert.equal(computeVitalsMultiplier({ hpPct: 100, fatiguePct: 100, penaltyActive: false }).goldMult, 0.5);
  assert.equal(computeVitalsMultiplier({ hpPct: 100, fatiguePct: 100, penaltyActive: false, restored: true }).goldMult, 1);
  assert.equal(computeVitalsMultiplier({ hpPct: 30, fatiguePct: 100, penaltyActive: false }).xpMult, 0.25);
  assert.equal(computeVitalsMultiplier({ hpPct: 100, fatiguePct: 0, penaltyActive: true }).xpMult, 0);
  assert.equal(computeVitalsMultiplier({ hpPct: 100, fatiguePct: 0, penaltyActive: true }).goldMult, 0);
});

test('Mana Crystal Orb, Instant Dungeon curator, Jeju Island Weekly Raid & cloud schema persistence work cleanly', () => {
  const lowOrb = computeManaReading({ xp: 20, level: 1, resumeWords: 50, gearPower: 0, bossClears: 0, classStage: 1 });
  assert.equal(lowOrb.shattered, false);
  const monarchOrb = computeManaReading({ xp: 1500, level: 61, resumeWords: 300, gearPower: 720, bossClears: 3, classStage: 4 });
  assert.equal(monarchOrb.shattered, true);
  assert.equal(monarchOrb.grade, 'UNMEASURABLE');

  assert.equal(DUNGEON_KEY_TIERS.length, 4);
  const now = Date.now();
  const curated = curateInstantDungeonJobs(
    [
      { job: { id: 'a', title: 'Old Role', date: now - 200 * 3600000, description: 'General' }, resumeMatch: 20 },
      { job: { id: 'b', title: 'Top Fresh Role', date: now - 2 * 3600000, description: '$5000/mo remote' }, resumeMatch: 45 },
    ],
    'S',
    8
  );
  assert.equal(curated[0].job.id, 'b');

  const weekKey = getPhtWeekKey(now);
  const raid = computeJejuRaidState({
    entries: [
      { status: 'Offer', appliedAt: weekKey },
      { status: 'Offer', appliedAt: weekKey },
      { status: 'Interviewing', appliedAt: weekKey },
      { status: 'Interviewing', appliedAt: weekKey },
      { status: 'Applied', appliedAt: weekKey },
      { status: 'Applied', appliedAt: weekKey },
    ],
    outreach: [{ date: weekKey }, { date: weekKey }, { date: weekKey }, { date: weekKey }, { date: weekKey }],
    bossClearsThisWeek: 2,
    nowMs: now,
  });
  // 800 + 400 + 200 + 400 + 300 = 2100 >= 2000 -> defeated (0 HP)
  assert.equal(raid.maxHp, 2000);
  assert.equal(raid.defeated, true);
  assert.equal(raid.hp, 0);

  // Cloud sanitize preserves 5-stage evolution & arsenal fields cleanly
  const cloud = sanitizeUserState({
    filters: {
      hunterProfile: {
        hunterName: 'JINWOO',
        hunterClass: 'ASSASSIN',
        classStage: 3,
        classHistory: { stage2: 'NECROMANCER', stage2Stat: 'INT', stage3: 'DEATH KNIGHT', stage3Stat: 'STR', stage3Combo: 'INT × STR' },
      },
      soloSystem: {
        ownedGearIds: ['wpn-kasaka'],
        equippedGear: { weapon: 'wpn-kasaka', armor: '', accessory: '' },
        dungeonKeys: { C: 2, B: 1, A: 0, S: 1 },
        jejuClaimedWeek: '2026-12-14',
        orbBestGrade: 'UNMEASURABLE',
      },
    },
  });
  assert.equal(cloud.filters.hunterProfile.classStage, 3);
  assert.equal(cloud.filters.hunterProfile.classHistory.stage3, 'DEATH KNIGHT');
  assert.deepEqual(cloud.filters.soloSystem.ownedGearIds, ['wpn-kasaka']);
  assert.equal(cloud.filters.soloSystem.equippedGear.weapon, 'wpn-kasaka');
  assert.equal(cloud.filters.soloSystem.dungeonKeys.S, 1);
  assert.equal(cloud.filters.soloSystem.orbBestGrade, 'UNMEASURABLE');
});

test('Find Jobs 20 upgrades: inline boolean -exclude, exact quoted phrase search, multi-currency daily pay, and scam flags', () => {
  const now = Date.UTC(2026, 11, 21);
  const sample = [
    {
      id: 'jr-1',
      title: 'Data Annotator',
      company: 'Alpha AI',
      source: 'Alpha AI',
      location: 'Remote - Philippines',
      workplace: 'remote',
      description: 'Hands-on data annotation and audio labeling at $100/day.',
      date: now - 3600000,
    },
    {
      id: 'sr-2',
      title: 'Senior Data Annotator Lead',
      company: 'Beta AI',
      source: 'Beta AI',
      location: 'Remote - Philippines',
      workplace: 'remote',
      description: 'Lead data annotation team.',
      date: now - 3600000,
    },
    {
      id: 'loose-3',
      title: 'Data Operations Specialist',
      company: 'Gamma Ops',
      source: 'Gamma Ops',
      location: 'Remote - Philippines',
      workplace: 'remote',
      description: 'General operations and annotator support.',
      date: now - 3600000,
    },
  ];

  // Exact phrase + inline -senior negation
  const filtered = selectJobs(sample, {
    keyword: '"Data Annotator" -senior',
    location: 'Philippines',
    now,
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].job.id, 'jr-1');

  // Daily USD compensation normalized to PHP/month ($100/day * 22 * 58 = 127,600)
  const dailyPay = parseCompensationPhp('Compensation: $100/day contractor rate.');
  assert.ok(dailyPay && dailyPay.phpMonthly === 127600);

  // GBP annual compensation normalized to PHP/month (£36,000/year -> 3,000 * 73 = 219,000)
  const gbpPay = parseCompensationPhp('Salary: £36,000/year remote.');
  assert.ok(gbpPay && gbpPay.phpMonthly === 219000);

  // Expanded red-flag detector catches personal Gmail recruiter & US citizenship/W-2 restriction
  const flags = analyzeJobFlags({
    title: 'Remote Assistant',
    description: 'US citizens only (W-2 only). Send your CV to recruiter.fast@gmail.com or Viber only.',
    date: now,
  }, now);
  assert.ok(flags.some(f => f.label === 'Personal email recruiter'));
  assert.ok(flags.some(f => f.label === 'US work-auth restriction'));
  assert.ok(flags.some(f => f.label === 'Messaging-only hiring'));
});

test('Find Jobs Batch 2: experience years, remote perks, language badge, hiring friction, ATS tip, snippet, and smart paste', () => {
  const sampleJob = {
    title: 'Audio Transcription Specialist (Tagalog)',
    company: 'Welo Data',
    applyUrl: 'https://boards.greenhouse.io/welodata/jobs/12345',
    description:
      'Minimum of 2 years of relevant experience in audio QA. Company-provided MacBook, internet allowance, HMO coverage, and 13th-month bonus. Record a short video introduction via Loom video.',
  };

  assert.equal(extractExperienceYears(sampleJob), '2+ yrs exp');
  assert.equal(extractLanguageBadge(sampleJob), '🇵🇭 Filipino / Tagalog');
  const perks = extractJobPerks(sampleJob);
  assert.ok(perks.includes('💻 Equipment Provided'));
  assert.ok(perks.includes('🌐 Internet / WFH Stipend'));
  assert.ok(perks.includes('🏥 HMO / Health'));
  assert.ok(perks.includes('🎁 13th Month / Bonus'));

  const friction = extractHiringFriction(sampleJob);
  assert.equal(friction?.label, '🎥 Video Intro');

  const ats = detectAtsPlatformTip(sampleJob);
  assert.equal(ats?.platform, 'Greenhouse');

  const snip = extractSearchSnippet(sampleJob.description, '"audio QA" -senior');
  assert.ok(snip && snip.match.toLowerCase() === 'audio');

  const parsed = autoParsePastedPosting('AI Data Annotator at Scale Labs\nLocation: Remote, Philippines\nhttps://jobs.lever.co/scalelabs/999\nGreat remote role.');
  assert.equal(parsed.title, 'AI Data Annotator');
  assert.equal(parsed.company, 'Scale Labs');
  assert.match(parsed.location, /Remote, Philippines/i);
  assert.equal(parsed.url, 'https://jobs.lever.co/scalelabs/999');
});

test('Find Jobs Batch 3: PH role aliases, multi-city duplicate collapse, deadline detector, and rank breakdown', () => {
  const now = Date.UTC(2026, 11, 22);
  // 1. PH acronym aliases (VA -> Virtual Assistant, CSR -> Customer Support)
  assert.ok(expandPhSearchAliases('va').includes('virtual assistant'));
  const aliasMatches = selectJobs([
    {
      id: 'va-1',
      title: 'Executive Virtual Assistant',
      company: 'Athena PH',
      source: 'Athena PH',
      location: 'Remote, Philippines',
      workplace: 'remote',
      description: 'Calendar, inbox, and executive operations.',
      date: now - 3600000,
    },
  ], { keyword: 'VA', location: 'Philippines', now });
  assert.equal(aliasMatches.length, 1);

  // 2. Multi-city duplicate collapse merges identical company + title across cities
  const collapsed = collapseMultiCityDuplicates([
    { id: 'c1', title: 'Support Specialist', company: 'Canva', location: 'Manila, Philippines', description: 'Short', date: 100 },
    { id: 'c2', title: 'Support Specialist', company: 'Canva', location: 'Cebu, Philippines', description: 'Longer detailed posting description', date: 200 },
    { id: 'c3', title: 'Support Specialist', company: 'Canva', location: 'Remote, APAC', description: 'Mid', date: 150 },
  ]);
  assert.equal(collapsed.length, 1);
  assert.equal(collapsed[0].mergedSlotCount, 3);
  assert.match(collapsed[0].location, /Manila/);
  assert.match(collapsed[0].location, /Cebu/);
  assert.equal(collapsed[0].date, 200);

  // 3. Application deadline detector
  assert.equal(
    extractApplicationDeadline({ description: 'Please apply by January 15, 2027 for priority review.' }),
    '⏳ Closes January 15, 2027'
  );
  assert.equal(
    extractApplicationDeadline({ title: 'Urgently Hiring Data Analyst', description: 'Remote PH role.' }),
    '⚡ Immediate Start'
  );

  // 4. Rank score breakdown
  const prof = resumeProfile('Data Annotator skilled in Python, SQL, audio labeling, and quality assurance.');
  const bd = explainJobFitBreakdown({
    title: 'Data Annotator (SQL)',
    description: 'Seeking Python, SQL, taxonomy, and multimodal evaluation.',
  }, prof);
  assert.ok(bd && bd.pct >= 40);
  assert.ok(bd.titleHits.includes('sql'));
});

test('Find Jobs Batch 4: PH Best Fit composite sort and inline foreign-currency PHP annotation', () => {
  const now = Date.UTC(2026, 11, 22);
  const annotated = annotateInlinePhpAmounts('Base rate is $20/hour with weekly payouts.');
  assert.match(annotated, /\$20\/hour \[~₱186k\/mo\]/);

  const ranked = selectJobs([
    {
      id: 'generic-remote',
      title: 'Customer Support Specialist',
      company: 'Global Co',
      source: 'Global Co',
      location: 'Remote, Worldwide',
      workplace: 'remote',
      description: 'Email support role.',
      date: now - 2 * 86400000,
    },
    {
      id: 'ph-explicit-paid',
      title: 'Customer Support Specialist',
      company: 'Manila Cloud',
      source: 'Manila Cloud',
      location: 'Remote, Philippines',
      workplace: 'remote',
      description: 'Philippines remote support role paying $1,200/month.',
      date: now - 3 * 86400000,
    },
  ], { location: 'Anywhere', sort: 'ph-fit', now });
  assert.equal(ranked[0].job.id, 'ph-explicit-paid');
});

test('Find Jobs Batch 5: wildcard search, voice/non-voice classifier, contractor/EOR, payout rails, hardware specs, hiring signal, tech stack, source groups, and noSenior deal-breaker', () => {
  const now = Date.UTC(2026, 11, 22);
  const aiNonVoiceJob = {
    id: 'nv-1',
    title: 'Data Annotator & LLM Evaluator',
    company: 'Scale AI',
    source: 'Scale AI',
    location: 'Remote, Philippines',
    workplace: 'remote',
    applyUrl: 'https://boards.greenhouse.io/scaleai/jobs/777',
    description:
      'Purely non-voice back-office annotation role ($18/hour, weekly payouts, paid via Wise or Payoneer). Independent contractor agreement (1099). Requirements: 16GB RAM, Intel Core i5, 50 Mbps fiber, backup power (UPS), dual monitors, and hands-on proficiency in Python, SQL, Google Sheets, Notion, and Labelbox.',
    date: now - 12 * 3600000,
  };
  const voiceSeniorJob = {
    id: 'vc-2',
    title: 'Senior Customer Support Lead',
    company: 'Alorica',
    source: 'Alorica',
    location: 'Metro Manila, Philippines',
    workplace: 'remote',
    url: 'https://remotive.com/remote-jobs/customer-support/alorica-999',
    description:
      'Handle inbound and outbound calls for tier-2 escalations. Includes SSS, PhilHealth, Pag-IBIG, 13th-month pay, and HMO on Day 1. Uses Zendesk, HubSpot, and Slack.',
    date: now - 40 * 86400000,
  };

  // 1. Prefix wildcard search (annotat*, evaluat*)
  const wildAll = selectJobs([aiNonVoiceJob, voiceSeniorJob], { keyword: 'annotat*', location: 'Philippines', now });
  assert.equal(wildAll.length, 1);
  assert.equal(wildAll[0].job.id, 'nv-1');
  const wildTitle = selectJobs([aiNonVoiceJob, voiceSeniorJob], { keyword: 'evaluat*', searchScope: 'title', location: 'Philippines', now });
  assert.equal(wildTitle.length, 1);

  // 2. Non-Voice vs Voice classifier + selectJobs voiceMode filter
  assert.equal(classifyVoiceSetup(aiNonVoiceJob).mode, 'non-voice');
  assert.equal(classifyVoiceSetup(voiceSeniorJob).mode, 'voice');
  const nonVoiceFiltered = selectJobs([aiNonVoiceJob, voiceSeniorJob], { voiceMode: 'non-voice', location: 'Philippines', now });
  assert.equal(nonVoiceFiltered.length, 1);
  assert.equal(nonVoiceFiltered[0].job.id, 'nv-1');

  // 3. Contractor vs PH Local Entity / EOR
  assert.equal(detectEmploymentArrangement(aiNonVoiceJob)?.kind, 'contractor');
  assert.equal(detectEmploymentArrangement(voiceSeniorJob)?.kind, 'eor-local');

  // 4. Payout rail & frequency detector
  const rails = extractPayoutInfo(aiNonVoiceJob);
  assert.ok(rails.includes('💸 Wise'));
  assert.ok(rails.includes('💸 Payoneer'));
  assert.ok(rails.includes('🗓 Weekly Pay'));

  // 5. WFH hardware & ISP spec extractor
  const hw = extractHardwareSpecs(aiNonVoiceJob);
  assert.ok(hw.includes('💻 16GB+ RAM'));
  assert.ok(hw.some(s => /Core i5/i.test(s)));
  assert.ok(hw.includes('🌐 50+ Mbps'));
  assert.ok(hw.includes('🔋 Backup Power / ISP'));
  assert.ok(hw.includes('🖥 Dual Monitor'));

  // 6. Hiring confidence signal
  assert.equal(computeHiringSignal(aiNonVoiceJob, now).tier, 'high');
  assert.equal(computeHiringSignal(voiceSeniorJob, now).tier, 'low');

  // 7. Tech stack extractor
  const tools = extractTechStackTools(aiNonVoiceJob);
  assert.ok(tools.includes('Python'));
  assert.ok(tools.includes('SQL'));
  assert.ok(tools.includes('Google Sheets'));
  assert.ok(tools.includes('Notion'));
  assert.ok(tools.includes('Labelbox'));

  // 8. Source category group filters
  assert.equal(matchesSourceFilter(aiNonVoiceJob, 'group:direct-ats'), true);
  assert.equal(matchesSourceFilter(aiNonVoiceJob, 'group:ai-vendors'), true);
  assert.equal(matchesSourceFilter(voiceSeniorJob, 'group:remote-boards'), true);
  const aiGroupMatches = selectJobs([aiNonVoiceJob, voiceSeniorJob], { source: 'group:ai-vendors', location: 'Philippines', now });
  assert.equal(aiGroupMatches.length, 1);
  assert.equal(aiGroupMatches[0].job.id, 'nv-1');

  // 9. No Senior / Lead / PhD deal-breaker
  assert.equal(evaluateDealBreakers(voiceSeniorJob, { noSenior: true }).include, false);
  assert.equal(evaluateDealBreakers(aiNonVoiceJob, { noSenior: true }).include, true);
});

test('Solo Leveling 24-Point UI & Animation Overdrive + ARISE/RULER toggle bindings remain intact', async () => {
  const [html, themeCss, dashCss, trackerCss, appCss] = await Promise.all([
    fs.readFile(path.join(rootDir, 'index.html'), 'utf8'),
    fs.readFile(path.join(rootDir, 'theme.css'), 'utf8'),
    fs.readFile(path.join(rootDir, 'dashboard.css'), 'utf8'),
    fs.readFile(path.join(rootDir, 'tracker.css'), 'utf8'),
    fs.readFile(path.join(rootDir, 'application.css'), 'utf8'),
  ]);

  assert.ok(html.includes('id="sl-abyss-mist"'));
  assert.ok(html.includes('class="sl-arise-toggle"'));
  assert.match(html, />ARISE</);
  assert.match(html, />RULER</);
  assert.match(themeCss, /\[data-fx="balanced"\]\s+#mana-canvas/);
  assert.match(dashCss, /@keyframes\s+slAbyssMistDrift/);
  assert.match(dashCss, /@keyframes\s+slSRankBreath/);
  assert.match(dashCss, /\.is-cascade-in/);
  assert.match(trackerCss, /@keyframes\s+slLiquidManaFlow/);
  assert.match(trackerCss, /\.is-penalty-active/);
  assert.match(trackerCss, /\.tracker-col\.is-drop-target/);
  assert.match(appCss, /@keyframes\s+slForgeTransmuteBeam/);
});

test('Zero Temporal Dead Zone (TDZ) pre-declaration or post-initializer state declarations across all frontend JS modules', async () => {
  const entries = await fs.readdir(rootDir);
  const jsFiles = entries.filter(f => f.endsWith('.js'));
  const violations = [];

  for (const file of jsFiles) {
    const src = await fs.readFile(path.join(rootDir, file), 'utf8');
    const lines = src.split(/\r?\n/);
    const topVars = new Map();
    lines.forEach((l, idx) => {
      const m = l.match(/^(?:let|const)\s+([A-Za-z_$][\w$]*)/);
      if (m) topVars.set(m[1], idx + 1);
    });
    for (const [name, declLine] of topVars.entries()) {
      const re = new RegExp(`\\b${name}\\b`);
      for (let i = 0; i < declLine - 1; i++) {
        const clean = lines[i].replace(/\/\/.*$/, '');
        if (/^\s*import\b/.test(clean)) continue;
        if (re.test(clean)) {
          violations.push(`${file}: "${name}" declared at L${declLine} but referenced earlier at L${i + 1}`);
          break;
        }
      }
    }
    if (file === 'dashboard.js') {
      const initIdx = lines.findIndex(l => l.startsWith('findJobsTools = initFindJobsTools({'));
      assert.ok(initIdx > 0, 'Expected findJobsTools initializer anchor in dashboard.js');
      for (let i = initIdx + 1; i < lines.length; i++) {
        const m = lines[i].match(/^(?:let|const)\s+([A-Za-z_$][\w$]*)/);
        if (m) {
          violations.push(`dashboard.js: "${m[1]}" declared at L${i + 1} after initializers start at L${initIdx + 1} (indirect TDZ hazard via hoisted functions)`);
        }
      }
    }
  }
  assert.deepEqual(violations, [], `TDZ violations detected:\n${violations.join('\n')}`);
});

test('Real V8 ES module cold boot, warm cache boot, and UI control interactions execute with zero runtime errors', async () => {
  const { spawnSync } = await import('node:child_process');
  const bootScript = `
    async function runBoot(warm) {
      const storage = new Map();
      if (warm) {
        storage.set('gatework-awakened-intro-v1', '1');
        storage.set('job-radar-ph-jobs-cache', JSON.stringify({
          savedAt: Date.now(),
          jobs: [{
            id: 'boot-s-1',
            title: 'AI Data Annotator (Non-Voice Remote Philippines)',
            company: 'Scale AI',
            location: 'Remote - Philippines',
            source: 'Scale AI',
            url: 'https://scale.com/careers/1',
            applyUrl: 'https://scale.com/careers/1',
            publishedAt: new Date().toISOString(),
            date: Date.now() - 1800000,
            pay: '$25/hr',
            description: 'Remote work from home in the Philippines. Data annotation, QA, async hours. Wise USD weekly.',
          }],
        }));
        storage.set('job-radar-ph-resume', JSON.stringify('Data Annotator in Quezon City Philippines with 3 years experience in AI annotation, QA, Python, evaluation.'));
        storage.set('job-radar-ph-saved-searches', JSON.stringify([{ label: 'AI Remote PH', role: 'Annotator', location: 'Philippines', workMode: 'remote', days: '30' }]));
      }
      const makeClassList = () => {
        const set = new Set();
        return {
          add: (...c) => c.forEach(x => set.add(x)),
          remove: (...c) => c.forEach(x => set.delete(x)),
          toggle: (c, f) => {
            if (f === undefined) { if (set.has(c)) { set.delete(c); return false; } set.add(c); return true; }
            if (f) set.add(c); else set.delete(c); return Boolean(f);
          },
          contains: c => set.has(c),
        };
      };
      const makeStyle = () => {
        const props = new Map();
        return new Proxy({
          setProperty: (k, v) => props.set(k, String(v)),
          getPropertyValue: k => props.get(k) || '',
          removeProperty: k => props.delete(k),
        }, {
          get: (t, p) => (p in t ? t[p] : (props.get(p) || '')),
          set: (_t, p, v) => { props.set(p, String(v)); return true; },
        });
      };
      const elementsById = new Map();
      function makeEl(tag = 'div', id = '') {
        const listeners = new Map();
        const children = [];
        const attrs = new Map();
        const el = {
          tagName: String(tag).toUpperCase(), id, value: '', checked: false, disabled: false, hidden: false, open: false,
          textContent: '', innerHTML: '', dataset: {}, style: makeStyle(), classList: makeClassList(), className: '',
          children, childNodes: children,
          options: [{ value: 'all', text: 'All' }, { value: '0', text: 'Any time' }],
          selectedOptions: [{ value: '0', text: 'Any time' }],
          files: [], parentElement: null, parentNode: null, firstElementChild: null,
          scrollTop: 0, scrollHeight: 600, clientHeight: 400, offsetWidth: 300, offsetHeight: 200, width: 300, height: 300,
          addEventListener(type, fn) { if (!listeners.has(type)) listeners.set(type, []); listeners.get(type).push(fn); },
          removeEventListener() {},
          dispatchEvent(ev) { for (const fn of listeners.get(ev?.type) || []) fn(ev); return true; },
          append(...nodes) { for (const n of nodes) if (n && typeof n === 'object') { n.parentElement = el; n.parentNode = el; children.push(n); } el.firstElementChild = children[0] || null; },
          appendChild(n) { el.append(n); return n; },
          prepend(...nodes) { children.unshift(...nodes.filter(n => n && typeof n === 'object')); el.firstElementChild = children[0] || null; },
          replaceChildren(...nodes) { children.length = 0; el.append(...nodes); },
          before() {}, after() {}, replaceWith() {}, remove() {},
          removeChild(n) { const idx = children.indexOf(n); if (idx >= 0) children.splice(idx, 1); return n; },
          insertBefore(n) { children.push(n); return n; },
          setAttribute(k, v) { attrs.set(k, String(v)); if (k === 'id') el.id = String(v); },
          getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
          removeAttribute(k) { attrs.delete(k); },
          hasAttribute(k) { return attrs.has(k); },
          toggleAttribute(k, f) { if (f === false) attrs.delete(k); else attrs.set(k, ''); },
          querySelector() { return makeEl('div'); },
          querySelectorAll() { return []; },
          closest() { return null; }, matches() { return false; }, contains() { return false; },
          focus() {}, blur() {},
          click() { el.dispatchEvent({ type: 'click', target: el, currentTarget: el, preventDefault() {}, stopPropagation() {} }); },
          showModal() { el.open = true; }, show() { el.open = true; }, close() { el.open = false; },
          scrollIntoView() {}, scrollTo() {}, setPointerCapture() {}, releasePointerCapture() {},
          getBoundingClientRect() { return { left: 10, top: 10, width: 120, height: 36, right: 130, bottom: 46 }; },
          getContext() {
            return new Proxy({}, {
              get: (_t, p) => (p === 'createRadialGradient' || p === 'createLinearGradient')
                ? () => ({ addColorStop() {} })
                : (p === 'measureText' ? () => ({ width: 40 }) : () => {}),
              set: () => true,
            });
          },
          cloneNode() { return makeEl(tag, id); },
        };
        return el;
      }
      globalThis.Option = function(text = '', value = '') { const o = makeEl('option'); o.textContent = String(text); o.text = String(text); o.value = String(value); return o; };
      globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
      globalThis.localStorage = {
        getItem: k => (storage.has(k) ? storage.get(k) : null),
        setItem: (k, v) => storage.set(k, String(v)),
        removeItem: k => storage.delete(k),
        clear: () => storage.clear(),
      };
      globalThis.sessionStorage = globalThis.localStorage;
      const docEl = makeEl('html'); docEl.dataset.theme = 'dark';
      const bodyEl = makeEl('body');
      const winListeners = new Map();
      globalThis.addEventListener = (type, fn) => { if (!winListeners.has(type)) winListeners.set(type, []); winListeners.get(type).push(fn); };
      globalThis.removeEventListener = () => {};
      globalThis.dispatchEvent = ev => { for (const fn of winListeners.get(ev?.type) || []) fn(ev); return true; };
      globalThis.document = {
        documentElement: docEl, body: bodyEl, head: makeEl('head'), activeElement: bodyEl, visibilityState: 'visible', hidden: false, title: 'GATEWORK',
        getElementById(id) { if (!elementsById.has(id)) elementsById.set(id, makeEl('div', id)); return elementsById.get(id); },
        createElement: tag => makeEl(tag), createElementNS: (_ns, tag) => makeEl(tag), createDocumentFragment: () => makeEl('fragment'),
        createTextNode: txt => ({ nodeType: 3, textContent: String(txt) }),
        querySelector: () => makeEl('div'), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {},
      };
      globalThis.window = globalThis;
      globalThis.HTMLElement = class {}; globalThis.HTMLInputElement = class {}; globalThis.HTMLTextAreaElement = class {}; globalThis.HTMLSelectElement = class {};
      globalThis.Element = class {}; globalThis.Node = class {};
      globalThis.CustomEvent = class { constructor(type, init) { this.type = type; this.detail = init?.detail; } };
      globalThis.Event = class { constructor(type) { this.type = type; } };
      globalThis.MutationObserver = class { observe() {} disconnect() {} };
      globalThis.ResizeObserver = class { observe() {} disconnect() {} };
      globalThis.IntersectionObserver = class { observe() {} disconnect() {} };
      try { Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText: async () => {} }, userAgent: 'node-test', maxTouchPoints: 0 }, configurable: true }); } catch {}
      globalThis.location = { hash: '', href: 'https://gatework-app.vercel.app/', origin: 'https://gatework-app.vercel.app', pathname: '/', search: '' };
      globalThis.history = { replaceState() {}, pushState() {} };
      globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
      let rafCb = null;
      globalThis.requestAnimationFrame = cb => { rafCb = cb; return 1; };
      globalThis.cancelAnimationFrame = () => {};
      const jsonHeaders = { get: k => (String(k).toLowerCase() === 'content-type' ? 'application/json' : '') };
      globalThis.fetch = async url => {
        const u = String(url);
        if (u.includes('/api/auth')) {
          return {
            ok: true, status: 200, headers: jsonHeaders,
            json: async () => ({
              ok: true, configured: { db: true, email: true },
              authenticated: Boolean(warm),
              user: warm ? { id: 'usr_admin_edison', email: 'edison@gmail.com', displayName: 'Edison', isAdmin: true } : null,
            }),
            text: async () => '',
          };
        }
        if (u.includes('/api/admin')) {
          return {
            ok: true, status: 200, headers: jsonHeaders,
            json: async () => ({
              ok: true,
              summary: { totalUsers: 1, active24h: 1, active7d: 1, totalApplications: 1, totalApplied: 1, totalInterviews: 0, totalOffers: 0, usersWithResume: 1, evolvedCount: 0, mythicCount: 0, classBreakdown: { ASSASSIN: 1 } },
              users: [{ id: 'usr_admin_edison', publicHunterId: '7F3A9', email: 'edison@gmail.com', displayName: 'Edison', isAdmin: true, hunterName: 'EDISON', hunterClass: 'ASSASSIN', baseClass: 'ASSASSIN', level: 3, rankGrade: 'E', xp: 240, applicationsCount: 1, stageCounts: { Applied: 1 }, hasResume: true, resumeChars: 300, activeSessions: 1 }],
            }),
            text: async () => '',
          };
        }
        if (u.includes('/api/leaderboard')) {
          return {
            ok: true, status: 200, headers: jsonHeaders,
            json: async () => ({
              ok: true, configured: true, totalHunters: 2, currentUserRank: 1, currentUserHunterId: '7F3A9',
              rankings: [
                { rank: 1, isSelf: true, publicHunterId: '7F3A9', callsign: 'EDISON', hunterClass: 'ASSASSIN', crest: '🗡', level: 3, rankGrade: 'E', xp: 240 },
                { rank: 2, isSelf: false, publicHunterId: '9C4B2', callsign: 'EDISON', hunterClass: 'MAGE', crest: '🔮', level: 2, rankGrade: 'E', xp: 120 },
              ],
            }),
            text: async () => '',
          };
        }
        return { ok: true, status: 200, headers: jsonHeaders, json: async () => ({ ok: true, jobs: [], feeds: [], user: null }), text: async () => '' };
      };
      globalThis.Notification = { permission: 'default', requestPermission: async () => 'denied' };
      globalThis.Worker = undefined; globalThis.scrollTo = () => {}; globalThis.innerWidth = 1440; globalThis.innerHeight = 900; globalThis.devicePixelRatio = 1;

      await import('./theme.js?t=' + (warm ? 'w' : 'c'));
      await import('./dashboard.js?t=' + (warm ? 'w' : 'c'));
      await new Promise(r => setTimeout(r, 60));
      for (const id of ['theme-toggle', 'sl-fx-toggle', 'sl-arise-btn', 'sl-orb-btn', 'sl-orb-measure-btn', 'sl-skills-btn', 'sl-gear-btn', 'sl-vaultkeys-btn', 'sl-shop-btn', 'sl-ranks-btn', 'sl-titles-btn', 'sl-tower-btn', 'sl-anvil-btn', 'sl-patrol-btn', 'sl-diagnostics-btn', 'fj-triage-btn', 'sl-console-btn', 'paste-job', 'feed-health-btn']) {
        elementsById.get(id)?.click();
      }
      if (rafCb) rafCb(performance.now() + 2500);
      if (warm) {
        if (!elementsById.get('sl-leaderboard-dialog')?.open) throw new Error('Expected #sl-ranks-btn to open #sl-leaderboard-dialog');
        if (!elementsById.get('sl-vaultkeys-dialog')?.open) throw new Error('Expected #sl-vaultkeys-btn to open #sl-vaultkeys-dialog');
        elementsById.get('save-current-job')?.click();
        elementsById.get('save-current-job')?.click();
        elementsById.get('clear-role')?.click();
        elementsById.get('sl-admin-btn')?.click();
        if (!elementsById.get('sl-admin-dialog')?.open) throw new Error('Expected #sl-admin-btn to open #sl-admin-dialog for signed-in admin');
        elementsById.get('sl-admin-tab-sandbox')?.click();
        elementsById.get('sl-sandbox-xp-apply')?.click();
      }
    }
    await runBoot(false);
    await runBoot(true);
    process.exit(0);
  `;
  const res = spawnSync(process.execPath, ['--input-type=module', '-e', bootScript], {
    cwd: rootDir,
    encoding: 'utf8',
    timeout: 15000,
  });
  assert.equal(res.status, 0, `V8 dashboard boot failed (exit ${res.status}):\n${res.stderr || res.stdout}`);
});

test('Rankings disambiguates duplicate Hunter names with deterministic #ID tags and Admin button lives exclusively on topbar', async () => {
  const { GET: lbGet } = await import('../api/leaderboard.js');
  const { formatPublicHunterId } = await import('../gamify.js');
  const html = await fs.readFile(path.join(rootDir, 'index.html'), 'utf8');

  assert.ok(!html.includes('id="account-open-admin"'), 'Admin control button should be removed from Account modal');
  assert.ok(html.includes('id="sl-admin-btn"'), 'Topbar Admin button #sl-admin-btn must remain present');

  const idA = formatPublicHunterId('usr_alpha_1');
  const idB = formatPublicHunterId('usr_beta_2');
  assert.equal(idA.length, 5);
  assert.equal(idB.length, 5);
  assert.notEqual(idA, idB);
  assert.equal(idA, formatPublicHunterId('usr_alpha_1'));

  const mockSql = async strings => {
    const q = strings.join(' ');
    if (q.includes('FROM jr_users')) {
      return [
        {
          id: 'usr_alpha_1',
          display_name: 'Edison',
          last_login_at: new Date().toISOString(),
          applications: [{ job: { id: 'j1', title: 'Annotator' }, status: 'Applied' }],
          filters: { hunterProfile: { hunterName: 'EDISON', hunterClass: 'ASSASSIN' } },
        },
        {
          id: 'usr_beta_2',
          display_name: 'Edison',
          last_login_at: new Date().toISOString(),
          applications: [],
          filters: { hunterProfile: { hunterName: 'EDISON', hunterClass: 'MAGE' } },
        },
      ];
    }
    return [];
  };

  const resp = await lbGet(new Request('https://gatework-app.vercel.app/api/leaderboard'), { sqlClient: mockSql });
  assert.equal(resp.status, 200);
  const data = await resp.json();
  assert.equal(data.rankings.length, 2);
  assert.equal(data.rankings[0].callsign, 'EDISON');
  assert.equal(data.rankings[1].callsign, 'EDISON');
  assert.equal(data.rankings[0].publicHunterId, idA);
  assert.equal(data.rankings[1].publicHunterId, idB);
  assert.notEqual(data.rankings[0].publicHunterId, data.rankings[1].publicHunterId);
});

test('Level & Bonus XP persist across cloud merges and compute identical Level on Leaderboard + Guild Rankings', async () => {
  const { GET: lbGet } = await import('../api/leaderboard.js');
  const { xpToLevel } = await import('../gamify.js');

  // 1. mergeUserState never lets stale cloud bonusXp overwrite higher local bonusXp
  const merged = mergeUserState(
    {
      filters: {
        hunterProfile: { hunterName: 'EDISON', nameLocked: true, hunterClass: 'SHADOW MONARCH', classLocked: true, hunterGuild: 'AHJIN' },
        soloSystem: { bonusXp: 120, bonusGold: 40, equippedTitle: 'Wolf Slayer', guildCrest: '🐉', guildMotto: 'Arise' },
      },
    },
    {
      filters: {
        soloSystem: { bonusXp: 5880, bonusGold: 500, towerClaimedFloor: 40, gearEnhancements: { 'wpn-kamish': 3 }, weaponRunes: { 'wpn-kamish': 'haste' } },
      },
    }
  );
  assert.equal(merged.filters.soloSystem.bonusXp, 5880);
  assert.equal(merged.filters.soloSystem.bonusGold, 500);
  assert.equal(merged.filters.soloSystem.towerClaimedFloor, 40);
  assert.equal(merged.filters.soloSystem.gearEnhancements['wpn-kamish'], 3);
  assert.equal(merged.filters.soloSystem.weaponRunes['wpn-kamish'], 'haste');

  // 2. Leaderboard computes exact Level including bonusXp, streak, gear, anvil, title & aggregates Guild Rankings
  const mockSql = async strings => {
    const q = strings.join(' ');
    if (q.includes('FROM jr_users')) {
      return [
        {
          id: 'usr_edison_admin',
          display_name: 'Edison',
          last_login_at: new Date().toISOString(),
          applications: [{ job: { id: 'j1', title: 'AI Evaluator' }, status: 'Applied', appliedAt: '2026-12-22' }],
          filters: {
            hunterProfile: { hunterName: 'EDISON', hunterClass: 'SHADOW MONARCH', hunterGuild: 'AHJIN', mythicAscended: true },
            soloSystem: {
              bonusXp: 5880,
              equippedGear: { weapon: 'wpn-kamish' },
              gearEnhancements: { 'wpn-kamish': 2 },
              weaponRunes: { 'wpn-kamish': 'haste' },
              equippedTitle: 'Wolf Slayer',
              guildCrest: '🐉',
              guildMotto: 'Solo We Raid',
            },
          },
        },
      ];
    }
    return [];
  };

  const resp = await lbGet(new Request('https://gatework-app.vercel.app/api/leaderboard'), { sqlClient: mockSql });
  assert.equal(resp.status, 200);
  const body = await resp.json();
  assert.equal(body.rankings.length, 1);
  assert.ok(body.rankings[0].xp > 5880, 'Leaderboard XP must reflect bonusXp + gear/anvil/title multipliers');
  assert.equal(body.rankings[0].level, xpToLevel(body.rankings[0].xp));
  assert.ok(body.rankings[0].level >= 50, 'LV.50+ bonusXp must reflect as LV.50+ on Leaderboard');
  assert.equal(body.rankings[0].equippedTitle, 'Wolf Slayer');
  assert.equal(body.guildRankings.length, 1);
  assert.equal(body.guildRankings[0].name, 'AHJIN');
  assert.equal(body.guildRankings[0].crest, '🐉');
  assert.equal(body.guildRankings[0].motto, 'Solo We Raid');
});

test('105-Upgrade Suite: Portals X-Ray, Recon Signals, PH Offer Calc, Pipeline CRM, Forge Q&A & Hunter Endgame', async () => {
  const { ATS_XRAY_SITES, buildAtsXrayUrl, countCuratedPortals } = await import('../boards.js');
  const { computePhtShiftWindow, detectSecretCodeWord, estimateApplyEffort, matchesPhHybridHub, selectJobs: selectCoreJobs } = await import('../jobs.js');
  const { analyzePipelineAnalytics, computePhOfferComparison } = await import('../ph-comp-engine.js');
  const {
    HUNTER_TITLES,
    computeAnvilBonuses,
    computeDemonCastleProgress,
    evaluateHunterTitles,
    transmuteDungeonKeys,
  } = await import('../hunter-endgame.js');

  // Track 1: 49 Portals + 11-ATS Google X-Ray Builder + LinkedIn Hiring Posts X-Ray
  assert.ok(countCuratedPortals() >= 45);
  assert.equal(ATS_XRAY_SITES.length, 11);
  const xrayUrl = buildAtsXrayUrl({ atsIds: ['greenhouse'], keyword: 'Data Annotator', phOnly: true, recency: 'w' });
  assert.match(xrayUrl, /boards\.greenhouse\.io/);
  assert.match(xrayUrl, /tbs=qdr%3Aw/);
  assert.match(buildAtsXrayUrl({ keyword: 'RLHF', linkedinPosts: true }), /linkedin\.com%2Fposts/);

  // Track 2 & 3: /regex/ search, PH Hybrid Hub, Secret Code-Word, Apply Effort, 24h PHT Shift Window
  const sampleJobs = [
    { id: '1', title: 'RLHF Evaluator', company: 'Scale', location: 'BGC, Taguig, Philippines', url: 'https://acme.myworkdayjobs.com/job/1', description: 'Include the word PINEAPPLE in your cover letter. EST hours (9am-5pm EST).', date: Date.now() },
    { id: '2', title: 'Backend Rust Engineer', company: 'Linear', location: 'Remote, APAC', url: 'https://jobs.ashbyhq.com/linear/2', description: 'Async flexible hours. Apply on Ashby.', date: Date.now() },
  ];
  assert.equal(detectSecretCodeWord(sampleJobs[0])?.codeWord, 'PINEAPPLE');
  assert.equal(matchesPhHybridHub(sampleJobs[0], 'bgc'), true);
  assert.equal(matchesPhHybridHub(sampleJobs[1], 'bgc'), false);
  const regexHits = selectCoreJobs(sampleJobs, { keyword: '/\\b(rust|rlhf)\\b/i', location: 'Anywhere' });
  assert.equal(regexHits.length, 2);
  const hubHits = selectCoreJobs(sampleJobs, { keyword: '', location: 'Anywhere', phHub: 'bgc' });
  assert.equal(hubHits.length, 1);
  assert.ok(estimateApplyEffort(sampleJobs[0]).minutes >= 10);
  const phtWin = computePhtShiftWindow(sampleJobs[0]);
  assert.equal(phtWin.mode, 'us-east');
  assert.equal(phtWin.sleepSafe, false);

  // Track 4 & 5: PH Offer & Net Take-Home Comparator + Pipeline Funnel Analytics
  const compContractor = computePhOfferComparison({
    mode: 'contractor',
    amount: 1800,
    currency: 'USD',
    period: 'monthly',
    taxRegime: '8pct',
    fxRail: 'wise',
  });
  const compEntity = computePhOfferComparison({
    mode: 'ph_entity',
    amount: 75000,
    currency: 'PHP',
    period: 'monthly',
    hmoMonthlyValuePhp: 3500,
    wfhOverheadPhp: 0,
  });
  assert.ok(compContractor.cashTakeHomePhp > 0);
  assert.ok(compEntity.effectiveTotalValuePhp > compEntity.cashTakeHomePhp);
  const funnel = analyzePipelineAnalytics([
    { job: { id: 'a', title: 'QA', company: 'RWS', source: 'Greenhouse', resumeProfileUsed: 'AI Profile' }, status: 'Applied', appliedAt: '2026-11-01' },
    { job: { id: 'b', title: 'Trainer', company: 'Scale', source: 'Greenhouse', resumeProfileUsed: 'AI Profile' }, status: 'Interviewing', appliedAt: '2026-12-20' },
  ], Date.parse('2026-12-25T00:00:00Z'));
  assert.equal(funnel.ghosted.length, 1);
  assert.equal(funnel.resumeAb[0].name, 'AI Profile');

  // Track 6: Application Forge ATS Q&A + 3-Step Outreach + Secret Code-Word Auto-Embed
  const appDraft = buildApplication(
    'Edison Gaudicos\nedison@example.com\nhttps://ejg-portfolio.vercel.app\nSummary\n• Reviewed 12,000+ AI prompts with 99% QA precision.',
    sampleJobs[0],
    { tone: 'balanced' }
  );
  assert.match(appDraft.cover, /PINEAPPLE/);
  assert.match(appDraft.qa, /WHY ARE YOU A STRONG FIT FOR THIS ROLE/i);
  assert.match(appDraft.followup, /STEP 2 \(DAY 4\)/i);

  // Track 8: 25 Hunter Titles, Demon Castle 100F Tower, Blacksmith Anvil & Key Alchemy
  assert.equal(HUNTER_TITLES.length, 25);
  const titles = evaluateHunterTitles({ level: 55, hasResume: true, totalEntries: 10, appliedTotal: 10, outreachCount: 2, guildName: 'AHJIN', bossClears: 2, interviewsTotal: 1, offersTotal: 1 });
  assert.ok(titles.filter(t => t.unlocked).length >= 10);
  const tower = computeDemonCastleProgress({ level: 55, hasResume: true, appliedTotal: 10, offersTotal: 1 }, 20);
  assert.equal(tower.highestCleared, 100);
  assert.ok(tower.floors.some(f => f.floor === 100 && f.claimable));
  const anvil = computeAnvilBonuses(
    { gearEnhancements: { 'wpn-kamish': 4 }, weaponRunes: { 'wpn-kamish': 'precision' } },
    { weapon: 'wpn-kamish' }
  );
  assert.equal(anvil.xpBonusPct, 4 * 2 + 3);
  assert.equal(anvil.powerScore, 4 * 45 + 85);
  const transmuted = transmuteDungeonKeys({ C: 4, B: 0, A: 0, S: 0 }, 'C');
  assert.equal(transmuted.ok, true);
  assert.deepEqual(transmuted.keys, { C: 1, B: 1, A: 0, S: 0 });
});

test('Live Audit Regression Suite: stipend salary exclusion, contact-header STAR filter, sequential Tower climb & unsave API', async () => {
  const { extractCompensation, selectJobs: selectCoreJobs } = await import('../jobs.js');
  const { buildInterviewPrep } = await import('../prep.js');
  const { computeDemonCastleProgress } = await import('../hunter-endgame.js');
  const { initTracker } = await import('../tracker.js');

  // 1. Stipends ($100/month internet stipend, $200 learning budget) & bogus "USD 70 / year" are excluded
  assert.equal(extractCompensation('Perks: $100/month home office & internet stipend provided.'), '');
  assert.equal(extractCompensation('Receive a $200 equipment allowance upon onboarding.'), '');
  assert.equal(extractCompensation('Rate: USD 70 - 100 / year'), '');
  assert.equal(extractCompensation('Compensation: $25/hour USD remote contract.'), '$25/hour');

  // 2. Regex query with OR / hyphen inside /.../i is preserved without mangling
  const rxJobs = [
    { id: 'r1', title: 'Senior Manager, Engineering', company: 'Acme', location: 'Anywhere', description: 'Lead team', date: Date.now() },
    { id: 'r2', title: 'Non-Voice Data Annotator', company: 'Welo', location: 'Anywhere', description: 'QA rubric', date: Date.now() },
  ];
  const rxRes = selectCoreJobs(rxJobs, { keyword: '/non-voice|annotat/i', location: 'Anywhere' });
  assert.equal(rxRes.length, 1);
  assert.equal(rxRes[0].job.id, 'r2');

  // 3. Mock Boss STAR prompt skips applicant contact/address header and selects work bullet
  const sampleResume = [
    'Edison Gaudicos',
    '123 Commonwealth Ave, Quezon City, Philippines · +63 917 123 4567 · edison@gmail.com',
    'SUMMARY',
    '• Audited 15,000+ RLHF annotation tasks with 99.1% QA rubric precision across distributed teams.',
  ].join('\n');
  const prepQs = buildInterviewPrep({ title: 'AI QA Evaluator', company: 'Scale', description: 'QA rubric annotation' }, sampleResume);
  assert.ok(!prepQs[0].tip.includes('edison@gmail.com'), 'STAR tip must not pull email/contact header');
  assert.match(prepQs[0].tip, /15,000\+ RLHF annotation tasks/);

  // 4. Demon Castle Tower climbs sequentially (LV.1 Hunter with 1 interview but 0 outreach stops at Floor 20, not Floor 85)
  const lv1Tower = computeDemonCastleProgress({ level: 1, hasResume: true, totalEntries: 2, appliedTotal: 1, outreachCount: 0, interviewsTotal: 1 }, 0);
  assert.equal(lv1Tower.highestCleared, 20);

  // 5. tracker.unsave cleanly removes Saved entries and refuses to delete Applied entries
  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  const makeStub = () => {
    const children = [];
    return {
      children,
      style: { setProperty() {}, removeProperty() {} },
      dataset: {},
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      append(...n) { children.push(...n); },
      replaceChildren(...n) { children.length = 0; children.push(...n); },
      addEventListener() {},
      setAttribute() {},
      querySelector: () => makeStub(),
      querySelectorAll: () => [],
    };
  };
  globalThis.window = { addEventListener() {}, removeEventListener() {} };
  globalThis.document = {
    body: makeStub(),
    getElementById: () => makeStub(),
    createElement: () => makeStub(),
    createElementNS: () => makeStub(),
    createTextNode: t => ({ textContent: t }),
    documentElement: { dataset: {}, classList: { toggle() {}, add() {}, remove() {}, contains: () => false } },
  };
  try {
    const t = initTracker({ container: makeStub() });
    const sampleJob = { id: 'unsave-test-1', title: 'QA Tester', company: 'Acme', url: 'https://acme.com/1' };
    assert.equal(t.save(sampleJob), true);
    assert.equal(t.isSaved(sampleJob), true);
    assert.equal(t.unsave(sampleJob), true);
    assert.equal(t.isSaved(sampleJob), false);
  } finally {
    globalThis.document = prevDoc;
    globalThis.window = prevWin;
  }
});

test('Solo Leveling System Dialogs & Forms: zero native browser confirm/alert/prompt calls and novalidate forms', async () => {
  const entries = await fs.readdir(rootDir, { withFileTypes: true });
  const jsFiles = entries.filter(e => e.isFile() && e.name.endsWith('.js')).map(e => e.name);
  assert.ok(jsFiles.length >= 15);

  for (const file of jsFiles) {
    const src = await fs.readFile(path.join(rootDir, file), 'utf8');
    // Strip comments before checking for native window.confirm / window.prompt / window.alert calls
    const noComments = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(
      noComments,
      /\b(?:window|globalThis)\s*\.\s*(?:confirm|prompt|alert)\s*\(/,
      `${file} must use Solo Leveling slConfirm/slPrompt/slAlert instead of native window dialogs`
    );
    assert.doesNotMatch(
      noComments,
      /(?<![.\w$])(?:confirm|prompt|alert)\s*\((?!s\))/,
      `${file} must not call bare native confirm/prompt/alert`
    );
  }

  const indexHtml = await fs.readFile(path.join(rootDir, 'index.html'), 'utf8');
  const formTags = indexHtml.match(/<form\b[^>]*>/gi) || [];
  assert.ok(formTags.length >= 6);
  for (const tag of formTags) {
    assert.match(tag, /\bnovalidate\b/i, `Every <form> in index.html must carry novalidate so Solo Leveling HUD handles validation: ${tag}`);
  }
  // Ensure Awakening Callsign & System Prompt inputs use type="search" outside payment/name autofill heuristics
  assert.match(indexHtml, /id="sl-intro-callsign"[^>]*type="search"/);
  assert.doesNotMatch(indexHtml, /id="sl-intro-name-input"/);
  assert.match(indexHtml, /id="sl-sys-input"[^>]*type="search"/);
});

test('Custom Solo Leveling 502-Asset System: 28 hero artworks, 246 unique 5-stage evolution crests, 64 arsenal cards, 32 medallions & 100% inline vector coverage', async () => {
  const vis = await import('../gatework-visuals.js');
  const { BASE_CLASSES, getStage3Branches, RANKS, STAGE2_CLASSES, STAGE4_MONARCHS, STAGE5_MYTHICS } = await import('../gamify.js');
  const { ACTIVE_SKILLS, DUNGEON_KEY_TIERS, GEAR_CATALOG } = await import('../hunter-arsenal.js');
  const { SHOP_ITEMS } = await import('../solo-system.js');
  const { cycleVoiceMode, DEMON_CASTLE_FLOORS, getVoiceMode, HUNTER_TITLES, setVoiceMode, toJapaneseIsekaiSpeech, WEAPON_RUNES } = await import('../hunter-endgame.js');

  // Verify 12-Tier Awakening Ladder uses full-color 48x48 multi-gradient medallions & Dual EN/JP Voice works
  assert.equal(RANKS.length, 12);
  for (const r of RANKS) {
    assert.match(r.icon, /viewBox="0 0 48 48"/, `Rank ${r.grade} must render a bespoke 48x48 gradient medallion`);
    assert.match(r.icon, /radialGradient/);
  }
  assert.equal(setVoiceMode('off'), 'off');
  assert.equal(cycleVoiceMode(), 'en');
  assert.equal(cycleVoiceMode(), 'jp');
  assert.equal(getVoiceMode(), 'jp');
  assert.match(toJapaneseIsekaiSpeech('ARISE SHADOW EXTRACTED').ja, /アライズ/);
  assert.equal(cycleVoiceMode(), 'off');

  // 1) Verify every hero illustration file (Class, Stage 1..5 Evolution, Gear, Skill, Boss & Shop) exists on disk
  const stageUrls = Object.values(vis.STAGE_CLASS_HERO_ART).flatMap(m => Object.values(m));
  for (const relUrl of [...Object.values(vis.CLASS_HERO_ART), ...stageUrls, ...Object.values(vis.ITEM_HERO_ART)]) {
    const abs = path.join(rootDir, relUrl.replace(/^\.\//, ''));
    const st = await fs.stat(abs);
    assert.ok(st.size > 1000, `Expected non-empty hero illustration at ${relUrl}`);
  }

  // 2) Verify all 246 classes (6 Base + 30 Stage 2 + 150 Stage 3 Combos + 30 Stage 4 Monarchs + 30 Stage 5 Mythics) produce 246 distinct SVGs
  const renderedNormalizedSvgs = new Set();
  let totalClasses = 0;
  const norm = svg => svg.replace(/id="(?:bg|fg)-[^"]+"/g, 'id="g"').replace(/url\(#(?:bg|fg)-[^)]+\)/g, 'url(#g)');
  for (const base of BASE_CLASSES) {
    totalClasses++;
    renderedNormalizedSvgs.add(norm(vis.resolveClassEmblemSvg(base)));
    for (const s2 of STAGE2_CLASSES[base]) {
      totalClasses++;
      renderedNormalizedSvgs.add(norm(vis.resolveClassEmblemSvg(s2.name)));
      for (const s3 of getStage3Branches(base, s2.stat)) {
        totalClasses++;
        renderedNormalizedSvgs.add(norm(vis.resolveClassEmblemSvg(s3.name)));
      }
    }
    for (const s4 of STAGE4_MONARCHS[base]) {
      totalClasses++;
      renderedNormalizedSvgs.add(norm(vis.resolveClassEmblemSvg(s4.name)));
    }
    for (const s5 of STAGE5_MYTHICS[base]) {
      totalClasses++;
      renderedNormalizedSvgs.add(norm(vis.resolveClassEmblemSvg(s5.name)));
    }
  }
  assert.equal(totalClasses, 246);
  assert.equal(renderedNormalizedSvgs.size, 246, 'Every one of the 246 classes across 5 stages must render a visually unique SVG emblem');

  // 3) Verify 100% of Gear (all 27 JPGs!), Skills (all 21 JPGs!), Shop, Keys, Runes, Bosses, Titles & Shadow Commanders resolve custom art
  for (const g of GEAR_CATALOG) assert.match(vis.renderItemArtHtml(g.id), /<img\b.*\.jpg"/);
  for (const sk of ACTIVE_SKILLS) assert.match(vis.renderItemArtHtml(sk.id), /<img\b.*\.jpg"/);
  for (const sh of SHOP_ITEMS) assert.match(vis.renderItemArtHtml(sh.id), /<(?:svg|img)\b/);
  for (const kt of DUNGEON_KEY_TIERS) assert.match(vis.renderItemArtHtml(`key-${kt.rank}`), /<(?:svg|img)\b/);
  for (const rn of WEAPON_RUNES) assert.match(vis.renderItemArtHtml(`rune-${rn.id}`), /<svg\b/);
  for (const fl of DEMON_CASTLE_FLOORS) assert.match(vis.renderItemArtHtml(`floor-${fl.floor}`), /<(?:svg|img)\b/);
  assert.match(vis.renderItemArtHtml('boss-beru'), /<img\b/);
  for (const t of HUNTER_TITLES) assert.match(vis.renderTitleMedallionHtml(t.id), /<svg\b/);
  for (const cmd of ['IGRIS', 'BERU', 'BELLION', 'TUSK', 'KAISEL', 'IRON', 'TANK']) {
    assert.match(vis.renderCommanderCrestHtml(cmd), /<svg\b/);
  }

  // 4) Verify zero pictographic emojis remain in CSS content: rules and 100% of HTML/JS graphemes map to custom SVG runes
  const cssTxt = await fs.readFile(path.join(rootDir, 'dashboard.css'), 'utf8');
  assert.doesNotMatch(cssTxt, /[\u{1F300}-\u{1FAFF}]/u, 'dashboard.css must use SVG masks instead of OS emoji content');

  const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
  const pictoRe = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;
  const skipTypo = new Set(['™', '©', '®']);
  const entries = await fs.readdir(rootDir, { withFileTypes: true });
  for (const e of entries) {
    if (!e.isFile() || !/\.(?:html|js)$/.test(e.name)) continue;
    const txt = await fs.readFile(path.join(rootDir, e.name), 'utf8');
    for (const { segment } of seg.segment(txt)) {
      if (pictoRe.test(segment) && !skipTypo.has(segment)) {
        assert.ok(vis.getInlineRuneSvgHtml(segment), `Unmapped emoji grapheme "${segment}" in ${e.name}`);
      }
    }
  }
});

test('Endgame Overdrive Batch (#1, #2, #3, #4, #8, #9, #10, #11): Cutscene Fanfare, 3-Piece Set Resonance, Kamish 25k Co-op Raid, Constellation Graph & ATS Bullet Injector', async () => {
  const { CLASS_GEAR_SETS, computeGearBonuses, computeGearSetResonance, computeKamishGuildRaidState } = await import('../hunter-arsenal.js');
  const { computeAtsKeywordDiff, injectAtsKeywordBullet } = await import('../application.js');
  const [soloSrc, dashSrc, endgameSrc, trackerSrc, htmlSrc] = await Promise.all([
    fs.readFile(path.join(rootDir, 'solo-system.js'), 'utf8'),
    fs.readFile(path.join(rootDir, 'dashboard.js'), 'utf8'),
    fs.readFile(path.join(rootDir, 'hunter-endgame.js'), 'utf8'),
    fs.readFile(path.join(rootDir, 'tracker.js'), 'utf8'),
    fs.readFile(path.join(rootDir, 'index.html'), 'utf8'),
  ]);

  // #11 3-Piece Gear Set Resonance + Mythic Overdrive
  assert.ok(CLASS_GEAR_SETS.ASSASSIN && CLASS_GEAR_SETS.MAGE && CLASS_GEAR_SETS.TANK);
  const partialSet = computeGearSetResonance({ weapon: 'wpn-kasaka', armor: 'arm-shadowcloak', accessory: '' }, 'ASSASSIN');
  assert.equal(partialSet.active, false);
  assert.equal(partialSet.pieces, 2);

  const fullSet = computeGearBonuses(
    { weapon: 'wpn-kasaka', armor: 'arm-shadowcloak', accessory: 'acc-igrishelm' },
    'ASSASSIN'
  );
  assert.equal(fullSet.xpBonusPct, 26, 'Base gear bonus sum stays unchanged while setBonus is exposed alongside');
  assert.equal(fullSet.setBonus.active, true);
  assert.equal(fullSet.setBonus.pieces, 3);
  assert.ok(fullSet.setBonus.xpBonusPct >= 8);

  const mythicSet = computeGearSetResonance(
    { weapon: 'wpn-kamish', armor: 'arm-shadowcloak', accessory: 'acc-blackheart' },
    'ASSASSIN'
  );
  assert.equal(mythicSet.active, true);
  assert.equal(mythicSet.hasMythicResonance, true);
  assert.ok(mythicSet.xpBonusPct > fullSet.setBonus.xpBonusPct, 'Mythic weapon/armor triggers Mythic Overdrive set bonus');

  // #10 Co-op Guild World Boss Raid (Kamish 25,000 HP)
  const nowMs = Date.UTC(2026, 11, 28, 4, 0, 0);
  const raid = computeKamishGuildRaidState({
    guildRankings: [
      { name: 'AHJIN GUILD', crest: '🐉', members: 4, totalXp: 3200, totalBossClears: 5, hasSelf: true },
      { name: 'WHITE TIGER', crest: '⚔', members: 3, totalXp: 1800, totalBossClears: 2 },
    ],
    selfGuild: 'AHJIN GUILD',
    localEntries: [{ status: 'Interviewing', appliedAt: '2026-12-28' }, { status: 'Applied', appliedAt: '2026-12-28' }],
    localOutreach: [{ date: '2026-12-28' }],
    localBossClears: 1,
    claimedWeek: '',
    nowMs,
  });
  assert.equal(raid.maxHp, 25000);
  assert.ok(raid.personalDamage >= 880);
  assert.ok(raid.damageDealt > raid.personalDamage);
  assert.equal(raid.milestoneReady, true);
  assert.equal(raid.claimed, false);
  assert.equal(raid.topGuilds[0].name, 'AHJIN GUILD');

  // #8 ATS Keyword Gap Diff & 1-Click Bullet Injector
  const sampleJob = {
    title: 'Remote AI Data Evaluator (SQL & Python)',
    company: 'Scale AI',
    description: 'Qualifications:\nRequired skills: Python, SQL, rubric evaluation, Labelbox, asynchronous quality assurance.',
  };
  const baseResume = [
    'EDISON HUNTER',
    'edison@example.com · Remote Philippines',
    '',
    'WORK EXPERIENCE',
    'Operations Analyst — Acme Corp (2023 - Present)',
    '• Delivered daily asynchronous reports across remote teams.',
    '',
    'SKILLS',
    'Python, Communication',
  ].join('\n');
  const diffBefore = computeAtsKeywordDiff(baseResume, sampleJob);
  assert.ok(diffBefore.matched.some(w => /python/i.test(w)));
  assert.ok(diffBefore.missing.some(w => /sql|labelbox|rubric/i.test(w)));

  const targetKw = diffBefore.missing[0];
  const updatedResume = injectAtsKeywordBullet(baseResume, targetKw, { kind: 'resume', job: sampleJob });
  assert.ok(updatedResume.includes('• '), 'Injected line must be formatted as a résumé bullet');
  assert.ok(updatedResume.toLowerCase().includes(targetKw.toLowerCase()), 'Injected bullet must weave the missing keyword');
  const diffAfter = computeAtsKeywordDiff(updatedResume, sampleJob);
  assert.ok(diffAfter.totalMatched > diffBefore.totalMatched, 'Injecting bullet increases matched ATS keyword count');

  // Cutscene Magic-Seal Arena + 3-Part Fanfare + Constellation Graph + Shadow Legion Dock + Share Dossier wiring
  assert.match(soloSrc, /evo-charge/);
  assert.match(soloSrc, /evo-crack/);
  assert.match(soloSrc, /evo-fanfare/);
  assert.match(soloSrc, /sl-cut-arena/);
  assert.match(soloSrc, /export async function exportVictoryCardPng/);
  assert.match(endgameSrc, /sl-constellation-cols/);
  assert.match(trackerSrc, /sl-commander-card/);
  assert.match(trackerSrc, /ステータス/);
  assert.match(dashSrc, /openPublicDossierModal/);
  assert.match(dashSrc, /sl-kamish-raid-card/);
  assert.match(htmlSrc, /id="sl-lic-share"/);

  // Class-specific Patrol & Recruitment exclusivity: Shadow Soldiers & ARISE strictly belong ONLY to Shadow Monarch / Sovereign
  const { getClassPatrolMeta, isShadowMonarchClass } = await import('../gamify.js');
  for (const nonShadowCls of ['ASSASSIN', 'NIGHT REAPER', 'MAGE', 'COSMIC ARCHITECT', 'FIGHTER', 'TANK', 'HEALER', 'RANGER']) {
    assert.equal(isShadowMonarchClass(nonShadowCls), false);
    const pm = getClassPatrolMeta(nonShadowCls);
    assert.equal(pm.isShadow, false);
    assert.doesNotMatch(pm.patrolTitle, /SHADOW/i, `${nonShadowCls} patrol title must not say Shadow Patrol`);
    assert.doesNotMatch(pm.unitNames, /Shadow Soldier/i, `${nonShadowCls} patrol units must not say Shadow Soldiers`);
    assert.doesNotMatch(pm.extractedBadge, /ARISEN/i, `${nonShadowCls} roster badge must not say ARISEN`);
  }
  for (const shadowCls of ['SHADOW MONARCH', 'ETERNAL SHADOW SOVEREIGN']) {
    assert.equal(isShadowMonarchClass(shadowCls), true);
    const pm = getClassPatrolMeta(shadowCls);
    assert.equal(pm.isShadow, true);
    assert.equal(pm.unitNames, 'Shadow Soldiers');
    assert.equal(pm.extractedBadge, 'ARISEN');
  }
});

test('Solo Leveling Immersion Pack (Items 1-6): Class Domain Lore, Monarch Domain Gauge, Cartenon Temple 3-Commandments Trial, 2-Skill Chain Combos, 3-Mode Raid BGM & 7d/14d/30d Streak Chests', async () => {
  const { getClassDomainMeta } = await import('../gamify.js');
  const { evaluateSkillChainCombo, evaluateStreakMilestones } = await import('../hunter-arsenal.js');
  const { createSoloAudio, defaultSoloState, normalizeSoloState } = await import('../solo-system.js');
  const { buildCartenonTrialQuestions } = await import('../hunter-endgame.js');

  // #1 & #2 Class-faithful Domain Lore & Ultimate Domain Expansion names
  const shadowDom = getClassDomainMeta('SHADOW MONARCH');
  assert.equal(shadowDom.darkWord, 'ARISE');
  assert.equal(shadowDom.lightWord, 'RULER');
  const mageDom = getClassDomainMeta('MAGE');
  assert.equal(mageDom.darkWord, 'ARCANE');
  assert.equal(mageDom.lightWord, 'LUMEN');
  assert.doesNotMatch(mageDom.ultimateName, /SHADOW/i);
  const tankDom = getClassDomainMeta('TANK');
  assert.equal(tankDom.darkWord, 'BASTION');

  // Persisted Domain Gauge, Streak Milestones, Double Dungeon Clears & BGM Mode
  const def = defaultSoloState('2026-12-28');
  assert.equal(def.domainCharge, 0);
  assert.equal(def.bgmMode, 'off');
  const norm = normalizeSoloState({
    domainCharge: 135,
    domainActiveUntil: 1999999999999,
    claimedStreakMilestones: [7, 14, 99],
    clearedDoubleDungeons: ['job-1', 'job-1', 'job-2'],
    bgmMode: 'pulse',
  }, '2026-12-28');
  assert.equal(norm.domainCharge, 100);
  assert.deepEqual(norm.claimedStreakMilestones, [7, 14]);
  assert.deepEqual(norm.clearedDoubleDungeons, ['job-1', 'job-2']);
  assert.equal(norm.bgmMode, 'pulse');

  // #3 Cartenon Temple 3-Commandments Question Builder
  const qs = buildCartenonTrialQuestions({
    id: 'dd-scale-1',
    title: 'Remote AI Rubric Evaluator',
    company: 'Scale AI',
    location: 'Remote - Philippines',
    description: 'Work from home async evaluation across Philippine timezone.',
  });
  assert.equal(qs.length, 3);
  for (const q of qs) {
    assert.equal(q.options.length, 3);
    assert.equal(q.options.filter(o => o.ok).length, 1, `Expected exactly 1 true Commandment answer on ${q.num}`);
  }

  // #4 2-Skill Chain Resonance Combos
  const now = Date.now();
  const inactiveCombo = evaluateSkillChainCombo({ 'skill-sprint': now + 60000 }, 'MAGE', now);
  assert.equal(inactiveCombo.active, false);
  const activeMageCombo = evaluateSkillChainCombo(
    { 'skill-ruler': now + 60000, 'skill-overclock': now + 90000 },
    'MAGE',
    now
  );
  assert.equal(activeMageCombo.active, true);
  assert.equal(activeMageCombo.name, 'ARCANE SINGULARITY CHAIN');
  assert.ok(activeMageCombo.xpBonusPct >= 20);

  // #5 3-Mode BGM Ostinato Engine API (safe in headless env without AudioContext)
  const audio = createSoloAudio(() => true);
  assert.equal(audio.getBgmMode(), 'off');
  assert.equal(typeof audio.cycleBgmMode, 'function');
  assert.equal(typeof audio.setBattleIntensity, 'function');

  // #6 7d / 14d / 30d Rune Streak Track & Supply Chests
  const streakEval = evaluateStreakMilestones({ streakDays: 15, claimedMilestones: [7], streakShields: 2 });
  assert.equal(streakEval.armored, true);
  assert.equal(streakEval.progressPct, 50);
  assert.equal(streakEval.milestones[0].claimed, true);
  assert.equal(streakEval.milestones[0].claimable, false);
  assert.equal(streakEval.milestones[1].claimable, true);
  assert.equal(streakEval.milestones[2].reached, false);

  // Boolean OR & Short-Token Word-Boundary Search Regression (never matches/highlights "or" inside "Orchestrator")
  const { extractSearchSnippet, selectJobs: selectCoreJobs } = await import('../jobs.js');
  const orJobs = [
    { id: 'or-1', title: 'Content Orchestrator', company: 'Mission Inbox', location: 'Remote - Philippines', description: 'Manage editorial workflows.', date: Date.now() },
    { id: 'or-2', title: 'Remote Data Annotator', company: 'Scale AI', location: 'Remote - Philippines', description: 'Data annotation and rubric QA.', date: Date.now() },
  ];
  const lowerOrRes = selectCoreJobs(orJobs, { keyword: 'Data Annotator or AI Trainer', location: 'Anywhere' });
  assert.equal(lowerOrRes.length, 1);
  assert.equal(lowerOrRes[0].job.id, 'or-2', 'Lowercase boolean "or" must not match "Orchestrator"');
  const trailingOrRes = selectCoreJobs(orJobs, { keyword: 'Data Annotator OR ', location: 'Anywhere' });
  assert.equal(trailingOrRes.length, 1);
  assert.equal(trailingOrRes[0].job.id, 'or-2', 'Trailing boolean "OR" must not match "Orchestrator"');
  const midWordRes = selectCoreJobs(orJobs, { keyword: 'va', location: 'Anywhere' });
  assert.equal(midWordRes.length, 0, 'Short token "va" must match whole word only, never mid-word substrings');
  const snip = extractSearchSnippet('We need strong rubric orchestration and content planning.', 'Data Annotator OR Content');
  assert.equal(snip?.match, 'content');

  // Hardcore Grind Rebalance: 0 free starting keys, 0 free LV.1 titles, >=950G weapons, >=380G anvil enhance
  const { GEAR_CATALOG } = await import('../hunter-arsenal.js');
  const { evaluateHunterTitles, getEnhanceCost } = await import('../hunter-endgame.js');
  assert.deepEqual(def.dungeonKeys, { C: 0, B: 0, A: 0, S: 0 });
  const lv1Titles = evaluateHunterTitles({ level: 1, hasResume: false, totalEntries: 0, appliedTotal: 0, outreachCount: 0 });
  assert.equal(lv1Titles.filter(t => t.unlocked).length, 0, 'Zero free Hunter Titles at LV.1');
  assert.ok(Math.min(...GEAR_CATALOG.map(g => g.price)) >= 950, 'All gear requires real Gold grind (>=950 G)');
  assert.ok(getEnhanceCost(1) >= 380);
});

test('v20 Immersion & Admin Accuracy Suite: 27/27 painted gear JPGs, 5-stage distinct evolution portraits, own-class-only skills, Raphael dynamic JP VA & live last-opened tracking', async () => {
  const vis = await import('../gatework-visuals.js');
  const { BASE_CLASSES } = await import('../gamify.js');
  const { canCastSkill, GEAR_CATALOG, getVisibleSkillsForClass } = await import('../hunter-arsenal.js');
  const { toJapaneseIsekaiSpeech } = await import('../hunter-endgame.js');
  const { GET: authGet, POST: authPost } = await import('../api/auth.js');
  const { GET: adminGet } = await import('../api/admin.js');

  // 1) All 27 Gear items map to real .jpg illustrations (zero vector-only weapons/armors/relics)
  for (const g of GEAR_CATALOG) {
    assert.ok(vis.ITEM_HERO_ART[g.id]?.endsWith('.jpg'), `Gear ${g.id} (${g.name}) must have a painted .jpg hero illustration`);
  }

  // 2) Every Base Class has 5 visually distinct painted .jpg portraits across Evolution Stages 1 -> 2 -> 3 -> 4 -> 5 (both by stage override and by real evolved class names!)
  const { getStage3Branches, STAGE2_CLASSES, STAGE4_MONARCHS, STAGE5_MYTHICS } = await import('../gamify.js');
  for (const base of BASE_CLASSES) {
    const stageArtSet = new Set([1, 2, 3, 4, 5].map(stg => vis.resolveClassHeroArt(base, { baseClass: base, stage: stg })));
    assert.equal(stageArtSet.size, 5, `${base} must resolve 5 distinct painted .jpg portraits across Stages 1..5`);
    const namedArtSet = new Set([
      vis.resolveClassHeroArt(base),
      vis.resolveClassHeroArt(STAGE2_CLASSES[base][0].name),
      vis.resolveClassHeroArt(getStage3Branches(base, STAGE2_CLASSES[base][0].stat)[0].name),
      vis.resolveClassHeroArt(STAGE4_MONARCHS[base][0].name),
      vis.resolveClassHeroArt(STAGE5_MYTHICS[base][0].name),
    ]);
    assert.equal(namedArtSet.size, 5, `${base} real evolved class names across Stages 1..5 must resolve 5 distinct .jpg portraits`);
    for (const src of namedArtSet) {
      assert.ok(src.endsWith('.jpg'), `Expected .jpg portrait for ${base}, got ${src}`);
    }
  }

  // 3) Active Skills filter strictly to Shared + Own Class (zero foreign-class skill cards) + Stage 2 & Stage 4 unlocks
  for (const base of BASE_CLASSES) {
    const ownSkills = getVisibleSkillsForClass(base);
    assert.equal(ownSkills.length, 6, `${base} should see 3 Shared + 3 Own-Class skills`);
    for (const sk of ownSkills) {
      assert.ok(sk.kind === 'shared' || sk.allowedBases.includes(base), `${base} skill list leaked foreign skill ${sk.id}`);
    }
  }
  assert.equal(canCastSkill('skill-vital-strike', 'ASSASSIN', { classStage: 1 }).ok, false);
  assert.equal(canCastSkill('skill-vital-strike', 'ASSASSIN', { classStage: 2 }).ok, true);
  assert.equal(canCastSkill('skill-shadow-domain', 'ASSASSIN', { classStage: 3 }).ok, false);
  assert.equal(canCastSkill('skill-shadow-domain', 'ASSASSIN', { classStage: 4 }).ok, true);

  // 4) Tensura Raphael Dynamic Japanese Voice speaks exact on-screen skill, gear, evolved class & reward numbers
  assert.match(toJapaneseIsekaiSpeech('🌑 SHADOW STEALTH. Locks onto fresh gates & +2 Bonus Gold for 15m.').ja, /シャドウ・ステルス/);
  assert.match(toJapaneseIsekaiSpeech("👑 RULER'S AUTHORITY. 10m Telekinetic Lock").ja, /支配者の権能/);
  assert.match(toJapaneseIsekaiSpeech("👑 MONARCH'S SHADOW EXCHANGE. +10 XP, +15% Domain").ja, /シャドウ・エクスチェンジ/);
  assert.match(toJapaneseIsekaiSpeech("Forged and equipped Kamish's Wrath. +24% XP, +30% Gold.").ja, /カミッシュの怒り/);
  assert.match(toJapaneseIsekaiSpeech("Equipped Kasaka's Venom Fang.").ja, /カサカの毒牙/);
  const evoLine = toJapaneseIsekaiSpeech('Stage 4 Class Evolved! Awakened into SHADOW MONARCH!');
  assert.match(evoLine.ja, /第四段階/);
  assert.match(evoLine.ja, /シャドウ・モナーク/);
  const questLine = toJapaneseIsekaiSpeech('QUEST APPLIED: Data Annotator @ Scale AI. +15 XP · +20 G');
  assert.match(questLine.ja, /プラス 15/);
  assert.match(questLine.ja, /プラス 20/);

  // 5) Admin Console Last Opened / Presence updates live when revisiting with an existing session cookie
  const sql = createMockSql();
  let capturedOtp = '';
  const reqOtp = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: { 'content-type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app' },
      body: JSON.stringify({ action: 'request-otp', email: 'edison@gmail.com' }),
    }),
    { sqlClient: sql, verifyDomain: async () => ({ valid: true }), mailer: async ({ code }) => { capturedOtp = code; } }
  );
  const { challengeId } = await reqOtp.json();
  const verOtp = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: { 'content-type': 'application/json', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app' },
      body: JSON.stringify({ action: 'verify-otp', challengeId, code: capturedOtp }),
    }),
    { sqlClient: sql }
  );
  const cookie = verOtp.headers.get('set-cookie').split(';')[0];

  // Simulate user signed in 14 days ago (Dec 16) without logging in again
  const staleIso = '2026-12-16T12:50:00.000Z';
  for (const u of sql._users.values()) u.last_login_at = staleIso;
  for (const s of sql._sessions.values()) s.last_seen_at = staleIso;

  // User simply opens the website (GET /api/auth session check) -> last_login_at & last_seen_at update to NOW!
  const sessionOpenResp = await authGet(
    new Request('https://gatework-app.vercel.app/api/auth', { headers: { cookie } }),
    { sqlClient: sql }
  );
  assert.equal(sessionOpenResp.status, 200);

  const adminResp = await adminGet(
    new Request('https://gatework-app.vercel.app/api/admin', { headers: { cookie } }),
    { sqlClient: sql, adminEmails: 'edison@gmail.com' }
  );
  assert.equal(adminResp.status, 200);
  const adminData = await adminResp.json();
  assert.equal(adminData.users.length, 1);
  assert.notEqual(adminData.users[0].lastActiveAt, staleIso, 'Reopening website must refresh lastActiveAt beyond initial OTP login date');
  assert.equal(adminData.users[0].isOnlineNow, true);
});

test('16-Point Security Hardening Suite: encrypted API vault, scrypt passwords, IDOR lock, rate limits, honeypot, HTTPS, redaction & daily encrypted backups', async () => {
  const authCore = await import('../lib/server/auth-core.js');
  const { POST: polishPost } = await import('../api/polish.js');
  const { POST: dailyBackupPost } = await import('../api/daily-backup.js');

  authCore.resetSchemaCacheForTests();

  // 1) HIDE API KEYS: AES-256-GCM server vault + zero direct browser Google calls + zero geminiKey in cloud state
  const sampleKey = 'AIzaSyTestVaultKey_1234567890abcdefXYZ';
  const encryptedKey = authCore.encryptSecretValue(sampleKey, 'vault');
  assert.match(encryptedKey, /^enc:v1:[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]+$/);
  assert.ok(!encryptedKey.includes(sampleKey));
  assert.equal(authCore.decryptSecretValue(encryptedKey, 'vault'), sampleKey);
  assert.equal(authCore.decryptSecretValue(encryptedKey, 'wrong-purpose'), '');
  assert.equal(authCore.decryptSecretValue(encryptedKey.slice(0, -4) + 'ffff', 'vault'), '', 'Tampered GCM tag/ciphertext must fail closed');
  assert.equal(authCore.maskApiKey(sampleKey), 'AIza••••••••YZ');

  const sanitizedWithLeak = authCore.sanitizeUserState({
    filters: { role: 'QA', geminiKey: sampleKey },
  });
  assert.equal(sanitizedWithLeak.filters.geminiKey, undefined, 'sanitizeUserState must strip plaintext geminiKey');

  const [dashJs, appJs, acctJs, gitignoreTxt, envExampleTxt, vercelJsonTxt, pkgJsonTxt] = await Promise.all([
    fs.readFile(path.join(rootDir, 'dashboard.js'), 'utf8'),
    fs.readFile(path.join(rootDir, 'application.js'), 'utf8'),
    fs.readFile(path.join(rootDir, 'account.js'), 'utf8'),
    fs.readFile(path.join(rootDir, '.gitignore'), 'utf8'),
    fs.readFile(path.join(rootDir, '.env.example'), 'utf8'),
    fs.readFile(path.join(rootDir, 'vercel.json'), 'utf8'),
    fs.readFile(path.join(rootDir, 'package.json'), 'utf8'),
  ]);
  assert.ok(!dashJs.includes('generativelanguage.googleapis.com'), 'Browser dashboard.js must never call Google Gemini endpoint directly');
  assert.ok(!appJs.includes('generativelanguage.googleapis.com'), 'Browser application.js must never call Google Gemini endpoint directly');
  assert.ok(!appJs.includes('value: apiKey'), 'slPrompt must never pre-populate saved API keys back into DOM inputs');

  // 2) PASSWORDS & SECRETS OFF GITHUB: .gitignore, .env.example & static tracked-file secret scan
  assert.match(gitignoreTxt, /^\.env\*$/m);
  assert.match(gitignoreTxt, /^\*\.pem$/m);
  assert.match(gitignoreTxt, /^\*\.sql$/m);
  assert.ok(!/AIza[A-Za-z0-9_-]{30,}/.test(envExampleTxt), '.env.example must contain only safe placeholders');
  const rootEntries = await fs.readdir(rootDir, { withFileTypes: true });
  for (const entry of rootEntries) {
    if (!entry.isFile() || !/\.(?:js|mjs|html|css|json)$/.test(entry.name) || entry.name === 'package-lock.json') continue;
    const src = await fs.readFile(path.join(rootDir, entry.name), 'utf8');
    assert.doesNotMatch(src, /\bAIza[A-Za-z0-9_-]{32,}\b/, `Leaked Google API key in ${entry.name}`);
    assert.doesNotMatch(src, /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i, `Leaked Postgres password URI in ${entry.name}`);
    assert.doesNotMatch(src, /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/, `Leaked private key in ${entry.name}`);
  }

  // 4 & 9) PROPER LOGIN + SCRYPT PASSWORD HASHING + SESSION REVOCATION ON PASSWORD CHANGE
  assert.equal(authCore.validatePasswordStrength('short1!').ok, false);
  assert.equal(authCore.validatePasswordStrength('alllettersonlypassword').ok, false);
  assert.equal(authCore.validatePasswordStrength('password123').ok, false);
  assert.equal(authCore.validatePasswordStrength('HunterMonarch#2027').ok, true);

  const hashA = authCore.hashPassword('HunterMonarch#2027');
  const hashB = authCore.hashPassword('HunterMonarch#2027');
  assert.notEqual(hashA, hashB, 'Unique per-user random salt must produce distinct scrypt hashes');
  assert.equal(authCore.verifyPassword('HunterMonarch#2027', hashA), true);
  assert.equal(authCore.verifyPassword('WrongPassword#2027', hashA), false);

  const sql = createMockSql();
  const baseHeaders = {
    'content-type': 'application/json',
    host: 'gatework-app.vercel.app',
    origin: 'https://gatework-app.vercel.app',
    'x-forwarded-for': '203.0.113.10',
  };

  // Register User A with password
  const regResp = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({
        action: 'register-password',
        email: 'hunter.alpha@gmail.com',
        password: 'HunterAlpha#2027',
        displayName: 'Alpha <script>',
        website: '',
      }),
    }),
    { sqlClient: sql, verifyDomain: async () => ({ valid: true }) }
  );
  assert.equal(regResp.status, 200);
  const regData = await regResp.json();
  assert.equal(regData.user.hasPassword, true);
  assert.ok(!regData.user.displayName.includes('<'), 'HTML brackets must be stripped from displayName');
  const cookieA1 = regResp.headers.get('set-cookie').split(';')[0];

  // Duplicate unauthenticated registration cannot hijack existing account (409)
  const dupReg = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({
        action: 'register-password',
        email: 'hunter.alpha@gmail.com',
        password: 'AttackerPassword#99',
      }),
    }),
    { sqlClient: sql, verifyDomain: async () => ({ valid: true }) }
  );
  assert.equal(dupReg.status, 409);

  // Login from second device creates second session, then set-password revokes other device session
  const loginResp2 = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({
        action: 'login-password',
        email: 'hunter.alpha@gmail.com',
        password: 'HunterAlpha#2027',
      }),
    }),
    { sqlClient: sql }
  );
  assert.equal(loginResp2.status, 200);
  const cookieA2 = loginResp2.headers.get('set-cookie').split(';')[0];

  const badChangePw = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: { ...baseHeaders, cookie: cookieA2 },
      body: JSON.stringify({
        action: 'set-password',
        currentPassword: 'WrongCurrentPassword#1',
        newPassword: 'UpdatedMonarch#2028',
      }),
    }),
    { sqlClient: sql }
  );
  assert.equal(badChangePw.status, 401);

  const okChangePw = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: { ...baseHeaders, cookie: cookieA2 },
      body: JSON.stringify({
        action: 'set-password',
        currentPassword: 'HunterAlpha#2027',
        newPassword: 'UpdatedMonarch#2028',
      }),
    }),
    { sqlClient: sql }
  );
  assert.equal(okChangePw.status, 200);

  // First device session cookieA1 is now revoked!
  const revokedCheck = await authGet(
    new Request('https://gatework-app.vercel.app/api/auth', { headers: { cookie: cookieA1 } }),
    { sqlClient: sql }
  );
  assert.equal((await revokedCheck.json()).authenticated, false, 'Password change must revoke other active device sessions');

  // Vault Gemini API key encrypted on server for User A and call /api/polish without sending raw key
  const saveKeyResp = await polishPost(
    new Request('https://gatework-app.vercel.app/api/polish', {
      method: 'POST',
      headers: { ...baseHeaders, cookie: cookieA2 },
      body: JSON.stringify({ action: 'save-key', apiKey: sampleKey }),
    }),
    { sqlClient: sql }
  );
  assert.equal(saveKeyResp.status, 200);
  assert.equal((await saveKeyResp.json()).maskedKey, 'AIza••••••••YZ');
  assert.ok(!sql._secrets.get(regData.user.id).includes(sampleKey), 'DB secret table must store AES-256-GCM ciphertext only');

  let upstreamSawHeaderKey = '';
  const polishGenResp = await polishPost(
    new Request('https://gatework-app.vercel.app/api/polish', {
      method: 'POST',
      headers: { ...baseHeaders, cookie: cookieA2 },
      body: JSON.stringify({ prompt: 'Polish my remote QA specialist summary concisely.' }),
    }),
    {
      sqlClient: sql,
      fetcher: async (url, init) => {
        assert.ok(!String(url).includes('key='), 'Server upstream request must pass key in x-goog-api-key header, never URL query');
        upstreamSawHeaderKey = init?.headers?.['x-goog-api-key'] || '';
        if (String(url).endsWith('/models')) {
          return Response.json({ models: [{ name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] }] });
        }
        return Response.json({ candidates: [{ content: { parts: [{ text: 'Polished QA Summary.' }] } }] });
      },
    }
  );
  assert.equal(polishGenResp.status, 200);
  assert.equal(upstreamSawHeaderKey, sampleKey);
  assert.equal((await polishGenResp.json()).text, 'Polished QA Summary.');

  // 5) USERS SEE ONLY THEIR OWN DATA: Strict per-user isolation + 403 IDOR block + Sign-out wipe
  await syncPut(
    new Request('https://gatework-app.vercel.app/api/sync', {
      method: 'PUT',
      headers: { ...baseHeaders, cookie: cookieA2 },
      body: JSON.stringify({ mode: 'replace', state: { resumeText: 'CONFIDENTIAL ALPHA RESUME' } }),
    }),
    { sqlClient: sql }
  );

  const regUserB = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: { ...baseHeaders, 'x-forwarded-for': '203.0.113.22' },
      body: JSON.stringify({
        action: 'register-password',
        email: 'hunter.bravo@gmail.com',
        password: 'HunterBravo#2027',
      }),
    }),
    { sqlClient: sql, verifyDomain: async () => ({ valid: true }) }
  );
  const cookieB = regUserB.headers.get('set-cookie').split(';')[0];

  const userBSync = await (
    await syncGet(new Request('https://gatework-app.vercel.app/api/sync', { headers: { cookie: cookieB } }), { sqlClient: sql })
  ).json();
  assert.equal(userBSync.state.resumeText, '', 'User B must never see User A workspace data');

  const idorRead = await syncGet(
    new Request(`https://gatework-app.vercel.app/api/sync?userId=${encodeURIComponent(regData.user.id)}`, { headers: { cookie: cookieB } }),
    { sqlClient: sql }
  );
  assert.equal(idorRead.status, 403, 'Foreign userId read attempt must be blocked with 403');

  const idorWrite = await syncPut(
    new Request('https://gatework-app.vercel.app/api/sync', {
      method: 'PUT',
      headers: { ...baseHeaders, cookie: cookieB },
      body: JSON.stringify({ userId: regData.user.id, state: { resumeText: 'OVERWRITE ATTEMPT' } }),
    }),
    { sqlClient: sql }
  );
  assert.equal(idorWrite.status, 403, 'Foreign userId write attempt must be blocked with 403');
  assert.match(acctJs, /wipePersonalBrowserStorage\(\)/, 'Logout must wipe personal browser storage keys');

  // 6) CHECK EVERY FORM FOR BAD INPUT: 415 wrong content-type, 413 oversized payload, __proto__ stripping
  const wrongCt = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: { 'content-type': 'text/plain', host: 'gatework-app.vercel.app', origin: 'https://gatework-app.vercel.app' },
      body: '{"action":"heartbeat"}',
    }),
    { sqlClient: sql }
  );
  assert.equal(wrongCt.status, 415);

  const oversized = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({ action: 'heartbeat', pad: 'x'.repeat(20_000) }),
    }),
    { sqlClient: sql }
  );
  assert.equal(oversized.status, 413);

  const polluted = JSON.parse('{"safe":1,"__proto__":{"polluted":true},"constructor":{"prototype":{"bad":1}}}');
  const stripped = authCore.stripDangerousKeys(polluted);
  assert.equal(Object.prototype.hasOwnProperty.call(stripped, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(stripped, 'constructor'), false);
  assert.equal(stripped.safe, 1);

  // 7) STOP BOTS SPAMMING LOGIN: Honeypot trap (400) + Brute-force rate limiter (429 + Retry-After)
  const botResp = await authPost(
    new Request('https://gatework-app.vercel.app/api/auth', {
      method: 'POST',
      headers: { ...baseHeaders, 'x-forwarded-for': '198.51.100.77' },
      body: JSON.stringify({
        action: 'login-password',
        email: 'hunter.alpha@gmail.com',
        password: 'SomePassword#123',
        website: 'http://spam-bot.example',
      }),
    }),
    { sqlClient: sql }
  );
  assert.equal(botResp.status, 400);

  let hitRateLimit = false;
  for (let i = 0; i < 10; i++) {
    const attempt = await authPost(
      new Request('https://gatework-app.vercel.app/api/auth', {
        method: 'POST',
        headers: { ...baseHeaders, 'x-forwarded-for': '198.51.100.88' },
        body: JSON.stringify({
          action: 'login-password',
          email: 'hunter.alpha@gmail.com',
          password: `WrongAttempt#${i}000`,
        }),
      }),
      { sqlClient: sql }
    );
    if (attempt.status === 429) {
      hitRateLimit = true;
      assert.ok(Number(attempt.headers.get('retry-after')) >= 1);
      break;
    }
  }
  assert.equal(hitRateLimit, true, 'Repeated failed password logins must trigger 429 rate limiting');

  // 8 & 10) HTTPS EVERYWHERE + DATABASE TLS LOCKDOWN
  const vercelCfg = JSON.parse(vercelJsonTxt);
  const allHeaderKeys = new Map(
    (vercelCfg.headers || []).flatMap(h => (h.headers || []).map(pair => [pair.key.toLowerCase(), pair.value]))
  );
  assert.match(allHeaderKeys.get('strict-transport-security') || '', /max-age=63072000;\s*includeSubDomains;\s*preload/i);
  assert.match(allHeaderKeys.get('content-security-policy') || '', /upgrade-insecure-requests/);
  assert.equal(allHeaderKeys.get('x-frame-options'), 'DENY');
  assert.equal(allHeaderKeys.get('x-content-type-options'), 'nosniff');

  const prevVercelEnv = process.env.VERCEL_ENV;
  const prevDbUrl = process.env.DATABASE_URL;
  try {
    process.env.VERCEL_ENV = 'production';
    const httpReq = new Request('http://gatework-app.vercel.app/api/auth', {
      headers: { 'x-forwarded-proto': 'http', host: 'gatework-app.vercel.app' },
    });
    assert.equal(authCore.isPlainHttpInProduction(httpReq), true);
    assert.equal((await authGet(httpReq, { sqlClient: sql })).status, 403);

    process.env.DATABASE_URL = 'postgresql://neondb_owner:secret@ep-cool-cloud.ap-southeast-1.aws.neon.tech/neondb';
    assert.match(authCore.getDatabaseUrl(), /[?&]sslmode=require$/);
  } finally {
    if (prevVercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prevVercelEnv;
    if (prevDbUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = prevDbUrl;
  }

  // 11) DAILY ENCRYPTED DATABASE BACKUPS: Schedule config + manual admin backup + AES-256-GCM decrypt integrity
  assert.equal(typeof dailyBackupPost, 'function');
  assert.ok(
    vercelCfg.functions?.['api/daily-backup.js']?.experimentalTriggers?.some(t => t.type === 'schedule/v1beta') &&
      vercelCfg.schedules?.['daily-db-backup']?.schedule === '0 18 * * *' &&
      vercelCfg.schedules?.['daily-db-backup']?.function === 'api/daily-backup',
    'vercel.json must configure daily-db-backup Vercel Schedule trigger on api/daily-backup.js'
  );
  const manualBackupResp = await adminPost(
    new Request('https://gatework-app.vercel.app/api/admin', {
      method: 'POST',
      headers: { ...baseHeaders, cookie: cookieA2 },
      body: JSON.stringify({ action: 'run-backup' }),
    }),
    { sqlClient: sql, adminEmails: 'hunter.alpha@gmail.com' }
  );
  assert.equal(manualBackupResp.status, 200);
  const backupBody = await manualBackupResp.json();
  assert.ok(backupBody.backup.sha256Checksum);
  const storedBackup = sql._backups.get(backupBody.backup.backupDate);
  assert.ok(storedBackup.encrypted_payload.startsWith('enc:v1:'));
  const decryptedBackup = JSON.parse(authCore.decryptSecretValue(storedBackup.encrypted_payload, 'daily-backup'));
  assert.equal(decryptedBackup.users.length, 2);
  assert.equal(decryptedBackup.userStates[0].resume_text, 'CONFIDENTIAL ALPHA RESUME');

  // 12 & 13) TURN OFF DEBUG MODE + HIDE ERROR MESSAGES
  assert.equal(authCore.SECURITY_CONFIG.debug, false);
  assert.equal(authCore.isDebugMode(), false);
  const redacted = authCore.redactSensitiveText(
    'DB error on postgresql://admin:SuperSecret@db.neon.tech/prod with key AIzaSySecretKey123456789012345 and jr_session=tok_secret_99'
  );
  assert.ok(!redacted.includes('SuperSecret'));
  assert.ok(!redacted.includes('AIzaSySecretKey'));
  assert.ok(!redacted.includes('tok_secret_99'));

  const crashingPolish = await polishPost(
    new Request('https://gatework-app.vercel.app/api/polish', {
      method: 'POST',
      headers: { ...baseHeaders, cookie: cookieA2 },
      body: JSON.stringify({ prompt: 'Trigger internal upstream exception test.' }),
    }),
    {
      sqlClient: sql,
      fetcher: async () => {
        throw new Error('FATAL upstream crash postgresql://owner:LeakMe123@host/db stack trace at line 42');
      },
    }
  );
  assert.equal(crashingPolish.status, 500);
  const errPayload = await crashingPolish.json();
  assert.ok(!JSON.stringify(errPayload).includes('LeakMe123'), '500 responses must never leak internal error messages or secrets');
  assert.equal(errPayload.error, 'AI polishing request could not be completed.');

  // 14 & 15) UPDATED PACKAGES + UNUSED CODE REMOVED
  const pkg = JSON.parse(pkgJsonTxt);
  assert.ok(pkg.dependencies['@neondatabase/serverless']);
  assert.ok(pkg.dependencies['nodemailer']);
  assert.ok(pkg.dependencies['@vercel/schedules']);
  await assert.rejects(fs.access(path.join(rootDir, 'build-geography.mjs')));

  // Live Bug-Audit Regressions (v23):
  // - Short single-sentence résumé never duplicates summary paragraph in Tailored Résumé
  // - Generic role/seniority tokens ("senior", "engineer") never leak into ATS Q&A skill focus prose
  const shortResume = 'Edison Hunter\nDetail-oriented TypeScript and Python automation specialist delivering high-accuracy asynchronous QA.';
  const tsJob = {
    title: 'Senior TypeScript Engineer',
    company: 'Inngest',
    description: 'We need a Senior Engineer experienced in TypeScript, Python, and asynchronous QA systems.',
  };
  const forgedShort = buildApplication(shortResume, tsJob);
  const summaryOccurrences = forgedShort.resume.split('Detail-oriented TypeScript and Python automation specialist').length - 1;
  assert.equal(summaryOccurrences, 1, 'Short single-sentence résumé summary must appear once, never duplicated');
  assert.doesNotMatch(forgedShort.qa, /experience in[^.\n]*\b(?:senior|engineer)\b/i, 'Generic seniority/role nouns must not leak into skill focus prose');
  assert.match(forgedShort.qa, /TypeScript|Python/);
});
