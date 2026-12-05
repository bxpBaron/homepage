(() => {
  const body = document.body;
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const megaMenu = document.querySelector("[data-nav-mega]");
  const megaTrigger = megaMenu?.querySelector(".nav-mega-trigger");
  const demoPicker = document.querySelector("[data-demo-picker]");
  const demoPickerPanel = demoPicker?.querySelector(".demo-picker-panel");
  const demoPickerTriggers = document.querySelectorAll("[data-demo-picker-open]");
  const demoPickerCloseButtons = demoPicker?.querySelectorAll("[data-demo-picker-close]");
  let demoPickerReturnFocus = null;

  const closeMegaMenu = () => {
    if (megaMenu?.open) megaMenu.open = false;
  };

  const closeDemoPicker = () => {
    if (!demoPicker?.open) return;
    demoPicker.close();
    demoPicker.classList.remove("is-open");
    body.classList.remove("demo-picker-open");
    if (demoPickerReturnFocus instanceof HTMLElement) demoPickerReturnFocus.focus();
  };

  const openDemoPicker = (trigger) => {
    if (!demoPicker || !demoPickerPanel) return;
    closeMegaMenu();
    if (body.classList.contains("nav-open") && navToggle) navToggle.click();
    demoPickerReturnFocus = trigger instanceof HTMLElement ? trigger : document.activeElement;
    demoPicker.showModal();
    demoPicker.classList.add("is-open");
    body.classList.add("demo-picker-open");
    demoPickerPanel.focus({ preventScroll: true });
  };

  demoPickerTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openDemoPicker(trigger);
    });
  });

  demoPickerCloseButtons?.forEach((button) => {
    button.addEventListener("click", closeDemoPicker);
  });

  demoPicker?.querySelectorAll(".demo-picker-option").forEach((link) => {
    link.addEventListener("click", () => window.setTimeout(closeDemoPicker, 0));
  });

  demoPicker?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDemoPicker();
  });

  demoPicker?.addEventListener("click", (event) => {
    if (event.target === demoPicker) closeDemoPicker();
  });

  window.addEventListener("keydown", (event) => {
    if (!demoPicker?.open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeDemoPicker();
      return;
    }
    if (event.key !== "Tab" || !demoPickerPanel) return;
    const focusable = Array.from(
      demoPickerPanel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    ).filter((node) => node instanceof HTMLElement && node.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (megaMenu && megaTrigger) {
    const desktopHover = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 1025px)",
    );
    let closeTimer;

    const syncMegaState = () => {
      megaTrigger.setAttribute("aria-expanded", String(megaMenu.open));
    };

    megaTrigger.setAttribute("aria-expanded", String(megaMenu.open));
    megaMenu.addEventListener("toggle", syncMegaState);

    megaMenu.addEventListener("pointerenter", (event) => {
      if (!desktopHover.matches || event.pointerType !== "mouse") return;
      window.clearTimeout(closeTimer);
      megaMenu.open = true;
    });

    megaMenu.addEventListener("pointerleave", (event) => {
      if (!desktopHover.matches || event.pointerType !== "mouse") return;
      closeTimer = window.setTimeout(closeMegaMenu, 140);
    });

    document.addEventListener("pointerdown", (event) => {
      if (megaMenu.open && !megaMenu.contains(event.target)) closeMegaMenu();
    });
  }

  const setHeaderState = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  if (navToggle && navLinks) {
    const iconUse = navToggle.querySelector("use");

    const closeNav = () => {
      navLinks.classList.remove("is-open");
      body.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "打开导航");
      closeMegaMenu();
      if (iconUse) iconUse.setAttribute("href", "/assets/icons.svg#menu");
    };

    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      if (open) closeMegaMenu();
      body.classList.toggle("nav-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
      if (iconUse) {
        iconUse.setAttribute("href", `/assets/icons.svg#${open ? "x" : "menu"}`);
      }
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMegaMenu();
        closeNav();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024) closeNav();
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px" },
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const filterButtons = document.querySelectorAll("[data-filter]");
  const filterItems = document.querySelectorAll("[data-category]");
  if (filterButtons.length && filterItems.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
        filterItems.forEach((item) => {
          item.hidden = filter !== "all" && item.dataset.category !== filter;
        });
      });
    });
  }

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        const original = button.textContent;
        button.textContent = "已复制";
        window.setTimeout(() => {
          button.textContent = original;
        }, 1600);
      } catch {
        window.location.href = `mailto:${value}`;
      }
    });
  });

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
})();
