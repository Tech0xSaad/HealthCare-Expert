import express from 'express';
import { analyzeSymptoms, getDiagnosisHistory, getDiagnosis, deleteDiagnosis, getDashboardStats } from '../controllers/diagnosis.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.middleware.js';

const router = express.Router();

// POST /api/diagnosis/analyze
router.post('/analyze', optionalAuth, [
  body('symptom_ids').isArray({ min: 1 }).withMessage('At least one symptom is required'),
  body('symptom_ids.*').isString().withMessage('Symptom IDs must be strings'),
], validate, analyzeSymptoms);

// GET /api/diagnosis/stats  (dashboard stats)
router.get('/stats', authenticate, getDashboardStats);

// GET /api/diagnosis/history
router.get('/history', authenticate, getDiagnosisHistory);

// GET /api/diagnosis/:id
router.get('/:id', authenticate, getDiagnosis);

// DELETE /api/diagnosis/:id
router.delete('/:id', authenticate, deleteDiagnosis);

export default router;
