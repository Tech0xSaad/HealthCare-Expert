import express from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { supabaseAdmin } from '../config/supabase.js';

const router = express.Router();

// GET /api/reports - get user's saved reports
router.get('/', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('diagnosis_history')
      .select('id, created_at, top_confidence, diseases!top_disease_id(name, severity_level)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data: { reports: data } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch reports.' });
  }
});

// GET /api/reports/:id - get a specific report
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('diagnosis_history')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();
    if (error || !data) return res.status(404).json({ success: false, message: 'Report not found.' });
    data.predictions = typeof data.predictions === 'string' ? JSON.parse(data.predictions) : data.predictions;
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch report.' });
  }
});

export default router;
