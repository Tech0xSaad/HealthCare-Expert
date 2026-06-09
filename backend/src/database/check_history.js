import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function checkHistory() {
  const { error } = await supabase.from('history').select('*').limit(1);
  if (!error) {
    console.log('✅ Table "history" exists!');
  } else {
    console.log('❌ Table "history" does not exist:', error.message);
  }
}

checkHistory();
