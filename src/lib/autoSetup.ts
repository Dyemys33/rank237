import { supabase } from './supabase';

// Check if tables exist and provide setup instructions
export async function checkAndSetupDB() {
  try {
    // Try to query tournaments to see if table exists
    const { error } = await supabase.from('tournaments').select('id').limit(1);
    
    if (error && error.code === '42P01') {
      // Table doesn't exist - we need to create it
      console.warn('Tables do not exist. Please run the SQL setup in Supabase dashboard.');
      return false;
    }
    
    return true;
  } catch (e) {
    console.error('DB check failed:', e);
    return false;
  }
}
