const fixedZones = {
  PHT: 480, PHST: 480, SGT: 480, HKT: 480, JST: 540, KST: 540, IST: 330,
  UTC: 0, GMT: 0, EST: -300, EDT: -240, CST: -360, CDT: -300, MST: -420, MDT: -360,
  PST: -480, PDT: -420, BST: 60, CET: 60, CEST: 120, AEST: 600, AEDT: 660,
};
const daylightZones = {
  ET: [-300, -240], 'EASTERN TIME': [-300, -240], CT: [-360, -300], 'CENTRAL TIME': [-360, -300],
  MT: [-420, -360], 'MOUNTAIN TIME': [-420, -360], PT: [-480, -420], 'PACIFIC TIME': [-480, -420],
  'UK TIME': [0, 60],
};
// CST, PST, BST and IST are also used for time zones in other regions.
const ambiguousZones = /^(?:CST|PST|BST|IST)$/;
const timePattern = /(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\s*(?:[-–—]|\bto\b)\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/i;
const zonePattern = /\b(?:UTC|GMT)\s*([+-])\s*(0?\d|1[0-4])(?::([0-5]\d))?(?!\d)|\b(Eastern Time|Central Time|Mountain Time|Pacific Time|UK Time|PHT|PHST|SGT|HKT|JST|KST|IST|UTC|GMT|ET|EST|EDT|CT|CST|CDT|MT|MST|MDT|PT|PST|PDT|BST|CET|CEST|AEST|AEDT)\b/i;

function clockMinutes(hours, minutes, suffix) {
  const h = Number(hours);
  const m = Number(minutes || 0);
  if (m > 59 || h > (suffix ? 12 : 23) || (suffix && h < 1)) return null;
  return (suffix ? h % 12 + (suffix.toLowerCase().startsWith('p') ? 12 : 0) : h) * 60 + m;
}

function localClock(value) {
  const day = Math.floor(value / 1440);
  const minute = (value % 1440 + 1440) % 1440;
  const hour = Math.floor(minute / 60);
  const period = hour < 12 ? 'AM' : 'PM';
  const suffix = day === 1 ? ' (next day)' : day === -1 ? ' (previous day)' : day > 1 ? ` (+${day} days)` : '';
  return `${hour % 12 || 12}:${String(minute % 60).padStart(2, '0')} ${period}${suffix}`;
}

export function extractWorkingHours(lines) {
  for (const line of lines) {
    if (/\b(?:application deadline|interview slots?|customer support coverage|customer support is available)\b/i.test(line)) continue;
    const times = line.match(timePattern);
    if (!times || !(times[2] || times[3] || times[5] || times[6])) continue;
    const following = line.slice(times.index + times[0].length, times.index + times[0].length + 64);
    const preceding = line.slice(Math.max(0, times.index - 50), times.index);
    const zone = following.match(zonePattern) || preceding.match(zonePattern);
    if (!zone) continue;
    const [, sh, sm, sp, eh, em, ep] = times;
    // A single meridiem can leave a 12-hour ambiguity (e.g. 9–5 PM).
    if (Boolean(sp) !== Boolean(ep) && (sp ? Number(eh) <= 12 : Number(sh) <= 12)) {
      return { evidence: line, note: 'Confirm the start and end times before converting.' };
    }
    const from = clockMinutes(sh, sm, sp);
    const until = clockMinutes(eh, em, ep);
    if (from === null || until === null || from === until) continue;
    const label = zone[4]?.toUpperCase() || zone[0].trim();
    let offsets;
    if (zone[1]) offsets = [(zone[1] === '-' ? -1 : 1) * (Number(zone[2]) * 60 + Number(zone[3] || 0))];
    else if (ambiguousZones.test(label)) {
      if (label === 'CST' && /\b(?:US|U\.S\.|Central)\b/i.test(line)) offsets = [-360];
      else if (label === 'PST' && /\b(?:US|U\.S\.|Pacific)\b/i.test(line)) offsets = [-480];
      else return { evidence: line, note: `Confirm what ${label} means before converting to Philippine time.` };
    } else offsets = daylightZones[label] || [fixedZones[label]];
    if (!Number.isFinite(offsets[0])) continue;
    const end = until < from ? until + 1440 : until;
    const converted = offsets.map(minutes => {
      const difference = 480 - minutes;
      return `${localClock(from + difference)} – ${localClock(end + difference)} PHT`;
    });
    return { evidence: line, note: converted.length === 2 ? `${converted[0]} in standard time · ${converted[1]} during daylight saving` : `${converted[0]} (${label} as listed)` };
  }
  const evidence = lines.find(line => /\b(?:night shift|graveyard|overnight shift|working hours|work schedule|day shift|business hours|time zone overlap)\b/i.test(line));
  return evidence ? { evidence, note: 'Exact hours and time zone are needed for a Philippine-time conversion.' } : null;
}

function postingLines(text) {
  return String(text || '').split(/\r?\n|(?<=[.!?])\s+(?=[A-Z])/u)
    .map(line => line.trim().replace(/^[•●▪]\s*/u, '')).filter(Boolean);
}

const restrictionRules = [
  ['Work authorization', /\b(?:authorized|authorised|eligible|legal right) to work\b|\b(?:work (?:authorization|visa|permit)|right to work) (?:is )?required\b/i],
  ['Sponsorship limits', /\b(?:no|without) (?:visa |work permit )?sponsorship\b|\b(?:cannot|can not|unable to|will not|do not) (?:provide |offer )?(?:visa |work )?sponsor(?:ship)?\b|\bsponsorship (?:is )?not (?:available|offered|provided)\b/i],
  ['License or certification', /\b(?:licen[cs]e|certification|registration)\b.{0,35}\b(?:required|mandatory)\b|\b(?:must (?:hold|possess|have)|requires?)\b.{0,65}\b(?:licen[cs]e|certification|registration)\b/i],
  ['Language requirement', /\b(?:fluency|fluent|native[- ]level|professional proficiency|bilingual)\b.{0,70}\b(?:English|Spanish|Japanese|Korean|Mandarin|Cantonese|French|German|Portuguese|Filipino|Tagalog|Arabic|Vietnamese|Thai|Indonesian|Dutch|Italian|spoken language)\b|\b(?:English|Spanish|Japanese|Korean|Mandarin|Cantonese|French|German|Portuguese|Filipino|Tagalog|Arabic|Vietnamese|Thai|Indonesian|Dutch|Italian)\b.{0,50}\b(?:fluency|required|proficiency|mandatory)\b/i],
];

export function isTalentPool(job) {
  const title = String(job.title || '');
  if (/\b(?:talent pool|talent community|talent network|trainers network|expression of interest|future opportunities|general application|open application|speculative application)\b/i.test(title)) return true;
  return postingLines(job.description).some(line => /\b(?:this (?:is|posting is) (?:an? )?(?:talent pool|expression of interest|general application)|no (?:immediate|current) (?:vacancy|opening)|not (?:for|a) (?:a )?(?:specific|current) (?:role|vacancy|opening)|considered for future (?:roles|openings|opportunities))\b/i.test(line));
}

export function hiringProcess(lines) {
  const signals = [
    ['Unpaid trial or test', /\b(?:unpaid|uncompensated|not paid)\b.{0,40}\b(?:trial|test|assessment|assignment)\b|\b(?:trial|test|assessment|assignment)\b.{0,42}\b(?:unpaid|uncompensated|not paid)\b/i],
    ['Assessment or work sample', /\b(?:hiring|interview|application|selection) (?:process|stages?)\b.{0,110}\b(?:assessment|case study|assignment|test|work sample)\b|\b(?:take[- ]home|timed|online|coding|language|technical|skills?) (?:test|assessment|assignment)\b|\b(?:shortlisted applicants|candidates|applicants) (?:must|will be asked to) (?:complete|take|submit)\b.{0,65}\b(?:assessment|case study|test|assignment|work sample)\b/i],
    ['Interview stages', /\b(?:interview (?:rounds?|stages?|process)|(?:first|second|final|panel|technical|recruiter|behavioral|behavioural) interview|(?:one|two|three|four|[1-4]) (?:rounds? of (?:interviews?|screening)|interviews?))\b/i],
  ];
  return signals.flatMap(([label, rule]) => {
    const evidence = lines.find(line => rule.test(line) && !/\b(?:no|without) (?:unpaid |any )?(?:trials?|tests?|assignments?|assessments?|interviews?)\b/i.test(line));
    return evidence ? [{ label, evidence }] : [];
  });
}

export function jobPostingFacts(job, pay = '') {
  const lines = postingLines(job.description);
  const schedule = extractWorkingHours(lines);
  const restrictions = restrictionRules.flatMap(([label, pattern]) => {
    const evidence = lines.find(line => pattern.test(line) && !/\b(?:preferred|a plus|optional|nice to have|not required)\b/i.test(line));
    return evidence ? [{ label, evidence }] : [];
  });
  const eligibility = lines.find(line => /\b(?:must (?:be based|be located|reside|live)|only applicants|applications? (?:are )?open to|(?:remote|applicants?) (?:only|based)|remote worldwide|(?:based|located) in (?:the )?Philippines|excluding (?:the )?Philippines)\b/i.test(line));
  const salary = pay && lines.find(line => line.toLowerCase().includes(pay.toLowerCase()));
  return { schedule, restrictions, eligibility, location: job.location, salary, process: hiringProcess(lines) };
}
