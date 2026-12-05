import { apps, capabilities, processSteps, systemScreens } from './data.js?v=20261205-images2'

const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]

const coverFor = (app) => `./assets/covers/${app.id}.webp`
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
})[char])

const categories = ['全部', ...new Set(apps.map((app) => app.category))]
const shopProducts = [
  { name: '「暮光」大豆蜡香氛', category: '家居', price: 129, memberPrice: 116, image: './assets/products/fragrance.webp', badge: 'NEW' },
  { name: '「弧光」木质台灯', category: '家居', price: 269, memberPrice: 242, image: './assets/products/desk-lamp.webp', badge: '热卖' },
  { name: '「织屿」手工收纳篮', category: '家居', price: 189, memberPrice: 170, image: './assets/products/storage-basket.webp' },
  { name: '「岩白」手作陶器套装', category: '礼赠', price: 329, memberPrice: 296, image: './assets/products/tableware-set.webp', badge: '礼赠' },
  { name: '「磁屿」三合一充电座', category: '数码', price: 259, memberPrice: 233, image: './assets/products/charging-dock.webp' },
  { name: '「云感」真无线耳机', category: '通勤', price: 499, memberPrice: 449, image: './assets/products/earbuds.webp', badge: 'NEW' },
  { name: '「声场」便携蓝牙音箱', category: '数码', price: 399, memberPrice: 359, image: './assets/products/speaker.webp' },
  { name: '「节律」智能手表', category: '通勤', price: 699, memberPrice: 629, image: './assets/products/watch.webp', badge: '低库存' },
]
let activeCategory = '全部'
let currentAppIndex = 0
let currentShotIndex = 0
let industryIndex = 0
let activeShowcaseId = apps[0].id
const preloadedImages = []

const demoState = {
  'local-life': { category: '附近美食', cart: 0, selected: 0 },
  'live-commerce': { following: false, liked: false, product: 0, comments: ['主播讲得很清楚', '这个套餐周末能用吗？'] },
  'brand-shop': { tab: '精选', favorite: false, selected: null },
  'short-video': { video: 0, liked: false, followed: false },
  'member-center': { points: 2860, coupon: false, tasks: [false, true, false] },
  booking: { date: 1, slot: '10:30', staff: 0, confirmed: false },
  ranking: { tab: '城市热榜', favorite: null },
  creator: { period: '本月' },
  event: { session: '12.18 14:00', registered: false },
  'short-drama': { episode: 3, followed: false, playing: false },
  'flash-sale': { reminder: false, purchased: false, stock: 18 },
  enterprise: { solution: '数字孪生', submitted: false },
}

const industries = [
  {
    label: '本地生活',
    appId: 'local-life',
    title: '让附近的人，更快找到你。',
    copy: '附近门店、团购套餐、榜单种草、购买清单和到店核销，把线上内容与线下经营连接起来。',
  },
  {
    label: '品牌零售',
    appId: 'brand-shop',
    title: '把品牌调性带进每一次浏览。',
    copy: '品牌首页、系列商品、会员价、收藏、购物袋和订单，适合需要长期经营用户关系的品牌。',
  },
  {
    label: '内容成交',
    appId: 'live-commerce',
    title: '内容不只是曝光，而是成交入口。',
    copy: '直播、短视频、商品卡、优惠券与购买路径协同，让用户从兴趣到下单少走一步。',
  },
  {
    label: '企业获客',
    appId: 'enterprise',
    title: '把复杂能力讲清楚，把商机收回来。',
    copy: '解决方案、案例、能力矩阵和需求表单，适合企业软件、数字孪生、AI 与系统集成服务。',
  },
]

function toast(message) {
  const host = $('[data-toast-host]')
  const item = document.createElement('div')
  item.className = 'toast'
  item.innerHTML = `<i data-lucide="circle-check"></i><span>${escapeHtml(message)}</span>`
  host.append(item)
  window.lucide?.createIcons()
  requestAnimationFrame(() => item.classList.add('is-visible'))
  setTimeout(() => {
    item.classList.remove('is-visible')
    setTimeout(() => item.remove(), 250)
  }, 2300)
}

function refreshIcons() {
  window.lucide?.createIcons()
}

function guardImages(root = document) {
  $$('img', root).forEach((image) => {
    if (image.dataset.loadGuard === 'true') return
    image.dataset.loadGuard = 'true'
    const markFailure = () => {
      image.classList.add('image-load-error')
      image.closest(
        '.showcase-phone, .showcase-device__screen, .hero-phone__screen, .showcase-products > div',
      )?.classList.add('image-load-error')
    }
    image.addEventListener('error', markFailure)
    if (image.complete && image.naturalWidth === 0) markFailure()
  })
}

function scheduleIdle(callback) {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(callback, { timeout: 1800 })
    return
  }
  window.setTimeout(callback, 900)
}

function preloadVisualAssets() {
  const sources = [...new Set([
    ...apps.flatMap((app) => [coverFor(app), app.screenshot, app.detailScreenshot]),
    ...shopProducts.map((product) => product.image),
    ...systemScreens.map((screen) => screen.image),
  ])]
  let cursor = 0
  const loadBatch = () => {
    sources.slice(cursor, cursor + 3).forEach((src) => {
      const image = new Image()
      image.decoding = 'async'
      image.src = src
      preloadedImages.push(image)
    })
    cursor += 3
    if (cursor < sources.length) window.setTimeout(loadBatch, 180)
  }
  scheduleIdle(loadBatch)
}

