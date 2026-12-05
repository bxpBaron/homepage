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
import { accountSeed, collections, journal, products as seedProducts, testimonials } from "./data.js";

const page = document.body.dataset.page;
const products = seedProducts.filter((product) => product.adminStatus !== "draft");
const productById = new Map(products.map((product) => [product.id, product]));
const store = makeStore("haven", {
  favorites: [],
  project: [],
  quoteRequests: [],
});

const currentProjectUnits = () =>
  store.get().project.reduce((total, item) => total + Number(item.quantity || 0), 0);

function productCard(product, index = 0) {
  const state = store.get();
  const favorite = state.favorites.includes(product.id);
  return `
    <article class="product-card" data-reveal style="--reveal-delay:${(index % 4) * 55}ms">
      <a class="product-card__image" href="product.html?id=${encodeURIComponent(product.id)}" aria-label="View ${escapeHtml(product.name)}">
        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
        ${product.badge ? `<span class="product-badge">${escapeHtml(product.badge)}</span>` : ""}
        <span class="product-card__view">View product <i data-lucide="arrow-up-right"></i></span>
      </a>
      <button class="icon-button product-card__favorite ${favorite ? "is-active" : ""}" type="button"
        data-favorite="${escapeHtml(product.id)}" aria-label="${favorite ? "Remove" : "Add"} ${escapeHtml(product.name)} ${favorite ? "from" : "to"} favorites">
        <i data-lucide="heart"></i>
      </button>
      <div class="product-card__meta">
        <div>
          <p>${escapeHtml(product.category)} · MOQ ${product.moq}</p>
          <h3><a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a></h3>
        </div>
        <p class="product-card__price">${money(product.price)} <small>/ ${product.unit}</small></p>
      </div>
      <div class="product-card__foot">
        <span>${escapeHtml(product.material)}</span>
        <button type="button" data-add-project="${escapeHtml(product.id)}">Add to sample board <i data-lucide="plus"></i></button>
      </div>
    </article>
  `;
}

function collectionTile(collection, index) {
  return `
    <a class="collection-tile collection-tile--${index + 1}" href="shop.html?category=${escapeHtml(collection.id)}" data-reveal style="--reveal-delay:${index * 60}ms">
      <img src="${escapeHtml(collection.image)}" alt="${escapeHtml(collection.name)} collection" loading="lazy" />
      <div class="collection-tile__overlay">
        <span>${collection.count} pieces</span>
        <h3>${escapeHtml(collection.name)}</h3>
        <p>${escapeHtml(collection.note)}</p>
        <i data-lucide="arrow-up-right"></i>
      </div>
    </a>
  `;
}

