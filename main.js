// Google Maps lists 11 AM to midnight. TO CONFIRM: it only showed one day, so check the other six.
const HOURS = Array.from({ length: 7 }, (_, day) => ({ day, open: [11, 0], close: [24, 0] }));

function fmtTime(h, m) {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return h === 24 ? "midnight" : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function updateOpenStatus() {
  const now = new Date(
    new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
  const slot = HOURS[now.getDay()];
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const openMins = slot.open[0] * 60 + slot.open[1];
  let closeMins = slot.close[0] * 60 + slot.close[1];
  if (closeMins <= openMins) closeMins += 24 * 60;

  const isOpen = nowMins >= openMins && nowMins < closeMins;
  const label = isOpen
    ? `Open now · Closes ${fmtTime(slot.close[0], slot.close[1])}`
    : `Closed · Opens ${fmtTime(slot.open[0], slot.open[1])}`;
  document.querySelectorAll("[data-open-status]").forEach((el) => {
    el.classList.toggle("is-open", isOpen);
    el.classList.toggle("is-closed", !isOpen);
    el.textContent = label;
  });

  document.querySelectorAll(".hours-list li").forEach((row) => {
    const days = row.dataset.days.split(" ");
    row.classList.toggle("is-today", days.includes(String(now.getDay())));
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setIcon(el, name) {
  el?.querySelector("use")?.setAttribute("href", `vendor/icons.svg#${name}`);
}

function initHeader() {
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");

  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 48);
    document.body.classList.toggle(
      "past-hero",
      window.scrollY > (hero?.offsetHeight ?? 0) * 0.7
    );
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const setOpen = (open) => {
    nav?.classList.toggle("is-open", open);
    header?.classList.toggle("nav-open", open);
    document.documentElement.classList.toggle("nav-locked", open);
    toggle?.setAttribute("aria-expanded", String(open));
    toggle?.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  toggle?.addEventListener("click", () => setOpen(!nav?.classList.contains("is-open")));
  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
  document.addEventListener("click", (e) => {
    // The backdrop is a pseudo-element of the header, so clicks on it land there.
    if (e.target === header || !header?.contains(e.target)) setOpen(false);
  });
  window.matchMedia("(min-width: 961px)").addEventListener("change", () => setOpen(false));
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !nav?.classList.contains("is-open")) return;
    setOpen(false);
    toggle?.focus();
  });
}

function initScrollSpy() {
  const nav = document.getElementById("site-nav");
  const indicator = nav?.querySelector(".nav-indicator");
  if (!indicator || !("IntersectionObserver" in window)) return;
  const links = [...nav.querySelectorAll(".nav-link")];
  let current = null;

  const place = () => {
    indicator.style.opacity = current ? "1" : "0";
    if (!current) return;
    indicator.style.width = `${current.offsetWidth}px`;
    indicator.style.transform = `translateX(${current.offsetLeft}px)`;
  };
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const link = links.find((l) => l.dataset.section === e.target.id);
        if (e.isIntersecting) current = link;
        else if (current === link) current = null;
      });
      links.forEach((l) =>
        l === current ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current")
      );
      place();
    },
    { rootMargin: "-45% 0px -54% 0px" }
  );
  links.forEach((l) => {
    const section = document.getElementById(l.dataset.section);
    if (section) io.observe(section);
  });
  window.addEventListener("resize", place);
  document.fonts?.ready.then(place);
}

function initHeroSlider() {
  const hero = document.querySelector(".hero");
  const slides = [...document.querySelectorAll(".hero-slide")];
  const dots = [...document.querySelectorAll(".hero-dot")];
  const pause = document.querySelector(".hero-pause");
  if (slides.length < 2) return;
  let i = 0;
  let timer = null;

  const go = (next) => {
    i = (next + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle("is-active", n === i));
    dots.forEach((d, n) => {
      d.classList.toggle("is-active", n === i);
      if (n === i) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
  };
  const setPlaying = (playing) => {
    clearInterval(timer);
    timer = playing ? setInterval(() => go(i + 1), 6000) : null;
    hero.classList.toggle("is-paused", !playing);
    pause?.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    setIcon(pause, playing ? "pause" : "play");
  };

  dots.forEach((d, n) =>
    d.addEventListener("click", () => {
      go(n);
      setPlaying(timer !== null);
    })
  );
  pause?.addEventListener("click", () => setPlaying(timer === null));
  go(0);
  setPlaying(!reducedMotion.matches);
}

function initLightbox() {
  const lb = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  const caption = document.getElementById("lightbox-caption");
  const count = document.getElementById("lightbox-count");
  if (!lb || !img) return;
  const list = [...document.querySelectorAll(".gallery-item")];
  let index = 0;

  const show = (i) => {
    index = (i + list.length) % list.length;
    const thumb = list[index].querySelector("img");
    lb.style.setProperty("--r", thumb.getAttribute("width") / thumb.getAttribute("height"));
    // The thumbnail is already loaded, so it stands in until the full photo is.
    img.style.backgroundImage = thumb.currentSrc ? `url("${thumb.currentSrc}")` : "";
    img.src = thumb.getAttribute("src");
    img.alt = thumb.alt;
    caption.textContent = thumb.alt;
    count.textContent = `${index + 1} / ${list.length}`;
  };
  const step = (dir) => {
    show(index + dir);
    lb.dispatchEvent(new CustomEvent("photo:step", { detail: { img, dir } }));
  };

  list.forEach((btn, i) =>
    btn.addEventListener("click", () => {
      show(i);
      lb.showModal();
      document.body.classList.add("is-locked");
      lb.dispatchEvent(new CustomEvent("photo:open", { detail: { img, from: btn } }));
    })
  );
  lb.addEventListener("close", () => {
    document.body.classList.remove("is-locked");
    img.removeAttribute("src");
  });

  lb.querySelector(".lightbox-close")?.addEventListener("click", () => lb.close());
  lb.querySelector(".lightbox-prev")?.addEventListener("click", () => step(-1));
  lb.querySelector(".lightbox-next")?.addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => {
    if (e.target === lb) lb.close();
  });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  let startX = null;
  lb.addEventListener("touchstart", (e) => {
    startX = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 48) step(dx > 0 ? -1 : 1);
  });
}

function initGalleryMore() {
  const btn = document.getElementById("gallery-show-more");
  const panel = document.getElementById("gallery-more");
  if (!btn || !panel) return;
  btn.addEventListener("click", () => {
    const showing = !panel.classList.toggle("is-collapsed");
    btn.setAttribute("aria-expanded", String(showing));
    btn.querySelector("span").textContent = showing ? "Show fewer photos" : "Show more photos";
    if (showing) panel.dispatchEvent(new CustomEvent("gallery:expand"));
    else btn.scrollIntoView({ block: "center", behavior: "instant" });
  });
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

updateOpenStatus();
initHeader();
initScrollSpy();
initHeroSlider();
initLightbox();
initGalleryMore();
setInterval(updateOpenStatus, 60_000);
