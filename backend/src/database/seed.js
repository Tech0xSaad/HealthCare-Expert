import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// ─── Sample Symptoms ──────────────────────────────────────────────────────────
const symptoms = [
  { name: 'Fever', description: 'Elevated body temperature above 38°C', category: 'General', severity_weight: 2.0 },
  { name: 'Cough', description: 'Persistent or dry cough', category: 'Respiratory', severity_weight: 1.5 },
  { name: 'Fatigue', description: 'Extreme tiredness or lack of energy', category: 'General', severity_weight: 1.2 },
  { name: 'Headache', description: 'Pain or pressure in the head', category: 'Neurological', severity_weight: 1.3 },
  { name: 'Sore Throat', description: 'Pain or irritation in the throat', category: 'Respiratory', severity_weight: 1.2 },
  { name: 'Runny Nose', description: 'Excess nasal discharge', category: 'Respiratory', severity_weight: 1.0 },
  { name: 'Body Aches', description: 'Generalized muscle or body pain', category: 'General', severity_weight: 1.3 },
  { name: 'Chills', description: 'Feeling of cold with shivering', category: 'General', severity_weight: 1.5 },
  { name: 'Nausea', description: 'Feeling of wanting to vomit', category: 'Gastrointestinal', severity_weight: 1.3 },
  { name: 'Vomiting', description: 'Forceful expulsion of stomach contents', category: 'Gastrointestinal', severity_weight: 2.0 },
  { name: 'Diarrhea', description: 'Loose or watery stools', category: 'Gastrointestinal', severity_weight: 1.8 },
  { name: 'Abdominal Pain', description: 'Pain or discomfort in the stomach area', category: 'Gastrointestinal', severity_weight: 1.8 },
  { name: 'Shortness of Breath', description: 'Difficulty breathing or breathlessness', category: 'Respiratory', severity_weight: 3.0 },
  { name: 'Chest Pain', description: 'Discomfort or pain in the chest', category: 'Cardiovascular', severity_weight: 4.0 },
  { name: 'Rash', description: 'Skin irritation or red bumps', category: 'Dermatological', severity_weight: 1.5 },
  { name: 'Itching', description: 'Uncomfortable skin sensation', category: 'Dermatological', severity_weight: 1.0 },
  { name: 'Loss of Appetite', description: 'Reduced desire to eat', category: 'General', severity_weight: 1.2 },
  { name: 'Weight Loss', description: 'Unintentional decrease in body weight', category: 'General', severity_weight: 2.0 },
  { name: 'Night Sweats', description: 'Excessive sweating during sleep', category: 'General', severity_weight: 1.8 },
  { name: 'Swollen Lymph Nodes', description: 'Enlargement of lymph nodes', category: 'Immune', severity_weight: 2.0 },
  { name: 'Joint Pain', description: 'Pain in joints', category: 'Musculoskeletal', severity_weight: 1.5 },
  { name: 'Back Pain', description: 'Pain in the back region', category: 'Musculoskeletal', severity_weight: 1.3 },
  { name: 'Dizziness', description: 'Feeling of lightheadedness', category: 'Neurological', severity_weight: 1.5 },
  { name: 'Confusion', description: 'Mental disorientation', category: 'Neurological', severity_weight: 3.0 },
  { name: 'Frequent Urination', description: 'Need to urinate more often than normal', category: 'Urinary', severity_weight: 1.5 },
  { name: 'Excessive Thirst', description: 'Unusual increase in thirst', category: 'General', severity_weight: 1.8 },
  { name: 'Blurred Vision', description: 'Loss of sharpness in vision', category: 'Ophthalmological', severity_weight: 2.0 },
  { name: 'Jaundice', description: 'Yellowing of skin and eyes', category: 'Hepatic', severity_weight: 3.0 },
  { name: 'Stiff Neck', description: 'Stiffness or pain in the neck', category: 'Musculoskeletal', severity_weight: 2.5 },
  { name: 'Sensitivity to Light', description: 'Eye discomfort in bright light', category: 'Neurological', severity_weight: 2.0 },
  { name: 'Ear Pain', description: 'Pain inside or around the ear', category: 'ENT', severity_weight: 1.5 },
  { name: 'Sneezing', description: 'Sudden forceful expulsion of air through nose', category: 'Respiratory', severity_weight: 0.8 },
  { name: 'Loss of Smell', description: 'Reduced or absent sense of smell', category: 'Neurological', severity_weight: 2.0 },
  { name: 'Loss of Taste', description: 'Reduced or absent sense of taste', category: 'Neurological', severity_weight: 2.0 },
  { name: 'Palpitations', description: 'Rapid or irregular heartbeat', category: 'Cardiovascular', severity_weight: 2.5 },
];

