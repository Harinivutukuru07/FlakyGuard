import { Router } from 'express';
import { createRun } from '../controllers/runController.js';
import { ingestSchema, validate } from '../middleware/validate.js';

const router = Router();
router.post('/', validate(ingestSchema), createRun);

export default router;