function renderHeader() {
  const host = $("#site-header");
  if (!host) return;
  const nav = [
    ["Home", "index.html", "home"],
    ["Shop", "shop.html", "shop"],
    ["Our craft", "story.html", "story"],
    ["Trade programme", "trade.html", "trade"],
    ["My account", "account.html", "account"],
  ];
  host.innerHTML = `
    <div class="announcement">
      <span>Low-MOQ wholesale · Global dispatch</span>
      <a href="trade.html">Open a trade account <i data-lucide="arrow-right"></i></a>
      <button type="button" data-market-selector>Ship to US / USD <i data-lucide="chevron-down"></i></button>
    </div>
    <header class="site-header">
      <button class="header-menu-button" type="button" data-menu-toggle aria-expanded="false" aria-label="Open navigation">
        <i data-lucide="menu"></i>
      </button>
      <a class="wordmark" href="index.html" aria-label="Haven and Loom home">
        <span>Haven</span><i>&amp;</i><span>Loom</span>
        <small>Objects for considered living</small>
      </a>
      <nav class="desktop-nav" aria-label="Main navigation">
        ${nav.map(([label, href, id]) => `<a class="${page === id ? "is-active" : ""}" href="${href}">${label}</a>`).join("")}
      </nav>
      <div class="header-actions">
        ${languageSelectorHtml()}
        <button class="icon-button" type="button" data-open-search aria-label="Search products"><i data-lucide="search"></i></button>
        <a class="icon-button header-account" href="account.html" aria-label="Open account"><i data-lucide="user-round"></i></a>
        <button class="icon-button header-project" type="button" data-open-project aria-label="Open sample board">
          <i data-lucide="bookmark"></i><span data-project-count>${currentProjectUnits()}</span>
        </button>
      </div>
    </header>
    <nav class="mobile-nav" data-mobile-nav aria-label="Mobile navigation">
      ${nav.map(([label, href, id]) => `<a class="${page === id ? "is-active" : ""}" href="${href}">${label}<i data-lucide="arrow-up-right"></i></a>`).join("")}
      <a href="mailto:trade@havenandloom.example">trade@havenandloom.example</a>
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
      <div>
        <p class="eyebrow">The buying note</p>
        <h2>New collections, material stories and delivery notes.</h2>
      </div>
      <form data-newsletter>
        <label class="sr-only" for="newsletter-email">Business email</label>
        <input id="newsletter-email" type="email" placeholder="Business email" required />
        <button type="submit">Join the list <i data-lucide="arrow-up-right"></i></button>
      </form>
    </section>
    <footer class="site-footer">
      <a class="footer-mark" href="index.html">Haven <i>&amp;</i> Loom</a>
      <div class="footer-links">
        <div>
          <p>Shop</p>
          <a href="shop.html?category=tabletop">Tabletop</a>
          <a href="shop.html?category=textiles">Textiles</a>
          <a href="shop.html?category=storage">Storage</a>
          <a href="shop.html?category=lighting">Lighting</a>
        </div>
        <div>
          <p>Trade</p>
          <a href="trade.html">Wholesale programme</a>
          <a href="trade.html#sampling">Sampling</a>
          <a href="story.html">Our craft</a>
          <a href="account.html">Client account</a>
        </div>
        <div>
          <p>Contact</p>
          <a href="mailto:trade@havenandloom.example">Trade enquiries</a>
          <a href="tel:+865950000000">+86 595 0000 0000</a>
          <span>Xiamen · Dehua · Hanoi</span>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 Haven &amp; Loom. Demonstration storefront.</span>
        <span>USD · Worldwide delivery · <a href="../admin/">Open admin console</a></span>
      </div>
    </footer>
  `;

  $$("[data-newsletter]", host).forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      toast("You’re on the buying note list.");
      form.reset();
    });
  });
}

function renderGlobalDialogs() {
  const host = $("#global-dialogs");
  if (!host) return;
  host.innerHTML = `
    <dialog class="project-dialog" id="project-drawer">
      <div class="drawer-head">
        <div>
          <p class="eyebrow">Working collection</p>
          <h2>Sample board</h2>
        </div>
        <button class="icon-button" type="button" data-close-dialog aria-label="Close sample board"><i data-lucide="x"></i></button>
      </div>
      <div class="drawer-body" data-project-body></div>
      <div class="drawer-foot">
        <p>Sampling fees are credited against your first wholesale order.</p>
        <a class="button button--dark button--full" href="trade.html#sampling">Request samples <i data-lucide="arrow-right"></i></a>
      </div>
    </dialog>
    <dialog class="search-dialog" id="global-search">
      <div class="search-dialog__top">
        <i data-lucide="search"></i>
        <input type="search" placeholder="Search tableware, linen, baskets…" aria-label="Search products" />
        <button class="icon-button" type="button" data-close-dialog aria-label="Close search"><i data-lucide="x"></i></button>
      </div>
      <div class="search-dialog__results" data-search-results></div>
      <div class="search-dialog__foot"><span>Try “stoneware”, “linen” or “hotel”.</span><span>Press Esc to close</span></div>
    </dialog>
    <div class="demo-toasts" aria-live="polite"></div>
  `;
}

