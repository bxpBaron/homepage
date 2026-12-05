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
import { accountSeed, categories, products as seedProducts, reviews, supportArticles } from "./data.js";

const page = document.body.dataset.page;
const products = seedProducts.filter((product) => product.adminStatus !== "draft");
const productById = new Map(products.map((product) => [product.id, product]));
const store = makeStore("kinetiq", {
  bag: [],
  saved: [],
  compare: [],
  coupon: "",
  orders: [],
  registeredDevices: [],
  supportRequests: [],
});

const bagCount = () => store.get().bag.reduce((total, item) => total + Number(item.quantity || 0), 0);
const bagSubtotal = () =>
  store.get().bag.reduce((total, item) => total + (productById.get(item.id)?.price || 0) * item.quantity, 0);

function productCard(product, index = 0) {
  const state = store.get();
  const saved = state.saved.includes(product.id);
  const compare = state.compare.includes(product.id);
  return `
    <article class="product-card" data-reveal style="--delay:${(index % 4) * 55}ms">
      <div class="product-card__visual">
        <a href="product.html?id=${encodeURIComponent(product.id)}" aria-label="View ${escapeHtml(product.name)}">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
        </a>
        ${product.badge ? `<span class="product-card__badge">${escapeHtml(product.badge)}</span>` : ""}
        <button class="wishlist-button ${saved ? "is-active" : ""}" type="button" data-save="${product.id}" aria-label="${saved ? "Remove from" : "Add to"} wishlist"><i data-lucide="heart"></i></button>
        <button class="compare-mini ${compare ? "is-active" : ""}" type="button" data-compare="${product.id}" aria-label="Compare ${escapeHtml(product.name)}"><i data-lucide="git-compare-arrows"></i></button>
      </div>
      <div class="product-card__body">
        <div class="product-card__meta"><span>${escapeHtml(product.category)}</span><span>${escapeHtml(product.stock)}</span></div>
        <h3><a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a></h3>
        <p>${escapeHtml(product.short)}</p>
        <div class="rating"><span>★ ${product.rating}</span><a href="product.html?id=${encodeURIComponent(product.id)}#reviews">${product.reviews} reviews</a></div>
        <div class="product-card__colors">${product.colors.map((color) => `<i style="--color:${color.hex}" title="${escapeHtml(color.name)}"></i>`).join("")}<span>${product.colors.length} color${product.colors.length > 1 ? "s" : ""}</span></div>
        <div class="product-card__buy">
          <div><strong>${money(product.price)}</strong>${product.compareAt ? `<del>${money(product.compareAt)}</del>` : ""}</div>
          <button type="button" data-add-bag="${product.id}">Add to bag <i data-lucide="plus"></i></button>
        </div>
      </div>
    </article>
  `;
}

function renderHeader() {
  const host = $("#site-header");
  if (!host) return;
  const nav = [
    ["Shop", "shop.html", "shop"],
    ["Audio", "shop.html?category=audio", ""],
    ["Power", "shop.html?category=power", ""],
    ["Wearables", "shop.html?category=wearables", ""],
    ["Support", "support.html", "support"],
  ];
  host.innerHTML = `
    <div class="promo-bar">
      <span>Free delivery over $120</span>
      <span>30-day returns</span>
      <a href="account.html">Join KINETIQ+ <i data-lucide="sparkles"></i></a>
    </div>
    <header class="site-header">
      <button class="header-menu" type="button" data-menu-toggle aria-expanded="false" aria-label="Open navigation"><i data-lucide="menu"></i></button>
      <a class="brand" href="index.html" aria-label="KINETIQ home">
        <span class="brand__mark">K</span><strong>KINETIQ</strong><small>Everyday technology, tuned.</small>
      </a>
      <nav class="desktop-nav" aria-label="Main navigation">
        ${nav.map(([label, href, id]) => `<a class="${page === id || (id === "" && window.location.search.includes(href.split("=")[1] || "__none__")) ? "is-active" : ""}" href="${href}">${label}</a>`).join("")}
      </nav>
      <div class="header-actions">
        ${languageSelectorHtml()}
        <button class="icon-button" type="button" data-open-search aria-label="Search products"><i data-lucide="search"></i></button>
        <a class="icon-button account-button" href="account.html" aria-label="Open account"><i data-lucide="circle-user-round"></i></a>
        <button class="icon-button saved-button" type="button" data-open-saved aria-label="Open wishlist"><i data-lucide="heart"></i><span data-saved-count>${store.get().saved.length}</span></button>
        <button class="bag-button" type="button" data-open-bag><i data-lucide="shopping-bag"></i><span>Bag</span><b data-bag-count>${bagCount()}</b></button>
      </div>
    </header>
    <nav class="mobile-nav" data-mobile-nav aria-label="Mobile navigation">
      ${nav.map(([label, href, id]) => `<a class="${page === id ? "is-active" : ""}" href="${href}">${label}<i data-lucide="arrow-up-right"></i></a>`).join("")}
      <a href="account.html">My account<i data-lucide="user-round"></i></a>
      <a href="bag.html">Shopping bag<span data-mobile-bag-count>${bagCount()}</span></a>
      ${languageSelectorHtml()}
      <a class="demo-admin-link" href="../admin/">Open admin console<i data-lucide="settings"></i></a>
    </nav>
  `;
}

