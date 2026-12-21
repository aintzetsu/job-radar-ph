function publicUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function canonicalUrl(value) {
  const url = publicUrl(value);
  if (!url) return '';
  const ghId = url.searchParams.get('gh_jid') || (/^(?:job-)?boards\.greenhouse\.io$/.test(url.hostname) && url.pathname.match(/\/jobs\/(\d+)(?:\/|$)/)?.[1]);
  if (/^\d+$/.test(ghId || '')) return `greenhouse:${ghId}`;
  if (/^jobs(?:\.eu)?\.lever\.co$|^jobs\.ashbyhq\.com$/.test(url.hostname)) {
    const [tenant, id] = url.pathname.split('/').filter(Boolean);
    if (tenant && /^[\da-f-]{20,}$/i.test(id || '')) return `${url.hostname}/${tenant}/${id}`.toLowerCase();
  }
  const jobId = url.hostname === 'jobs.smartrecruiters.com' && url.pathname.match(/\/[^/]+\/(\d+)(?:-|$)/)?.[1];
  if (jobId) return `smartrecruiters:${jobId}`;
  const path = url.pathname.replace(/\/+$/, '');
  for (const key of [...url.searchParams.keys()]) {
    if (/^(?:utm_.+|gh_src|lever-source|source|ref|gclid|fbclid)$/i.test(key)) url.searchParams.delete(key);
  }
  if (!url.search && (!path || /\/(?:careers?|jobs?|apply|openings|opportunities)$/i.test(path))) return '';
  url.searchParams.sort();
  return url.hostname + path + url.search;
}

const employerId = /^(?:lever|greenhouse|ashby|sr):/;
const employerUrl = /^(?:jobs(?:\.eu)?\.lever\.co|jobs\.ashbyhq\.com|(?:job-)?boards\.greenhouse\.io|jobs\.smartrecruiters\.com)$/;
const normalize = value => String(value || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function sourceRank(job) {
  if (employerId.test(job.id)) return 2;
  const link = publicUrl(job.applyUrl || job.url);
  return link && employerUrl.test(link.hostname) ? 1 : 0;
}

function matchScope(job) {
  const title = normalize(job.title);
  const company = normalize(job.company);
  const location = String(job.location || '').split(/\s*[·|;]\s*/).map(normalize).filter(Boolean).sort().join('|');
  const workplace = normalize(job.workplace) || (/\b(?:remote|worldwide|wfh)\b/.test(location) ? 'remote' : '');
  return company && title && location && location !== 'location not listed' ? `${company}/${title}/${location}/${workplace}` : '';
}

export function postingSources(job) {
  if (job.postingSources?.length) return job.postingSources;
  return [{ id: job.id, name: job.source, url: job.url, applyUrl: job.applyUrl, feedKey: job.feedKey, checkedAt: job.checkedAt }];
}

export function postingKeys(job) {
  return [...new Set([job.id, ...postingSources(job).map(source => source.id)].filter(Boolean))];
}

export function mergeListings(jobs) {
  const groups = new Set();
  const identity = new Map();
  const byScope = new Map();
  const ordered = jobs.filter(job => job?.title).sort((a, b) => sourceRank(b) - sourceRank(a));
  for (const job of ordered) {
    const keys = postingKeys(job).map(key => `id:${key}`);
    for (const value of [job.url, job.applyUrl]) {
      const url = canonicalUrl(value);
      if (url) keys.push(`link:${url}`);
    }
    const scope = matchScope(job);
    const exact = [...new Set(keys.map(key => identity.get(key)).filter(Boolean))];
    const similar = (byScope.get(scope) || []).filter(group => groups.has(group)
      && !group.sources.has(job.source) && (!sourceRank(job) || !group.rank));
    let group = exact[0] ?? (similar.length === 1 ? similar[0] : null);
    if (!group) {
      group = { jobs: [], keys: [], sources: new Set(), rank: sourceRank(job) };
      groups.add(group);
    }
    for (const other of exact.slice(1)) {
      groups.delete(other);
      group.jobs.push(...other.jobs);
      group.keys.push(...other.keys);
      for (const name of other.sources) group.sources.add(name);
    }
    group.jobs.push(job);
    group.keys.push(...keys);
    group.sources.add(job.source);
    group.rank = Math.max(group.rank, sourceRank(job));
    for (const key of group.keys) identity.set(key, group);
    if (scope) {
      const known = byScope.get(scope) || [];
      if (!known.includes(group)) byScope.set(scope, [...known, group]);
    }
  }
  return [...groups].map(({ jobs: copies }) => {
    if (copies.length === 1) return copies[0];
    const length = job => (job.description || '').length;
    const detailed = copies.reduce((best, job) => length(job) > length(best) ? job : best);
    const primary = copies.reduce((best, job) => sourceRank(job) > sourceRank(best) ? job : best);
    const sources = new Map();
    for (const copy of copies) {
      for (const source of postingSources(copy)) {
        const key = `${source.id}|${source.feedKey || source.name}`;
        if (!sources.has(key) || (source.checkedAt || 0) > (sources.get(key).checkedAt || 0)) sources.set(key, source);
      }
    }
    const alsoOn = [...new Set([...sources.values()].map(source => source.name).concat(...copies.map(job => job.alsoOn || [])))].filter(name => name && name !== primary.source);
    return {
      ...primary, id: detailed.id, description: length(primary) >= 120 ? primary.description : detailed.description,
      applyUrl: primary.applyUrl || primary.url, postingSources: [...sources.values()], alsoOn,
    };
  });
}

export function employerPostingEndpoint(source) {
  const feed = publicUrl(source.feedKey);
  const id = String(source.id || '').split(':').at(-1);
  if (feed?.hostname === 'boards-api.greenhouse.io' && /^\d+$/.test(id)) {
    const path = feed.pathname.match(/^\/v1\/boards\/[\w.-]+\/jobs\/?$/)?.[0];
    if (path) return `${feed.origin}${path.replace(/\/$/, '')}/${id}`;
  }
  if (feed?.hostname === 'api.lever.co' && /^[\da-f-]{20,}$/i.test(id)) {
    const path = feed.pathname.match(/^\/v0\/postings\/[\w.-]+\/?$/)?.[0];
    if (path) return `${feed.origin}${path.replace(/\/$/, '')}/${id}?mode=json`;
  }
  return '';
}
