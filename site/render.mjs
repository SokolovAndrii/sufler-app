/**
 * Собирает готовые страницы: /, /uk/, /ru/, /privacy. Текст лежит прямо в HTML,
 * поэтому сайт читается без скриптов, поисковиками и до загрузки 3D.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { LANGS, TEXT } from './content.mjs'
import { atLeast, release } from './release.mjs'

const SITE = 'https://sokolovandrii.github.io/sufler-app'
const REPO = 'https://github.com/SokolovAndrii/sufler-app'
// Адрес задаёт владелец: переменная CONTACT_EMAIL в настройках репозитория.
const MAIL = process.env.CONTACT_EMAIL?.trim() ?? ''
if (!MAIL && process.env.CI) throw new Error('Не задана переменная CONTACT_EMAIL: в политике приватности должен быть контакт')

const shape = (o) => (o && typeof o === 'object' ? Object.keys(o).map((k) => `${k}:${shape(o[k])}`).join() : '')
for (const l of LANGS) if (shape(TEXT[l]) !== shape(TEXT.en)) throw new Error(`Тексты ${l} не совпадают по составу с английскими`)

const manifest = JSON.parse(readFileSync('dist/manifest.json', 'utf8'))
const entry = manifest['src/main.js']
const files = await release()
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const I = {
  down: icon('M12 4v11m-5-5 5 5 5-5M5 20h14'),
  win: '<svg viewBox="0 0 24 24" class="fill" aria-hidden="true"><path d="M3 5.5 10.5 4.4v7.1H3zM11.5 4.3 21 3v8.5h-9.5zM3 12.5h7.5v7.1L3 18.5zM11.5 12.5H21V21l-9.5-1.3z"/></svg>',
  mac: icon('M5 5h14v10H5zM3 19h18M9 15v4M15 15v4'),
  arrow: icon('M12 5v14m-6-6 6 6 6-6'),
  replay: icon('M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4'),
  tick: icon('M5 12.5l4.5 4.5L19 7.5'),
  chat: icon('M4 5h16v11H10l-5 4v-4H4z'),
  lock: icon('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'),
  file: icon('M6 3h8l4 4v14H6zM14 3v4h4')
}
const logo = '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.2"><ellipse cx="32" cy="32" rx="26" ry="10.5" transform="rotate(45 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10.5" transform="rotate(-45 32 32)"/></g><rect x="26" y="28.5" width="12" height="7" rx="3.5" fill="currentColor"/></svg>'

function head(lang, { title, desc, path, root, alt = true }) {
  const url = `${SITE}/${path}`
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${alt ? LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}/${l === 'en' ? '' : l + '/'}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}/">` : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b080e">
<link rel="icon" href="${root}icon.svg">
${entry.css.map((f) => `<link rel="stylesheet" href="${root}${f}">`).join('\n')}`
}

const langNav = (cur, root, t) => `<nav class="langs" aria-label="${t.nav.lang}">${LANGS.map((l) => `<a href="${root}${l === 'en' ? './' : l + '/'}" hreflang="${l}" lang="${l}" data-lang="${l}"${l === cur ? ' aria-current="true"' : ''} title="${TEXT[l].langName}">${l === 'uk' ? 'UA' : l.toUpperCase()}</a>`).join('')}</nav>`

function page(lang) {
  const t = TEXT[lang]
  const root = lang === 'en' ? './' : '../'
  const date = (d) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d))
  const macs = [files.arm, files.x64].filter(Boolean)
  const vars = { winVer: files.win.version, winSize: files.win.mb, macSize: macs.length ? Math.max(...macs.map((m) => m.mb)) : '' }
  const f = (s) => esc(s).replace(/\{(\w+)\}/g, (m, k) => (k === 'gemini' ? '<a href="https://aistudio.google.com/apikey">Google AI Studio</a>' : (vars[k] ?? m)))
  const one = (file, key, name, req, ic) =>
    file ? `<a class="file" data-os="${key}" href="${file.url}"><span class="tag">${t.get.forYou}</span>${ic}<b>${name}</b><span>${req}</span><small>${t.get.free} · ${esc(t.get.size.replace('{n}', file.mb))} · ${esc(t.get.ver.replace('{v}', file.version).replace('{date}', date(file.date)))}</small><i>${I.down}</i></a>` : ''
  // Вход через Google появился в 0.1.3: пока выложена 0.1.2, о нём молчим.
  const what = [...t.get.what, ...(atLeast(files.win.version, '0.1.3') ? [t.get.signin] : [])]
  // Удаление аккаунта из программы есть с 0.1.4
  const faq = [...t.faq.items, ...(atLeast(files.win.version, '0.1.4') ? [t.faq.del] : [])]
  const steps = (list) => list.map(([h, p]) => `<li><h4>${f(h)}</h4><p>${f(p)}</p></li>`).join('')
  const data = { cap: t.cap, call: t.call, docs: t.docs, items: t.demo.items, copied: t.get.copied, hero: { win: t.hero.win, mac: t.hero.mac, phone: t.hero.phone } }
  const hi = ['Hello', 'Вітаю', 'Hola', 'Bonjour', 'Cześć', 'Hallo', 'Ciao', 'Olá', 'Ahoj', 'Hej', 'Salut', 'Szia', 'Hoi', 'Tere', 'Bok']
  const belt = (l) => `<div class="belt"><p>${[...l, ...l, ...l, ...l].map((w) => `<span>${w}</span>`).join('')}</p></div>`
  /** Плитка преимущества: n — строка в t.adv.facts, pic — картинка к ней */
  const tile = (n, cls, pic, more = '') => `<article class="tile ${cls}"><div class="pic" aria-hidden="true">${pic}</div><div class="say"><h3>${f(t.adv.facts[n][0])}</h3><p>${f(t.adv.facts[n][1])}${more}</p></div></article>`
  const isl = (n) => `<div class="isl" data-mode="answer"><div class="isl-in"><p class="isl-q">${esc(t.demo.items[n].q)}</p><p class="isl-a">${esc(t.demo.items[n].a)}</p></div></div>`

  return `${head(lang, { title: t.title, desc: t.desc, path: lang === 'en' ? '' : lang + '/', root })}
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Sufler', applicationCategory: 'BusinessApplication', operatingSystem: 'Windows 10, Windows 11, macOS 13', softwareVersion: files.win.version, description: t.desc, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } }).replaceAll('<', '\\u003c')}</script>
</head>
<body id="top">
<a class="skip" href="#download">${t.nav.skip}</a>
<header class="top">
  <a class="brand" href="#top">${logo}<span>Sufler</span></a>
  <nav class="links"><a href="#how">${t.nav.how}</a><a href="#app">${t.nav.app}</a><a href="${root}privacy">${t.nav.privacy}</a></nav>
  ${langNav(lang, root, t)}
  <a class="btn small" href="#download">${t.nav.get}</a>
</header>
<main>
<section class="story">
  <div class="stage" aria-hidden="true"><picture><source media="(max-aspect-ratio: 1/1)" srcset="${root}img/stage-tall.webp"><img src="${root}img/stage.webp" alt=""></picture><canvas></canvas></div>
  <div class="beat hero"><div>
    <h1>${f(t.hero.h)}</h1>
    <p>${f(t.hero.p)}</p>
    <div class="row"><a class="btn" data-get href="${files.win.url}">${I.down}<span>${t.hero.win}</span></a><a class="btn ghost" href="#how">${I.arrow}<span>${t.hero.see}</span></a></div>
    <p class="free"><b>${f(t.hero.free)}</b> ${f(t.hero.free2)}</p>
    <small>${f(t.hero.note)}</small>
  </div></div>
  ${t.beats.map((b, i) => `<div class="beat b${i + 2}" data-at="${i + 2}"${i === 0 ? ' id="how"' : ''}><div><h2>${f(b.h)}</h2><p>${f(b.p)}</p></div></div>`).join('\n  ')}
</section>

<section class="demo band" id="demo">
  <div class="lead"><h2>${f(t.demo.h)}</h2><p>${f(t.demo.p)}</p></div>
  <div class="demo-grid">
    <div class="picks" role="tablist" aria-label="${f(t.demo.h)}">
      ${t.demo.items.map((d, i) => `<button role="tab" id="pick${i}" aria-controls="demo-screen" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}><b>${f(d.t)}</b><span>${f(d.d)}</span><em>${t.demo.from}: ${d.files.map((x) => `<span>${I.file}${esc(x)}</span>`).join('')}</em></button>`).join('\n      ')}
    </div>
    <div class="screen" id="demo-screen" role="tabpanel" aria-labelledby="pick0">
      <i class="cam"></i><canvas width="1280" height="800" aria-hidden="true"></canvas>
      ${isl(0)}
      <button class="replay" type="button">${I.replay}<span>${t.demo.replay}</span></button>
    </div>
  </div>
</section>

<section class="adv band" id="app">
  <h2>${f(t.adv.h)}</h2>
  <div class="tiles">
    <article class="tile big share">
      <div class="split" style="--x:56%">
        ${['they', 'you'].map((who) => `<div class="desk ${who}" aria-hidden="true"><div class="slide"><b>${t.share.slide}</b><div class="bars"><i style="--h:38%"></i><i style="--h:55%"></i><i style="--h:71%"></i><i style="--h:92%"></i></div></div>${who === 'you' ? isl(1) : ''}<span class="who">${t.share[who]}</span></div>`).join('')}
        <div class="grip" aria-hidden="true"><i></i></div>
        <input type="range" min="4" max="96" value="56" aria-label="${t.share.drag}">
      </div>
      <div class="say"><h3>${f(t.share.h)}</h3><p>${f(t.share.p)}</p></div>
    </article>
    ${tile(0, 'hands', `<div class="talk"><p>${esc(t.adv.chat[0])}</p><p class="ask">${esc(t.adv.chat[1])}</p><p>${esc(t.adv.chat[2])}</p></div>`)}
    ${tile(2, 'tongue', belt(hi.slice(0, 5)) + belt(hi.slice(5, 10)) + belt(hi.slice(10)))}
    <article class="tile big">
      <a class="window" href="${root}img/app-${lang}.webp" title="${t.app.zoom}"><img src="${root}img/app-${lang}.webp" width="1680" height="1005" loading="lazy" alt="${esc(t.app.alt)}"></a>
      <div class="say"><h3>${f(t.app.h)}</h3><p>${f(t.app.p)}</p></div>
    </article>
    ${tile(1, 'half files-in', `<div class="fan">${['PDF', 'DOCX', 'XLSX', 'PPTX', 'JPG'].map((x, n) => `<span style="--n:${n - 2}"><em>${x}</em><i></i><i></i><i></i></span>`).join('')}</div><div class="drop"><u></u><u></u><u></u></div>`)}
    ${tile(3, 'half', `<div class="mine"><span class="wave">${'<b></b>'.repeat(7)}</span><span>${I.chat}</span><span>${I.file}</span><span>${I.lock}</span></div><div class="line"><i></i><i></i></div><div class="ai">AI</div>`, ` <a href="${root}privacy">${t.adv.link}</a>`)}
  </div>
</section>

<section class="get band" id="download">
  <div class="price"><h2>${f(t.get.h)}</h2><p><b>${t.get.price}</b><span>${t.get.free}</span></p><ul>${t.get.freeList.map((x) => `<li>${I.tick}${esc(x)}</li>`).join('')}</ul></div>
  <p class="phone-note"><span>${f(t.get.phone)}</span><button class="btn ink" type="button" data-share>${t.get.send}</button></p>
  <div class="files">
    ${one(files.win, 'win', t.get.win, t.get.winReq, I.win)}
    ${one(files.arm, 'arm', t.get.arm, t.get.macReq, I.mac)}
    ${one(files.x64, 'x64', t.get.x64, t.get.macReq, I.mac)}
  </div>
  <p class="aside">${f(t.get.warn)} ${f(t.get.ai)}</p>
  ${macs.length ? `<p class="aside mac-note"><b>${f(t.get.macNote)} ${f(t.get.chip)}</b></p>` : ''}
  <div class="get-grid">
    <details id="what"><summary>${f(t.get.whatH)}</summary><dl class="what">${what.map(([h, p]) => `<div><dt>${f(h)}</dt><dd>${f(p)}</dd></div>`).join('')}</dl></details>
    <details id="first"><summary>${f(t.get.stepsH)}</summary><div class="first">
      <div class="tabs" role="tablist" aria-label="${f(t.get.stepsH)}"><button role="tab" id="tw" aria-controls="sw" aria-selected="true">Windows</button><button role="tab" id="tm" aria-controls="sm" aria-selected="false" tabindex="-1">Mac</button></div>
      <ol id="sw" role="tabpanel" aria-labelledby="tw">${steps(t.get.winSteps)}</ol>
      <ol id="sm" role="tabpanel" aria-labelledby="tm" class="off">${steps(t.get.macSteps)}</ol>
    </div></details>
  </div>
</section>

<section class="faq band">
  <h2>${f(t.faq.h)}</h2>
  <div>${faq.map(([q, a]) => `<details><summary>${f(q)}</summary><p>${f(a)}</p></details>`).join('')}</div>
</section>
</main>
<footer class="foot band">
  <a class="brand" href="#top">${logo}<span>Sufler</span></a>
  <div><p>${t.foot.ask}</p><a href="${REPO}/issues">${t.foot.issue}</a>${MAIL ? `<a href="mailto:${esc(MAIL)}?subject=Sufler">${t.foot.mail}</a>` : ''}</div>
  <div><a href="${REPO}/releases/latest">${t.foot.source}</a><a href="${root}privacy">${t.nav.privacy}</a></div>
  <small>© ${new Date().getUTCFullYear()} ${t.foot.by}. ${t.foot.speech}</small>
</footer>
<script type="application/json" id="data">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
<script type="module" src="${root}${entry.file}"></script>
</body>
</html>
`
}

