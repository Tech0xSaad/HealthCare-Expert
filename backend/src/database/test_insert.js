import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function testInsert() {
  console.log('Attempting to insert test user...');
  const { data, error } = await supabase
    .from('users')
    .insert({
      full_name: 'Test User',
      email: `test_${Date.now()}@example.com`,
      password_hash: 'hashed',
      role: 'user'
    })
    .select()
    .single();

  if (error) {
    console.error('❌ Insert failed:', error.message);
    console.error('Code:', error.code);
    console.error('Hint:', error.hint);
  } else {
    console.log('✅ Insert successful! User ID:', data.id);
    // Clean up
    await supabase.from('users').delete().eq('id', data.id);
    console.log('✅ Cleanup successful.');
  }
}

testInsert();
