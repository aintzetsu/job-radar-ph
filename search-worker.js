import { computeMarketMedianPhp, extractTopSkills } from './jobs.js';
import { selectJobs } from './job-search.js';

let cachedJobs = [];

self.onmessage = event => {
  const { type, id, jobs, options } = event.data || {};
  if (type === 'setJobs') {
    cachedJobs = Array.isArray(jobs) ? jobs : [];
    const medianPhp = computeMarketMedianPhp(cachedJobs);
    const topSkills = extractTopSkills(cachedJobs, 8);
    self.postMessage({ type: 'jobsReady', id, medianPhp, topSkills });
    return;
  }
  if (type === 'select') {
    const opts = {
      ...options,
      hiddenIds: new Set(options?.hiddenIds || []),
      mutedCompanies: new Set(options?.mutedCompanies || []),
    };
    const filtered = opts.mutedCompanies.size
      ? cachedJobs.filter(j => !opts.mutedCompanies.has((j.company || '').trim().toLowerCase()))
      : cachedJobs;
    const matches = selectJobs(filtered, opts);
    self.postMessage({ type: 'matches', id, matches });
  }
};
