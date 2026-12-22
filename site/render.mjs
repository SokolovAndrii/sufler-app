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
  const steps = (list) => list.map(([h, p]) => `<li><h4>${f(h)}</h4><p>${f(p)}</p></li>`).join('')
  const data = { cap: t.cap, call: t.call, docs: t.docs, items: t.demo.items, copied: t.get.copied, hero: { win: t.hero.win, mac: t.hero.mac, phone: t.hero.phone } }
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
  ${t.beats.map((b, i) => `<div class="beat b${i + 1}"${i === 0 ? ' id="how"' : ''}><div><h2>${f(b.h)}</h2><p>${f(b.p)}</p></div></div>`).join('\n  ')}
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

<section class="share band">
  <div class="lead"><h2>${f(t.share.h)}</h2><p>${f(t.share.p)}</p></div>
  <div class="split" style="--x:56%">
    ${['they', 'you'].map((who) => `<div class="desk ${who}" aria-hidden="true"><div class="slide"><b>${t.share.slide}</b><div class="bars"><i style="--h:38%"></i><i style="--h:55%"></i><i style="--h:71%"></i><i style="--h:92%"></i></div></div>${who === 'you' ? isl(1) : ''}<span class="who">${t.share[who]}</span></div>`).join('')}
    <div class="grip" aria-hidden="true"><i></i></div>
    <input type="range" min="4" max="96" value="56" aria-label="${t.share.drag}">
  </div>
  <p class="aside">${f(t.share.note)}</p>
</section>

<section class="app band" id="app">
  <div class="lead"><h2>${f(t.app.h)}</h2><p>${f(t.app.p)}</p></div>
  <div class="window"><img src="${root}img/app-${lang}.webp" width="1680" height="1005" loading="lazy" alt="${esc(t.app.alt)}"></div>
  <dl>${t.app.facts.map(([h, p]) => `<div><dt>${f(h)}</dt><dd>${f(p)}</dd></div>`).join('')}</dl>
</section>

<section class="data band">
  <h2>${f(t.data.h)}</h2>
  <div class="zones">
    <div class="here"><h3>${t.data.here}</h3><ul>${t.data.hereList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="wire" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="out"><h3>${t.data.out}</h3><ul>${t.data.outList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </div>
  <p>${f(t.data.note)} <a href="${root}privacy">${t.data.link}</a></p>
</section>

<section class="get band" id="download">
  <h2>${f(t.get.h)}</h2>
  <div class="price"><p><b>${t.get.price}</b><span>${t.get.free}</span></p><ul>${t.get.freeList.map((x) => `<li>${I.tick}${esc(x)}</li>`).join('')}</ul></div>
  <p class="ai">${f(t.get.ai)}</p>
  <p class="phone-note"><span>${f(t.get.phone)}</span><button class="btn ink" type="button" data-share>${t.get.send}</button></p>
  <div class="files">
    ${one(files.win, 'win', t.get.win, t.get.winReq, I.win)}
    ${one(files.arm, 'arm', t.get.arm, t.get.macReq, I.mac)}
    ${one(files.x64, 'x64', t.get.x64, t.get.macReq, I.mac)}
  </div>
  ${macs.length ? `<p class="aside">${f(t.get.chip)} ${f(t.get.macNote)}</p>` : ''}
  <div class="get-grid">
    <div><h3>${f(t.get.whatH)}</h3><dl class="what">${what.map(([h, p]) => `<div><dt>${f(h)}</dt><dd>${f(p)}</dd></div>`).join('')}</dl></div>
    <div class="first"><h3>${f(t.get.stepsH)}</h3>
      <div class="tabs" role="tablist" aria-label="${f(t.get.stepsH)}"><button role="tab" id="tw" aria-controls="sw" aria-selected="true">Windows</button><button role="tab" id="tm" aria-controls="sm" aria-selected="false" tabindex="-1">Mac</button></div>
      <ol id="sw" role="tabpanel" aria-labelledby="tw">${steps(t.get.winSteps)}</ol>
      <ol id="sm" role="tabpanel" aria-labelledby="tm" class="off">${steps(t.get.macSteps)}</ol>
    </div>
  </div>
</section>

<section class="faq band">
  <h2>${f(t.faq.h)}</h2>
  <div>${t.faq.items.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${f(q)}</summary><p>${f(a)}</p></details>`).join('')}</div>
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
