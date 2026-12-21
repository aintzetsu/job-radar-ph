import { selectJobs as selectFeedJobs } from './jobs.js';
import { getWorldRadarEligibility } from './world-radar.js';

const eligibility = new WeakMap();

export function excludesPhilippines(job) {
  if (!eligibility.has(job)) eligibility.set(job, getWorldRadarEligibility(job) === 'outside');
  return eligibility.get(job);
}

export function selectJobs(jobs, options) {
  const matches = selectFeedJobs(jobs, options);
  if (options.location === 'Anywhere') return matches;
  return matches.filter(({ job }) => !excludesPhilippines(job));
}