function renderFooter() {
  const host = $("#site-footer");
  if (!host) return;
  host.innerHTML = `
    <section class="footer-newsletter">
      <div><span class="eyebrow">Tuned for your inbox</span><h2>New drops.<br />Useful ideas.<br />No noise.</h2></div>
      <form data-newsletter><label><span>Email address</span><input type="email" placeholder="you@example.com" required /></label><button type="submit">Join the signal <i data-lucide="arrow-up-right"></i></button></form>
      <p>Product news, setup guides and early access. Unsubscribe anytime.</p>
    </section>
    <footer class="site-footer">
      <a class="footer-brand" href="index.html">KINETIQ<span>®</span><small>Everyday technology, tuned.</small></a>
      <div class="footer-links">
        <div><p>Shop</p><a href="shop.html?category=audio">Audio</a><a href="shop.html?category=power">Power</a><a href="shop.html?category=wearables">Wearables</a><a href="shop.html?category=smart-home">Smart home</a></div>
        <div><p>Help</p><a href="support.html#compatibility">Compatibility</a><a href="support.html#register">Register a device</a><a href="support.html#returns">Returns</a><a href="account.html">Order status</a></div>
        <div><p>Company</p><a href="index.html#scenario">Our approach</a><a href="support.html#returns">Responsibility</a><a href="mailto:careers@kinetiq.example">Careers</a><a href="mailto:hello@kinetiq.example">Contact</a></div>
      </div>
      <div class="footer-bottom"><span>© 2026 KINETIQ. Demonstration storefront.</span><span>USD · Local demo data · <a href="../admin/">Open admin console</a></span></div>
    </footer>
  `;
  $$("[data-newsletter]", host).forEach((form) => form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.reset();
    toast("You’re on the KINETIQ signal list.");
  }));
}

function renderDialogs() {
  const host = $("#global-dialogs");
  if (!host) return;
  host.innerHTML = `
    <dialog class="side-dialog" id="bag-drawer">
      <div class="dialog-head"><div><p class="eyebrow">Your selection</p><h2>Shopping bag</h2></div><button class="icon-button" type="button" data-close-dialog aria-label="Close bag"><i data-lucide="x"></i></button></div>
      <div class="dialog-body" data-bag-body></div>
      <div class="dialog-foot"><div class="dialog-total"><span>Subtotal</span><strong data-bag-total>$0</strong></div><a class="button button--blue button--full" href="bag.html">Review bag &amp; checkout <i data-lucide="arrow-right"></i></a></div>
    </dialog>
    <dialog class="compare-dialog" id="compare-dialog">
      <div class="dialog-head"><div><p class="eyebrow">Decision helper</p><h2>Compare products</h2></div><button class="icon-button" type="button" data-close-dialog aria-label="Close comparison"><i data-lucide="x"></i></button></div>
      <div data-compare-body></div>
    </dialog>
    <dialog class="search-dialog" id="global-search">
      <div class="search-dialog__top"><i data-lucide="search"></i><input type="search" placeholder="Search headphones, charging, watch…" aria-label="Search products" /><button class="icon-button" type="button" data-close-dialog aria-label="Close search"><i data-lucide="x"></i></button></div>
      <div class="search-dialog__results" data-search-results></div>
      <div class="search-dialog__foot"><span>Try “travel”, “iPhone” or “desk”.</span><span>Press Esc to close</span></div>
    </dialog>
    <div class="demo-toasts" aria-live="polite"></div>
  `;
}

function renderBagDrawer() {
  const host = $("[data-bag-body]");
  if (!host) return;
  const bag = store.get().bag;
  if (!bag.length) {
    host.innerHTML = `<div class="drawer-empty"><span><i data-lucide="shopping-bag"></i></span><h3>Your bag is waiting.</h3><p>Add something useful, well-designed and ready for everyday life.</p><a class="button button--outline" href="shop.html">Browse products</a></div>`;
  } else {
    host.innerHTML = `<div class="bag-list">${bag.map((item) => {
      const product = productById.get(item.id);
      return `<article class="bag-item"><img src="${escapeHtml(product.image)}" alt="" /><div><span>${escapeHtml(product.category)}</span><h3>${escapeHtml(product.name)}</h3><small>${escapeHtml(item.color)}</small><div class="quantity"><button type="button" data-bag-minus="${product.id}" aria-label="Decrease"><i data-lucide="minus"></i></button><span>${item.quantity}</span><button type="button" data-bag-plus="${product.id}" aria-label="Increase"><i data-lucide="plus"></i></button></div></div><strong>${money(product.price * item.quantity)}</strong><button class="icon-button" type="button" data-bag-remove="${product.id}" aria-label="Remove"><i data-lucide="trash-2"></i></button></article>`;
    }).join("")}</div>`;
  }
  $("[data-bag-total]").textContent = money(bagSubtotal());
  bindBagDrawerControls();
  refreshIcons();
}

function addBag(id, quantity = 1, color = "") {
  const product = productById.get(id);
  if (!product) return;
  const selectedColor = color || product.colors[0].name;
  store.update((state) => {
    const existing = state.bag.find((item) => item.id === id && item.color === selectedColor);
    if (existing) existing.quantity += quantity;
    else state.bag.push({ id, quantity, color: selectedColor });
    return state;
  });
  updateCounts();
  renderBagDrawer();
  toast(`${product.name} added to your bag.`);
}

function bindBagDrawerControls() {
  $$("[data-bag-plus]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => {
      const item = state.bag.find((entry) => entry.id === button.dataset.bagPlus);
      if (item) item.quantity += 1;
      return state;
    });
    updateCounts();
    renderBagDrawer();
    if (page === "bag") renderBagPage();
  }));
  $$("[data-bag-minus]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => {
      const item = state.bag.find((entry) => entry.id === button.dataset.bagMinus);
      if (item) item.quantity = Math.max(1, item.quantity - 1);
      return state;
    });
    updateCounts();
    renderBagDrawer();
    if (page === "bag") renderBagPage();
  }));
  $$("[data-bag-remove]").forEach((button) => button.addEventListener("click", () => {
    store.update((state) => {
      state.bag = state.bag.filter((entry) => entry.id !== button.dataset.bagRemove);
      return state;
    });
    updateCounts();
    renderBagDrawer();
    if (page === "bag") renderBagPage();
  }));
}

