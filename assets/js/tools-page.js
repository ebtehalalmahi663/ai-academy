/* AI البطانة - tools-page.js v2 : simple AI tools list (data is inside this file) */
(function () {
  const $ = id => document.getElementById(id);
  const CATS = {"chatbots": ["روبوتات المحادثة", "AI Chatbots"], "coding": ["أدوات البرمجة", "Coding Tools"], "image": ["توليد الصور", "Image Generation"], "automation": ["الأتمتة", "Automation"], "research": ["البحث", "Research"], "frameworks": ["أطر التطوير", "Frameworks"], "models": ["النماذج", "Models"]};
  const TOOLS = [
 {
  "c": "chatbots",
  "n": "ChatGPT",
  "u": "https://chatgpt.com",
  "a": "مساعد محادثة من OpenAI يجيب عن الأسئلة ويكتب ويحلل ويساعد في البرمجة.",
  "e": "A chat assistant from OpenAI that answers questions, writes, analyzes and helps with coding.",
  "k": [
   "الكتابة والتلخيص والترجمة",
   "شرح المفاهيم وتبسيطها",
   "مساعدة في البرمجة وتحليل الملفات"
  ]
 },
 {
  "c": "chatbots",
  "n": "Claude",
  "u": "https://claude.ai",
  "a": "مساعد ذكاء اصطناعي من Anthropic للمحادثة والكتابة والتحليل والبرمجة.",
  "e": "An AI assistant from Anthropic for conversation, writing, analysis and coding.",
  "k": [
   "تحليل وتلخيص مستندات طويلة",
   "الكتابة والتحرير",
   "مساعدة في كتابة الكود ومراجعته"
  ]
 },
 {
  "c": "chatbots",
  "n": "Google Gemini",
  "u": "https://gemini.google.com",
  "a": "مساعد ذكاء اصطناعي من Google للمحادثة والبحث والعمل مع خدماتها.",
  "e": "Google's AI assistant for conversation, search and working with Google services.",
  "k": [
   "الإجابة عن الأسئلة وتلخيص المحتوى",
   "العمل مع صور ونصوص حسب الإصدار",
   "المساعدة داخل خدمات Google"
  ]
 },
 {
  "c": "coding",
  "n": "GitHub Copilot",
  "u": "https://github.com/features/copilot",
  "a": "مساعد برمجة من GitHub يقترح الكود داخل المحرر ويجيب عن أسئلة تخص مشروعك.",
  "e": "A GitHub coding assistant that suggests code in your editor and answers questions about your project.",
  "k": [
   "إكمال الكود أثناء الكتابة",
   "شرح كود غير مألوف",
   "كتابة اختبارات وتوثيق"
  ]
 },
 {
  "c": "coding",
  "n": "Cursor",
  "u": "https://cursor.com",
  "a": "محرر كود مبني حول الذكاء الاصطناعي، يتيح التعديل والشرح عبر المحادثة داخل المشروع.",
  "e": "A code editor built around AI, letting you edit and explain code through chat inside your project.",
  "k": [
   "تعديل الكود بأوامر نصية",
   "فهم مشروع كبير بسرعة",
   "إصلاح الأخطاء واقتراح التحسينات"
  ]
 },
 {
  "c": "image",
  "n": "Midjourney",
  "u": "https://midjourney.com",
  "a": "أداة لتوليد صور فنية من وصف نصي.",
  "e": "A tool that generates artistic images from text descriptions.",
  "k": [
   "تصميم أفكار بصرية وشعارات أولية",
   "إنشاء صور للعروض والمدونات",
   "استكشاف أنماط فنية"
  ]
 },
 {
  "c": "image",
  "n": "Stable Diffusion",
  "u": "https://stability.ai",
  "a": "عائلة نماذج مفتوحة لتوليد الصور من النص، ويمكن تشغيل بعضها محلياً على جهازك.",
  "e": "A family of open models for text-to-image generation, some of which can run locally on your machine.",
  "k": [
   "توليد وتعديل الصور",
   "التجارب والتعلّم عن نماذج الانتشار",
   "بناء أدوات صور خاصة بك"
  ]
 },
 {
  "c": "automation",
  "n": "n8n",
  "u": "https://n8n.io",
  "a": "منصة أتمتة بصرية تربط التطبيقات والخدمات في سير عمل، وتدعم دمج نماذج الذكاء الاصطناعي.",
  "e": "A visual automation platform that connects apps and services into workflows, with support for AI models.",
  "k": [
   "أتمتة البريد وخدمة العملاء",
   "ربط الخدمات عبر Webhooks وواجهات API",
   "بناء سير عمل ذكي بنماذج لغوية"
  ]
 },
 {
  "c": "research",
  "n": "Perplexity",
  "u": "https://perplexity.ai",
  "a": "محرك بحث بمحادثة يعطي إجابات مرفقة بمصادر يمكنك فتحها.",
  "e": "A conversational search engine that gives answers with sources you can open.",
  "k": [
   "بحث سريع حول موضوع جديد",
   "جمع مصادر أولية لمقال",
   "مقارنة معلومات من عدة مواقع"
  ]
 },
 {
  "c": "frameworks",
  "n": "LangChain",
  "u": "https://langchain.com",
  "a": "إطار برمجي لبناء تطبيقات النماذج اللغوية: سلاسل وأدوات وذاكرة ووكلاء.",
  "e": "A framework for building LLM applications: chains, tools, memory and agents.",
  "k": [
   "بناء تطبيقات محادثة بسياق",
   "ربط النموذج بأدوات ومصادر بيانات",
   "بناء وكلاء وسير عمل"
  ]
 },
 {
  "c": "models",
  "n": "Hugging Face",
  "u": "https://huggingface.co",
  "a": "منصة تستضيف نماذج ومجموعات بيانات ومكتبات مفتوحة، وتُعد مركزاً لمجتمع تعلّم الآلة.",
  "e": "A platform hosting open models, datasets and libraries, and a hub for the machine learning community.",
  "k": [
   "تنزيل نماذج جاهزة وتجربتها",
   "الوصول إلى مجموعات بيانات",
   "مشاركة نماذجك ومشاريعك"
  ]
 },
 {
  "c": "models",
  "n": "Ollama",
  "u": "https://ollama.com",
  "a": "أداة لتشغيل نماذج لغوية مفتوحة على جهازك بأوامر بسيطة.",
  "e": "A tool for running open language models on your own machine with simple commands.",
  "k": [
   "تشغيل نماذج محلياً دون إرسال بياناتك",
   "تجربة نماذج مفتوحة مختلفة",
   "بناء تطبيقات تعتمد على نموذج محلي"
  ]
 }
];
  const D = {
    ar: { title: "أدوات الذكاء الاصطناعي", visit: "زيارة الموقع ↗", uses: "تفيدك في: ", note: "تتغير الأدوات بسرعة (الميزات والأسعار والتراخيص). هذه ملخصات عامة (آخر مراجعة: 2026-06)، فراجع الموقع الرسمي قبل الاعتماد على أي تفصيل." },
    en: { title: "AI Tools", visit: "Visit site ↗", uses: "Good for: ", note: "Tools change fast (features, pricing, licenses). These are general summaries (last reviewed: 2026-06), so check the official site before relying on any detail." }
  };
  const lang = () => (document.documentElement.lang === "en" ? "en" : "ar");
  const t = k => D[lang()][k];
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    kids.flat().forEach(c => { if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c))); });
    return e;
  }
  function render() {
    const en = lang() === "en", root = $("list"), nodes = [];
    Object.keys(CATS).forEach(c => {
      const items = TOOLS.filter(x => x.c === c);
      if (!items.length) return;
      nodes.push(el("h2", { style: "margin-top:28px" }, CATS[c][en ? 1 : 0]));
      nodes.push(el("div", { class: "grid" }, items.map(x => el("div", { class: "card" },
        el("h3", {}, x.n), el("p", {}, en ? x.e : x.a), el("p", {}, t("uses") + x.k.join(en ? ", " : "، ")),
        el("p", {}, el("a", { class: "b pri", href: x.u, target: "_blank", rel: "noopener noreferrer" }, t("visit")))))));
    });
    root.replaceChildren(...nodes);
  }
  function text() {
    document.querySelectorAll("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); });
    render();
  }
  document.addEventListener("DOMContentLoaded", () => {
    text();
    new MutationObserver(text).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  });
})();
