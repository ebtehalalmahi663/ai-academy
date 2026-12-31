/* AI ACADEMY - exam.js v12 : path exam page (grading happens on the server, function "exam") */
(function () {
  const A = window.App, h = A && A.h, $ = id => document.getElementById(id);
  const FN = "exam9"; // name of the Edge Function that runs the exam
  const box = () => $("exam");
  const slug = () => new URLSearchParams(location.search).get("p");
  const note = m => h("p", { class: "note" }, m);
  const btn = (text, fn) => { const b = h("button", { class: "btn main", type: "button" }, text); b.onclick = fn; return b; };
  const toastErr = m => (window.toast ? window.toast(m, "err") : alert(m));

  async function call(body) {
    const cfg = window.APP_CONFIG || {};
    const s = await sb.auth.getSession();
    const token = s.data && s.data.session ? s.data.session.access_token : "";
    if (!token) { location.href = "/login"; throw new Error("سجّل الدخول أولاً"); }
    let r;
    try {
      r = await fetch(cfg.SUPABASE_URL + "/functions/v1/" + FN, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": cfg.SUPABASE_ANON_KEY, "Authorization": "Bearer " + token },
        body: JSON.stringify(body)
      });
    } catch (e) { throw new Error("تعذر الوصول للخادم: " + e.message); }
    const text = await r.text();
    let j = {};
    try { j = JSON.parse(text); } catch (e) { /* not JSON */ }
    if (!r.ok) throw new Error((j.error || "خطأ") + " [" + r.status + "]");
    return j;
  }

  function intro() {
    box().replaceChildren(
      h("h1", {}, "امتحان المسار"),
      h("p", { class: "sub" }, "امتحان نهائي من 3 أقسام، كل قسم 10 أسئلة: كتابة، ودائرة، ونعم أو لا. الأسئلة مختلفة في كل محاولة. النجاح من 85%."),
      h("p", { class: "note" }, "⚠️ أثناء الامتحان الدروس مقفولة، وتفتح لك بعد التسليم."),
      btn("ابدأ الامتحان", start));
  }

  async function start() {
    box().replaceChildren(note("جارٍ تجهيز الأسئلة..."));
    try {
      const r = await call({ action: "start", slug: slug() });
      if (!r || !Array.isArray(r.questions)) throw new Error("الرد من الخادم غير متوقع: " + JSON.stringify(r).slice(0, 160));
      render(r);
    }
    catch (e) {
      box().replaceChildren(h("h1", {}, "تعذر بدء الامتحان"), note(e.message),
        btn("رجوع للمسار", () => (location.href = "learning-paths?p=" + encodeURIComponent(slug() || ""))));
    }
  }

  function render(r) {
    const collect = [];   // one getter per question, in order
    const secEls = r.sections.map(sec => {
      const items = sec.items.map(it => {
        if (it.type === "written") {
          const t = h("textarea", { rows: "3", spellcheck: "false", style: "width:100%;min-height:90px;direction:rtl;text-align:start;margin-top:8px" });
          collect.push(() => t.value);
          return h("div", { class: "card", style: "margin-bottom:12px" }, h("h3", {}, it.n + ". " + it.q), t);
        }
        if (it.type === "mcq") {
          const rbs = it.options.map(() => h("input", { type: "radio" }));
          const labels = it.options.map((o, k) => h("label", { style: "display:block;margin-top:8px;cursor:pointer" }, rbs[k], " " + o));
          collect.push(() => rbs.findIndex(x => x.checked));
          return h("div", { class: "card", style: "margin-bottom:12px" }, h("h3", {}, it.n + ". " + it.q), labels);
        }
        // yes / no
        const yes = h("input", { type: "radio" }), no = h("input", { type: "radio" });
        collect.push(() => (yes.checked ? true : no.checked ? false : null));
        return h("div", { class: "card", style: "margin-bottom:12px" }, h("h3", {}, it.n + ". " + it.q),
          h("label", { style: "display:inline-block;margin:8px 12px 0 0;cursor:pointer" }, yes, " نعم"),
          h("label", { style: "display:inline-block;margin-top:8px;cursor:pointer" }, no, " لا"));
      });
      return [h("h2", { class: "sec", style: "margin-top:26px" }, sec.title), items];
    });
    const submit = btn("تسليم الامتحان", async () => {
      if (!confirm("هل تريد تسليم الامتحان الآن؟")) return;
      submit.disabled = true;
      try { await showResult(await call({ action: "submit", attempt_id: r.attempt_id, answers: collect.map(f => f()) })); }
      catch (e) { toastErr(e.message); submit.disabled = false; }
    });
    box().replaceChildren(h("h1", {}, "الامتحان"), note("النجاح " + r.pass + "%. أجب عن كل الأسئلة قبل التسليم."),
      ...secEls.flat(2), h("div", { style: "margin-top:14px" }, submit));
  }

  async function showResult(res) {
    const det = res.details.map(d => h("div", { class: "card", style: "margin-bottom:12px" },
      h("h3", {}, "ق" + d.section + " - " + d.n + ". " + d.q),
      note("درجتك في هذا السؤال: " + d.pct + "%"),
      d.feedback ? h("p", {}, h("b", {}, "ملاحظة: "), d.feedback) : null,
      h("p", {}, h("b", {}, "الإجابة الصحيحة: "), d.model)));
    const head = res.passed
      ? h("h1", {}, "🎉 نجحت بنتيجة " + res.score + "%")
      : h("h1", {}, "لم تصل للنجاح: " + res.score + "% (المطلوب " + res.pass + "%)");
    const after = res.passed ? await certForm(res) : btn("إعادة الامتحان", start);
    box().replaceChildren(head, note("راجع الإجابات المتوقعة تحت، عشان تفهم الأسئلة اللي ما وصلتش فيها."), ...det, h("div", { style: "margin-top:14px" }, after));
  }

  async function certForm(res) {
    let name = "";
    try {
      const s = await sb.auth.getSession();
      const p = await sb.from("profiles").select("full_name").eq("id", s.data.session.user.id).maybeSingle();
      name = (p.data && p.data.full_name) || "";
    } catch (e) { /* leave empty */ }
    const input = h("input", { type: "text", value: name, placeholder: "الاسم بالكامل كما سيظهر في الشهادة", style: "width:100%;padding:12px;border-radius:10px;margin-top:8px" });
    const go = btn("استلام الشهادة", async () => {
      go.disabled = true;
      try {
        const r = await call({ action: "certify", attempt_id: res.attempt_id, full_name: input.value.trim() });
        location.href = "certificate?n=" + encodeURIComponent(r.number);
      } catch (e) { toastErr(e.message); go.disabled = false; }
    });
    return h("div", { class: "card" }, h("h2", {}, "بياناتك للشهادة"),
      note("اكتب اسمك بالكامل كما تريد أن يظهر على الشهادة."), input, h("div", { style: "margin-top:12px" }, go));
  }

  document.addEventListener("DOMContentLoaded", async () => {
    if (!A || !window.sb) { box().textContent = "Supabase غير مربوط."; return; }
    if (!slug()) { box().textContent = "اختر مساراً من صفحة المسارات أولاً."; return; }
    const s = await sb.auth.getSession();
    if (!s.data.session) { location.href = "/login"; return; }
    document.title = "امتحان المسار | AI ACADEMY";
    intro();
  });
})();
