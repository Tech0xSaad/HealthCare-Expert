import express from 'express';
import { getSymptoms, createSymptom, updateSymptom, deleteSymptom, getCategories } from '../controllers/symptom.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', getSymptoms);                                            // Public
router.get('/categories', getCategories);                                // Public
router.post('/', authenticate, requireAdmin, createSymptom);             // Admin only
router.put('/:id', authenticate, requireAdmin, updateSymptom);           // Admin only
router.delete('/:id', authenticate, requireAdmin, deleteSymptom);        // Admin only

export default router;
