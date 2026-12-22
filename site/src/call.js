// Рисует окно видеозвонка на canvas. Одна картинка на всех: экран 3D-ноутбука,
// примеры звонков. Люди нарисованы фигурами, чужих логотипов и фотографий нет.

const FONT = '"Onest Variable", "Segoe UI", system-ui, sans-serif'
const LOOKS = {
  host: { skin: '#dba183', shade: '#b8765c', hair: '#241b26', coat: '#3f4c6b', coat2: '#2d3850', shirt: '#e9e4ee', wall: ['#4b4458', '#2a2533'], lamp: '#f2d24b', glasses: true, bun: true },
  supplier: { skin: '#c98d68', shade: '#9f6345', hair: '#1c1518', coat: '#6b4a3a', coat2: '#4e3428', shirt: '#dfe6e4', wall: ['#3c4d52', '#212c31'], lamp: '#f0a95b', beard: true },
  client: { skin: '#ebb99b', shade: '#c98a70', hair: '#7a3f22', coat: '#75507f', coat2: '#573a61', shirt: '#f3ead9', wall: ['#5a4660', '#312638'], lamp: '#f2d24b', long: true },
  you: { skin: '#dfa886', shade: '#bb7d60', hair: '#35241f', coat: '#4c4557', coat2: '#383241', shirt: '#cfc7d8', wall: ['#51475f', '#2d2738'], lamp: '#b9a6e8' }
}

const p = (d) => new Path2D(d)
const FACE = p('M-26-18C-26-46 26-46 26-18C27 4 17 29 0 29C-17 29-27 4-26-18Z')
const NECK = p('M-13 14H13V38C7 47-7 47-13 38Z')
const BODY = p('M-78 130C-76 76-52 60-16 50C-8 60 8 60 16 50C52 60 76 76 78 130Z')
const COAT_SHADE = p('M20 49C54 60 77 76 78 130H30C40 100 34 74 20 49Z')
const SHIRT = p('M-16 49C-8 62 8 62 16 49L7 90L0 104L-7 90Z')
const HAIR = p('M-29-14C-34-48-16-62 4-61C27-60 35-42 29-13C25-27 20-34 8-37C-6-33-22-32-29-14Z')
const HAIR_LONG = p('M-30-12C-38-54-14-64 3-63C30-62 37-40 33-8C31 14 38 28 30 44C22 48 20 34 23 14C26-10 22-30 8-38C-6-32-20-30-24-12C-27 12-20 34-26 45C-37 38-30 10-30-12Z')
const BEARD = p('M-25-2C-22 10-14 12-8 9C-3 6 3 6 8 9C14 12 22 10 25-2C25 20 14 33 0 33C-14 33-25 20-25-2Z')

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
  if (L.bun) {
    g.fillStyle = L.hair
    g.beginPath()
    g.arc(6, -63, 13, 0, 7)
    g.fill()
  }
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
  if (L.beard) {
    g.fillStyle = L.hair
    g.fill(BEARD)
  }
  g.fillStyle = L.hair
  g.fill(L.long ? HAIR_LONG : HAIR)
  // Брови, глаза, нос
  g.strokeStyle = L.hair
  g.lineCap = 'round'
  g.lineWidth = 2.2
  g.beginPath()
  g.moveTo(-16, -15.5); g.quadraticCurveTo(-11, -18.5, -5.5, -15.8)
  g.moveTo(5.5, -15.8); g.quadraticCurveTo(11, -18.5, 16, -15.5)
  g.stroke()
  const blink = t % 4.3 < 0.13 ? 0.12 : 1
  g.fillStyle = '#1b1219'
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
  g.fillStyle = L.beard ? '#d98a7a' : '#8e4038'
  g.beginPath()
  g.ellipse(0, 14, 6.6, open, 0, 0, 7)
  g.fill()
  if (L.glasses) {
    g.strokeStyle = '#15101a'
    g.lineWidth = 1.7
    g.beginPath()
    g.roundRect(-19, -15, 16.5, 13.5, 5)
    g.roundRect(2.5, -15, 16.5, 13.5, 5)
    g.moveTo(-2.5, -9); g.lineTo(2.5, -9)
    g.stroke()
  }
  g.restore()
  g.restore()
}

/** Комната за спиной: стена, полка, лампа. */
function room(g, look, x, y, w, h, small) {
  const L = LOOKS[look]
  const wall = g.createLinearGradient(x, y, x + w * 0.4, y + h)
  wall.addColorStop(0, L.wall[0])
  wall.addColorStop(1, L.wall[1])
  g.fillStyle = wall
  g.fillRect(x, y, w, h)
  const glow = g.createRadialGradient(x + w * 0.14, y + h * 0.36, 0, x + w * 0.14, y + h * 0.36, h * 0.75)
  glow.addColorStop(0, L.lamp + '66')
  glow.addColorStop(1, L.lamp + '00')
  g.fillStyle = glow
  g.fillRect(x, y, w, h)
  if (small) return
  // Лампа
  g.fillStyle = L.lamp
  g.beginPath()
  g.moveTo(x + w * 0.105, y + h * 0.38); g.lineTo(x + w * 0.125, y + h * 0.27)
  g.lineTo(x + w * 0.165, y + h * 0.27); g.lineTo(x + w * 0.185, y + h * 0.38)
  g.fill()
  g.fillStyle = '#17121c'
  g.fillRect(x + w * 0.143, y + h * 0.38, w * 0.004, h * 0.62)
  // Полка с книгами
  const sx = x + w * 0.7
  g.fillStyle = 'rgba(12,8,16,.42)'
  g.fillRect(sx, y + h * 0.36, w * 0.24, h * 0.014)
  g.fillRect(sx, y + h * 0.64, w * 0.24, h * 0.014)
  const books = [['#8b5b6e', 0.15], ['#c4a356', 0.19], ['#5b6f8b', 0.17], ['#39324a', 0.2], ['#a7665a', 0.14], ['#6d8478', 0.18], ['#4b3d5e', 0.16]]
  books.forEach(([c, bh], i) => {
    g.fillStyle = c
    const row = i < 4 ? 0.36 : 0.64
    g.fillRect(sx + w * (0.014 + (i % 4) * 0.027), y + h * (row - bh), w * 0.022, h * bh)
  })
  g.fillStyle = '#6d8478'
  g.beginPath()
  g.ellipse(sx + w * 0.18, y + h * 0.56, w * 0.03, h * 0.075, 0, 0, 7)
  g.fill()
}

