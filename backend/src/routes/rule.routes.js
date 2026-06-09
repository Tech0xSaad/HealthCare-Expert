import express from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';
import { getRules, createRule, deleteRule } from '../controllers/admin.controller.js';

const router = express.Router();

router.get('/', authenticate, requireAdmin, getRules);
router.post('/', authenticate, requireAdmin, createRule);
router.delete('/:id', authenticate, requireAdmin, deleteRule);

export default router;
