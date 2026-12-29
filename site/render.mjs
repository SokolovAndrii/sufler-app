/**
 * Собирает готовые страницы: /, /uk/, /ru/, /privacy. Текст лежит прямо в HTML,
 * поэтому сайт читается без скриптов, поисковиками и до загрузки 3D.
 */
import { createHash } from 'node:crypto'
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
  sun: '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4"/></svg>',
  moon: '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p1" d="M9 6v12M15 6v12"/><path class="p2" d="M8 5.5v13l10-6.5z"/></svg>'
}
const themeBtn = (t) => `<button class="theme" type="button" aria-label="${t.nav.theme}" title="${t.nav.theme}">${I.sun}${I.moon}</button>`
const logo = '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.2"><ellipse cx="32" cy="32" rx="26" ry="10.5" transform="rotate(45 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10.5" transform="rotate(-45 32 32)"/></g><rect x="26" y="28.5" width="12" height="7" rx="3.5" fill="currentColor"/></svg>'

/** Тема до первой отрисовки. Единственный скрипт прямо в странице, поэтому назван в CSP суммой. */
const THEME = "(e=>{e.classList.add('js');try{if(localStorage.theme==='light'){e.dataset.theme='light';document.querySelector('[name=theme-color]').content='#ffffff'}}catch{}})(document.documentElement)"
/**
 * Что странице можно. Скрипты только свои: чужой, даже попав в HTML, не запустится и
 * ничего никуда не отправит. GitHub Pages заголовков не даёт, поэтому правило в meta.
 */
const CSP = [
  "default-src 'none'",
  `script-src 'self' 'sha256-${createHash('sha256').update(THEME).digest('base64')}'`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'"
].join('; ')

function head(lang, { title, desc, path, root, alt = true }) {
  const url = `${SITE}/${path}`
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${alt ? LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}/${l === 'en' ? '' : l + '/'}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}/">` : ''}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/img/og-dark.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c0c0e">
<script>${THEME}</script>
<link rel="icon" href="${root}icon.svg">
${entry.css.map((f) => `<link rel="stylesheet" href="${root}${f}">`).join('\n')}`
}

// Картинки есть в двух видах, показывается одна. Скрытая ленивая не скачивается
const THEMES = [['for-dark', '-dark', ''], ['for-light', '', ' loading="lazy"']]
const langNav = (cur, root, t) => `<nav class="langs" aria-label="${t.nav.lang}">${LANGS.map((l) => `<a href="${root}${l === 'en' ? './' : l + '/'}" hreflang="${l}" lang="${l}" data-lang="${l}"${l === cur ? ' aria-current="true"' : ''} title="${TEXT[l].langName}">${l === 'uk' ? 'UA' : l.toUpperCase()}</a>`).join('')}</nav>`

function page(lang) {
  const t = TEXT[lang]
  const root = lang === 'en' ? './' : '../'
  const date = (d) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d))
  const macs = [files.arm, files.x64].filter(Boolean)
  const vars = { winVer: files.win.version, winSize: files.win.mb, macSize: macs.length ? Math.max(...macs.map((m) => m.mb)) : '' }
  const f = (s) => esc(s).replace(/\{(\w+)\}/g, (m, k) => (k === 'gemini' ? '<a href="https://aistudio.google.com/apikey">Google AI Studio</a>' : (vars[k] ?? m)))
  const one = (file, key, name, req, ic) =>
    file ? `<a class="file" data-os="${key}" href="${file.url}">${ic}<span><b>${name}</b><em class="tag">${t.get.forYou}</em></span><span>${req}</span><small>${t.get.free} · ${esc(t.get.size.replace('{n}', file.mb))} · ${esc(t.get.ver.replace('{v}', file.version).replace('{date}', date(file.date)))}</small><i>${I.down}</i></a>` : ''
  // Вход через Google появился в 0.1.3: пока выложена 0.1.2, о нём молчим.
  const what = [...t.get.what, ...(atLeast(files.win.version, '0.1.3') ? [t.get.signin] : [])]
  // Удаление аккаунта из программы есть с 0.1.4
  const faq = [...t.faq.items, ...(atLeast(files.win.version, '0.1.4') ? [t.faq.del] : [])]
  const steps = (list) => list.map(([h, p]) => `<li><h4>${f(h)}</h4><p>${f(p)}</p></li>`).join('')
  const hi = [['uk', 'Вітаю'], ['en', 'Hello'], ['de', 'Hallo'], ['es', 'Hola'], ['fr', 'Bonjour'], ['pl', 'Cześć'], ['it', 'Ciao'], ['pt', 'Olá']]
  const data = { cap: t.cap, call: t.call, story: t.story, more: { talk: t.more.talk, here: t.more.here, list: t.more.list, text: t.more.text, hi: hi.map((x) => x[1]) }, copied: t.get.copied, hero: { win: t.hero.win, mac: t.hero.mac, phone: t.hero.phone } }
  /** Преимущество: серая панель с живой картинкой, под ней подпись */
  const card = (view, cls, pic, [h, p], more = '') => `<article class="card ${cls}"><div class="pic">${pic}<canvas data-view="${view}" aria-hidden="true"></canvas></div><h3>${f(h)}</h3><p>${f(p)}${more}</p></article>`
  const m = t.more

  return `${head(lang, { title: t.title, desc: t.desc, path: lang === 'en' ? '' : lang + '/', root })}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Sufler', applicationCategory: 'BusinessApplication', operatingSystem: 'Windows 10, Windows 11, macOS 13', softwareVersion: files.win.version, description: t.desc, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } }).replaceAll('<', '\\u003c')}</script>
