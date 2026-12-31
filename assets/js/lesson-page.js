/* AI البطانة - lesson-page.js : lesson page (Markdown is sanitized before display) */
(function () {
  const A = window.App, h = A && A.h;
  const ord = (a, b) => a.sort_order - b.sort_order;
  function markdown(src) {
    const box = h("div", { class: "prose" });
    box.innerHTML = A.md(src);
    return box;
  }
  async function load() {
    A.msg("lesson", "loading");
    if (!window.sb) return A.msg("lesson", "cfg");
    const slug = A.param("l");
    if (!slug) return A.msg("lesson", "nf");
    const { data: l, error } = await sb.from("lessons")
      .select("*,course_modules(title_ar,title_en,course_id,courses(slug,title_ar,title_en))").eq("slug", slug).maybeSingle();
    if (error) { console.error(error); return A.msg("lesson", "err"); }
    if (!l) return A.msg("lesson", "nf");
    const [{ data: mods }, { data: res }] = await Promise.all([
      sb.from("course_modules").select("sort_order,lessons(slug,title_ar,title_en,sort_order)").eq("course_id", l.course_modules.course_id),
      sb.from("lesson_resources").select("title,url,kind,sort_order").eq("lesson_id", l.id).order("sort_order")
    ]);
    const flat = (mods || []).slice().sort(ord).flatMap(m => (m.lessons || []).slice().sort(ord));
    const i = flat.findIndex(x => x.slug === l.slug), prev = flat[i - 1], next = flat[i + 1];
    const course = l.course_modules.courses, embed = l.video_url && A.youtube(l.video_url);
    A.onLang(() => {
      document.title = A.pick(l, "title") + " | AI البطانة";
      const nav = (x, key, cls) => x ? h("a", { class: "btn " + cls, href: "lesson?l=" + encodeURIComponent(x.slug) }, A.t(key) + ": " + A.pick(x, "title")) : null;
      A.mount("lesson",
        h("a", { class: "crumb", href: "course-details?c=" + encodeURIComponent(course.slug) }, "← " + A.t("back") + ": " + A.pick(course, "title")),
        h("p", { class: "note" }, A.pick(l.course_modules, "title")),
        h("h1", {}, A.pick(l, "title")),
        embed && h("div", { class: "video" }, h("iframe", { src: embed, title: A.pick(l, "title"), allowfullscreen: "", loading: "lazy", referrerpolicy: "strict-origin-when-cross-origin" })),
        l.video_url && !embed && h("a", { class: "btn", href: l.video_url, target: "_blank", rel: "noopener noreferrer" }, A.t("watch")),
        markdown(l["content_" + A.lang()] || l.content_ar),
        res && res.length ? h("section", { class: "card" }, h("h2", {}, A.t("res")),
          h("ul", {}, res.map(r => /^https?:\/\//i.test(r.url) && h("li", {}, h("a", { href: r.url, target: "_blank", rel: "noopener noreferrer" }, r.title))))) : null,
        h("div", { class: "pn" }, nav(prev, "prev", ""), nav(next, "next", "main")));
    });
  }
  function show(msg) { const m = document.getElementById("lesson"); if (m) m.textContent = "Error: " + msg; }
  window.addEventListener("error", e => show(e.message));
  document.addEventListener("DOMContentLoaded", () => {
    if (!window.App) return show("content.js did not load (check assets/js/content.js)");
    load().catch(e => { console.error(e); show((e && e.message) || e); });
  });
})();
