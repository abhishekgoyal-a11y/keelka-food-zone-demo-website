// Search, filters and section tabs for menu.html.
// Without this file the page is still the complete menu.
(() => {
  const tools = document.getElementById("menu-tools");
  const input = document.getElementById("menu-search");
  const filters = [...document.querySelectorAll("[data-filter]")];
  const count = document.getElementById("menu-count");
  const empty = document.getElementById("menu-empty");
  const scroller = document.querySelector(".menu-tabs-scroll");
  const parts = [...document.querySelectorAll(".menu-part")].map((el) => ({
    el,
    title: el.querySelector("h2").textContent,
    tab: scroller.querySelector(`[href="#${el.id}"]`),
    dishes: [...el.querySelectorAll(".dish")].map((dish) => ({
      el: dish,
      name: dish.querySelector(".dish-name"),
      label: dish.querySelector(".dish-name")?.textContent,
      text: normalize(`${el.querySelector("h2").textContent} ${dish.textContent}`),
    })),
  }));

  // Ignore accents, so names match however they are typed.
  function normalize(text) {
    return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ");
  }

  function highlight({ name, label }, words) {
    if (!name) return;
    name.textContent = label;
    if (!words.length) return;
    const plain = normalize(label);
    if (plain.length !== label.length) return;
    const hits = words
      .map((w) => [plain.indexOf(w), w.length])
      .filter(([at]) => at >= 0)
      .sort((a, b) => a[0] - b[0]);
    let end = 0;
    const nodes = [];
    for (const [at, length] of hits) {
      if (at < end) continue;
      const mark = document.createElement("mark");
      mark.textContent = label.slice(at, at + length);
      nodes.push(label.slice(end, at), mark);
      end = at + length;
    }
    name.replaceChildren(...nodes, label.slice(end));
  }

  function apply() {
    const words = normalize(input.value).trim().split(" ").filter(Boolean);
    const on = filters.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.filter);
    let total = 0;
    for (const part of parts) {
      let shown = 0;
      for (const dish of part.dishes) {
        const match =
          words.every((w) => dish.text.includes(w)) &&
          on.every((f) => f in dish.el.dataset);
        dish.el.hidden = !match;
        if (match) shown++;
        highlight(dish, words);
      }
      part.el.hidden = shown === 0;
      part.tab.classList.toggle("is-empty", shown === 0);
      if (shown) part.tab.removeAttribute("tabindex");
      else part.tab.tabIndex = -1;
      total += shown;
    }
    empty.hidden = total > 0;
    count.textContent =
      words.length || on.length ? `${total} ${total === 1 ? "dish matches" : "dishes match"}` : "";
    updateTab();
  }

  tools.hidden = false;
  tools.addEventListener("submit", (e) => e.preventDefault());
  input.addEventListener("input", apply);
  filters.forEach((button) =>
    button.addEventListener("click", () => {
      const next = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(next));
      apply();
    })
  );
  document.getElementById("menu-clear").addEventListener("click", () => {
    input.value = "";
    filters.forEach((b) => b.setAttribute("aria-pressed", "false"));
    apply();
    input.focus();
  });

  const jump = document.getElementById("menu-tabs-search");
  jump.hidden = false;
  jump.addEventListener("click", () => {
    input.closest("label").scrollIntoView({ block: "start" });
    input.focus({ preventScroll: true });
  });

  // Highlight the section being read and keep its tab in view.
  let active = null;
  function updateTab() {
    const line = window.innerHeight * 0.35;
    const visible = parts.filter((p) => !p.el.hidden);
    const atEnd = visible.findLast((p) => p.el.getBoundingClientRect().top <= line) ?? visible[0];
    if (atEnd === active) return;
    active?.tab.removeAttribute("aria-current");
    active = atEnd ?? null;
    if (!active) return;
    active.tab.setAttribute("aria-current", "true");
    scroller.scrollTo({
      left: active.tab.offsetLeft - (scroller.clientWidth - active.tab.offsetWidth) / 2,
      behavior: "smooth",
    });
  }
  let queued = false;
  window.addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      updateTab();
    });
  }, { passive: true });
  window.addEventListener("resize", updateTab);

  apply();
})();
