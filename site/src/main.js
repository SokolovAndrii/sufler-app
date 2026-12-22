import '@fontsource-variable/onest/wght.css'
import '@fontsource-variable/unbounded/wght.css'
import './style.css'
import { drawCall } from './call.js'
import { moment } from './script.js'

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

/* ───── капсула на странице ───── */

const HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;' }
const esc = (s) => s.replace(/[&<>]/g, (c) => HTML[c])

/** Форма меняется настоящими размерами, как в программе: буквы не растягиваются. */
function island(el) {
  const box = $('.isl-in', el)
  let key = ''
  const fit = () => { el.style.width = box.offsetWidth + 'px'; el.style.height = box.offsetHeight + 'px' }
  new ResizeObserver(fit).observe(box)
  return (m, item) => {
    const k = m.mode + (m.mode === 'answer' ? item.q : '')
    if (k !== key) {
      key = k
      el.dataset.mode = m.mode
      box.innerHTML = m.mode === 'answer'
        ? `<p class="isl-q">${esc(item.q)}</p><p class="isl-a">${item.a.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')}</p>`
        : `<p class="isl-c"><i class="${m.mode}">${'<b></b>'.repeat({ idle: 1, listening: 5, thinking: 3 }[m.mode])}</i>${esc(D.cap[m.mode])}</p>`
    }
    if (m.mode === 'answer') {
      const spans = $$('.isl-a span', box)
      spans.forEach((s, i) => s.classList.toggle('on', i < m.words))
      // Капсула растёт по строкам вместе с текстом
      const last = spans[Math.max(0, m.words - 1)]
      box.style.height = last.offsetTop + last.offsetHeight + parseFloat(getComputedStyle(box).paddingBottom) + 'px'
    } else box.style.height = ''
    fit()
  }
}

function demo() {
  const root = $('.demo')
  const cv = $('canvas', root)
  const g = cv.getContext('2d')
  const put = island($('.isl', root))
  let i = 0, start = 0, raf = 0, last = 0, seen = false, base = 0
  const show = (s, now) => {
    const item = D.items[i]
    const m = moment(item, s)
    put(m, item)
    if (now - last > (m.talk || m.me ? 60 : 160)) {
      last = now
      drawCall(g, cv.width, cv.height, { look: item.who, t: now / 1000 - base + 3, talk: m.talk, me: m.me, caption: m.caption, text: D.call })
    }
    return m
  }
  const play = (n = i) => {
    i = n
    start = performance.now()
    last = 0
    if (!base) base = start / 1000
    $('#demo-screen').setAttribute('aria-labelledby', 'pick' + i)
    if (still) show(99, start)
  }
  const tick = (now) => { raf = requestAnimationFrame(tick); show((now - start) / 1000, now) }
  tabs($('.picks', root), play)
  $('.replay', root).addEventListener('click', () => play())
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !seen) { seen = true; play() }
    if (still) return
    if (e.isIntersecting && !raf) raf = requestAnimationFrame(tick)
    if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0 }
  }, { threshold: 0.25 }).observe($('.screen', root))
  // Пока раздел не виден, под капсулой уже должен быть звонок, а не пустота
  document.fonts.ready.then(() => { if (!seen) drawCall(g, cv.width, cv.height, { look: 'host', t: 3, text: D.call, caption: '' }) })
}

/* ───── сцена ───── */

const mix = (a, b, k) => a + (b - a) * k

async function stage() {
  const box = $('.stage')
  const cv = $('canvas', box)
  const [{ createStage }, { gsap }, { ScrollTrigger }] = await Promise.all([import('./scene.js'), import('gsap'), import('gsap/ScrollTrigger'), document.fonts.load('500 20px "Onest Variable"', 'Aя')])
  let s
  try {
    s = createStage(cv, { ...D, call: D.call, still })
  } catch (e) {
    // Нет WebGL: остаётся снимок сцены, весь текст и кнопки на месте.
    console.warn('3D недоступно', e)
    return
  }
  box.classList.add('live')
  cv.addEventListener('webglcontextlost', () => box.classList.remove('live'))
  if (location.hash === '#shot') window.__stage = s
  gsap.registerPlugin(ScrollTrigger)
  const beats = $$('.beat')
  // Кадр сцены для каждого текста: кадр 1 (вопрос голосом) проходит по пути ко второму
  const at = beats.map((b) => +(b.dataset.at ?? 0))
  ScrollTrigger.create({
    trigger: '.story', start: 'top top', end: 'bottom bottom',
    onUpdate: () => {
      // Положение считаем по самим текстам: сцена и абзац всегда совпадают.
      const mid = innerHeight / 2
      const c = beats.map((b) => { const r = b.getBoundingClientRect(); return r.top + r.height / 2 })
      let p = 0
      for (let i = 0; i < c.length - 1; i++) if (c[i] <= mid) p = mix(at[i], at[i + 1], Math.min(1, (mid - c[i]) / (c[i + 1] - c[i])))
      s.seek(p)
    }
  })
  if (still) s.seek(0)
  else gsap.to(s.state, { intro: 1, duration: 2.6, delay: 0.25, ease: 'power2.inOut' })
  return { gsap, ScrollTrigger }
}

async function motion() {
  if (still) return
  const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')])
  gsap.registerPlugin(ScrollTrigger)
  if (matchMedia('(hover: hover)').matches) {
    const lenis = new Lenis({ duration: 1, anchors: true })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((t) => lenis.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  }
  // Окно программы поднимается из наклона, как крышка
  gsap.fromTo('.window img', { rotateX: 22, scale: 0.94 }, { rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.window', start: 'top 95%', end: 'top 25%', scrub: 0.6 } })
  gsap.fromTo('.share .split', { '--x': '96%' }, { '--x': '56%', duration: 1.5, ease: 'power3.inOut', scrollTrigger: { trigger: '.split', start: 'top 65%' } })
  gsap.from('.tile', { y: 70, scale: 0.94, stagger: 0.07, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.tiles', start: 'top 92%' } })
  gsap.from('.files .file', { y: 60, stagger: 0.09, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.files', start: 'top 92%' } })
}

if (D) {
  markOs()
  demo()
  const range = $('.split input')
  range.addEventListener('input', () => $('.split').style.setProperty('--x', range.value + '%'))
  tabs($('.tabs'), (i) => { $('#sw').classList.toggle('off', i !== 0); $('#sm').classList.toggle('off', i !== 1) })
  if (document.documentElement.dataset.os === 'mac') $('#tm').click()
  for (const el of $$('.split .isl')) { const b = $('.isl-in', el); new ResizeObserver(() => { el.style.width = b.offsetWidth + 'px'; el.style.height = b.offsetHeight + 'px' }).observe(b) }
  $('[data-share]').addEventListener('click', async (e) => {
    const url = location.origin + location.pathname
    if (navigator.share) return void navigator.share({ title: document.title, url }).catch(() => {})
    await navigator.clipboard.writeText(url)
    e.target.textContent = D.copied
  })
  // Блик на плитке идёт за мышью
  for (const el of $$('.tile')) el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px') }, { passive: true })
  const top = $('.top')
  addEventListener('scroll', () => top.classList.toggle('solid', $('.story').getBoundingClientRect().bottom < 90), { passive: true })
  void stage()
  void motion()
}