function renderProjectDrawer() {
  const body = $("[data-project-body]");
  if (!body) return;
  const project = store.get().project;
  if (!project.length) {
    body.innerHTML = `
      <div class="drawer-empty">
        <span class="empty-icon"><i data-lucide="bookmark"></i></span>
        <h3>Your sample board is empty</h3>
        <p>Add products as you browse and keep material, color and collection ideas together.</p>
        <a class="button button--outline" href="shop.html">Explore the collection</a>
      </div>
    `;
    refreshIcons();
    return;
  }

  body.innerHTML = `
    <div class="project-list">
      ${project.map((item) => {
        const product = productById.get(item.id);
        if (!product) return "";
        return `
          <article class="project-item">
            <img src="${escapeHtml(product.image)}" alt="" />
            <div>
              <span>${escapeHtml(product.sku)}</span>
              <h3>${escapeHtml(product.name)}</h3>
              <p>${escapeHtml(item.color || product.colors[0].name)} · sample</p>
              <div class="quantity" data-quantity>
                <button type="button" data-project-decrease="${product.id}" aria-label="Decrease quantity"><i data-lucide="minus"></i></button>
                <span>${item.quantity}</span>
                <button type="button" data-project-increase="${product.id}" aria-label="Increase quantity"><i data-lucide="plus"></i></button>
              </div>
            </div>
            <button class="icon-button" type="button" data-project-remove="${product.id}" aria-label="Remove ${escapeHtml(product.name)}"><i data-lucide="trash-2"></i></button>
          </article>
        `;
      }).join("")}
    </div>
    <div class="project-summary">
      <span>${currentProjectUnits()} sample units selected</span>
      <strong>Sample credit eligible</strong>
    </div>
  `;
  refreshIcons();
  bindProjectDrawerControls();
}

function addProject(id, quantity = 1, color = "") {
  const product = productById.get(id);
  if (!product) return;
  store.update((state) => {
    const existing = state.project.find((item) => item.id === id);
    if (existing) {
      existing.quantity += quantity;
      if (color) existing.color = color;
    } else {
      state.project.push({ id, quantity, color: color || product.colors[0].name });
    }
    return state;
  });
  updateProjectCount();
  renderProjectDrawer();
  toast(`${product.name} added to your sample board.`);
}

function updateProjectCount() {
  $$("[data-project-count]").forEach((node) => {
    node.textContent = currentProjectUnits();
  });
}

function bindProjectDrawerControls() {
  $$("[data-project-increase]").forEach((button) => {
    button.addEventListener("click", () => {
      store.update((state) => {
        const item = state.project.find((entry) => entry.id === button.dataset.projectIncrease);
        if (item) item.quantity += 1;
        return state;
      });
      updateProjectCount();
      renderProjectDrawer();
    });
  });
  $$("[data-project-decrease]").forEach((button) => {
    button.addEventListener("click", () => {
      store.update((state) => {
        const item = state.project.find((entry) => entry.id === button.dataset.projectDecrease);
        if (item) item.quantity = Math.max(1, item.quantity - 1);
        return state;
      });
      updateProjectCount();
      renderProjectDrawer();
    });
  });
  $$("[data-project-remove]").forEach((button) => {
    button.addEventListener("click", () => {
      store.update((state) => {
        state.project = state.project.filter((entry) => entry.id !== button.dataset.projectRemove);
        return state;
      });
      updateProjectCount();
      renderProjectDrawer();
    });
  });
}

function bindProductActions(root = document) {
  $$("[data-add-project]", root).forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      addProject(button.dataset.addProject);
    });
  });
  $$("[data-favorite]", root).forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const id = button.dataset.favorite;
      let added = false;
      store.update((state) => {
        if (state.favorites.includes(id)) {
          state.favorites = state.favorites.filter((item) => item !== id);
        } else {
          state.favorites.push(id);
          added = true;
        }
        return state;
      });
      button.classList.toggle("is-active", added);
      toast(added ? "Saved to your favorites." : "Removed from favorites.");
    });
  });
}

