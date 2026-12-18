export const STATUS_THRESHOLDS = Object.freeze({
  suspect: 0,
  flaky: 0.25
});

export function computeFlakiness(results) {
  const byCommit = new Map();

  for (const result of results) {
    const seen = byCommit.get(result.commitSha) ?? new Set();
    seen.add(result.status);
    byCommit.set(result.commitSha, seen);
  }

  let flakyCommits = 0;
  for (const statuses of byCommit.values()) {
    if (statuses.has('pass') && statuses.has('fail')) flakyCommits++;
  }

  const totalCommits = byCommit.size;
  return {
    score: totalCommits === 0 ? 0 : flakyCommits / totalCommits,
    flakyCommits,
    totalCommits
  };
}

export function labelForScore(score) {
  if (score >= STATUS_THRESHOLDS.flaky) return 'Flaky';
  if (score > STATUS_THRESHOLDS.suspect) return 'Suspect';
  return 'Stable';
}
