/* AI البطانة - toast.js : window.toast(message, "ok" | "err") */
(function () {
  window.toast = function (msg, type) {
    let box = document.getElementById("toasts");
    if (!box) {
      box = document.createElement("div");
      box.id = "toasts";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      document.body.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = "toast " + (type === "err" ? "err" : "ok");
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 4500);
  };
})();
