import { listTests, getTest, setQuarantine } from '../services/testService.js';

export async function getTests(req, res) {
  res.json(await listTests(req.query));
}

export async function getTestById(req, res) {
  res.json(await getTest(req.params.id));
}

export async function updateQuarantine(req, res) {
  res.json(await setQuarantine(req.params.id, req.body.quarantined));
}