// ─── Sample Diseases ──────────────────────────────────────────────────────────
const diseases = [
  {
    name: 'Influenza (Flu)',
    description: 'A contagious respiratory illness caused by influenza viruses.',
    category: 'Infectious',
    severity_level: 2,
    precautions: ['Rest adequately', 'Stay hydrated', 'Avoid contact with others', 'Wash hands frequently'],
    recommendations: ['Take antiviral medications if prescribed', 'Use fever reducers', 'Get annual flu vaccine'],
    specialist: 'General Physician',
  },
  {
    name: 'Common Cold',
    description: 'A viral infectious disease of the upper respiratory tract.',
    category: 'Infectious',
    severity_level: 1,
    precautions: ['Rest well', 'Drink warm fluids', 'Avoid cold environments', 'Wash hands frequently'],
    recommendations: ['Use saline nasal drops', 'Take vitamin C supplements', 'Use decongestants if needed'],
    specialist: 'General Physician',
  },
  {
    name: 'COVID-19',
    description: 'An infectious disease caused by SARS-CoV-2 coronavirus.',
    category: 'Infectious',
    severity_level: 3,
    precautions: ['Self-isolate immediately', 'Wear a mask', 'Monitor oxygen levels', 'Stay hydrated'],
    recommendations: ['Get tested for COVID-19', 'Follow government health guidelines', 'Seek emergency care if breathing worsens'],
    specialist: 'Infectious Disease Specialist',
  },
  {
    name: 'Gastroenteritis',
    description: 'Inflammation of the stomach and intestines, usually caused by infection.',
    category: 'Gastrointestinal',
    severity_level: 2,
    precautions: ['Stay hydrated with oral rehydration salts', 'Avoid solid foods initially', 'Rest', 'Wash hands frequently'],
    recommendations: ['Drink clear fluids', 'Start BRAT diet (Bananas, Rice, Applesauce, Toast)', 'Avoid dairy and fatty foods'],
    specialist: 'Gastroenterologist',
  },
  {
    name: 'Malaria',
    description: 'A mosquito-borne disease caused by Plasmodium parasites.',
    category: 'Infectious',
    severity_level: 4,
    precautions: ['Use mosquito repellent', 'Sleep under mosquito nets', 'Take antimalarial drugs', 'Eliminate standing water'],
    recommendations: ['Seek immediate medical attention', 'Take prescribed antimalarial medication', 'Blood test for confirmation'],
    specialist: 'Infectious Disease Specialist',
  },
  {
    name: 'Diabetes Mellitus',
    description: 'A metabolic disease causing high blood sugar levels.',
    category: 'Metabolic',
    severity_level: 3,
    precautions: ['Monitor blood glucose regularly', 'Follow a low-sugar diet', 'Exercise regularly', 'Take medications as prescribed'],
    recommendations: ['Consult endocrinologist', 'HbA1c blood test', 'Foot care and regular eye checkups'],
    specialist: 'Endocrinologist',
  },
  {
    name: 'Hypertension',
    description: 'A chronic condition where blood pressure in the arteries is persistently elevated.',
    category: 'Cardiovascular',
    severity_level: 3,
    precautions: ['Reduce salt intake', 'Exercise regularly', 'Avoid smoking and alcohol', 'Manage stress'],
    recommendations: ['Monitor blood pressure daily', 'Take prescribed antihypertensives', 'Adopt DASH diet'],
    specialist: 'Cardiologist',
  },
  {
    name: 'Meningitis',
    description: 'Inflammation of the membranes surrounding the brain and spinal cord.',
    category: 'Neurological',
    severity_level: 5,
    precautions: ['Seek emergency medical care immediately', 'Avoid contact with infected persons', 'Get vaccinated'],
    recommendations: ['Emergency hospitalization required', 'Lumbar puncture for diagnosis', 'IV antibiotics or antivirals'],
    specialist: 'Neurologist',
  },
  {
    name: 'Allergic Rhinitis',
    description: 'Inflammation of the nasal lining caused by allergens.',
    category: 'Allergic',
    severity_level: 1,
    precautions: ['Avoid known allergens', 'Keep windows closed during high pollen season', 'Use air purifiers'],
    recommendations: ['Take antihistamines', 'Use nasal corticosteroid sprays', 'Allergy testing'],
    specialist: 'Allergist',
  },
  {
    name: 'Pneumonia',
    description: 'Infection causing inflammation in one or both lungs.',
    category: 'Respiratory',
    severity_level: 4,
    precautions: ['Rest and avoid exertion', 'Stay warm and hydrated', 'Avoid smoking', 'Take prescribed antibiotics'],
    recommendations: ['Chest X-ray for confirmation', 'Antibiotic therapy', 'Hospitalization if severe'],
    specialist: 'Pulmonologist',
  },
  {
    name: 'Dengue Fever',
    description: 'A mosquito-borne tropical disease caused by dengue virus.',
    category: 'Infectious',
    severity_level: 4,
    precautions: ['Use mosquito repellent', 'Wear protective clothing', 'Eliminate stagnant water'],
    recommendations: ['Monitor platelet count', 'Stay hydrated', 'Seek immediate medical care'],
    specialist: 'Infectious Disease Specialist',
  },
  {
    name: 'Hepatitis A',
    description: 'A viral liver disease transmitted through contaminated food or water.',
    category: 'Hepatic',
    severity_level: 3,
    precautions: ['Maintain good hygiene', 'Drink safe water', 'Get vaccinated', 'Avoid raw foods'],
    recommendations: ['Liver function tests', 'Rest and adequate hydration', 'Avoid alcohol'],
    specialist: 'Hepatologist',
  },
];

