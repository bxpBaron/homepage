export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const money = (value, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);

export const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character]);

export const queryParam = (name) => new URLSearchParams(window.location.search).get(name);

export function makeStore(namespace, initialValue) {
  const key = `demoForeign:${namespace}`;
  const clone = (value) => JSON.parse(JSON.stringify(value));

  return {
    get() {
      try {
        const stored = localStorage.getItem(key);
        return stored ? JSON.parse(stored) : clone(initialValue);
      } catch {
        return clone(initialValue);
      }
    },
    set(value) {
      localStorage.setItem(key, JSON.stringify(value));
      window.dispatchEvent(new CustomEvent("demo-store-change", { detail: { key } }));
      return value;
    },
    update(updater) {
      const next = updater(this.get());
      return this.set(next);
    },
    reset() {
      localStorage.removeItem(key);
      window.dispatchEvent(new CustomEvent("demo-store-change", { detail: { key } }));
      return clone(initialValue);
    },
  };
}

export function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

export function toast(message, tone = "default") {
  let host = $(".demo-toasts");
  if (!host) {
    host = document.createElement("div");
    host.className = "demo-toasts";
    host.setAttribute("aria-live", "polite");
    document.body.append(host);
  }

  const item = document.createElement("div");
  item.className = `demo-toast demo-toast--${tone}`;
  item.innerHTML = `
    <i data-lucide="${tone === "error" ? "circle-alert" : "circle-check"}"></i>
    <span>${escapeHtml(message)}</span>
  `;
  host.append(item);
  refreshIcons();
  requestAnimationFrame(() => item.classList.add("is-visible"));
  setTimeout(() => {
    item.classList.remove("is-visible");
    setTimeout(() => item.remove(), 260);
  }, 2800);
}

export function openDialog(dialog) {
  if (!dialog) return;
  dialog.showModal();
  document.body.classList.add("dialog-open");
  dialog.addEventListener("close", () => document.body.classList.remove("dialog-open"), { once: true });
}

export function closeDialog(dialog) {
  if (dialog?.open) dialog.close();
}

export function bindDialogDismissal(root = document) {
  $$("[data-close-dialog]", root).forEach((button) => {
    button.addEventListener("click", () => closeDialog(button.closest("dialog")));
  });
  $$("dialog", root).forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });
}

export function observeReveals(root = document) {
  const items = $$("[data-reveal]", root);
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  items.forEach((item) => observer.observe(item));
}

export function setupMobileNavigation() {
  const toggle = $("[data-menu-toggle]");
  const navigation = $("[data-mobile-nav]");
  if (!toggle || !navigation) return;
  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("is-open", !expanded);
    document.body.classList.toggle("menu-open", !expanded);
  });
  $$("a", navigation).forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    });
  });
}

export function setupGlobalSearch(items, onSelect) {
  const dialog = $("#global-search");
  if (!dialog) return;
  const input = $("input", dialog);
  const results = $("[data-search-results]", dialog);

  const render = () => {
    const term = input.value.trim().toLowerCase();
    const matches = items
      .filter((item) => `${item.name} ${item.category} ${item.tags?.join(" ") || ""}`.toLowerCase().includes(term))
      .slice(0, 6);
    results.innerHTML = term
      ? matches.length
        ? matches.map((item) => `
          <button class="search-result" type="button" data-search-id="${escapeHtml(item.id)}">
            <img src="${escapeHtml(item.image)}" alt="" />
            <span>
              <strong>${escapeHtml(item.name)}</strong>
              <small>${escapeHtml(item.category)}</small>
            </span>
            <i data-lucide="arrow-up-right"></i>
          </button>
        `).join("")
        : `<p class="search-empty">No matching products. Try a broader search.</p>`
      : `<p class="search-hint">Search by product, material, use case or collection.</p>`;
    refreshIcons();
    $$("[data-search-id]", results).forEach((button) => {
      button.addEventListener("click", () => {
        closeDialog(dialog);
        onSelect(button.dataset.searchId);
      });
    });
  };

  $$("[data-open-search]").forEach((button) => {
    button.addEventListener("click", () => {
      openDialog(dialog);
      input.value = "";
      render();
      setTimeout(() => input.focus(), 60);
    });
  });
  input.addEventListener("input", render);
  bindDialogDismissal(dialog);
}

export function formatDate(value, locale = "en-GB") {
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