/** Политика: текст лежит в privacy.html, здесь только оболочка и контакт. */
function privacy() {
  const contact = MAIL ? `<a href="mailto:${esc(MAIL)}?subject=Sufler%20privacy">${esc(MAIL)}</a>` : '<b>CONTACT_EMAIL</b>'
  const body = readFileSync('privacy.html', 'utf8').replaceAll('{contact}', contact)
  const t = TEXT.en
  return `${head('en', { title: 'Sufler — Privacy policy', desc: 'What data Sufler handles and where it goes.', path: 'privacy', root: './', alt: false })}
</head>
<body>
<header class="top solid"><a class="brand" href="./">${logo}<span>Sufler</span></a><nav class="links"><a href="./">Home</a><a href="${REPO}/issues">${t.nav.support}</a></nav><a class="btn small" href="./#download">${t.nav.get}</a></header>
<main class="legal">
${body}</main>
<footer class="foot band"><small>© ${new Date().getUTCFullYear()} Andrii Sokolov · <a href="./">Sufler</a></small></footer>
</body>
</html>
`
}

for (const l of LANGS) {
  const dir = l === 'en' ? 'dist' : `dist/${l}`
  mkdirSync(dir, { recursive: true })
  writeFileSync(`${dir}/index.html`, page(l))
}
writeFileSync('dist/privacy.html', privacy())
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'uk/', 'ru/', 'privacy'].map((p) => `<url><loc>${SITE}/${p}</loc></url>`).join('')}</urlset>\n`)
console.log(`Страницы собраны. Windows ${files.win.version}, Mac ${files.arm?.version ?? 'нет'} / ${files.x64?.version ?? 'нет'}`)