function updateCounts() {
  $$("[data-bag-count], [data-mobile-bag-count]").forEach((node) => {
    node.textContent = bagCount();
  });
  $$("[data-saved-count]").forEach((node) => {
    node.textContent = store.get().saved.length;
  });
}

function toggleSaved(id) {
  let active = false;
  store.update((state) => {
    if (state.saved.includes(id)) state.saved = state.saved.filter((entry) => entry !== id);
    else {
      state.saved.push(id);
      active = true;
    }
    return state;
  });
  updateCounts();
  toast(active ? "Saved to your wishlist." : "Removed from your wishlist.");
  $$("[data-save]").forEach((button) => {
    if (button.dataset.save === id) button.classList.toggle("is-active", active);
  });
}

function toggleCompare(id) {
  let message = "";
  store.update((state) => {
    if (state.compare.includes(id)) {
      state.compare = state.compare.filter((entry) => entry !== id);
      message = "Removed from comparison.";
    } else if (state.compare.length >= 3) {
      message = "Compare up to three products at once.";
      return state;
    } else {
      state.compare.push(id);
      message = "Added to comparison.";
    }
    return state;
  });
  toast(message, message.includes("three") ? "error" : "default");
  renderCompare();
  $$("[data-compare]").forEach((button) => {
    if (button.dataset.compare === id) {
      button.classList.toggle("is-active", store.get().compare.includes(id));
    }
  });
}

function renderCompare() {
  const host = $("[data-compare-body]");
  if (!host) return;
  const selected = store.get().compare.map((id) => productById.get(id)).filter(Boolean);
  if (!selected.length) {
    host.innerHTML = `<div class="compare-empty"><i data-lucide="git-compare-arrows"></i><h3>Compare the details that matter.</h3><p>Add up to three products to compare battery, compatibility, warranty and features.</p><a class="button button--outline" href="shop.html">Browse products</a></div>`;
  } else {
    host.innerHTML = `<div class="compare-wrap"><table class="compare-table"><thead><tr><th>Product</th>${selected.map((product) => `<th><img src="${escapeHtml(product.image)}" alt="" /><strong>${escapeHtml(product.name)}</strong><span>${money(product.price)}</span><button type="button" data-compare-remove="${product.id}" aria-label="Remove"><i data-lucide="x"></i></button></th>`).join("")}</tr></thead><tbody><tr><th>Best for</th>${selected.map((product) => `<td>${escapeHtml(product.useCases.join(", "))}</td>`).join("")}</tr><tr><th>Battery</th>${selected.map((product) => `<td>${escapeHtml(product.specs["Battery life"] || product.specs.Battery || "Mains powered")}</td>`).join("")}</tr><tr><th>Compatibility</th>${selected.map((product) => `<td>${escapeHtml(product.compatibility.join(" · "))}</td>`).join("")}</tr><tr><th>Warranty</th>${selected.map((product) => `<td>${escapeHtml(product.warranty)}</td>`).join("")}</tr><tr><th>Rating</th>${selected.map((product) => `<td>★ ${product.rating} · ${product.reviews} reviews</td>`).join("")}</tr><tr><th>Action</th>${selected.map((product) => `<td><button class="button button--blue" type="button" data-compare-add="${product.id}">Add to bag</button></td>`).join("")}</tr></tbody></table></div>`;
  }
  refreshIcons();
  $$("[data-compare-remove]").forEach((button) => button.addEventListener("click", () => toggleCompare(button.dataset.compareRemove)));
  $$("[data-compare-add]", host).forEach((button) => button.addEventListener("click", () => addBag(button.dataset.compareAdd)));
}

function bindProductCards(root = document) {
  $$("[data-save]", root).forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    toggleSaved(button.dataset.save);
  }));
  $$("[data-compare]", root).forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    toggleCompare(button.dataset.compare);
  }));
  $$("[data-add-bag]", root).forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    addBag(button.dataset.addBag);
  }));
}

function renderHome() {
  const featured = $("[data-featured-products]");
  if (featured) featured.innerHTML = products.filter((product) => product.featured).slice(0, 4).map(productCard).join("");
  const categoryHost = $("[data-category-grid]");
  if (categoryHost) {
    categoryHost.innerHTML = categories.map((category, index) => `
      <a class="category-card" href="shop.html?category=${category.id}" data-reveal style="--delay:${index * 55}ms">
        <img src="${escapeHtml(category.image)}" alt="" loading="lazy" />
        <div><h3>${escapeHtml(category.name)}</h3><p>${escapeHtml(category.note)}</p><i data-lucide="arrow-up-right"></i></div>
      </a>
    `).join("");
  }
}

