import { supabaseAdmin } from '../config/supabase.js';

// ─── Get All Symptoms ─────────────────────────────────────────────────────────
export const getSymptoms = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 100 } = req.query;
    let query = supabaseAdmin.from('symptoms').select('*').eq('is_active', true);

    if (search) query = query.ilike('name', `%${search}%`);
    if (category) query = query.eq('category', category);

    const from = (page - 1) * limit;
    const { data, error, count } = await query
      .order('name')
      .range(from, from + limit - 1);

    if (error) throw error;
    res.json({ success: true, data: { symptoms: data, total: count } });
  } catch (err) {
    console.error('getSymptoms error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch symptoms.' });
  }
};

// ─── Create Symptom ───────────────────────────────────────────────────────────
export const createSymptom = async (req, res) => {
  try {
    const { name, description, category, severity_weight } = req.body;
    const { data, error } = await supabaseAdmin
      .from('symptoms')
      .insert({ name, description, category, severity_weight: severity_weight || 1.0, is_active: true })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') return res.status(409).json({ success: false, message: 'Symptom already exists.' });
      throw error;
    }
    res.status(201).json({ success: true, message: 'Symptom created successfully.', data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create symptom.' });
  }
};

// ─── Update Symptom ───────────────────────────────────────────────────────────
export const updateSymptom = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category, severity_weight, is_active } = req.body;
    const { data, error } = await supabaseAdmin
      .from('symptoms')
      .update({ name, description, category, severity_weight, is_active, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, message: 'Symptom not found.' });
    res.json({ success: true, message: 'Symptom updated successfully.', data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update symptom.' });
  }
};

// ─── Delete Symptom ───────────────────────────────────────────────────────────
export const deleteSymptom = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin.from('symptoms').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true, message: 'Symptom deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete symptom.' });
  }
};

// ─── Get Symptom Categories ───────────────────────────────────────────────────
export const getCategories = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('symptoms')
      .select('category')
      .eq('is_active', true);
    if (error) throw error;
    const categories = [...new Set(data.map(s => s.category).filter(Boolean))];
    res.json({ success: true, data: { categories } });
  } catch (err) {
    console.error('getCategories error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};
