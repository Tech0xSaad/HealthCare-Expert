import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function reproduce() {
  const page = 1;
  const limit = "200";
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  
  console.log(`Testing query with range(${from}, ${to})...`);
  
  try {
    const { data, error, count } = await supabase
      .from('symptoms')
      .select('*')
      .eq('is_active', true)
      .order('name')
      .range(from, to);
      
    if (error) {
      console.error('❌ Query Error:', error.message);
      console.error('Code:', error.code);
    } else {
      console.log('✅ Query successful. Count:', data.length);
    }
  } catch (e) {
    console.error('💥 Crash:', e.message);
  }
}

reproduce();
