import express from 'express';
import { getAnalytics, getUsers, toggleUserStatus, getRules, createRule, deleteRule } from '../controllers/admin.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

router.get('/analytics', getAnalytics);
router.get('/users', getUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/rules', getRules);
router.post('/rules', createRule);
router.delete('/rules/:id', deleteRule);

export default router;
