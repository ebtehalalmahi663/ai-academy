/* AI البطانة - app.js : theme + language (AR/EN) + mobile menu */
(function () {
  const T = {
    ar: {
      "nav.paths": "المسارات", "lab.title": "جرّب الكود بنفسك", "lab.text": "اكتب Python وJavaScript وHTML وشغّلها مباشرة في المتصفح، وتعرّف على أشهر أدوات الذكاء الاصطناعي.", "lab.btn": "افتح مختبر البرمجة", "lab.tools": "دليل أدوات الذكاء الاصطناعي", "nav.play": "مختبر البرمجة", "nav.tools": "أدوات الذكاء", "nav.how": "طريقة التعلم", "nav.faq": "الأسئلة", "nav.login": "دخول",
      "hero.title": "من الصفر إلى مهندس ذكاء اصطناعي",
      "hero.text": "تبدأ بأساسيات الذكاء الاصطناعي وPython، وتنتهي ببناء وكلاء أذكياء ومنتجات حقيقية، بدروس مكتوبة وتطبيقات ومشاريع واختبارات.",
      "blurb.title": "لا تحتاج خبرة سابقة", "blurb.text": "نبدأ بسؤال بسيط: ما هو الذكاء الاصطناعي؟ ونمشي معك خطوة بخطوة حتى تبني وكيلاً ذكياً خاصاً بك.", "hero.start": "ابدأ التعلم", "hero.explore": "استكشف المسارات",
      "r1": "أساس الذكاء الاصطناعي", "r2": "Python والرياضيات", "r3": "تعلم الآلة والتعلم العميق", "r4": "النماذج اللغوية وRAG", "r5": "بناء AI Agents",
      "paths.title": "12 مساراً تأخذك خطوة بخطوة", "paths.sub": "اختر مسارك وابدأ التعلم خطوة بخطوة",
      "lvl.b": "مبتدئ", "lvl.i": "متوسط", "lvl.a": "متقدم",
      "p1": "مدخل إلى الذكاء الاصطناعي", "p2": "Python للذكاء الاصطناعي", "p3": "رياضيات الذكاء الاصطناعي", "p4": "تعلم الآلة", "p5": "التعلم العميق", "p6": "الذكاء التوليدي والنماذج اللغوية",
      "p7": "أنظمة RAG وقواعد المعرفة", "p8": "هندسة AI Agents", "p9": "أتمتة الذكاء الاصطناعي", "p10": "الرؤية الحاسوبية", "p11": "الذكاء متعدد الوسائط", "p12": "هندسة ونشر أنظمة الذكاء الاصطناعي",
      "how.title": "كيف تتعلم هنا", "how.sub": "رحلة واحدة واضحة من أول درس إلى مشروع التخرج.",
      "h1": "اختبار تحديد المستوى ثم خطة تعلم مناسبة لك.", "h2": "دروس مكتوبة مع أكواد وأمثلة وتمارين عملية.", "h3": "مدرس ذكي يشرح لك ويصحح أخطاءك أثناء الدرس.",
      "h4": "اختبارات ومشاريع تفتح لك المستوى التالي.", "h5": "مختبر لبناء أول AI Agent، ثم شهادة ومعرض أعمال.",
      "faq.title": "أسئلة شائعة",
      "q1": "هل أحتاج خبرة سابقة؟", "a1": "لا. المسار الأول والثاني يبدآن من الصفر تماماً.",
      "q2": "هل المدرس الذكي يعمل دائماً؟", "a2": "يعمل بعد ربط مفتاح Groq من لوحة الإدارة. بقية الأكاديمية تعمل بدونه.",
      "q3": "كيف أحصل على شهادة؟", "a3": "بعد إكمال المسار واجتياز اختباره النهائي، تصدر لك شهادة برقم فريد ورابط تحقق.",
      "foot": "AI البطانة. من الصفر إلى مهندس ذكاء اصطناعي."
    },
    en: {
      "nav.paths": "Paths", "lab.title": "Try code yourself", "lab.text": "Write and run Python, JavaScript and HTML right in your browser, and explore popular AI tools.", "lab.btn": "Open the Code Lab", "lab.tools": "AI Tools Directory", "nav.play": "Code Lab", "nav.tools": "AI Tools", "nav.how": "How it works", "nav.faq": "FAQ", "nav.login": "Log in",
      "hero.title": "From zero to AI engineer",
      "hero.text": "Start with AI basics and Python, finish by building real agents and products, with written lessons, hands-on practice, projects and quizzes.",
      "blurb.title": "No prior experience needed", "blurb.text": "We start with a simple question: what is AI? Then walk with you step by step until you build your own intelligent agent.", "hero.start": "Start learning", "hero.explore": "Explore paths",
      "r1": "AI foundations", "r2": "Python and math", "r3": "Machine and deep learning", "r4": "LLMs and RAG", "r5": "Building AI agents",
      "paths.title": "12 paths, one step at a time", "paths.sub": "Pick your path and learn one step at a time",
      "lvl.b": "Beginner", "lvl.i": "Intermediate", "lvl.a": "Advanced",
      "p1": "Introduction to AI", "p2": "Python for AI", "p3": "Mathematics for AI", "p4": "Machine Learning", "p5": "Deep Learning", "p6": "Generative AI and LLMs",
      "p7": "RAG Systems and Knowledge Bases", "p8": "AI Agents Engineering", "p9": "AI Automation", "p10": "Computer Vision", "p11": "Multimodal AI", "p12": "Advanced AI Engineering and Deployment",
      "how.title": "How you learn here", "how.sub": "One clear journey from the first lesson to your graduation project.",
      "h1": "A placement quiz, then a learning plan built for you.", "h2": "Written lessons with code, examples and exercises.", "h3": "An AI tutor that explains and fixes your mistakes as you study.",
      "h4": "Quizzes and projects unlock the next level.", "h5": "A lab to build your first AI agent, then a certificate and portfolio.",
      "faq.title": "Frequently asked questions",
      "q1": "Do I need prior experience?", "a1": "No. Paths one and two start from absolute zero.",
      "q2": "Does the AI tutor always work?", "a2": "It works once a Groq key is connected from the admin panel. The rest of the academy works without it.",
      "q3": "How do I get a certificate?", "a3": "Finish a path and pass its final quiz. You get a certificate with a unique number and a verification link.",
      "foot": "AI البطانة. From zero to AI engineer."
    }
  };
  const root = document.documentElement;
  const store = {
    get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  function applyLang(l) {
    root.lang = l; root.dir = l === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const v = T[l][el.dataset.i18n]; if (v) el.textContent = v;
    });
    const b = document.getElementById("lang"); if (b) b.textContent = l === "ar" ? "EN" : "عربي";
    store.set("lang", l);
  }
  function applyTheme(t) {
    root.dataset.theme = t; store.set("theme", t);
    const b = document.getElementById("theme"); if (b) b.textContent = t === "dark" ? "☀" : "☾";
  }
  document.addEventListener("DOMContentLoaded", () => {
    applyLang(store.get("lang", "ar"));
    applyTheme(store.get("theme", "dark"));
    document.getElementById("lang").onclick = () => applyLang(root.lang === "ar" ? "en" : "ar");
    document.getElementById("theme").onclick = () => applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
    const m = document.getElementById("menu"), n = document.querySelector("nav");
    m.onclick = () => { const o = n.classList.toggle("open"); m.setAttribute("aria-expanded", o); };
    n.querySelectorAll("a").forEach(a => a.addEventListener("click", () => n.classList.remove("open")));
  });
})();
