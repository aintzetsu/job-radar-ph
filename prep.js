const WEAK_START = /^(?:responsible for|helped with|worked on|assisted with|assisted in|did|handled|involved in|tasked with)\s+/i;
const STAR_BANK_KEY = 'gatework-star-stories-v1';
const TRIAL_DEADLINE_KEY = 'gatework-trial-deadlines-v1';
const DEBRIEF_LOG_KEY = 'gatework-interview-debriefs-v1';

function el(tag, text = '', className = '') {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (className) n.className = className;
  return n;
}

export function buildInterviewPrep(job, resumeText = '') {
  const title = job?.title || 'this role';
  const company = job?.company || 'the team';
  const desc = String(job?.description || '');
  const rawResumeLines = String(resumeText || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const isContactOrHeader = (line, idx) =>
    idx === 0 && line.split(/\s+/).length <= 5 ||
    /@|https?:\/\/|linkedin\.com/i.test(line) ||
    /(?:\+?\d[\d\s()-]{7,}\d)/.test(line) ||
    (idx <= 4 && /\b(?:street|st\.|ave|avenue|road|rd\.|barangay|brgy|quezon\s+city|metro\s+manila|philippines|makati|taguig|cebu|davao)\b/i.test(line));
  const bulletLines = rawResumeLines
    .filter((l, idx) => /^[•●▪◦‣*-]\s*/.test(l) && !isContactOrHeader(l, idx))
    .map(l => l.replace(/^[•●▪◦‣*-]\s*/, '').trim())
    .filter(l => l.length >= 20);
  const fallbackLines = rawResumeLines
    .filter((l, idx) => !isContactOrHeader(l, idx))
    .map(l => l.replace(/^[•●▪◦‣*-]\s*/, '').trim())
    .filter(l => l.length >= 24 && !/^(summary|professional summary|experience|work experience|skills|education|certifications?)$/i.test(l));
  const resumeLines = bulletLines.length ? bulletLines : fallbackLines;

  const topicMatches = desc.match(/\b(?:audio|annotation|qa|quality|transcription|python|sql|javascript|typescript|react|node|customer support|moderation|rubric|guideline|excel|data|api|testing|remote|async)\b/gi) || [];
  const topTopics = [...new Set(topicMatches.map(t => t.toLowerCase()))].slice(0, 4);

  const findProof = topic =>
    resumeLines.find(line => line.toLowerCase().includes(topic)) ||
    resumeLines[0] ||
    'Share a specific example from your recent work with measurable accuracy or turnaround.';

  return [
    {
      type: 'Role Fit',
      question: `Why are you interested in the ${title} position at ${company}, and how does your background prepare you for it?`,
      tip: `Connect your strongest experience (${findProof(topTopics[0] || '')}) directly to ${company}'s core focus.`,
    },
    ...(topTopics.slice(0, 2).map(topic => ({
      type: 'Technical / Process',
      question: `Walk me through how you handle ${topic} tasks when guidelines are ambiguous or edge cases come up.`,
      tip: `Use STAR (Situation, Task, Action, Result) and reference: "${findProof(topic)}"`,
    }))),
    {
      type: 'Quality & Metrics',
      question: 'How do you maintain high accuracy and speed under tight daily quotas or QA audits?',
      tip: 'Mention your exact QA score, error-checking workflow, or self-audit checklist before submitting.',
    },
    {
      type: 'Remote Readiness',
      question: 'How do you structure your day for asynchronous communication and reliable delivery in a remote setup?',
      tip: 'Highlight your Manila (PHT) timezone overlap flexibility, fast Slack/email responsiveness, and backup internet/power setup.',
    },
  ];
}

export function buildFollowUpTemplates(job, applicantName = '[Your Name]') {
  const title = job?.title || 'the role';
  const company = job?.company || 'your team';
  const name = applicantName || '[Your Name]';

  return [
    {
      id: 'checkin',
      label: '3-Day Check-In',
      subject: `Follow-up: ${title} Application — ${name}`,
      body: `Hi ${company} Hiring Team,\n\nI hope you're doing well. I applied for the ${title} position a few days ago and wanted to reiterate my strong interest in joining ${company}.\n\nI would be glad to share any additional work samples or complete an assessment at your convenience.\n\nThank you for your time and consideration.\n\nBest regards,\n${name}`,
    },
    {
      id: 'thankyou',
      label: 'Post-Interview Thank You',
      subject: `Thank you — ${title} Interview (${name})`,
      body: `Hi [Interviewer Name],\n\nThank you for taking the time to speak with me today about the ${title} role at ${company}. I enjoyed learning more about your workflow and quality standards.\n\nOur conversation reinforced my excitement about contributing to your team's goals. Please let me know if there is anything else I can provide.\n\nBest regards,\n${name}`,
    },
    {
      id: 'negotiation-usd',
      label: 'PH USD Contractor Counter-Offer',
      subject: `${title} Offer & Compensation — ${name}`,
      body: `Hi [Recruiter / Hiring Manager],\n\nThank you so much for extending the offer for the ${title} role at ${company} — I am excited to join the team!\n\nGiven my hands-on track record in high-accuracy delivery and accounting for self-managed statutory/healthcare coverage as an independent contractor in the Philippines, would there be room to bring the rate to $[Target USD/hr or /mo]? I am ready to start immediately and deliver top-tier output from week one.\n\nBest regards,\n${name}`,
    },
    {
      id: 'negotiation-eor',
      label: 'PH Local Entity / EOR Counter-Offer',
      subject: `${title} Offer Discussion — ${name}`,
      body: `Hi [Recruiter Name],\n\nThank you for the wonderful offer to join ${company} as ${title}!\n\nBased on market benchmarks for this scope and night-shift/overlap expectations, would there be flexibility to adjust the base monthly package to ₱[Target PHP/mo] (or include a WFH internet/electricity allowance)? I am eager to sign and begin onboarding right away.\n\nWarm regards,\n${name}`,
    },
  ];
}

export function enhanceResumeBullets(resumeText, job) {
  const lines = String(resumeText || '').split(/\r?\n/);
  const jobKeywords = (String(job?.title || '') + ' ' + String(job?.description || ''))
    .toLowerCase()
    .match(/\b(?:qa|quality|accuracy|guidelines|rubrics|annotation|transcription|documentation|sla|metrics|automation|reporting)\b/g) || [];
  const focus = [...new Set(jobKeywords)].slice(0, 2);

  const suggestions = [];
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!/^[•●▪◦‣*-]\s+/.test(trimmed)) continue;
    const body = trimmed.replace(/^[•●▪◦‣*-]\s+/, '').trim();
    const isWeak = WEAK_START.test(body) || (!/\d/.test(body) && body.length < 75);
    if (!isWeak) continue;

    let improved = body.replace(WEAK_START, '');
    const verb = /test|qa|review|audit/i.test(improved)
      ? 'Audited and validated'
      : /annotat|label|tag/i.test(improved)
        ? 'Executed and QA-checked'
        : /support|customer|ticket/i.test(improved)
          ? 'Resolved and documented'
          : 'Delivered and streamlined';
    improved = `${verb} ${improved.charAt(0).toLowerCase()}${improved.slice(1).replace(/\.$/, '')}`;
    if (!/\d/.test(improved)) {
      improved += focus.length ? `, maintaining high ${focus.join(' & ')} standards with [X%] accuracy` : ', consistently meeting [X%] SLA/QA targets';
    }
    suggestions.push({ original: body, enhanced: improved + '.' });
    if (suggestions.length >= 4) break;
  }
  return suggestions;
}