function renderShop() {
  const grid = $("[data-shop-grid]");
  if (!grid) return;
  const state = {
    category: queryParam("category") || "all",
    use: "all",
    term: "",
    sort: "featured",
  };
  const categoryHost = $("[data-shop-categories]");
  if (categoryHost) {
    categoryHost.innerHTML = [{ id: "all", name: "All products" }, ...categories]
      .map((category) => `<button type="button" class="${state.category === category.id ? "is-active" : ""}" data-shop-category="${category.id}">${category.name}</button>`)
      .join("");
  }

  const update = () => {
    const visible = products
      .filter((product) => state.category === "all" || product.categoryId === state.category)
      .filter((product) => state.use === "all" || product.useCases.includes(state.use))
      .filter((product) => !state.term || `${product.name} ${product.short} ${product.compatibility.join(" ")} ${product.useCases.join(" ")}`.toLowerCase().includes(state.term))
      .sort((a, b) => {
        if (state.sort === "price-low") return a.price - b.price;
        if (state.sort === "price-high") return b.price - a.price;
        if (state.sort === "rating") return b.rating - a.rating;
        return Number(b.featured) - Number(a.featured);
      });
    grid.innerHTML = visible.length ? visible.map(productCard).join("") : `<div class="shop-empty"><i data-lucide="search-x"></i><h2>No products match that combination.</h2><p>Try another use case or clear the search.</p><button class="button button--outline" type="button" data-reset-shop>Clear filters</button></div>`;
    $("[data-shop-count]").textContent = `${visible.length} products`;
    bindProductCards(grid);
    refreshIcons();
    $("[data-reset-shop]", grid)?.addEventListener("click", () => {
      state.category = "all";
      state.use = "all";
      state.term = "";
      state.sort = "featured";
      $("[data-shop-search]").value = "";
      $("[data-use-case]").value = "all";
      $("[data-shop-sort]").value = "featured";
      $$("[data-shop-category]").forEach((button) => button.classList.toggle("is-active", button.dataset.shopCategory === "all"));
      update();
    });
  };

  $$("[data-shop-category]").forEach((button) => button.addEventListener("click", () => {
    state.category = button.dataset.shopCategory;
    $$("[data-shop-category]").forEach((item) => item.classList.toggle("is-active", item === button));
    update();
  }));
  $("[data-shop-search]").addEventListener("input", (event) => {
    state.term = event.target.value.trim().toLowerCase();
    update();
  });
  $("[data-use-case]").addEventListener("change", (event) => {
    state.use = event.target.value;
    update();
  });
  $("[data-shop-sort]").addEventListener("change", (event) => {
    state.sort = event.target.value;
    update();
  });
  update();
}

