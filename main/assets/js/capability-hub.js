(() => {
  const hub = document.querySelector("[data-capability-hub]");
  if (!hub) return;

  const tabs = Array.from(hub.querySelectorAll("[data-capability-tab]"));
  const panels = Array.from(hub.querySelectorAll("[data-capability-panel]"));

  const activate = (id, moveFocus = false) => {
    const activeTab = tabs.find((tab) => tab.dataset.capabilityTab === id);
    if (!activeTab) return;

    tabs.forEach((tab) => {
      const active = tab === activeTab;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel) => {
      const active = panel.dataset.capabilityPanel === id;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });

    if (moveFocus) activeTab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("pointerenter", () => activate(tab.dataset.capabilityTab));
    tab.addEventListener("focus", () => activate(tab.dataset.capabilityTab));
    tab.addEventListener("click", () => activate(tab.dataset.capabilityTab));
    tab.addEventListener("keydown", (event) => {
      const key = event.key;
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (key === "ArrowUp" || key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (key === "ArrowDown" || key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (key === "Home") nextIndex = 0;
      if (key === "End") nextIndex = tabs.length - 1;
      activate(tabs[nextIndex].dataset.capabilityTab, true);
    });
  });

  const hash = window.location.hash.replace("#capability-", "");
  if (hash && tabs.some((tab) => tab.dataset.capabilityTab === hash)) {
    activate(hash);
  }
})();
