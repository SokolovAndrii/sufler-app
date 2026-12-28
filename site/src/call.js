// Рисует окно видеозвонка на canvas: экран 3D-ноутбука. Всё в серых тонах, жёлтая
// только рамка суфлёра. Человек нарисован фигурами, чужих логотипов и фотографий нет.

const FONT = '"Onest Variable", "Segoe UI", system-ui, sans-serif'
const LIME = '#f2d24b'
const LOOKS = {
  client: { skin: '#e9e9ec', shade: '#b4b4ba', hair: '#2b2b2f', coat: '#4a4a50', coat2: '#3a3a40', shirt: '#f7f7f8', wall: ['#a3a3aa', '#85858d'] },
  you: { skin: '#dededf', shade: '#a9a9af', hair: '#4a4a4f', coat: '#f0f0f2', coat2: '#d8d8dc', shirt: '#8a8a91', wall: ['#7d7d85', '#67676f'] }
}

const p = (d) => new Path2D(d)
const FACE = p('M-26-18C-26-46 26-46 26-18C27 4 17 29 0 29C-17 29-27 4-26-18Z')
const NECK = p('M-13 14H13V38C7 47-7 47-13 38Z')
const BODY = p('M-78 130C-76 76-52 60-16 50C-8 60 8 60 16 50C52 60 76 76 78 130Z')
const COAT_SHADE = p('M20 49C54 60 77 76 78 130H30C40 100 34 74 20 49Z')
const SHIRT = p('M-16 49C-8 62 8 62 16 49L7 90L0 104L-7 90Z')
const HAIR = p('M-29-14C-34-48-16-62 4-61C27-60 35-42 29-13C25-27 20-34 8-37C-6-33-22-32-29-14Z')

function person(g, look, x, y, s, o) {
  const L = LOOKS[look]
  const t = o.t
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.fillStyle = L.coat
  g.fill(BODY)
  g.fillStyle = L.coat2
  g.fill(COAT_SHADE)
  g.fillStyle = L.shirt
  g.fill(SHIRT)
  // Голова чуть живёт: без этого человек выглядит картинкой.
  g.translate(Math.sin(t * 0.7) * 1.4, 13 + Math.sin(t * 1.1) * 0.9)
  g.save()
  g.scale(1.1, 1)
  g.rotate(Math.sin(t * 0.55) * 0.025 + (o.talk ? Math.sin(t * 2.3) * 0.02 : 0))
  g.fillStyle = L.shade
  g.fill(NECK)
  g.fillStyle = L.skin
  g.fill(FACE)
  // Свет слева: правая половина лица в тени.
  g.save()
  g.clip(FACE)
  g.fillStyle = L.shade
  g.globalAlpha = 0.55
  g.beginPath()
  g.ellipse(27, 0, 17, 46, 0.12, 0, 7)
  g.fill()
  g.restore()
  g.fillStyle = L.hair
  g.fill(HAIR)
  // Брови, глаза, нос
  g.strokeStyle = L.hair
  g.lineCap = 'round'
  g.lineWidth = 2.2
  g.beginPath()
  g.moveTo(-16, -15.5); g.quadraticCurveTo(-11, -18.5, -5.5, -15.8)
  g.moveTo(5.5, -15.8); g.quadraticCurveTo(11, -18.5, 16, -15.5)
  g.stroke()
  const blink = t % 4.3 < 0.13 ? 0.12 : 1
  g.fillStyle = '#1c1c1f'
  for (const ex of [-10.5, 10.5]) {
    g.beginPath()
    g.ellipse(ex, -8, 2.6, 3 * blink, 0, 0, 7)
    g.fill()
  }
  g.strokeStyle = L.shade
  g.lineWidth = 1.8
  g.beginPath()
  g.moveTo(0.5, -6); g.quadraticCurveTo(4, 3, -0.5, 4)
  g.stroke()
  const open = o.talk ? 1.2 + Math.abs(Math.sin(t * 9) + Math.sin(t * 14.3)) * 2.1 : 0.9
  g.fillStyle = '#6a6a71'
  g.beginPath()
  g.ellipse(0, 14, 6.6, open, 0, 0, 7)
  g.fill()
  g.restore()
  g.restore()
}