function renderCapabilities() {
  $('[data-capability-grid]').innerHTML = capabilities.map((item) => `
    <article class="capability-card" data-reveal>
      <span>${item.number}</span>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.description)}</p>
      <div>${item.points.map((point) => `<em>${escapeHtml(point)}</em>`).join('')}</div>
    </article>
  `).join('')
}

function filteredApps() {
  return activeCategory === '全部' ? apps : apps.filter((app) => app.category === activeCategory)
}

function renderShowcaseFilters() {
  const host = $('[data-showcase-filter]')
  host.innerHTML = categories.map((category) => `
    <button type="button" class="${activeCategory === category ? 'is-active' : ''}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>
  `).join('')
  $$('button', host).forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category
      renderShowcaseFilters()
      renderShowcase()
    })
  })
}

function renderShowcase() {
  const visibleApps = filteredApps()
  const track = $('[data-showcase-track]')
  if (!visibleApps.some((app) => app.id === activeShowcaseId)) {
    activeShowcaseId = visibleApps[0]?.id || apps[0].id
  }
  track.innerHTML = visibleApps.map((app, index) => `
    <article class="showcase-card ${app.id === activeShowcaseId ? 'is-active' : ''}" data-app-id="${app.id}" data-reveal>
      <button class="showcase-shot" type="button" data-select-showcase="${app.id}" aria-label="预览${escapeHtml(app.name)}">
        <span class="showcase-phone">
          <img src="${app.screenshot}" alt="${escapeHtml(app.name)}真实运行截图" width="786" height="1704" loading="eager" decoding="async" />
        </span>
        <span class="showcase-shot__index">${app.number}</span>
      </button>
      <button class="showcase-expand" type="button" data-open-app-shot="${app.id}" aria-label="查看${escapeHtml(app.name)}完整截图">
        <i data-lucide="maximize-2"></i>
      </button>
      <div class="showcase-card__meta">
        <span>${app.number} · ${escapeHtml(app.category)}</span>
        <strong>${escapeHtml(app.name)}</strong>
      </div>
    </article>
  `).join('')
  renderShowcaseFeature()
  bindShowcaseEvents()
  updateCarouselProgress()
  refreshIcons()
  observeReveals()
}

function renderShowcaseFeature() {
  const app = apps.find((item) => item.id === activeShowcaseId) || filteredApps()[0] || apps[0]
  activeShowcaseId = app.id
  $('[data-showcase-number]').textContent = app.number
  $('[data-showcase-mark]').textContent = app.mark
  $('[data-showcase-category]').textContent = app.category
  $('[data-showcase-title]').textContent = app.name
  $('[data-showcase-headline]').textContent = app.headline
  $('[data-showcase-description]').textContent = app.description
  $('[data-showcase-metrics]').innerHTML = app.metrics
    .map(([value, label]) => `<div><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></div>`)
    .join('')
  $('[data-showcase-capabilities]').innerHTML = app.capabilities
    .map((item) => `<span><i data-lucide="check"></i>${escapeHtml(item)}</span>`)
    .join('')
  renderShopPreview(app)
  $('[data-showcase-image]').src = app.detailScreenshot
  $('[data-showcase-image]').alt = `${app.name}真实运行截图`
  $$('.showcase-card').forEach((card) => {
    card.classList.toggle('is-active', card.dataset.appId === app.id)
  })
}

function renderShopPreview(app) {
  const host = $('[data-showcase-products]')
  if (!host) return
  const visible = app.id === 'brand-shop'
  host.hidden = !visible
  if (!visible) {
    host.innerHTML = ''
    return
  }
  host.innerHTML = shopProducts.map((product) => `
    <div>
      <img src="${product.image}" alt="${escapeHtml(product.name)}" width="720" height="720" loading="eager" decoding="async" />
      <span>${escapeHtml(product.name)}</span>
      <small>¥ ${product.price}</small>
    </div>
  `).join('')
  guardImages(host)
}

