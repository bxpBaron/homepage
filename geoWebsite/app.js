const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]

const nav = $('[data-nav]')
const menuButton = $('[data-mobile-menu]')

menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open')
  menuButton.setAttribute('aria-expanded', String(open))
})

$$('.site-nav nav a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open')
    menuButton?.setAttribute('aria-expanded', 'false')
  })
})

function syncNav() {
  nav?.classList.toggle('is-scrolled', window.scrollY > 24)
}

window.addEventListener('scroll', syncNav, { passive: true })
syncNav()

const assessment = $('[data-geo-assessment]')
const scoreNode = $('[data-score]')
const scoreRing = $('[data-score-ring]')
const scoreLabel = $('[data-score-label]')
const resultTitle = $('[data-result-title]')
const resultCopy = $('[data-result-copy]')

const labels = [
  ['官网基础不清楚', '先让官网明确写清公司名称、主营业务、服务客户和覆盖地区。'],
  ['业务问题没有页面承接', '针对客户会问的产品、服务和地区问题，补齐能独立打开的页面。'],
  ['AI 容易说错你的业务', '统一品牌和业务描述，并到豆包、DeepSeek 等平台做实际测试。'],
  ['产品、案例和地区缺少细节', '补充客户能核对的服务范围、项目过程和结果，少用空泛形容。'],
  ['缺少可信证据', '增加真实案例、参数、资质、作者和来源，让 AI 敢把你的资料作为依据。'],
  ['官网和外部资料说法不一致', '检查公众号、视频号、行业目录、媒体和合作方上的品牌信息。'],
  ['网站抓取和手机体验需要处理', '优先检查索引、速度、移动端、sitemap、canonical 和结构化数据。'],
  ['没有持续监测 AI 答案', '固定一批客户问题，每月记录品牌提及、引用来源和竞品差异。'],
]

function updateAssessment() {
  if (!assessment) return
  const inputs = $$('[data-score-point]', assessment)
  const checked = inputs.filter((input) => input.checked)
  const score = checked.reduce((sum, input) => sum + Number(input.dataset.scorePoint), 0)

  scoreNode.textContent = String(score)
  scoreRing.style.setProperty('--score-angle', `${score * 3.6}deg`)

  if (score <= 30) {
    scoreLabel.textContent = '基础薄弱'
    resultTitle.textContent = '当前最需要补的是 GEO 地基'
  } else if (score <= 60) {
    scoreLabel.textContent = '基础建设中'
    resultTitle.textContent = '已经有一些基础，但还缺少完整体系'
  } else if (score <= 85) {
    scoreLabel.textContent = '具备优化条件'
    resultTitle.textContent = '适合开始做系统化 GEO 提升'
  } else {
    scoreLabel.textContent = '基础较完整'
    resultTitle.textContent = '基础不错，重点转向监测和引用质量'
  }

  const gaps = inputs
    .map((input, index) => (input.checked ? null : labels[index]))
    .filter(Boolean)
    .slice(0, 3)

  resultCopy.textContent = gaps.length
    ? `优先建议：${gaps.map(([title, copy]) => `${title}，${copy}`).join('；')}`
    : '基础项较完整。下一步固定一批客户问题，每月观察豆包、DeepSeek 等平台的提及、引用来源和业务访问。'
}

assessment?.addEventListener('change', updateAssessment)
$('[data-reset-assessment]')?.addEventListener('click', () => {
  $$('[data-score-point]', assessment).forEach((input) => {
    input.checked = false
  })
  updateAssessment()
})
updateAssessment()

$$('details').forEach((detail) => {
  detail.addEventListener('toggle', () => {
    if (!detail.open) return
    const parent = detail.parentElement
    $$('details', parent).forEach((item) => {
      if (item !== detail && parent.classList.contains('faq-list')) item.open = false
    })
  })
})

if ('IntersectionObserver' in window) {
  const revealTargets = $$(
    '.shift-card, .definition-grid article, .value-grid article, .service-card, .method-steps article, .deliverable-list article, .roadmap-grid article, .industry-list span',
  )
  revealTargets.forEach((element) => element.classList.add('geo-reveal'))
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('is-visible')
      observer.unobserve(entry.target)
    })
  }, { threshold: 0.08 })
  revealTargets.forEach((element) => observer.observe(element))
}

window.lucide?.createIcons()
