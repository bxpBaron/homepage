(() => {
  if (document.querySelector("[data-caiyu-contact]")) return;

  const script = document.currentScript;
  const scriptUrl = script?.src ? new URL(script.src) : new URL("/assets/brand/caiyu-brand.js", window.location.origin);
  const logoUrl = new URL("caiyu-logo.png", scriptUrl).href;
  const currentYear = new Date().getFullYear();

  document.body.classList.add("caiyu-unified");
  document.body.dataset.caiyuBrand = "true";

  document.querySelectorAll("img[data-caiyu-logo]").forEach((image) => {
    image.src = logoUrl;
    image.classList.add("caiyu-nav-logo");
    image.alt = image.alt || "才羽科技";
  });

  const dock = document.createElement("aside");
  dock.className = "caiyu-contact-dock";
  dock.dataset.caiyuContact = "";
  dock.innerHTML = `
    <section class="caiyu-contact-panel" id="caiyu-contact-panel" aria-label="联系才羽科技" hidden>
      <header class="caiyu-contact-head">
        <div class="caiyu-contact-brand">
          <img src="${logoUrl}" alt="" width="42" height="42" data-caiyu-logo>
          <div>
            <strong>联系才羽科技</strong>
            <span>软件定制、数字孪生与多端应用</span>
          </div>
        </div>
        <button class="caiyu-contact-close" type="button" data-caiyu-contact-close aria-label="关闭联系方式">×</button>
      </header>
      <div class="caiyu-contact-body">
        <a class="caiyu-contact-link" href="tel:16601166186">
          <span><small>电话 / 微信同号</small><strong>16601166186</strong></span><em>拨打</em>
        </a>
        <a class="caiyu-contact-link" href="tel:16652156969">
          <span><small>项目咨询电话</small><strong>16652156969</strong></span><em>拨打</em>
        </a>
        <a class="caiyu-contact-link" href="mailto:buxiangp@163.com">
          <span><small>项目邮箱</small><strong>buxiangp@163.com</strong></span><em>发送</em>
        </a>
        <a class="caiyu-contact-link" href="https://dezhouopc.com/" target="_blank" rel="noopener noreferrer">
          <span><small>公司官网</small><strong>dezhouopc.com</strong></span><em>访问</em>
        </a>
      </div>
      <p class="caiyu-contact-note">才羽（德州）科技有限公司 · 山东德州<br>© ${currentYear} CAIYU TECHNOLOGY</p>
    </section>
    <button class="caiyu-contact-toggle" type="button" aria-expanded="false" aria-controls="caiyu-contact-panel" data-caiyu-contact-toggle>
      <img src="${logoUrl}" alt="" width="34" height="34" data-caiyu-logo>
      <span>联系才羽</span>
    </button>
  `;
  document.body.append(dock);

  const toggle = dock.querySelector("[data-caiyu-contact-toggle]");
  const panel = dock.querySelector(".caiyu-contact-panel");
  const close = dock.querySelector("[data-caiyu-contact-close]");

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    document.body.classList.toggle("caiyu-contact-open", open);
    if (open) {
      panel.querySelector("a")?.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  close.addEventListener("click", () => {
    setOpen(false);
    toggle.focus({ preventScroll: true });
  });

  document.addEventListener("click", (event) => {
    if (!panel.hidden && !dock.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || panel.hidden) return;
    setOpen(false);
    toggle.focus({ preventScroll: true });
  });
})();
