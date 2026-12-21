import { extractCompensation, isRemoteJob } from './jobs.js';
import { employerPostingEndpoint, postingKeys, postingSources } from './job-listings.js';

const watchKey = 'gatework-find-jobs-watch';
const maxAge = 30 * 86400000;

function storeSnapshot(mode, operation) {
  return new Promise(resolve => {
    if (!globalThis.indexedDB) return resolve(null);
    let open;
    try { open = indexedDB.open('gatework-find-jobs', 1); } catch { return resolve(null); }
    open.onupgradeneeded = () => open.result.createObjectStore('scans');
    open.onerror = open.onblocked = () => resolve(null);
    open.onsuccess = () => {
      const db = open.result;
      let tx;
      let result;
      try {
        tx = db.transaction('scans', mode);
        result = operation(tx.objectStore('scans'));
      } catch { db.close(); resolve(null); return; }
      tx.oncomplete = () => { db.close(); resolve(result.result ?? null); };
      tx.onabort = tx.onerror = () => { db.close(); resolve(null); };
    };
  });
}

function readWatch() {
  try {
    const saved = JSON.parse(localStorage.getItem(watchKey) || '[]');
    return Array.isArray(saved) ? saved.filter(item => item?.job?.id && Date.now() - item.reviewed < maxAge) : [];
  } catch { return []; }
}

function locationTerms(job) {
  if (!isRemoteJob(job)) return [];
  return [...new Set(String(job.location || '').toLowerCase().split(/\s*(?:[·,;|]|\s(?:and|or|\/)\s)\s*/)
    .map(location => location.replace(/\b(?:remote|work from home|wfh)\b/g, '').replace(/^[\s–—:-]+|[\s–—:-]+$/g, '').trim())
    .filter(location => location && location !== 'location not listed'))].sort();
}

