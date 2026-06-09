import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function debugTables() {
  console.log('--- Database Debug ---');
  console.log('URL:', process.env.SUPABASE_URL);
  
  const tables = ['users', 'symptoms', 'diseases', 'rules', 'diagnosis_history'];
  
  for (const table of tables) {
    try {
      console.log(`Checking ${table}...`);
      const { data, error, status } = await supabase.from(table).select('*').limit(1);
      if (error) {
        console.log(`❌ Table '${table}': [${error.code}] ${error.message}`);
      } else {
        console.log(`✅ Table '${table}' exists. Rows found: ${data.length}`);
        if (data.length > 0) {
          console.log(`   Columns: ${Object.keys(data[0]).join(', ')}`);
        }
      }
    } catch (e) {
      console.log(`💥 Table '${table}' CRASHED: ${e.message}`);
    }
  }
}

debugTables().catch(console.error);
