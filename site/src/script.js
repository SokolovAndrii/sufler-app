// Ход разговора во времени: слушаю → думаю → ответ. Один сценарий и для 3D, и
// для примеров. Время считается от начала, поэтому состояние можно взять в любой миг.

export const LISTEN = 2.6
export const THINK = 1.3
const WPS = 11

/** kind: какой отрезок показывать; s — секунд с его начала */
export function moment(item, s, { loop = false, hold = 6 } = {}) {
  const q = item.q.split(' ')
  const a = item.a.split(' ')
  const ask = Math.max(LISTEN, q.length * 0.28)
  const total = 0.8 + ask + THINK + a.length / WPS + hold
  if (loop) s %= total
  let t = s - 0.8
  if (t < 0) return { mode: 'idle', caption: '', words: 0, talk: false, end: false }
  if (t < ask) return { mode: 'listening', caption: q.slice(0, Math.ceil((t / (ask - 0.5)) * q.length)).join(' '), words: 0, talk: t < ask - 0.4, end: false }
  t -= ask
  if (t < THINK) return { mode: 'thinking', caption: item.q, words: 0, talk: false, end: false }
  t -= THINK
  const words = Math.min(a.length, Math.ceil(t * WPS))
  return { mode: 'answer', caption: '', words, talk: false, me: t > a.length / WPS + 0.8, end: words === a.length }
}
