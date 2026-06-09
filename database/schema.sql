-- ============================================================
-- Healthcare Expert System - Complete Database Schema
-- Supabase PostgreSQL
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Users Table ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone         VARCHAR(20),
  avatar_url    TEXT,
  role          VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  is_active     BOOLEAN DEFAULT true,
  last_login    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ─── Symptoms Table ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS symptoms (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             VARCHAR(150) UNIQUE NOT NULL,
  description      TEXT,
  category         VARCHAR(100),
  severity_weight  DECIMAL(3,2) DEFAULT 1.0 CHECK (severity_weight BETWEEN 0.1 AND 5.0),
  is_active        BOOLEAN DEFAULT true,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_symptoms_name ON symptoms(name);
CREATE INDEX idx_symptoms_category ON symptoms(category);

-- ─── Diseases Table ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS diseases (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             VARCHAR(150) UNIQUE NOT NULL,
  description      TEXT,
  category         VARCHAR(100),
  severity_level   INTEGER DEFAULT 1 CHECK (severity_level BETWEEN 1 AND 5),
  precautions      TEXT[],
  recommendations  TEXT[],
  specialist       VARCHAR(100),
  is_active        BOOLEAN DEFAULT true,
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_diseases_name ON diseases(name);
CREATE INDEX idx_diseases_category ON diseases(category);

-- ─── Rules Table (Expert System Knowledge Base) ───────────────────────────────
CREATE TABLE IF NOT EXISTS rules (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  disease_id  UUID NOT NULL REFERENCES diseases(id) ON DELETE CASCADE,
  symptom_id  UUID NOT NULL REFERENCES symptoms(id) ON DELETE CASCADE,
  weight      DECIMAL(3,2) DEFAULT 1.0 CHECK (weight BETWEEN 0.1 AND 5.0),
  is_required BOOLEAN DEFAULT false,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(disease_id, symptom_id)
);

CREATE INDEX idx_rules_disease_id ON rules(disease_id);
CREATE INDEX idx_rules_symptom_id ON rules(symptom_id);
CREATE INDEX idx_rules_active ON rules(is_active);

-- ─── Diagnosis History Table ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS diagnosis_history (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  symptom_ids     UUID[] NOT NULL,
  additional_info TEXT,
  top_disease_id  UUID REFERENCES diseases(id) ON DELETE SET NULL,
  top_confidence  INTEGER,
  predictions     JSONB,
  status          VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_diagnosis_user_id ON diagnosis_history(user_id);
CREATE INDEX idx_diagnosis_top_disease ON diagnosis_history(top_disease_id);
CREATE INDEX idx_diagnosis_created ON diagnosis_history(created_at DESC);

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnosis_history ENABLE ROW LEVEL SECURITY;

-- Users can only read their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid()::text = id::text);

-- Users can only view their own diagnosis history
CREATE POLICY "Users can view own diagnosis history" ON diagnosis_history
  FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own diagnosis" ON diagnosis_history
  FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own diagnosis" ON diagnosis_history
  FOR DELETE USING (auth.uid()::text = user_id::text);

-- Symptoms and diseases are publicly readable
ALTER TABLE symptoms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Symptoms are publicly readable" ON symptoms
  FOR SELECT USING (is_active = true);

ALTER TABLE diseases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Diseases are publicly readable" ON diseases
  FOR SELECT USING (is_active = true);

ALTER TABLE rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Rules are publicly readable" ON rules
  FOR SELECT USING (is_active = true);
