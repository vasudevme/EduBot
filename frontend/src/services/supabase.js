import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://phhzstjjyckoxdtcjnct.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_SNXD08iRPcJO3QNnlE2JDQ_kl_JHDEm';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
