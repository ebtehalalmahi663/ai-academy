/* AI البطانة - auth.js : login, register, forgot, reset */
(function () {
  const AFTER_LOGIN = "/"; // change to "dashboard" when the dashboard page exists
  const D = {
    ar: {
      email: "البريد الإلكتروني", password: "كلمة المرور", confirm: "تأكيد كلمة المرور", name: "الاسم الكامل", newpass: "كلمة المرور الجديدة",
      "login.title": "تسجيل الدخول", "login.btn": "دخول", "login.forgot": "نسيت كلمة المرور؟", "login.noacc": "ليس لديك حساب؟", "login.reg": "أنشئ حساباً",
      "reg.title": "إنشاء حساب", "reg.btn": "إنشاء الحساب", "reg.have": "لديك حساب؟", "reg.login": "سجّل الدخول",
      "forgot.title": "استعادة كلمة المرور", "forgot.text": "اكتب بريدك وسنرسل لك رابطاً لإعادة التعيين.", "forgot.btn": "أرسل الرابط", "back": "العودة لتسجيل الدخول",
      "reset.title": "كلمة مرور جديدة", "reset.btn": "حفظ كلمة المرور",
      "e.fill": "املأ جميع الحقول.", "e.short": "كلمة المرور يجب ألا تقل عن 8 أحرف.", "e.match": "كلمتا المرور غير متطابقتين.",
      "e.cfg": "لم يتم ربط Supabase بعد. أنشئ ملف config/config.js.", "e.creds": "البريد أو كلمة المرور غير صحيحة.",
      "e.confirm": "فعّل بريدك أولاً من الرسالة التي وصلتك.", "e.exists": "هذا البريد مسجّل بالفعل.", "e.link": "الرابط غير صالح أو انتهت صلاحيته. اطلب رابطاً جديداً.",
      "ok.reg": "تم إنشاء الحساب. افتح بريدك واضغط رابط التفعيل ثم سجّل الدخول.", "ok.forgot": "إذا كان البريد مسجلاً سيصلك رابط الاستعادة.", "ok.reset": "تم تغيير كلمة المرور. سجّل الدخول الآن.", "wait": "جارٍ التنفيذ..."
    },
    en: {
      email: "Email", password: "Password", confirm: "Confirm password", name: "Full name", newpass: "New password",
      "login.title": "Log in", "login.btn": "Log in", "login.forgot": "Forgot your password?", "login.noacc": "No account yet?", "login.reg": "Create one",
      "reg.title": "Create account", "reg.btn": "Create account", "reg.have": "Already have an account?", "reg.login": "Log in",
      "forgot.title": "Reset your password", "forgot.text": "Enter your email and we will send you a reset link.", "forgot.btn": "Send link", "back": "Back to log in",
      "reset.title": "Set a new password", "reset.btn": "Save password",
      "e.fill": "Fill in all fields.", "e.short": "Password must be at least 8 characters.", "e.match": "Passwords do not match.",
      "e.cfg": "Supabase is not connected yet. Create config/config.js.", "e.creds": "Incorrect email or password.",
      "e.confirm": "Confirm your email first using the message we sent.", "e.exists": "This email is already registered.", "e.link": "This link is invalid or expired. Request a new one.",
      "ok.reg": "Account created. Open your email, click the confirmation link, then log in.", "ok.forgot": "If the email is registered, a reset link is on its way.", "ok.reset": "Password changed. Log in now.", "wait": "Working..."
    }
  };
  const lang = () => (document.documentElement.lang === "en" ? "en" : "ar");
  const t = k => D[lang()][k] || k;
  function apply() {
    document.querySelectorAll("[data-t]").forEach(e => (e.textContent = t(e.dataset.t)));
    document.querySelectorAll("[data-ph]").forEach(e => (e.placeholder = t(e.dataset.ph)));
  }
  function mapError(e) {
    const m = (e && e.message || "").toLowerCase();
    if (m.includes("invalid login")) return t("e.creds");
    if (m.includes("not confirmed")) return t("e.confirm");
    if (m.includes("already registered")) return t("e.exists");
    return (e && e.message) || "Error";
  }
  async function run(btn, fn) {
    if (!window.sb) return toast(t("e.cfg"), "err");
    const old = btn.textContent; btn.disabled = true; btn.textContent = t("wait");
    try { await fn(); } catch (e) { toast(mapError(e), "err"); }
    btn.disabled = false; btn.textContent = old;
  }
  const v = id => (document.getElementById(id) || {}).value || "";
  const origin = location.origin;

  const pages = {
    login(btn) {
      const email = v("email").trim(), pw = v("password");
      if (!email || !pw) return toast(t("e.fill"), "err");
      return run(btn, async () => {
        const { data, error } = await sb.auth.signInWithPassword({ email, password: pw });
        if (error) throw error;
        // Admins go straight to the admin panel; everyone else goes to the site.
        let dest = AFTER_LOGIN;
        try {
          const pr = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
          if (pr.data && ["admin", "super_admin"].includes(pr.data.role)) dest = "/admin";
        } catch (e) { /* ignore: fall back to the site */ }
        location.href = dest;
      });
    },
    register(btn) {
      const name = v("name").trim(), email = v("email").trim(), pw = v("password"), c = v("confirm");
      if (!name || !email || !pw) return toast(t("e.fill"), "err");
      if (pw.length < 8) return toast(t("e.short"), "err");
      if (pw !== c) return toast(t("e.match"), "err");
      return run(btn, async () => {
        const { data, error } = await sb.auth.signUp({ email, password: pw, options: { data: { full_name: name }, emailRedirectTo: origin + "/login" } });
        if (error) throw error;
        // When email confirmation is OFF in Supabase, signUp returns a session: the user is already logged in.
        if (data && data.session) { location.href = AFTER_LOGIN; return; }
        toast(t("ok.reg"), "ok");
        document.querySelector("form").reset();
      });
    },
    forgot(btn) {
      const email = v("email").trim();
      if (!email) return toast(t("e.fill"), "err");
      return run(btn, async () => {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: origin + "/reset-password" });
        if (error) throw error;
        toast(t("ok.forgot"), "ok");
      });
    },
    reset(btn) {
      const pw = v("password"), c = v("confirm");
      if (pw.length < 8) return toast(t("e.short"), "err");
      if (pw !== c) return toast(t("e.match"), "err");
      return run(btn, async () => {
        const { data } = await sb.auth.getSession();
        if (!data.session) throw new Error(t("e.link"));
        const { error } = await sb.auth.updateUser({ password: pw });
        if (error) throw error;
        toast(t("ok.reset"), "ok");
        await sb.auth.signOut();
        setTimeout(() => (location.href = "login"), 1500);
      });
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    apply();
    new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    const page = document.body.dataset.page, form = document.querySelector("form");
    if (form && pages[page]) form.addEventListener("submit", e => { e.preventDefault(); pages[page](form.querySelector("button[type=submit]")); });
    if (window.sb && (page === "login" || page === "register")) {
      sb.auth.getSession().then(({ data }) => { if (data.session && page !== "reset") location.href = AFTER_LOGIN; });
    }
  });
})();
