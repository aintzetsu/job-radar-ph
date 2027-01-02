import { slPrompt } from './system-dialog.js';
import { detectSecretCodeWord } from './jobs.js';

const standardHeadings =
  /^(summary|professional summary|profile|objective|relevant experience highlights|work experience|professional experience|employment history|experience|education|education and awards|skills|additional skills|technical skills|certifications?|awards?|projects?|languages)$/i;
const bullet = /^(?:[•●▪◦‣*–—-]|\d+[.)])\s+/u;
const TONE_MEMORY_KEY = 'gatework-tone-by-role-v1';
const BULLET_BANK_KEY = 'gatework-master-bullet-bank-v1';

function detectRoleFamily(job) {
  const t = `${job?.title || ''} ${job?.description || ''}`;
  if (/\b(?:annotat|rlhf|ai\s+trainer|transcri|data\s+quality|evaluator)\b/i.test(t)) return 'ai';
  if (/\b(?:engineer|developer|devops|software|python|typescript|frontend|backend|qa\s+automation)\b/i.test(t)) return 'tech';
  if (/\b(?:support|customer|virtual\s+assistant|executive\s+assistant|operations|moderator)\b/i.test(t)) return 'ops';
  return 'general';
}

function readMasterBullets() {
  try {
    const raw = JSON.parse(localStorage.getItem(BULLET_BANK_KEY) || 'null');
    if (Array.isArray(raw) && raw.length) return raw.slice(0, 12);
  } catch {}
  return [
    '• Maintained 98.5%+ QA accuracy across high-volume daily annotation & evaluation tasks under strict rubric SLAs.',
    '• Streamlined asynchronous documentation and triage workflows across distributed remote teams, cutting turnaround time by 25%.',
    '• Resolved 50+ daily technical and operational tickets with 96%+ CSAT while maintaining zero missed deadlines.',
  ];
}

const stopWords = new Set(
  (
    'a an and are as at be been being by can could did do does for from had has have if in into is it its may must of on or our ' +
    'per should than that the their them then there these they this those through to up us was we were what when where which who ' +
    'will with would you your job company apply applicant candidate opportunity position role hiring new years experience work team ' +
    'include including required requirement responsibilities qualifications skills preferred ability working support strong based using used ' +
    'mainly usually typically generally often sometimes always never also even both each more most some such very just like only other ' +
    'over under within across around between during before after above below looking seeking join build help make need want plus bonus etc ' +
    'europe americas emea apac latam global worldwide anywhere part full time dynamic tower street city avenue floor building'
  ).split(' ')
);

function wordRoot(word) {
  if (word.startsWith('annotat')) return 'annotat';
  if (/^transcri(?:b|p)/.test(word)) return 'transcribe';
  return word.length > 5 ? word.replace(/(?:ation|ated|ating|ate|ings|ing|ed|ers|er|ies|s)$/, '') : word;
}