function bindShowcaseEvents() {
  $$('[data-select-showcase]').forEach((button) => {
    button.addEventListener('click', () => {
      activeShowcaseId = button.dataset.selectShowcase
      renderShowcaseFeature()
      updateCarouselProgress()
      button.closest('.showcase-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    })
  })
  $$('[data-open-app-shot]').forEach((button) => {
    button.addEventListener('click', () => openShot(button.dataset.openAppShot))
  })
}

function updateCarouselProgress() {
  const visibleApps = filteredApps()
  const index = Math.max(0, visibleApps.findIndex((app) => app.id === activeShowcaseId))
  const total = Math.max(1, visibleApps.length)
  $('[data-carousel-index]').textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
  $('[data-showcase-progress]').style.width = `${(index + 1) / total * 100}%`
}

function scrollShowcase(direction) {
  const visibleApps = filteredApps()
  if (!visibleApps.length) return
  const currentIndex = Math.max(0, visibleApps.findIndex((app) => app.id === activeShowcaseId))
  const nextIndex = (currentIndex + direction + visibleApps.length) % visibleApps.length
  activeShowcaseId = visibleApps[nextIndex].id
  renderShowcaseFeature()
  updateCarouselProgress()
  $(`[data-select-showcase="${CSS.escape(activeShowcaseId)}"]`)?.scrollIntoView({
    behavior: 'smooth',
    block: 'nearest',
    inline: 'center',
  })
}

function openShot(appId) {
  const index = apps.findIndex((app) => app.id === appId)
  currentShotIndex = index >= 0 ? index : 0
  updateShotDialog()
  const dialog = $('[data-shot-dialog]')
  if (!dialog.open) dialog.showModal()
  document.body.classList.add('dialog-open')
}

function updateShotDialog() {
  const app = apps[currentShotIndex]
  $('[data-dialog-label]').textContent = `${app.mark} · ${app.category}`
  $('[data-dialog-title]').textContent = app.name
  $('[data-dialog-image]').src = app.detailScreenshot
  $('[data-dialog-image]').alt = `${app.name}真实运行截图`
  $('[data-dialog-caption]').textContent = `${app.headline} · ${app.demoHint}`
}

function renderLabSelector() {
  $('[data-lab-selector]').innerHTML = apps.map((app, index) => `
    <button type="button" class="${index === currentAppIndex ? 'is-active' : ''}" data-select-app="${app.id}">
      <span>${app.number}</span>
      <strong>${escapeHtml(app.name)}</strong>
      <small>${app.mark}</small>
    </button>
  `).join('')
  $$('[data-select-app]').forEach((button) => {
    button.addEventListener('click', () => selectApp(button.dataset.selectApp))
  })
}

function selectApp(appId) {
  const index = apps.findIndex((app) => app.id === appId)
  if (index < 0) return
  currentAppIndex = index
  $$('[data-select-app]').forEach((button) => button.classList.toggle('is-active', button.dataset.selectApp === appId))
  renderLab()
  const active = $(`[data-select-app="${CSS.escape(appId)}"]`)
  active?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
}

function renderLab() {
  const app = apps[currentAppIndex]
  $('[data-lab-number]').textContent = app.number
  $('[data-lab-mark]').textContent = app.mark
  $('[data-lab-title]').textContent = app.name
  $('[data-lab-description]').textContent = app.description
  $('[data-lab-metrics]').innerHTML = app.metrics.map(([value, label]) => `<div><strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span></div>`).join('')
  $('[data-lab-capabilities]').innerHTML = app.capabilities.map((item) => `<span><i data-lucide="check"></i>${escapeHtml(item)}</span>`).join('')
  $('[data-lab-hint]').textContent = app.demoHint
  $('[data-lab-scene-title]').textContent = `${app.category}经营场景`
  $('[data-lab-scenario]').textContent = app.scenario
  document.documentElement.style.setProperty('--lab-accent', app.accent)
  document.documentElement.style.setProperty('--lab-soft', app.accentSoft)
  renderPhone(app)
}

function renderPhone(app) {
  const host = $('[data-phone-screen]')
  host.dataset.app = app.id
  host.innerHTML = phoneRenderers[app.id]()
  bindPhoneEvents(host)
  refreshIcons()
}

function phoneShell(app, content, options = {}) {
  const navItems = options.nav || ['首页', '发现', '消息', '我的']
  return `
    <div class="sim-app ${options.className || ''}" style="--accent:${app.accent};--soft:${app.accentSoft}">
      ${content}
      <div class="sim-tabbar">
        ${navItems.map((item, index) => `<button type="button" class="${index === (options.activeNav ?? 0) ? 'is-active' : ''}"><i data-lucide="${['house','compass','message-circle','user-round'][index % 4]}"></i><span>${item}</span></button>`).join('')}
      </div>
    </div>
  `
}

const phoneRenderers = {
  'local-life': () => {
    const app = apps[currentAppIndex]
    const state = demoState['local-life']
    const items = [
      ['山野烤肉双人餐', 188, 286, '4.9', '680m'],
      ['城南咖啡双杯套餐', 49.9, 88, '4.8', '1.2km'],
      ['亲子乐园双人票', 99, 168, '4.7', '2.4km'],
    ]
    return phoneShell(app, `
      <div class="sim-local-hero" style="background-image:url('${coverFor(app)}')">
        <div class="sim-mini-nav"><span>德州 · 城北</span><i data-lucide="map-pin"></i></div>
        <div class="sim-local-copy"><small>附近好店，今天就去</small><strong>城市团购精选</strong><p>到店即用 · 免预约 · 好评优先</p></div>
      </div>
      <div class="sim-chips">
        ${['附近美食', '休闲娱乐', '丽人美发', '亲子'].map((item) => `<button type="button" class="${state.category === item ? 'is-active' : ''}" data-local-category="${item}">${item}</button>`).join('')}
      </div>
      <div class="sim-list-head"><strong>附近热门</strong><span>${items.length} 个套餐</span></div>
      <div class="sim-deal-list">
        ${items.map((item, index) => `<button type="button" class="sim-deal" data-local-select="${index}"><span class="sim-deal-img"></span><span><strong>${item[0]}</strong><small>${item[3]}分 · 已售${500 + index * 220}</small><em>¥${item[1]} <del>¥${item[2]}</del></em></span><b data-add-local>抢</b></button>`).join('')}
      </div>
      <button class="sim-floating-cart" type="button" data-add-local><i data-lucide="shopping-bag"></i><span>购买清单</span><b>${state.cart}</b></button>
    `, { nav: ['首页', '附近', '订单', '我的'] })
  },
  'live-commerce': () => {
    const app = apps[currentAppIndex]
    const state = demoState['live-commerce']
    const products = [
      ['山野烤肉 3-4 人餐', 199, 36],
      ['城市咖啡礼盒', 79, 82],
      ['桌面氛围灯', 169, 0],
    ]
    const product = products[state.product]
    return phoneShell(app, `
      <div class="sim-live-stage" style="background-image:url('${coverFor(app)}')">
        <div class="sim-live-top"><span><i></i>LIVE · 8.6万</span><button type="button" data-live-follow>${state.following ? '已关注' : '+ 关注'}</button></div>
        <div class="sim-live-host"><span>羽</span><div><strong>才羽本地好物</strong><small>直播专享 · 每 10 分钟抽奖</small></div></div>
        <div class="sim-live-messages">${state.comments.slice(-3).map((comment, index) => `<span>用户${index + 1}：${escapeHtml(comment)}</span>`).join('')}</div>
        <div class="sim-live-product"><span class="sim-live-product__img"></span><div><small>讲解中 · ${state.product + 1}/3</small><strong>${product[0]}</strong><em>¥${product[1]}</em></div><button type="button" data-live-product="${(state.product + 1) % products.length}">换商品</button></div>
        <div class="sim-live-bar"><input value="说点什么…" readonly /><button type="button" data-live-like class="${state.liked ? 'is-active' : ''}">♥</button><button type="button" data-live-comment>评论</button><button type="button" data-live-buy>抢购</button></div>
      </div>
    `, { nav: ['直播', '商品', '消息', '我的'], activeNav: 0 })
  },
  'brand-shop': () => {
    const app = apps[currentAppIndex]
    const state = demoState['brand-shop']
    const products = state.tab === '精选'
      ? shopProducts
      : shopProducts.filter((item) => item.category === state.tab)
    return phoneShell(app, `
      <div class="sim-brand-hero" style="background-image:url('${coverFor(app)}')">
        <div class="sim-mini-nav"><strong>CAIYU SELECT</strong><button type="button" data-brand-favorite>${state.favorite ? '已收藏' : '收藏品牌'}</button></div>
        <div><small>Autumn / Winter 2026</small><h2>Less noise,<br />better living.</h2><p>少一点喧闹，多一点生活。</p></div>
      </div>
      <div class="sim-chips sim-chips--brand">${['精选', '家居', '通勤', '礼赠', '数码'].map((item) => `<button type="button" class="${state.tab === item ? 'is-active' : ''}" data-brand-tab="${item}">${item}</button>`).join('')}</div>
      <div class="sim-brand-grid">${products.map((item, index) => `<button type="button" data-brand-product="${index}"><span class="sim-brand-image"><img src="${item.image}" alt="${escapeHtml(item.name)}" />${item.badge ? `<em>${escapeHtml(item.badge)}</em>` : ''}</span><strong>${escapeHtml(item.name)}</strong><span>¥ ${item.price}</span></button>`).join('')}</div>
      ${state.selected !== null && products[state.selected] ? `<div class="sim-inline-panel"><strong>${escapeHtml(products[state.selected].name)}</strong><span>会员到手价 ¥${products[state.selected].memberPrice} · 现货</span><button type="button" data-brand-add>加入购物袋</button></div>` : ''}
    `, { nav: ['首页', '系列', '购物袋', '我的'] })
  },
  'short-video': () => {
    const app = apps[currentAppIndex]
    const state = demoState['short-video']
    const videos = [
      ['把城市里的新店，拍成一条短视频。', '@才羽城市观察', '2.4万'],
      ['一间小店，如何被更多人看见？', '@才羽商业笔记', '1.8万'],
      ['周末去哪儿：城市灵感路线。', '@才羽生活', '1.2万'],
    ]
    const video = videos[state.video]
    return phoneShell(app, `
      <div class="sim-video-stage" style="background-image:url('${coverFor(app)}')" data-video-next>
        <div class="sim-video-tabs"><span>关注</span><strong>推荐</strong><span>附近</span></div>
        <div class="sim-video-side">
          <button type="button" data-video-follow class="${state.followed ? 'is-active' : ''}"><span>羽</span><small>${state.followed ? '已关注' : '关注'}</small></button>
          <button type="button" data-video-like class="${state.liked ? 'is-active' : ''}">♥<small>${video[2]}</small></button>
          <button type="button" data-video-comment">评论<small>862</small></button>
          <button type="button" data-video-share>分享<small></small></button>
        </div>
        <div class="sim-video-copy"><strong>${video[1]}</strong><p>${video[0]}</p><span>#城市新店 #本地生活 #才羽</span></div>
        <div class="sim-video-next">轻触切换下一条</div>
      </div>
    `, { nav: ['首页', '同城', '消息', '我的'] })
  },
  'member-center': () => {
    const app = apps[currentAppIndex]
    const state = demoState['member-center']
    const tasks = [
      ['每日签到', '+10 积分'],
      ['浏览 3 个门店', '+30 积分'],
      ['分享一条短视频', '+20 积分'],
    ]
    return phoneShell(app, `
      <div class="sim-member-head"><strong>羽选会员</strong><span>GOLD 06</span></div>
      <div class="sim-member-card"><small>CAIYU MEMBERSHIP</small><strong>${state.points.toLocaleString()}</strong><span>可用积分</span><div><i style="width:72%"></i></div><p>距离黑金会员还差 1,140 成长值</p></div>
      <button class="sim-member-coupon" type="button" data-member-coupon><strong>¥50</strong><span>会员专享券<br><small>满 299 可用</small></span><em>${state.coupon ? '已领取' : '点击领取'}</em></button>
      <div class="sim-list-head"><strong>会员任务</strong><span>今日</span></div>
      <div class="sim-task-list">${tasks.map((task, index) => `<button type="button" data-member-task="${index}" class="${state.tasks[index] ? 'is-done' : ''}"><span><strong>${task[0]}</strong><small>${task[1]}</small></span><em>${state.tasks[index] ? '已完成' : '去完成'}</em></button>`).join('')}</div>
      <div class="sim-benefits"><span>专属折扣</span><span>生日礼遇</span><span>优先服务</span><span>积分加速</span></div>
    `, { nav: ['首页', '会员', '权益', '我的'], activeNav: 1 })
  },
  booking: () => {
    const app = apps[currentAppIndex]
    const state = demoState.booking
    const dates = ['12.02', '12.03', '12.04', '12.05']
    const slots = ['09:30', '10:00', '10:30', '14:00', '15:30']
    const staffs = [['林川', '高级工程师'], ['周宁', '设备工程师'], ['陈默', '服务工程师']]
    return phoneShell(app, `
      <div class="sim-booking-head"><small>预约服务</small><h2>设备上门检测</h2><p>约 60 分钟 · 免费基础检测</p></div>
      <div class="sim-form-block"><strong>选择日期</strong><div class="sim-date-row">${dates.map((date, index) => `<button type="button" class="${state.date === index ? 'is-active' : ''}" data-booking-date="${index}">${date}</button>`).join('')}</div></div>
      <div class="sim-form-block"><strong>选择时段</strong><div class="sim-slot-grid">${slots.map((slot) => `<button type="button" class="${state.slot === slot ? 'is-active' : ''}" data-booking-slot="${slot}">${slot}</button>`).join('')}</div></div>
      <button class="sim-staff" type="button" data-booking-staff><span>${staffs[state.staff][0].slice(0, 1)}</span><div><strong>${staffs[state.staff][0]} · ${staffs[state.staff][1]}</strong><small>评分 4.9 · 点击更换</small></div><i data-lucide="chevron-right"></i></button>
      <div class="sim-summary-line"><span>预约时间</span><strong>${dates[state.date]} · ${state.slot}</strong></div>
      <button class="sim-primary ${state.confirmed ? 'is-done' : ''}" type="button" data-booking-confirm>${state.confirmed ? '预约成功' : '确认预约'}</button>
    `, { nav: ['首页', '服务', '预约', '我的'], activeNav: 2 })
  },
  ranking: () => {
    const app = apps[currentAppIndex]
    const state = demoState.ranking
    const stores = [['山野烤肉', '烤肉 · 4.9', '+18%'], ['城南咖啡', '咖啡 · 4.8', '+12%'], ['小满料理', '日料 · 4.8', '+9%'], ['麦田烘焙', '烘焙 · 4.7', '+6%']]
    return phoneShell(app, `
      <div class="sim-ranking-hero"><small>德州本地生活</small><h2>城市热榜</h2><div class="sim-chips">${['城市热榜', '附近', '本周新店'].map((tab) => `<button type="button" class="${state.tab === tab ? 'is-active' : ''}" data-ranking-tab="${tab}">${tab}</button>`).join('')}</div></div>
      <div class="sim-podium"><div><span>2</span><strong>城南咖啡</strong></div><div class="first"><span>1</span><strong>山野烤肉</strong></div><div><span>3</span><strong>小满料理</strong></div></div>
      <div class="sim-rank-list">${stores.map((store, index) => `<button type="button" data-ranking-store="${index}" class="${state.favorite === index ? 'is-active' : ''}"><b>${String(index + 1).padStart(2, '0')}</b><span><strong>${store[0]}</strong><small>${store[1]} 分</small></span><em>${store[2]}</em><i data-lucide="heart"></i></button>`).join('')}</div>
    `, { nav: ['热榜', '附近', '收藏', '我的'] })
  },
  creator: () => {
    const app = apps[currentAppIndex]
    const state = demoState.creator
    const data = {
      今日: ['8.6万', '6,820', '+286', '¥1,280'],
      本周: ['42.8万', '2.6万', '+1,120', '¥6,840'],
      本月: ['128.6万', '8.4万', '+3,860', '¥28,600'],
    }[state.period]
    return phoneShell(app, `
      <div class="sim-creator-head"><div><small>创作者中心</small><h2>内容与商业化数据</h2></div><span>羽</span></div>
      <div class="sim-chips">${['今日', '本周', '本月'].map((period) => `<button type="button" class="${state.period === period ? 'is-active' : ''}" data-creator-period="${period}">${period}</button>`).join('')}</div>
      <div class="sim-creator-main"><small>内容播放</small><strong>${data[0]}</strong><em>较上期 +18.6%</em><div class="sim-bars">${[38, 54, 47, 72, 66, 86, 78].map((height) => `<i style="height:${height}%"></i>`).join('')}</div></div>
      <div class="sim-creator-stats"><div><strong>${data[1]}</strong><span>互动</span></div><div><strong>${data[2]}</strong><span>涨粉</span></div><div><strong>${data[3]}</strong><span>收益</span></div></div>
      <div class="sim-list-head"><strong>作品表现</strong><span>近 30 天</span></div>
      <div class="sim-creator-works"><div><strong>城市新店探店视频</strong><span>42.8W 播放 · 6.2% 互动</span></div><div><strong>一间小店如何被看见</strong><span>28.6W 播放 · 5.8% 互动</span></div><div><strong>周末去哪儿</strong><span>18.2W 播放 · 4.9% 互动</span></div></div>
    `, { nav: ['数据', '作品', '收益', '我的'], activeNav: 0 })
  },
  event: () => {
    const app = apps[currentAppIndex]
    const state = demoState.event
    const sessions = ['12.18 14:00', '12.18 19:00', '12.19 14:00']
    return phoneShell(app, `
      <div class="sim-event-hero" style="background-image:url('${coverFor(app)}')"><small>CITY INSPIRATION</small><h2>城市灵感大会</h2><p>12.18 / 德州文化中心</p><span>剩余 36 席</span></div>
      <div class="sim-event-copy"><strong>本地品牌、内容创作与数字化趋势</strong><p>面向本地商家、创作者和品牌运营者的半天线下交流。</p></div>
      <div class="sim-form-block"><strong>选择场次</strong><div class="sim-session-list">${sessions.map((session) => `<button type="button" class="${state.session === session ? 'is-active' : ''}" data-event-session="${session}">${session}</button>`).join('')}</div></div>
      <button class="sim-primary ${state.registered ? 'is-done' : ''}" type="button" data-event-register>${state.registered ? '已报名 · 电子票已生成' : '立即报名'}</button>
    `, { nav: ['活动', '日程', '票夹', '我的'] })
  },
  'short-drama': () => {
    const app = apps[currentAppIndex]
    const state = demoState['short-drama']
    return phoneShell(app, `
      <div class="sim-drama-stage" style="background-image:url('${coverFor(app)}')">
        <div class="sim-mini-nav"><span>都市悬疑</span><button type="button" data-drama-follow>${state.followed ? '已追剧' : '+ 追剧'}</button></div>
        <div class="sim-drama-copy"><small>EP.${String(state.episode).padStart(2, '0')}</small><h2>下一集，<br />故事反转。</h2><p>每周三更新 · AI 辅助创作</p><button type="button" data-drama-play>${state.playing ? 'Ⅱ 正在播放' : '▶ 播放预告'}</button></div>
      </div>
      <div class="sim-episode-row">${[1, 2, 3, 4, 5, 6].map((episode) => `<button type="button" class="${state.episode === episode ? 'is-active' : ''}" data-drama-episode="${episode}">0${episode}</button>`).join('')}</div>
      <div class="sim-drama-info"><strong>剧情简介</strong><p>一笔消失的订单，把三个陌生人带进同一场城市谜局。</p><div><span>品牌合作</span><span>角色关系</span><span>幕后花絮</span></div></div>
    `, { nav: ['剧集', '发现', '追剧', '我的'], activeNav: 0 })
  },
  'flash-sale': () => {
    const app = apps[currentAppIndex]
    const state = demoState['flash-sale']
    const items = [['城市咖啡双杯套餐', 39.9, '16:00'], ['桌面氛围灯', 89, '20:00'], ['轻量通勤托特包', 219, '12:00']]
    const item = items[0]
    return phoneShell(app, `
      <div class="sim-flash-head"><span><i></i>限时秒杀</span><strong>16:00 场</strong><small>02:18:42</small></div>
      <div class="sim-flash-hero" style="background-image:url('${coverFor(app)}')"><small>今日爆款</small><h2>${item[0]}</h2><strong>¥${item[1]}</strong><del>¥88</del></div>
      <div class="sim-stock"><div><span>已抢 82%</span><strong>仅剩 ${state.stock} 件</strong></div><i><span style="width:82%"></span></i></div>
      <button class="sim-primary" type="button" data-flash-buy>${state.purchased ? '抢购成功' : '立即抢购'}</button>
      <button class="sim-secondary" type="button" data-flash-remind>${state.reminder ? '已设置 20:00 场提醒' : '设置下一场提醒'}</button>
      <div class="sim-list-head"><strong>更多场次</strong><span>3 场</span></div>
      <div class="sim-flash-list">${items.slice(1).map((flash) => `<div><span>${flash[2]}</span><strong>${flash[0]}</strong><em>¥${flash[1]}</em></div>`).join('')}</div>
    `, { nav: ['秒杀', '场次', '提醒', '我的'], activeNav: 0 })
  },
  enterprise: () => {
    const app = apps[currentAppIndex]
    const state = demoState.enterprise
    return phoneShell(app, `
      <div class="sim-enterprise-hero" style="background-image:url('${coverFor(app)}')"><small>CAIYU ENTERPRISE</small><h2>把复杂能力，<br />做成可交付的产品。</h2><p>数字孪生 · 企业软件 · AI 应用 · 多端小程序</p></div>
      <div class="sim-enterprise-solutions">${['数字孪生', '企业软件', 'AI 知识库', '多端应用'].map((solution) => `<button type="button" class="${state.solution === solution ? 'is-active' : ''}" data-enterprise-solution="${solution}">${solution}</button>`).join('')}</div>
      <div class="sim-enterprise-detail"><strong>${state.solution}</strong><p>${state.solution === '数字孪生' ? '设备、产线、园区与能源系统的实时三维可视化。' : state.solution === '企业软件' ? '从业务流程、数据表单到审批和经营分析。' : state.solution === 'AI 知识库' ? '企业资料问答、客服和知识沉淀。' : '抖音、微信、Web 和管理后台一体化交付。'}</p></div>
      ${state.submitted ? '<div class="sim-success"><i data-lucide="circle-check"></i><strong>需求已提交</strong><span>顾问会在 1 个工作日内联系你</span></div>' : `<form class="sim-lead-form" data-lead-form><input name="company" placeholder="企业名称" required /><select name="budget"><option>10-20 万</option><option>20-50 万</option><option>50 万以上</option></select><button type="submit">获取解决方案</button></form>`}
    `, { nav: ['首页', '方案', '案例', '我的'] })
  },
}

function bindPhoneEvents(host) {
  if (host.dataset.eventsBound === 'true') return
  host.dataset.eventsBound = 'true'
  host.addEventListener('click', (event) => {
    if (event.target.closest('[data-video-next]') && !event.target.closest('button')) {
      demoState['short-video'].video = (demoState['short-video'].video + 1) % 3
      demoState['short-video'].liked = false
      renderPhone(apps[currentAppIndex])
      return
    }
    const button = event.target.closest('button')
    if (!button) return
    if (event.target.closest('[data-add-local]')) {
      demoState['local-life'].cart += 1
      toast('已加入购买清单')
      renderPhone(apps[currentAppIndex])
      return
    }
    if (button.dataset.localCategory) {
      demoState['local-life'].category = button.dataset.localCategory
      toast(`已切换：${button.dataset.localCategory}`)
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.liveFollow !== undefined) {
      demoState['live-commerce'].following = !demoState['live-commerce'].following
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.liveLike !== undefined) {
      demoState['live-commerce'].liked = !demoState['live-commerce'].liked
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.liveComment !== undefined) {
      demoState['live-commerce'].comments.push('这个直播间套餐怎么买？')
      toast('评论已发送')
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.liveProduct) {
      demoState['live-commerce'].product = Number(button.dataset.liveProduct)
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.liveBuy !== undefined) {
      toast('已进入直播商品购买流程')
    } else if (button.dataset.brandTab) {
      demoState['brand-shop'].tab = button.dataset.brandTab
      demoState['brand-shop'].selected = null
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.brandFavorite !== undefined) {
      demoState['brand-shop'].favorite = !demoState['brand-shop'].favorite
      toast(demoState['brand-shop'].favorite ? '已收藏品牌' : '已取消收藏')
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.brandProduct) {
      demoState['brand-shop'].selected = Number(button.dataset.brandProduct)
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.brandAdd !== undefined) {
      toast('已加入购物袋')
    } else if (button.dataset.videoFollow !== undefined) {
      demoState['short-video'].followed = !demoState['short-video'].followed
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.videoLike !== undefined) {
      demoState['short-video'].liked = !demoState['short-video'].liked
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.videoComment !== undefined || button.dataset.videoShare !== undefined) {
      toast(button.dataset.videoComment !== undefined ? '评论面板已打开' : '分享面板已打开')
    } else if (button.dataset.memberCoupon !== undefined) {
      if (!demoState['member-center'].coupon) {
        demoState['member-center'].coupon = true
        demoState['member-center'].points += 50
        toast('会员券已领取')
      }
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.memberTask) {
      const index = Number(button.dataset.memberTask)
      if (!demoState['member-center'].tasks[index]) {
        demoState['member-center'].tasks[index] = true
        demoState['member-center'].points += index === 1 ? 30 : 10
        toast('任务完成，积分已到账')
      }
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.bookingDate) {
      demoState.booking.date = Number(button.dataset.bookingDate)
      demoState.booking.confirmed = false
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.bookingSlot) {
      demoState.booking.slot = button.dataset.bookingSlot
      demoState.booking.confirmed = false
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.bookingStaff !== undefined) {
      demoState.booking.staff = (demoState.booking.staff + 1) % 3
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.bookingConfirm !== undefined) {
      demoState.booking.confirmed = true
      toast('预约成功，已生成到店提醒')
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.rankingTab) {
      demoState.ranking.tab = button.dataset.rankingTab
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.rankingStore) {
      demoState.ranking.favorite = Number(button.dataset.rankingStore)
      toast('已收藏门店')
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.creatorPeriod) {
      demoState.creator.period = button.dataset.creatorPeriod
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.eventSession) {
      demoState.event.session = button.dataset.eventSession
      demoState.event.registered = false
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.eventRegister !== undefined) {
      demoState.event.registered = true
      toast('报名成功，电子票已生成')
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.dramaEpisode) {
      demoState['short-drama'].episode = Number(button.dataset.dramaEpisode)
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.dramaFollow !== undefined) {
      demoState['short-drama'].followed = !demoState['short-drama'].followed
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.dramaPlay !== undefined) {
      demoState['short-drama'].playing = !demoState['short-drama'].playing
      toast(demoState['short-drama'].playing ? '预告片开始播放' : '预告片已暂停')
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.flashBuy !== undefined) {
      demoState['flash-sale'].purchased = true
      demoState['flash-sale'].stock = Math.max(0, demoState['flash-sale'].stock - 1)
      toast('抢购成功')
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.flashRemind !== undefined) {
      demoState['flash-sale'].reminder = true
      toast('已设置下一场开抢提醒')
      renderPhone(apps[currentAppIndex])
    } else if (button.dataset.enterpriseSolution) {
      demoState.enterprise.solution = button.dataset.enterpriseSolution
      renderPhone(apps[currentAppIndex])
    }
  })

  host.addEventListener('submit', (event) => {
    if (event.target.matches('[data-lead-form]')) {
      event.preventDefault()
      demoState.enterprise.submitted = true
      toast('需求已提交，顾问会联系你')
      renderPhone(apps[currentAppIndex])
    }
  })
}

function renderSystemGallery() {
  const host = $('[data-system-gallery]')
  if (!host) return
  host.innerHTML = systemScreens.map((screen) => `
    <article data-reveal>
      <span>${escapeHtml(screen.label)}</span>
      <img src="${screen.image}" alt="${escapeHtml(screen.name)}" width="786" height="1704" loading="eager" decoding="async" />
      <h3>${escapeHtml(screen.name)}</h3>
    </article>
  `).join('')
  guardImages(host)
}

function renderProcess() {
  const host = $('[data-process-grid]')
  if (!host) return
  host.innerHTML = processSteps.map(([number, title, description]) => `
    <article data-reveal><span>${number}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p></article>
  `).join('')
}

function renderIndustry() {
  if (!$('[data-industry-tabs]')) return
  $('[data-industry-tabs]').innerHTML = industries.map((industry, index) => `<button type="button" class="${index === industryIndex ? 'is-active' : ''}" data-industry="${index}">${industry.label}</button>`).join('')
  $$('[data-industry]').forEach((button) => {
    button.addEventListener('click', () => {
      industryIndex = Number(button.dataset.industry)
      renderIndustry()
    })
  })
  const industry = industries[industryIndex]
  const app = apps.find((item) => item.id === industry.appId)
  $('[data-industry-detail]').innerHTML = `<h3>${escapeHtml(industry.title)}</h3><p>${escapeHtml(industry.copy)}</p><button type="button" data-industry-demo>进入${escapeHtml(app.name)}体验 <i data-lucide="arrow-right"></i></button>`
  $('[data-industry-image]').src = app.detailScreenshot
  $('[data-industry-image]').alt = `${app.name}截图`
  guardImages($('[data-industry-image]').parentElement)
  $('[data-industry-label]').textContent = industry.label
  $('[data-industry-title]').textContent = industry.title
  $('[data-industry-demo]').addEventListener('click', () => {
    selectApp(app.id)
    $('#lab').scrollIntoView({ behavior: 'smooth' })
  })
  refreshIcons()
}

function bindGlobal() {
  $('[data-carousel-prev]').addEventListener('click', () => scrollShowcase(-1))
  $('[data-carousel-next]').addEventListener('click', () => scrollShowcase(1))
  $$('[data-open-showcase-shot]').forEach((button) => {
    button.addEventListener('click', () => openShot(activeShowcaseId))
  })
  $('[data-showcase-launch]').addEventListener('click', () => {
    selectApp(activeShowcaseId)
    $('#lab').scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
  $('[data-open-real-shot]').addEventListener('click', () => openShot(apps[currentAppIndex].id))
  $('[data-next-demo]').addEventListener('click', () => selectApp(apps[(currentAppIndex + 1) % apps.length].id))

  const dialog = $('[data-shot-dialog]')
  $('[data-dialog-close]').addEventListener('click', () => dialog.close())
  $('[data-dialog-prev]').addEventListener('click', () => {
    currentShotIndex = (currentShotIndex - 1 + apps.length) % apps.length
    updateShotDialog()
  })
  $('[data-dialog-next]').addEventListener('click', () => {
    currentShotIndex = (currentShotIndex + 1) % apps.length
    updateShotDialog()
  })
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'))

  const mobileButton = $('[data-mobile-menu]')
  mobileButton.addEventListener('click', () => {
    const open = $('[data-nav]').classList.toggle('is-open')
    mobileButton.setAttribute('aria-expanded', String(open))
  })
  $$('.site-nav nav a, .nav-cta').forEach((link) => link.addEventListener('click', () => $('[data-nav]').classList.remove('is-open')))

  window.addEventListener('scroll', () => {
    $('[data-nav]').classList.toggle('is-scrolled', window.scrollY > 30)
  }, { passive: true })

  document.addEventListener('keydown', (event) => {
    if (!dialog.open) return
    if (event.key === 'ArrowLeft') $('[data-dialog-prev]').click()
    if (event.key === 'ArrowRight') $('[data-dialog-next]').click()
  })
}

function observeReveals() {
  const items = $$('[data-reveal]')
  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'))
    return
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    })
  }, { threshold: 0.12 })
  items.forEach((item) => observer.observe(item))
}

renderCapabilities()
renderShowcaseFilters()
renderShowcase()
renderLabSelector()
renderLab()
renderSystemGallery()
renderProcess()
renderIndustry()
bindGlobal()
refreshIcons()
observeReveals()
guardImages(document)
preloadVisualAssets()
