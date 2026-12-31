/* AI البطانة - guard.js : protect pages. UI guard only; real protection is RLS in the database.
   Usage: Guard.requireAuth()  or  Guard.requireRole(["admin","super_admin"]) */
(function () {
  async function profile() {
    if (!window.sb) return null;
    const { data: s } = await sb.auth.getSession();
    if (!s.session) return null;
    const { data } = await sb.from("profiles").select("id,full_name,avatar_url,role,preferred_lang,is_active").eq("id", s.session.user.id).single();
    return data ? Object.assign({ email: s.session.user.email }, data) : null;
  }
  async function requireAuth() {
    const p = await profile();
    if (!p || !p.is_active) { if (window.sb) await sb.auth.signOut(); location.replace("login"); return null; }
    return p;
  }
  async function requireRole(roles) {
    const p = await requireAuth();
    if (p && !roles.includes(p.role)) { location.replace("/"); return null; }
    return p;
  }
  window.Guard = { profile, requireAuth, requireRole };
})();
