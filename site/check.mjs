/**
 * Проверка собранного сайта в настоящем Chrome: npm run build && npm run check
 * CHROME — путь к браузеру, SHOTS — папка для снимков (без неё не сохраняются).
 */
import { spawn } from 'node:child_process'
import { chromium } from 'playwright-core'

const PORT = 4399
// SITE=https://… проверяет опубликованный сайт вместо собранного
const U = process.env.SITE ?? `http://localhost:${PORT}/sufler-app/`
const server = spawn(process.execPath, ['serve.mjs'], { cwd: import.meta.dirname, env: { ...process.env, PORT } })
await new Promise((r) => server.stdout.once('data', r))
const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' }), args: ['--ignore-gpu-blocklist', '--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] })
const UA = {
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  phone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  win: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
}
let bad = 0
const ok = (name, pass, more = '') => { if (!pass) bad++; console.log(`${pass ? 'OK ' : 'НЕТ'}  ${name}${pass && !more ? '' : ' ' + more}`) }
const shot = (p, n) => process.env.SHOTS && p.screenshot({ path: `${process.env.SHOTS}/${n}.png` })

async function open(name, path, { w = 1366, h = 768, os = 'win', locale = 'en-US', init, ...rest } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, userAgent: UA[os], locale, isMobile: os === 'phone', hasTouch: os === 'phone', ...rest })
  const p = await c.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  // Правило CSP что-то не пустило: в странице этого не видно, только в консоли.
  p.on('console', (m) => /Content Security Policy/i.test(m.text()) && errors.push(m.text()))
  p.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`))
  if (init) await p.addInitScript(init)
  await p.goto(U + path)
  p.done = async () => {
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    ok(`${name}: без ошибок и бокового сдвига`, !errors.length && over <= 0, errors.join('; ') + (over > 0 ? ` сдвиг ${over}` : ''))
    await c.close()
  }
  return p
}
const text = (p, q) => p.locator(q).first().innerText()
const live = (p) => p.waitForSelector('.stage.live', { timeout: 20000 }).then(() => true, () => false)

const tests = {
  async windows() {
    const p = await open('windows', '#shot')
    await shot(p, 'intro-0')
    ok('windows: 3D запустилось', await live(p))
    await p.waitForTimeout(900)
    await shot(p, 'intro-1')
    // Капсулу проверяем с первых кадров: однажды она раздувалась на весь экран
    const sizes = await p.evaluate(async () => { const r = []; for (let i = 0; i < 25; i++) { const { w, h } = window.__stage.capsule; r.push(w, h); await new Promise((f) => setTimeout(f, 40)) } return r })
    ok('windows: капсула нормального размера', sizes.every((x) => x > 0 && x < 1.9), `${Math.min(...sizes).toFixed(2)}…${Math.max(...sizes).toFixed(2)}`)
    ok('windows: главная кнопка качает .exe', (await p.getAttribute('[data-get]', 'href')).endsWith('Sufler-Setup.exe'))
    ok('windows: отмечен файл для этого компьютера', await p.locator('.file.mine[data-os=win]').count() === 1)
    ok('windows: на первом экране написано, что бесплатно', await p.locator('.free b').isVisible() && /free/i.test(await text(p, '[data-get]')))
    await p.waitForTimeout(2500)
    const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; const d = performance.now() - t; d > 2000 ? r(Math.round(n / d * 1000)) : requestAnimationFrame(f) }; f() }))
    console.log(`     кадров в секунду на главной: ${fps}`)
    const long = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight)
    ok('windows: страница короткая', long < 6, `${long.toFixed(1)} экрана`)
    // Фильм: сам идёт дальше, встаёт на паузу, сцены выбираются
    const step = () => p.evaluate(() => [...document.querySelectorAll('.steps li')].findIndex((e) => e.classList.contains('on')))
    ok('windows: фильм сам переходит к следующей сцене', await p.waitForFunction(() => window.__stage.now.n > 0, null, { timeout: 9000 }).then(() => true, () => false))
    for (const n of [4, 3, 0, 1, 2]) {
      await p.click(`.steps li:nth-child(${n + 1}) button`)
      await p.waitForTimeout(150)
      ok(`windows: сцена ${n + 1} выбирается`, await step() === n && await p.evaluate(() => window.__stage.now.n) === n && await p.locator('.steps .on p').isVisible())
    }
    await p.waitForTimeout(2500)
    const wide = await p.evaluate(() => window.__stage.capsule.w)
    ok('windows: капсула раскрывается в ответ', wide > 1.5, wide.toFixed(2))
    await p.click('.pause')
    const at = await p.evaluate(() => window.__stage.now.s)
    await p.waitForTimeout(500)
    ok('windows: пауза останавливает фильм', await p.evaluate(() => window.__stage.now.s) === at)
    await p.click('.pause')
    await p.waitForTimeout(300)
    ok('windows: и пускает дальше', await p.evaluate(() => window.__stage.now.s) > at)
    // Ноутбук крутится мышью и возвращается сам
    const box = await p.locator('.stage canvas').boundingBox()
    const mid = [box.x + box.width / 2, box.y + box.height / 2]
    await p.mouse.move(...mid); await p.mouse.down(); await p.mouse.move(mid[0] - 150, mid[1], { steps: 5 })
    const yaw = await p.evaluate(() => window.__stage.yaw)
    await p.mouse.up(); await p.waitForTimeout(1600)
    ok('windows: ноутбук крутится мышью и возвращается', yaw > 0.5 && Math.abs(await p.evaluate(() => window.__stage.yaw)) < 0.1, yaw.toFixed(2))
    ok('windows: объёмные картинки готовы', await p.waitForFunction(() => window.__views?.views.length === 5 && document.querySelectorAll('.gl').length === 5, null, { timeout: 9000 }).then(() => true, () => false))
    const was = await p.evaluate(() => window.__stage.lid)
    await p.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); scrollTo({ top: r.top + r.height * 0.8, behavior: 'instant' }) })
    await p.waitForTimeout(900)
    const lid = await p.evaluate(() => window.__stage.lid)
    ok('windows: крышка закрывается при прокрутке', was < 0 && lid > 1, `${was.toFixed(2)} → ${lid.toFixed(2)}`)
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await p.mouse.move(600, 400)
    await p.mouse.wheel(0, 800)
    await p.waitForTimeout(400)
    ok('windows: колёсико листает', await p.evaluate(() => scrollY) > 500)
    await p.locator('.talk').scrollIntoViewIfNeeded()
    await p.waitForTimeout(2300)
    ok('windows: вопросы отмечаются жёлтым', await p.evaluate(() => getComputedStyle(document.querySelector('.talk .ask span')).backgroundSize) === '100% 100%')
    // Каждая картинка что-то показывает, а не пустой фон
    for (const k of ['chat', 'hands', 'tongue', 'safe', 'sign']) {
      await p.evaluate((q) => document.querySelector(`[data-view=${q}]`).scrollIntoView({ block: 'center', behavior: 'instant' }), k)
      await p.waitForTimeout(1500)
      const tones = await p.evaluate((q) => { const c = document.querySelector(`[data-view=${q}]`), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 404) s.add((d[i] >> 3) + '.' + (d[i + 2] >> 3)); return s.size }, k)
      ok(`windows: картинка ${k} нарисована`, tones > 12, `оттенков ${tones}`)
      await shot(p, 'view-' + k)
    }
    const fps3 = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; const d = performance.now() - t; d > 1500 ? r(Math.round(n / d * 1000)) : requestAnimationFrame(f) }; f() }))
    console.log(`     кадров в секунду у скачивания: ${fps3}`)
    // Кроме серого на странице один цвет, жёлтый
    const paint = await p.evaluate(() => [...new Set([...document.querySelectorAll('body *')].flatMap((e) => { const s = getComputedStyle(e); return [s.color, s.backgroundColor, s.borderTopColor] }))].filter((x) => { const m = x.match(/[\d.]+/g).map(Number); return m[3] !== 0 && Math.max(m[0], m[1], m[2]) - Math.min(m[0], m[1], m[2]) > 12 }))
    ok('windows: цвет один, жёлтый', paint.every((x) => x === 'rgb(242, 210, 75)'), paint.join())
    ok('windows: сказано, что нейросеть получает снимок экрана', /picture of your screen/.test(await p.locator('#app').innerText()))
    ok('windows: шаги запуска свёрнуты', !(await p.isVisible('#sw')))
    await p.click('#first summary')
    await p.click('#tm')
    ok('windows: шаги для Mac открываются', await p.isVisible('#sm') && !(await p.isVisible('#sw')))
    await p.click('.top .btn')
    await p.waitForTimeout(1600)
    ok('windows: «Download» в шапке ведёт к файлам', await p.evaluate(() => Math.abs(document.querySelector('#download').getBoundingClientRect().top) < 120))
    await p.done()
  },
  async theme() {
    // Тёмная у всех, даже если в системе включена светлая
    const p = await open('тема', '#shot', { colorScheme: 'light' })
    const see = () => p.evaluate(() => {
      const lum = (c) => c.match(/[\d.]+/g).slice(0, 3).reduce((a, x) => a + +x, 0) / 765
      const cv = (q) => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(document.querySelector(q), 0, 0, 8, 8); return g.getImageData(0, 0, 1, 1).data[0] / 255 }
      window.__stage.freeze(0, 3)
      const box = [...document.querySelectorAll('.window')].filter((e) => e.offsetParent).map((e) => /-dark/.test(e.href))
      return { page: lum(getComputedStyle(document.body).backgroundColor), stage: cv('.stage canvas'), view: cv('[data-view=safe]'), box: box.join() }
    })
    await p.waitForFunction(() => window.__views, null, { timeout: 15000 })
    const dark = await see()
    ok('тема: по умолчанию тёмная, вместе с 3D', dark.page < 0.1 && dark.stage < 0.25 && dark.view < 0.25 && dark.box === 'true', JSON.stringify(dark))
    await p.click('.theme')
    await p.waitForTimeout(1500)
    const light = await see()
    ok('тема: кнопка включает светлую, вместе с 3D', light.page > 0.95 && light.stage > 0.8 && light.view > 0.8 && light.box === 'false', JSON.stringify(light))
    await p.goto(U + 'uk/')
    ok('тема: светлая помнится на другой странице', await p.evaluate(() => document.documentElement.dataset.theme) === 'light')
    await p.click('.theme')
    await p.goto(U + 'privacy')
    ok('тема: тёмная возвращается, политика тоже тёмная', await p.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(12, 12, 14)' && await p.locator('.theme').isVisible())
    await p.done()
  },
  async mac() {
    const p = await open('mac', '', { os: 'mac' })
    ok('mac: кнопка ведёт к выбору процессора', await p.getAttribute('[data-get]', 'href') === '#download' && (await text(p, '[data-get]')).includes('Mac'))
    ok('mac: открыты шаги для Mac', !(await p.locator('#sm').evaluate((e) => e.classList.contains('off'))))
    await p.done()
  },
  async phone() {
    for (const w of [360, 390]) {
      const p = await open(`телефон ${w}`, 'uk/', { w, h: 740, os: 'phone' })
      await live(p)
      await p.waitForTimeout(3500)
      await shot(p, `phone-uk-${w}`)
      ok(`телефон ${w}: установщик не предлагается`, await p.getAttribute('[data-get]', 'href') === '#download' && await p.locator('.phone-note').isVisible())
      const wide = await p.evaluate(() => [...document.querySelectorAll('main *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('.stage,.window') }).map((e) => e.tagName + '.' + e.className).slice(0, 4))
      ok(`телефон ${w}: ничего не вылезает за край`, !wide.length, wide.join())
      await p.done()
    }
  },
  async langs() {
    const p = await open('украинский браузер', '', { locale: 'uk-UA' })
    await p.waitForURL('**/uk/', { timeout: 5000 }).catch(() => {})
    ok('украинский браузер попадает на /uk/', p.url().endsWith('/uk/'))
    await p.click('[data-lang=en]')
    await p.waitForTimeout(1000)
    ok('выбранный вручную английский не перебивается', new URL(p.url()).pathname === '/sufler-app/')
    await p.done()
    for (const l of ['uk/', 'ru/']) {
      const q = await open(l, l, { w: 1366 })
      await live(q); await q.waitForTimeout(3800)
      await shot(q, 'hero-' + l.slice(0, 2))
      await q.done()
    }
  },
  async plain() {
    const p = await open('без WebGL', '', { init: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a) } } })
    await p.waitForTimeout(7000)
    ok('без WebGL: видны плоские картинки', await p.locator('.gl').count() === 0 && await p.locator('.window:visible img').evaluate((e) => getComputedStyle(e.parentElement).opacity) === '1')
    ok('без WebGL: вместо сцены снимок', await p.evaluate(() => getComputedStyle(document.querySelector('.stage img')).opacity) === '1')
    await p.done()
    const q = await open('без анимации', '', { reducedMotion: 'reduce' })
    ok('без анимации: сцена есть', await live(q))
    await q.waitForTimeout(1200)
    await shot(q, 'still')
    ok('без анимации: показан готовый ответ', await q.locator('.steps li:nth-child(3).on').count() === 1)
    await q.click('.steps li:nth-child(4) button')
    ok('без анимации: сцены выбираются', await q.locator('.steps li:nth-child(4).on').count() === 1)
    await q.done()
    const r = await open('без скриптов', '', { javaScriptEnabled: false })
    ok('без скриптов: ссылка на .exe на месте', (await r.getAttribute('.file[data-os=win]', 'href')).endsWith('.exe'))
    ok('без скриптов: видны все пять функций', await r.locator('.steps p:visible').count() === 5)
    await r.context().close()
    const v = await open('политика', 'privacy', { w: 390 })
    ok('политика: текст на месте', (await text(v, 'main')).includes('Limited Use'))
    ok('политика: сказано про удаление и метку на год', /Delete account/.test(await text(v, 'main')) && /erased after one year/.test(await text(v, 'main')))
    await v.done()
  }
}
// Каждая группа в своих вкладках, поэтому идут вместе
await Promise.all(Object.entries(tests).map(([n, f]) => f().catch((e) => ok(n, false, e.message.split('\n')[0]))))
const links = await (async () => {
  const html = await (await fetch(U)).text()
  return [...new Set([...html.matchAll(/href="(https:\/\/github\.com[^"]+\.(?:exe|dmg))"/g)].map((m) => m[1]))]
})()
await Promise.all(links.map(async (l) => { const r = await fetch(l, { method: 'HEAD' }); ok(`скачивается ${l.split('/').pop()}`, r.ok, `${r.status}`) }))
await b.close()
server.kill()
console.log(bad ? `\nНе прошло: ${bad}` : '\nВсё прошло')
process.exit(bad ? 1 : 0)
