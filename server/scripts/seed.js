import 'dotenv/config';
import mongoose from 'mongoose';
import Run from '../src/models/Run.js';
import Test from '../src/models/Test.js';
import TestResult from '../src/models/TestResult.js';

await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/flakeguard');
await Promise.all([Run.deleteMany({}), Test.deleteMany({}), TestResult.deleteMany({})]);

const commits = [
  { sha: 'a1b2c3d', branch: 'main', runs: 2 },
  { sha: 'e4f5a6b', branch: 'main', runs: 2 },
  { sha: '7c8d9e0', branch: 'feature/search', runs: 2 }
];

const patterns = [
  { name: 'test_login', statuses: [['pass', 'fail'], ['pass', 'pass'], ['pass', 'pass']] },
  { name: 'test_payment', statuses: [['pass', 'pass'], ['pass', 'pass'], ['pass', 'fail']] },
  { name: 'test_search', statuses: [['pass', 'fail'], ['fail', 'pass'], ['pass', 'pass']] },
  { name: 'test_profile', statuses: [['pass', 'pass'], ['pass', 'pass'], ['pass', 'pass']] },
  { name: 'test_checkout_timeout', statuses: [['fail', 'pass'], ['fail', 'fail'], ['fail', 'pass']] },
  { name: 'test_email_delivery', statuses: [['pass', 'pass'], ['pass', 'pass'], ['pass', 'pass']] },
  { name: 'test_notifications', statuses: [['fail', 'fail'], ['fail', 'fail'], ['fail', 'fail']] }
];

for (let commitIndex = 0; commitIndex < commits.length; commitIndex++) {
  const commit = commits[commitIndex];
  for (let runIndex = 0; runIndex < commit.runs; runIndex++) {
    const run = await Run.create({ commitSha: commit.sha, branch: commit.branch, totalTests: patterns.length });
    for (const test of patterns) {
      const status = test.statuses[commitIndex][runIndex];
      await TestResult.create({
        runId: run._id,
        commitSha: commit.sha,
        testName: test.name,
        status,
        durationMs: 180 + Math.floor(Math.random() * 700)
      });
    }
  }
  await Test.bulkWrite(patterns.map((test) => ({
    updateOne: { filter: { name: test.name }, update: { $setOnInsert: { name: test.name, quarantined: false } }, upsert: true }
  })));
}

await Test.updateOne({ name: 'test_login' }, { $set: { quarantined: true, quarantinedAt: new Date() } });
console.log('Seeded FlakeGuard demo data.');
await mongoose.disconnect();
