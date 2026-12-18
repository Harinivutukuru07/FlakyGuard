import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFlakiness, labelForScore } from '../src/services/flakiness.js';

test('returns zero for no results', () => {
  assert.deepEqual(computeFlakiness([]), { score: 0, flakyCommits: 0, totalCommits: 0 });
});

test('detects multiple passes and failures on the same commit', () => {
  const result = computeFlakiness([
    { commitSha: 'abc', status: 'pass' },
    { commitSha: 'abc', status: 'pass' },
    { commitSha: 'abc', status: 'fail' },
    { commitSha: 'abc', status: 'fail' },
    { commitSha: 'abc', status: 'fail' },
    { commitSha: 'def', status: 'pass' }
  ]);
  assert.equal(result.score, 0.5);
  assert.equal(result.flakyCommits, 1);
  assert.equal(result.totalCommits, 2);
});

test('does not treat a result change across commits as flaky', () => {
  assert.equal(computeFlakiness([
    { commitSha: 'abc', status: 'fail' },
    { commitSha: 'def', status: 'pass' }
  ]).score, 0);
});

test('repeated identical statuses on a commit are not flaky', () => {
  assert.equal(computeFlakiness([
    { commitSha: 'abc', status: 'fail' },
    { commitSha: 'abc', status: 'fail' },
    { commitSha: 'abc', status: 'fail' }
  ]).score, 0);
});

test('a score just above zero is Suspect', () => {
  const results = [
    { commitSha: 'flaky', status: 'pass' },
    { commitSha: 'flaky', status: 'fail' },
    ...Array.from({ length: 99 }, (_, index) => ({
      commitSha: `stable-${index}`,
      status: 'pass'
    }))
  ];
  const result = computeFlakiness(results);
  assert.equal(result.score, 0.01);
  assert.equal(labelForScore(result.score), 'Suspect');
});

test('a score just below 0.25 is Suspect', () => {
  const results = [
    ...Array.from({ length: 6 }, (_, index) => [
      { commitSha: `flaky-${index}`, status: 'pass' },
      { commitSha: `flaky-${index}`, status: 'fail' }
    ]).flat(),
    ...Array.from({ length: 19 }, (_, index) => ({
      commitSha: `stable-${index}`,
      status: 'pass'
    }))
  ];
  const result = computeFlakiness(results);
  assert.equal(result.score, 0.24);
  assert.equal(labelForScore(result.score), 'Suspect');
});

test('a score exactly at 0.25 is Flaky', () => {
  const result = computeFlakiness([
    { commitSha: 'flaky', status: 'pass' },
    { commitSha: 'flaky', status: 'fail' },
    { commitSha: 'stable-1', status: 'pass' },
    { commitSha: 'stable-2', status: 'pass' },
    { commitSha: 'stable-3', status: 'pass' }
  ]);
  assert.equal(result.score, 0.25);
  assert.equal(labelForScore(result.score), 'Flaky');
});

test('one flaky commit out of one has a score of one', () => {
  const result = computeFlakiness([
    { commitSha: 'abc', status: 'pass' },
    { commitSha: 'abc', status: 'fail' }
  ]);
  assert.equal(result.score, 1);
  assert.equal(result.flakyCommits, 1);
  assert.equal(result.totalCommits, 1);
  assert.equal(labelForScore(result.score), 'Flaky');
});