function renderProductPage() {
  const host = $("[data-product-page]");
  if (!host) return;
  const product = productById.get(queryParam("id")) || products[0];
  document.title = `${product.name} · KINETIQ`;
  let color = product.colors[0].name;
  let quantity = 1;
  let compatibilityResult = "";
  const saved = store.get().saved.includes(product.id);
  const compare = store.get().compare.includes(product.id);

  host.innerHTML = `
    <nav class="breadcrumbs"><a href="index.html">Home</a><span>/</span><a href="shop.html">Shop</a><span>/</span><a href="shop.html?category=${product.categoryId}">${escapeHtml(product.category)}</a><span>/</span><span>${escapeHtml(product.name)}</span></nav>
    <section class="product-detail">
      <div class="product-gallery">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />
        <span class="product-gallery__tag">${escapeHtml(product.badge || "KINETIQ lab")}</span>
        <div class="gallery-dots"><span class="is-active"></span><span></span><span></span></div>
      </div>
      <div class="product-copy">
        <div class="product-copy__top"><div><p class="eyebrow">${escapeHtml(product.category)} · ${escapeHtml(product.sku)}</p><div class="rating"><span>★ ${product.rating}</span><a href="#reviews">${product.reviews} verified reviews</a></div></div><div><button class="wishlist-button ${saved ? "is-active" : ""}" type="button" data-product-save aria-label="Save product"><i data-lucide="heart"></i></button><button class="compare-mini ${compare ? "is-active" : ""}" type="button" data-product-compare aria-label="Compare product"><i data-lucide="git-compare-arrows"></i></button></div></div>
        <h1>${escapeHtml(product.name)}</h1>
        <p class="product-lede">${escapeHtml(product.description)}</p>
        <div class="product-price"><strong>${money(product.price)}</strong>${product.compareAt ? `<del>${money(product.compareAt)}</del><span>Save ${money(product.compareAt - product.price)}</span>` : `<span>Free delivery over $120</span>`}</div>
        <p class="payment-note">Or 4 interest-free payments of <strong>${money(Math.ceil(product.price / 4))}</strong>.</p>
        <div class="color-choice"><div><span>Color</span><strong data-color-name>${escapeHtml(color)}</strong></div><div>${product.colors.map((item, index) => `<button type="button" class="${index === 0 ? "is-active" : ""}" data-color="${escapeHtml(item.name)}" aria-label="${escapeHtml(item.name)}" style="--swatch:${escapeHtml(item.hex)}"></button>`).join("")}</div></div>
        <div class="feature-pills">${product.features.map((feature) => `<span><i data-lucide="check"></i>${escapeHtml(feature)}</span>`).join("")}</div>
        <div class="product-buy"><div class="quantity quantity--large"><button type="button" data-product-minus aria-label="Decrease"><i data-lucide="minus"></i></button><span data-product-quantity>1</span><button type="button" data-product-plus aria-label="Increase"><i data-lucide="plus"></i></button></div><button class="button button--blue button--grow" type="button" data-product-bag>Add to bag</button></div>
        <button class="button button--dark button--full" type="button" data-buy-now>Buy now <i data-lucide="arrow-right"></i></button>
        <div class="delivery-points"><span><i data-lucide="truck"></i><strong>Free delivery</strong>Orders over $120</span><span><i data-lucide="rotate-ccw"></i><strong>30-day returns</strong>Unopened or faulty</span><span><i data-lucide="shield-check"></i><strong>${escapeHtml(product.warranty)}</strong>Direct support</span></div>
        <div class="compatibility-check">
          <div><i data-lucide="scan-line"></i><p><strong>Check your device</strong>We’ll confirm setup compatibility before you buy.</p></div>
          <form data-compatibility-form><select name="device" aria-label="Device"><option>iPhone 15 / 16</option><option>Android phone</option><option>Windows laptop</option><option>MacBook</option><option>Apple Watch</option></select><button class="button button--outline" type="submit">Check</button></form>
          <p class="compatibility-result" data-compatibility-result hidden>${compatibilityResult}</p>
        </div>
        <details open><summary>What’s in the box <i data-lucide="chevron-down"></i></summary><ul>${product.inBox.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></details>
        <details><summary>Technical specifications <i data-lucide="chevron-down"></i></summary><dl class="inline-specs">${Object.entries(product.specs).map(([key, value]) => `<div><dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl></details>
        <details><summary>Compatibility <i data-lucide="chevron-down"></i></summary><p>${product.compatibility.map(escapeHtml).join(" · ")}</p></details>
      </div>
    </section>
    <section class="product-reviews" id="reviews">
      <div class="review-summary"><span class="eyebrow">Owner reviews</span><strong>${product.rating}</strong><div>★★★★★</div><p>Based on ${product.reviews} verified purchases.</p><button class="button button--outline" type="button" data-write-review>Write a review</button></div>
      <div class="review-cards">${reviews.map((review) => `<article><div><span>★★★★★</span><small>${formatDate(review.date)}</small></div><h3>${escapeHtml(review.title)}</h3><p>${escapeHtml(review.body)}</p><footer><strong>${escapeHtml(review.name)}</strong><span>Verified buyer · ${escapeHtml(review.product)}</span></footer></article>`).join("")}</div>
    </section>
    <section class="product-spec-story"><div><span class="eyebrow">Designed to disappear into your day</span><h2>Less setup.<br />More useful.</h2></div><p>${escapeHtml(product.short)} Every product in the KINETIQ range is designed around ordinary routines, clear controls and the software people already use.</p><div class="story-stat"><strong>${product.warranty.split(" ")[0]}</strong><span>limited warranty</span></div></section>
    <section class="related"><div class="section-heading"><div><span class="eyebrow">From the same system</span><h2>Better together</h2></div><a class="text-link" href="shop.html">Shop all <i data-lucide="arrow-right"></i></a></div><div class="product-grid">${products.filter((item) => item.id !== product.id).slice(0, 4).map(productCard).join("")}</div></section>
  `;

  $$("[data-color]", host).forEach((button) => button.addEventListener("click", () => {
    color = button.dataset.color;
    $("[data-color-name]", host).textContent = color;
    $$("[data-color]", host).forEach((item) => item.classList.toggle("is-active", item === button));
  }));
  $("[data-product-plus]", host).addEventListener("click", () => {
    quantity += 1;
    $("[data-product-quantity]", host).textContent = quantity;
  });
  $("[data-product-minus]", host).addEventListener("click", () => {
    quantity = Math.max(1, quantity - 1);
    $("[data-product-quantity]", host).textContent = quantity;
  });
  $("[data-product-bag]", host).addEventListener("click", () => addBag(product.id, quantity, color));
  $("[data-buy-now]", host).addEventListener("click", () => {
    addBag(product.id, quantity, color);
    window.location.href = "bag.html";
  });
  $("[data-product-save]", host).addEventListener("click", () => {
    toggleSaved(product.id);
    $("[data-product-save]", host).classList.toggle("is-active", store.get().saved.includes(product.id));
  });
  $("[data-product-compare]", host).addEventListener("click", () => {
    toggleCompare(product.id);
    $("[data-product-compare]", host).classList.toggle("is-active", store.get().compare.includes(product.id));
  });
  $("[data-compatibility-form]", host).addEventListener("submit", (event) => {
    event.preventDefault();
    const device = new FormData(event.target).get("device");
    const result = $("[data-compatibility-result]", host);
    result.hidden = false;
    result.innerHTML = `<i data-lucide="circle-check"></i><span><strong>${escapeHtml(device)} is compatible.</strong>Bluetooth pairing, controls and the KINETIQ app are supported.</span>`;
    refreshIcons();
  });
  $("[data-write-review]", host).addEventListener("click", () => toast("Review form opened in the demo."));
  bindProductCards(host);
}

function renderBagPage() {
  const host = $("[data-bag-page]");
  if (!host) return;
  const state = store.get();
  const bag = state.bag;
  const subtotal = bagSubtotal();
  const discount = state.coupon === "FIRST10" ? subtotal * 0.1 : 0;
  const shipping = subtotal >= 120 ? 0 : subtotal ? 9 : 0;
  const tax = Math.round((subtotal - discount + shipping) * 0.08 * 100) / 100;
  const total = subtotal - discount + shipping + tax;

  if (state.orders.length && host.dataset.confirmed === "true") {
    const order = state.orders[0];
    host.innerHTML = `<section class="checkout-complete"><span><i data-lucide="check"></i></span><p class="eyebrow">Order confirmed</p><h1>You’re all set, ${escapeHtml(accountSeed.name.split(" ")[0])}.</h1><p>Order <strong>${escapeHtml(order.id)}</strong> has been saved to this browser demo. A real checkout would now send payment and fulfilment data to the backend.</p><div><a class="button button--blue" href="account.html">Track order <i data-lucide="arrow-right"></i></a><a class="button button--outline" href="shop.html">Keep shopping</a></div></section>`;
    refreshIcons();
    return;
  }

  host.innerHTML = `
    <section class="bag-intro"><div><span class="eyebrow">Secure checkout demo</span><h1>Your bag.<br /><em>Your setup.</em></h1></div><div class="checkout-progress"><span class="is-active">Bag</span><i></i><span class="is-active">Delivery</span><i></i><span>Payment</span></div></section>
    <section class="bag-layout">
      <div class="bag-items">
        <div class="bag-items__head"><h2>${bagCount()} item${bagCount() === 1 ? "" : "s"}</h2><a href="shop.html">Continue shopping <i data-lucide="arrow-right"></i></a></div>
        ${bag.length ? bag.map((item) => {
          const product = productById.get(item.id);
          return `<article class="bag-line"><img src="${escapeHtml(product.image)}" alt="" /><div><span>${escapeHtml(product.sku)}</span><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(item.color)} · ${escapeHtml(product.stock)}</p><button type="button" data-bag-save="${product.id}"><i data-lucide="heart"></i>Save for later</button></div><div class="quantity"><button type="button" data-bag-minus="${product.id}" aria-label="Decrease"><i data-lucide="minus"></i></button><span>${item.quantity}</span><button type="button" data-bag-plus="${product.id}" aria-label="Increase"><i data-lucide="plus"></i></button></div><strong>${money(product.price * item.quantity)}</strong><button class="icon-button" type="button" data-bag-remove="${product.id}" aria-label="Remove"><i data-lucide="trash-2"></i></button></article>`;
        }).join("") : `<div class="bag-empty"><i data-lucide="shopping-bag"></i><h2>Your bag is empty.</h2><p>Start with one of our everyday essentials.</p><a class="button button--blue" href="shop.html">Shop all products</a></div>`}
        <button class="gift-option" type="button" data-gift-wrap><i data-lucide="gift"></i><span><strong>Add gift wrapping</strong>Recycled paper, ribbon and a handwritten note. $5.</span><i data-lucide="plus"></i></button>
      </div>
      <aside class="checkout-card">
        <div class="checkout-card__head"><span class="eyebrow">Order summary</span><span>${bagCount()} items</span></div>
        <div class="free-shipping"><div><span>${subtotal >= 120 ? "Free delivery unlocked" : `${money(120 - subtotal)} away from free delivery`}</span><strong>${Math.min(100, Math.round((subtotal / 120) * 100))}%</strong></div><i><span style="width:${Math.min(100, (subtotal / 120) * 100)}%"></span></i></div>
        <div class="totals"><div><span>Subtotal</span><strong>${money(subtotal)}</strong></div><div><span>Delivery</span><strong>${shipping ? money(shipping) : "Free"}</strong></div><div><span>Estimated tax</span><strong>${money(tax)}</strong></div>${discount ? `<div class="discount"><span>FIRST10</span><strong>−${money(discount)}</strong></div>` : ""}</div>
        <div class="coupon"><label><i data-lucide="ticket-percent"></i><input type="text" placeholder="Promo code" value="${escapeHtml(state.coupon)}" data-coupon-input /></label><button type="button" data-apply-coupon>Apply</button></div>
        <div class="checkout-total"><span>Total</span><strong>${money(total)}</strong><small>USD · taxes calculated</small></div>
        <form class="checkout-form" data-checkout-form>
          <div class="checkout-section-title"><span>01</span><h3>Contact</h3></div>
          <label><span>Email</span><input type="email" name="email" value="${escapeHtml(accountSeed.email)}" required /></label>
          <label><span>Phone</span><input name="phone" placeholder="+31 6 1234 5678" required /></label>
          <div class="checkout-section-title"><span>02</span><h3>Delivery</h3></div>
          <div class="form-grid"><label><span>First name</span><input name="firstName" value="Alex" required /></label><label><span>Last name</span><input name="lastName" value="Morgan" required /></label></div>
          <label><span>Address</span><input name="address" value="18 Harbor Street, Apt 4B" required /></label>
          <div class="form-grid"><label><span>City</span><input name="city" value="Rotterdam" required /></label><label><span>Postal code</span><input name="postalCode" value="3011 XD" required /></label></div>
          <label><span>Country</span><select name="country"><option>Netherlands</option><option>Germany</option><option>France</option><option>United Kingdom</option></select></label>
          <div class="checkout-section-title"><span>03</span><h3>Payment</h3></div>
          <div class="payment-options"><label><input type="radio" name="payment" value="card" checked /><span><i data-lucide="credit-card"></i>Card</span></label><label><input type="radio" name="payment" value="paypal" /><span><i data-lucide="wallet-cards"></i>PayPal</span></label><label><input type="radio" name="payment" value="bank" /><span><i data-lucide="landmark"></i>Bank</span></label></div>
          <button class="button button--blue button--full" type="submit" ${bag.length ? "" : "disabled"}>Complete demo checkout <i data-lucide="lock-keyhole"></i></button>
          <p class="secure-note"><i data-lucide="shield-check"></i>Demo only. No payment details are collected or charged.</p>
        </form>
      </aside>
    </section>
  `;

  bindBagDrawerControls();
  $("[data-apply-coupon]", host)?.addEventListener("click", () => {
    const input = $("[data-coupon-input]", host);
    const code = input.value.trim().toUpperCase();
    if (code === "FIRST10") {
      store.update((state) => {
        state.coupon = code;
        return state;
      });
      renderBagPage();
      renderBagDrawer();
      toast("FIRST10 applied: 10% off your order.");
    } else {
      toast("Demo code not recognized. Try FIRST10.", "error");
    }
  });
  $$("[data-bag-save]").forEach((button) => button.addEventListener("click", () => {
    toggleSaved(button.dataset.bagSave);
    store.update((state) => {
      state.bag = state.bag.filter((item) => item.id !== button.dataset.bagSave);
      return state;
    });
    updateCounts();
    renderBagPage();
  }));
  $("[data-gift-wrap]", host)?.addEventListener("click", () => toast("Gift wrapping added for this demonstration."));
  $("[data-checkout-form]", host)?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = Object.fromEntries(new FormData(event.target));
    const order = {
      id: `KQ-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().slice(0, 10),
      status: "Confirmed",
      progress: 12,
      total: Number(total.toFixed(2)),
      eta: "2026-12-12",
      tracking: `QN${Math.floor(1000000 + Math.random() * 9000000)}`,
      items: bag.map((item) => productById.get(item.id)?.name).filter(Boolean),
      ...formData,
    };
    store.update((state) => {
      state.orders.unshift(order);
      state.bag = [];
      state.coupon = "";
      return state;
    });
    host.dataset.confirmed = "true";
    updateCounts();
    renderBagPage();
    renderBagDrawer();
  });
}

