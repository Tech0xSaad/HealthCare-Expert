import { supabaseAdmin } from '../config/supabase.js';

/**
 * ─── Healthcare Expert System Rule Engine ────────────────────────────────────
 *
 * Architecture:
 *   1. Load all active rules from the database
 *   2. For each rule, check if the user's symptoms satisfy the rule conditions
 *   3. Calculate a weighted confidence score per disease
 *   4. Rank diseases by confidence and return top predictions
 */

/**
 * Core diagnosis engine
 * @param {string[]} symptomIds - Array of symptom IDs selected by user
 * @returns {Array} Ranked disease predictions with confidence scores
 */
export const runDiagnosisEngine = async (symptomIds) => {
  if (!symptomIds || symptomIds.length === 0) return [];

  // ── Step 1: Load all active rules ─────────────────────────────────────────
  const { data: rules, error: rulesError } = await supabaseAdmin
    .from('rules')
    .select(`
      id, disease_id, symptom_id, weight, is_required,
      diseases!inner(id, name, description, severity_level, precautions, recommendations, specialist, category),
      symptoms!inner(id, name, severity_weight)
    `)
    .eq('is_active', true);

  if (rulesError) throw rulesError;

  // ── Step 2: Load symptom details for user's selected symptoms ─────────────
  const { data: userSymptoms } = await supabaseAdmin
    .from('symptoms')
    .select('id, name, severity_weight')
    .in('id', symptomIds);

  const userSymptomSet = new Set(symptomIds);

  // ── Step 3: Group rules by disease ────────────────────────────────────────
  const diseaseRulesMap = {};
  for (const rule of rules) {
    const did = rule.disease_id;
    if (!diseaseRulesMap[did]) {
      diseaseRulesMap[did] = {
        disease: rule.diseases,
        matchedRules: [],
        allRules: [],
      };
    }
    diseaseRulesMap[did].allRules.push(rule);
    if (userSymptomSet.has(rule.symptom_id)) {
      diseaseRulesMap[did].matchedRules.push(rule);
    }
  }

  // ── Step 4: Score each disease ────────────────────────────────────────────
  const results = [];
  for (const [diseaseId, data] of Object.entries(diseaseRulesMap)) {
    const { disease, matchedRules, allRules } = data;

    // Skip if no symptoms matched
    if (matchedRules.length === 0) continue;

    // Check required symptoms — disease is excluded if any required symptom is missing
    const requiredRules = allRules.filter(r => r.is_required);
    const missingRequired = requiredRules.some(r => !userSymptomSet.has(r.symptom_id));
    if (missingRequired) continue;

    // Weighted score calculation
    const totalPossibleWeight = allRules.reduce((sum, r) => sum + (r.weight * r.symptoms.severity_weight), 0);
    const matchedWeight = matchedRules.reduce((sum, r) => sum + (r.weight * r.symptoms.severity_weight), 0);
    const coverageScore = matchedWeight / totalPossibleWeight;

    // Symptom match ratio
    const matchRatio = matchedRules.length / allRules.length;

    // Combined confidence (weighted average)
    const confidence = Math.min(
      Math.round(((coverageScore * 0.7) + (matchRatio * 0.3)) * 100),
      99
    );

    // Only include if confidence >= 20%
    if (confidence < 20) continue;

    results.push({
      disease: {
        id: disease.id,
        name: disease.name,
        description: disease.description,
        category: disease.category,
        severity_level: disease.severity_level,
        precautions: disease.precautions,
        recommendations: disease.recommendations,
        specialist: disease.specialist,
      },
      confidence,
      matched_symptoms: matchedRules.map(r => r.symptoms.name),
      matched_count: matchedRules.length,
      total_rules: allRules.length,
    });
  }

  // ── Step 5: Sort by confidence descending ──────────────────────────────────
  return results.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
};

/**
 * Get severity label from level number
 */
export const getSeverityLabel = (level) => {
  if (level >= 4) return { label: 'Critical', color: 'red' };
  if (level >= 3) return { label: 'Severe', color: 'orange' };
  if (level >= 2) return { label: 'Moderate', color: 'yellow' };
  return { label: 'Mild', color: 'green' };
};
