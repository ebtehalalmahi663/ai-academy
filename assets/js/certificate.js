/* AI ACADEMY - certificate.js v2 : certificate design (bilingual, logo, serial, QR, signatures) */
(function () {
  const A = window.App, h = A && A.h, $ = id => document.getElementById(id);

  // Logo: uses assets/images/logo.png if uploaded; otherwise a gold circle with "AI".
  function medal() {
    const img = h("img", { class: "medal", src: "assets/images/logo.png", alt: "شعار" });
    img.onerror = () => img.replaceWith(h("div", { class: "medal fallback" }, "AI"));
    return img;
  }

  function build(c) {
    const verifyUrl = location.origin + "/certificate?n=" + encodeURIComponent(c.number);
    const qr = "https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=" + encodeURIComponent(verifyUrl);
    const date = new Date(c.issued_at).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });
    const print = h("button", { class: "btn main", type: "button" }, "طباعة / حفظ PDF");
    print.onclick = () => window.print();

    return [
      h("div", { class: "cert" },
        h("span", { class: "corner tl" }), h("span", { class: "corner tr" }),
        h("span", { class: "corner bl" }), h("span", { class: "corner br" }),
        h("div", { class: "head" }, medal(),
          h("div", {}, h("div", { class: "brand" }, h("b", {}, "AI البطانة"), h("small", {}, "AI ALBATANA ACADEMY")),
            h("div", { class: "serial" }, "Serial No: " + c.number)),
          medal()),
        h("div", { class: "titles" }, h("span", { class: "en" }, "Certificate"), h("span", { class: "ar" }, "شهادة")),
        h("p", { class: "line" }, "This is to certify that"),
        h("p", { class: "line ar" }, "يشهد بأن"),
        h("div", { class: "name" }, c.full_name),
        h("p", { class: "line" }, "Has successfully passed the final examination of the path"),
        h("p", { class: "line ar" }, "قد اجتاز الامتحان النهائي لمسار"),
        h("p", { class: "course" }, c.path_title_ar + (c.path_title_en ? "  |  " + c.path_title_en : "")),
        h("p", { class: "score" }, "بنتيجة " + c.score + "%  ·  Score: " + c.score + "%"),
        h("div", { class: "foot" },
          h("div", { class: "sig" }, h("div", { class: "line2" }), "مدير الأكاديمية", h("br"), "Academy Director"),
          h("div", {}, h("div", { class: "date" }, date), h("div", { class: "date", style: "direction:ltr" }, "Date issued")),
          h("div", { class: "sig" }, h("div", { class: "line2" }), "المشرف على الامتحانات", h("br"), "Exams Supervisor")),
        h("div", { class: "foot", style: "justify-content:center;margin-top:18px" }, (() => { const i = h("img", { class: "qr", src: qr, alt: "QR" }); return i; })())
      ),
      h("p", { class: "verify" }, "للتحقق من صحة الشهادة امسح الرمز أو استخدم الرقم: " + c.number),
      h("div", { class: "actions" }, print)
    ];
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const box = $("cert");
    const n = new URLSearchParams(location.search).get("n");
    if (!window.sb) { box.textContent = "Supabase غير مربوط."; return; }
    if (!n) { box.textContent = "رقم الشهادة غير موجود. استخدم الرابط الكامل للشهادة."; return; }
    const { data: c, error } = await sb.from("certificates").select("*").eq("number", n).maybeSingle();
    if (error || !c) { box.replaceChildren(h("h2", {}, "الشهادة غير موجودة"), h("p", { class: "sub" }, "رقم الشهادة غير صحيح.")); return; }
    box.replaceChildren(...build(c));
    document.title = "شهادة " + c.full_name + " | AI البطانة";
  });
})();