function renderSupportPage() {
  const articleHost = $("[data-support-articles]");
  if (articleHost) {
    articleHost.innerHTML = supportArticles.map((article, index) => `
      <a href="#guides" data-support-action="${escapeHtml(article.title)}">
        <span>${String(index + 1).padStart(2, "0")}</span>
        <div><small>${escapeHtml(article.category)} · ${escapeHtml(article.time)}</small><h3>${escapeHtml(article.title)}</h3></div>
        <i data-lucide="arrow-up-right"></i>
      </a>
    `).join("");
  }
  const compatibilityForm = $("[data-support-compatibility]");
  compatibilityForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(compatibilityForm));
    const result = $("[data-support-result]");
    result.hidden = false;
    result.innerHTML = `<i data-lucide="circle-check"></i><div><strong>${escapeHtml(data.device)} works with ${escapeHtml(data.product)}.</strong><p>Core features and the KINETIQ app are supported. Some platform-specific controls may vary.</p></div>`;
    refreshIcons();
  });
  $("[data-register-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));
    store.update((state) => {
      state.registeredDevices.push(data);
      return state;
    });
    form.innerHTML = `<div class="form-success"><span><i data-lucide="check"></i></span><h3>Device registered.</h3><p>Your demonstration warranty record is now available in the account.</p><a class="button button--blue" href="account.html">Open my devices <i data-lucide="arrow-right"></i></a></div>`;
    refreshIcons();
  });
  $$("[data-support-action]").forEach((button) => button.addEventListener("click", () => toast(`${button.dataset.supportAction} opened in the demo.`)));
}

