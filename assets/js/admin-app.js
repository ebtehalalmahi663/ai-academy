/* AI ACADEMY - admin-app.js v2.4 : content management (paths, courses, modules, lessons) */
(function () {
  const A = window.App, h = A && A.h, $ = id => document.getElementById(id);
  const LV = { beginner: "مبتدئ", intermediate: "متوسط", advanced: "متقدم", expert: "خبير" };
  const ROLE = { instructor: "مدرّس", admin: "مسؤول", super_admin: "مسؤول أعلى" };
  const S = { me: null, tab: "overview", filter: {}, data: {} };
  const TEMPLATE = ["## نظرة عامة", "اكتب هنا مقدمة قصيرة عن الدرس وما سيتعلمه الطالب.", "", "## الشرح", "", "## مثال عملي", "", "```python", "print(\"Hello\")", "```", "", "## مصطلحات الدرس", "- **المصطلح**: تعريفه.", "", "## ملخص", "", "## اختبر نفسك", "1. السؤال؟ <details><summary>الإجابة</summary>نص الإجابة.</details>", "", "## تمرين", ""].join("\n");

  const T = (k, l, t, o) => Object.assign({ k, l, t: t || "text" }, o || {});
  const ENT = {
    paths: { table: "learning_paths", label: "المسارات", one: "مسار", sel: "*", icon: "🧭",
      sub: r => LV[r.level], fields: [T("title_ar", "العنوان بالعربية", "text", { req: 1 }), T("title_en", "العنوان بالإنجليزية", "text", { req: 1 }), T("slug", "الرابط (slug)", "slug"),
        T("description_ar", "الوصف بالعربية", "area"), T("description_en", "الوصف بالإنجليزية", "area"), T("level", "المستوى", "level"),
        T("prerequisite_path_id", "يتطلب إكمال مسار", "ref", { ref: "paths" }), T("sort_order", "الترتيب", "num"), T("is_published", "منشور للطلاب", "check")] },
    courses: { table: "courses", label: "الكورسات", one: "كورس", sel: "*,learning_paths(title_ar)", icon: "📚", par: "path_id", filt: "paths", fk: r => r.path_id,
      pl: r => (r.learning_paths || {}).title_ar, sub: r => [(r.learning_paths || {}).title_ar, LV[r.level], r.duration_hours + " ساعة"].join(" · "),
      fields: [T("path_id", "المسار", "ref", { ref: "paths", req: 1 }), T("title_ar", "العنوان بالعربية", "text", { req: 1 }), T("title_en", "العنوان بالإنجليزية", "text", { req: 1 }), T("slug", "الرابط (slug)", "slug"),
        T("description_ar", "الوصف بالعربية", "area"), T("description_en", "الوصف بالإنجليزية", "area"), T("level", "المستوى", "level"), T("duration_hours", "المدة (ساعات)", "num"),
        T("sort_order", "الترتيب", "num"), T("is_published", "منشور للطلاب", "check")] },
    modules: { table: "course_modules", label: "الوحدات", one: "وحدة", sel: "*,courses(title_ar)", icon: "🧩", par: "course_id", filt: "courses", fk: r => r.course_id,
      pl: r => (r.courses || {}).title_ar, sub: r => (r.courses || {}).title_ar,
      fields: [T("course_id", "الكورس", "ref", { ref: "courses", req: 1 }), T("title_ar", "العنوان بالعربية", "text", { req: 1 }), T("title_en", "العنوان بالإنجليزية", "text", { req: 1 }),
        T("sort_order", "الترتيب", "num"), T("is_published", "منشورة للطلاب", "check")] },
    lessons: { table: "lessons", label: "الدروس", one: "درس", sel: "*,course_modules(title_ar,course_id,courses(title_ar))", icon: "📝", par: "module_id", filt: "courses", fk: r => (r.course_modules || {}).course_id,
      pl: r => ((r.course_modules || {}).courses || {}).title_ar + " › " + (r.course_modules || {}).title_ar, sub: r => r.pl + " · " + r.duration_min + " دقيقة",
      fields: [T("module_id", "الوحدة", "ref", { ref: "modules", req: 1 }), T("title_ar", "العنوان بالعربية", "text", { req: 1 }), T("title_en", "العنوان بالإنجليزية", "text", { req: 1 }), T("slug", "الرابط (slug)", "slug"),
        T("video_url", "رابط الفيديو (YouTube اختياري)", "url"), T("duration_min", "المدة (دقائق)", "num"), T("sort_order", "الترتيب", "num"), T("is_published", "منشور للطلاب", "check"), T(null, "المحتوى", "md")] }
  };
  const isAdmin = () => ["admin", "super_admin"].includes(S.me.role);
  const fail = e => { console.error(e); toast(msgOf(e), "err"); };
  const msgOf = e => { const m = (e && e.message || "").toLowerCase();
    if (m.includes("duplicate")) return "الرابط (slug) مستخدم من قبل، غيّره."; if (m.includes("row-level") || m.includes("permission")) return "ليس لديك صلاحية لهذا الإجراء.";
    if (m.includes("violates foreign key")) return "لا يمكن الحذف: مرتبط بعناصر أخرى."; return (e && e.message) || "حدث خطأ."; };
  const slugify = s => (s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  /* ---------- shell ---------- */
  function tabs() {
    const items = [["overview", "نظرة عامة", "📊"]].concat(Object.keys(ENT).map(k => [k, ENT[k].label, ENT[k].icon]), isAdmin() ? [["users", "المستخدمون", "👥"]] : [], [["import", "استيراد محتوى", "📥"]]);
    A.mount("tabs", items.map(([k, l, i]) => h("button", { type: "button", class: S.tab === k ? "on" : "" , "data-k": k }, i + " " + l)));
    $("tabs").querySelectorAll("button").forEach(b => (b.onclick = () => go(b.dataset.k)));
  }
  function go(k) { S.tab = k; tabs(); if (k === "overview") overview(); else if (k === "import") importView(); else if (k === "users") usersView(); else list(k); }

  /* ---------- overview ---------- */
  async function overview() {
    A.msg("view", "loading");
    const c = async (t, f) => { let q = sb.from(t).select("id", { count: "exact", head: true }); if (f) q = f(q); const r = await q; return r.count || 0; };
    const [p, co, m, l, lp, st, rec] = await Promise.all([c("learning_paths"), c("courses"), c("course_modules"), c("lessons"), c("lessons", q => q.eq("is_published", true)),
      isAdmin() ? c("profiles") : Promise.resolve(null), sb.from("lessons").select(ENT.lessons.sel).order("updated_at", { ascending: false }).limit(5)]);
    const stat = (n, l2, sm) => h("div", { class: "stat" }, h("b", {}, n), h("span", {}, l2), sm && h("small", {}, sm));
    A.mount("view", h("div", { class: "head" }, h("h1", {}, "نظرة عامة"), h("div", { class: "tools2" },
        h("button", { class: "b pri", type: "button" }, "+ درس جديد"))),
      h("div", { class: "stats" }, stat(p, "مسارات"), stat(co, "كورسات"), stat(m, "وحدات"), stat(l, "دروس", lp + " منشور · " + (l - lp) + " مسودة"), st != null && stat(st, "حسابات مسجّلة")),
      h("h2", { class: "sec" }, "آخر الدروس تعديلاً"),
      rec.data && rec.data.length ? h("div", { class: "rows" }, rec.data.map(r => { r.pl = ENT.lessons.pl(r); return h("div", { class: "rw" }, h("div", { class: "tx" }, h("div", { class: "tt" }, r.title_ar), h("div", { class: "sb" }, ENT.lessons.sub(r))),
        h("button", { class: "b sm", type: "button", "data-id": r.id }, "تعديل")); })) : h("div", { class: "empty" }, "لا توجد دروس بعد."));
    const bs = $("view").querySelectorAll(".head .b");
    bs[0].onclick = () => openForm("lessons");
    $("view").querySelectorAll(".rw .b").forEach(b => (b.onclick = () => openForm("lessons", rec.data.find(x => x.id === b.dataset.id))));
  }

  /* ---------- lists ---------- */
  async function list(key) {
    const E = ENT[key]; A.msg("view", "loading");
    const { data, error } = await sb.from(E.table).select(E.sel).order("sort_order");
    if (error) return fail(error);
    data.forEach(r => { if (E.pl) r.pl = E.pl(r); });
    S.data[key] = data;
    const flt = E.filt && S.filter[key];
    const shown = data.filter(r => !flt || E.fk(r) === flt).sort((a, b) => ((a.pl || "").localeCompare(b.pl || "", "ar")) || a.sort_order - b.sort_order);
    let opts = [];
    if (E.filt) opts = await refs(E.filt);
    const sel = E.filt && h("select", { class: "b", "aria-label": "تصفية" }, h("option", { value: "" }, "كل " + ENT[E.filt].label), opts.map(o => h("option", { value: o.id }, o.label)));
    if (sel) { sel.value = S.filter[key] || ""; sel.onchange = () => { S.filter[key] = sel.value; list(key); }; }
    const add = h("button", { class: "b pri", type: "button" }, "+ " + E.one + " جديد"); add.onclick = () => openForm(key);
    A.mount("view", h("div", { class: "head" }, h("h1", {}, E.label, h("span", { class: "cnt" }, shown.length + " عنصر")), h("div", { class: "tools2" }, sel, add)),
      shown.length ? h("div", { class: "rows" }, shown.map(r => rowEl(key, E, r))) : h("div", { class: "empty" }, "لا توجد عناصر هنا بعد. اضغط ‹+ " + E.one + " جديد› للبدء."));
  }