const ICONS = [
  'M7 3a3 3 0 016 0v5a3 3 0 01-6 0zM4 8a6 6 0 0012 0M10 14v3',
  'M2 5h11v10H2zM13 9l5-3v8l-5-3',
  'M8 9a3 3 0 100-6 3 3 0 000 6zM2 17c.6-4 3-6 6-6s5.4 2 6 6M14 4a3 3 0 010 5M16 11.5c1.5.8 2.3 2.5 2.6 5',
  'M3 4h14v10H9l-4 3v-3H3z',
  'M2 4h16v11H2zM10 12V7M7.5 9.3L10 6.8l2.5 2.5'
].map(p)

export function drawCall(g, W, H, o) {
  const k = W / 1280
  const T = o.text
  g.save()
  g.fillStyle = '#131017'
  g.fillRect(0, 0, W, H)
  const bar = 74 * k
  const top = 34 * k
  const vw = W, vh = H - bar - top
  g.save()
  g.beginPath()
  g.rect(0, top, vw, vh)
  g.clip()
  room(g, o.look, 0, top, vw, vh)
  person(g, o.look, W * 0.45, top + vh * 0.62, (vh / 200) * 1.05, { t: o.t, talk: o.talk })
  g.restore()
  // Верхняя полоса
  g.fillStyle = '#3ccf7e'
  g.beginPath(); g.arc(20 * k, 17 * k, 4.5 * k, 0, 7); g.fill()
  g.fillStyle = '#a79fb0'
  g.font = `500 ${15 * k}px ${FONT}`
  g.textBaseline = 'middle'
  const s = 767 + Math.floor(o.t)
  g.fillText(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, 34 * k, 18 * k)
  // Я в углу
  const mw = 236 * k, mh = 158 * k, mx = W - mw - 22 * k, my = top + vh - mh - 20 * k
  g.save()
  g.beginPath()
  g.roundRect(mx, my, mw, mh, 14 * k)
  g.clip()
  room(g, 'you', mx, my, mw, mh, true)
  person(g, 'you', mx + mw / 2, my + mh * 0.62, mh / 190, { t: o.t + 1.7, talk: o.me })
  g.restore()
  const ring = (x, y, w, h, r) => {
    g.strokeStyle = '#3ccf7e'
    g.lineWidth = 4 * k
    g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke()
  }
  if (o.me) ring(mx, my, mw, mh, 14 * k)
  if (o.talk) ring(3 * k, top + 3 * k, vw - 6 * k, vh - 6 * k, 10 * k)
  const tag = (label, x, y) => {
    g.font = `500 ${15 * k}px ${FONT}`
    const w = g.measureText(label).width + 20 * k
    g.fillStyle = 'rgba(14,10,18,.68)'
    g.beginPath(); g.roundRect(x, y, w, 26 * k, 7 * k); g.fill()
    g.fillStyle = '#f3eff5'
    g.fillText(label, x + 10 * k, y + 14 * k)
  }
  tag(T[o.look], 18 * k, top + vh - 44 * k)
  tag(T.you, mx + 10 * k, my + 10 * k)
  // Субтитр собеседника
  if (o.caption) {
    g.font = `500 ${24 * k}px ${FONT}`
    const max = W * 0.52
    const lines = wrap(g, o.caption, max)
    const lh = 33 * k
    const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 36 * k
    const x = W * 0.45 - w / 2, y = top + vh - lines.length * lh - 40 * k
    g.fillStyle = 'rgba(14,10,18,.8)'
    g.beginPath(); g.roundRect(x, y, w, lines.length * lh + 20 * k, 14 * k); g.fill()
    g.fillStyle = '#fff'
    lines.forEach((l, i) => g.fillText(l, x + 18 * k, y + 10 * k + lh * (i + 0.5)))
  }
  // Панель кнопок
  g.lineJoin = g.lineCap = 'round'
  const step = 92 * k, x0 = W / 2 - step * 2
  g.textAlign = 'center'
  T.tools.forEach((label, i) => {
    const cx = x0 + i * step, share = i === 4
    g.save()
    g.translate(cx - 12 * k, H - bar + 12 * k)
    g.scale(1.2 * k, 1.2 * k)
    g.strokeStyle = share ? '#3ccf7e' : '#d6d0dc'
    g.lineWidth = 1.5
    g.stroke(ICONS[i])
    g.restore()
    g.fillStyle = share ? '#3ccf7e' : '#a79fb0'
    g.font = `500 ${13 * k}px ${FONT}`
    g.fillText(label, cx, H - 18 * k)
  })
  g.fillStyle = '#d8433f'
  g.beginPath(); g.roundRect(W - 112 * k, H - bar + 19 * k, 90 * k, 36 * k, 10 * k); g.fill()
  g.fillStyle = '#fff'
  g.font = `600 ${15 * k}px ${FONT}`
  g.fillText(T.leave, W - 67 * k, H - bar + 38 * k)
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