function renderAccount() {
  const host = $("[data-account-page]");
  if (!host) return;
  const state = store.get();
  const savedProducts = state.saved.map((id) => productById.get(id)).filter(Boolean);
  const localOrders = state.orders;
  host.innerHTML = `
    <section class="account-hero"><div><span class="eyebrow">KINETIQ account</span><h1>Hey, ${escapeHtml(accountSeed.name.split(" ")[0])}.</h1><p>Your orders, devices, rewards and support in one quiet place.</p></div><div class="member-card"><span>${escapeHtml(accountSeed.tier)}</span><strong>${accountSeed.rewards.toLocaleString()} <small>points</small></strong><div><i data-lucide="sparkles"></i>Member since 2024</div></div></section>
    <section class="account-stats"><article><span>Active orders</span><strong>${accountSeed.orders.length + localOrders.length}</strong></article><article><span>Registered devices</span><strong>${accountSeed.devices.length + state.registeredDevices.length}</strong></article><article><span>Wishlist</span><strong>${savedProducts.length}</strong></article><article><span>Support cases</span><strong>1</strong></article></section>
    <div class="account-layout"><nav class="account-nav"><button class="is-active" type="button" data-account-tab="overview">Overview</button><button type="button" data-account-tab="orders">Orders</button><button type="button" data-account-tab="devices">My devices</button><button type="button" data-account-tab="wishlist">Wishlist <span>${savedProducts.length}</span></button><button type="button" data-account-tab="rewards">KINETIQ+</button><button type="button" data-account-tab="support">Support</button></nav>
      <div class="account-panels">
        <section class="account-panel is-active" data-account-panel="overview"><div class="panel-heading"><div><span class="eyebrow">Coming up</span><h2>Order in motion</h2></div><a class="button button--outline" href="shop.html">Shop again</a></div><article class="active-order"><div class="active-order__visual"><img src="assets/images/kinetiq-headphones.webp" alt="" /><span>In transit</span></div><div><span>${accountSeed.orders[0].id}</span><h3>${accountSeed.orders[0].items.join(" + ")}</h3><div class="order-track"><i class="done"></i><span class="done">Confirmed</span><i class="done"></i><span class="done">Shipped</span><i class="done"></i><span class="active">In transit</span><i></i><span>Delivered</span></div><div class="active-order__meta"><strong>Arrives ${formatDate(accountSeed.orders[0].eta)}</strong><button type="button" data-track-order="${accountSeed.orders[0].tracking}">Track order <i data-lucide="arrow-right"></i></button></div></div></article><div class="overview-grid"><article><span class="eyebrow">Your next perk</span><h3>128 points to a free Loop Air case.</h3><p>KINETIQ+ points are earned on purchases, device registration and product reviews.</p><button class="button button--outline" type="button" data-account-action="Rewards">View rewards</button></article><article><span class="eyebrow">Device care</span><h3>Pulse One firmware is up to date.</h3><p>v4.8.2 improves multipoint switching and adds a lower-latency call mode.</p><button class="button button--outline" type="button" data-account-action="Firmware">View device</button></article></div></section>
        <section class="account-panel" data-account-panel="orders"><div class="panel-heading"><div><span class="eyebrow">Purchase history</span><h2>Your orders</h2></div><button class="button button--outline" type="button" data-account-action="Order lookup">Find another order</button></div><div class="order-list">${[...localOrders, ...accountSeed.orders].map((order) => `<article><div><span>${order.id} · ${formatDate(order.date)}</span><h3>${escapeHtml(order.items.join(" + "))}</h3><p>${money(order.total)} · ${order.status}</p></div><div><span class="status-pill">${order.status}</span><button type="button" data-order-detail="${order.id}">Details <i data-lucide="arrow-right"></i></button></div></article>`).join("")}</div></section>
        <section class="account-panel" data-account-panel="devices"><div class="panel-heading"><div><span class="eyebrow">Connected products</span><h2>My devices</h2></div><a class="button button--blue" href="support.html#register">Register device <i data-lucide="plus"></i></a></div><div class="device-grid">${[...accountSeed.devices, ...state.registeredDevices.map((device) => ({ name: device.product || "Registered product", serial: device.serial || "Pending", firmware: "Not connected", warranty: "Registration pending" }))].map((device) => `<article><i data-lucide="headphones"></i><div><span>${escapeHtml(device.name)}</span><strong>${escapeHtml(device.serial)}</strong><small>${escapeHtml(device.warranty)}</small></div><div><span>${escapeHtml(device.firmware)}</span><button type="button" data-device-open="${device.serial}">Manage <i data-lucide="arrow-up-right"></i></button></div></article>`).join("")}</div></section>
        <section class="account-panel" data-account-panel="wishlist"><div class="panel-heading"><div><span class="eyebrow">Saved for later</span><h2>Your wishlist</h2></div><a class="text-link" href="shop.html">Find more <i data-lucide="arrow-right"></i></a></div><div class="product-grid">${savedProducts.length ? savedProducts.map(productCard).join("") : `<div class="shop-empty"><i data-lucide="heart"></i><h2>No saved products yet.</h2><p>Tap the heart on anything you want to come back to.</p><a class="button button--outline" href="shop.html">Browse shop</a></div>`}</div></section>
        <section class="account-panel" data-account-panel="rewards"><div class="member-hero"><div><span class="eyebrow">KINETIQ+</span><h2>${accountSeed.rewards.toLocaleString()} points.<br />More useful things.</h2><p>Earn points for purchases and registered products, then spend them on accessories, extended warranty or early access.</p></div><div class="rewards-wheel"><strong>${accountSeed.rewards}</strong><span>available points</span></div></div><div class="reward-list"><article><span>01</span><div><h3>Free Loop Air case</h3><p>1,500 points · 220 remaining</p></div><button type="button" data-account-action="Reward">Redeem</button></article><article><span>02</span><div><h3>Extended warranty +1 year</h3><p>2,500 points · Eligible devices</p></div><button type="button" data-account-action="Warranty">View</button></article><article><span>03</span><div><h3>Early access drop</h3><p>800 points · Next launch</p></div><button type="button" data-account-action="Early access">Use points</button></article></div></section>
        <section class="account-panel" data-account-panel="support"><div class="panel-heading"><div><span class="eyebrow">Help &amp; service</span><h2>Support cases</h2></div><a class="button button--outline" href="support.html">Open help centre <i data-lucide="arrow-up-right"></i></a></div><article class="support-case"><div><span>Case KQ-S-1842 · Opened 3 Dec 2026</span><h3>Pulse One multipoint pairing</h3><p>Latest update: A specialist is preparing setup steps for Windows and iPhone.</p></div><span class="status-pill">In progress</span><button type="button" data-account-action="Support case">Open case <i data-lucide="arrow-right"></i></button></article><div class="support-articles"><h3>Useful guides</h3>${supportArticles.slice(0, 3).map((article) => `<button type="button" data-account-action="${escapeHtml(article.title)}"><span>${escapeHtml(article.category)}</span><strong>${escapeHtml(article.title)}</strong><small>${article.time}</small></button>`).join("")}</div></section>
      </div>
    </div>
  `;

  $$("[data-account-tab]", host).forEach((button) => button.addEventListener("click", () => {
    $$("[data-account-tab]", host).forEach((item) => item.classList.toggle("is-active", item === button));
    $$("[data-account-panel]", host).forEach((panel) => panel.classList.toggle("is-active", panel.dataset.accountPanel === button.dataset.accountTab));
    refreshIcons();
  }));
  const requestedTab = queryParam("tab");
  if (requestedTab) {
    $(`[data-account-tab="${CSS.escape(requestedTab)}"]`, host)?.click();
  }
  bindProductCards(host);
  $$("[data-account-action], [data-track-order], [data-order-detail], [data-device-open]", host).forEach((button) => button.addEventListener("click", () => toast(`${button.dataset.accountAction || button.dataset.trackOrder || button.dataset.orderDetail || button.dataset.deviceOpen} opened in the demo.`)));
}

