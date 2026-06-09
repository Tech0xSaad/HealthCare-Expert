import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function inspectTable() {
  const { data, error } = await supabase.from('symptoms').select('*').limit(0);
  if (error) {
    console.error('Error selecting from symptoms:', error.message);
  } else {
    // We can't see columns if no data, but let's try to find them another way
    console.log('Successfully connected to symptoms table.');
  }
}

inspectTable();
