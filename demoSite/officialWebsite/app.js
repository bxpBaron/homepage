const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const menu = document.querySelector("[data-menu]");

const syncHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 20);
syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

menu?.addEventListener("click", () => {
  const open = nav?.classList.toggle("is-open") || false;
  menu.classList.toggle("is-open", open);
  menu.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("nav-open", open);
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menu?.classList.remove("is-open");
    menu?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  });
});

const revealItems = document.querySelectorAll(".section, .demo-split, .contact");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll("[data-year]").forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});

document.querySelectorAll("main img").forEach((image) => {
  image.addEventListener("error", () => {
    const container = image.closest(".scenario, .hero");
    if (container) container.classList.add("image-missing");
    image.hidden = true;
  });
});
