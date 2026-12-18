import Run from '../models/Run.js';
import Test from '../models/Test.js';
import TestResult from '../models/TestResult.js';

export async function ingestRun({ commitSha, branch, results }) {
  const run = await Run.create({
    commitSha,
    branch: branch || 'unknown',
    totalTests: results.length
  });

  const resultDocs = results.map((result) => ({
    runId: run._id,
    commitSha,
    testName: result.testName,
    status: result.status,
    durationMs: result.durationMs
  }));

  await TestResult.insertMany(resultDocs);
  await Promise.all([...new Set(results.map((result) => result.testName))].map((name) =>
    Test.updateOne({ name }, { $setOnInsert: { name, quarantined: false } }, { upsert: true })
  ));

  return { runId: run._id.toString(), testsRecorded: results.length };
}
