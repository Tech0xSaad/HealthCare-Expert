import express from 'express';
import { getDiseases, getDisease, createDisease, updateDisease, deleteDisease } from '../controllers/disease.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', getDiseases);
router.get('/:id', getDisease);
router.post('/', authenticate, requireAdmin, createDisease);
router.put('/:id', authenticate, requireAdmin, updateDisease);
router.delete('/:id', authenticate, requireAdmin, deleteDisease);

export default router;