function tokens(value) {
  return (value.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#.]*/gu) || [])
    .map(word => word.replace(/\.+$/, ''))
    .filter(word => word.length > 1 && !stopWords.has(word));
}

function jobKeywords(job) {
  const words = new Map();
  const lines = (job.description || '').split(/\n+/);
  let weight = 2;
  for (const line of lines) {
    if (/^(?:qualifications|requirements|responsibilities|what you(?:’ll|'ll| will) do|(?:preferred|required) skills)\s*:?\s*$/i.test(line.trim()))
      weight = 5;
    if (/^(?:benefits|about us|equal opportunity|how to apply)\s*:?\s*$/i.test(line.trim())) weight = 1;
    for (const word of tokens(line)) {
      const root = wordRoot(word);
      words.set(root, Math.max(words.get(root) || 0, weight));
    }
  }
  for (const word of tokens(job.title || '')) {
    const root = wordRoot(word);
    words.set(root, (words.get(root) || 0) + 3);
  }
  return words;
}

function score(value, keywords) {
  return [...new Set(tokens(value).map(wordRoot))].reduce((total, word) => total + (keywords.get(word) || 0), 0);
}

const UPPER_TECH_TOKENS = new Set([
  'ai', 'api', 'ats', 'aws', 'b2b', 'b2c', 'bi', 'bpo', 'ci', 'cd', 'crm', 'csat', 'css', 'csv',
  'dns', 'erp', 'etl', 'gcp', 'git', 'html', 'hr', 'hris', 'http', 'ide', 'ios', 'it', 'json',
  'jwt', 'kpi', 'kpis', 'llm', 'llms', 'ml', 'mvp', 'nlp', 'ocr', 'okr', 'pdf', 'php', 'qa',
  'qc', 'rest', 'rlhf', 'roi', 'saas', 'sdk', 'seo', 'sft', 'sla', 'slas', 'sme', 'sop', 'sops',
  'sql', 'ssh', 'sso', 'tts', 'ui', 'ux', 'va', 'vpn', 'xml',
]);

function formatKeywordDisplay(rawWord) {
  const clean = String(rawWord || '').trim();
  if (!clean) return '';
  if (UPPER_TECH_TOKENS.has(clean.toLowerCase())) return clean.toUpperCase();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

/** #8 Compute live ATS Keyword Gap Diff (Matched vs Missing employer keywords + coverage %). */
export function computeAtsKeywordDiff(docText = '', job = null) {
  if (!job) return { matched: [], missing: [], totalMatched: 0, totalKeywords: 0, coveragePct: 100 };
  const resumeRoots = new Set(tokens(String(docText || '')).map(wordRoot));
  const kwMap = jobKeywords(job);
  const seenRoots = new Set();
  const candidates = [];
  for (const rawWord of tokens(`${job.title || ''} ${job.description || ''}`)) {
    const root = wordRoot(rawWord);
    const weight = kwMap.get(root) || 0;
    if (weight < 3 || seenRoots.has(root) || !/^[a-z0-9+#.-]{3,}$/i.test(rawWord)) continue;
    seenRoots.add(root);
    candidates.push({ word: rawWord, root, weight, hit: resumeRoots.has(root) });
  }
  candidates.sort((a, b) => b.weight - a.weight);
  const top = candidates.slice(0, 14);
  const matched = top.filter(c => c.hit).map(c => c.word);
  const missing = top.filter(c => !c.hit).map(c => c.word);
  const totalKeywords = top.length;
  const totalMatched = matched.length;
  const coveragePct = totalKeywords ? Math.round((totalMatched / totalKeywords) * 100) : 100;
  return {
    matched: matched.slice(0, 8),
    missing: missing.slice(0, 6),
    totalMatched,
    totalKeywords,
    coveragePct,
  };
}

/** #8 1-Click ATS Bullet Injector: weave a truthful, editable bullet containing `keyword` into Experience / Cover Letter. */
export function injectAtsKeywordBullet(docText = '', keyword = '', { kind = 'resume', job = null } = {}) {
  const cleanKw = String(keyword || '').trim();
  const baseText = String(docText || '');
  if (!cleanKw) return baseText;
  const kwLabel = formatKeywordDisplay(cleanKw);
  const fam = detectRoleFamily(job);
  const sentence =
    fam === 'ai'
      ? `Applied ${kwLabel} across daily evaluation and QA workflows with documented rubric compliance and turnaround accuracy.`
      : fam === 'tech'
        ? `Leveraged ${kwLabel} in production workflows to maintain reliable delivery, clean documentation, and measurable quality standards.`
        : fam === 'ops'
          ? `Utilized ${kwLabel} across high-volume remote operations to uphold SLA targets, clear communication, and consistent accuracy.`
          : `Applied ${kwLabel} across daily deliverables with documented quality control, clear reporting, and on-time execution.`;

  if (baseText.toLowerCase().includes(sentence.toLowerCase())) return baseText;

  if (kind === 'cover') {
    const bulletLine = `• ${sentence}`;
    if (/\n(Sincerely,|Respectfully yours,|Best regards,|Best,)/i.test(baseText)) {
      return baseText.replace(/\n(Sincerely,|Respectfully yours,|Best regards,|Best,)/i, `\n${bulletLine}\n\n$1`);
    }
    return `${baseText.trimEnd()}\n\n${bulletLine}`;
  }

  if (kind === 'dm' || kind === 'linkedin') {
    return `${baseText.trimEnd()}\n• ${sentence}`;
  }

  // Résumé: weave directly after the first bullet cluster under WORK EXPERIENCE (or before SKILLS / at end)
  const lines = baseText.split('\n');
  const expHeadingRe = /^(?:WORK\s+EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|EMPLOYMENT\s+HISTORY|EXPERIENCE|RELEVANT\s+EXPERIENCE(?:\s+HIGHLIGHTS)?)\s*:?\s*$/i;
  let inExp = false;
  let lastFirstRoleBulletIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = cleanMarkdownHeading(lines[i]).replace(/\*\*/g, '').trim();
    if (!inExp && expHeadingRe.test(trimmed)) {
      inExp = true;
      continue;
    }
    if (inExp) {
      if (trimmed && isHeading(trimmed) && !expHeadingRe.test(trimmed)) break;
      if (bullet.test(trimmed)) {
        lastFirstRoleBulletIdx = i;
      } else if (lastFirstRoleBulletIdx !== -1 && trimmed === '') {
        break;
      }
    }
  }
  const bulletLine = `• ${sentence}`;
  if (lastFirstRoleBulletIdx !== -1) {
    lines.splice(lastFirstRoleBulletIdx + 1, 0, bulletLine);
    return lines.join('\n');
  }

  const skillsIdx = lines.findIndex(l => /^(?:CORE\s+COMPETENCIES|SKILLS|TECHNICAL\s+SKILLS|TOOLS\s*&\s*SKILLS)\b/i.test(l.trim()));
  if (skillsIdx > 0) {
    lines.splice(skillsIdx, 0, bulletLine, '');
    return lines.join('\n');
  }
  return `${baseText.trimEnd()}\n${bulletLine}`;
}

function isHeading(value) {
  const cleaned = String(value || '').replace(/^#{1,6}\s+/, '').replace(/\*\*/g, '').replace(/[:\s]+$/, '');
  return standardHeadings.test(cleaned);
}

function cleanMarkdownHeading(line) {
  return String(line || '').replace(/^#{1,6}\s+/, '');
}

export function parseInlineBold(line) {
  const source = cleanMarkdownHeading(line);
  const runs = [];
  const pattern = /\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(source)) !== null) {
    if (match.index > lastIndex) {
      runs.push({ text: source.slice(lastIndex, match.index), bold: false });
    }
    runs.push({ text: match[1], bold: true });
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < source.length) {
    runs.push({ text: source.slice(lastIndex), bold: false });
  }
  return runs.length ? runs : [{ text: source, bold: false }];
}

function stripInlineMarkdown(line) {
  return cleanMarkdownHeading(line).replace(/\*\*([^*]+)\*\*/g, '$1');
}

const dateOnlyRe = /^\(?(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+)?(?:19|20)\d{2}(?:\s*[-–—to]+\s*(?:(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+)?(?:19|20)\d{2}|present|current|now))?\)?$/i;
const expSectionRe = /^(?:work\s+experience|professional\s+experience|employment\s+history|experience|projects|education|education and awards)$/i;

function classifyLine(line, index, totalLines, kind, ctx = {}) {
  const plain = stripInlineMarkdown(line).trim();
  if (!plain) return { role: 'blank', plain: '' };
  if (kind === 'resume' && index === 0) return { role: 'name', plain };
  if (
    kind === 'resume' &&
    index <= 4 &&
    plain.length <= 120 &&
    !/[.!?]\s+[A-Z]/.test(plain) &&
    !isHeading(plain) &&
    (index === 1 || /[|•@]/.test(plain) || /^https?:\/\//i.test(plain))
  ) {
    return { role: 'meta', plain };
  }
  if (/^(?:Applying for|Target Role:|Re:)\s+/i.test(plain)) return { role: 'target', plain };
  if (kind === 'resume' && isHeading(plain)) return { role: 'section', plain: plain.replace(/[:\s]+$/, '').toUpperCase() };
  if (kind === 'resume' && dateOnlyRe.test(plain)) return { role: 'date', plain };
  if (
    kind === 'resume' &&
    !bullet.test(plain) &&
    plain.length <= 120 &&
    !/^[a-z]/.test(plain) &&
    !/,\s*[^,]+,/.test(plain) &&
    (/\s\|\s/.test(plain) ||
      (ctx.inExperience &&
        !/[.!?]$/.test(plain) &&
        (ctx.nextIsDate || ctx.nextIsBullet || ctx.afterBreak || /\s[—–]\s/.test(plain))))
  ) {
    return { role: 'subheading', plain };
  }
  if (kind === 'cover' && (/^(Dear\b|Sincerely,|Best regards,|Respectfully yours,|Best,)/i.test(plain) || index === totalLines - 1)) {
    return { role: 'subheading', plain };
  }
  if (bullet.test(plain)) return { role: 'bullet', plain };
  return { role: 'body', plain };
}

function prioritizeBullets(lines, keywords) {
  const ordered = [...lines];
  for (let start = 0; start < lines.length; ) {
    if (!bullet.test(lines[start])) {
      start += 1;
      continue;
    }
    let end = start + 1;
    while (end < lines.length && bullet.test(lines[end])) end += 1;
    const following = lines[end];
    if (!following || isHeading(following) || /\s\|\s/.test(following)) {
      const group = lines.slice(start, end).sort((a, b) => score(b, keywords) - score(a, keywords));
      ordered.splice(start, end - start, ...group);
    }
    start = end;
  }
  return ordered;
}

function findName(line) {
  const name = line.split(/\s*[|•]\s*/)[0];
  return name.length <= 64 &&
    !isHeading(name) &&
    /^[\p{L}][\p{L}.'’, -]+$/u.test(name) &&
    name.trim().split(/\s+/).length >= 2
    ? name.trim()
    : '';
}

function relevantEvidence(lines, keywords) {
  return [
    ...new Set(
      lines
        .map(line => line.replace(bullet, '').trim())
        .filter(
          line =>
            line.length >= 24 &&
            line.length <= 410 &&
            !isHeading(line) &&
            !/@|https?:\/\//i.test(line) &&
            !/\b(?:19|20)\d{2}\s*[-–]\s*(?:(?:19|20)\d{2}|present)\b/i.test(line) &&
            !/\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(?:19|20)\d{2}\b/i.test(line)
        )
    ),
  ]
    .map(line => ({ line, score: score(line, keywords) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(item => item.line);
}

const NON_TOPIC_ROLE_WORDS = new Set([
  'senior', 'junior', 'lead', 'staff', 'principal', 'associate', 'intern', 'internship',
  'specialist', 'analyst', 'engineer', 'engineering', 'developer', 'manager', 'director',
  'coordinator', 'officer', 'representative', 'consultant', 'executive', 'administrator',
  'remote', 'hybrid', 'onsite', 'contract', 'contractor', 'freelance', 'fulltime', 'parttime',
  'global', 'location', 'department', 'status', 'salary', 'role', 'position', 'level', 'mid',
]);

function sharedTopics(evidence, keywords, description) {
  const roots = new Set(evidence.flatMap(line => tokens(line).map(wordRoot)));
  const byRoot = new Map();
  for (const word of tokens(description)) {
    const lower = word.toLowerCase();
    const root = wordRoot(word);
    if (NON_TOPIC_ROLE_WORDS.has(lower) || NON_TOPIC_ROLE_WORDS.has(root)) continue;
    if (roots.has(root) && !byRoot.has(root) && /^[\p{L}][\p{L}+#-]*$/u.test(word)) {
      byRoot.set(root, formatKeywordDisplay(word));
    }
  }
  return [...byRoot.entries()]
    .sort(([a], [b]) => (keywords.get(b) || 0) - (keywords.get(a) || 0))
    .slice(0, 4)
    .map(([, word]) => word);
}

function formatBulletLine(line) {
  const cleaned = String(line || '').replace(bullet, '').replace(/\s*[•●▪◦‣]\s*$/, '').trim();
  if (!cleaned) return '';
  return '• ' + cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

const trailingBullet = /\s*[•●▪◦‣]\s*$/;
const standaloneBullet = /^[•●▪◦‣*–—-]\s*$/;

const inlineAllCapsHeading = /^(.*?[,;•|]\s*|https?:\/\/\S+[,;\s]+)?(PROFESSIONAL SUMMARY|WORK EXPERIENCE|RELEVANT EXPERIENCE HIGHLIGHTS|TECHNICAL SKILLS|CORE COMPETENCIES|ADDITIONAL SKILLS|SUMMARY|EXPERIENCE|EDUCATION|SKILLS|CERTIFICATIONS|PROJECTS)(?::|\s+)(.+)$/;
const inlineColonHeading = /^(Summary|Professional Summary|Work Experience|Relevant Experience Highlights|Technical Skills|Core Competencies|Additional Skills|Experience|Education|Skills|Certifications|Projects)\s*:\s*(.+)$/i;

function normalizeResumeLines(rawLines) {
  const expanded = [];
  for (const raw of rawLines) {
    const trimmed = String(raw || '').trim();
    const capsMatch = trimmed.match(inlineAllCapsHeading);
    const colonMatch = !capsMatch && trimmed.match(inlineColonHeading);
    if (capsMatch && (capsMatch[1]?.trim() || capsMatch[3]?.trim())) {
      if (capsMatch[1]?.trim()) expanded.push(capsMatch[1].replace(/[,\s]+$/, '').trim());
      expanded.push(capsMatch[2].toUpperCase());
      if (capsMatch[3]?.trim()) expanded.push(capsMatch[3].trim());
    } else if (colonMatch && colonMatch[2]?.trim()) {
      expanded.push(colonMatch[1].toUpperCase());
      expanded.push(colonMatch[2].trim());
    } else {
      expanded.push(trimmed);
    }
  }
  const out = [];
  for (let i = 0; i < expanded.length; i++) {
    let line = expanded[i].trim();
    if (!line) {
      if (out.length && out[out.length - 1] !== '') out.push('');
      continue;
    }
    if (standaloneBullet.test(line)) {
      if (out.length && out[out.length - 1] && !bullet.test(out[out.length - 1]) && !isHeading(out[out.length - 1])) {
        out[out.length - 1] = '• ' + out[out.length - 1];
      }
      continue;
    }
    if (trailingBullet.test(line) && !bullet.test(line)) {
      line = '• ' + line.replace(trailingBullet, '').trim();
    }
    if (out.length <= 3 && /\+63|\bQuezon City\b|\bManila\b|\bMakati\b|\bTaguig\b|\bPasig\b/i.test(line) && !/\bPhilippines\b/i.test(line)) {
      line = `${line}, Philippines`;
    }
    const prev = out[out.length - 1];
    if (
      prev &&
      !isHeading(prev) &&
      !isHeading(line) &&
      !bullet.test(line) &&
      !/[@|]|https?:\/\//i.test(prev) &&
      !/^https?:\/\//i.test(line) &&
      !/\b(?:19|20)\d{2}\s*[-–]|\bPresent\b/i.test(prev) &&
      !/^[A-Z0-9\s–&-]{2,40}$/.test(line) &&
      (/[,;:\-–]$/.test(prev) || (prev.length > 45 && !/[.!?]$/.test(prev) && /^[a-z(]/.test(line)))
    ) {
      out[out.length - 1] = `${prev} ${line}`;
      continue;
    }
    out.push(line);
  }
  while (out.length && out[out.length - 1] === '') out.pop();
  return out;
}

const skillsHeading = /^(skills|additional skills|technical skills|core competencies)$/i;
const summaryHeading = /^(summary|professional summary|profile|objective)$/i;

function reorderSkillsLines(lines, keywords) {
  const out = [...lines];
  let inSkills = false;
  for (let i = 0; i < out.length; i++) {
    const line = out[i];
    if (isHeading(line)) {
      inSkills = skillsHeading.test(stripInlineMarkdown(line).replace(/[:\s]+$/, ''));
      continue;
    }
    if (!inSkills || !line || !line.includes(',')) continue;
    const colonIdx = line.indexOf(':');
    const prefix = colonIdx > 0 && colonIdx < 40 ? line.slice(0, colonIdx + 1) + ' ' : '';
    const rest = prefix ? line.slice(colonIdx + 1).trim() : line;
    const items = rest.split(',').map(s => s.trim()).filter(Boolean);
    if (items.length >= 2) {
      items.sort((a, b) => score(b, keywords) - score(a, keywords));
      out[i] = prefix + items.join(', ');
    }
  }
  return out;
}

function tailorSummaryLines(lines, title, topics) {
  if (!topics.length) return lines;
  const out = [...lines];
  for (let i = 0; i < out.length; i++) {
    if (summaryHeading.test(stripInlineMarkdown(out[i]).replace(/[:\s]+$/, ''))) {
      let j = i + 1;
      while (j < out.length && !out[j]) j += 1;
      if (j < out.length && !isHeading(out[j]) && !out[j].toLowerCase().includes(title.toLowerCase())) {
        const focusText = topics.slice(0, 3).join(', ');
        out[j] = `Targeting ${title} with proven experience in ${focusText}. ${out[j]}`;
      }
      break;
    }
  }
  return out;
}

function computeAtsScore(text, kwMap) {
  let totalWeight = 0;
  let matchedWeight = 0;
  const textRoots = new Set(tokens(text).map(wordRoot));
  for (const [root, weight] of kwMap.entries()) {
    if (weight < 2) continue;
    totalWeight += weight;
    if (textRoots.has(root)) matchedWeight += weight;
  }
  return totalWeight ? Math.min(99, Math.round((matchedWeight / totalWeight) * 100)) : 0;
}

export function buildApplication(resume, job, { tone = 'balanced' } = {}) {
  const lines = normalizeResumeLines(
    resume
      .replace(/\r\n?/g, '\n')
      .trim()
      .split('\n')
      .map(line => line.trim())
  );
  const title = String(job.title || '').trim() || 'this position';
  const company = String(job.company || '').trim();
  const keywords = jobKeywords({ ...job, title });
  const applicant = findName(lines[0]);
  const evidence = relevantEvidence(lines.slice(applicant ? 1 : 0), keywords);
  const topics = sharedTopics(evidence, keywords, job.description || '');
  let prioritized = prioritizeBullets(lines, keywords).map(line => (bullet.test(line) ? formatBulletLine(line) : line));
  prioritized = reorderSkillsLines(prioritized, keywords);
  prioritized = tailorSummaryLines(prioritized, title, topics);
  const opening = prioritized.findIndex(isHeading);
  const insertAt = opening > 0 ? opening : applicant ? 1 : 0;
  const hasExistingBullets = prioritized.some(line => bullet.test(line));
  const hasExperienceSection = prioritized.some(line => isHeading(line) && expSectionRe.test(stripInlineMarkdown(line).replace(/[:\s]+$/, '')));
  const bodyLineCount = prioritized.filter((line, idx) => idx > 0 && line.trim() && !isHeading(line)).length;
  const target = ['', 'Target Role: ' + title + (company ? ' — ' + company : ''), ''];
  if (evidence.length && !hasExistingBullets && !hasExperienceSection && bodyLineCount >= 3) {
    const highlightSet = new Set(evidence.slice(0, 2).map(e => e.toLowerCase()));
    prioritized = prioritized.filter((line, idx) => idx === 0 || isHeading(line) || !highlightSet.has(line.replace(bullet, '').trim().toLowerCase()));
    target.push('Relevant Experience Highlights', ...evidence.slice(0, 2).map(formatBulletLine), '');
  }
  prioritized.splice(insertAt, 0, ...target);

  const todayLabel = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date());
  const greeting = 'Dear ' + (company ? company + ' Hiring Team' : 'Hiring Team') + ',';
  const focus = topics.length ? new Intl.ListFormat('en', { type: 'conjunction' }).format(topics.slice(0, 3)) : '';
  const cover = [
    todayLabel,
    `Re: Application for ${title}${company ? ` — ${company}` : ''}`,
    '',
    greeting,
    '',
  ];

  if (tone === 'concise') {
    cover.push(
      `I am writing to apply for ${title}${company ? ` at ${company}` : ''}.${focus ? ` My background directly covers ${focus}.` : ''}`
    );
    if (evidence.length) {
      cover.push('', ...evidence.slice(0, 2).map(formatBulletLine));
    }
    cover.push('', 'Thank you for your consideration.', '', 'Sincerely,', applicant || '[Your Name]');
  } else if (tone === 'technical') {
    cover.push(
      `I am excited to submit my application for ${title}${company ? ` at ${company}` : ''}. Across hands-on delivery${focus ? ` in ${focus}` : ''}, I bring verified attention to guidelines, structured tooling, and measurable execution:`
    );
    if (evidence.length) {
      cover.push('', ...evidence.map(formatBulletLine));
    }
    cover.push(
      '',
      'I would welcome a conversation to walk through my relevant experience and availability.',
      '',
      'Sincerely,',
      applicant || '[Your Name]'
    );
  } else if (tone === 'ph-formal') {
    cover.push(
      `Good day! I am respectfully applying for the ${title} role${company ? ` at ${company}` : ''}.${focus ? ` My background includes hands-on work in ${focus}, with a focus on consistent quality and timely delivery.` : ''}`
    );
    if (evidence.length) {
      cover.push('', 'Relevant highlights from my experience:', '', ...evidence.map(formatBulletLine));
    }
    cover.push(
      '',
      'I am available for an interview at your convenience and would be glad to discuss how I can support your team.',
      '',
      'Respectfully yours,',
      applicant || '[Your Name]'
    );
  } else if (tone === 'casual') {
    cover.push(
      `Hi ${company ? company + ' team' : 'there'} — I’m applying for the ${title} role.${focus ? ` I’ve worked directly with ${focus} and enjoy fast, async teams.` : ''}`
    );
    if (evidence.length) {
      cover.push('', 'A few relevant highlights:', '', ...evidence.slice(0, 3).map(formatBulletLine));
    }
    cover.push(
      '',
      'Happy to hop on a quick call or share work samples anytime.',
      '',
      'Best,',
      applicant || '[Your Name]'
    );
  } else {
    cover.push('I’m applying for the ' + title + ' role' + (company ? ' at ' + company : '') + '.');
    if (evidence.length) {
      cover.push(
        '',
        focus
          ? 'My experience in ' + focus + ' aligns closely with what you’re looking for:'
          : 'Here are a few relevant highlights from my background:',
        '',
        ...evidence.map(formatBulletLine)
      );
    }
    cover.push(
      '',
      'Thank you for reviewing my application. I’d welcome the opportunity to discuss how I could contribute to your team.',
      '',
      'Sincerely,',
      applicant || '[Your Name]'
    );
  }

  // #64 Auto-embed Secret Code-Word if detected in job description
  const secretTrap = detectSecretCodeWord(job);
  if (secretTrap?.codeWord) {
    cover.splice(2, 0, `[Verification Code: ${secretTrap.codeWord}]`);
  }

  // #58 Smart Portfolio URL extractor from résumé
  const portfolioUrl = (resume.match(/https?:\/\/[^\s,;)]+/i) || [])[0] || '';

  const dmHighlight = evidence[0]
    ? /^(?:annotated|performed|managed|supported|built|developed|led|created|delivered|executed|analyzed|designed|reviewed|evaluated|operated|organized|identified|completed|generated|documented|assembled|diagnosed|assisted|streamlined|validated)\b/i.test(evidence[0])
      ? `In my recent work, I ${evidence[0].charAt(0).toLowerCase()}${evidence[0].slice(1).replace(/\.$/, '')}.`
      : `A quick highlight from my background: ${evidence[0].replace(/\.$/, '')}.`
    : `My background in ${focus || 'this area'} aligns closely with what you’re looking for.`;
  const dm = [
    `Hi ${company ? company + ' team' : 'there'} — I just applied for the ${title} role and wanted to share a quick note.`,
    dmHighlight,
    ...(portfolioUrl ? [`Portfolio / proof of work: ${portfolioUrl}`] : []),
    `Happy to share work samples or jump on a quick call anytime. Best, ${applicant || '[Your Name]'}`,
  ].join('\n\n');

  const linkedinHeadline = [
    applicant || 'Candidate',
    title,
    ...(topics.length ? topics.slice(0, 3) : []),
  ].join(' | ');
  const linkedin = [
    'LINKEDIN HEADLINE',
    linkedinHeadline,
    '',
    'ABOUT',
    `Detail-oriented specialist targeting ${title}${focus ? ` with hands-on experience in ${focus}` : ''}.`,
    ...(evidence.length ? ['', 'Key highlights:', ...evidence.slice(0, 3).map(formatBulletLine)] : []),
  ].join('\n');

  // #55 ATS Screening Form Q&A Speed-Fill Vault
  const qa = [
    `ATS SCREENING Q&A VAULT — ${title.toUpperCase()}${company ? ` (${company.toUpperCase()})` : ''}`,
    ...(secretTrap ? ['', `🔑 SECRET ATTENTION-CHECK CODE WORD: "${secretTrap.codeWord}" (Include verbatim where requested)`] : []),
    '',
    '1. WHY ARE YOU A STRONG FIT FOR THIS ROLE?',
    `I bring hands-on experience in ${focus || 'remote execution, quality assurance, and structured guidelines'} aligned directly with ${company || 'your team'}'s workflow. ${evidence[0] ? evidence[0] : 'I consistently meet high accuracy and turnaround SLAs in asynchronous remote environments.'}`,
    '',
    '2. WFH HARDWARE, FIBER ISP & BROWNOUT BACKUP SETUP (PH REMOTE)',
    '• Primary Workstation: Modern multi-core PC/Laptop (16GB+ RAM, SSD, dual-screen capable, noise-canceling headset)',
    '• Primary Internet: High-speed Fiber connection (100+ Mbps symmetrical, low latency)',
    '• Redundancy: Dedicated 5G/LTE mobile data backup + UPS / power station backup for uninterrupted uptime',
    '',
    '3. AVAILABILITY, NOTICE PERIOD & MANILA (PHT / UTC+8) TIMEZONE OVERLAP',
    '• Notice Period: Available immediately / flexible transition',
    '• Schedule: Comfortable with asynchronous delivery as well as US, UK/EU, AU, or APAC overlap hours from Manila (UTC+8).',
    '',
    '4. EXPECTED COMPENSATION RANGE',
    'Open to discussing a fair market rate aligned with the full scope and responsibilities of the role (flexible for long-term remote stability).',
    ...(portfolioUrl ? ['', '5. PORTFOLIO / WORK SAMPLES', portfolioUrl] : []),
  ].join('\n');

  // #56 Post-Interview Thank-You & #57 3-Step Cold Outreach Sequence
  const followup = [
    `POST-INTERVIEW THANK-YOU & 3-STEP OUTREACH — ${title.toUpperCase()}`,
    '',
    '=== POST-INTERVIEW THANK-YOU EMAIL ===',
    `Subject: Thank you — ${title} Interview (${applicant || '[Your Name]'})`,
    `Hi [Interviewer Name],\n\nThank you for speaking with me today about the ${title} opening${company ? ` at ${company}` : ''}. Discussing your team's priorities around ${focus || 'quality and execution'} made me even more excited about contributing from day one.${portfolioUrl ? `\n\nAs mentioned, here is my portfolio/work link for quick reference: ${portfolioUrl}` : ''}\n\nPlease let me know if I can share anything else.\n\nBest regards,\n${applicant || '[Your Name]'}`,
    '',
    '=== STEP 1 (DAY 0) · COLD HIRING-MANAGER INTRO ===',
    `Subject: ${title} Candidate — ${applicant || '[Your Name]'}`,
    `Hi [Hiring Manager], I just submitted my application for ${title}${company ? ` at ${company}` : ''}. ${dmHighlight} Would love to be on your radar!`,
    '',
    '=== STEP 2 (DAY 4) · POLITE VALUE BUMP ===',
    `Hi [Hiring Manager], circling back briefly on my ${title} application — I am ready to complete any trial rubric or practical assessment whenever helpful. Thanks again!`,
    '',
    '=== STEP 3 (DAY 10) · GRACEFUL CLOSE ===',
    `Hi [Hiring Manager], one final check-in regarding the ${title} role${company ? ` at ${company}` : ''}. If timing has shifted, I would still love to stay connected for future openings. Wishing your team a great week!`,
  ].join('\n');

  return {
    resume: prioritized.join('\n').trim().replace(/\n{3,}/g, '\n\n'),
    cover: cover.join('\n'),
    dm,
    linkedin,
    qa,
    followup,
  };
}

const WIN_ANSI_MAP = new Map([
  ['\u2022', 0x95], // •
  ['\u2013', 0x96], // –
  ['\u2014', 0x97], // —
  ['\u2018', 0x91], // ‘
  ['\u2019', 0x92], // ’
  ['\u201c', 0x93], // “
  ['\u201d', 0x94], // ”
  ['\u2026', 0x85], // …
  ['\u2122', 0x99], // ™
  ['\u20ac', 0x80], // €
]);

function encodeWinAnsi(text) {
  const out = [];
  for (const ch of String(text || '')) {
    const code = ch.charCodeAt(0);
    if (ch === '\\' || ch === '(' || ch === ')') {
      out.push(0x5c, code);
    } else if (code >= 0x20 && code <= 0x7e) {
      out.push(code);
    } else if (WIN_ANSI_MAP.has(ch)) {
      const byte = WIN_ANSI_MAP.get(ch);
      out.push(0x5c, ...byte.toString(8).padStart(3, '0').split('').map(c => c.charCodeAt(0)));
    } else if (code >= 0xa0 && code <= 0xff) {
      out.push(0x5c, ...code.toString(8).padStart(3, '0').split('').map(c => c.charCodeAt(0)));
    } else {
      out.push(0x3f); // ?
    }
  }
  return String.fromCharCode(...out);
}

function estimateCharWidth(ch, fontSize, bold) {
  if (ch === ' ') return fontSize * 0.28;
  if ('ijlI.,:;\'!|'.includes(ch)) return fontSize * 0.26;
  if ('mwMW@#%&'.includes(ch)) return fontSize * 0.78;
  return fontSize * (bold ? 0.56 : 0.51);
}

function wrapRuns(runs, maxWidth, fontSize, forceBold) {
  const tokens = [];
  for (const run of runs) {
    const bold = forceBold || run.bold;
    const parts = run.text.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      let width = 0;
      for (const ch of part) width += estimateCharWidth(ch, fontSize, bold);
      tokens.push({ text: part, bold, width, isSpace: /^\s+$/.test(part) });
    }
  }

  const lines = [];
  let current = [];
  let currentWidth = 0;
  for (const token of tokens) {
    if (token.isSpace && current.length === 0) continue;
    if (currentWidth + token.width > maxWidth && current.length > 0 && !token.isSpace) {
      while (current.length && current[current.length - 1].isSpace) current.pop();
      lines.push(current);
      current = [token];
      currentWidth = token.width;
    } else {
      current.push(token);
      currentWidth += token.width;
    }
  }
  while (current.length && current[current.length - 1].isSpace) current.pop();
  if (current.length) lines.push(current);
  return lines.length ? lines : [[]];
}

export function buildPdfBlob(value, kind = 'resume', { template = 'classic', margins = 'standard', autoFit = true, _scale = 1 } = {}) {
  const pageWidth = 612;
  const pageHeight = 792;
  const marginMap = { compact: 38, standard: template === 'minimal' ? 58 : 52, wide: 68 };
  const marginX = marginMap[margins] || marginMap.standard;
  const topY = pageHeight - (margins === 'compact' ? 40 : 54);
  const bottomY = margins === 'compact' ? 40 : 54;
  const maxWidth = pageWidth - marginX * 2;
  const sc = _scale;

  const rawLines = String(value || '').replace(/\r\n?/g, '\n').split('\n');
  const pages = [[]];
  let y = topY;

  const ensureSpace = needed => {
    if (y - needed < bottomY) {
      pages.push([]);
      y = topY;
    }
  };

  rawLines.forEach((rawLine, index) => {
    const { role } = classifyLine(rawLine, index, rawLines.length, kind);
    const nextRole = index + 1 < rawLines.length ? classifyLine(rawLines[index + 1], index + 1, rawLines.length, kind).role : 'eof';
    if (role === 'blank') {
      y -= 7 * sc;
      return;
    }

    const isModern = template === 'modern';
    const isMinimal = template === 'minimal';
    const styles = {
      name: { size: 16 * sc, leading: 21 * sc, bold: true, firstIndent: 0, wrapIndent: 0, spaceBefore: 0, spaceAfter: 3 * sc, color: '0.07 0.09 0.12 rg', center: kind === 'resume' },
      meta: { size: 9.2 * sc, leading: 13 * sc, bold: false, firstIndent: 0, wrapIndent: 0, spaceBefore: 0, spaceAfter: 3 * sc, color: '0.29 0.33 0.39 rg', center: kind === 'resume', headerRule: kind === 'resume' && nextRole !== 'meta' },
      target: { size: 9.5 * sc, leading: 14 * sc, bold: true, firstIndent: 0, wrapIndent: 0, spaceBefore: 4 * sc, spaceAfter: 5 * sc, color: isModern ? '0.09 0.36 0.23 rg' : '0.22 0.25 0.31 rg', center: kind === 'resume' },
      section: { size: 10.5 * sc, leading: 15 * sc, bold: true, firstIndent: 0, wrapIndent: 0, spaceBefore: 12 * sc, spaceAfter: 6 * sc, color: isModern ? '0.09 0.36 0.23 rg' : '0.07 0.09 0.12 rg', rule: !isMinimal, keepNext: 24 * sc },
      subheading: { size: 10 * sc, leading: 14.5 * sc, bold: true, firstIndent: 0, wrapIndent: 0, spaceBefore: 5 * sc, spaceAfter: 2 * sc, color: '0.07 0.09 0.12 rg', keepNext: 18 * sc },
      bullet: { size: 9.8 * sc, leading: 14 * sc, bold: false, firstIndent: 8, wrapIndent: 19, spaceBefore: 1 * sc, spaceAfter: 2 * sc, color: '0.12 0.15 0.18 rg' },
      body: { size: 9.8 * sc, leading: 14.2 * sc, bold: false, firstIndent: 0, wrapIndent: 0, spaceBefore: 1 * sc, spaceAfter: 3 * sc, color: '0.12 0.15 0.18 rg' },
    };
    const style = styles[role] || styles.body;
    if (style.keepNext) ensureSpace(style.leading + style.keepNext);
    y -= style.spaceBefore;

    let runs = role === 'section' ? [{ text: stripInlineMarkdown(rawLine).replace(/[:\s]+$/, '').toUpperCase(), bold: true }] : parseInlineBold(rawLine);
    if (role === 'bullet') {
      const firstText = runs[0]?.text || '';
      const stripped = firstText.replace(bullet, '');
      const capStripped = stripped ? stripped.charAt(0).toUpperCase() + stripped.slice(1) : '';
      runs = [{ text: '•  ', bold: true }, { text: capStripped, bold: runs[0]?.bold || false }, ...runs.slice(1)];
    }

    const wrapped = wrapRuns(runs, maxWidth - style.wrapIndent, style.size, style.bold);
    for (let i = 0; i < wrapped.length; i++) {
      ensureSpace(style.leading);
      const lineTokens = wrapped[i];
      const lineWidth = lineTokens.reduce((sum, tok) => {
        let w = 0;
        for (const ch of tok.text) w += estimateCharWidth(ch, style.size, tok.bold);
        return sum + w;
      }, 0);
      const lineX = style.center
        ? Math.max(marginX, (pageWidth - lineWidth) / 2)
        : marginX + (i === 0 ? style.firstIndent : style.wrapIndent);
      const ops = [style.color, 'BT', `${lineX.toFixed(2)} ${y.toFixed(2)} Td`];
      let activeBold = null;
      for (const tok of lineTokens) {
        if (tok.bold !== activeBold) {
          activeBold = tok.bold;
          ops.push(`/${activeBold ? 'F2' : 'F1'} ${style.size} Tf`);
        }
        ops.push(`(${encodeWinAnsi(tok.text)}) Tj`);
      }
      ops.push('ET');
      pages[pages.length - 1].push(ops.join('\n'));
      y -= style.leading;
    }

    if (style.rule || style.headerRule) {
      const ruleY = y + style.leading - 5;
      const ruleColor = isModern ? '0.42 0.71 0.55 RG' : '0.12 0.16 0.22 RG';
      pages[pages.length - 1].push(`${ruleColor} 1.0 w ${marginX} ${ruleY.toFixed(2)} m ${pageWidth - marginX} ${ruleY.toFixed(2)} l S`);
      if (style.headerRule) y -= 6;
    }
    y -= style.spaceAfter;
  });

  if (autoFit && _scale === 1 && kind === 'resume' && pages.length === 2 && pages[1].length <= 10) {
    return buildPdfBlob(value, kind, { template, margins: 'compact', autoFit: false, _scale: 0.9 });
  }

  // Assemble PDF 1.4 objects
  const objects = [];
  const addObj = body => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pagesId = addObj(''); // placeholder
  const pageIds = [];

  for (const cmds of pages) {
    const stream = cmds.join('\n');
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}

function xmlEscape(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeZipBlob(files, mime) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, content } of files) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(content);
    const crc = crc32(data);
    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 0, true); // store
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);
    localParts.push(lh, data);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centralParts.push(ch);

    offset += lh.length + data.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: mime });
}

export function buildDocxBlob(value, kind = 'resume') {
  const rawLines = String(value || '').replace(/\r\n?/g, '\n').split('\n');
  const paragraphs = rawLines.map((rawLine, index) => {
    const { role } = classifyLine(rawLine, index, rawLines.length, kind);
    const nextRole = index + 1 < rawLines.length ? classifyLine(rawLines[index + 1], index + 1, rawLines.length, kind).role : 'eof';
    if (role === 'blank') return '<w:p><w:pPr><w:spacing w:after="60"/></w:pPr></w:p>';
    const isName = role === 'name';
    const isMeta = role === 'meta';
    const isSection = role === 'section';
    const isSub = role === 'subheading' || role === 'target';
    const isBullet = role === 'bullet';

    let pPr = '<w:spacing w:after="80" w:line="276" w:lineRule="auto"/>';
    if (isName && kind === 'resume') {
      pPr = '<w:jc w:val="center"/><w:spacing w:after="40"/>';
    } else if (isMeta && kind === 'resume') {
      pPr = nextRole !== 'meta'
        ? '<w:jc w:val="center"/><w:spacing w:after="140"/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="6" w:color="1F2937"/></w:pBdr>'
        : '<w:jc w:val="center"/><w:spacing w:after="40"/>';
    } else if (role === 'target' && kind === 'resume') {
      pPr = '<w:jc w:val="center"/><w:spacing w:before="60" w:after="80"/>';
    } else if (isSection) {
      pPr = '<w:keepNext/><w:spacing w:before="200" w:after="80"/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="3" w:color="1F2937"/></w:pBdr>';
    } else if (isSub) {
      pPr = '<w:keepNext/><w:spacing w:before="100" w:after="40" w:line="276" w:lineRule="auto"/>';
    } else if (isBullet) {
      pPr = '<w:spacing w:after="60" w:line="276" w:lineRule="auto"/><w:ind w:left="360" w:hanging="220"/>';
    }

    const sz = isName ? 32 : isSection ? 22 : 20; // half-points
    const runs = isSection
      ? [{ text: stripInlineMarkdown(rawLine).replace(/[:\s]+$/, '').toUpperCase(), bold: true }]
      : parseInlineBold(rawLine);

    const runXml = runs
      .map(r => {
        const bold = isName || isSection || isSub || r.bold;
        const rPr = `<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="${sz}"/>${bold ? '<w:b/>' : ''}</w:rPr>`;
        return `<w:r>${rPr}<w:t xml:space="preserve">${xmlEscape(r.text)}</w:t></w:r>`;
      })
      .join('');

    return `<w:p><w:pPr>${pPr}</w:pPr>${runXml}</w:p>`;
  });

  const docXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    paragraphs.join('') +
    '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr>' +
    '</w:body></w:document>';

  const contentTypes =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '</Types>';

  const rels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';

  return makeZipBlob(
    [
      { name: '[Content_Types].xml', content: contentTypes },
      { name: '_rels/.rels', content: rels },
      { name: 'word/document.xml', content: docXml },
    ],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
}

function downloadDraft(value, title, kind, format = 'pdf', template = 'classic', { margins = 'standard', customName = '' } = {}) {
  const blob = format === 'docx' ? buildDocxBlob(value, kind) : buildPdfBlob(value, kind, { template, margins });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeCustom = String(customName || '')
    .trim()
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  const safeTitle = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
  anchor.href = url;
  const prefix = kind === 'resume' ? 'resume' : kind === 'dm' ? 'recruiter-dm' : kind === 'linkedin' ? 'linkedin-bio' : 'cover-letter';
  anchor.download = (safeCustom || [prefix, safeTitle].filter(Boolean).join('-')) + '.' + format;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function lintDraftText(text) {
  const issues = [];
  const typos = /\b(teh|recieve|seperate|experiance|managment|responsable|occured|definately|accomodate)\b/gi;
  const foundTypos = [...new Set((text.match(typos) || []).map(w => w.toLowerCase()))];
  if (foundTypos.length) issues.push(`Possible typos: ${foundTypos.join(', ')}`);
  const cliches = /\b(hardworking|team player|think outside the box|synergy|self-starter|go-getter|responsible for|helped with|worked on|assisted with)\b/gi;
  const foundCliches = [...new Set((text.match(cliches) || []).map(w => w.toLowerCase()))];
  if (foundCliches.length) issues.push(`Strengthen phrasing: ${foundCliches.join(', ')}`);
  const aiSlop = /\b(i am writing to express my interest|thrilled to apply|esteemed organization|testament to|delve into|fast-paced environment)\b/gi;
  const foundSlop = [...new Set((text.match(aiSlop) || []).map(w => w.toLowerCase()))];
  if (foundSlop.length) issues.push(`Generic/AI phrasing: ${foundSlop.join(', ')}`);
  const startVerbs = new Map();
  for (const line of String(text || '').split('\n')) {
    const m = line.trim().match(/^[•*-]\s+([A-Za-z]+)/);
    if (m) {
      const v = m[1].toLowerCase();
      startVerbs.set(v, (startVerbs.get(v) || 0) + 1);
    }
  }
  const repeated = [...startVerbs.entries()].filter(([, n]) => n >= 3).map(([v, n]) => `${v} (${n}x)`);
  if (repeated.length) issues.push(`Repeated starter verbs: ${repeated.join(', ')}`);
  return issues;
}

function polishDraftLocally(text, kind) {
  const verbUpgrades = [
    [/^•\s*Helped\s+with\b/i, '• Supported and delivered'],
    [/^•\s*Assisted\s+with\b/i, '• Executed and supported'],
    [/^•\s*Worked\s+on\b/i, '• Delivered'],
    [/^•\s*Responsible\s+for\b/i, '• Managed'],
    [/^•\s*Practiced\b/i, '• Executed'],
  ];
  return String(text || '')
    .split('\n')
    .map(line => {
      let next = line.replace(/\s{2,}/g, ' ').replace(/\s+([,.;!?])/g, '$1');
      if (kind === 'resume') {
        for (const [pattern, rep] of verbUpgrades) {
          if (pattern.test(next)) {
            next = next.replace(pattern, rep);
            break;
          }
        }
      }
      return next;
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function initApplication({ getResume, onGenerated, onMissingResume, onSaveCleanResume, onSaveDraft, onApplyAndSave, onGeminiKeyChange, hasServerAiKey, saveVaultAiKey }) {
  const dialog = document.createElement('dialog');
  dialog.id = 'apply-dialog';
  dialog.className = 'application-dialog';
  dialog.setAttribute('aria-labelledby', 'application-heading');
  dialog.innerHTML = `
    <div class="application-shell">
      <div class="application-header">
        <div>
          <div class="sl-modal-kicker"><span class="sl-diamond" aria-hidden="true"><span>!</span></span><span>SYSTEM APPLICATION FORGE</span></div>
          <h2 id="application-heading">TAILORED APPLICATION DRAFTS</h2>
          <p class="application-job"></p>
        </div>
        <div class="application-header-right">
          <button type="button" class="application-expand" aria-pressed="false" title="Expand modal width">⛶ Expand</button>
          <button type="button" class="application-close sl-close-btn" aria-label="Close application drafts">✕ Close</button>
        </div>
      </div>
      <div class="application-toolbar">
        <div class="application-toolbar-top">
          <div role="tablist" aria-label="Application documents" class="application-tabs">
            <button type="button" id="application-resume-tab" role="tab" aria-selected="true" aria-controls="application-panel" data-application-tab="resume">Tailored Résumé</button>
            <button type="button" id="application-cover-tab" role="tab" aria-selected="false" aria-controls="application-panel" data-application-tab="cover" tabindex="-1">Cover Letter</button>
            <button type="button" id="application-dm-tab" role="tab" aria-selected="false" aria-controls="application-panel" data-application-tab="dm" tabindex="-1">Recruiter DM</button>
            <button type="button" id="application-linkedin-tab" role="tab" aria-selected="false" aria-controls="application-panel" data-application-tab="linkedin" tabindex="-1">LinkedIn Bio</button>
            <button type="button" id="application-qa-tab" role="tab" aria-selected="false" aria-controls="application-panel" data-application-tab="qa" tabindex="-1">ATS Q&amp;A</button>
            <button type="button" id="application-followup-tab" role="tab" aria-selected="false" aria-controls="application-panel" data-application-tab="followup" tabindex="-1">3-Step Outreach</button>
          </div>
          <div class="application-tones" role="group" aria-label="Draft tone">
            <button type="button" data-tone="balanced" aria-pressed="true">Balanced</button>
            <button type="button" data-tone="concise" aria-pressed="false">Concise</button>
            <button type="button" data-tone="technical" aria-pressed="false">Technical</button>
            <button type="button" data-tone="ph-formal" aria-pressed="false">PH Formal</button>
            <button type="button" data-tone="casual" aria-pressed="false">Startup Casual</button>
          </div>
        </div>
        <div class="application-controls-row">
          <select class="application-template" aria-label="Document template">
            <option value="classic">Classic ATS</option>
            <option value="modern">Modern</option>
            <option value="minimal">Minimal</option>
          </select>
          <select class="application-margins" aria-label="Page margins">
            <option value="standard">Margins: Standard</option>
            <option value="compact">Margins: Compact</option>
            <option value="wide">Margins: Wide</option>
          </select>
          <select class="application-polish-mode" aria-label="AI Polish mode">
            <option value="ats">ATS Boost</option>
            <option value="tighten">Tighten</option>
            <option value="impact">Impact</option>
          </select>
          <button type="button" class="application-ai-polish" title="Polish current draft (Shift+click to update Gemini AIza key)">✨ Polish AI</button>
          <button type="button" class="application-kw-highlight" aria-pressed="false" title="Highlight matched ATS keywords in preview">🔍 Keywords</button>
          <button type="button" class="application-fit-page" hidden title="Compact spacing & trim extra blank lines to fit 1 page">📄 Fit 1p</button>
          <button type="button" class="application-zoom" aria-pressed="false" title="Toggle 90% / 100% preview zoom">100%</button>
        </div>
      </div>
      <details class="application-options-toggle">
        <summary>⚙ Custom AI instruction, sections &amp; export filename</summary>
        <div class="application-custom-bar">
          <input type="search" autocomplete="off" data-form-type="other" data-1p-ignore="true" data-lpignore="true" class="application-ai-note" maxlength="160" placeholder="Custom AI instruction (e.g. mention US night shift, keep under 150 words)">
          <input type="search" autocomplete="off" data-form-type="other" data-1p-ignore="true" data-lpignore="true" class="application-filename" maxlength="80" placeholder="Custom export filename (optional)">
        </div>
        <div class="application-section-toggles">
          <label><input type="checkbox" class="application-opt-target"> Show Target Role banner</label>
          <label><input type="checkbox" class="application-opt-portfolio" checked> Include Portfolio URL</label>
          <button type="button" class="mini-pill application-add-bullet-bank">+ Insert Quantified Bullet</button>
          <button type="button" class="mini-pill application-add-pivot">+ BPO→AI Career Pivot Line</button>
        </div>
      </details>
      <div class="application-cover-custom" hidden>
        <input type="search" autocomplete="off" data-form-type="other" data-1p-ignore="true" data-lpignore="true" class="cover-recipient" maxlength="64" placeholder="Recruiter / Hiring Lead (optional)">
        <input type="search" autocomplete="off" data-form-type="other" data-1p-ignore="true" data-lpignore="true" class="cover-highlight" maxlength="180" placeholder="Custom highlight or metric to include (optional)">
      </div>
      <div class="application-keywords-bar" hidden></div>
      <div class="application-lint-bar" hidden></div>
      <div id="application-panel" class="application-body" role="tabpanel" aria-labelledby="application-resume-tab">
        <div class="application-edit-split">
          <label class="application-edit-area" hidden>
            <span>Edit document text (updates preview live)</span>
            <textarea spellcheck="true"></textarea>
          </label>
          <article class="application-paper" data-template="classic" aria-label="Document preview"></article>
        </div>
        <div class="application-compare-grid" hidden>
          <section class="application-compare-col">
            <header class="application-compare-label">Before</header>
            <article class="application-paper application-paper-before" data-template="classic" aria-label="Before document"></article>
          </section>
          <section class="application-compare-col">
            <header class="application-compare-label is-after">After (Tailored / Polished)</header>
            <article class="application-paper application-paper-after" data-template="classic" aria-label="After document"></article>
          </section>
        </div>
      </div>
      <div class="application-footer">
        <div class="application-stats-bar">
          <span class="application-stats" aria-live="polite"></span>
          <div class="application-ats-meter" hidden title="ATS Keyword Match">
            <span class="application-ats-label">ATS</span>
            <div class="application-ats-track"><div class="application-ats-fill"></div></div>
          </div>
        </div>
        <div class="application-footer-groups">
          <div class="application-footer-actions application-footer-tools">
            <button type="button" class="application-save-clean" hidden>Save clean</button>
            <button type="button" class="application-save-pipeline">Save Pipeline</button>
            <button type="button" class="application-undo-polish" hidden>Undo polish</button>
            <button type="button" class="application-compare">Before / After</button>
            <button type="button" class="application-diff">Diff</button>
            <button type="button" class="application-plain-ats" aria-pressed="false" title="Preview raw stripped plain-text as Workday / Taleo / Greenhouse ATS parsers read it">Plain ATS</button>
            <button type="button" class="application-edit">Edit</button>
            <button type="button" class="application-print">Print</button>
          </div>
          <div class="application-footer-actions application-footer-exports">
            <button type="button" class="application-copy">Copy</button>
            <button type="button" class="application-packet" title="Download all tailored drafts (Résumé + Cover + DM + ATS Q&A) in one clean packet">⬇ Packet</button>
            <button type="button" class="application-docx">DOCX</button>
            <button type="button" class="application-download">PDF</button>
            <button type="button" class="application-apply-save">🚀 Apply &amp; Save</button>
          </div>
        </div>
      </div>
    </div>`;
  document.body.append(dialog);

  const panel = dialog.querySelector('#application-panel');
  const paper = dialog.querySelector('.application-paper');
  const compareGrid = dialog.querySelector('.application-compare-grid');
  const paperBefore = dialog.querySelector('.application-paper-before');
  const paperAfter = dialog.querySelector('.application-paper-after');
  const editSplit = dialog.querySelector('.application-edit-split');
  const editArea = dialog.querySelector('.application-edit-area');
  const editButton = dialog.querySelector('.application-edit');
  const compareButton = dialog.querySelector('.application-compare');
  const diffButton = dialog.querySelector('.application-diff');
  const copyButton = dialog.querySelector('.application-copy');
  const editText = dialog.querySelector('textarea');
  const statsEl = dialog.querySelector('.application-stats');
  const atsMeter = dialog.querySelector('.application-ats-meter');
  const atsFill = dialog.querySelector('.application-ats-fill');
  const tonesWrap = dialog.querySelector('.application-tones');
  const templateSelect = dialog.querySelector('.application-template');
  const marginsSelect = dialog.querySelector('.application-margins');
  const aiNoteInput = dialog.querySelector('.application-ai-note');
  const filenameInput = dialog.querySelector('.application-filename');
  const lintBar = dialog.querySelector('.application-lint-bar');
  const optTargetCheck = dialog.querySelector('.application-opt-target');
  const optPortfolioCheck = dialog.querySelector('.application-opt-portfolio');
  const expandBtn = dialog.querySelector('.application-expand');
  const kwHighlightBtn = dialog.querySelector('.application-kw-highlight');
  const fitPageBtn = dialog.querySelector('.application-fit-page');
  const zoomBtn = dialog.querySelector('.application-zoom');
  const applySaveBtn = dialog.querySelector('.application-apply-save');
  const polishModeSelect = dialog.querySelector('.application-polish-mode');
  const aiPolishBtn = dialog.querySelector('.application-ai-polish');
  const undoPolishBtn = dialog.querySelector('.application-undo-polish');
  const saveCleanBtn = dialog.querySelector('.application-save-clean');
  const savePipelineBtn = dialog.querySelector('.application-save-pipeline');
  const coverCustomWrap = dialog.querySelector('.application-cover-custom');
  const keywordsBar = dialog.querySelector('.application-keywords-bar');
  const recipientInput = dialog.querySelector('.cover-recipient');
  const highlightInput = dialog.querySelector('.cover-highlight');
  const toneButtons = [...dialog.querySelectorAll('[data-tone]')];
  const tabs = [...dialog.querySelectorAll('[role="tab"]')];
  const cache = new Map();
  let sourceResume = '';
  let job;
  let draft;
  let kind = 'resume';
  let tone = 'balanced';
  let template = 'classic';
  let margins = 'standard';
  let includeTarget = false;
  let includePortfolio = true;
  let highlightKw = false;
  let zoomCompact = false;
  let editing = false;
  let showDiff = false;
  let showCompare = false;
  let prePolish = { resume: null, cover: null, dm: null, linkedin: null };

  function activeCoverText() {
    let text = draft.cover || '';
    const recipient = recipientInput?.value.trim();
    const highlight = highlightInput?.value.trim();
    if (recipient) text = text.replace(/^(?:Dear|Hi|Hello)\s+[^,\n]+,/m, `Dear ${recipient},`);
    if (highlight) text = text.replace(/\n(Sincerely,|Respectfully yours,|Best regards,|Best,)/m, `\n• ${highlight}\n\n$1`);
    return text;
  }

  let kwInjectMode = 'bullet';

  function getMissingKeywords(text) {
    return computeAtsKeywordDiff(text, job).missing;
  }

  function insertKeywordsIntoDraft(words) {
    if (!words || !words.length) return;
    let next = draft[kind] || '';
    const existingLower = next.toLowerCase();
    const fresh = words.filter(w => !new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(existingLower));
    if (!fresh.length) return;
    const kwList = fresh.join(', ');
    if (/^(?:CORE\s+COMPETENCIES|SKILLS|TECHNICAL\s+SKILLS|TOOLS\s*&\s*SKILLS)\b/im.test(next)) {
      next = next.replace(/^((?:CORE\s+COMPETENCIES|SKILLS|TECHNICAL\s+SKILLS|TOOLS\s*&\s*SKILLS)[^\n]*\n+)([^\n]+)/im, `$1$2, ${kwList}`);
    } else {
      next = next.trimEnd() + `\n\nSKILLS\n${kwList}`;
    }
    draft[kind] = next;
    if (editing) editText.value = next;
    highlightKw = true;
    kwHighlightBtn?.setAttribute('aria-pressed', 'true');
    drawPaper();
    renderMissingKeywords();
    renderLint();
  }

  function injectKeywordBulletIntoDraft(word) {
    if (!word || !draft) return;
    const next = injectAtsKeywordBullet(draft[kind] || '', word, { kind, job });
    draft[kind] = next;
    if (editing) editText.value = next;
    highlightKw = true;
    kwHighlightBtn?.setAttribute('aria-pressed', 'true');
    drawPaper();
    triggerPaperTransmutation();
    renderMissingKeywords();
    renderLint();
  }

  function renderMissingKeywords() {
    if (!keywordsBar || !job) return;
    const diff = computeAtsKeywordDiff(currentDocText(), job);
    if (!diff.totalKeywords) {
      keywordsBar.hidden = true;
      keywordsBar.replaceChildren();
      return;
    }
    keywordsBar.hidden = false;

    const scoreBadge = document.createElement('span');
    scoreBadge.className = `application-kw-score${diff.missing.length === 0 ? ' is-complete' : ''}`;
    scoreBadge.textContent = `ATS GAP DIFF · ${diff.totalMatched}/${diff.totalKeywords} (${diff.coveragePct}%)`;

    const modeToggle = document.createElement('div');
    modeToggle.className = 'application-kw-mode-group';
    const bulletModeBtn = document.createElement('button');
    bulletModeBtn.type = 'button';
    bulletModeBtn.className = `application-kw-mode-btn${kwInjectMode === 'bullet' ? ' is-active' : ''}`;
    bulletModeBtn.textContent = '⚡ +Bullet';
    bulletModeBtn.title = '1-click weaves a truthful editable Experience / Cover bullet containing the keyword';
    bulletModeBtn.addEventListener('click', () => {
      kwInjectMode = 'bullet';
      renderMissingKeywords();
    });
    const skillModeBtn = document.createElement('button');
    skillModeBtn.type = 'button';
    skillModeBtn.className = `application-kw-mode-btn${kwInjectMode === 'skill' ? ' is-active' : ''}`;
    skillModeBtn.textContent = '+Skill';
    skillModeBtn.title = '1-click appends the keyword into your Skills section';
    skillModeBtn.addEventListener('click', () => {
      kwInjectMode = 'skill';
      renderMissingKeywords();
    });
    modeToggle.append(bulletModeBtn, skillModeBtn);

    const matchedChips = diff.matched.slice(0, 4).map(word => {
      const chip = document.createElement('span');
      chip.className = 'application-kw-matched';
      chip.textContent = `✓ ${word}`;
      chip.title = `Matched in current draft: "${word}"`;
      return chip;
    });

    const pills = diff.missing.map(word => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `application-kw-pill${kwInjectMode === 'bullet' ? ' is-bullet-mode' : ''}`;
      btn.textContent = kwInjectMode === 'bullet' ? `⚡ + ${word}` : `+ ${word}`;
      btn.title = editing
        ? `Insert "${word}" at cursor`
        : kwInjectMode === 'bullet'
          ? `1-click weave an editable Experience bullet with "${word}"`
          : `Add "${word}" to Skills`;
      btn.addEventListener('click', () => {
        if (editing) {
          const start = editText.selectionStart ?? editText.value.length;
          const end = editText.selectionEnd ?? start;
          editText.setRangeText(word, start, end, 'end');
          draft[kind] = editText.value;
          drawPaper();
          renderMissingKeywords();
          renderLint();
          editText.focus();
        } else if (kwInjectMode === 'bullet') {
          injectKeywordBulletIntoDraft(word);
        } else {
          insertKeywordsIntoDraft([word]);
        }
      });
      return btn;
    });

    const children = [scoreBadge];
    if (diff.missing.length) {
      children.push(modeToggle);
      const addAllBtn = document.createElement('button');
      addAllBtn.type = 'button';
      addAllBtn.className = 'application-kw-pill application-kw-all';
      addAllBtn.textContent = kwInjectMode === 'bullet' ? `⚡ Weave Top + Skills (${diff.missing.length})` : `+ Add All Skills (${diff.missing.length})`;
      addAllBtn.title = kwInjectMode === 'bullet'
        ? 'Weave top missing keyword as an Experience bullet and add remaining keywords to Skills'
        : 'Insert all missing ATS keywords into your Skills section';
      addAllBtn.addEventListener('click', () => {
        if (kwInjectMode === 'bullet') {
          const [first, ...rest] = diff.missing;
          if (first) injectKeywordBulletIntoDraft(first);
          if (rest.length) insertKeywordsIntoDraft(rest);
        } else {
          insertKeywordsIntoDraft(diff.missing);
        }
      });
      children.push(addAllBtn, ...pills);
    } else {
      const clearSpan = document.createElement('span');
      clearSpan.className = 'application-kw-complete-note';
      clearSpan.textContent = '✦ Full ATS Resonance — All top employer keywords matched!';
      children.push(clearSpan);
    }
    children.push(...matchedChips);
    keywordsBar.replaceChildren(...children);
  }

  function currentDocText() {
    if (kind === 'cover' && !editing) return activeCoverText();
    let text = draft[kind] || '';
    if (kind === 'resume' && !editing && !includeTarget) {
      text = text.replace(/\n*Target Role:[^\n]*\n*/g, '\n\n').replace(/\n{3,}/g, '\n\n');
    }
    if (kind === 'resume' && !editing && !includePortfolio) {
      text = text.replace(/\nhttps?:\/\/[^\s\n]+/gi, '').replace(/\n{3,}/g, '\n\n');
    }
    return text;
  }

  function appendTextWithLinksAndHighlights(container, rawText, kwRegex) {
    const urlOrEmail = /(https?:\/\/[^\s,;)]+|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/gi;
    const parts = rawText.split(urlOrEmail);
    for (const part of parts) {
      if (!part) continue;
      if (/^https?:\/\//i.test(part)) {
        const a = document.createElement('a');
        a.href = part;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = part;
        container.append(a);
      } else if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(part)) {
        const a = document.createElement('a');
        a.href = 'mailto:' + part;
        a.textContent = part;
        container.append(a);
      } else if (kwRegex) {
        const subParts = part.split(kwRegex);
        for (const sp of subParts) {
          if (!sp) continue;
          if (kwRegex.test(sp)) {
            const mark = document.createElement('mark');
            mark.className = 'application-kw-hit';
            mark.textContent = sp;
            container.append(mark);
          } else {
            container.append(document.createTextNode(sp));
          }
          kwRegex.lastIndex = 0;
        }
      } else {
        container.append(document.createTextNode(part));
      }
    }
  }

  function renderPaperInto(targetEl, text, baselineText = '') {
    targetEl.dataset.template = template;
    targetEl.classList.toggle('is-zoom-compact', zoomCompact);
    const origSet = baselineText
      ? new Set(baselineText.split(/\r?\n/).map(l => l.trim().toLowerCase()).filter(Boolean))
      : null;
    let kwRegex = null;
    if (highlightKw && job) {
      const kws = [...new Set(tokens(`${job.title || ''} ${job.description || ''}`).filter(w => w.length >= 3))].slice(0, 18);
      if (kws.length) {
        const escaped = kws.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        kwRegex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
      }
    }
    const lines = text.split('\n');
    let currentSection = '';
    const roles = lines.map((line, index) => {
      const nextLine = stripInlineMarkdown(lines[index + 1] || '').trim();
      const prevLine = stripInlineMarkdown(lines[index - 1] || '').trim();
      const inExperience = expSectionRe.test(currentSection);
      const inSkills = skillsHeading.test(currentSection);
      const classified = classifyLine(line, index, lines.length, kind, {
        inExperience,
        nextIsDate: dateOnlyRe.test(nextLine),
        nextIsBullet: bullet.test(nextLine),
        afterBreak: !prevLine || isHeading(prevLine),
      });
      if (classified.role === 'section') currentSection = classified.plain;
      return { ...classified, inSkills };
    });
    let lastMetaIndex = -1;
    roles.forEach((entry, idx) => {
      if (entry.role === 'meta') lastMetaIndex = idx;
    });
    const elements = [];
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      if (kind === 'resume' && index > 0 && index % 44 === 0 && lines.length > 46) {
        const brk = document.createElement('div');
        brk.className = 'application-page-break';
        brk.textContent = `Page ${Math.floor(index / 44)} / Page ${Math.floor(index / 44) + 1}`;
        elements.push(brk);
      }
      const { role, inSkills } = roles[index];
      const classMap = {
        name: 'application-name',
        meta: 'application-meta',
        target: 'application-target',
        section: 'application-section',
        subheading: 'application-subheading',
        date: 'application-date',
        bullet: 'application-bullet',
      };
      const item = document.createElement('div');
      const isAdded = origSet && line.trim() && !origSet.has(line.trim().toLowerCase());
      item.className = [
        classMap[role] || '',
        index === lastMetaIndex && kind === 'resume' ? 'application-header-end' : '',
        isAdded ? 'application-diff-added' : '',
      ].filter(Boolean).join(' ');
      if (role === 'blank') {
        item.textContent = '\u00a0';
        elements.push(item);
        continue;
      }
      if (role === 'section') {
        item.textContent = stripInlineMarkdown(line).replace(/[:\s]+$/, '').toUpperCase();
        elements.push(item);
        continue;
      }
      if (role === 'subheading' && roles[index + 1]?.role === 'date') {
        item.classList.add('application-job-row');
        const titleSpan = document.createElement('span');
        titleSpan.className = 'application-job-title';
        appendTextWithLinksAndHighlights(titleSpan, stripInlineMarkdown(line), kwRegex);
        const dateSpan = document.createElement('span');
        dateSpan.className = 'application-job-date';
        dateSpan.textContent = stripInlineMarkdown(lines[index + 1]).trim();
        item.append(titleSpan, dateSpan);
        elements.push(item);
        index += 1;
        continue;
      }
      if (inSkills && role === 'body' && /^[^:]{2,36}:\s+\S/.test(stripInlineMarkdown(line))) {
        const plainSkill = stripInlineMarkdown(line);
        const colon = plainSkill.indexOf(':');
        const cat = document.createElement('strong');
        cat.textContent = plainSkill.slice(0, colon + 1) + ' ';
        item.classList.add('application-skill-row');
        item.append(cat);
        appendTextWithLinksAndHighlights(item, plainSkill.slice(colon + 1).trim(), kwRegex);
        elements.push(item);
        continue;
      }
      for (const run of parseInlineBold(line)) {
        if (run.bold) {
          const strong = document.createElement('strong');
          appendTextWithLinksAndHighlights(strong, run.text, kwRegex);
          item.append(strong);
        } else {
          appendTextWithLinksAndHighlights(item, run.text, kwRegex);
        }
      }
      elements.push(item);
    }
    targetEl.replaceChildren(...elements);
  }

  function drawPaper() {
    const currentText = currentDocText();
    const baseline = prePolish[kind] || (kind === 'resume' ? sourceResume : '');
    renderPaperInto(paper, currentText, showDiff ? baseline : '');
    if (showCompare && compareGrid && paperBefore && paperAfter) {
      const beforeText = prePolish[kind] || (kind === 'resume' ? sourceResume : draft[kind] || '');
      renderPaperInto(paperBefore, beforeText, '');
      renderPaperInto(paperAfter, currentText, beforeText);
    }
    const wordsCount = currentText.trim().split(/\s+/).filter(Boolean).length;
    const estPages = Math.max(1, Math.ceil(currentText.split('\n').length / (margins === 'compact' ? 54 : 44)));
    if (fitPageBtn) fitPageBtn.hidden = kind !== 'resume' || estPages <= 1;
    let atsText = 'ATS-ready';
    let meterPct = 0;
    if (job) {
      const kwMap = jobKeywords(job);
      const baseScore = computeAtsScore(sourceResume, kwMap);
      const curScore = computeAtsScore(currentText, kwMap);
      const delta = curScore - baseScore;
      meterPct = curScore;
      atsText = kind === 'resume'
        ? `ATS Match: ${baseScore}% → ${curScore}%${delta > 0 ? ` (+${delta}%)` : ''}`
        : `ATS Match: ${curScore}%`;
    }
    if (atsMeter && atsFill) {
      atsMeter.hidden = !job;
      atsMeter.title = `ATS Keyword Match: ${meterPct}%`;
      atsFill.style.width = `${Math.max(4, meterPct)}%`;
      atsFill.classList.toggle('is-strong', meterPct >= 70);
    }
    const dmNote = kind === 'dm'
      ? ` · ${currentText.length} chars (${currentText.length <= 300 ? '✓ LinkedIn Note <300' : currentText.length <= 600 ? '✓ InMail <600' : '⚠ Long >600'})`
      : '';
    if (statsEl) statsEl.textContent = `${wordsCount} words · ~${estPages} ${estPages === 1 ? 'page' : 'pages'} · ${atsText}${dmNote}`;
  }

  let transmutationTimer = 0;
  function triggerPaperTransmutation() {
    if (!paper || document.documentElement.dataset.fx === 'calm') return;
    paper.classList.remove('is-transmuting');
    void paper.offsetWidth;
    paper.classList.add('is-transmuting');
    clearTimeout(transmutationTimer);
    transmutationTimer = setTimeout(() => paper.classList.remove('is-transmuting'), 580);
  }

  function update() {
    for (const tab of tabs) {
      const active = tab.dataset.applicationTab === kind;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active) panel.setAttribute('aria-labelledby', tab.id);
    }
    if (tonesWrap) tonesWrap.hidden = !['cover', 'dm', 'linkedin', 'followup'].includes(kind);
    if (coverCustomWrap) coverCustomWrap.hidden = kind !== 'cover' || editing;
    if (saveCleanBtn) {
      const cleaned = normalizeResumeLines(sourceResume.split(/\r?\n/).map(l => l.trim())).join('\n');
      saveCleanBtn.hidden = kind !== 'resume' || cleaned === sourceResume.trim() || cleaned.length < Math.max(80, sourceResume.trim().length * 0.7);
    }
    if (undoPolishBtn) undoPolishBtn.hidden = !prePolish[kind];
    for (const btn of toneButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.tone === tone));
    }
    editArea.hidden = !editing;
    editSplit?.classList.toggle('is-editing', editing);
    if (compareGrid) compareGrid.hidden = editing || !showCompare;
    paper.hidden = showCompare && !editing;
    editButton.textContent = editing ? 'Full Preview' : 'Edit';
    compareButton?.setAttribute('aria-pressed', String(!editing && showCompare));
    if (compareButton) compareButton.textContent = showCompare ? 'Single view' : 'Before / After';
    copyButton.textContent = 'Copy';
    if (editing) editText.value = draft[kind];
    drawPaper();
    renderMissingKeywords();
    renderLint();
    panel.scrollTop = 0;
  }

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      kind = tab.dataset.applicationTab;
      update();
    });
    tab.addEventListener('keydown', event => {
      const index = tabs.indexOf(tab);
      const next = {
        ArrowLeft: tabs[(index + tabs.length - 1) % tabs.length],
        ArrowRight: tabs[(index + 1) % tabs.length],
        Home: tabs[0],
        End: tabs.at(-1),
      }[event.key];
      if (!next) return;
      event.preventDefault();
      next.click();
      next.focus();
    });
  }

  for (const btn of toneButtons) {
    btn.addEventListener('click', () => {
      if (!job || btn.dataset.tone === tone) return;
      tone = btn.dataset.tone;
      const key = (job.id || job.url || job.title) + '::' + tone;
      draft = cache.get(key) || buildApplication(sourceResume, job, { tone });
      cache.set(key, draft);
      update();
    });
  }

  function renderLint() {
    if (!lintBar) return;
    const text = editing ? editText.value : currentDocText();
    const issues = lintDraftText(text);
    lintBar.hidden = issues.length === 0;
    if (!issues.length) {
      lintBar.replaceChildren();
      return;
    }
    const msg = document.createElement('span');
    msg.textContent = '⚠ ' + issues.join(' · ');
    const fixBtn = document.createElement('button');
    fixBtn.type = 'button';
    fixBtn.className = 'application-lint-fix';
    fixBtn.textContent = '✨ Fix Phrasing';
    fixBtn.addEventListener('click', () => {
      const fixed = polishDraftLocally(currentDocText(), kind);
      if (fixed && fixed !== currentDocText()) {
        draft[kind] = fixed;
        if (editing) editText.value = fixed;
        drawPaper();
        renderLint();
      }
    });
    lintBar.replaceChildren(msg, fixBtn);
  }

  editText.addEventListener('input', () => {
    draft[kind] = editText.value;
    drawPaper();
    renderMissingKeywords();
    renderLint();
  });
  editButton.addEventListener('click', () => {
    if (!editing && kind === 'cover') draft.cover = activeCoverText();
    editing = !editing;
    update();
    renderLint();
    if (editing) editText.focus();
  });
  compareButton?.addEventListener('click', () => {
    showCompare = !showCompare;
    if (editing && showCompare) editing = false;
    update();
  });
  diffButton?.addEventListener('click', () => {
    showDiff = !showDiff;
    diffButton.setAttribute('aria-pressed', String(showDiff));
    diffButton.textContent = showDiff ? 'Hide diff' : 'Diff';
    drawPaper();
  });
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentDocText());
      copyButton.textContent = 'Copied ✓';
      setTimeout(() => {
        copyButton.textContent = 'Copy';
      }, 1800);
    } catch {
      copyButton.textContent = 'Copy manually';
    }
  });
  templateSelect?.addEventListener('change', () => {
    template = templateSelect.value;
    drawPaper();
  });
  optTargetCheck?.addEventListener('change', () => {
    includeTarget = optTargetCheck.checked;
    drawPaper();
  });
  optPortfolioCheck?.addEventListener('change', () => {
    includePortfolio = optPortfolioCheck.checked;
    drawPaper();
  });
  expandBtn?.addEventListener('click', () => {
    const next = !dialog.classList.contains('is-expanded');
    dialog.classList.toggle('is-expanded', next);
    expandBtn.setAttribute('aria-pressed', String(next));
    expandBtn.textContent = next ? '🗗 Compact' : '⛶ Expand';
  });
  kwHighlightBtn?.addEventListener('click', () => {
    highlightKw = !highlightKw;
    kwHighlightBtn.setAttribute('aria-pressed', String(highlightKw));
    drawPaper();
  });
  zoomBtn?.addEventListener('click', () => {
    zoomCompact = !zoomCompact;
    zoomBtn.setAttribute('aria-pressed', String(zoomCompact));
    zoomBtn.textContent = zoomCompact ? '90%' : '100%';
    drawPaper();
  });
  fitPageBtn?.addEventListener('click', () => {
    margins = 'compact';
    if (marginsSelect) marginsSelect.value = 'compact';
    const compacted = (draft.resume || '').replace(/\n{2,}/g, '\n').replace(/\n([A-Z][A-Z &]{3,})\n/g, '\n\n$1\n');
    draft.resume = compacted;
    if (editing && kind === 'resume') editText.value = compacted;
    drawPaper();
  });
  applySaveBtn?.addEventListener('click', () => {
    if (!job || !onApplyAndSave) return;
    onApplyAndSave(job, { resume: draft.resume, cover: activeCoverText() });
    applySaveBtn.textContent = '✓ Applied & Saved';
    setTimeout(() => { applySaveBtn.textContent = '🚀 Apply & Save'; }, 1800);
  });
  saveCleanBtn?.addEventListener('click', () => {
    const cleaned = normalizeResumeLines(sourceResume.split(/\r?\n/).map(l => l.trim())).join('\n');
    if (!cleaned || !onSaveCleanResume) return;
    onSaveCleanResume(cleaned);
    sourceResume = cleaned;
    saveCleanBtn.textContent = 'Saved clean résumé ✓';
    setTimeout(() => {
      saveCleanBtn.textContent = 'Save clean résumé';
      saveCleanBtn.hidden = true;
    }, 1400);
  });
  savePipelineBtn?.addEventListener('click', () => {
    if (!job || !onSaveDraft) return;
    onSaveDraft(job, { resume: draft.resume, cover: activeCoverText() });
    savePipelineBtn.textContent = 'Saved to Pipeline ✓';
    setTimeout(() => {
      savePipelineBtn.textContent = 'Save Pipeline';
    }, 1600);
  });
  undoPolishBtn?.addEventListener('click', () => {
    if (!prePolish[kind]) return;
    draft[kind] = prePolish[kind];
    prePolish[kind] = null;
    if (editing) editText.value = draft[kind];
    undoPolishBtn.hidden = true;
    drawPaper();
    renderMissingKeywords();
  });
  aiPolishBtn?.addEventListener('click', async event => {
    if (!job) return;
    let apiKey = '';
    try { apiKey = (localStorage.getItem('job-radar-gemini-key') || '').trim(); } catch {}
    const serverVaultReady = Boolean(hasServerAiKey?.());
    if ((!apiKey && !serverVaultReady) || event.shiftKey) {
      const entered = await slPrompt({
        tag: 'AI FORGE · ENCRYPTED GEMINI KEY VAULT',
        title: serverVaultReady || apiKey ? 'Update or Clear Gemini API Key' : 'Connect Gemini API Key',
        message: 'Paste your Gemini API key to unlock AI-powered Résumé, Cover Letter & DM polishing.',
        detail: 'When signed in, your key is encrypted with AES-256-GCM on the server and never exposed in browser URLs or cloud snapshots. Submit empty to clear your saved key.',
        linkHref: 'https://aistudio.google.com/apikey',
        linkText: '✦ Get a free key at Google AI Studio ↗',
        placeholder: 'AIzaSy… (hidden & encrypted)',
        secret: true,
        allowEmpty: true,
        hint: 'Tip: Shift+Click "Polish with AI" anytime to replace or clear your key.',
        confirmText: '⚡ Save & Polish',
        cancelText: 'Cancel',
        tone: 'system',
      });
      if (entered === null) return;
      const cleanedEntered = entered.trim().replace(/^["']|["']$/g, '');
      if (!cleanedEntered) {
        try { localStorage.removeItem('job-radar-gemini-key'); } catch {}
        await saveVaultAiKey?.('');
        onGeminiKeyChange?.('');
        return;
      }
      const vaulted = await saveVaultAiKey?.(cleanedEntered);
      if (vaulted) {
        apiKey = '';
        try { localStorage.removeItem('job-radar-gemini-key'); } catch {}
      } else {
        apiKey = cleanedEntered;
        try { localStorage.setItem('job-radar-gemini-key', apiKey); } catch {}
      }
      onGeminiKeyChange?.(vaulted ? '[VAULTED]' : '');
    }
    const mode = polishModeSelect?.value || 'ats';
    const modeInstruction = {
      ats: 'Naturally weave in relevant missing ATS keywords where truthful, and sharpen alignment with the posting.',
      tighten: 'Tighten wordy bullets and sentences to be concise and scannable while keeping all metrics and facts.',
      impact: 'Upgrade passive verbs into strong action verbs and emphasize measurable outcomes without inventing metrics.',
    }[mode] || 'Improve clarity and alignment with the posting.';
    const missingKws = getMissingKeywords(currentDocText());
    const customInstruction = aiNoteInput?.value.trim() || '';
    const origLabel = aiPolishBtn.textContent;
    aiPolishBtn.disabled = true;
    aiPolishBtn.textContent = 'Polishing…';
    prePolish[kind] = draft[kind];
    try {
      const extraRule = customInstruction ? ` Extra user instruction: ${customInstruction}.` : '';
      const prompt = kind === 'cover'
        ? `Rewrite this cover letter to sound natural, concise, and tailored to the job below. ${modeInstruction}${extraRule} CRITICAL: Keep all facts strictly true to the applicant's text—NEVER invent fake job titles, companies, or experience. Return plain text only with no markdown code fences.\n\nJob: ${job.title} at ${job.company}\nMissing ATS keywords (use only if truthful): ${missingKws.join(', ') || 'none'}\nDescription: ${(job.description || '').slice(0, 1800)}\n\nCurrent Cover Letter:\n${activeCoverText()}`
        : kind === 'dm'
          ? `Rewrite this 3-sentence recruiter outreach DM to sound natural, direct, and tailored to the job below. ${modeInstruction}${extraRule} Never invent facts. Plain text only.\n\nJob: ${job.title} at ${job.company}\nDraft:\n${currentDocText()}`
          : kind === 'linkedin'
            ? `Polish this LinkedIn Headline and About summary to align with the job below. ${modeInstruction}${extraRule} Never invent experience. Plain text only.\n\nJob: ${job.title} at ${job.company}\nDraft:\n${currentDocText()}`
            : kind === 'qa' || kind === 'followup'
              ? `Polish and sharpen these application answers / follow-up messages for the job below while keeping every fact strictly truthful to the applicant. ${modeInstruction}${extraRule} Plain text only.\n\nJob: ${job.title} at ${job.company}\nDraft:\n${currentDocText()}`
              : `Polish ONLY the existing SUMMARY and bullet phrasing of the résumé below to align with the job. ${modeInstruction}${extraRule} CRITICAL: NEVER invent new job titles, companies, summaries, or experience that are not already in the résumé text. Preserve the exact Name, Contact/URL header lines, uppercase SECTION headings, dates, and '• ' bullet format. Return plain text only with no markdown code fences.\n\nJob: ${job.title} at ${job.company}\nMissing ATS keywords (use only if truthful): ${missingKws.join(', ') || 'none'}\nDescription: ${(job.description || '').slice(0, 1800)}\n\nRésumé:\n${currentDocText()}`;
      const res = await fetch('/api/polish', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiKey ? { prompt, apiKey, saveToVault: false } : { prompt }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        if (data?.invalidKey) {
          try { localStorage.removeItem('job-radar-gemini-key'); } catch {}
          throw new Error(`Invalid API key (${data?.error || res.status})`);
        }
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      const rewritten = String(data.text || '').replace(/^```[\w-]*\n?|\n?```$/g, '').trim();
      if (!rewritten) throw new Error('Empty AI response');
      draft[kind] = rewritten;
      if (editing) editText.value = rewritten;
      if (undoPolishBtn) undoPolishBtn.hidden = false;
      drawPaper();
      triggerPaperTransmutation();
      renderMissingKeywords();
      aiPolishBtn.textContent = 'Polished ✓';
      setTimeout(() => { aiPolishBtn.textContent = origLabel; }, 1600);
    } catch (err) {
      const msg = String(err?.message || 'AI error');
      const localPolished = polishDraftLocally(currentDocText(), kind);
      if (localPolished && localPolished !== currentDocText()) {
        draft[kind] = localPolished;
        if (editing) editText.value = localPolished;
        if (undoPolishBtn) undoPolishBtn.hidden = false;
        drawPaper();
        triggerPaperTransmutation();
        renderMissingKeywords();
        aiPolishBtn.textContent = 'Polished locally ✓';
        aiPolishBtn.title = `Cloud AI skipped (${msg}). Used local polish. Shift+click to set an AIza key from aistudio.google.com/apikey`;
      } else {
        prePolish[kind] = null;
        aiPolishBtn.title = `${msg} — Shift+click to set an AIza key from aistudio.google.com/apikey`;
        aiPolishBtn.textContent = 'Already polished ✓';
      }
      setTimeout(() => {
        aiPolishBtn.textContent = origLabel;
        aiPolishBtn.title = 'Polish current draft (Shift+click to update Gemini AIza key)';
      }, 2600);
    } finally {
      aiPolishBtn.disabled = false;
    }
  });
  recipientInput?.addEventListener('input', drawPaper);
  highlightInput?.addEventListener('input', drawPaper);
  dialog.querySelector('.application-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  marginsSelect?.addEventListener('change', () => {
    margins = marginsSelect.value;
  });
  dialog.querySelector('.application-docx').addEventListener('click', () => downloadDraft(currentDocText(), job.title || '', kind, 'docx', template, { margins, customName: filenameInput?.value }));
  dialog.querySelector('.application-download').addEventListener('click', () => downloadDraft(currentDocText(), job.title || '', kind, 'pdf', template, { margins, customName: filenameInput?.value }));
  let plainAtsMode = false;
  const plainAtsBtn = dialog.querySelector('.application-plain-ats');
  plainAtsBtn?.addEventListener('click', () => {
    plainAtsMode = !plainAtsMode;
    plainAtsBtn.setAttribute('aria-pressed', String(plainAtsMode));
    if (plainAtsMode) {
      const stripped = currentDocText()
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/[•●▪◦‣]/g, '-')
        .split('\n')
        .map((l, idx) => `${String(idx + 1).padStart(2, '0')} | ${l}`)
        .join('\n');
      paper.innerHTML = `<pre style="white-space:pre-wrap;font-family:monospace;font-size:12px;line-height:1.5;margin:0;">=== RAW ATS PARSER VIEW (WORKDAY / TALEO / GREENHOUSE) ===\n\n${stripped.replace(/</g, '&lt;')}</pre>`;
    } else {
      drawPaper();
    }
  });
  dialog.querySelector('.application-packet')?.addEventListener('click', () => {
    if (!draft || !job) return;
    const bundle = [
      `============================================================`,
      `GATEWORK COMPLETE APPLICATION PACKET — ${job.title || 'Role'} @ ${job.company || 'Employer'}`,
      `============================================================`,
      `\n--- 1. TAILORED RÉSUMÉ ---\n${draft.resume || ''}`,
      `\n--- 2. COVER LETTER ---\n${draft.cover || ''}`,
      `\n--- 3. RECRUITER DM ---\n${draft.dm || ''}`,
      `\n--- 4. ATS SCREENING Q&A VAULT ---\n${draft.qa || ''}`,
      `\n--- 5. THANK-YOU & 3-STEP OUTREACH ---\n${draft.followup || ''}`,
    ].join('\n\n');
    const blob = new Blob([bundle], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(filenameInput?.value || 'gatework_application_packet').replace(/[^a-z0-9_-]+/gi, '_')}_PACKET.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  dialog.querySelector('.application-add-bullet-bank')?.addEventListener('click', () => {
    if (!draft) return;
    const bullets = readMasterBullets();
    const pick = bullets[Math.floor(Math.random() * bullets.length)];
    draft[kind] = `${(draft[kind] || '').trim()}\n${pick}`;
    if (editing) editText.value = draft[kind];
    drawPaper();
  });
  dialog.querySelector('.application-add-pivot')?.addEventListener('click', () => {
    if (!draft) return;
    const pivotLine = '• Transitioned high-volume operations & QA rigor into asynchronous non-voice AI evaluation, maintaining 98%+ rubric adherence and zero SLA breaches.';
    draft[kind] = `${(draft[kind] || '').trim()}\n${pivotLine}`;
    if (editing) editText.value = draft[kind];
    drawPaper();
  });
  tonesWrap?.addEventListener('click', e => {
    const tBtn = e.target?.closest?.('[data-tone]');
    if (tBtn && job) {
      try {
        const map = JSON.parse(localStorage.getItem(TONE_MEMORY_KEY) || '{}') || {};
        map[detectRoleFamily(job)] = tBtn.dataset.tone;
        localStorage.setItem(TONE_MEMORY_KEY, JSON.stringify(map));
      } catch {}
    }
  });
  dialog.querySelector('.application-print').addEventListener('click', () => {
    drawPaper();
    document.body.classList.add('application-printing');
    try {
      window.print();
    } finally {
      document.body.classList.remove('application-printing');
    }
  });

  return {
    open(selection) {
      const resume = String(getResume?.() || '').trim();
      if (!resume) {
        onMissingResume?.();
        return false;
      }
      if (sourceResume !== resume) {
        cache.clear();
        sourceResume = resume;
      }
      const roleFam = detectRoleFamily(selection);
      try {
        const savedToneMap = JSON.parse(localStorage.getItem(TONE_MEMORY_KEY) || '{}') || {};
        if (savedToneMap[roleFam]) {
          tone = savedToneMap[roleFam];
          tonesWrap?.querySelectorAll('[data-tone]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tone === tone)));
        }
      } catch {}
      const key = (selection.id || selection.url || selection.title + ' ' + selection.company) + '::' + tone;
      const previous = cache.get(key);
      job = selection;
      draft = previous || buildApplication(resume, job, { tone });
      cache.set(key, draft);
      prePolish = { resume: null, cover: null, dm: null, linkedin: null, qa: null, followup: null };
      plainAtsMode = false;
      plainAtsBtn?.setAttribute('aria-pressed', 'false');
      kind = 'resume';
      editing = false;
      showCompare = false;
      if (filenameInput) {
        const candidateName = (sourceResume.split('\n')[0] || 'Hunter').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
        const co = (job.company || '').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
        const rTitle = (job.title || '').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '').slice(0, 28);
        const smartName = [candidateName, rTitle, co].filter(Boolean).join('_').slice(0, 72);
        filenameInput.value = smartName;
      }
      dialog.querySelector('.application-job').textContent = [job.title, job.company].filter(Boolean).join(' · ');
      update();
      if (!dialog.open) dialog.showModal();
      triggerPaperTransmutation();
      if (!previous) onGenerated?.(job, draft);
      return true;
    },
  };
}
