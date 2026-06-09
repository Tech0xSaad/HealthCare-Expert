import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabaseAdmin, supabase } from '../config/supabase.js';

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// ─── Register ────────────────────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;

    // Check existing user
    const { data: existing } = await supabaseAdmin
      .from('users').select('id').eq('email', email).single();
    if (existing) return res.status(409).json({ success: false, message: 'Email already registered.' });

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Insert user
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .insert({ full_name, email, password_hash, phone, role: 'user', is_active: true })
      .select('id, full_name, email, role, created_at')
      .single();

    if (error) throw error;

    const token = generateToken(user.id);
    res.status(201).json({ success: true, message: 'Registration successful!', data: { user, token } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

// ─── Login ───────────────────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, full_name, email, password_hash, role, is_active, phone, avatar_url')
      .eq('email', email)
      .single();

    if (error || !user) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    if (!user.is_active) return res.status(403).json({ success: false, message: 'Account is disabled. Contact support.' });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password.' });

    // Update last login
    await supabaseAdmin.from('users').update({ last_login: new Date().toISOString() }).eq('id', user.id);

    const token = generateToken(user.id);
    const { password_hash, ...userSafe } = user;

    res.json({ success: true, message: 'Login successful!', data: { user: userSafe, token } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

// ─── Get Profile ─────────────────────────────────────────────────────────────
export const getProfile = async (req, res) => {
  try {
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, full_name, email, role, phone, avatar_url, created_at, last_login')
      .eq('id', req.user.id)
      .single();

    if (error) throw error;
    res.json({ success: true, data: { user } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
};

// ─── Update Profile ───────────────────────────────────────────────────────────
export const updateProfile = async (req, res) => {
  try {
    const { full_name, phone, avatar_url } = req.body;
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .update({ full_name, phone, avatar_url, updated_at: new Date().toISOString() })
      .eq('id', req.user.id)
      .select('id, full_name, email, role, phone, avatar_url')
      .single();

    if (error) throw error;
    res.json({ success: true, message: 'Profile updated successfully.', data: { user } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

// ─── Change Password ──────────────────────────────────────────────────────────
export const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    const { data: user } = await supabaseAdmin
      .from('users').select('password_hash').eq('id', req.user.id).single();

    const isMatch = await bcrypt.compare(current_password, user.password_hash);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect.' });

    const password_hash = await bcrypt.hash(new_password, 12);
    await supabaseAdmin.from('users').update({ password_hash }).eq('id', req.user.id);

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
};