// ─── Seed Function ────────────────────────────────────────────────────────────
async function seed() {
  console.log('🌱 Starting database seed...\n');

  // Seed Symptoms
  console.log('📌 Inserting symptoms...');
  const { data: insertedSymptoms, error: sErr } = await supabase
    .from('symptoms').insert(symptoms.map(s => ({ ...s, is_active: true }))).select();
  if (sErr) { console.error('Symptom seed error:', sErr.message); process.exit(1); }
  console.log(`   ✅ ${insertedSymptoms.length} symptoms inserted`);

  // Map symptom names to IDs
  const symptomMap = {};
  insertedSymptoms.forEach(s => { symptomMap[s.name] = s.id; });

  // Seed Diseases
  console.log('📌 Inserting diseases...');
  const { data: insertedDiseases, error: dErr } = await supabase
    .from('diseases').insert(diseases.map(d => ({ ...d, is_active: true }))).select();
  if (dErr) { console.error('Disease seed error:', dErr.message); process.exit(1); }
  console.log(`   ✅ ${insertedDiseases.length} diseases inserted`);

  // Map disease names to IDs
  const diseaseMap = {};
  insertedDiseases.forEach(d => { diseaseMap[d.name] = d.id; });

  // ─── Rules (IF symptoms → THEN disease) ─────────────────────────────────
  const rules = [
    // Influenza
    { disease: 'Influenza (Flu)', symptom: 'Fever', weight: 2.5, is_required: true },
    { disease: 'Influenza (Flu)', symptom: 'Cough', weight: 2.0, is_required: true },
    { disease: 'Influenza (Flu)', symptom: 'Body Aches', weight: 2.0 },
    { disease: 'Influenza (Flu)', symptom: 'Fatigue', weight: 1.5 },
    { disease: 'Influenza (Flu)', symptom: 'Headache', weight: 1.5 },
    { disease: 'Influenza (Flu)', symptom: 'Chills', weight: 1.5 },
    // Common Cold
    { disease: 'Common Cold', symptom: 'Runny Nose', weight: 2.5, is_required: true },
    { disease: 'Common Cold', symptom: 'Sneezing', weight: 2.0 },
    { disease: 'Common Cold', symptom: 'Sore Throat', weight: 1.5 },
    { disease: 'Common Cold', symptom: 'Cough', weight: 1.5 },
    { disease: 'Common Cold', symptom: 'Fatigue', weight: 1.0 },
    // COVID-19
    { disease: 'COVID-19', symptom: 'Fever', weight: 2.5, is_required: true },
    { disease: 'COVID-19', symptom: 'Cough', weight: 2.5 },
    { disease: 'COVID-19', symptom: 'Loss of Smell', weight: 3.0 },
    { disease: 'COVID-19', symptom: 'Loss of Taste', weight: 3.0 },
    { disease: 'COVID-19', symptom: 'Shortness of Breath', weight: 3.0 },
    { disease: 'COVID-19', symptom: 'Fatigue', weight: 1.5 },
    { disease: 'COVID-19', symptom: 'Body Aches', weight: 1.5 },
    // Gastroenteritis
    { disease: 'Gastroenteritis', symptom: 'Nausea', weight: 2.0 },
    { disease: 'Gastroenteritis', symptom: 'Vomiting', weight: 2.5 },
    { disease: 'Gastroenteritis', symptom: 'Diarrhea', weight: 2.5, is_required: true },
    { disease: 'Gastroenteritis', symptom: 'Abdominal Pain', weight: 2.0 },
    { disease: 'Gastroenteritis', symptom: 'Fever', weight: 1.0 },
    // Malaria
    { disease: 'Malaria', symptom: 'Fever', weight: 3.0, is_required: true },
    { disease: 'Malaria', symptom: 'Chills', weight: 2.5, is_required: true },
    { disease: 'Malaria', symptom: 'Headache', weight: 2.0 },
    { disease: 'Malaria', symptom: 'Vomiting', weight: 1.5 },
    { disease: 'Malaria', symptom: 'Fatigue', weight: 1.5 },
    { disease: 'Malaria', symptom: 'Body Aches', weight: 1.5 },
    // Diabetes
    { disease: 'Diabetes Mellitus', symptom: 'Frequent Urination', weight: 3.0, is_required: true },
    { disease: 'Diabetes Mellitus', symptom: 'Excessive Thirst', weight: 3.0, is_required: true },
    { disease: 'Diabetes Mellitus', symptom: 'Weight Loss', weight: 2.0 },
    { disease: 'Diabetes Mellitus', symptom: 'Fatigue', weight: 1.5 },
    { disease: 'Diabetes Mellitus', symptom: 'Blurred Vision', weight: 2.0 },
    // Hypertension
    { disease: 'Hypertension', symptom: 'Headache', weight: 2.0, is_required: true },
    { disease: 'Hypertension', symptom: 'Dizziness', weight: 2.0 },
    { disease: 'Hypertension', symptom: 'Chest Pain', weight: 2.5 },
    { disease: 'Hypertension', symptom: 'Palpitations', weight: 2.0 },
    { disease: 'Hypertension', symptom: 'Blurred Vision', weight: 1.5 },
    // Meningitis
    { disease: 'Meningitis', symptom: 'Stiff Neck', weight: 3.0, is_required: true },
    { disease: 'Meningitis', symptom: 'Fever', weight: 3.0, is_required: true },
    { disease: 'Meningitis', symptom: 'Headache', weight: 2.5 },
    { disease: 'Meningitis', symptom: 'Sensitivity to Light', weight: 2.5 },
    { disease: 'Meningitis', symptom: 'Confusion', weight: 2.5 },
    { disease: 'Meningitis', symptom: 'Nausea', weight: 1.5 },
    // Allergic Rhinitis
    { disease: 'Allergic Rhinitis', symptom: 'Sneezing', weight: 2.5, is_required: true },
    { disease: 'Allergic Rhinitis', symptom: 'Runny Nose', weight: 2.5 },
    { disease: 'Allergic Rhinitis', symptom: 'Itching', weight: 2.0 },
    { disease: 'Allergic Rhinitis', symptom: 'Rash', weight: 1.5 },
    // Pneumonia
    { disease: 'Pneumonia', symptom: 'Fever', weight: 2.5, is_required: true },
    { disease: 'Pneumonia', symptom: 'Cough', weight: 2.5, is_required: true },
    { disease: 'Pneumonia', symptom: 'Shortness of Breath', weight: 3.0 },
    { disease: 'Pneumonia', symptom: 'Chest Pain', weight: 2.5 },
    { disease: 'Pneumonia', symptom: 'Fatigue', weight: 1.5 },
    { disease: 'Pneumonia', symptom: 'Chills', weight: 1.5 },
    // Dengue Fever
    { disease: 'Dengue Fever', symptom: 'Fever', weight: 3.0, is_required: true },
    { disease: 'Dengue Fever', symptom: 'Rash', weight: 2.5 },
    { disease: 'Dengue Fever', symptom: 'Joint Pain', weight: 2.5 },
    { disease: 'Dengue Fever', symptom: 'Headache', weight: 2.0 },
    { disease: 'Dengue Fever', symptom: 'Body Aches', weight: 2.0 },
    // Hepatitis A
    { disease: 'Hepatitis A', symptom: 'Jaundice', weight: 3.5, is_required: true },
    { disease: 'Hepatitis A', symptom: 'Nausea', weight: 2.0 },
    { disease: 'Hepatitis A', symptom: 'Abdominal Pain', weight: 2.0 },
    { disease: 'Hepatitis A', symptom: 'Fatigue', weight: 1.5 },
    { disease: 'Hepatitis A', symptom: 'Loss of Appetite', weight: 2.0 },
    { disease: 'Hepatitis A', symptom: 'Fever', weight: 1.5 },
  ];

  // Build rules insert data
  const rulesData = rules
    .filter(r => symptomMap[r.symptom] && diseaseMap[r.disease])
    .map(r => ({
      disease_id: diseaseMap[r.disease],
      symptom_id: symptomMap[r.symptom],
      weight: r.weight,
      is_required: r.is_required || false,
      is_active: true,
    }));

  console.log('📌 Inserting rules...');
  const { data: insertedRules, error: rErr } = await supabase.from('rules').insert(rulesData).select();
  if (rErr) { console.error('Rules seed error:', rErr.message); process.exit(1); }
  console.log(`   ✅ ${insertedRules.length} rules inserted`);

  // Admin user
  console.log('📌 Creating admin user...');
  const password_hash = await bcrypt.hash('Admin@123', 12);
  const { error: uErr } = await supabase.from('users').insert({
    full_name: 'System Admin',
    email: 'admin@healthcare.com',
    password_hash,
    role: 'admin',
    is_active: true,
  });
  if (uErr && uErr.code !== '23505') console.warn('Admin user may already exist:', uErr.message);
  else console.log('   ✅ Admin user created (admin@healthcare.com / Admin@123)');

  console.log('\n🎉 Database seeded successfully!\n');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
