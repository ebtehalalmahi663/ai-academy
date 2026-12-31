/* AI البطانة - content.js v3 : shared helpers for content pages (window.App) */
(function () {
  const D = {
    ar: { loading: "جارٍ التحميل...", soon: "المحتوى قادم قريباً.", err: "تعذر تحميل المحتوى. حاول لاحقاً.", nf: "لم نجد هذه الصفحة.", cfg: "Supabase غير مربوط بعد.",
      courses: "كورسات", lessons: "دروس", min: "دقيقة", hrs: "ساعة", prereq: "يتطلب أولاً:", prev: "الدرس السابق", next: "الدرس التالي",
      res: "مصادر إضافية", back: "العودة للكورس", paths: "المسارات", open: "افتح الكورس", watch: "فتح الفيديو",
      lvl: { beginner: "مبتدئ", intermediate: "متوسط", advanced: "متقدم", expert: "خبير" } },
    en: { loading: "Loading...", soon: "Content coming soon.", err: "Could not load the content. Try again later.", nf: "We could not find this page.", cfg: "Supabase is not connected yet.",
      courses: "courses", lessons: "lessons", min: "min", hrs: "h", prereq: "Requires first:", prev: "Previous lesson", next: "Next lesson",
      res: "Further resources", back: "Back to course", paths: "Paths", open: "Open course", watch: "Open video",
      lvl: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", expert: "Expert" } }
  };

  /* Built-in safe Markdown renderer: everything is escaped, only a small whitelist of tags is produced. */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function inline(s) {
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, (m, t, u) => '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + t + "</a>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => "<code>" + esc(codes[i]) + "</code>");
  }
  function md(src) {
    const det = [];
    src = String(src || "").replace(/\r/g, "").replace(/<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g, (m, a, b) => {
      det.push("<details><summary>" + inline(a.trim()) + "</summary><p>" + inline(b.trim()) + "</p></details>"); return "\u0001" + (det.length - 1) + "\u0001"; });
    const L = src.split("\n"), out = [], LI = /^\s*([-*]|\d+\.)\s+/; let i = 0;
    const cells = r => r.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
    const isTbl = (l, n) => /\|/.test(l) && n != null && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(n);
    while (i < L.length) {
      const raw = L[i], l = raw.replace(/^\s+/, ""); let m;
      if (/^```/.test(l)) { const lang = l.slice(3).trim().replace(/[^\w-]/g, ""), ind = raw.length - l.length, codeLines = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) codeLines.push(L[i++].replace(new RegExp("^ {0," + ind + "}"), "")); i++;
        out.push("<pre><code" + (lang ? ' class="language-' + lang + '"' : "") + ">" + esc(codeLines.join("\n")) + "</code></pre>"); continue; }
      if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { out.push("<h" + m[1].length + ">" + inline(m[2]) + "</h" + m[1].length + ">"); i++; continue; }
      if (isTbl(l, L[i + 1] == null ? null : L[i + 1].replace(/^\s+/, ""))) { const hd = cells(l), rows = []; i += 2; while (i < L.length && L[i].trim() && /\|/.test(L[i])) rows.push(cells(L[i++]));
        out.push("<table><thead><tr>" + hd.map(c => "<th>" + inline(c) + "</th>").join("") + "</tr></thead><tbody>" + rows.map(r => "<tr>" + r.map(c => "<td>" + inline(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table>"); continue; }
      if (LI.test(l)) { const ord = /^\s*\d+\./.test(l), items = []; while (i < L.length && LI.test(L[i])) items.push(L[i++].replace(LI, ""));
        out.push((ord ? "<ol>" : "<ul>") + items.map(t => "<li>" + inline(t) + "</li>").join("") + (ord ? "</ol>" : "</ul>")); continue; }
      if (/^>\s?/.test(l)) { const quoteLines = []; while (i < L.length && /^\s*>\s?/.test(L[i])) quoteLines.push(L[i++].replace(/^\s*>\s?/, "")); out.push("<blockquote>" + inline(quoteLines.join(" ")) + "</blockquote>"); continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { out.push("<hr>"); i++; continue; }
      if (!l.trim()) { i++; continue; }
      const paraLines = []; while (i < L.length && L[i].trim() && !/^\s*(```|#{1,4}\s|>\s?)/.test(L[i]) && !LI.test(L[i])) paraLines.push(L[i++].trim());
      out.push("<p>" + inline(paraLines.join(" ")) + "</p>");
    }
    return out.join("\n").replace(/\u0001(\d+)\u0001/g, (m, n) => det[n]);
  }
  const lang = () => (document.documentElement.lang === "en" ? "en" : "ar");
  const App = {
    md,
    lang,
    t: k => D[lang()][k],
    lvl: l => D[lang()].lvl[l] || l,
    pick: (r, f) => r[f + "_" + lang()] || r[f + "_ar"] || "",
    param: n => new URLSearchParams(location.search).get(n),
    // Safe element builder: text is always inserted as text, never as HTML.
    h(tag, attrs, ...kids) {
      const e = document.createElement(tag);
      for (const k in attrs || {}) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
      kids.flat().forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
      return e;
    },
    mount(id, ...nodes) { const el = document.getElementById(id); el.replaceChildren(...nodes.flat().filter(n => n != null && n !== false)); },
    msg(id, key) { App.mount(id, App.h("p", { class: "sub" }, App.t(key))); },
    onLang(fn) { fn(); new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); },
    youtube(url) {
      try {
        const u = new URL(url), host = u.hostname.replace(/^www\./, "");
        let id = null;
        if (host === "youtu.be") id = u.pathname.slice(1);
        else if (host === "youtube.com" || host === "youtube-nocookie.com") id = u.searchParams.get("v") || (u.pathname.startsWith("/embed/") ? u.pathname.split("/")[2] : null);
        return id && /^[\w-]{6,20}$/.test(id) ? "https://www.youtube-nocookie.com/embed/" + id : null;
      } catch (e) { return null; }
    }
  };
  window.App = App;
})();
