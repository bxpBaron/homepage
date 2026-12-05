import {
  $,
  $$,
  bindDialogDismissal,
  escapeHtml,
  formatDate,
  makeStore,
  money,
  observeReveals,
  openDialog,
  queryParam,
  refreshIcons,
  setupGlobalSearch,
  setupMobileNavigation,
  toast,
} from "../shared/core.js";
import {
  bindLanguageSelectors,
  initI18n,
  languageSelectorHtml,
} from "../shared/i18n.js";
import { accountSeed, categories, products as seedProducts, serviceCenters } from "./data.js";

const page = document.body.dataset.page;
const products = seedProducts.filter((product) => product.adminStatus !== "draft");
const productById = new Map(products.map((product) => [product.id, product]));
const store = makeStore("forgecraft", {
  quote: [],
  compare: [],
  warrantyChecks: [],
  serviceRequests: [],
  quoteRequests: [],
});

const quoteUnits = () => store.get().quote.reduce((total, item) => total + Number(item.quantity || 0), 0);

function productCard(product, index = 0) {
  const compare = store.get().compare.includes(product.id);
  return `
    <article class="tool-card" data-reveal style="--reveal-delay:${(index % 4) * 55}ms">
      <a class="tool-card__image" href="product.html?id=${encodeURIComponent(product.id)}">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
        ${product.badge ? `<span class="tool-badge">${escapeHtml(product.badge)}</span>` : ""}
        <span class="tool-card__stock"><i></i>${escapeHtml(product.stock.split("·")[0].trim())}</span>
      </a>
      <div class="tool-card__body">
        <div class="tool-card__topline"><span>${escapeHtml(product.sku)}</span><span>${escapeHtml(product.platform)}</span></div>
        <h3><a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a></h3>
        <p>${escapeHtml(product.short)}</p>
        <div class="tool-card__specs">
          ${Object.entries(product.specs).slice(0, 2).map(([key, value]) => `<span><small>${escapeHtml(key)}</small><strong>${escapeHtml(value)}</strong></span>`).join("")}
        </div>
        <div class="tool-card__foot">
          <strong>${money(product.price)}<small> ex. tax</small></strong>
          <div>
            <button class="${compare ? "is-active" : ""}" type="button" data-compare="${product.id}" title="Add to comparison" aria-label="Add ${escapeHtml(product.name)} to comparison"><i data-lucide="git-compare-arrows"></i></button>
            <button type="button" data-add-quote="${product.id}" title="Add to quote" aria-label="Add ${escapeHtml(product.name)} to quote"><i data-lucide="file-plus-2"></i></button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderHeader() {
  const host = $("#site-header");
  if (!host) return;
  const nav = [
    ["Overview", "index.html", "home"],
    ["Tool catalogue", "catalog.html", "catalog"],
    ["Service hub", "service.html", "service"],
    ["Quote builder", "quote.html", "quote"],
    ["My account", "account.html", "account"],
  ];
  host.innerHTML = `
    <div class="utility-bar">
      <span>Professional tool systems · Authorized distribution in 43 markets</span>
      <div>
        <a href="service.html"><i data-lucide="headset"></i> Technical support</a>
        <button type="button" data-region-selector>EN / USD <i data-lucide="chevron-down"></i></button>
      </div>
    </div>
    <header class="site-header">
      <button class="header-menu" type="button" data-menu-toggle aria-expanded="false" aria-label="Open navigation"><i data-lucide="menu"></i></button>
      <a class="forge-logo" href="index.html" aria-label="Forgecraft home">
        <span class="forge-logo__mark">F</span>
        <span><strong>FORGECRAFT</strong><small>Professional tool systems</small></span>
      </a>
      <nav class="desktop-nav" aria-label="Main navigation">
        ${nav.map(([label, href, id]) => `<a class="${page === id ? "is-active" : ""}" href="${href}">${label}</a>`).join("")}
      </nav>
      <div class="header-actions">
        ${languageSelectorHtml()}
        <button class="icon-button" type="button" data-open-search aria-label="Search tools"><i data-lucide="search"></i></button>
        <a class="icon-button account-link" href="account.html" aria-label="Open account"><i data-lucide="circle-user-round"></i></a>
        <button class="icon-button compare-button" type="button" data-open-compare aria-label="Compare tools">
          <i data-lucide="git-compare-arrows"></i><span data-compare-count>${store.get().compare.length}</span>
        </button>
        <button class="header-quote" type="button" data-open-quote>
          <i data-lucide="file-text"></i><span>Quote</span><b data-quote-count>${quoteUnits()}</b>
        </button>
      </div>
    </header>
    <nav class="mobile-nav" data-mobile-nav aria-label="Mobile navigation">
      ${nav.map(([label, href, id]) => `<a class="${page === id ? "is-active" : ""}" href="${href}">${label}<i data-lucide="arrow-up-right"></i></a>`).join("")}
      <div><a href="tel:+865950000001">+86 595 0000 0001</a><a href="mailto:sales@forgecraft.example">sales@forgecraft.example</a></div>
      ${languageSelectorHtml()}
      <a class="demo-admin-link" href="../admin/">Open admin console<i data-lucide="settings"></i></a>
    </nav>
  `;
}

function renderFooter() {
  const host = $("#site-footer");
  if (!host) return;
  host.innerHTML = `
    <section class="footer-cta">
      <div><p class="eyebrow">Dealer &amp; fleet supply</p><h2>One platform.<br />Every tool on site.</h2></div>
      <div><p>Consolidated pricing, compatibility planning, warranty visibility and technical documents for teams that run professional equipment.</p><a class="button button--yellow" href="quote.html">Build a quote <i data-lucide="arrow-up-right"></i></a></div>
    </section>
    <footer class="site-footer">
      <a class="footer-logo" href="index.html">FORGECRAFT<span>®</span><small>Built for repeat work.</small></a>
      <div class="footer-columns">
        <div><p>Products</p><a href="catalog.html?category=power">Power tools</a><a href="catalog.html?category=hand">Hand tools</a><a href="catalog.html?category=storage">Storage</a><a href="catalog.html?category=safety">Safety</a></div>
        <div><p>Support</p><a href="service.html#warranty">Warranty lookup</a><a href="service.html#repair">Book repair</a><a href="service.html#centers">Service network</a><a href="service.html#documents">Documents</a></div>
        <div><p>Business</p><a href="quote.html">Fleet quote</a><a href="account.html">Dealer account</a><a href="catalog.html">Compatibility guide</a><a href="mailto:sales@forgecraft.example">Contact sales</a></div>
      </div>
      <div class="footer-bottom"><span>© 2026 Forgecraft Tool Systems. Demonstration storefront.</span><span>Designed for professional use · <a href="../admin/">Open admin console</a></span></div>
    </footer>
  `;
}

function renderGlobalDialogs() {
  const host = $("#global-dialogs");
  if (!host) return;
  host.innerHTML = `
    <dialog class="side-dialog quote-dialog" id="quote-drawer">
      <div class="drawer-head"><div><p class="eyebrow">Project equipment</p><h2>Quote list</h2></div><button class="icon-button" type="button" data-close-dialog aria-label="Close quote list"><i data-lucide="x"></i></button></div>
      <div class="drawer-body" data-quote-body></div>
      <div class="drawer-foot"><div class="quote-total"><span>Estimated list value</span><strong data-quote-total>$0</strong></div><a class="button button--yellow button--full" href="quote.html">Open quote builder <i data-lucide="arrow-right"></i></a></div>
    </dialog>
    <dialog class="compare-dialog" id="compare-dialog">
      <div class="drawer-head"><div><p class="eyebrow">Technical selection</p><h2>Compare tools</h2></div><button class="icon-button" type="button" data-close-dialog aria-label="Close comparison"><i data-lucide="x"></i></button></div>
      <div data-compare-body></div>
    </dialog>
    <dialog class="search-dialog" id="global-search">
      <div class="search-dialog__top"><i data-lucide="search"></i><input type="search" placeholder="Search model, voltage, torque or application…" aria-label="Search products" /><button class="icon-button" type="button" data-close-dialog aria-label="Close search"><i data-lucide="x"></i></button></div>
      <div class="search-dialog__results" data-search-results></div>
      <div class="search-dialog__foot"><span>Try “20V”, “impact” or “socket”.</span><span>Press Esc to close</span></div>
    </dialog>
    <div class="demo-toasts" aria-live="polite"></div>
  `;
}

function addQuote(id, quantity = 1) {
  const product = productById.get(id);
  if (!product) return;
  store.update((state) => {
    const existing = state.quote.find((item) => item.id === id);
    if (existing) existing.quantity += quantity;
    else state.quote.push({ id, quantity });
    return state;
  });
  updateCounts();
  renderQuoteDrawer();
  toast(`${product.sku} added to quote.`);
}

function toggleCompare(id) {
  let message = "";
  store.update((state) => {
    if (state.compare.includes(id)) {
      state.compare = state.compare.filter((item) => item !== id);
      message = "Removed from comparison.";
    } else if (state.compare.length >= 4) {
      message = "Comparison is limited to four tools.";
      return state;
    } else {
      state.compare.push(id);
      message = "Added to comparison.";
    }
    return state;
  });
  updateCounts();
  renderCompare();
  toast(message, message.includes("limited") ? "error" : "default");
  $$("[data-compare]").forEach((button) => {
    button.classList.toggle("is-active", store.get().compare.includes(button.dataset.compare));
  });
}

function updateCounts() {
  $$("[data-quote-count]").forEach((node) => {
    node.textContent = quoteUnits();
  });
  $$("[data-compare-count]").forEach((node) => {
    node.textContent = store.get().compare.length;
  });
}

function renderQuoteDrawer() {
  const body = $("[data-quote-body]");
  if (!body) return;
  const quote = store.get().quote;
  if (!quote.length) {
    body.innerHTML = `
      <div class="drawer-empty">
        <span><i data-lucide="file-plus-2"></i></span>
        <h3>No tools in this quote.</h3>
        <p>Add products from the catalogue, then request fleet pricing, lead times and export freight.</p>
        <a class="button button--outline" href="catalog.html">Browse catalogue</a>
      </div>
    `;
  } else {
    body.innerHTML = `
      <div class="quote-list">
        ${quote.map((item) => {
          const product = productById.get(item.id);
          if (!product) return "";
          return `
            <article class="quote-item">
              <img src="${escapeHtml(product.image)}" alt="" />
              <div><span>${escapeHtml(product.sku)}</span><h3>${escapeHtml(product.name)}</h3><small>${escapeHtml(product.platform)} · ${money(product.price)}</small>
                <div class="quantity"><button type="button" data-quote-minus="${product.id}" aria-label="Decrease quantity"><i data-lucide="minus"></i></button><span>${item.quantity}</span><button type="button" data-quote-plus="${product.id}" aria-label="Increase quantity"><i data-lucide="plus"></i></button></div>
              </div>
              <button class="icon-button" type="button" data-quote-remove="${product.id}" aria-label="Remove item"><i data-lucide="trash-2"></i></button>
            </article>
          `;
        }).join("")}
      </div>
      <div class="compatibility-note"><i data-lucide="battery-charging"></i><p><strong>Platform check</strong> FC 20V tools share the same battery and charger system.</p></div>
    `;
  }

  const total = quote.reduce((sum, item) => sum + (productById.get(item.id)?.price || 0) * item.quantity, 0);
  const totalNode = $("[data-quote-total]");
  if (totalNode) totalNode.textContent = money(total);
  bindQuoteControls();
  refreshIcons();
}

function bindQuoteControls() {
  $$("[data-quote-plus]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => {
      const item = state.quote.find((entry) => entry.id === button.dataset.quotePlus);
      if (item) item.quantity += 1;
      return state;
    });
    updateCounts();
    renderQuoteDrawer();
  }));
  $$("[data-quote-minus]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => {
      const item = state.quote.find((entry) => entry.id === button.dataset.quoteMinus);
      if (item) item.quantity = Math.max(1, item.quantity - 1);
      return state;
    });
    updateCounts();
    renderQuoteDrawer();
  }));
  $$("[data-quote-remove]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => {
      state.quote = state.quote.filter((entry) => entry.id !== button.dataset.quoteRemove);
      return state;
    });
    updateCounts();
    renderQuoteDrawer();
  }));
}

function renderCompare() {
  const body = $("[data-compare-body]");
  if (!body) return;
  const selected = store.get().compare.map((id) => productById.get(id)).filter(Boolean);
  if (!selected.length) {
    body.innerHTML = `<div class="compare-empty"><i data-lucide="git-compare-arrows"></i><h3>Select tools to compare</h3><p>Add two to four products to review application, specifications, warranty and price side by side.</p><a class="button button--outline" href="catalog.html">Open catalogue</a></div>`;
  } else {
    const specKeys = ["voltage", "torque", "drive", "battery", "warranty"];
    body.innerHTML = `
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead><tr><th>Product</th>${selected.map((product) => `<th><img src="${escapeHtml(product.image)}" alt="" /><strong>${escapeHtml(product.name)}</strong><span>${escapeHtml(product.sku)}</span><button type="button" data-compare-remove="${product.id}" aria-label="Remove"><i data-lucide="x"></i></button></th>`).join("")}</tr></thead>
          <tbody>
            <tr><th>Price</th>${selected.map((product) => `<td><strong>${money(product.price)}</strong></td>`).join("")}</tr>
            ${specKeys.map((key) => `<tr><th>${escapeHtml(key)}</th>${selected.map((product) => `<td>${escapeHtml(product.specs[key] || "—")}</td>`).join("")}</tr>`).join("")}
            <tr><th>Availability</th>${selected.map((product) => `<td>${escapeHtml(product.stock)}</td>`).join("")}</tr>
            <tr><th>Action</th>${selected.map((product) => `<td><button class="button button--yellow" type="button" data-compare-add="${product.id}">Add to quote</button></td>`).join("")}</tr>
          </tbody>
        </table>
      </div>
    `;
  }
  refreshIcons();
  $$("[data-compare-remove]").forEach((button) => button.addEventListener("click", () => toggleCompare(button.dataset.compareRemove)));
  $$("[data-compare-add]").forEach((button) => button.addEventListener("click", () => addQuote(button.dataset.compareAdd)));
}

function bindProductActions(root = document) {
  $$("[data-add-quote]", root).forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      addQuote(button.dataset.addQuote);
    });
  });
  $$("[data-compare]", root).forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      toggleCompare(button.dataset.compare);
    });
  });
}

function renderHome() {
  const featured = $("[data-featured-tools]");
  if (featured) featured.innerHTML = products.filter((product) => product.featured).map(productCard).join("");
  const categoryHost = $("[data-category-grid]");
  if (categoryHost) {
    categoryHost.innerHTML = categories.map((category, index) => `
      <a class="category-panel" href="catalog.html?category=${category.id}" data-reveal style="--reveal-delay:${index * 60}ms">
        <img src="${escapeHtml(category.image)}" alt="" loading="lazy" />
        <div><span>${category.count} tools</span><h3>${escapeHtml(category.name)}</h3><p>${escapeHtml(category.note)}</p><i data-lucide="arrow-up-right"></i></div>
      </a>
    `).join("");
  }
}

function renderCatalog() {
  const grid = $("[data-catalog-grid]");
  if (!grid) return;
  const state = {
    category: queryParam("category") || "all",
    term: "",
    platform: "all",
    sort: "featured",
  };
  const categoryHost = $("[data-catalog-categories]");
  if (categoryHost) {
    categoryHost.innerHTML = [{ id: "all", name: "All tools" }, ...categories]
      .map((category) => `<button class="${state.category === category.id ? "is-active" : ""}" type="button" data-catalog-category="${category.id}">${category.name}</button>`)
      .join("");
  }

  const update = () => {
    const visible = products
      .filter((product) => state.category === "all" || product.categoryId === state.category)
      .filter((product) => state.platform === "all" || product.platform === state.platform)
      .filter((product) => !state.term || `${product.name} ${product.sku} ${product.tags.join(" ")} ${Object.values(product.specs).join(" ")}`.toLowerCase().includes(state.term))
      .sort((a, b) => {
        if (state.sort === "price-low") return a.price - b.price;
        if (state.sort === "price-high") return b.price - a.price;
        if (state.sort === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
        return Number(b.featured) - Number(a.featured);
      });
    grid.innerHTML = visible.length
      ? visible.map(productCard).join("")
      : `<div class="catalog-empty"><i data-lucide="scan-search"></i><h2>No tools match the selected specification.</h2><p>Broaden the category, platform or search term.</p><button class="button button--outline" type="button" data-reset-catalog>Reset filters</button></div>`;
    $("[data-catalog-count]").textContent = `${visible.length} products`;
    bindProductActions(grid);
    refreshIcons();
    $("[data-reset-catalog]", grid)?.addEventListener("click", () => {
      state.category = "all";
      state.platform = "all";
      state.term = "";
      state.sort = "featured";
      $("[data-catalog-search]").value = "";
      $("[data-platform]").value = "all";
      $("[data-catalog-sort]").value = "featured";
      $$("[data-catalog-category]").forEach((button) => button.classList.toggle("is-active", button.dataset.catalogCategory === "all"));
      update();
    });
  };

  $$("[data-catalog-category]").forEach((button) => button.addEventListener("click", () => {
    state.category = button.dataset.catalogCategory;
    $$("[data-catalog-category]").forEach((item) => item.classList.toggle("is-active", item === button));
    update();
  }));
  $("[data-catalog-search]").addEventListener("input", (event) => {
    state.term = event.target.value.trim().toLowerCase();
    update();
  });
  $("[data-platform]").addEventListener("change", (event) => {
    state.platform = event.target.value;
    update();
  });
  $("[data-catalog-sort]").addEventListener("change", (event) => {
    state.sort = event.target.value;
    update();
  });
  update();
}

function renderProductPage() {
  const host = $("[data-product-page]");
  if (!host) return;
  const product = productById.get(queryParam("id")) || products[0];
  document.title = `${product.name} · Forgecraft`;
  let quantity = 1;
  let kit = product.moq > 1 ? "Team pack" : "Bare tool";
  const compare = store.get().compare.includes(product.id);

  host.innerHTML = `
    <nav class="breadcrumbs"><a href="index.html">Overview</a><span>/</span><a href="catalog.html">Catalogue</a><span>/</span><a href="catalog.html?category=${product.categoryId}">${escapeHtml(product.category)}</a><span>/</span><span>${escapeHtml(product.sku)}</span></nav>
    <section class="product-detail">
      <div class="product-visual">
        <div class="product-visual__badge"><span>${escapeHtml(product.platform)}</span><strong>${escapeHtml(product.stock)}</strong></div>
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
        <div class="product-visual__specs">
          ${Object.entries(product.specs).slice(0, 3).map(([key, value]) => `<span><small>${escapeHtml(key)}</small><strong>${escapeHtml(value)}</strong></span>`).join("")}
        </div>
      </div>
      <div class="product-detail__copy">
        <div class="product-detail__top"><div><p class="eyebrow">${escapeHtml(product.category)} · ${escapeHtml(product.sku)}</p><div class="product-rating"><span>★★★★★</span><strong>${product.rating}</strong><a href="#specifications">${product.reviews} verified reviews</a></div></div><button class="${compare ? "is-active" : ""}" type="button" data-product-compare><i data-lucide="git-compare-arrows"></i><span>Compare</span></button></div>
        <h1>${escapeHtml(product.name)}</h1>
        <p class="product-lede">${escapeHtml(product.description)}</p>
        <div class="product-price"><strong>${money(product.price)}</strong><span>ex. tax / ${product.moq > 1 ? "kit" : "tool"}</span><small>Volume pricing starts at 25 units</small></div>
        <div class="product-highlights">${product.highlights.map((highlight) => `<span><i data-lucide="check"></i>${escapeHtml(highlight)}</span>`).join("")}</div>
        <div class="product-config">
          <div><span>Configuration</span><strong data-kit-value>${escapeHtml(kit)}</strong></div>
          <div class="config-options"><button class="is-active" type="button" data-kit="${product.moq > 1 ? "Team pack" : "Bare tool"}">${product.moq > 1 ? "Team pack" : "Bare tool"}</button><button type="button" data-kit="Kit + 4.0Ah battery">Kit + 4.0Ah battery</button></div>
        </div>
        <div class="product-actions">
          <div class="quantity quantity--large"><button type="button" data-product-minus aria-label="Decrease"><i data-lucide="minus"></i></button><span data-product-quantity>1</span><button type="button" data-product-plus aria-label="Increase"><i data-lucide="plus"></i></button></div>
          <button class="button button--yellow button--grow" type="button" data-product-add>Add to quote <i data-lucide="file-plus-2"></i></button>
        </div>
        <div class="purchase-assurance"><span><i data-lucide="truck"></i>Dispatch in 24h</span><span><i data-lucide="shield-check"></i>${escapeHtml(product.specs.warranty)}</span><span><i data-lucide="headset"></i>Technical support</span></div>
        <details open><summary>Platform compatibility <i data-lucide="chevron-down"></i></summary><p>This product belongs to the ${escapeHtml(product.platform)} system. Batteries and chargers are shared only with products on the same platform.</p></details>
        <details><summary>What’s in the box <i data-lucide="chevron-down"></i></summary><ul>${product.included.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></details>
        <div class="document-links"><button type="button" data-doc="Product datasheet"><i data-lucide="file-down"></i>Datasheet</button><button type="button" data-doc="Safety and compliance sheet"><i data-lucide="file-check-2"></i>Safety sheet</button><button type="button" data-doc="Service parts diagram"><i data-lucide="settings-2"></i>Parts diagram</button></div>
      </div>
    </section>
    <section class="spec-section" id="specifications">
      <div><p class="eyebrow">Technical data</p><h2>Specified for<br />repeat work.</h2><p>Every figure is verified before release. Documentation remains available through the product’s service life.</p></div>
      <table>${Object.entries(product.specs).map(([key, value]) => `<tr><th>${escapeHtml(key)}</th><td>${escapeHtml(value)}</td></tr>`).join("")}</table>
      <div class="spec-application"><h3>Typical applications</h3><p>${product.categoryId === "power" ? "Installation, assembly, maintenance, fit-out and light construction." : product.categoryId === "hand" ? "Vehicle maintenance, plant service, workshop repair and field assembly." : product.categoryId === "storage" ? "Service vehicles, shared workshops, site setup and tool control." : "Daily site protection, confined-space work, maintenance and night operations."}</p><button class="text-link" type="button" data-doc="Application guide">Download application guide <i data-lucide="arrow-right"></i></button></div>
    </section>
    <section class="related-products"><div class="section-heading"><div><p class="eyebrow">Same system</p><h2>Related tools</h2></div><a class="text-link" href="catalog.html">View catalogue <i data-lucide="arrow-right"></i></a></div><div class="tool-grid">${products.filter((item) => item.id !== product.id && item.categoryId === product.categoryId).slice(0, 3).map(productCard).join("")}</div></section>
  `;

  $$("[data-kit]", host).forEach((button) => button.addEventListener("click", () => {
    kit = button.dataset.kit;
    $("[data-kit-value]", host).textContent = kit;
    $$("[data-kit]", host).forEach((item) => item.classList.toggle("is-active", item === button));
  }));
  $("[data-product-plus]", host).addEventListener("click", () => {
    quantity += 1;
    $("[data-product-quantity]", host).textContent = quantity;
  });
  $("[data-product-minus]", host).addEventListener("click", () => {
    quantity = Math.max(1, quantity - 1);
    $("[data-product-quantity]", host).textContent = quantity;
  });
  $("[data-product-add]", host).addEventListener("click", () => addQuote(product.id, quantity));
  $("[data-product-compare]", host).addEventListener("click", () => {
    toggleCompare(product.id);
    $("[data-product-compare]", host).classList.toggle("is-active", store.get().compare.includes(product.id));
  });
  $$("[data-doc]", host).forEach((button) => button.addEventListener("click", () => toast(`${button.dataset.doc} queued for demonstration download.`)));
  bindProductActions(host);
}

function renderQuotePage() {
  const host = $("[data-quote-page]");
  if (!host) return;
  const quote = store.get().quote;
  const subtotal = quote.reduce((sum, item) => sum + (productById.get(item.id)?.price || 0) * item.quantity, 0);
  const freightEstimate = subtotal ? Math.max(80, Math.round(subtotal * 0.06)) : 0;
  host.innerHTML = `
    <section class="quote-intro"><div><p class="eyebrow">Commercial configuration</p><h1>Build your<br />equipment quote.</h1><p>Configure quantities and delivery requirements. A specialist would validate stock, freight and platform compatibility before issuing the final quotation.</p></div><div class="quote-progress"><span class="is-active">1 <small>Tools</small></span><i></i><span>2 <small>Delivery</small></span><i></i><span>3 <small>Review</small></span></div></section>
    <section class="quote-builder">
      <div class="quote-lines">
        <div class="quote-lines__head"><div><p class="eyebrow">Selected equipment</p><h2>${quoteUnits()} units</h2></div><a href="catalog.html">Add more tools <i data-lucide="plus"></i></a></div>
        ${quote.length ? quote.map((item) => {
          const product = productById.get(item.id);
          return `<article class="quote-line"><img src="${escapeHtml(product.image)}" alt="" /><div><span>${escapeHtml(product.sku)} · ${escapeHtml(product.platform)}</span><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.stock)}</p></div><div class="quantity"><button type="button" data-quote-page-minus="${product.id}" aria-label="Decrease"><i data-lucide="minus"></i></button><span>${item.quantity}</span><button type="button" data-quote-page-plus="${product.id}" aria-label="Increase"><i data-lucide="plus"></i></button></div><strong>${money(product.price * item.quantity)}</strong><button class="icon-button" type="button" data-quote-page-remove="${product.id}" aria-label="Remove"><i data-lucide="trash-2"></i></button></article>`;
        }).join("") : `<div class="quote-empty"><i data-lucide="file-plus-2"></i><h2>Your quote is empty.</h2><p>Choose equipment from the catalogue to start configuring your project.</p><a class="button button--yellow" href="catalog.html">Browse the catalogue</a></div>`}
      </div>
      <aside class="quote-summary">
        <p class="eyebrow">Project summary</p>
        <div><span>Equipment subtotal</span><strong>${money(subtotal)}</strong></div>
        <div><span>Estimated export freight</span><strong>${money(freightEstimate)}</strong></div>
        <div><span>Fleet discount</span><strong>To be confirmed</strong></div>
        <hr />
        <div class="quote-summary__total"><span>Estimated total</span><strong>${money(subtotal + freightEstimate)}</strong><small>Indicative only · taxes excluded</small></div>
        <form data-quote-form>
          <label><span>Destination country</span><select name="destination" required><option>Netherlands</option><option>United States</option><option>Australia</option><option>United Arab Emirates</option><option>Germany</option></select></label>
          <label><span>Business type</span><select name="businessType" required><option>Contracted service fleet</option><option>Dealer / distributor</option><option>Workshop</option><option>Construction company</option><option>Other</option></select></label>
          <label><span>Required by</span><input type="date" name="requiredBy" min="2026-12-05" required /></label>
          <label><span>Business email</span><input type="email" name="email" value="${escapeHtml(accountSeed.email)}" required /></label>
          <button class="button button--dark button--full" type="submit" ${quote.length ? "" : "disabled"}>Request validated quote <i data-lucide="arrow-up-right"></i></button>
        </form>
        <p class="quote-summary__note"><i data-lucide="shield-check"></i>No card details or real order are created in this demo.</p>
      </aside>
    </section>
  `;

  const refresh = () => renderQuotePage();
  $$("[data-quote-page-plus]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => { const item = state.quote.find((entry) => entry.id === button.dataset.quotePagePlus); if (item) item.quantity += 1; return state; });
    updateCounts(); refresh();
  }));
  $$("[data-quote-page-minus]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => { const item = state.quote.find((entry) => entry.id === button.dataset.quotePageMinus); if (item) item.quantity = Math.max(1, item.quantity - 1); return state; });
    updateCounts(); refresh();
  }));
  $$("[data-quote-page-remove]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => { state.quote = state.quote.filter((entry) => entry.id !== button.dataset.quotePageRemove); return state; });
    updateCounts(); refresh();
  }));
  $("[data-quote-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    store.update((state) => { state.quoteRequests.push({ ...data, items: quote, submittedAt: new Date().toISOString() }); return state; });
    toast("Validated quote request saved to this demo.");
    host.querySelector(".quote-summary").innerHTML = `<div class="quote-success"><span><i data-lucide="check"></i></span><p class="eyebrow">Request received</p><h2>RFQ-FC-${Math.floor(1000 + Math.random() * 9000)}</h2><p>Your configured equipment and delivery details have been saved locally. A real account team would now verify stock, freight and lead time.</p><a class="button button--yellow" href="account.html">View account demo <i data-lucide="arrow-right"></i></a></div>`;
    refreshIcons();
  });
}

function renderServicePage() {
  const centersHost = $("[data-service-centers]");
  if (centersHost) {
    centersHost.innerHTML = serviceCenters.map((center, index) => `
      <article>
        <span>${String(index + 1).padStart(2, "0")}</span>
        <div><p>${escapeHtml(center.country)}</p><h3>${escapeHtml(center.city)}</h3><small>${escapeHtml(center.type)}</small></div>
        <strong>${escapeHtml(center.turnaround)}<small>typical turnaround</small></strong>
        <button class="icon-button" type="button" data-service-center="${escapeHtml(center.city)}" aria-label="View ${escapeHtml(center.city)} service center"><i data-lucide="arrow-up-right"></i></button>
      </article>
    `).join("");
    $$("[data-service-center]", centersHost).forEach((button) => {
      button.addEventListener("click", () => toast(`${button.dataset.serviceCenter} partner details opened in the demo.`));
    });
  }

  $$("[data-service-doc]").forEach((button) => {
    button.addEventListener("click", () => toast(`${button.dataset.serviceDoc} opened in the demonstration library.`));
  });

  const warrantyForm = $("[data-warranty-form]");
  warrantyForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(warrantyForm));
    const result = $("[data-warranty-result]");
    store.update((state) => { state.warrantyChecks.push(data); return state; });
    result.hidden = false;
    result.innerHTML = `<div><span><i data-lucide="shield-check"></i></span><div><p class="eyebrow">Warranty active</p><h3>${escapeHtml(data.serial.toUpperCase())}</h3><p>620X Brushless Hammer Drill · Coverage through <strong>18 Nov 2031</strong> · Registered to ${escapeHtml(data.email)}</p></div></div><button class="button button--outline" type="button" data-service-jump>Book service <i data-lucide="arrow-right"></i></button>`;
    refreshIcons();
    $("[data-service-jump]", result).addEventListener("click", () => document.querySelector("#repair").scrollIntoView({ behavior: "smooth" }));
    toast("Warranty record located in the demo database.");
  });

  $("[data-repair-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));
    store.update((state) => { state.serviceRequests.push({ ...data, submittedAt: new Date().toISOString() }); return state; });
    form.innerHTML = `<div class="form-success"><span><i data-lucide="check"></i></span><p class="eyebrow">Service request created</p><h2>SR-${Math.floor(3000 + Math.random() * 900)}</h2><p>Your collection and repair request has been saved in this browser demonstration.</p><button class="button button--outline" type="button" onclick="window.location.reload()">Create another request</button></div>`;
    refreshIcons();
  });
}

function renderAccount() {
  const host = $("[data-account-page]");
  if (!host) return;
  const localQuoteUnits = quoteUnits();
  const localQuotes = store.get().quoteRequests;
  host.innerHTML = `
    <section class="account-hero"><div><p class="eyebrow">Fleet account · ${escapeHtml(accountSeed.tier)}</p><h1>OPERATIONS<br />CONTROL.</h1><p>Quotes, equipment records, warranty status and service tickets for ${escapeHtml(accountSeed.company)}.</p></div><div class="account-id"><span>JH</span><div><strong>${escapeHtml(accountSeed.contact)}</strong><small>${escapeHtml(accountSeed.email)}</small><em>Account manager · Sam Ortega</em></div></div></section>
    <section class="account-kpis"><article><span>Open quotes</span><strong>${2 + localQuotes.length}</strong><small>2 from account team</small></article><article><span>Units in quote list</span><strong>${localQuoteUnits}</strong><small>Local configuration</small></article><article><span>Active orders</span><strong>${accountSeed.orders.length}</strong><small>One arriving this week</small></article><article><span>Registered assets</span><strong>${accountSeed.fleet.length}</strong><small>All warranties active</small></article><article><span>Open service tickets</span><strong>1</strong><small>Technician assigned</small></article></section>
    <div class="account-layout">
      <nav class="account-sidebar"><p>Account workspace</p><button class="is-active" type="button" data-account-tab="quotes">Quotes <span>${2 + localQuotes.length}</span></button><button type="button" data-account-tab="orders">Orders &amp; logistics <span>${accountSeed.orders.length}</span></button><button type="button" data-account-tab="fleet">Fleet registry <span>${accountSeed.fleet.length}</span></button><button type="button" data-account-tab="warranty">Warranty</button><button type="button" data-account-tab="service">Service tickets <span>2</span></button><button type="button" data-account-tab="documents">Documents</button><div><a href="quote.html">Start new quote <i data-lucide="plus"></i></a><a href="service.html#repair">Book a repair <i data-lucide="wrench"></i></a></div></nav>
      <div class="account-content">
        <section class="account-panel is-active" data-account-panel="quotes">
          <div class="panel-heading"><div><p class="eyebrow">Commercial pipeline</p><h2>Quote activity</h2></div><a class="button button--yellow" href="quote.html">New quote <i data-lucide="plus"></i></a></div>
          ${localQuotes.length ? `<div class="local-quote-alert"><i data-lucide="file-clock"></i><div><strong>${localQuotes.length} local draft request${localQuotes.length > 1 ? "s" : ""}</strong><span>Created in this browser demo and waiting for backend processing.</span></div></div>` : ""}
          <div class="account-quotes">${accountSeed.quotes.map((quote) => `<article><div><span>${quote.id}</span><span class="status-pill">${quote.status}</span></div><h3>${escapeHtml(quote.title)}</h3><dl><div><dt>Units</dt><dd>${quote.units}</dd></div><div><dt>Value</dt><dd>${money(quote.value)}</dd></div><div><dt>Expires</dt><dd>${formatDate(quote.expires)}</dd></div></dl><button type="button" data-account-quote="${quote.id}">Review quote <i data-lucide="arrow-up-right"></i></button></article>`).join("")}</div>
        </section>
        <section class="account-panel" data-account-panel="orders"><div class="panel-heading"><div><p class="eyebrow">Shipping visibility</p><h2>Active orders</h2></div><button class="button button--outline" type="button" data-track-order>Track by number <i data-lucide="scan-line"></i></button></div><div class="account-orders">${accountSeed.orders.map((order) => `<article><div class="order-head"><div><span>${order.id}</span><h3>${escapeHtml(order.title)}</h3></div><span class="status-pill">${order.status}</span></div><div class="order-steps"><span class="done">Confirmed</span><i class="${order.progress >= 35 ? "done" : ""}"></i><span class="${order.progress >= 35 ? "done" : ""}">Packed</span><i class="${order.progress >= 65 ? "done" : ""}"></i><span class="${order.progress >= 65 ? "done" : ""}">In transit</span><i class="${order.progress >= 90 ? "done" : ""}"></i><span>Delivered</span></div><div class="order-foot"><span>Tracking <strong>${order.tracking}</strong></span><span>ETA <strong>${formatDate(order.eta)}</strong></span><span>Value <strong>${money(order.value)}</strong></span><button type="button" data-order-track="${order.tracking}">Open tracking <i data-lucide="arrow-right"></i></button></div></article>`).join("")}</div></section>
        <section class="account-panel" data-account-panel="fleet"><div class="panel-heading"><div><p class="eyebrow">Asset control</p><h2>Fleet registry</h2></div><button class="button button--outline" type="button" data-register-asset><i data-lucide="plus"></i> Register asset</button></div><div class="fleet-table"><table><thead><tr><th>Tool</th><th>Serial</th><th>Owner</th><th>Warranty</th><th>Service hours</th><th></th></tr></thead><tbody>${accountSeed.fleet.map((asset) => `<tr><td><strong>${escapeHtml(asset.name)}</strong></td><td>${escapeHtml(asset.serial)}</td><td>${escapeHtml(asset.owner)}</td><td><span class="status-pill">${escapeHtml(asset.warranty)}</span></td><td>${escapeHtml(asset.service)}</td><td><button class="icon-button" type="button" data-asset-open="${asset.serial}" aria-label="Open asset"><i data-lucide="arrow-up-right"></i></button></td></tr>`).join("")}</tbody></table></div></section>
        <section class="account-panel" data-account-panel="warranty"><div class="panel-heading"><div><p class="eyebrow">Coverage</p><h2>Warranty status</h2></div><a class="button button--outline" href="service.html#warranty">Public warranty lookup <i data-lucide="arrow-up-right"></i></a></div><div class="warranty-overview"><article><span>Active coverage</span><strong>3</strong><small>Tools registered to this account</small></article><article><span>Expiring in 90 days</span><strong>0</strong><small>No action required</small></article><article><span>Claims this year</span><strong>1</strong><small>Resolved in 4 days</small></article></div><div class="warranty-list">${accountSeed.fleet.map((asset) => `<article><div><i data-lucide="shield-check"></i><span><strong>${escapeHtml(asset.name)}</strong><small>${escapeHtml(asset.serial)}</small></span></div><span class="status-pill">${escapeHtml(asset.warranty)}</span></article>`).join("")}</div></section>
        <section class="account-panel" data-account-panel="service"><div class="panel-heading"><div><p class="eyebrow">Repair workflow</p><h2>Service tickets</h2></div><a class="button button--yellow" href="service.html#repair">Book repair <i data-lucide="wrench"></i></a></div><div class="ticket-list">${accountSeed.tickets.map((ticket) => `<article><div><span>${ticket.id} · Opened ${formatDate(ticket.opened)}</span><h3>${escapeHtml(ticket.issue)}</h3><p>Asset ${escapeHtml(ticket.asset)}</p></div><span class="status-pill ${ticket.status === "Completed" ? "status-pill--dark" : ""}">${ticket.status}</span><button type="button" data-ticket-open="${ticket.id}">Open ticket <i data-lucide="arrow-right"></i></button></article>`).join("")}</div></section>
        <section class="account-panel" data-account-panel="documents"><div class="panel-heading"><div><p class="eyebrow">Library</p><h2>Technical documents</h2></div><button class="button button--outline" type="button" data-doc-all><i data-lucide="download"></i> Download all</button></div><div class="document-list">${products.slice(0, 5).map((product) => `<article><i data-lucide="file-text"></i><div><strong>${escapeHtml(product.sku)} · ${escapeHtml(product.name)}</strong><span>Datasheet · Safety sheet · Parts diagram</span></div><button class="icon-button" type="button" data-doc="${escapeHtml(product.sku)}" aria-label="Download"><i data-lucide="download"></i></button></article>`).join("")}</div></section>
      </div>
    </div>
  `;

  $$("[data-account-tab]", host).forEach((button) => button.addEventListener("click", () => {
    $$("[data-account-tab]", host).forEach((item) => item.classList.toggle("is-active", item === button));
    $$("[data-account-panel]", host).forEach((panel) => panel.classList.toggle("is-active", panel.dataset.accountPanel === button.dataset.accountTab));
    refreshIcons();
  }));
  $$("[data-account-quote], [data-track-order], [data-order-track], [data-register-asset], [data-asset-open], [data-ticket-open], [data-doc-all], [data-doc]", host).forEach((button) => {
    button.addEventListener("click", () => toast(`${button.dataset.accountQuote || button.dataset.orderTrack || button.dataset.assetOpen || button.dataset.ticketOpen || button.dataset.doc || "Account action"} opened in the demo.`));
  });
}

function bindCommon() {
  $$("[data-open-quote]").forEach((button) => button.addEventListener("click", () => {
    renderQuoteDrawer();
    openDialog($("#quote-drawer"));
  }));
  $$("[data-open-compare]").forEach((button) => button.addEventListener("click", () => {
    renderCompare();
    openDialog($("#compare-dialog"));
  }));
  $("[data-region-selector]")?.addEventListener("click", () => toast("Region selector ready · English / USD"));
  setupMobileNavigation();
  setupGlobalSearch(products, (id) => {
    window.location.href = `product.html?id=${encodeURIComponent(id)}`;
  });
  bindDialogDismissal();
  bindProductActions();
  const selectorRecommendations = [
    ["FC 20V", ["620X Hammer Drill", "450Q Impact Driver", "205L Task Light"], "assets/images/forge-drill.webp"],
    ["Workshop", ["210-Piece Mechanics Set", "901 Rolling Tool Chest", "205L Task Light"], "assets/images/forge-socket-set.webp"],
    ["FC 20V", ["720A Angle Grinder", "SiteDay Safety Kit", "205L Task Light"], "assets/images/forge-safety.webp"],
    ["Workshop", ["330F Folding Workbench", "901 Rolling Tool Chest", "620X Hammer Drill"], "assets/images/forge-toolbox.webp"],
  ];
  $$(".selector-options button").forEach((button, index) => {
    button.addEventListener("click", () => {
      $$(".selector-options button").forEach((item) => item.classList.toggle("is-active", item === button));
      const [platform, tools, image] = selectorRecommendations[index];
      $(".selector-output img").src = image;
      $(".selector-output__label strong").textContent = platform;
      $(".selector-output__tools").innerHTML = tools.map((tool) => `<span>${escapeHtml(tool)}</span>`).join("");
    });
  });
  window.addEventListener("demo-store-change", updateCounts);
}

initI18n();
renderHeader();
renderFooter();
renderGlobalDialogs();
renderHome();
renderCatalog();
renderProductPage();
renderQuotePage();
renderServicePage();
renderAccount();
bindCommon();
renderQuoteDrawer();
renderCompare();
updateCounts();
refreshIcons();
observeReveals();
bindLanguageSelectors(document);
