// === CONFIGURACIÓN SUPABASE ===
const SUPABASE_URL = 'https://qirfluwwgfrwcjhwrhfe.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_nmeduLGwg_cMJS8LcFJxww_QDNOtE7n';

// Inicializar cliente Supabase
const { createClient } = supabase;
const _supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Variable global para usuario actual
let currentUser = null;
let currentProfile = null;