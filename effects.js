// Decorative motion only. The site is complete without this file: nothing is
// hidden in CSS waiting for it, and it does nothing under reduced motion.
import { animate, inView, scroll, stagger } from "./vendor/motion.js";

const ease = [0.22, 1, 0.36, 1];

function heroParallax() {
  const slider = document.querySelector(".hero-slider");
  scroll((_progress, { y }) => {
    if (y.current <= window.innerHeight * 1.2) {
      slider.style.transform = `translateY(${y.current * 0.16}px)`;
    }
  });
}

const belowFold = (el) => el.getBoundingClientRect().top > window.innerHeight;

function revealPhotos() {
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    if (!belowFold(el)) return;
    // Hide the image, not the frame, so the observer still sees a full-size box.
    const img = el.querySelector("img");
    img.style.clipPath = "inset(100% 0 0 0)";
    inView(el, () => {
      animate(
        img,
        { clipPath: ["inset(100% 0 0 0)", "inset(0% 0 0 0)"], scale: [1.18, 1] },
        { duration: 1.3, ease }
      );
    }, { amount: 0.2 });
  });
}

function revealGroup(selector, childSelector) {
  const group = document.querySelector(selector);
  if (!group || !belowFold(group)) return;
  const items = [...group.querySelectorAll(childSelector)];
  items.forEach((el) => (el.style.opacity = "0"));
  inView(group, () => {
    animate(items, { opacity: [0, 1], y: [36, 0] }, { duration: 0.9, ease, delay: stagger(0.08) })
      // Leftover inline transforms would override the CSS hover states.
      .then(() => items.forEach((el) => (el.style.transform = "")));
  }, { margin: "0px 0px -12% 0px" });
}

function galleryExpand() {
  const panel = document.getElementById("gallery-more");
  panel?.addEventListener("gallery:expand", () => {
    animate(
      panel.querySelectorAll(".gallery-item"),
      { opacity: [0, 1], y: [28, 0] },
      { duration: 0.7, ease, delay: stagger(0.06) }
    );
  });
}

function lightboxMotion() {
  const lb = document.getElementById("lightbox");
  // Grow the photo out of the thumbnail that was clicked.
  lb?.addEventListener("photo:open", ({ detail: { img, from } }) => {
    const a = from.getBoundingClientRect();
    const b = img.getBoundingClientRect();
    animate(
      img,
      {
        x: [a.left + a.width / 2 - (b.left + b.width / 2), 0],
        y: [a.top + a.height / 2 - (b.top + b.height / 2), 0],
        scale: [a.width / b.width, 1],
      },
      { type: "spring", duration: 0.55, bounce: 0.12 }
    );
  });
  lb?.addEventListener("photo:step", ({ detail: { img, dir } }) => {
    animate(img, { x: [dir * 48, 0], opacity: [0.2, 1] }, { duration: 0.4, ease });
  });
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroParallax();
  revealPhotos();
  revealGroup("#menu-grid", ".menu-card");
  revealGroup("#promises", ".promise");
  galleryExpand();
  lightboxMotion();
}
