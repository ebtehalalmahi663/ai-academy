/* AI البطانة - supabase-client.js
   Load order in each page:
   1) https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js
   2) config/config.js
   3) assets/js/supabase-client.js */
(function () {
  const c = window.APP_CONFIG;
  if (!c || !c.SUPABASE_URL || c.SUPABASE_URL.includes("YOUR-PROJECT") || !window.supabase) {
    console.warn("Supabase is not configured. Fill config/config.js.");
    window.sb = null;
    return;
  }
  window.sb = window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
})();
