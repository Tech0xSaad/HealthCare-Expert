import { supabaseAdmin } from '../config/supabase.js';

// ─── Get All Diseases ─────────────────────────────────────────────────────────
export const getDiseases = async (req, res) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    let query = supabaseAdmin.from('diseases').select('*').eq('is_active', true);
    if (search) query = query.ilike('name', `%${search}%`);
    const from = (page - 1) * limit;
    const { data, error } = await query.order('name').range(from, from + limit - 1);
    if (error) throw error;
    res.json({ success: true, data: { diseases: data } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch diseases.' });
  }
};

// ─── Get Single Disease ───────────────────────────────────────────────────────
export const getDisease = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('diseases').select('*').eq('id', id).single();
    if (error || !data) return res.status(404).json({ success: false, message: 'Disease not found.' });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch disease.' });
  }
};

// ─── Create Disease ───────────────────────────────────────────────────────────
export const createDisease = async (req, res) => {
  try {
    const { name, description, category, severity_level, precautions, recommendations, specialist } = req.body;
    const { data, error } = await supabaseAdmin
      .from('diseases')
      .insert({ name, description, category, severity_level, precautions, recommendations, specialist, is_active: true })
      .select().single();
    if (error) {
      if (error.code === '23505') return res.status(409).json({ success: false, message: 'Disease already exists.' });
      throw error;
    }
    res.status(201).json({ success: true, message: 'Disease created successfully.', data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create disease.' });
  }
};

// ─── Update Disease ───────────────────────────────────────────────────────────
export const updateDisease = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const { data, error } = await supabaseAdmin
      .from('diseases')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id).select().single();
    if (error) throw error;
    if (!data) return res.status(404).json({ success: false, message: 'Disease not found.' });
    res.json({ success: true, message: 'Disease updated successfully.', data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update disease.' });
  }
};

// ─── Delete Disease ───────────────────────────────────────────────────────────
export const deleteDisease = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin.from('diseases').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true, message: 'Disease deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete disease.' });
  }
};
