/**
 * Что сейчас можно скачать. Источник один: выпуски в этом репозитории.
 *
 * Для каждого файла берётся самый новый выпуск, в котором он ЕСТЬ. Версии для
 * Windows и Mac выходят не одновременно, и ссылка /latest/download/… на
 * пропущенный файл вела бы в 404.
 */
const REPO = 'SokolovAndrii/sufler-app'
const FILES = { win: 'Sufler-Setup.exe', arm: 'Sufler-mac-arm64.dmg', x64: 'Sufler-mac-x64.dmg' }

export async function release() {
  const token = process.env.GITHUB_TOKEN
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=50`, {
    headers: { accept: 'application/vnd.github+json', 'user-agent': 'site-build', ...(token && { authorization: `Bearer ${token}` }) }
  })
  // Ошибка останавливает сборку: на сайте тогда остаётся прошлая рабочая версия.
  if (!res.ok) throw new Error(`GitHub ответил ${res.status} на запрос выпусков`)
  const list = (await res.json())
    .filter((r) => !r.draft && !r.prerelease)
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))
  const out = {}
  for (const [key, name] of Object.entries(FILES)) {
    for (const r of list) {
      const a = r.assets.find((x) => x.name === name && x.state === 'uploaded')
      if (!a) continue
      out[key] = { version: r.tag_name.replace(/^v/, ''), date: r.published_at, mb: Math.round(a.size / 1e6), url: a.browser_download_url }
      break
    }
  }
  if (!out.win) throw new Error(`Ни в одном выпуске нет ${FILES.win}`)
  return out
}

/** «0.1.10» новее «0.1.9»: сравниваем числами, а не строками. */
export function atLeast(version, min) {
  const [a, b] = [version, min].map((v) => v.split('.').map(Number))
  for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0)
  return true
}
