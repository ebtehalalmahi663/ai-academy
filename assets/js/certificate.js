/* AI ACADEMY - certificate.js v1 : public certificate and verification page */
(function () {
  const A = window.App, h = A && A.h, $ = id => document.getElementById(id);
  document.addEventListener("DOMContentLoaded", async () => {
    const box = $("cert");
    const n = new URLSearchParams(location.search).get("n");
    if (!window.sb) { box.textContent = "Supabase غير مربوط."; return; }
    if (!n) { box.textContent = "رقم الشهادة غير موجود. استخدم الرابط الكامل للشهادة."; return; }
    const { data: c, error } = await sb.from("certificates").select("*").eq("number", n).maybeSingle();
    if (error || !c) {
      box.replaceChildren(h("h2", {}, "الشهادة غير موجودة"), h("p", { class: "sub" }, "رقم الشهادة غير صحيح."));
      return;
    }
    const date = new Date(c.issued_at).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    const print = h("button", { class: "btn main", type: "button" }, "طباعة / حفظ PDF");
    print.onclick = () => window.print();
    box.replaceChildren(h("div", { class: "cert" },
      h("p", { class: "cert-top" }, "AI ACADEMY"),
      h("p", {}, "تشهد أكاديمية AI ACADEMY بأن"),
      h("h1", { class: "cert-name" }, c.full_name),
      h("p", {}, "قد اجتاز امتحان مسار"),
      h("h2", {}, c.path_title_ar),
      h("p", { class: "note" }, "بنتيجة " + c.score + "% · بتاريخ " + date),
      h("p", { class: "note", style: "direction:ltr" }, "Certificate No: " + c.number),
      h("p", { class: "note" }, "للتحقق: هذه الصفحة نفسها بنفس الرقم.")),
      h("div", { class: "pn", style: "justify-content:center" }, print));
    document.title = "شهادة " + c.full_name + " | AI ACADEMY";
  });
})();
