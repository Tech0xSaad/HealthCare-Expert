import { supabaseAdmin } from '../config/supabase.js';

// ─── Analytics Overview ───────────────────────────────────────────────────────
export const getAnalytics = async (req, res) => {
  try {
    const [usersResult, diagnosisResult, symptomsResult, diseasesResult] = await Promise.all([
      supabaseAdmin.from('users').select('id', { count: 'exact' }),
      supabaseAdmin.from('diagnosis_history').select('id', { count: 'exact' }),
      supabaseAdmin.from('symptoms').select('id', { count: 'exact' }).eq('is_active', true),
      supabaseAdmin.from('diseases').select('id', { count: 'exact' }).eq('is_active', true),
    ]);

    // Most diagnosed diseases (top 5)
    const { data: topDiseases } = await supabaseAdmin
      .from('diagnosis_history')
      .select('top_disease_id, diseases!top_disease_id(name)')
      .not('top_disease_id', 'is', null)
      .limit(200);

    // Count occurrences
    const diseaseCounts = {};
    topDiseases?.forEach(d => {
      const name = d.diseases?.name;
      if (name) diseaseCounts[name] = (diseaseCounts[name] || 0) + 1;
    });
    const topDiseaseChart = Object.entries(diseaseCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    // Recent 30 days diagnosis trend
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const { data: recentDiagnoses } = await supabaseAdmin
      .from('diagnosis_history')
      .select('created_at')
      .gte('created_at', thirtyDaysAgo.toISOString());

    // Group by date
    const dateCounts = {};
    recentDiagnoses?.forEach(d => {
      const date = d.created_at.split('T')[0];
      dateCounts[date] = (dateCounts[date] || 0) + 1;
    });
    const trendData = Object.entries(dateCounts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, count]) => ({ date, count }));

    res.json({
      success: true,
      data: {
        overview: {
          total_users: usersResult.count || 0,
          total_diagnoses: diagnosisResult.count || 0,
          total_symptoms: symptomsResult.count || 0,
          total_diseases: diseasesResult.count || 0,
        },
        top_diseases: topDiseaseChart,
        diagnosis_trend: trendData,
      },
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
};

// ─── Get All Users (Admin) ────────────────────────────────────────────────────
export const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const from = (page - 1) * limit;
    let query = supabaseAdmin.from('users').select('id, full_name, email, role, is_active, created_at, last_login', { count: 'exact' });
    if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    const { data, error, count } = await query.order('created_at', { ascending: false }).range(from, from + parseInt(limit) - 1);
    if (error) throw error;
    res.json({ success: true, data: { users: data, total: count } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

// ─── Toggle User Status (Admin) ───────────────────────────────────────────────
export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    const { data, error } = await supabaseAdmin
      .from('users').update({ is_active }).eq('id', id).select('id, is_active').single();
    if (error) throw error;
    res.json({ success: true, message: `User ${is_active ? 'activated' : 'deactivated'} successfully.`, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update user status.' });
  }
};

// ─── Get All Rules (Admin) ────────────────────────────────────────────────────
export const getRules = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('rules')
      .select(`
        id, weight, is_required, is_active, created_at,
        diseases(id, name),
        symptoms(id, name)
      `)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ success: true, data: { rules: data } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch rules.' });
  }
};

// ─── Create Rule (Admin) ──────────────────────────────────────────────────────
export const createRule = async (req, res) => {
  try {
    const { disease_id, symptom_id, weight, is_required } = req.body;
    const { data, error } = await supabaseAdmin
      .from('rules')
      .insert({ disease_id, symptom_id, weight: weight || 1.0, is_required: is_required || false, is_active: true })
      .select().single();
    if (error) throw error;
    res.status(201).json({ success: true, message: 'Rule created successfully.', data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create rule.' });
  }
};

// ─── Delete Rule (Admin) ──────────────────────────────────────────────────────
export const deleteRule = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin.from('rules').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true, message: 'Rule deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete rule.' });
  }
};
