import { supabaseAdmin } from '../config/supabase.js';
import { runDiagnosisEngine, getSeverityLabel } from '../services/diagnosisEngine.js';

// ─── Analyze Symptoms ─────────────────────────────────────────────────────────
export const analyzeSymptoms = async (req, res) => {
  try {
    const { symptom_ids, additional_info } = req.body;
    console.log('Analyze Request:', { symptom_ids, additional_info });

    if (!symptom_ids || symptom_ids.length < 1) {
      return res.status(400).json({ success: false, message: 'Please select at least one symptom.' });
    }

    // Run the expert system engine
    const predictions = await runDiagnosisEngine(symptom_ids);

    if (predictions.length === 0) {
      return res.json({
        success: true,
        data: {
          predictions: [],
          message: 'No matching diseases found for the selected symptoms. Please consult a doctor.',
        },
      });
    }

    // Save diagnosis to history if user is authenticated
    let diagnosisId = null;
    if (req.user) {
      const { data: history } = await supabaseAdmin
        .from('diagnosis_history')
        .insert({
          user_id: req.user.id,
          symptom_ids,
          additional_info,
          top_disease_id: predictions[0].disease.id,
          top_confidence: predictions[0].confidence,
          predictions: JSON.stringify(predictions),
          status: 'completed',
        })
        .select('id').single();

      diagnosisId = history?.id;
    }

    res.json({
      success: true,
      data: {
        diagnosis_id: diagnosisId,
        predictions,
        analyzed_at: new Date().toISOString(),
        symptom_count: symptom_ids.length,
      },
    });
  } catch (err) {
    console.error('Diagnosis error:', err);
    res.status(500).json({ success: false, message: 'Diagnosis failed. Please try again.' });
  }
};

// ─── Get Diagnosis History ────────────────────────────────────────────────────
export const getDiagnosisHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const from = (page - 1) * limit;

    const { data, error, count } = await supabaseAdmin
      .from('diagnosis_history')
      .select(`
        id, symptom_ids, top_confidence, status, created_at, additional_info,
        diseases!top_disease_id(id, name, severity_level, category)
      `, { count: 'exact' })
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .range(from, from + parseInt(limit) - 1);

    if (error) throw error;
    res.json({ success: true, data: { history: data, total: count, page: parseInt(page), limit: parseInt(limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch diagnosis history.' });
  }
};

// ─── Get Single Diagnosis ─────────────────────────────────────────────────────
export const getDiagnosis = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('diagnosis_history')
      .select('*')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !data) return res.status(404).json({ success: false, message: 'Diagnosis not found.' });

    // Parse predictions JSON
    data.predictions = typeof data.predictions === 'string'
      ? JSON.parse(data.predictions)
      : data.predictions;

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch diagnosis.' });
  }
};

// ─── Delete Diagnosis ─────────────────────────────────────────────────────────
export const deleteDiagnosis = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin
      .from('diagnosis_history')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ success: true, message: 'Diagnosis deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete diagnosis.' });
  }
};

// ─── Get Dashboard Stats ──────────────────────────────────────────────────────
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [historyResult, recentResult] = await Promise.all([
      supabaseAdmin.from('diagnosis_history').select('id', { count: 'exact' }).eq('user_id', userId),
      supabaseAdmin.from('diagnosis_history')
        .select(`id, top_confidence, created_at, diseases!top_disease_id(name, severity_level)`)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    res.json({
      success: true,
      data: {
        total_diagnoses: historyResult.count || 0,
        recent_activity: recentResult.data || [],
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.' });
  }
};
