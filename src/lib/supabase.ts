import { createClient } from '@supabase/supabase-js';

// Ganti URL dan KEY ini dengan kredensial dari project Supabase Anda (Settings > API)
// Idealnya, simpan di file .env menggunakan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || 'https://xxxxxxxxxxxxxx.supabase.co';
const supabaseKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 'eyJxxxxxxxxxxxxxx';

export const supabase = createClient(supabaseUrl, supabaseKey);
