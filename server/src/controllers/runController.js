import { ingestRun } from '../services/runService.js';

export async function createRun(req, res) {
  const result = await ingestRun(req.body);
  res.status(201).json(result);
}
