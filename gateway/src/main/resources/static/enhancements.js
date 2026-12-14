(function () {
  const requiredLabels = ["Tipo de bastidor", "Caras del banner", "Sujeción", "Material gráfico", "Instalación"];
  let lastFocused = null;

  function fire(el) {
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function enhanceNumbers(root) {
    root.querySelectorAll('input[type="number"]').forEach((input) => {
      const label = input.closest("label");
      if (!label || label.dataset.stepped) return;
      const text = label.childNodes[0]?.textContent?.trim() || "";
      const increment = /Ancho|Alto/i.test(text) ? 10 : 1;
      label.dataset.stepped = "true";
      label.classList.add("enhanced-number");
      const controls = document.createElement("span");
      controls.className = "input-stepper";
      controls.innerHTML = '<button type="button" aria-label="Disminuir">−</button><button type="button" aria-label="Aumentar">+</button>';
      controls.children[0].onclick = () => { input.value = Math.max(1, (+input.value || 1) - increment); fire(input); enhance(); };
      controls.children[1].onclick = () => { input.value = (+input.value || 0) + increment; fire(input); enhance(); };
      label.appendChild(controls);

      if (/Cantidad/i.test(text)) {
        const presets = document.createElement("div");
        presets.className = "qty-presets";
        [1, 2, 5, 10, 25, 50].forEach((n) => {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = n;
          if (+input.value === n) button.className = "active";
          button.onclick = () => { input.value = n; fire(input); enhance(); };
          presets.appendChild(button);
        });
        label.after(presets);
      }
    });
  }

  function openSheet(select, title) {
    lastFocused = document.activeElement;
    const bg = document.createElement("div");
    bg.className = "select-sheet-bg";
    const sheet = document.createElement("div");
    sheet.className = "select-sheet";
    sheet.innerHTML = `<h3>${title.replace("*", "").trim()}</h3>`;
    [...select.options].filter((o) => o.value).forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = select.value === option.value ? "on" : "";
      button.innerHTML = `<i></i><span>${option.textContent}</span>`;
      button.onclick = () => { select.value = option.value; fire(select); closeSheet(bg); };
      sheet.appendChild(button);
    });
    bg.onclick = (event) => { if (event.target === bg) closeSheet(bg); };
    bg.appendChild(sheet);
    document.body.appendChild(bg);
    document.body.classList.add("sheet-open");
    sheet.querySelector("button")?.focus();
  }

  function closeSheet(sheet = document.querySelector(".select-sheet-bg")) {
    if (!sheet) return;
    sheet.classList.add("is-closing");
    document.body.classList.remove("sheet-open");
    setTimeout(() => sheet.remove(), 180);
    lastFocused?.focus?.();
  }

  function enhanceSelects(root) {
    root.querySelectorAll("label select").forEach((select) => {
      const label = select.closest("label");
      const title = label.childNodes[0]?.textContent?.trim() || "";
      if (!requiredLabels.some((name) => title.includes(name)) || select.dataset.custom) return;
      select.dataset.custom = "true";
      select.style.display = "none";
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "custom-select-trigger";
      trigger.textContent = select.value || "Selecciona...";
      trigger.onclick = () => openSheet(select, title);
      select.after(trigger);
      select.addEventListener("change", () => { trigger.textContent = select.value || "Selecciona..."; });
    });
  }

  function enhance() {
    const root = document.querySelector("#qb");
    if (root) {
      enhanceNumbers(root);
      enhanceSelects(root);
    }
    enhanceProgress();
    enhanceMobileActions();
    enhanceReveals();
  }

  function enhanceProgress() {
    const steps = document.querySelector(".steps");
    if (!steps || steps.dataset.progress) return;
    const all = [...steps.querySelectorAll("li")];
    const current = Math.max(0, all.findIndex((step) => step.classList.contains("cur")));
    steps.dataset.progress = "true";
    steps.style.setProperty("--quote-progress", `${((current + 1) / all.length) * 100}%`);
    steps.setAttribute("aria-label", `Paso ${current + 1} de ${all.length}`);
  }

  function enhanceMobileActions() {
    if (document.querySelector(".mobile-actions")) return;
    const bar = document.createElement("nav");
    bar.className = "mobile-actions";
    bar.setAttribute("aria-label", "Acciones rápidas");
    [
      ["Inicio", () => window.go?.("home")],
      ["Productos", () => window.go?.("catalog")],
      ["Cotizar", () => window.quote?.()],
      ["Mi cuenta", () => window.acct?.()],
    ].forEach(([label, action]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.onclick = action;
      bar.appendChild(button);
    });
    document.body.appendChild(bar);
  }

  function enhanceReveals() {
    document.querySelectorAll(".card:not([data-reveal]), .hero > *, .herob > *").forEach((element) => {
      element.dataset.reveal = "true";
      element.classList.add("reveal-ready");
      revealObserver.observe(element);
    });
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08 });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (document.querySelector(".select-sheet-bg")) closeSheet();
    else if (document.querySelector("#modal .ov")) window.cm?.();
  });
  new MutationObserver(enhance).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", enhance);
  setTimeout(enhance, 0);
})();
