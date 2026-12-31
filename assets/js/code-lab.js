/* AI البطانة - code-lab.js v3 : minimal code lab (Python via Pyodide, JavaScript, HTML) */
(function () {
  const $ = id => document.getElementById(id);
  const D = {
    ar: { title: "مختبر البرمجة", run: "▶ تشغيل", stop: "■ إيقاف", stdin: "مدخلات (سطر لكل input)", loadingPy: "جارٍ تحميل Python (أول مرة فقط)...", running: "يعمل...", done: "تم",
      timeout: "توقف التنفيذ: تجاوز 20 ثانية.", stopped: "تم الإيقاف.", empty: "(لا مخرجات)", loadFail: "تعذر تحميل أو تشغيل Python. تحقق من الإنترنت ثم حاول مرة أخرى", fallback: "تعذر تشغيل Python في الخلفية، سيعمل بالوضع المباشر (لا يمكن إيقافه)." },
    en: { title: "Code Lab", run: "▶ Run", stop: "■ Stop", stdin: "Input (one line per input call)", loadingPy: "Loading Python (first time only)...", running: "Running...", done: "Done",
      timeout: "Stopped: ran longer than 20 seconds.", stopped: "Stopped.", empty: "(no output)", loadFail: "Could not load or run Python. Check your internet and try again", fallback: "Background Python failed; running in direct mode (cannot be stopped)." }
  };
  const lang = () => (document.documentElement.lang === "en" ? "en" : "ar");
  const t = k => D[lang()][k] || k;
  function errText(e) {
    if (e == null) return "Unknown error";
    if (typeof e === "string") return e;
    if (e.message) return (e.name && e.name !== "Error" ? e.name + ": " : "") + e.message;
    try { const j = JSON.stringify(e, Object.getOwnPropertyNames(e)); if (j && j !== "{}") return j; } catch (x) {}
    return t("loadFail") + " [" + Object.prototype.toString.call(e) + (e.type ? ", " + e.type : "") + "]";
  }
  const PYBASE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
  const START = {
    python: 'print("مرحباً بالعالم")\nprint(2 + 3)\n',
    javascript: 'console.log("مرحباً بالعالم");\nconsole.log(2 + 3);\n',
    html: '<h1>مرحباً</h1>\n<button onclick="this.textContent = \'تم الضغط!\'">اضغط هنا</button>\n'
  };

  /* workers run off the page so an endless loop can be stopped */
  function pyWorkerMain() {
    const describe = e => {
      try {
        if (e && e.message) return (e.name ? e.name + ": " : "") + e.message;
        if (e && e.type) return "event: " + e.type;
        const j = JSON.stringify(e);
        if (j && j !== "{}") return j;
      } catch (x) { /* ignore */ }
      return "unknown error (" + Object.prototype.toString.call(e) + ")";
    };
    const BASES = ["https://cdn.jsdelivr.net/pyodide/v0.26.4/full/", "https://unpkg.com/pyodide@0.26.4/"];
    let py = null, lastErr = "";
    (async () => {
      for (const b of BASES) {
        try {
          importScripts(b + "pyodide.js");
          py = await loadPyodide({ indexURL: b });
          postMessage({ t: "ready" });
          return;
        } catch (e) { lastErr = describe(e) + " [" + b + "]"; }
      }
      postMessage({ t: "fatal", s: lastErr });
    })();
    onmessage = async ev => {
      const code = ev.data.code, lines = String(ev.data.stdin || "").split("\n");
      let i = 0;
      py.setStdin({ stdin: () => (i < lines.length ? lines[i++] : undefined) });
      py.setStdout({ batched: s => postMessage({ t: "out", s: s }) });
      py.setStderr({ batched: s => postMessage({ t: "out", s: s }) });
      try {
        await py.loadPackagesFromImports(code);
        const ns = py.globals.get("dict")();
        await py.runPythonAsync(code, { globals: ns });
        ns.destroy();
      } catch (e) { postMessage({ t: "err", s: describe(e) }); }
      postMessage({ t: "done" });
    };
  }
  function jsWorkerMain() {
    const fmt = x => { if (typeof x === "string") return x; try { return String(JSON.stringify(x)); } catch (e) { return String(x); } };
    const log = (...a) => postMessage({ t: "out", s: a.map(fmt).join(" ") });
    self.console = { log: log, info: log, warn: log, error: log };
    onmessage = ev => {
      try { (0, eval)(ev.data.code); } catch (e) { postMessage({ t: "err", s: String(e) }); }
      postMessage({ t: "done" });
    };
  }
  const mkWorker = fn => new Worker(URL.createObjectURL(new Blob(["(" + fn.toString() + ")()"], { type: "text/javascript" })));

  let pyW = null, pyP = null, cur = null, busy = false, useMain = false, mainPy = null;
  async function runMain(code, stdin, onOut) {
    if (!mainPy) {
      if (!window.loadPyodide) await new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = PYBASE + "pyodide.js"; sc.onload = res; sc.onerror = () => rej(new Error("Could not download pyodide.js")); document.head.append(sc); });
      mainPy = await window.loadPyodide({ indexURL: PYBASE });
    }
    const lines = String(stdin || "").split("\n"); let i = 0;
    mainPy.setStdin({ stdin: () => (i < lines.length ? lines[i++] : undefined) });
    mainPy.setStdout({ batched: x => onOut(x, false) });
    mainPy.setStderr({ batched: x => onOut(x, false) });
    try {
      await mainPy.loadPackagesFromImports(code);
      const ns = mainPy.globals.get("dict")();
      try { await mainPy.runPythonAsync(code, { globals: ns }); } finally { ns.destroy(); }
    } catch (e) { onOut(errText(e), true); }
  }
  function startPy() {
    const w = (pyW = mkWorker(pyWorkerMain));
    pyP = new Promise((res, rej) => {
      w.addEventListener("message", ev => { if (ev.data.t === "ready") res(); if (ev.data.t === "fatal") rej(new Error(ev.data.s)); });
      w.addEventListener("error", e => rej(new Error(e.message || "Worker error")));
    });
    pyP.catch(() => { if (pyW === w) { pyW = null; pyP = null; } });
  }
  function kill(w) { w.terminate(); if (w === pyW) { pyW = null; pyP = null; } }
  function exec(w, payload, onOut, ms) {
    return new Promise(resolve => {
      let over = false;
      const finish = r => { if (over) return; over = true; clearTimeout(timer); w.removeEventListener("message", h); cur = null; resolve(r); };
      const h = ev => { const d = ev.data; if (d.t === "out") onOut(d.s, false); else if (d.t === "err") onOut(d.s, true); else if (d.t === "done") finish("done"); };
      w.addEventListener("message", h);
      const timer = setTimeout(() => { kill(w); finish("timeout"); }, ms);
      cur = { stop: () => { kill(w); finish("stopped"); } };
      w.postMessage(payload);
    });
  }

  /* ---- UI ---- */
  const S = { lang: "python", code: { python: START.python, javascript: START.javascript, html: START.html } };
  let ta, out, st, stdinEl, preview, runBtn;
  function append(s, err) { const sp = document.createElement("span"); if (err) sp.className = "e"; sp.textContent = s + "\n"; out.append(sp); out.scrollTop = out.scrollHeight; }
  function setBusy(b) { busy = b; runBtn.textContent = b ? t("stop") : t("run"); }
  function view() {
    $("stdinBox").hidden = !(S.lang === "python" && /input\s*\(/.test(ta.value));
    preview.hidden = S.lang !== "html"; out.hidden = S.lang === "html";
    document.querySelectorAll("#langs button").forEach(b => b.classList.toggle("on", b.dataset.l === S.lang));
  }
  function setLang(l) { S.code[S.lang] = ta.value; S.lang = l; ta.value = S.code[l]; out.replaceChildren(); st.textContent = ""; view(); }
  function text() {
    document.querySelectorAll("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); });
    stdinEl.placeholder = t("stdin"); if (!busy) runBtn.textContent = t("run");
  }

  async function run() {
    setBusy(true); out.replaceChildren(); st.textContent = "";
    try {
      if (S.lang === "html") { preview.srcdoc = ta.value; setBusy(false); return; }
      let any = false, r = "done";
      const onOut = (x, e) => { any = true; append(x, e); }, payload = { code: ta.value, stdin: stdinEl.value };
      if (S.lang === "javascript") {
        st.textContent = t("running");
        const w = mkWorker(jsWorkerMain); r = await exec(w, payload, onOut, 20000); w.terminate();
      } else {
        if (!useMain) {
          if (!pyW) { startPy(); st.textContent = t("loadingPy"); }
          try { await pyP; } catch (e) { useMain = true; append(t("fallback") + " [" + errText(e) + "]", true); }
        }
        if (useMain) { st.textContent = t("loadingPy"); runBtn.disabled = true; await runMain(payload.code, payload.stdin, onOut); }
        else { st.textContent = t("running"); r = await exec(pyW, payload, onOut, 20000); }
      }
      if (r === "timeout") append(t("timeout"), true); else if (r === "stopped") append(t("stopped"), true); else if (!any) append(t("empty"), false);
      st.textContent = r === "done" ? t("done") : "";
    } catch (e) { append(errText(e), true); st.textContent = ""; }
    runBtn.disabled = false; setBusy(false);
  }

  document.addEventListener("DOMContentLoaded", () => {
    ta = $("code"); out = $("out"); st = $("st"); stdinEl = $("stdin"); preview = $("preview"); runBtn = $("run");
    document.querySelectorAll("#langs button").forEach(b => { b.onclick = () => { if (!busy) setLang(b.dataset.l); }; });
    runBtn.onclick = () => { if (busy) { if (cur) cur.stop(); } else run(); };
    ta.value = S.code.python; ta.addEventListener("input", view);
    ta.addEventListener("keydown", e => { if (e.key === "Tab") { e.preventDefault(); ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"); } });
    ta.addEventListener("beforeinput", e => {
      if ((e.inputType !== "insertLineBreak" && e.inputType !== "insertParagraph") || S.lang === "html") return;
      e.preventDefault();
      const v = ta.value, s = ta.selectionStart, ls = v.lastIndexOf("\n", s - 1) + 1, line = v.slice(ls, s);
      const ind = (line.match(/^\s*/) || [""])[0], extra = /[:{(\[]\s*$/.test(line) ? "    " : "";
      ta.setRangeText("\n" + ind + extra, s, ta.selectionEnd, "end");
    });
    text(); view();
    new MutationObserver(text).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  });
})();
