// Ход фильма во времени. Состояние берётся по номеру сцены и секунде, поэтому любой
// миг можно показать сразу: по нажатию, для снимка или без анимации.

/** Сколько секунд идёт сцена: слышит, ищет, отвечает, видит экран, невидим */
export const DUR = [5.4, 5.9, 6.6, 9, 7]
/** Главный миг каждой сцены: его показываем тем, кто отключил анимацию */
export const PEAK = [3, 3.4, 6, 8, 3.1]
const WPS = 9

const ramp = (s, a, b) => { const x = Math.min(1, Math.max(0, (s - a) / (b - a))); return x * x * (3 - 2 * x) }
const part = (text, k) => { const w = text.split(' '); return w.slice(0, Math.ceil(w.length * Math.min(1, k))).join(' ') }

export function moment(n, s, story) {
  const one = { q: story.ask, a: story.say }, two = { q: story.ask2, a: story.say2 }
  const m = { item: one, mode: 'thinking', words: 0, end: false, caption: '', talk: false, me: false, voice: 0, slide: 0, mark: 0, wipe: 1 }
  const read = (from) => {
    const total = m.item.a.split(' ').length
    m.mode = 'answer'
    m.words = Math.max(1, Math.min(total, Math.ceil((s - from) * WPS)))
    m.end = m.words === total
    m.me = s - from > total / WPS + 0.6
  }
  if (n === 0) {
    m.mode = s < 0.5 ? 'idle' : 'listening'
    m.talk = s > 0.5 && s < 4.4
    m.caption = s > 0.6 ? part(one.q, (s - 0.6) / 2.8) : ''
    m.voice = ramp(s, 0.5, 1) * (1 - ramp(s, 4.3, 4.9))
  } else if (n === 1) m.caption = s < 1.2 ? one.q : ''
  else if (n === 2) read(0.5)
  if (n === 2 && s < 0.5) m.mode = 'thinking'
  if (n === 3) {
    m.item = two
    m.slide = ramp(s, 0, 0.6)
    m.talk = s > 0.7 && s < 3
    m.caption = s > 0.7 && s < 4.4 ? part(two.q, (s - 0.7) / 2) : ''
    m.mark = ramp(s, 4, 4.8)
    if (s < 3.2) m.mode = 'listening'
    else if (s > 4.5) read(4.5)
  }
  if (n === 4) {
    m.item = two
    m.slide = m.mark = 1
    read(-9)
    m.me = false
    m.wipe = 1 - 0.99 * ramp(s, 0.7, 2.6) + 0.55 * ramp(s, 4.4, 5.6)
    if (s < 0.7) m.wipe = 1
  }
  return m
}