function renderHome() {
  const featuredHost = $("[data-featured-products]");
  if (featuredHost) featuredHost.innerHTML = products.filter((product) => product.featured).slice(0, 4).map(productCard).join("");

  const collectionsHost = $("[data-collections]");
  if (collectionsHost) collectionsHost.innerHTML = collections.slice(0, 3).map(collectionTile).join("");

  const journalHost = $("[data-journal]");
  if (journalHost) {
    journalHost.innerHTML = journal.map((story, index) => `
      <article class="journal-card" data-reveal style="--reveal-delay:${index * 60}ms">
        <img src="${escapeHtml(story.image)}" alt="" loading="lazy" />
        <p>${escapeHtml(story.tag)}</p>
        <h3>${escapeHtml(story.title)}</h3>
        <a href="story.html">Read the story <i data-lucide="arrow-up-right"></i></a>
      </article>
    `).join("");
  }

  const testimonialHost = $("[data-testimonials]");
  if (testimonialHost) {
    testimonialHost.innerHTML = testimonials.map((item) => `
      <blockquote>
        <p>“${escapeHtml(item.quote)}”</p>
        <footer><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.role)}</span></footer>
      </blockquote>
    `).join("");
  }
}

function renderShop() {
  const grid = $("[data-shop-grid]");
  if (!grid) return;
  const initialCategory = queryParam("category") || "all";
  const state = { category: initialCategory, sort: "featured", stock: false, term: "" };
  const categoryHost = $("[data-shop-categories]");
  if (categoryHost) {
    categoryHost.innerHTML = [{ id: "all", name: "All pieces" }, ...collections]
      .map((collection) => `<button type="button" class="${state.category === collection.id ? "is-active" : ""}" data-category="${collection.id}">${collection.name}</button>`)
      .join("");
  }

  const update = () => {
    const visible = products
      .filter((product) => state.category === "all" || product.collectionId === state.category)
      .filter((product) => !state.term || `${product.name} ${product.material} ${product.tags.join(" ")}`.toLowerCase().includes(state.term))
      .sort((a, b) => {
        if (state.sort === "price-low") return a.price - b.price;
        if (state.sort === "price-high") return b.price - a.price;
        if (state.sort === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
        return Number(b.featured) - Number(a.featured);
      });
    grid.innerHTML = visible.length
      ? visible.map(productCard).join("")
      : `<div class="shop-empty"><i data-lucide="search-x"></i><h2>No pieces match this edit.</h2><p>Clear your filters or search a broader material.</p><button class="button button--outline" type="button" data-clear-filters>Clear filters</button></div>`;
    $("[data-result-count]").textContent = `${visible.length} pieces`;
    bindProductActions(grid);
    refreshIcons();

    $("[data-clear-filters]", grid)?.addEventListener("click", () => {
      state.category = "all";
      state.term = "";
      state.sort = "featured";
      $$("[data-category]").forEach((button) => button.classList.toggle("is-active", button.dataset.category === "all"));
      $("[data-shop-search]").value = "";
      $("[data-sort]").value = "featured";
      update();
    });
  };

  $$("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      $$("[data-category]").forEach((item) => item.classList.toggle("is-active", item === button));
      update();
    });
  });
  $("[data-shop-search]")?.addEventListener("input", (event) => {
    state.term = event.target.value.trim().toLowerCase();
    update();
  });
  $("[data-sort]")?.addEventListener("change", (event) => {
    state.sort = event.target.value;
    update();
  });
  update();
}

