const WEAK_START = /^(?:responsible for|helped with|worked on|assisted with|assisted in|did|handled|involved in|tasked with)\s+/i;

export function buildInterviewPrep(job, resumeText = '') {
  const title = job?.title || 'this role';
  const company = job?.company || 'the team';
  const desc = String(job?.description || '');
  const resumeLines = String(resumeText || '')
    .split(/\r?\n/)
    .map(l => l.replace(/^[•●▪◦‣*-]\s*/, '').trim())
    .filter(l => l.length >= 20 && !/^(summary|experience|skills|education|certifications?)$/i.test(l));

  const topicMatches = desc.match(/\b(?:audio|annotation|qa|quality|transcription|python|sql|javascript|typescript|react|node|customer support|moderation|rubric|guideline|excel|data|api|testing|remote|async)\b/gi) || [];
  const topTopics = [...new Set(topicMatches.map(t => t.toLowerCase()))].slice(0, 4);

  const findProof = topic =>
    resumeLines.find(line => line.toLowerCase().includes(topic)) ||
    resumeLines[0] ||
    'Share a specific example from your recent work with measurable accuracy or turnaround.';

  const questions = [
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
      question: `How do you maintain high accuracy and speed under tight daily quotas or QA audits?`,
      tip: 'Mention your exact QA score, error-checking workflow, or self-audit checklist before submitting.',
    },
    {
      type: 'Remote Readiness',
      question: `How do you structure your day for asynchronous communication and reliable delivery in a remote setup?`,
      tip: 'Highlight your Manila (PHT) timezone overlap flexibility, fast Slack/email responsiveness, and backup internet/power setup.',
    },
  ];

  return questions;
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
      id: 'negotiation',
      label: 'Offer / Rate Discussion',
      subject: `${title} Offer — ${name}`,
      body: `Hi [Recruiter / Hiring Manager],\n\nThank you so much for extending the offer for the ${title} position at ${company} — I am very excited about the opportunity.\n\nBased on my experience and market benchmarks for this scope, would there be flexibility to adjust the compensation to [Target Rate / ₱ Amount]? I am confident I can deliver strong results from day one.\n\nThank you for considering this, and I look forward to your thoughts.\n\nBest regards,\n${name}`,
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
