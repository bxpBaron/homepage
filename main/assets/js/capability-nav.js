(() => {
  const nav = document.querySelector("[data-capability-nav]");
  if (!nav) return;

  const items = Array.from(nav.querySelectorAll("[data-capability-nav-item]"));
  const summaries = items.map((item) => item.querySelector(".capability-nav-tab"));
  const desktopHover = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (min-width: 1025px)",
  );
  let closeTimer;

  const closeAll = (except = null) => {
    items.forEach((item) => {
      if (item !== except) item.open = false;
    });
  };

  const openItem = (item) => {
    if (!item) return;
    window.clearTimeout(closeTimer);
    closeAll(item);
    item.open = true;
  };

  const scheduleClose = () => {
    if (!desktopHover.matches) return;
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => closeAll(), 130);
  };

  items.forEach((item, index) => {
    const summary = summaries[index];
    if (!summary) return;

    item.addEventListener("pointerenter", (event) => {
      if (desktopHover.matches && event.pointerType === "mouse") openItem(item);
    });

    item.addEventListener("pointerleave", (event) => {
      if (desktopHover.matches && event.pointerType === "mouse") scheduleClose();
    });

    summary.addEventListener("click", (event) => {
      if (!desktopHover.matches) return;
      event.preventDefault();
      openItem(item);
    });

    summary.addEventListener("keydown", (event) => {
      const key = event.key;
      if (key === "Escape") {
        item.open = false;
        summary.focus();
        return;
      }
      if (key === "ArrowDown") {
        event.preventDefault();
        openItem(item);
        item.querySelector(".capability-nav-panel a")?.focus();
        return;
      }
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (key === "ArrowLeft") nextIndex = (index - 1 + summaries.length) % summaries.length;
      if (key === "ArrowRight") nextIndex = (index + 1) % summaries.length;
      if (key === "Home") nextIndex = 0;
      if (key === "End") nextIndex = summaries.length - 1;
      summaries[nextIndex]?.focus();
    });

    item.addEventListener("toggle", () => {
      if (item.open) closeAll(item);
    });
  });

  nav.addEventListener("focusout", (event) => {
    if (desktopHover.matches || nav.contains(event.relatedTarget)) return;
    scheduleClose();
  });

  document.addEventListener("pointerdown", (event) => {
    if (!nav.contains(event.target)) closeAll();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openItemElement = items.find((item) => item.open);
    if (!openItemElement) return;
    closeAll();
    openItemElement.querySelector(".capability-nav-tab")?.focus();
  });

  window.addEventListener("scroll", () => {
    if (window.scrollY > 8) closeAll();
  }, { passive: true });

  desktopHover.addEventListener("change", () => closeAll());
})();