function renderProductPage() {
  const host = $("[data-product-page]");
  if (!host) return;
  const product = productById.get(queryParam("id")) || products[0];
  document.title = `${product.name} · Haven & Loom`;
  const favorite = store.get().favorites.includes(product.id);
  let selectedColor = product.colors[0].name;
  let selectedSize = product.sizes[0];
  let quantity = 1;

  host.innerHTML = `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="index.html">Home</a><span>/</span><a href="shop.html">Shop</a><span>/</span><a href="shop.html?category=${product.collectionId}">${escapeHtml(product.category)}</a><span>/</span><span>${escapeHtml(product.name)}</span>
    </nav>
    <section class="product-detail">
      <div class="product-gallery">
        <div class="product-gallery__main"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" /></div>
        <div class="product-gallery__notes">
          <span>${escapeHtml(product.material)}</span>
          <span>${escapeHtml(product.sustainability)}</span>
        </div>
      </div>
      <div class="product-info">
        <div class="product-info__top">
          <p class="eyebrow">${escapeHtml(product.category)} · ${escapeHtml(product.sku)}</p>
          <button class="icon-button ${favorite ? "is-active" : ""}" type="button" data-product-favorite aria-label="Save product"><i data-lucide="heart"></i></button>
        </div>
        <h1>${escapeHtml(product.name)}</h1>
        <div class="product-rating"><span>★★★★★</span><strong>${product.rating}</strong><a href="#reviews">${product.reviews} buyer reviews</a></div>
        <p class="product-lede">${escapeHtml(product.description)}</p>
        <div class="product-price">
          <strong>${money(product.price)}</strong><span>per ${escapeHtml(product.unit)}</span>
          <small>Trade pricing from 250 units</small>
        </div>
        <div class="product-option">
          <div class="option-label"><span>Color</span><strong data-selected-color>${escapeHtml(selectedColor)}</strong></div>
          <div class="swatches">
            ${product.colors.map((color, index) => `<button type="button" class="${index === 0 ? "is-active" : ""}" data-color="${escapeHtml(color.name)}" aria-label="${escapeHtml(color.name)}" style="--swatch:${escapeHtml(color.hex)}"></button>`).join("")}
          </div>
        </div>
        <div class="product-option">
          <div class="option-label"><span>Set / size</span><strong data-selected-size>${escapeHtml(selectedSize)}</strong></div>
          <div class="size-options">
            ${product.sizes.map((size, index) => `<button type="button" class="${index === 0 ? "is-active" : ""}" data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>`).join("")}
          </div>
        </div>
        <div class="product-buy">
          <div class="quantity quantity--large">
            <button type="button" data-product-decrease aria-label="Decrease quantity"><i data-lucide="minus"></i></button>
            <span data-product-quantity>1</span>
            <button type="button" data-product-increase aria-label="Increase quantity"><i data-lucide="plus"></i></button>
          </div>
          <button class="button button--dark button--grow" type="button" data-product-add>Add to sample board <i data-lucide="bookmark"></i></button>
        </div>
        <a class="text-link" href="trade.html#quote">Need 250+ units? Request a wholesale quote <i data-lucide="arrow-right"></i></a>
        <dl class="product-facts">
          <div><dt>Minimum order</dt><dd>${product.moq} ${product.unit}s</dd></div>
          <div><dt>Production lead time</dt><dd>${escapeHtml(product.leadTime)}</dd></div>
          <div><dt>Customization</dt><dd>Color, label &amp; packaging</dd></div>
          <div><dt>Ships from</dt><dd>Xiamen, China</dd></div>
        </dl>
        <details open>
          <summary>Material &amp; care <i data-lucide="chevron-down"></i></summary>
          <p>${escapeHtml(product.material)}. ${escapeHtml(product.care)}</p>
        </details>
        <details>
          <summary>Trade samples <i data-lucide="chevron-down"></i></summary>
          <p>Sample fees are credited against orders above ${money(2500)}. Lead time for stocked samples is 3–5 business days.</p>
        </details>
      </section>
    <section class="product-story">
      <p class="eyebrow">Made to live with</p>
      <h2>Material that reveals itself over time.</h2>
      <p>${escapeHtml(product.story)}</p>
      <div class="product-story__stats">
        <div><strong>30+</strong><span>maker families</span></div>
        <div><strong>100%</strong><span>plastic-free packaging</span></div>
        <div><strong>7–12</strong><span>day express sampling</span></div>
      </div>
    </section>
    <section class="related-products" id="reviews">
      <div class="section-heading">
        <div><p class="eyebrow">Complete the edit</p><h2>Pairs well with</h2></div>
        <a class="text-link" href="shop.html">View all pieces <i data-lucide="arrow-right"></i></a>
      </div>
      <div class="product-grid product-grid--related">
        ${products.filter((item) => item.id !== product.id).slice(0, 4).map(productCard).join("")}
      </div>
    </section>
  `;

  $$("[data-color]", host).forEach((button) => {
    button.addEventListener("click", () => {
      selectedColor = button.dataset.color;
      $("[data-selected-color]", host).textContent = selectedColor;
      $$("[data-color]", host).forEach((item) => item.classList.toggle("is-active", item === button));
    });
  });
  $$("[data-size]", host).forEach((button) => {
    button.addEventListener("click", () => {
      selectedSize = button.dataset.size;
      $("[data-selected-size]", host).textContent = selectedSize;
      $$("[data-size]", host).forEach((item) => item.classList.toggle("is-active", item === button));
    });
  });
  $("[data-product-increase]", host).addEventListener("click", () => {
    quantity += 1;
    $("[data-product-quantity]", host).textContent = quantity;
  });
  $("[data-product-decrease]", host).addEventListener("click", () => {
    quantity = Math.max(1, quantity - 1);
    $("[data-product-quantity]", host).textContent = quantity;
  });
  $("[data-product-add]", host).addEventListener("click", () => addProject(product.id, quantity, `${selectedColor} / ${selectedSize}`));
  $("[data-product-favorite]", host).addEventListener("click", () => {
    let added = false;
    store.update((state) => {
      if (state.favorites.includes(product.id)) {
        state.favorites = state.favorites.filter((id) => id !== product.id);
      } else {
        state.favorites.push(product.id);
        added = true;
      }
      return state;
    });
    $("[data-product-favorite]", host).classList.toggle("is-active", added);
    toast(added ? "Saved to your favorites." : "Removed from favorites.");
  });
  bindProductActions(host);
}

