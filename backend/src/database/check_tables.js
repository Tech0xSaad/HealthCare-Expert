import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkTables() {
  // We can't directly list tables easily without RPC, but we can try to select from them
  const tables = ['users', 'symptoms', 'diseases', 'rules', 'diagnosis_history'];
  
  for (const table of tables) {
    const { error } = await supabase.from(table).select('count', { count: 'exact', head: true });
    if (error) {
      console.log(`❌ Table '${table}': ${error.message} (Code: ${error.code})`);
    } else {
      console.log(`✅ Table '${table}' exists.`);
    }
  }
}

checkTables();