</head>
<body id="top">
<a class="skip" href="#download">${t.nav.skip}</a>
<header class="top">
  <a class="brand" href="#top">${logo}<span>Sufler</span></a>
  <nav class="links"><a href="#how">${t.nav.how}</a><a href="#app">${t.nav.app}</a><a href="${root}privacy">${t.nav.privacy}</a></nav>
  ${langNav(lang, root, t)}
  ${themeBtn(t)}
  <a class="btn small" href="#download">${t.nav.get}</a>
</header>
<main>
<section class="hero">
  <div class="intro">
    <h1>${f(t.hero.h)}</h1>
    <div>
      <p>${f(t.hero.p)}</p>
      <a class="btn" data-get href="${files.win.url}">${I.down}<span>${t.hero.win}</span></a>
      <p class="free"><b>${f(t.hero.free)}</b> ${f(t.hero.free2)}</p>
    </div>
  </div>
  <div class="film" id="how">
    <div class="stage"><div role="img" aria-label="${f(t.story.label)}">${THEMES.map(([cls, x, lazy]) => `<picture class="${cls}"><source media="(max-width: 800px)" srcset="${root}img/stage-tall${x}.webp"><img src="${root}img/stage${x}.webp" alt=""${lazy}></picture>`).join('')}<canvas></canvas></div><button class="pause" type="button" aria-label="${t.story.pause}">${I.pause}</button></div>
    <ol class="steps">
      ${t.steps.map((s, i) => `<li${i ? '' : ' class="on"'}><button type="button" aria-label="${f(s.h)}"${i ? '' : ' aria-current="true"'}><i></i><span>${f(s.h)}</span></button><p><b>${f(s.h)}.</b> ${f(s.p)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="more band" id="app">
  <h2>${f(m.h)}</h2>
  <div class="cards">
    ${card('chat', 'wide', THEMES.map(([cls, x]) => `<a class="window ${cls}" href="${root}img/window-${lang}${x}.webp" title="${m.zoom}"><img src="${root}img/window-${lang}${x}.webp" width="1680" height="1005" loading="lazy" alt="${esc(m.alt)}"></a>`).join(''), m.chat)}
    ${card('hands', '', `<div class="talk" aria-hidden="true">${m.talk.map((x, i) => `<p${i % 2 ? ' class="ask"' : ''}><span>${esc(x)}</span></p>`).join('')}</div>`, m.hands)}
    ${card('tongue', '', `<div class="hi" aria-hidden="true">${hi.map(([l, w], i) => `<span lang="${l}" style="--i:${i}">${w}</span>`).join('')}</div>`, m.tongue)}
    ${card('safe', 'wide', `<div class="own" aria-hidden="true"><div><b>${m.here}</b><ul>${m.list.map((x) => `<li>${x}</li>`).join('')}</ul></div><u><i></i><em>${m.text}</em></u><div class="ai"><b>Gemini</b><b>Claude</b></div></div>`, m.safe, ` <a href="${root}privacy">${m.link}</a>`)}
  </div>
</section>

<section class="get band" id="download">
  <div class="price"><h2>${f(t.get.h)}</h2><p>${t.get.price}</p><div class="sign"><canvas data-view="sign" aria-hidden="true"></canvas></div><ul>${t.get.freeList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <p class="phone-note"><span>${f(t.get.phone)}</span><button class="btn" type="button" data-share>${t.get.send}</button></p>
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
<header class="top solid"><a class="brand" href="./">${logo}<span>Sufler</span></a><nav class="links"><a href="./">Home</a><a href="${REPO}/issues">${t.nav.support}</a></nav>${themeBtn(t)}<a class="btn small" href="./#download">${t.nav.get}</a></header>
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
