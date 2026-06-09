import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkSymptomColumns() {
  console.log('Checking symptoms table...');
  const { data, error } = await supabase.from('symptoms').select('*').limit(1);
  if (error) {
    console.error('❌ Symptoms Select Error:', error.message);
    console.error('Code:', error.code);
  } else {
    console.log('✅ Symptoms Select Successful.');
    if (data.length > 0) {
      console.log('Columns:', Object.keys(data[0]));
    } else {
      console.log('Table is empty.');
    }
  }
}

checkSymptomColumns();
