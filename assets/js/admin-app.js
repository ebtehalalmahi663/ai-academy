/* AI ACADEMY - admin-app.js v2.9 : content management (paths, courses, modules, lessons) */
window.__adminLoaded = true;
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
    lessons: { table: "lessons", label: "الدروس", one: "درس", sel: "*,course_modules(title_ar,course_id,courses(title_ar,path_id))", icon: "📝", par: "module_id", filt: "paths", fk: r => ((r.course_modules || {}).courses || {}).path_id,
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
    const items = [["overview", "نظرة عامة", "📊"]].concat(Object.keys(ENT).filter(k => !["courses", "modules"].includes(k)).map(k => [k, ENT[k].label, ENT[k].icon]), isAdmin() ? [["users", "المستخدمون", "👥"]] : [], [["import", "استيراد محتوى", "📥"]]);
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
    bs[0].onclick = () => go("lessons");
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
  function rowEl(key, E, r) {
    const sib = S.data[key].filter(x => !E.par || x[E.par] === r[E.par]).sort((a, b) => a.sort_order - b.sort_order), i = sib.findIndex(x => x.id === r.id);
    const mv = (d, t) => { const b = h("button", { type: "button", "aria-label": t }, d < 0 ? "▲" : "▼"); b.disabled = i + d < 0 || i + d >= sib.length; b.onclick = () => move(key, sib, i, d); return b; };
    const tag = h("button", { type: "button", class: "tag " + (r.is_published ? "on" : "off"), title: "اضغط للتبديل" }, r.is_published ? "منشور" : "مسودة");
    tag.onclick = async () => { const { error } = await sb.from(E.table).update({ is_published: !r.is_published }).eq("id", r.id); if (error) return fail(error); list(key); };
    const ed = h("button", { class: "b sm", type: "button" }, "تعديل"); ed.onclick = () => openForm(key, r);
    const del = h("button", { class: "b sm danger", type: "button" }, "حذف"); del.onclick = () => remove(key, E, r);
    return h("div", { class: "rw" }, h("div", { class: "mv" }, mv(-1, "أعلى"), mv(1, "أسفل")),
      h("div", { class: "tx" }, h("div", { class: "tt" }, r.title_ar), h("div", { class: "sb" }, E.sub(r))), tag, h("div", { class: "acts" }, ed, del));
  }
  async function move(key, sib, i, d) {
    const E = ENT[key], a = sib.slice(); [a[i], a[i + d]] = [a[i + d], a[i]];
    const res = await Promise.all(a.map((x, n) => x.sort_order !== n + 1 ? sb.from(E.table).update({ sort_order: n + 1 }).eq("id", x.id) : null).filter(Boolean));
    const bad = res.find(r => r.error); if (bad) return fail(bad.error); list(key);
  }
  async function remove(key, E, r) {
    const warn = key === "lessons" ? "" : "\nسيُحذف معه كل ما بداخله.";
    if (!confirm("حذف ‹" + r.title_ar + "› نهائياً؟" + warn)) return;
    const { data, error } = await sb.from(E.table).delete().eq("id", r.id).select("id"); if (error) return fail(error);
    if (!data || !data.length) return toast("الحذف للمسؤول فقط.", "err");
    toast("تم الحذف.", "ok"); list(key);
  }
  async function refs(name) {
    const q = { paths: ["learning_paths", "id,title_ar"], courses: ["courses", "id,title_ar"], modules: ["course_modules", "id,title_ar,courses(title_ar)"] }[name];
    const { data, error } = await sb.from(q[0]).select(q[1]).order("title_ar"); if (error) throw error;
    return data.map(r => ({ id: r.id, label: (r.courses ? r.courses.title_ar + " — " : "") + r.title_ar }));
  }

  /* ---------- markdown editor ---------- */
  function editor(row, isNew) {
    const ta = { ar: h("textarea", { spellcheck: "false", placeholder: "محتوى الدرس بصيغة Markdown" }), en: h("textarea", { spellcheck: "false", class: "ltr", placeholder: "English content (optional, Arabic is shown if empty)" }) };
    ta.ar.value = row.content_ar || (isNew ? TEMPLATE : ""); ta.en.value = row.content_en || "";
    const prev = h("div", { class: "prose prev", hidden: "" }); let lang = "ar", mode = "write";
    const cur = () => ta[lang];
    const wrap = (a, b, ph) => () => { const t = cur(), s = t.selectionStart, e = t.selectionEnd, sel = t.value.slice(s, e) || ph; t.setRangeText(a + sel + b, s, e, "end"); t.focus(); };
    const pre = p => () => { const t = cur(), s = t.value.lastIndexOf("\n", t.selectionStart - 1) + 1; t.setRangeText(p, s, s, "end"); t.focus(); };
    const ins = x => () => { const t = cur(); t.setRangeText(x, t.selectionStart, t.selectionEnd, "end"); t.focus(); };
    const tools = [["عنوان", pre("## ")], ["عريض", wrap("**", "**", "نص")], ["قائمة", pre("- ")], ["كود", wrap("```python\n", "\n```", "print('hi')")], ["رابط", wrap("[", "](https://)", "النص")],
      ["جدول", ins("\n| العمود 1 | العمود 2 |\n|---|---|\n| قيمة | قيمة |\n")], ["سؤال", ins("\n1. السؤال؟ <details><summary>الإجابة</summary>الإجابة هنا.</details>\n")],
      ["قالب درس", () => { if (cur().value.trim() && !confirm("سيستبدل القالب النص الحالي. متابعة؟")) return; cur().value = TEMPLATE; }]];
    const tb = h("div", { class: "tools2" }, tools.map(([l, f]) => { const b = h("button", { type: "button", class: "b sm" }, l); b.onclick = f; return b; }));
    const seg = (items, on, cb) => { const s = h("div", { class: "seg" }); items.forEach(([k, l]) => { const b = h("button", { type: "button", class: k === on ? "on" : "" }, l); b.onclick = () => { s.querySelectorAll("button").forEach(x => x.classList.remove("on")); b.classList.add("on"); cb(k); }; s.append(b); }); return s; };
    const sync = () => { ta.ar.hidden = !(mode === "write" && lang === "ar"); ta.en.hidden = !(mode === "write" && lang === "en"); tb.hidden = mode !== "write"; prev.hidden = mode !== "preview";
      if (mode === "preview") { const src = cur().value || ta.ar.value; prev.innerHTML = A.md(src); } };
    const bar = h("div", { class: "edbar" }, seg([["ar", "عربي"], ["en", "English"]], "ar", k => { lang = k; sync(); }), seg([["write", "كتابة"], ["preview", "معاينة"]], "write", k => { mode = k; sync(); }), h("span", { class: "sp" }), tb);
    sync();
    const el = h("div", { class: "ed" }, bar, ta.ar, ta.en, prev); sync();
    return { el, get: () => ({ content_ar: ta.ar.value, content_en: ta.en.value }) };
  }

  /* ---------- form dialog ---------- */
  async function openForm(key, row) {
    if (key === "lessons") return lessonForm(row);
    const E = ENT[key], isNew = !row, dlg = $("dlg"); row = row || { level: "beginner", sort_order: 0, duration_hours: 1, duration_min: 15, is_published: false };
    const need = [...new Set(E.fields.filter(f => f.t === "ref").map(f => f.ref))], lk = {};
    try { for (const n of need) lk[n] = await refs(n); } catch (e) { return fail(e); }
    if (isNew && S.filter[key] && E.par) { const pre = S.filter[key]; if (key === "modules") row[E.par] = pre; if (key === "courses") row[E.par] = pre; }
    const inputs = {}; let ed = null; const body = h("div", { class: "grid2" });
    E.fields.forEach(f => {
      let el, wide = f.t === "area" || f.t === "md" || f.t === "slug" && false;
      if (f.t === "md") { ed = editor(row, isNew); body.append(h("div", { class: "f wide" }, h("label", {}, f.l), ed.el)); return; }
      if (f.t === "area") { el = h("textarea", { rows: "3" }); el.value = row[f.k] || ""; }
      else if (f.t === "level") { el = h("select", {}, Object.entries(LV).map(([v, l]) => h("option", { value: v }, l))); el.value = row[f.k] || "beginner"; }
      else if (f.t === "ref") { const list2 = (lk[f.ref] || []).filter(o => !(key === "paths" && row.id === o.id)); el = h("select", {}, !f.req && h("option", { value: "" }, "— بدون —"), list2.map(o => h("option", { value: o.id }, o.label))); el.value = row[f.k] || (f.req ? (list2[0] || {}).id : "") || ""; }
      else if (f.t === "check") { el = h("input", { type: "checkbox" }); el.checked = !!row[f.k]; body.append(h("div", { class: "f" }, h("label", { class: "chk" }, el, f.l))); inputs[f.k] = el; return; }
      else { el = h("input", { type: f.t === "num" ? "number" : f.t === "url" ? "url" : "text" }); if (f.t === "num") el.step = "any"; el.value = row[f.k] ?? ""; if (f.t === "slug" || f.t === "url") { el.className = "ltr"; if (f.t === "slug") el.placeholder = "يُولَّد تلقائياً من العنوان الإنجليزي"; } }
      inputs[f.k] = el; body.append(h("div", { class: "f" + (wide || f.t === "area" ? " wide" : "") }, h("label", {}, f.l, f.req && h("i", {}, " *")), el));
    });
    const save = h("button", { class: "b pri", type: "button" }, "حفظ"), cancel = h("button", { class: "b", type: "button" }, "إلغاء");
    cancel.onclick = () => dlg.close();
    save.onclick = async () => {
      const p = {};
      for (const f of E.fields) { if (f.t === "md") { Object.assign(p, ed.get()); continue; } const el = inputs[f.k]; let v = f.t === "check" ? el.checked : el.value.trim();
        if (f.t === "num") v = Number(v || 0); else if (f.t === "ref" || f.t === "url") v = v || null;
        if (f.req && !v) return toast("أكمل الحقول المطلوبة (*).", "err"); p[f.k] = v; }
      if ("slug" in p) { p.slug = p.slug || slugify(p.title_en); if (!/^[a-z0-9-]+$/.test(p.slug)) return toast("الرابط يقبل حروفاً إنجليزية صغيرة وأرقاماً وشرطة فقط.", "err"); }
      if (p.video_url && !/^https?:\/\//i.test(p.video_url)) return toast("رابط الفيديو يجب أن يبدأ بـ https://", "err");
      save.disabled = true;
      const { error } = await (isNew ? sb.from(E.table).insert(p) : sb.from(E.table).update(p).eq("id", row.id));
      save.disabled = false; if (error) return fail(error);
      toast("تم الحفظ.", "ok"); dlg.close(); S.tab === "overview" ? overview() : list(S.tab);
    };
    const x = h("button", { class: "b ghost sm", type: "button", "aria-label": "إغلاق" }, "✕"); x.onclick = () => dlg.close();
    dlg.replaceChildren(h("div", { class: "dh" }, h("h2", {}, (isNew ? "إضافة " : "تعديل ") + E.one), x), h("div", { class: "db f" }, body), h("div", { class: "df" }, cancel, save));
    dlg.showModal();
  }



  /* ---------- simple lesson form: title, content, questions, project, video ---------- */
  const Q_HEAD = /^\s*##\s*اختبر نفسك\s*$/, SEC_HEAD = /^\s*##\s+(.*)$/;
  function splitLesson(md) {
    const L = String(md || "").split("\n");
    const out = { content: String(md || "").trim(), questions: "", project: "", ph: "مشروع عملي" };
    const qi = L.findIndex(l => Q_HEAD.test(l));
    const pi0 = L.findIndex(l => /^\s*##\s*(مشروع عملي|تمرين)\s*$/.test(l));
    if (qi < 0 && pi0 < 0) return out;
    out.content = L.slice(0, qi >= 0 ? qi : pi0).join("\n").trim();
    let rest = qi >= 0 ? L.slice(qi + 1) : [];
    let pi = qi >= 0 ? rest.findIndex(l => SEC_HEAD.test(l)) : -1;
    const qLines = qi >= 0 ? (pi >= 0 ? rest.slice(0, pi) : rest) : [];
    let projLines = [];
    if (qi >= 0 && pi >= 0) { out.ph = rest[pi].match(SEC_HEAD)[1].trim() || out.ph; projLines = rest.slice(pi + 1); }
    if (qi < 0) { out.ph = L[pi0].match(SEC_HEAD)[1].trim(); projLines = L.slice(pi0 + 1); }
    out.project = projLines.join("\n").trim();
    out.questions = qLines.map(x => x.trim()).filter(Boolean).map(x => {
      const t = x.replace(/^\d+\.\s+/, ""), m = t.match(/^(.*?)\s*<details><summary>[^<]*<\/summary>([\s\S]*?)<\/details>\s*$/);
      return m ? m[1].trim() + " | " + m[2].trim() : t;
    }).join("\n");
    return out;
  }
  function buildLesson(content, questions, project, heading) {
    let md = String(content).trim();
    const qs = String(questions).split("\n").map(x => x.trim()).filter(Boolean);
    if (qs.length) md += "\n\n## اختبر نفسك\n" + qs.map((x, i) => {
      const k = x.indexOf("|");
      return (i + 1) + ". " + (k >= 0 ? x.slice(0, k).trim() + " <details><summary>الإجابة</summary>" + x.slice(k + 1).trim() + "</details>" : x);
    }).join("\n");
    if (String(project).trim()) md += "\n\n## " + (heading || "مشروع عملي") + "\n" + String(project).trim();
    return md + "\n";
  }
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  // A new lesson goes to the last module of the path's first course. Missing course/module are created quietly.
  async function moduleForPath(pathId) {
    const c = await sb.from("courses").select("id").eq("path_id", pathId).order("sort_order").limit(1);
    if (c.error) throw c.error;
    let cid = c.data[0] && c.data[0].id;
    if (!cid) {
      const ins = await sb.from("courses").insert({ path_id: pathId, slug: "c-" + uid(), title_ar: "الدروس", title_en: "Lessons", level: "beginner", duration_hours: 0, sort_order: 1, is_published: true }).select("id").single();
      if (ins.error) throw ins.error; cid = ins.data.id;
    }
    const m = await sb.from("course_modules").select("id").eq("course_id", cid).order("sort_order", { ascending: false }).limit(1);
    if (m.error) throw m.error;
    if (m.data[0]) return m.data[0].id;
    const mi = await sb.from("course_modules").insert({ course_id: cid, title_ar: "الدروس", title_en: "Lessons", sort_order: 1, is_published: true }).select("id").single();
    if (mi.error) throw mi.error;
    return mi.data.id;
  }
  // Step 1 of adding a lesson: pick the path (a list of paths, not courses).
  async function choosePath() {
    const dlg = $("dlg");
    let opts;
    try { opts = await refs("paths"); } catch (e) { fail(e); return null; }
    if (!opts.length) { toast("لا توجد مسارات بعد.", "err"); return null; }
    return new Promise(resolve => {
      const sel = h("select", { class: "b", style: "width:100%", "aria-label": "المسار" }, opts.map(o => h("option", { value: o.id }, o.label)));
      if (S.filter.lessons) sel.value = S.filter.lessons;
      const ok = h("button", { class: "b pri", type: "button" }, "متابعة"), no = h("button", { class: "b", type: "button" }, "إلغاء");
      ok.onclick = () => { dlg.close(); resolve(sel.value); };
      no.onclick = () => { dlg.close(); resolve(null); };
      dlg.replaceChildren(h("div", { class: "dh" }, h("h2", {}, "اختر المسار")),
        h("div", { class: "db f" }, h("label", {}, "في أي مسار تريد إضافة الدرس؟"), sel), h("div", { class: "df" }, no, ok));
      dlg.showModal();
    });
  }
  async function lessonForm(row) {
    const dlg = $("dlg"), isNew = !row;
    let pathId = null;
    if (isNew) { pathId = await choosePath(); if (!pathId) return; }
    const parts = splitLesson(row && row.content_ar);
    const mk = (tag, attrs, val) => { const e = h(tag, attrs); e.value = val || ""; return e; };
    const f = {
      title: mk("input", { type: "text" }, row && row.title_ar),
      content: mk("textarea", { rows: "10", spellcheck: "false" }, parts.content),
      questions: mk("textarea", { rows: "5", spellcheck: "false" }, parts.questions),
      project: mk("textarea", { rows: "5", spellcheck: "false" }, parts.project),
      video: mk("input", { type: "url", class: "ltr", placeholder: "https://youtube.com/..." }, row && row.video_url)
    };
    const box = (label, el, hint) => h("div", { class: "f", style: "margin-bottom:16px" }, h("label", {}, label), el,
      hint ? h("small", { style: "display:block;color:var(--mute);margin-top:4px" }, hint) : null);
    const body = h("div", {},
      box("عنوان الدرس", f.title),
      box("المحتوى", f.content, "يدعم التنسيق: ## للعنوان، ** للخط العريض، ``` للكود، - للقوائم."),
      box("الأسئلة", f.questions, "كل سؤال في سطر، والإجابة بعد علامة | (اختياري). مثال: ما عاصمة مصر؟ | القاهرة"),
      box("المشروع العملي", f.project),
      box("فيديو الشرح (إن وجد)", f.video, "رابط YouTube أو أي رابط فيديو."));
    const save = h("button", { class: "b pri", type: "button" }, "حفظ"), cancel = h("button", { class: "b", type: "button" }, "إلغاء");
    cancel.onclick = () => dlg.close();
    save.onclick = async () => {
      const title = f.title.value.trim(), content = f.content.value.trim(), video = f.video.value.trim();
      if (!title) return toast("اكتب عنوان الدرس.", "err");
      if (!content) return toast("اكتب محتوى الدرس.", "err");
      if (video && !/^https?:\/\//i.test(video)) return toast("رابط الفيديو يجب أن يبدأ بـ https://", "err");
      save.disabled = true;
      try {
        const md = buildLesson(content, f.questions.value, f.project.value, parts.ph);
        if (isNew) {
          const mid = await moduleForPath(pathId);
          const last = await sb.from("lessons").select("sort_order").eq("module_id", mid).order("sort_order", { ascending: false }).limit(1);
          const next = ((last.data && last.data[0] && last.data[0].sort_order) || 0) + 1;
          const r = await sb.from("lessons").insert({ module_id: mid, slug: "l-" + uid(), title_ar: title, title_en: title, content_ar: md, video_url: video || null, duration_min: 15, sort_order: next, is_published: true });
          if (r.error) throw r.error;
        } else {
          const r = await sb.from("lessons").update({ title_ar: title, content_ar: md, video_url: video || null }).eq("id", row.id);
          if (r.error) throw r.error;
        }
        toast("تم الحفظ.", "ok"); dlg.close(); if (S.tab === "overview") overview(); else list(S.tab);
      } catch (e) { fail(e); }
      save.disabled = false;
    };
    const x = h("button", { class: "b ghost sm", type: "button", "aria-label": "إغلاق" }, "✕"); x.onclick = () => dlg.close();
    dlg.replaceChildren(h("div", { class: "dh" }, h("h2", {}, isNew ? "إضافة درس" : "تعديل درس"), x), h("div", { class: "db f" }, body), h("div", { class: "df" }, cancel, save));
    dlg.showModal();
  }

  /* ---------- import content from a JSON file ---------- */
  const okSlug = v => /^[a-z0-9-]+$/.test(v || "");
  const need = (v, n) => { if (!v) throw new Error("حقل ناقص: " + n); return v; };
  async function upsert(table, match, row) {
    let q = sb.from(table).select("id"); Object.entries(match).forEach(([k, v]) => { q = q.eq(k, v); });
    const f = await q.maybeSingle(); if (f.error) throw f.error;
    const r = f.data ? await sb.from(table).update(row).eq("id", f.data.id).select("id").single() : await sb.from(table).insert(row).select("id").single();
    if (r.error) throw r.error;
    return { id: r.data.id, created: !f.data };
  }
  async function runImport(j, say) {
    const pub = j.publish !== false, n = { c: 0, m: 0, l: 0, u: 0 };
    const { data: p, error } = await sb.from("learning_paths").select("id,title_ar").eq("slug", need(j.path, "path")).maybeSingle();
    if (error) throw error; if (!p) throw new Error("المسار غير موجود: " + j.path);
    for (const [ci, c] of (j.courses || []).entries()) {
      if (!okSlug(c.slug)) throw new Error("slug كورس غير صالح: " + c.slug);
      const cr = await upsert("courses", { slug: c.slug }, { path_id: p.id, slug: c.slug, title_ar: need(c.title_ar, "title_ar"), title_en: need(c.title_en, "title_en"),
        description_ar: c.description_ar || "", description_en: c.description_en || "", level: c.level || "beginner", duration_hours: c.duration_hours || 0, sort_order: ci + 1, is_published: pub });
      n.c++; if (!cr.created) n.u++; say((cr.created ? "أُضيف" : "حُدّث") + " كورس: " + c.title_ar);
      for (const [mi, m] of (c.modules || []).entries()) {
        const mr = await upsert("course_modules", { course_id: cr.id, title_ar: need(m.title_ar, "module title_ar") }, { course_id: cr.id, title_ar: m.title_ar, title_en: need(m.title_en, "module title_en"), sort_order: mi + 1, is_published: pub });
        n.m++; if (!mr.created) n.u++;
        for (const [li, l] of (m.lessons || []).entries()) {
          if (!okSlug(l.slug)) throw new Error("slug درس غير صالح: " + l.slug);
          const row = { module_id: mr.id, slug: l.slug, title_ar: need(l.title_ar, "lesson title_ar"), title_en: need(l.title_en, "lesson title_en"), content_ar: need(l.content_ar, "content_ar"),
            video_url: l.video_url || null, duration_min: l.duration_min || 15, sort_order: li + 1, is_published: pub };
          if (l.content_en) row.content_en = l.content_en;
          const lr = await upsert("lessons", { slug: l.slug }, row);
          n.l++; if (!lr.created) n.u++; say((lr.created ? "  + " : "  ↻ ") + l.title_ar);
        }
      }
    }
    say("اكتمل: " + n.c + " كورس، " + n.m + " وحدة، " + n.l + " درس" + (n.u ? " (منها " + n.u + " تحديث لعناصر موجودة)" : "") + ".");
  }
  function importView() {
    const file = h("input", { type: "file", accept: ".json,application/json" }), go2 = h("button", { class: "b pri", type: "button" }, "ابدأ الاستيراد"), log = h("div", { class: "rows" });
    const say = t => log.append(h("div", { class: "rw" }, h("div", { class: "tx" }, t)));
    go2.onclick = async () => {
      if (!file.files[0]) return toast("اختر ملف JSON أولاً.", "err");
      go2.disabled = true; log.replaceChildren();
      try { say("جارٍ الاستيراد..."); await runImport(JSON.parse(await file.files[0].text()), say); toast("تم الاستيراد.", "ok"); }
      catch (e) { console.error(e); say("توقف الاستيراد: " + msgOf(e)); toast("فشل الاستيراد.", "err"); }
      go2.disabled = false;
    };
    A.mount("view", h("div", { class: "head" }, h("h1", {}, "استيراد محتوى")),
      h("div", { class: "card" }, h("p", { class: "sub" }, "اختر ملف JSON يحتوي كورسات ووحدات ودروساً لمسار موجود. يمكن إعادة استيراد نفس الملف بأمان، لكن الدروس التي لها نفس الرابط (slug) سيُستبدل محتواها."),
        h("p", {}, file), h("div", { class: "tools2" }, go2)),
      h("h2", { class: "sec" }, "النتيجة"), log);
  }


  /* ---------- users (needs the admin-users Edge Function) ---------- */
  const FN_USERS = "dynamic-api"; // slug of the deployed Edge Function (see supabase/functions/admin-users/index.ts)
  const UROLE = { student: "طالب", instructor: "مدرّس", admin: "مسؤول", super_admin: "مسؤول أعلى" };
  // Calls the Edge Function directly so the real HTTP status and server message are shown.
  async function callUsers(body) {
    const cfg = window.APP_CONFIG || {};
    const sess = await sb.auth.getSession();
    const token = sess.data && sess.data.session ? sess.data.session.access_token : "";
    if (!token) throw new Error("انتهت الجلسة، سجّل الدخول من جديد");
    let r;
    try {
      r = await fetch(cfg.SUPABASE_URL + "/functions/v1/" + FN_USERS, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": cfg.SUPABASE_ANON_KEY, "Authorization": "Bearer " + token },
        body: JSON.stringify(body)
      });
    } catch (e) {
      throw new Error("تعذر الوصول للدالة (الشبكة أو الرابط): " + e.message);
    }
    const text = await r.text();
    let j = {};
    try { j = JSON.parse(text); } catch (e) { /* not JSON */ }
    if (!r.ok) throw new Error((j.error || text.slice(0, 200) || "خطأ") + " [HTTP " + r.status + "]");
    return j;
  }
  async function usersView() {
    A.msg("view", "loading");
    let users;
    try { users = (await callUsers({ action: "list" })).users; }
    catch (e) {
      return A.mount("view", h("div", { class: "head" }, h("h1", {}, "المستخدمون")),
        h("div", { class: "empty" }, "تعذر تحميل المستخدمين: " + e.message + " — تأكد أن الدالة «" + FN_USERS + "» منشورة في Supabase."));
    }
    const isSuper = S.me.role === "super_admin";
    const q = h("input", { type: "search", class: "b", placeholder: "ابحث بالاسم أو البريد", "aria-label": "بحث" });
    const list = h("div", { class: "rows" }), cnt = h("span", { class: "cnt" });
    const act = async (fn, okMsg) => { try { await fn(); if (okMsg) toast(okMsg, "ok"); } catch (e) { fail(e); } usersView(); };
    function row(u) {
      const self = u.id === S.me.id, high = ["admin", "super_admin"].includes(u.role), can = !self && (isSuper || !high);
      const roles = isSuper ? Object.keys(UROLE) : ["student", "instructor"];
      if (!roles.includes(u.role)) roles.push(u.role);
      const sel = h("select", { class: "b", "aria-label": "الدور" }, roles.map(r => h("option", { value: r }, UROLE[r])));
      sel.value = u.role; sel.disabled = !can;
      sel.onchange = () => act(() => callUsers({ action: "update", id: u.id, role: sel.value }), "تم تغيير الدور.");
      const tag = h("button", { type: "button", class: "tag " + (u.is_active ? "on" : "off") }, u.is_active ? "نشط" : "معطّل");
      tag.disabled = !can; tag.onclick = () => act(() => callUsers({ action: "update", id: u.id, is_active: !u.is_active }));
      const pw = h("button", { type: "button", class: "b sm" }, "كلمة مرور");
      pw.disabled = !can;
      pw.onclick = () => { const v = prompt("كلمة المرور الجديدة لـ " + u.email + " (8 أحرف على الأقل):"); if (v) act(() => callUsers({ action: "set_password", id: u.id, password: v }), "تم تغيير كلمة المرور."); };
      const del = h("button", { type: "button", class: "b sm danger" }, "حذف");
      del.disabled = !can;
      del.onclick = () => { if (confirm("حذف الحساب " + u.email + " نهائياً مع بياناته؟")) act(() => callUsers({ action: "delete", id: u.id }), "تم حذف الحساب."); };
      return h("div", { class: "rw" }, h("div", { class: "tx" }, h("div", { class: "tt" }, (u.full_name || "—") + (self ? " (أنت)" : "")),
        h("div", { class: "sb", style: "direction:ltr;text-align:start" }, u.email + (u.confirmed ? "" : " · غير مفعّل"))), sel, tag, h("div", { class: "acts" }, pw, del));
    }
    function draw() {
      const k = q.value.trim().toLowerCase();
      const shown = users.filter(u => !k || (u.email + " " + (u.full_name || "")).toLowerCase().includes(k));
      cnt.textContent = shown.length + " حساب";
      list.replaceChildren(...(shown.length ? shown.map(row) : [h("div", { class: "empty" }, "لا توجد نتائج.")]));
    }
    q.oninput = draw;
    const add = h("button", { class: "b pri", type: "button" }, "+ مستخدم جديد");
    add.onclick = () => addUser(isSuper);
    A.mount("view", h("div", { class: "head" }, h("h1", {}, "المستخدمون", cnt), h("div", { class: "tools2" }, q, add)), list);
    draw();
  }
  function addUser(isSuper) {
    const dlg = $("dlg"), f = {};
    const field = (k, label, type, extra) => { f[k] = h("input", Object.assign({ type: type, autocomplete: "off" }, extra || {})); return h("div", { class: "f" }, h("label", {}, label), f[k]); };
    f.role = h("select", {}, (isSuper ? ["student", "instructor", "admin", "super_admin"] : ["student", "instructor"]).map(r => h("option", { value: r }, UROLE[r])));
    const body = h("div", { class: "grid2" }, field("full_name", "الاسم", "text"), field("email", "البريد الإلكتروني", "email", { class: "ltr" }),
      field("password", "كلمة المرور (8 أحرف على الأقل)", "password", { class: "ltr" }), h("div", { class: "f" }, h("label", {}, "الدور"), f.role));
    const save = h("button", { class: "b pri", type: "button" }, "إضافة"), cancel = h("button", { class: "b", type: "button" }, "إلغاء");
    cancel.onclick = () => dlg.close();
    save.onclick = async () => {
      if (!f.email.value.trim() || f.password.value.length < 8) return toast("أدخل بريداً صحيحاً وكلمة مرور 8 أحرف على الأقل.", "err");
      save.disabled = true;
      try { await callUsers({ action: "create", email: f.email.value.trim(), password: f.password.value, full_name: f.full_name.value.trim(), role: f.role.value }); toast("تمت إضافة المستخدم.", "ok"); dlg.close(); usersView(); }
      catch (e) { fail(e); }
      save.disabled = false;
    };
    dlg.replaceChildren(h("div", { class: "dh" }, h("h2", {}, "مستخدم جديد")), h("div", { class: "db f" }, body), h("div", { class: "df" }, cancel, save));
    dlg.showModal();
  }
  /* ---------- boot ---------- */
  function crash(msg) { const g = $("gate"); if (g) { g.hidden = false; g.textContent = "Error: " + msg; } const a = $("app"); if (a) a.hidden = true; }
  window.addEventListener("error", e => crash(e.message));
  window.addEventListener("unhandledrejection", e => crash((e.reason && e.reason.message) || String(e.reason)));
  document.addEventListener("DOMContentLoaded", async () => {
    const gate = $("gate");
    if (!window.App) { gate.textContent = "Error: content.js did not load"; return; }
    if (!window.sb) { gate.textContent = "Supabase غير مربوط. راجع config/config.js"; return; }
    // Check access here and explain the reason on screen instead of redirecting silently.
    const stop = (msg, linkHref, linkText) => {
      gate.hidden = false; $("app").hidden = true;
      gate.replaceChildren(h("div", { style: "text-align:center;padding:0 20px;line-height:2" }, h("div", {}, msg),
        h("a", { class: "b", href: linkHref, style: "margin-top:10px" }, linkText)));
    };
    const sess = await sb.auth.getSession();
    if (!sess.data.session) return stop("لم تسجّل الدخول بعد.", "/login", "تسجيل الدخول");
    const email = sess.data.session.user.email;
    const pr = await sb.from("profiles").select("id,full_name,role,is_active").eq("id", sess.data.session.user.id).maybeSingle();
    if (pr.error) return stop("تعذرت قراءة حسابك: " + pr.error.message, "/", "الرئيسية");
    if (!pr.data) return stop("لا يوجد ملف شخصي للحساب " + email, "/", "الرئيسية");
    if (!pr.data.is_active) return stop("الحساب " + email + " معطّل.", "/", "الرئيسية");
    if (!["instructor", "admin", "super_admin"].includes(pr.data.role)) return stop("الحساب " + email + " دوره «" + pr.data.role + "» وليس مسؤولاً. سجّل الدخول بحساب المسؤول.", "/login", "تسجيل الدخول بحساب آخر");
    const me = Object.assign({ email: email }, pr.data);
    S.me = me; gate.hidden = true; $("app").hidden = false;
    const w = $("who"); w.textContent = (me.full_name || me.email) + " · " + (ROLE[me.role] || ""); w.style.display = "inline";
    $("out").onclick = async () => { await sb.auth.signOut(); location.href = "/login"; };
    const th = $("theme"), setT = t => { document.documentElement.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {} th.textContent = t === "dark" ? "☀" : "☾"; };
    setT(document.documentElement.dataset.theme || "dark"); th.onclick = () => setT(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    go("overview");
  });
})();