export function createJobHistory() {
  const baseline = storeSnapshot('readonly', table => table.get('latest'));
  let current;
  let seen = new Map();
  let watch = readWatch();
  let changes = new Map();
  let missing = new Map();
  const checks = new Map();

  function persistWatch() {
    try { localStorage.setItem(watchKey, JSON.stringify(watch.slice(0, 60))); } catch {}
  }

  function comparedRecord(job) {
    return postingKeys(job).map(id => seen.get(id)).find(Boolean);
  }

  function watchRecord(job) {
    const keys = new Set(postingKeys(job));
    return watch.find(entry => postingKeys(entry.job).some(key => keys.has(key)));
  }

  function recordFor(job) {
    return { ...job, description: String(job.description || '').slice(0, 6000) };
  }

  function remember(job) {
    if (job.source === 'Pasted posting' || !job.id) return;
    const entry = watchRecord(job);
    const reviewed = { job: recordFor(job), reviewed: Date.now(), status: entry?.status, checkedAt: entry?.checkedAt };
    watch = [reviewed, ...watch.filter(row => row !== entry)].slice(0, 60);
    persistWatch();
  }

  function verification(job) {
    const check = checks.get(job.id);
    if (check?.status === 'closed') return check;
    const record = watchRecord(job);
    const latest = Math.max(0, ...postingSources(job).map(source => source.checkedAt || 0), check?.at || 0, record?.checkedAt || 0);
    if (record?.status === 'closed') return { status: 'closed', at: latest };
    if (check?.status === 'recheck' || record?.status === 'recheck' || (!record?.status && missing.has(job.id))) {
      return { status: 'recheck', at: latest };
    }
    return { status: latest ? 'verified' : 'unknown', at: latest };
  }

  async function update(jobs, checkedFeeds) {
    if (!checkedFeeds.size) return;
    const prior = await baseline;
    const now = Date.now();
    if (!current) {
      seen = new Map(prior?.rows || []);
      current = new Map(seen);
    }
    const checked = new Set([...(prior?.feeds || []), ...checkedFeeds]);
    const live = new Map();
    const previousRecords = new Set(current.values());
    const nextChanges = new Map();
    for (const job of jobs) {
      const keys = postingKeys(job);
      const sources = postingSources(job);
      for (const key of keys) live.set(key, job);
      if (!sources.some(source => checkedFeeds.has(source.feedKey))) {
        if (changes.has(job.id)) nextChanges.set(job.id, changes.get(job.id));
        continue;
      }
      const pay = extractCompensation(job.description);
      const regions = locationTerms(job);
      const before = comparedRecord(job);
      const notices = [];
      if (prior && !before && (sources.some(source => prior.feeds?.includes(source.feedKey)) || (job.date && job.date > prior.at))) {
        notices.push('New since your last visit');
      }
      if (before) {
        if (pay && !before.pay) notices.push('Pay newly listed');
        else if (pay && pay !== before.pay) notices.push('Pay updated');
        else if (!pay && before.pay) notices.push('Pay removed');
        if (before.regions.length && regions.length) {
          const added = regions.some(region => !before.regions.includes(region));
          const removed = before.regions.some(region => !regions.includes(region));
          if (added || removed) notices.push(removed ? 'Remote locations updated' : 'Remote locations expanded');
        } else if (regions.length && !before.regions.length) notices.push('Remote locations added');
        else if (!regions.length && before.regions.length) notices.push('Remote locations removed');
      }
      if (notices.length) nextChanges.set(job.id, notices);
      const snapshot = { pay, regions, at: now, job: { ...job, description: String(job.description || '').slice(0, 1400) } };
      for (const key of keys) current.set(key, snapshot);
    }
    const nextMissing = new Map();
    for (const snapshot of previousRecords) {
      if (!snapshot.job || now - snapshot.at > maxAge) continue;
      const keys = postingKeys(snapshot.job);
      if (keys.some(key => live.has(key))) continue;
      if (!snapshot.missing && !postingSources(snapshot.job).some(source => checkedFeeds.has(source.feedKey))) continue;
      const archive = snapshot.missing ? snapshot : { ...snapshot, missing: true };
      for (const key of keys) if (current.get(key) === snapshot) current.set(key, archive);
      nextMissing.set(snapshot.job.id, snapshot.job);
    }
    missing = nextMissing;
    changes = nextChanges;
    watch = watch.map(entry => {
      const currentJob = postingKeys(entry.job).map(id => live.get(id)).find(Boolean);
      if (currentJob && postingSources(currentJob).some(source => checkedFeeds.has(source.feedKey))) {
        checks.delete(entry.job.id);
        return { ...entry, job: recordFor(currentJob), status: 'verified' };
      }
      return !currentJob && entry.status !== 'closed' && postingSources(entry.job).some(source => checkedFeeds.has(source.feedKey))
        ? { ...entry, status: 'recheck' } : entry;
    });
    persistWatch();
    for (const [key, record] of current) if (now - record.at > maxAge) current.delete(key);
    await storeSnapshot('readwrite', table => table.put({ at: now, feeds: [...checked], rows: [...current] }, 'latest'));
  }

  async function recheck(job, fetcher = fetch) {
    const sources = postingSources(job).map(source => ({ source, url: employerPostingEndpoint(source) })).filter(entry => entry.url);
    if (!sources.length) return 'unsupported';
    remember(job);
    let gone = 0;
    for (const { source, url } of sources) {
      try {
        const signal = AbortSignal.timeout(7000);
        const response = await fetcher(url, { signal, credentials: 'omit', cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          if (String(data.id) !== String(source.id).split(':').at(-1)) continue;
          if (data.closed === true) gone++;
          else {
            checks.set(job.id, { status: 'verified', at: Date.now() });
            const watched = watchRecord(job);
            if (watched) {
              watched.status = 'verified';
              watched.checkedAt = Date.now();
            }
            persistWatch();
            return 'verified';
          }
        } else if (response.status === 410) gone++;
        else if (response.status === 404 && source.checkedAt && new URL(url).hostname === 'boards-api.greenhouse.io') {
          const boardUrl = new URL(source.feedKey);
          boardUrl.search = '';
          const board = await fetcher(boardUrl.href, { signal, credentials: 'omit', cache: 'no-store' });
          if (!board.ok) continue;
          const data = await board.json();
          const rows = data.jobs;
          // A truncated or filtered board cannot confirm the removal by itself.
          if (Array.isArray(rows) && data.meta?.total === rows.length && !rows.some(row => String(row.id) === String(source.id).split(':').at(-1))) gone++;
        }
      } catch { /* A failed request does not confirm a closure. */ }
    }
    const status = gone === sources.length ? 'closed' : 'recheck';
    const at = Math.max(0, ...postingSources(job).map(source => source.checkedAt || 0));
    checks.set(job.id, { status, at });
    const entry = watchRecord(job);
    if (entry) entry.status = status;
    persistWatch();
    return status;
  }

  return {
    update, remember, recheck, verification,
    notices: job => changes.get(job.id) || [],
    reviewJobs: () => {
      const jobs = new Map(missing);
      for (const entry of watch) {
        if (entry.status === 'verified') jobs.delete(entry.job.id);
        if (entry.status === 'recheck' || entry.status === 'closed') jobs.set(entry.job.id, entry.job);
      }
      return [...jobs.values()];
    },
  };
}