const ICONS = [
  'M7 3a3 3 0 016 0v5a3 3 0 01-6 0zM4 8a6 6 0 0012 0M10 14v3',
  'M2 5h11v10H2zM13 9l5-3v8l-5-3',
  'M8 9a3 3 0 100-6 3 3 0 000 6zM2 17c.6-4 3-6 6-6s5.4 2 6 6M14 4a3 3 0 010 5M16 11.5c1.5.8 2.3 2.5 2.6 5',
  'M3 4h14v10H9l-4 3v-3H3z',
  'M2 4h16v11H2zM10 12V7M7.5 9.3L10 6.8l2.5 2.5'
].map(p)

/** Квартальные продажи на слайде: на четвёртый столбик суфлёр ставит рамку. */
const SALES = [120, 150, 190, 285]

export function drawCall(g, W, H, o) {
  const k = W / 1280
  const T = o.text
  const bar = 74 * k, vh = H - bar
  const font = (px, w = 500) => { g.font = `${w} ${px * k}px ${FONT}` }
  const box = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
  const mix = (a, b) => a + (b - a) * o.slide
  g.save()
  g.fillStyle = '#ededf0'
  g.fillRect(0, 0, W, H)
  g.textBaseline = 'middle'

  const tile = (look, x, y, w, h, r, s, talk) => {
    g.save()
    box(x, y, w, h, r)
    g.clip()
    const wall = g.createLinearGradient(x, y, x + w * 0.5, y + h)
    LOOKS[look].wall.forEach((c, i) => wall.addColorStop(i, c))
    g.fillStyle = wall
    g.fillRect(x, y, w, h)
    person(g, look, x + w / 2, y + h * 0.62, s, { t: o.t + (look === 'you' ? 1.7 : 0), talk })
    font(15)
    const tw = g.measureText(T[look]).width + 20 * k
    g.fillStyle = 'rgba(17,17,19,.66)'
    box(x + 12 * k, y + h - 38 * k, tw, 26 * k, 8 * k); g.fill()
    g.fillStyle = '#fff'
    g.fillText(T[look], x + 22 * k, y + h - 24 * k)
    g.restore()
    if (talk) { g.strokeStyle = '#fff'; g.lineWidth = 4 * k; box(x + 2 * k, y + 2 * k, w - 4 * k, h - 4 * k, r); g.stroke() }
  }

  // Слайд, который видят все
  const sx = 24 * k, sy = 24 * k, sw = W - 300 * k, sh = vh - 34 * k
  let q4 = null
  if (o.slide > 0) {
    g.save()
    g.globalAlpha = o.slide
    g.fillStyle = '#fff'
    box(sx, sy, sw, sh, 14 * k); g.fill()
    g.fillStyle = '#111113'
    font(40, 600)
    g.fillText(o.story.slide, sx + 36 * k, sy + 62 * k)
    const base = sy + sh - 118 * k, bw = 128 * k, gap = (sw - 72 * k - bw * 4) / 3
    g.textAlign = 'center'
    SALES.forEach((v, i) => {
      const x = sx + 36 * k + i * (bw + gap), h = v * 1.13 * k
      g.fillStyle = i === 3 ? '#55555c' : '#d0d0d5'
      box(x, base - h, bw, h, [10 * k, 10 * k, 0, 0]); g.fill()
      g.fillStyle = '#111113'
      font(30, 600)
      g.fillText(v, x + bw / 2, base - h - 26 * k)
      g.fillStyle = '#6b6b70'
      font(24)
      g.fillText(`${o.story.q}${o.story.q.length > 1 ? ' ' : ''}${i + 1}`, x + bw / 2, base + 30 * k)
      if (i === 3) q4 = [x - 16 * k, base - h - 52 * k, bw + 32 * k, h + 106 * k]
    })
    g.restore()
  }
  // Собеседник: сначала во всё окно, при показе экрана уезжает в угол
  const cw = 228 * k, ch = 152 * k, cx = W - cw - 24 * k
  const w1 = mix(W, cw), h1 = mix(vh, ch)
  tile('client', mix(0, cx), mix(0, 24 * k), w1, h1, 14 * k * o.slide, mix((vh / 200) * 1.05, ch / 190), o.talk)
  const meY = mix(vh - ch - 22 * k, 24 * k + ch + 14 * k)
  tile('you', cx, meY, cw, ch, 14 * k, ch / 190, o.me)

  // Рамка суфлёра: обводит нужный столбик, но только на вашей стороне экрана
  if (q4 && o.mark > 0) {
    g.save()
    g.beginPath(); g.rect(0, 0, W * o.wipe, H); g.clip()
    const len = 2 * (q4[2] + q4[3])
    g.setLineDash([len * o.mark, len])
    box(...q4, 14 * k)
    g.strokeStyle = LIME
    g.lineWidth = 8 * k
    g.stroke()
    g.restore()
  }

  if (o.caption) {
    font(36)
    const lines = wrap(g, o.caption, W * 0.6), lh = 46 * k
    const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 44 * k
    const x = mix(W / 2, sx + sw / 2) - w / 2, y = vh - lines.length * lh - mix(50, 26) * k
    g.fillStyle = 'rgba(17,17,19,.86)'
    box(x, y, w, lines.length * lh + 22 * k, 16 * k); g.fill()
    g.fillStyle = '#fff'
    lines.forEach((l, i) => g.fillText(l, x + 22 * k, y + 12 * k + lh * (i + 0.5)))
  }

  // Панель кнопок
  g.fillStyle = '#fff'
  g.fillRect(0, vh, W, bar)
  g.lineJoin = g.lineCap = 'round'
  const step = 92 * k, x0 = W / 2 - step * 2
  g.textAlign = 'center'
  T.tools.forEach((label, i) => {
    const x = x0 + i * step
    g.save()
    g.translate(x - 12 * k, vh + 12 * k)
    g.scale(1.2 * k, 1.2 * k)
    g.strokeStyle = '#3a3a40'
    g.lineWidth = 1.5
    g.stroke(ICONS[i])
    g.restore()
    g.fillStyle = '#6b6b70'
    font(13)
    g.fillText(label, x, H - 18 * k)
  })
  g.fillStyle = '#3a3a40'
  box(W - 112 * k, vh + 19 * k, 90 * k, 36 * k, 10 * k); g.fill()
  g.fillStyle = '#fff'
  font(15, 600)
  g.fillText(T.leave, W - 67 * k, vh + 38 * k)

  // Подписи по обе стороны границы: что на вашем экране и что видят остальные
  if (o.wipe < 0.995) {
    const x = W * o.wipe
    font(30, 560)
    const lab = (s, left) => {
      const w = g.measureText(s).width + 44 * k
      const bx = left ? x - w - 20 * k : x + 20 * k
      const room = left ? bx > 4 * k : bx + w < W
      if (!room) return
      g.fillStyle = left ? '#111113' : '#fff'
      box(bx, vh - 78 * k, w, 58 * k, 29 * k); g.fill()
      if (!left) { g.strokeStyle = '#111113'; g.lineWidth = 2.5 * k; g.stroke() }
      g.fillStyle = left ? '#fff' : '#111113'
      g.fillText(s, bx + w / 2, vh - 47 * k)
    }
    lab(o.story.mine, true)
    lab(o.story.theirs, false)
  }
  g.restore()
}

export function wrap(g, text, max) {
  const out = []
  let line = ''
  for (const w of text.split(' ')) {
    const next = line ? line + ' ' + w : w
    if (line && g.measureText(next).width > max) { out.push(line); line = w } else line = next
  }
  out.push(line)
  return out
}