function renderAccount() {
  const host = $("[data-account-page]");
  if (!host) return;
  const project = store.get().project;
  const favoriteProducts = store.get().favorites.map((id) => productById.get(id)).filter(Boolean);

  host.innerHTML = `
    <section class="account-hero">
      <div>
        <p class="eyebrow">Client account · ${escapeHtml(accountSeed.tier)}</p>
        <h1>Good morning, ${escapeHtml(accountSeed.contact.split(" ")[0])}.</h1>
        <p>Keep an eye on samples, quotations, production and deliveries from one place.</p>
      </div>
      <div class="account-hero__meta">
        <img src="assets/images/haven-tableware.webp" alt="" />
        <div><strong>${escapeHtml(accountSeed.company)}</strong><span>${escapeHtml(accountSeed.email)}</span><small>Account manager: Iris Lin</small></div>
      </div>
    </section>
    <nav class="account-tabs" aria-label="Account sections">
      <button class="is-active" type="button" data-account-tab="overview">Overview</button>
      <button type="button" data-account-tab="boards">Project boards <span>${accountSeed.projectBoards.length}</span></button>
      <button type="button" data-account-tab="quotes">Quotes <span>${accountSeed.quotes.length}</span></button>
      <button type="button" data-account-tab="orders">Orders &amp; tracking</button>
      <button type="button" data-account-tab="saved">Saved pieces <span>${favoriteProducts.length}</span></button>
      <button type="button" data-account-tab="messages">Messages</button>
    </nav>
    <div class="account-panels">
      <section class="account-panel is-active" data-account-panel="overview">
        <div class="account-stats">
          <article><span>Open quotes</span><strong>2</strong><small>One awaits approval</small></article>
          <article><span>Active production</span><strong>1</strong><small>62% complete</small></article>
          <article><span>Sample board</span><strong>${project.length}</strong><small>${currentProjectUnits()} sample units</small></article>
          <article><span>Trade credit</span><strong>${money(12000)}</strong><small>Available to use</small></article>
        </div>
        <div class="account-overview-grid">
          <article class="account-card account-card--wide">
            <div class="account-card__head"><div><p class="eyebrow">Next delivery</p><h2>HL-20261018</h2></div><span class="status-pill">In transit</span></div>
            <div class="shipment-map"><span>Dehua</span><i></i><span>Xiamen</span><i></i><span class="is-current">Pacific</span><i></i><span>Long Beach</span></div>
            <div class="shipment-progress"><span style="width:72%"></span></div>
            <div class="shipment-meta"><span>ETD 27 Nov 2026</span><strong>ETA 18 Dec 2026</strong><button type="button" data-shipment-track>Track shipment <i data-lucide="arrow-up-right"></i></button></div>
          </article>
          <article class="account-card">
            <p class="eyebrow">Account manager</p>
            <div class="manager"><span>IL</span><div><strong>Iris Lin</strong><small>Typically replies in 2h</small></div></div>
            <p>I’ve added the new glaze samples to your Spring board. Let me know which direction feels right.</p>
            <button class="button button--outline button--full" type="button" data-message-manager>Send a message</button>
          </article>
        </div>
      </section>
      <section class="account-panel" data-account-panel="boards">
        <div class="panel-heading"><div><p class="eyebrow">Collections in progress</p><h2>Project boards</h2></div><a class="button button--dark" href="shop.html">Add pieces <i data-lucide="plus"></i></a></div>
        <div class="board-grid">
          ${accountSeed.projectBoards.map((board) => `
            <article class="board-card">
              <img src="${escapeHtml(board.cover)}" alt="" />
              <div><span>${board.items} pieces · Updated ${formatDate(board.updated)}</span><h3>${escapeHtml(board.name)}</h3><a href="shop.html">Open board <i data-lucide="arrow-up-right"></i></a></div>
            </article>
          `).join("")}
          <article class="board-card board-card--project">
            <img src="assets/images/haven-hero.webp" alt="" />
            <div><span>${project.length} pieces · Local sample board</span><h3>Your current sample edit</h3><button type="button" data-open-project>Review sample board <i data-lucide="arrow-up-right"></i></button></div>
          </article>
        </div>
      </section>
      <section class="account-panel" data-account-panel="quotes">
        <div class="panel-heading"><div><p class="eyebrow">Trade pricing</p><h2>Quotations</h2></div><a class="text-link" href="trade.html#quote">Request a quote <i data-lucide="arrow-right"></i></a></div>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead><tr><th>Quote</th><th>Collection</th><th>Units</th><th>Value</th><th>Valid until</th><th>Status</th><th></th></tr></thead>
            <tbody>${accountSeed.quotes.map((quote) => `<tr><td><strong>${quote.id}</strong></td><td>${quote.title}</td><td>${quote.units}</td><td>${money(quote.value)}</td><td>${formatDate(quote.validUntil)}</td><td><span class="status-pill ${quote.status === "Converted" ? "status-pill--dark" : ""}">${quote.status}</span></td><td><button class="icon-button" type="button" data-quote-open="${quote.id}" aria-label="Open quote"><i data-lucide="arrow-up-right"></i></button></td></tr>`).join("")}</tbody>
          </table>
        </div>
      </section>
      <section class="account-panel" data-account-panel="orders">
        <div class="panel-heading"><div><p class="eyebrow">Production &amp; shipping</p><h2>Your orders</h2></div><button class="button button--outline" type="button" data-order-search><i data-lucide="package-search"></i> Track another order</button></div>
        <div class="order-list">
          ${accountSeed.orders.map((order) => `
            <article class="order-card">
              <div class="order-card__head"><div><span>${order.id}</span><h3>${order.title}</h3></div><span class="status-pill">${order.status}</span></div>
              <div class="order-progress"><span style="width:${order.progress}%"></span></div>
              <div class="order-meta"><span>Order value <strong>${money(order.value)}</strong></span><span>Estimated arrival <strong>${formatDate(order.eta)}</strong></span><button type="button" data-order-detail="${order.id}">View timeline <i data-lucide="arrow-right"></i></button></div>
            </article>
          `).join("")}
        </div>
      </section>
      <section class="account-panel" data-account-panel="saved">
        <div class="panel-heading"><div><p class="eyebrow">Your shortlist</p><h2>Saved pieces</h2></div><a class="text-link" href="shop.html">Keep exploring <i data-lucide="arrow-right"></i></a></div>
        <div class="product-grid product-grid--account" data-saved-products>${favoriteProducts.length ? favoriteProducts.map(productCard).join("") : `<div class="shop-empty"><i data-lucide="heart"></i><h2>No saved pieces yet.</h2><p>Tap the heart on any product to keep it here.</p><a class="button button--outline" href="shop.html">Explore products</a></div>`}</div>
      </section>
      <section class="account-panel" data-account-panel="messages">
        <div class="panel-heading"><div><p class="eyebrow">Account support</p><h2>Messages</h2></div><span class="status-pill">Iris is online</span></div>
        <div class="message-layout">
          <div class="message-thread">
            <div class="message message--incoming"><span>IL</span><div><p>I’ve uploaded the revised quote for your Spring tabletop edit. The new kiln schedule is included.</p><small>Today, 09:42</small></div></div>
            <div class="message message--outgoing"><div><p>Perfect. Could we add two more glaze options to the sample request?</p><small>Today, 10:08</small></div><span>AC</span></div>
            <div class="message message--incoming"><span>IL</span><div><p>Of course. I’ll prepare Moss and Chalk and send the sample invoice shortly.</p><small>Today, 10:14</small></div></div>
          </div>
          <form class="message-form" data-message-form><textarea rows="3" placeholder="Write a message to Iris…" required></textarea><button class="button button--dark" type="submit">Send <i data-lucide="send"></i></button></form>
        </div>
      </section>
    </div>
  `;

  $$("[data-account-tab]", host).forEach((button) => {
    button.addEventListener("click", () => {
      $$("[data-account-tab]", host).forEach((item) => item.classList.toggle("is-active", item === button));
      $$("[data-account-panel]", host).forEach((panel) => panel.classList.toggle("is-active", panel.dataset.accountPanel === button.dataset.accountTab));
      refreshIcons();
    });
  });
  bindProductActions(host);
  $("[data-message-manager]", host)?.addEventListener("click", () => $("[data-account-tab='messages']", host).click());
  $("[data-message-form]", host)?.addEventListener("submit", (event) => {
    event.preventDefault();
    event.target.reset();
    toast("Message sent to your account manager.");
  });
  $$("[data-quote-open]", host).forEach((button) => button.addEventListener("click", () => toast(`Opening demonstration quote ${button.dataset.quoteOpen}.`)));
  $$("[data-order-detail]", host).forEach((button) => button.addEventListener("click", () => toast(`Opening the live timeline for ${button.dataset.orderDetail}.`)));
  $("[data-order-search]", host)?.addEventListener("click", () => toast("Order lookup is ready for backend integration."));
  $("[data-shipment-track]", host)?.addEventListener("click", () => toast("Live shipment timeline opened in the demo."));
}

