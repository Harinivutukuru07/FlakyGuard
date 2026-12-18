import { Router } from 'express';
import { getTests, getTestById, updateQuarantine } from '../controllers/testController.js';
import { quarantineSchema, validate } from '../middleware/validate.js';

const router = Router();
router.get('/', getTests);
router.get('/:id', getTestById);
router.patch('/:id/quarantine', validate(quarantineSchema), updateQuarantine);

export default router;