export function getStarStoryBank() {
  try {
    const raw = JSON.parse(localStorage.getItem(STAR_BANK_KEY) || 'null');
    if (Array.isArray(raw) && raw.length === 5) return raw;
  } catch {}
  return [
    { slot: '1. Quality / Edge-Case Catch', text: 'S/T: Ambiguous rubric on a 5,000-item batch. A: Documented 12 edge cases & proposed a calibration sheet. R: Cut team rework by 30% & hit 99% QA.' },
    { slot: '2. Tight Deadline / High Volume', text: 'S/T: Urgent 48h client delivery spike. A: Prioritized queue by SLA tier & batched similar items. R: Delivered 100% on time with zero defects.' },
    { slot: '3. Async Remote Communication', text: 'S/T: Cross-timezone blocker with US/EU lead asleep. A: Sent concise Loom/screenshot options with recommended path. R: Saved a full 24h cycle.' },
    { slot: '4. Process / Tooling Improvement', text: 'S/T: Repetitive manual QA checks. A: Built a structured checklist / sheet formula validator. R: Saved 4+ hrs/week across the team.' },
    { slot: '5. Difficult Feedback / Calibration', text: 'S/T: New rubric shifted grading criteria mid-sprint. A: Audited past 50 items & recalibrated immediately. R: Top-decile evaluator score next audit.' },
  ];
}

