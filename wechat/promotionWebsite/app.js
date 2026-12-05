import { apps, capabilityGroups, scenarios } from './data.js'

const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
})[char])

const imageFor = (app) => `./assets/shots/${app.id}.webp`
const commerceProducts = [
  { name: '「暮光」大豆蜡香氛', price: 129, image: './assets/products/fragrance.webp' },
  { name: '「弧光」木质台灯', price: 269, image: './assets/products/desk-lamp.webp' },
  { name: '「织屿」手工收纳篮', price: 189, image: './assets/products/storage-basket.webp' },
  { name: '「岩白」手作陶器套装', price: 329, image: './assets/products/tableware-set.webp' },
  { name: '「磁屿」三合一充电座', price: 259, image: './assets/products/charging-dock.webp' },
  { name: '「云感」真无线耳机', price: 499, image: './assets/products/earbuds.webp' },
  { name: '「声场」便携蓝牙音箱', price: 399, image: './assets/products/speaker.webp' },
  { name: '「节律」智能手表', price: 699, image: './assets/products/watch.webp' },
]

let activeApp = 0
let dialogItems = []
let dialogIndex = 0

function refreshIcons() {
  window.lucide?.createIcons()
}

function renderSelector() {
  $('[data-app-selector]').innerHTML = apps.map((app, index) => `
    <button type="button" data-app="${app.id}" class="${index === activeApp ? 'is-active' : ''}">
      <span>${app.number}</span>
      <strong>${esc(app.name)}</strong>
      <small>${esc(app.category)}</small>
    </button>
  `).join('')

  $$('[data-app]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextIndex = apps.findIndex((app) => app.id === button.dataset.app)
      if (nextIndex < 0) return
      activeApp = nextIndex
      renderSelector()
      renderApp()
      refreshIcons()
    })
  })
}

function renderApp() {
  const app = apps[activeApp]
  $('[data-app-image]').src = imageFor(app)
  $('[data-app-image]').alt = `${app.name}微信小程序真实运行截图`
  $('[data-app-number]').textContent = app.number
  $('[data-app-category]').textContent = app.category
  $('[data-app-name]').textContent = app.name
  $('[data-app-headline]').textContent = app.headline
  $('[data-app-description]').textContent = app.description
  $('[data-app-scenario]').textContent = app.scenario
  $('[data-app-metric]').textContent = app.metric
  $('[data-app-tags]').innerHTML = app.tags
    .map((tag) => `<span>${esc(tag)}</span>`)
    .join('')
  renderCommerceProducts(app)
  $('[data-app-progress]').style.width = `${(activeApp + 1) / apps.length * 100}%`

  $$('[data-card-app]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.cardApp === app.id)
  })
}

function renderCommerceProducts(app) {
  const host = $('[data-commerce-products]')
  if (!host) return
  const visible = app.id === 'commerce'
  host.hidden = !visible
  if (!visible) {
    host.innerHTML = ''
    return
  }
  host.innerHTML = commerceProducts.map((product) => `
    <div>
      <img src="${product.image}" alt="${esc(product.name)}" />
      <span>${esc(product.name)}</span>
      <small>¥ ${product.price}</small>
    </div>
  `).join('')
}

function renderAllApps() {
  $('[data-all-apps]').innerHTML = apps.map((app, index) => `
    <button type="button" data-card-app="${app.id}" class="${index === activeApp ? 'is-active' : ''}">
      <span class="card-phone">
        <img src="${imageFor(app)}" alt="${esc(app.name)}微信小程序截图" loading="lazy" />
      </span>
      <strong>${esc(app.name)}</strong>
      <small>${esc(app.category)}</small>
    </button>
  `).join('')

  $$('[data-card-app]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextIndex = apps.findIndex((app) => app.id === button.dataset.cardApp)
      if (nextIndex < 0) return
      activeApp = nextIndex
      renderSelector()
      renderApp()
      refreshIcons()
      $('.app-stage').scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  })
}

function renderCapabilities() {
  $('[data-capability-grid]').innerHTML = capabilityGroups.map((group, index) => `
    <article data-reveal>
      <span>${String(index + 1).padStart(2, '0')}</span>
      <h3>${esc(group.name)}</h3>
      <div>${group.items.map((item) => `<em>${esc(item)}</em>`).join('')}</div>
    </article>
  `).join('')
}

