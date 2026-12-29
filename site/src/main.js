import '@fontsource-variable/onest/wght.css'
import './style.css'

const $ = (q, el = document) => el.querySelector(q)
const $$ = (q, el = document) => [...el.querySelectorAll(q)]
const D = JSON.parse($('#data')?.textContent ?? 'null')
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

/* ───── язык: первый заход на главную открывает её на языке браузера ───── */

const saved = (() => { try { return localStorage.lang } catch { return null } })()
for (const a of $$('[data-lang]')) a.addEventListener('click', () => { try { localStorage.lang = a.dataset.lang } catch {} })
if (document.documentElement.lang === 'en' && D && !saved && !document.referrer.startsWith(location.origin)) {
  const want = navigator.language.slice(0, 2)
  if (want === 'uk' || want === 'ru') location.replace(new URL(want + '/' + location.hash, location.href))
}

/* ───── тема: тёмная, пока человек не выбрал светлую ───── */

const root = document.documentElement
const film3d = { stage: null, views: null }
const shot = async () => {
  const img = $(root.dataset.theme === 'light' ? '.window.for-light img' : '.window.for-dark img')
  img.loading = 'eager'
  await img.decode()
  return img
}
$('.theme')?.addEventListener('click', () => {
  const light = root.dataset.theme !== 'light'
  try { localStorage.theme = light ? 'light' : 'dark' } catch {}
  const swap = async () => {
    if (light) root.dataset.theme = 'light'
    else delete root.dataset.theme
    $('[name=theme-color]').content = light ? '#ffffff' : '#0c0c0e'
    film3d.stage?.paint()
    if (film3d.views) film3d.views.paint(await shot())
  }
  if (still || !document.startViewTransition) void swap()
  else document.startViewTransition(swap)
})

/* ───── какой это компьютер ───── */

function markOs() {
  const ua = navigator.userAgent
  const mobile = /Android|iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  const os = mobile ? 'phone' : /Mac/.test(ua) ? 'mac' : 'win'
  document.documentElement.dataset.os = os
  const main = $('[data-get]')
  if (os !== 'win') {
    // Процессор Mac браузер достоверно не называет, поэтому выбор оставляем человеку.
    main.href = '#download'
    $('span', main).textContent = os === 'mac' ? D.hero.mac : D.hero.phone
  }
  if (os === 'win') $('.file[data-os=win]')?.classList.add('mine')
  if (os === 'mac') tab($('#tm'))
  // Кто скачивает, тому сразу нужны шаги запуска; с телефона важнее, что это за файл
  for (const a of $$('.file, [data-get]')) a.addEventListener('click', () => { if (!mobile) $('#first').open = true })
  if (mobile) $('#what').open = true
}

function tab(b) {
  for (const x of $$('[role=tab]', b.parentElement)) {
    const on = x === b
    x.setAttribute('aria-selected', on)
    x.tabIndex = on ? 0 : -1
  }
}
function tabs(box, pick) {
  const all = $$('[role=tab]', box)
  all.forEach((b, i) => {
    b.addEventListener('click', () => { tab(b); pick(i) })
    b.addEventListener('keydown', (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
      if (!d) return
      e.preventDefault()
      const n = all[(i + d + all.length) % all.length]
      n.focus()
      n.click()
    })
  })
}

/* ───── фильм: пять функций по кругу ───── */

async function film() {
  const box = $('.stage'), cv = $('canvas', box), pause = $('.pause')
  const steps = $$('.steps li')
  let cur = 0
  const mark = (n, k) => {
    if (n !== cur) {
      steps.forEach((li, i) => {
        li.classList.toggle('on', i === n)
        if (i === n) $('button', li).setAttribute('aria-current', 'true')
        else $('button', li).removeAttribute('aria-current')
      })
      cur = n
    }
    steps[n].style.setProperty('--k', k.toFixed(3))
  }
  let s = null
  steps.forEach((li, i) => $('button', li).addEventListener('click', () => { mark(i, still ? 1 : 0); s?.show(i) }))
  const [{ createStage }, { createViews, drag }] = await Promise.all([import('./scene.js'), import('./views.js'), document.fonts.load('500 20px "Onest Variable"', 'Aя'), document.fonts.load('600 20px "Onest Variable"', 'Aя')])
  try {
    s = film3d.stage = createStage(cv, { ...D, still, onTick: still ? null : mark })
  } catch (e) {
    // Нет WebGL: остаётся снимок сцены, весь текст и кнопки на месте.
    console.warn('3D недоступно', e)
    return
  }
  box.classList.add('live')
  cv.addEventListener('webglcontextlost', () => box.classList.remove('live'))
  if (location.hash === '#shot') window.__stage = s
  if (still) mark(2, 1)
  else drag(cv, (dx, dt, dy) => s.turn(dx, dy), s.letGo)
  // Объёмные картинки ниже готовим, когда главная сцена уже пошла
  setTimeout(async () => {
    try {
      const img = await shot()
      const list = $$('[data-view]')
      const v = film3d.views = createViews(list, { D: D.more, img, still })
      for (const el of list) el.parentElement.classList.add('gl')
      if (location.hash === '#shot') window.__views = v
    } catch (e) { console.warn('Объёмные картинки недоступны', e) }
  }, still ? 0 : 1900)
  if (still) return
  pause.addEventListener('click', () => {
    const on = !s.now.paused
    s.pause(on)
    pause.classList.toggle('off', on)
    pause.setAttribute('aria-label', on ? D.story.play : D.story.pause)
  })
}

if (D) {
  markOs()
  tabs($('.tabs'), (i) => { $('#sw').classList.toggle('off', i !== 0); $('#sm').classList.toggle('off', i !== 1) })
  if (document.documentElement.dataset.os === 'mac') $('#tm').click()
  $('[data-share]').addEventListener('click', async (e) => {
    const url = location.origin + location.pathname
    if (navigator.share) return void navigator.share({ title: document.title, url }).catch(() => {})
    await navigator.clipboard.writeText(url)
    e.target.textContent = D.copied
  })
  // Картинки преимуществ оживают, когда до них долистали
  const seen = new IntersectionObserver((all) => { for (const e of all) e.target.classList.toggle('see', e.isIntersecting) }, { threshold: 0.3 })
  for (const el of $$('.pic')) seen.observe(el)
  void film()
}