function bindTradeForm() {
  const form = $("[data-trade-form]");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    store.update((state) => {
      state.quoteRequests.push({ ...data, submittedAt: new Date().toISOString() });
      return state;
    });
    form.innerHTML = `
      <div class="form-success">
        <span><i data-lucide="check"></i></span>
        <p class="eyebrow">Enquiry received</p>
        <h2>Thank you, ${escapeHtml(data.company)}.</h2>
        <p>Your brief has been saved in this browser. A trade specialist would normally reply within one business day.</p>
        <button class="button button--outline" type="button" data-reset-trade>Send another enquiry</button>
      </div>
    `;
    refreshIcons();
    $("[data-reset-trade]", form).addEventListener("click", () => window.location.reload());
    toast("Trade enquiry saved to the client demo.");
  });
}

function bindCommonActions() {
  $$("[data-open-project]").forEach((button) => {
    button.addEventListener("click", () => {
      renderProjectDrawer();
      openDialog($("#project-drawer"));
    });
  });
  $("[data-market-selector]")?.addEventListener("click", () => toast("Market selector ready · US / USD"));
  bindDialogDismissal();
  setupMobileNavigation();
  setupGlobalSearch(products, (id) => {
    window.location.href = `product.html?id=${encodeURIComponent(id)}`;
  });
  window.addEventListener("demo-store-change", updateProjectCount);
  bindProductActions();
  bindTradeForm();
}

initI18n();
renderHeader();
renderFooter();
renderGlobalDialogs();
renderHome();
renderShop();
renderProductPage();
renderAccount();
bindCommonActions();
renderProjectDrawer();
refreshIcons();
observeReveals();
bindLanguageSelectors(document);