export function saveStarStoryBank(stories) {
  try { localStorage.setItem(STAR_BANK_KEY, JSON.stringify(stories)); } catch {}
}

/**
 * #66–#75 Mount Timed STAR Boss Timer, 4-Box STAR Rubric, AI Annotation Assessment Pack,
 * Reverse-Recon Questions, 5-Story STAR Bank, Pre-Call Tech Check, Trial Countdown & Post-Call Debrief!
 */
export function mountBossArenaExtras(container, { job, onCritHit = null, onDealBossHit = null, notify = () => {} } = {}) {
  if (!container) return;
  const triggerBossHit = onDealBossHit || onCritHit;

  // 1. Timed 90s/120s STAR Answer Timer + 4-Box STAR Self-Check Rubric (#66, #67)
  const timerSec = el('section', '', 'prep-section');
  timerSec.append(el('h3', '⏱ Timed Mock Interview STAR Arena & Self-Rubric'));
  const timerCard = el('div', '', 'prep-card');
  let remSec = 90;
  let timerId = null;
  const readout = el('strong', '01:30 · Ready for 90s STAR Sprint');
  const checksWrap = el('div', '', 'sl-gear-filter-row');
  const starState = { S: false, T: false, A: false, R: false };
  for (const [k, lbl] of [['S', '✓ Situation'], ['T', '✓ Task'], ['A', '✓ Action'], ['R', '✓ Quantified Result']]) {
    const cBtn = el('button', lbl, 'mini-pill');
    cBtn.type = 'button';
    cBtn.setAttribute('aria-pressed', 'false');
    cBtn.addEventListener('click', () => {
      starState[k] = !starState[k];
      cBtn.setAttribute('aria-pressed', String(starState[k]));
      cBtn.classList.toggle('is-active', starState[k]);
    });
    checksWrap.append(cBtn);
  }
  const btnRow = el('div', '', 'actions');
  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const startBtn = el('button', '▶ Start 90s Timer', 'primary mini-pill');
  startBtn.type = 'button';
  startBtn.addEventListener('click', () => {
    clearInterval(timerId);
    remSec = 90;
    readout.textContent = `${fmt(remSec)} · Speak your STAR answer aloud!`;
    timerId = setInterval(() => {
      remSec -= 1;
      if (remSec <= 0) {
        clearInterval(timerId);
        timerId = null;
        readout.textContent = '00:00 · Time! Check S-T-A-R boxes below to unleash Combo Strike!';
      } else {
        readout.textContent = `${fmt(remSec)} · Answering…`;
      }
    }, 1000);
  });
  const resetTimerBtn = el('button', '↺ Reset Timer', 'mini-pill');
  resetTimerBtn.type = 'button';
  resetTimerBtn.addEventListener('click', () => {
    clearInterval(timerId);
    timerId = null;
    remSec = 90;
    readout.textContent = '01:30 · Ready for 90s STAR Sprint';
  });
  const comboBtn = el('button', '⚡ Unleash STAR Combo Strike', 'mini-pill');
  comboBtn.type = 'button';
  comboBtn.addEventListener('click', () => {
    clearInterval(timerId);
    timerId = null;
    const score = Object.values(starState).filter(Boolean).length;
    const label = score === 4 ? '4/4 PERFECT STAR COMBO!' : `STAR STRIKE (${score}/4)`;
    triggerBossHit?.(label);
    readout.textContent = `⚡ ${label} dealt to Boss!`;
  });
  btnRow.append(startBtn, resetTimerBtn, comboBtn);
  timerCard.append(readout, checksWrap, btnRow);
  timerSec.append(timerCard);

  // 2. Pre-Call 15m Tech & WFH Check + Reverse-Recon Questions + AI Rubric Prep (#69, #70, #72, #73)
  const cheatSec = el('section', '', 'prep-section');
  cheatSec.append(el('h3', '🎧 Live Call Cheat-Sheet, WFH Pre-Flight & Reverse-Recon Questions'));
  const cheatCard = el('div', '', 'prep-card');
  const isAiRole = /\b(?:annotat|rlhf|ai|data|transcri|evaluat|qa)\b/i.test(`${job?.title || ''} ${job?.description || ''}`);
  cheatCard.innerHTML = `
    <strong>✅ 15-Min Pre-Interview WFH Checklist:</strong>
    <p>• Fiber Speedtest verified · Phone hotspot &amp; UPS backup armed · Quiet room &amp; mic gain tested · Tailored Résumé + Portfolio open.</p>
    ${isAiRole ? `<strong>🤖 AI Annotation / RLHF Assessment Prep Tips:</strong><p>• Read every negative constraint twice (formatting, JSON/Markdown rules, factual citation checks, harmlessness vs helpfulness rubric). Never rush golden-set calibration items!</p>` : ''}
    <strong>❓ Smart Questions to Ask the Interviewer:</strong>
    <p>1. "What distinguishes a top-10% performer in this ${job?.title || 'role'} during their first 60 days?"<br>
       2. "How are quality rubrics, async handoffs, and feedback loops structured across timezones?"<br>
       3. "What are the next steps and timeline in your hiring process?"</p>
  `;
  cheatSec.append(cheatCard);

  // 3. Personal 5-Story STAR Bank (#71)
  const bankSec = el('section', '', 'prep-section');
  bankSec.append(el('h3', '📚 Personal 5-Story STAR Bank (Saved Locally for Live Calls)'));
  const stories = getStarStoryBank();
  stories.forEach((st, idx) => {
    const row = el('div', '', 'prep-card');
    const lbl = el('strong', st.slot);
    const ta = document.createElement('textarea');
    ta.rows = 2;
    ta.value = st.text;
    ta.style.width = '100%';
    ta.addEventListener('change', () => {
      stories[idx].text = ta.value.trim();
      saveStarStoryBank(stories);
      notify('Saved STAR story!');
    });
    row.append(lbl, ta);
    bankSec.append(row);
  });

  // 4. Paid-Trial / Take-Home Deadline Tracker + Post-Call 30s Debrief (#74, #75)
  const debriefSec = el('section', '', 'prep-section');
  debriefSec.append(el('h3', '📝 Take-Home Assessment Deadline & Post-Call Debrief Log'));
  const dbCard = el('div', '', 'prep-card');
  let deadlines = {};
  let debriefs = {};
  try { deadlines = JSON.parse(localStorage.getItem(TRIAL_DEADLINE_KEY) || '{}') || {}; } catch {}
  try { debriefs = JSON.parse(localStorage.getItem(DEBRIEF_LOG_KEY) || '{}') || {}; } catch {}
  const jid = job?.id || job?.title || 'default';

  const dlInput = document.createElement('input');
  dlInput.type = 'datetime-local';
  dlInput.value = deadlines[jid] || '';
  dlInput.addEventListener('change', () => {
    deadlines[jid] = dlInput.value;
    try { localStorage.setItem(TRIAL_DEADLINE_KEY, JSON.stringify(deadlines)); } catch {}
    notify('Saved take-home assessment deadline!');
  });
  const dlLabel = el('label', '⏳ Take-Home / Trial Submission Deadline: ');
  dlLabel.append(dlInput);

  const dbTa = document.createElement('textarea');
  dbTa.rows = 3;
  dbTa.style.width = '100%';
  dbTa.placeholder = '30s Post-Interview Debrief: questions asked, quoted USD/PHP rate, interviewer names, promised next-step date…';
  dbTa.value = debriefs[jid] || '';
  const saveDbBtn = el('button', '💾 Save Post-Call Debrief', 'mini-pill');
  saveDbBtn.type = 'button';
  saveDbBtn.addEventListener('click', () => {
    debriefs[jid] = dbTa.value.trim();
    try { localStorage.setItem(DEBRIEF_LOG_KEY, JSON.stringify(debriefs)); } catch {}
    notify('Saved post-interview debrief!');
  });
  dbCard.append(dlLabel, dbTa, saveDbBtn);
  debriefSec.append(dbCard);

  container.append(timerSec, cheatSec, bankSec, debriefSec);
}