function bindCommon() {
  $$("[data-open-bag]").forEach((button) => button.addEventListener("click", () => {
    renderBagDrawer();
    openDialog($("#bag-drawer"));
  }));
  $$("[data-open-compare]").forEach((button) => button.addEventListener("click", () => {
    renderCompare();
    openDialog($("#compare-dialog"));
  }));
  $("[data-open-saved]")?.addEventListener("click", () => {
    window.location.href = "account.html?tab=wishlist";
  });
  setupMobileNavigation();
  setupGlobalSearch(products, (id) => {
    window.location.href = `product.html?id=${encodeURIComponent(id)}`;
  });
  const scenarioRecommendations = {
    commute: ["Pulse One ANC Headphones", "Loop Air Wireless Earbuds", "Flux 10K Magnetic Power Bank"],
    focus: ["Beam Smart Desk Light", "Pulse One ANC Headphones", "Orbit Mini Smart Speaker"],
    travel: ["MagCharge Duo 2-in-1", "Pulse One ANC Headphones", "Flux 10K Magnetic Power Bank"],
    fitness: ["Arc Watch S2", "Loop Air Wireless Earbuds", "Flux 10K Magnetic Power Bank"],
  };
  $$("[data-scenario]").forEach((button) => button.addEventListener("click", () => {
    $$("[data-scenario]").forEach((item) => item.classList.toggle("is-active", item === button));
    const picks = scenarioRecommendations[button.dataset.scenario];
    const host = $("[data-scenario-results]");
    host.innerHTML = picks.map((name) => {
      const product = products.find((item) => item.name === name);
      return `<a href="product.html?id=${product.id}"><img src="${product.image}" alt="" /><span><strong>${escapeHtml(product.name)}</strong><small>${money(product.price)}</small></span><i data-lucide="arrow-up-right"></i></a>`;
    }).join("");
    refreshIcons();
  }));
  bindDialogDismissal();
  bindProductCards();
  window.addEventListener("demo-store-change", updateCounts);
}

initI18n();
renderHeader();
renderFooter();
renderDialogs();
renderHome();
renderShop();
renderProductPage();
renderBagPage();
renderSupportPage();
renderAccount();
bindCommon();
renderBagDrawer();
renderCompare();
updateCounts();
refreshIcons();
observeReveals();
bindLanguageSelectors(document);
