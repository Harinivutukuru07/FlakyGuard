import mongoose from 'mongoose';
import Test from '../models/Test.js';
import TestResult from '../models/TestResult.js';
import { computeFlakiness, labelForScore } from './flakiness.js';

export async function listTests(query = {}) {
  const tests = await Test.find().lean();
  const names = tests.map((test) => test.name);
  const results = names.length
    ? await TestResult.find({ testName: { $in: names } }).lean()
    : [];

  let items = tests.map((test) => {
    const history = results.filter((result) => result.testName === test.name);
    const flakiness = computeFlakiness(history);

    return {
      id: test._id.toString(),
      name: test.name,
      totalRuns: history.length,
      ...flakiness,
      flakiness: flakiness.score,
      label: labelForScore(flakiness.score),
      quarantined: test.quarantined
    };
  });

  if (query.status) {
    items = items.filter((item) => item.label.toLowerCase() === query.status.toLowerCase());
  }
  if (query.search) {
    const needle = query.search.toLowerCase();
    items = items.filter((item) => item.name.toLowerCase().includes(needle));
  }

  const sort = ['flakiness', 'name', 'totalRuns'].includes(query.sort) ? query.sort : 'flakiness';
  const direction = query.order === 'asc' ? 1 : -1;
  items.sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name) * direction;
    return (a[sort] - b[sort]) * direction;
  });

  return items;
}

export async function getTest(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid test id');
    error.name = 'CastError';
    throw error;
  }
  const test = await Test.findById(id).lean();
  if (!test) {
    const error = new Error('Test not found');
    error.status = 404;
    throw error;
  }
  const allResults = await TestResult.find({ testName: test.name })
    .sort({ createdAt: -1 }).lean();
  const flakiness = computeFlakiness(allResults);
  const history = allResults.slice(0, 30);

  return {
    id: test._id.toString(),
    name: test.name,
    ...flakiness,
    flakiness: flakiness.score,
    label: labelForScore(flakiness.score),
    quarantined: test.quarantined,
    history: history.map((result) => ({
      id: result._id.toString(),
      commitSha: result.commitSha,
      status: result.status,
      durationMs: result.durationMs,
      createdAt: result.createdAt
    }))
  };
}

export async function setQuarantine(id, quarantined) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid test id');
    error.name = 'CastError';
    throw error;
  }
  const test = await Test.findByIdAndUpdate(
    id,
    { $set: { quarantined, quarantinedAt: quarantined ? new Date() : null } },
    { new: true }
  ).lean();
  if (!test) {
    const error = new Error('Test not found');
    error.status = 404;
    throw error;
  }
  return { id: test._id.toString(), name: test.name, quarantined: test.quarantined };
}
