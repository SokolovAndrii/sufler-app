// Две палитры для 3D и окна звонка. Основная тёмная, светлая включается кнопкой в шапке.
// Цвета самой страницы лежат в style.css, фон (ground, page) должен совпадать с ними.
import { CanvasTexture, Color, LinearFilter, SRGBColorSpace } from 'three'

const DARK = {
  dark: true, page: '#0c0c0e', ground: '#17171a', halo: '#2c2c31',
  ink: '#f4f4f5', faint: '#6e6e6e', plate: '#434343', plateGlow: 0.12, dim: '#949494', wire: '#77777f',
  env: 0.5, sun: 1.9, shadow: 0.42, wallShadow: 0.4,
  metal: '#a2a2a3', well: '#1d1d1d', keys: '#363636', legend: '#d6d6db', pad: '#8d8d8e', logo: '#3c3c42',
  sign: '#ececef', cap: '#4c4c4c', core: '#1e1e1e', ai: '#f1f1f1', aiInk: '#111113', edge: '#111113', hole: '#1f1f22',
  screen: '#1a1a1d', screenLine: '#34343a', screenDim: '#b4b4bb',
  call: {
    frame: '#111113', bar: '#1a1a1d', tool: '#d6d6db', label: '#9c9ca4', leave: '#ececef', leaveInk: '#111113',
    slide: '#ececef', ink: '#111113', dim: '#6b6b70', col: '#c6c6cc', hot: '#55555c',
    mine: ['#111113', '#ffffff'], theirs: ['#ffffff', '#111113'],
    client: { skin: '#dedee2', shade: '#a0a0a7', hair: '#161618', coat: '#26262a', coat2: '#1c1c1f', shirt: '#ececef', wall: ['#74747c', '#4b4b52'] },
    you: { skin: '#d2d2d6', shade: '#97979e', hair: '#2a2a2e', coat: '#cfcfd4', coat2: '#b2b2b8', shirt: '#6d6d75', wall: ['#5b5b63', '#3d3d44'] }
  }
}
const LIGHT = {
  dark: false, page: '#ffffff', ground: '#f1f1f3', halo: '#f1f1f3',
  ink: '#111113', faint: '#b9b9bf', plate: '#ffffff', plateGlow: 0.28, dim: '#a5a5ac', wire: '#8b8b92',
  env: 0.75, sun: 1.5, shadow: 0.1, wallShadow: 0.11,
  metal: '#dcdde0', well: '#c3c4c9', keys: '#fbfbfc', legend: '#8b8b92', pad: '#cfd0d4', logo: '#9a9aa1',
  sign: '#0c0c0e', cap: '#0c0c0e', core: '#c9c9ce', ai: '#0c0c0e', aiInk: '#ffffff', edge: '#111113', hole: '#e3e3e6',
  screen: '#ffffff', screenLine: '#dedee2', screenDim: '#55555c',
  call: {
    frame: '#ededf0', bar: '#ffffff', tool: '#3a3a40', label: '#6b6b70', leave: '#3a3a40', leaveInk: '#ffffff',
    slide: '#ffffff', ink: '#111113', dim: '#6b6b70', col: '#d0d0d5', hot: '#55555c',
    mine: ['#111113', '#ffffff'], theirs: ['#ffffff', '#111113'],
    client: { skin: '#e9e9ec', shade: '#b4b4ba', hair: '#2b2b2f', coat: '#4a4a50', coat2: '#3a3a40', shirt: '#f7f7f8', wall: ['#a3a3aa', '#85858d'] },
    you: { skin: '#dededf', shade: '#a9a9af', hair: '#4a4a4f', coat: '#f0f0f2', coat2: '#d8d8dc', shirt: '#8a8a91', wall: ['#7d7d85', '#67676f'] }
  }
}

/** Текущая палитра. Меняется на месте: все, кто её держит, видят новые цвета. */
export const P = {}
export const readTheme = () => Object.assign(P, document.documentElement.dataset.theme === 'light' ? LIGHT : DARK)
readTheme()

let glow = null
/** Фон картинки: светлый ровный, а в тёмной теме за предметом мягкий свет. */
export function backdrop() {
  if (!P.dark) return new Color(P.ground)
  if (glow) return glow
  const c = document.createElement('canvas')
  c.width = 960
  c.height = 600
  const g = c.getContext('2d')
  const r = g.createRadialGradient(480, 270, 0, 480, 270, 560)
  r.addColorStop(0, P.halo)
  r.addColorStop(1, P.ground)
  g.fillStyle = r
  g.fillRect(0, 0, 960, 600)
  // Лёгкое зерно: без него на тёмном переходе видны кольца
  const d = g.getImageData(0, 0, 960, 600)
  for (let i = 0; i < d.data.length; i += 4) { const n = Math.round((Math.random() - 0.5) * 3); d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n }
  g.putImageData(d, 0, 0)
  glow = new CanvasTexture(c)
  return Object.assign(glow, { colorSpace: SRGBColorSpace, generateMipmaps: false, minFilter: LinearFilter })
}