function renderScenarios() {
  $('[data-scenario-grid]').innerHTML = scenarios.map(([name, appId, description], index) => `
    <button type="button" data-scenario-app="${appId}" data-reveal>
      <span>${String(index + 1).padStart(2, '0')}</span>
      <strong>${esc(name)}</strong>
      <p>${esc(description)}</p>
      <i data-lucide="arrow-up-right"></i>
    </button>
  `).join('')

  $$('[data-scenario-app]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextIndex = apps.findIndex((app) => app.id === button.dataset.scenarioApp)
      if (nextIndex < 0) return
      activeApp = nextIndex
      renderSelector()
      renderApp()
      refreshIcons()
      $('.app-stage').scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  })
}

function openDialog(items, index = 0) {
  if (!items.length) return
  dialogItems = items
  dialogIndex = index
  updateDialog()
  const dialog = $('[data-shot-dialog]')
  if (!dialog.open) dialog.showModal()
  document.body.classList.add('dialog-open')
}

function updateDialog() {
  const item = dialogItems[dialogIndex]
  if (!item) return
  $('[data-dialog-label]').textContent = item.label
  $('[data-dialog-title]').textContent = item.title
  $('[data-dialog-image]').src = item.image
  $('[data-dialog-image]').alt = `${item.title}完整截图`
  $('[data-dialog-caption]').textContent = item.caption
  $('[data-dialog-prev]').disabled = dialogItems.length < 2
  $('[data-dialog-next]').disabled = dialogItems.length < 2
}

function openCurrentApp() {
  const items = apps.map((app) => ({
    label: `${app.number} · ${app.category}`,
    title: app.name,
    image: imageFor(app),
    caption: `${app.headline} · ${app.metric}`,
  }))
  openDialog(items, activeApp)
}

function bindDialog() {
  const dialog = $('[data-shot-dialog]')
  $('[data-dialog-close]').addEventListener('click', () => dialog.close())
  $('[data-dialog-prev]').addEventListener('click', () => {
    if (dialogItems.length < 2) return
    dialogIndex = (dialogIndex - 1 + dialogItems.length) % dialogItems.length
    updateDialog()
  })
  $('[data-dialog-next]').addEventListener('click', () => {
    if (dialogItems.length < 2) return
    dialogIndex = (dialogIndex + 1) % dialogItems.length
    updateDialog()
  })
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'))
  document.addEventListener('keydown', (event) => {
    if (!dialog.open) return
    if (event.key === 'ArrowLeft') $('[data-dialog-prev]').click()
    if (event.key === 'ArrowRight') $('[data-dialog-next]').click()
  })
}

function bindGlobal() {
  $('[data-open-app-shot]').addEventListener('click', openCurrentApp)
  $('[data-open-stage-shot]').addEventListener('click', openCurrentApp)
  $('[data-open-capability-shot]').addEventListener('click', () => {
    openDialog([{
      label: 'WECHAT NATIVE CAPABILITIES',
      title: '微信小程序能力中心',
      image: './assets/shots/17-wechat-capabilities.webp',
      caption: '真实检测当前环境，缺少支付、订阅消息、云开发或硬件配置时明确提示。',
    }])
  })

  const mobileButton = $('[data-mobile-menu]')
  mobileButton.addEventListener('click', () => {
    const open = $('[data-nav]').classList.toggle('is-open')
    mobileButton.setAttribute('aria-expanded', String(open))
  })

  $$('.site-nav nav a, .nav-cta').forEach((link) => {
    link.addEventListener('click', () => {
      $('[data-nav]').classList.remove('is-open')
      mobileButton.setAttribute('aria-expanded', 'false')
    })
  })

  window.addEventListener('scroll', () => {
    $('[data-nav]').classList.toggle('is-scrolled', window.scrollY > 20)
  }, { passive: true })
}

function observeReveals() {
  const items = $$('[data-reveal]')
  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'))
    return
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    })
  }, { threshold: 0.12 })

  items.forEach((item) => observer.observe(item))
}

renderSelector()
renderAllApps()
renderApp()
renderCapabilities()
renderScenarios()
bindDialog()
bindGlobal()
refreshIcons()
observeReveals()
