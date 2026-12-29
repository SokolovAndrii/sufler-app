// 3D-сцена: студия, ноутбук со звонком и капсула под камерой. Пять коротких
// сцен показывают функции программы. Всё серое, жёлтое только то, что делает Sufler.
// Цвета берутся из палитры (theme.js), paint() меняет их на ходу.
// Модели собраны кодом. Рисуется, только пока видна.
import {
  CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group,
  InstancedMesh, LinearFilter, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping,
  Object3D, PCFShadowMap, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Shape, SRGBColorSpace,
  Vector3, WebGLRenderer
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { drawCall, wrap } from './call.js'
import { DUR, PEAK, moment } from './script.js'
import { P, backdrop, readTheme } from './theme.js'

export const LIME = '#f2d24b'
export const FONT = '"Onest Variable", "Segoe UI", system-ui, sans-serif'
const { damp, lerp, clamp, smoothstep } = MathUtils

export function roundRect(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
export const slab = (w, h, d, r, b = 0.012) =>
  new ExtrudeGeometry(roundRect(w - b * 2, h - b * 2, r), { depth: d - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, b)

/**
 * live — картинка меняется на ходу. Такой холст держим в памяти процессора и без
 * уменьшенных копий: иначе каждая перезаливка давала рывок до 80 мс.
 */
export function canvas(w, h, live) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  if (live) { t.generateMipmaps = false; t.minFilter = LinearFilter } else t.anisotropy = 4
  return { c, g: c.getContext('2d', { willReadFrequently: !!live }), t }
}

/** Студийный свет для отражений: мягкие панели вместо файла HDR. */
export function studio(renderer) {
  const s = new Scene()
  s.background = new Color('#b9b9be')
  const panel = (power, w, h, x, y, z) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color('#ffffff').multiplyScalar(power), side: DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(3.2, 8, 4, 0, 7, 1)
  panel(2, 2, 6, -7, 2, 2)
  panel(1.4, 1.4, 5, 7, 2, 0)
  const pm = new PMREMGenerator(renderer)
  const rt = pm.fromScene(s, 0.04)
  pm.dispose()
  return rt.texture
}

/* ───── ноутбук ───── */

const LW = 3.3, LD = 2.25, LH = 2.16, BT = 0.1
const SW = 3.12, SH = SW * 0.625

function keyboard() {
  const rows = [
    ['esc', ...Array.from({ length: 12 }, (_, i) => 'F' + (i + 1)), ''],
    ['`', ...'1234567890-='.split(''), ['⌫', 1.6]],
    [['tab', 1.6], ...'QWERTYUIOP[]'.split(''), '\\'],
    [['caps', 1.85], ...'ASDFGHJKL;\''.split(''), ['↵', 1.85]],
    [['shift', 2.4], ...'ZXCVBNM,./'.split(''), ['shift', 2.4]],
    ['fn', 'ctrl', 'alt', ['', 1.3], ['', 5.2], ['', 1.3], 'alt', '◂', '▾', '▸']
  ]
  const W = 2.72, step = 0.182, gap = 0.024
  const keys = []
  rows.forEach((row, r) => {
    const units = row.reduce((s, k) => s + (Array.isArray(k) ? k[1] : 1), 0)
    const u = W / units
    let x = -W / 2
    for (const k of row) {
      const [label, n] = Array.isArray(k) ? k : [k, 1]
      const h = r === 0 ? step * 0.62 : step
      keys.push({ label, x: x + (u * n) / 2, z: r === 0 ? 0.03 : r * step, w: u * n - gap, d: h - gap })
      x += u * n
    }
  })
  return keys
}

export function laptop(callTex) {
  const root = new Group()
  const metal = new MeshPhysicalMaterial({ color: P.metal, metalness: 0.35, roughness: 0.42 })
  const dark = new MeshStandardMaterial({ color: '#0b090e', metalness: 0.3, roughness: 0.55 })
  const add = (geo, mat, parent = root) => {
    const m = new Mesh(geo, mat)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  const base = add(slab(LW, LD, BT, 0.14), metal)
  base.rotation.x = -Math.PI / 2
  base.position.y = 0.03
  for (const x of [-1.35, 1.35]) for (const z of [-0.85, 0.85]) add(new CylinderGeometry(0.05, 0.05, 0.03, 16), dark).position.set(x, 0.015, z)
  const top = 0.03 + BT
  // Ниша клавиатуры, клавиши и подписи одной текстурой сверху
  const wellMat = new MeshStandardMaterial({ color: P.well, roughness: 0.7 })
  const well = add(slab(2.8, 1.12, 0.01, 0.05, 0.003), wellMat)
  well.rotation.x = -Math.PI / 2
  well.position.set(0, top - 0.006, -0.34)
  const keys = keyboard()
  const caps = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.12), new MeshStandardMaterial({ color: P.keys, roughness: 0.6 }), keys.length)
  const o = new Object3D()
  const z0 = -0.81
  keys.forEach((k, i) => {
    o.position.set(k.x, top + 0.012, z0 + k.z)
    o.scale.set(k.w, 0.026, k.d)
    o.updateMatrix()
    caps.setMatrixAt(i, o.matrix)
  })
  caps.receiveShadow = true
  root.add(caps)
  const leg = canvas(1600, 660)
  leg.g.fillStyle = '#fff'
  leg.g.textAlign = 'center'
  leg.g.textBaseline = 'middle'
  const kx = 1600 / 2.8, kz = 660 / 1.155
  for (const k of keys) {
    leg.g.font = `500 ${k.label.length > 1 ? 22 : 34}px ${FONT}`
    leg.g.fillText(k.label, (k.x + 1.4) * kx, (k.z + 0.075) * kz)
  }
  const legend = new Mesh(new PlaneGeometry(2.8, 1.155), new MeshBasicMaterial({ map: leg.t, color: P.legend, transparent: true, opacity: 0.75, depthWrite: false }))
  legend.rotation.x = -Math.PI / 2
  legend.position.set(0, top + 0.0265, z0 - 0.075 + 1.155 / 2)
  root.add(legend)
  const pad = add(slab(1.15, 0.62, 0.006, 0.05, 0.002), new MeshPhysicalMaterial({ color: P.pad, metalness: 0.3, roughness: 0.35 }))
  pad.rotation.x = -Math.PI / 2
  pad.position.set(0, top - 0.003, 0.7)

  const hinge = add(new CylinderGeometry(0.05, 0.05, LW * 0.72, 24), dark)
  hinge.rotation.z = Math.PI / 2
  hinge.position.set(0, top, -LD / 2 + 0.03)

  const lid = new Group()
  lid.position.set(0, top + 0.02, -LD / 2 + 0.04)
  root.add(lid)
  const back = add(slab(LW, LH, 0.05, 0.14), metal, lid)
  back.position.set(0, LH / 2, -0.05)
  const glass = add(slab(LW - 0.03, LH - 0.03, 0.008, 0.125, 0.002), new MeshPhysicalMaterial({ color: '#08080a', roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 }), lid)
  glass.position.set(0, LH / 2, 0)
  const screen = new Mesh(new PlaneGeometry(SW, SH), new MeshBasicMaterial({ map: callTex, toneMapped: false }))
  screen.position.set(0, LH / 2 - 0.025, 0.0095)
  lid.add(screen)
  const camY = LH - 0.052
  const lens = new Mesh(new CircleGeometry(0.02, 24), new MeshBasicMaterial({ color: '#3a3a42' }))
  lens.position.set(0, camY, 0.0095)
  const led = new Mesh(new CircleGeometry(0.008, 12), new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }))
  led.position.set(0.055, camY, 0.0096)
  lid.add(lens, led)
  // Знак на крышке: две орбиты и капсула
  const mark = canvas(256, 256)
  const g = mark.g
  g.translate(128, 128)
  g.strokeStyle = g.fillStyle = '#fff'
  g.lineWidth = 9
  for (const a of [1, -1]) { g.save(); g.rotate((a * Math.PI) / 4); g.beginPath(); g.ellipse(0, 0, 92, 38, 0, 0, 7); g.stroke(); g.restore() }
  g.beginPath(); g.roundRect(-21, -12, 42, 24, 12); g.fill()
  const logo = new Mesh(new PlaneGeometry(0.6, 0.6), new MeshBasicMaterial({ map: mark.t, color: P.logo, transparent: true }))
  logo.rotation.y = Math.PI
  logo.position.set(0, LH / 2, -0.052)
  lid.add(logo)
  const paint = () => {
    for (const [mat, c] of [[metal, P.metal], [wellMat, P.well], [caps.material, P.keys], [legend.material, P.legend], [pad.material, P.pad], [logo.material, P.logo]]) mat.color.set(c)
  }
  return { root, lid, camY, paint }
}

/* ───── капсула ───── */

function makeCapsule(text) {
  const group = new Group()
  const R = 0.1, D = 0.05, E = 0.002
  const geo = new ExtrudeGeometry(roundRect(2 * R + 2 * E, 2 * R + 2 * E, R), { depth: D, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 14 })
  const src = geo.attributes.position.array.slice()
  const body = new Mesh(geo, new MeshPhysicalMaterial({ color: '#0c0c0e', roughness: 0.6, metalness: 0, envMapIntensity: 0.5, specularIntensity: 0.35 }))
  body.castShadow = true
  body.frustumCulled = false
  const PX = 560, TW = 2, TH = 0.8
  const tex = canvas(TW * PX, TH * PX, true)
  const face = new Mesh(new PlaneGeometry(TW, TH), new MeshBasicMaterial({ map: tex.t, transparent: true, depthWrite: false, toneMapped: false }))
  face.position.z = D + 0.0135
  group.add(body, face)

  const size = { w: 0.2, h: 0.05 }
  const goal = { w: 0.2, h: 0.05 }
  let last = ''
  let alpha = 0

  const f = (px, w = 500) => `${w} ${px * PX}px ${FONT}`
  function draw(m, item, t) {
    const { g } = tex
    g.clearRect(0, 0, TW * PX, TH * PX)
    g.save()
    g.translate((TW * PX) / 2, 0)
    g.textBaseline = 'middle'
    const btn = (right, y, label, square) => {
      g.font = f(0.043)
      const w = g.measureText(label).width + 0.115 * PX, cx = right - w + 0.046 * PX
      g.fillStyle = 'rgba(255,255,255,.13)'
      g.beginPath(); g.roundRect(right - w, y - 0.042 * PX, w, 0.084 * PX, 0.042 * PX); g.fill()
      g.fillStyle = g.strokeStyle = '#d4d4d8'
      g.lineWidth = 0.005 * PX
      if (square) g.fillRect(cx - 0.013 * PX, y - 0.013 * PX, 0.026 * PX, 0.026 * PX)
      else { g.beginPath(); g.roundRect(cx - 0.017 * PX, y - 0.013 * PX, 0.034 * PX, 0.026 * PX, 0.005 * PX); g.stroke() }
      g.fillText(label, right - w + 0.077 * PX, y + 0.002 * PX)
      return w
    }
    const end = (right, y) => { const w = btn(right, y, text.end, true) + 0.014 * PX; return w + btn(right - w, y, text.look) }
    if (m.mode !== 'answer') {
      const label = text[m.mode]
      g.font = f(0.054)
      const tw = g.measureText(label).width
      g.font = f(0.043)
      const ew = g.measureText(text.end).width + g.measureText(text.look).width + 0.244 * PX
      const w = tw + ew + 0.3 * PX
      goal.w = w / PX
      goal.h = 0.15
      const x = -w / 2 + 0.07 * PX, y = goal.h / 2 * PX
      g.fillStyle = LIME
      if (m.mode === 'idle') { g.beginPath(); g.arc(x + 0.035 * PX, y, 0.015 * PX, 0, 7); g.fill() }
      if (m.mode === 'listening') for (let i = 0; i < 5; i++) {
        const h = (0.018 + 0.045 * Math.abs(Math.sin(t * 7 + i * 1.9)) * [0.5, 0.85, 1, 0.75, 0.45][i]) * PX
        g.beginPath(); g.roundRect(x + i * 0.0165 * PX, y - h / 2, 0.009 * PX, h, 3); g.fill()
      }
      if (m.mode === 'thinking') for (let i = 0; i < 3; i++) {
        g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.2 - i * 0.6))
        g.beginPath(); g.arc(x + (0.012 + i * 0.03) * PX, y, 0.0105 * PX, 0, 7); g.fill()
        g.globalAlpha = 1
      }
      g.fillStyle = '#f5f5f6'
      g.font = f(0.054)
      g.fillText(label, x + 0.115 * PX, y + 0.003 * PX)
      end(w / 2 - 0.034 * PX, y)
    } else {
      goal.w = 1.66
      const x = (-goal.w / 2 + 0.09) * PX
      const max = (goal.w - 0.18) * PX
      const ew = end((goal.w / 2 - 0.06) * PX, 0.085 * PX)
      g.font = f(0.043)
      g.fillStyle = 'rgba(245,245,246,.6)'
      let q = item.q
      while (g.measureText(q).width > max - ew - 0.04 * PX) q = q.slice(0, -2)
      g.fillText(q === item.q ? q : q.trimEnd() + '…', x, 0.087 * PX)
      g.font = f(0.066, 480)
      g.fillStyle = '#f5f5f6'
      const lines = wrap(g, item.a, max)
      let n = m.words
      let shown = 0
      lines.forEach((l, i) => {
        const ws = l.split(' ')
        if (n <= 0) return
        const part = ws.slice(0, n).join(' ')
        n -= ws.length
        shown = i + 1
        const y = (0.182 + i * 0.094) * PX
        g.fillText(part, x, y)
        if (!m.end && n <= 0) { g.fillStyle = LIME; g.fillRect(x + g.measureText(part).width + 5, y - 0.032 * PX, 3, 0.064 * PX); g.fillStyle = '#f5f5f6' }
      })
      goal.h = 0.182 + shown * 0.094 - 0.01
    }
    g.restore()
    tex.t.needsUpdate = true
  }

  function shape() {
    const p = geo.attributes.position.array
    const r = Math.min(size.h / 2, 0.075 + 0.02), k = r / R
    const hx = Math.max(0, size.w / 2 - r), hy = Math.max(0, size.h / 2 - r)
    for (let i = 0; i < p.length; i += 3) {
      const sx = Math.sign(src[i]), sy = Math.sign(src[i + 1])
      p[i] = sx * hx + (src[i] - sx * E) * k
      p[i + 1] = sy * hy + (src[i + 1] - sy * E) * k
    }
    geo.attributes.position.needsUpdate = true
    body.position.y = -size.h / 2
    face.position.y = -TH / 2
  }
  return {
    group, size, mats: [body.material, face.material],
    /** Текст перерисовывается только при изменении: загрузка текстуры дорогая. */
    update(m, item, t, dt) {
      const live = m.mode === 'listening' || m.mode === 'thinking'
      const key = m.mode + m.words + m.end + item.q + (live ? Math.floor(t * 20) : '')
      if (key !== last) { if (!last.startsWith(m.mode)) alpha = 0; draw(m, item, t); last = key }
      size.w = damp(size.w, goal.w, 11, dt)
      size.h = damp(size.h, goal.h, 11, dt)
      alpha = damp(alpha, 1, 9, dt)
      face.material.opacity = alpha * smoothstep(size.w / goal.w, 0.86, 0.97)
      shape()
    }
  }
}

/* ───── файлы ───── */

const ROWS = [['1–99', '0%'], ['100–499', '−7%'], ['500+', '−12%']]

function sheet(kind, title, cols) {
  const { c, g, t } = canvas(480, 620, kind === 1)
  const line = (x, y, w, h = 11, col = '#dcdce0') => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill() }
  /** k — насколько закрашена найденная строка прайса */
  function draw(k = 0) {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, c.width, c.height)
    g.textBaseline = 'middle'
    g.textAlign = 'left'
    g.fillStyle = '#97979e'
    g.font = `600 24px ${FONT}`
    g.fillText(['PDF', 'XLSX', 'PPTX'][kind], 40, 56)
    g.fillStyle = '#111113'
    g.font = `600 ${title.length > 9 ? 46 : 54}px ${FONT}`
    g.fillText(title, 40, 112)
    if (kind === 0) for (let i = 0; i < 13; i++) line(40, 186 + i * 29, [400, 372, 392, 250, 0, 400, 380, 340, 0, 392, 400, 356, 200][i])
    if (kind === 1) {
      g.fillStyle = '#97979e'
      g.font = `500 26px ${FONT}`
      g.fillText(cols[0], 40, 210)
      g.fillText(cols[1], 300, 210)
      ROWS.forEach(([a, b], i) => {
        const y = 290 + i * 104
        g.fillStyle = '#e4e4e8'
        g.fillRect(40, y - 52, 400, 2)
        if (i === 2 && k) { g.fillStyle = LIME; g.beginPath(); g.roundRect(24, y - 42, 432 * k, 84, 16); g.fill() }
        g.fillStyle = '#111113'
        g.font = `${i === 2 ? 640 : 500} 44px ${FONT}`
        g.fillText(a, 40, y + 2)
        g.fillText(b, 300, y + 2)
      })
    }
    if (kind === 2) [120, 150, 190, 285].forEach((h, i) => { g.fillStyle = i === 3 ? '#55555c' : '#d3d3d8'; g.beginPath(); g.roundRect(40 + i * 104, 560 - h * 1.2, 84, h * 1.2, 10); g.fill() })
    g.strokeStyle = '#dcdce0'
    g.lineWidth = 4
    g.strokeRect(0, 0, 480, 620)
    t.needsUpdate = true
  }
  draw()
  const geo = new PlaneGeometry(0.93, 1.2, 12, 12)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i) ** 2 * 0.12)
  geo.computeVertexNormals()
  const m = new Mesh(geo, new MeshBasicMaterial({ map: t, side: DoubleSide, transparent: true, toneMapped: false }))
  m.castShadow = true
  return { m, draw }
}

/* ───── сцена ───── */

/*
 * Кадры: на что смотрим (at), сколько места влезает (h, w), поворот и наклон камеры.
 * Расстояние считается само, поэтому кадр цел и на широком экране, и на телефоне.
 */
const SHOTS = [
  { at: [0, 1.2, -1.2], h: 2.42, w: 3.6, yaw: 0.36, pitch: 0.1 },
  { at: [0.08, 1.24, -0.9], h: 2.6, w: 4.4, yaw: -0.16, pitch: 0.06 },
  { at: [0, 1.5, -1.5], h: 1.62, w: 2.05, yaw: 0.1, pitch: 0.02 },
  { at: [0, 1.22, -1.3], h: 2.4, w: 3.4, yaw: -0.14, pitch: 0.05 },
  { at: [0, 1.22, -1.3], h: 2.4, w: 3.4, yaw: 0.06, pitch: 0.05 }
]
const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x) }
const span = (s, a, b) => ease((s - a) / (b - a))

export function createStage(el, { story, cap, call, still, onTick }) {
  const renderer = new WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = NeutralToneMapping
  renderer.localClippingEnabled = true
  const phone = matchMedia('(max-width: 800px)').matches
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  scene.environment = studio(renderer)
  const FOV = 30
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60)

  const sun = new DirectionalLight('#ffffff')
  sun.position.set(-3.5, 7, 4.5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, near: 1, far: 16 })
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.radius = 9
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.02
  scene.add(sun)
  const floor = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial())
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const tex = canvas(phone ? 960 : 1440, phone ? 600 : 900, true)
  const pc = laptop(tex.t)
  scene.add(pc.root)
  const capsule = makeCapsule(cap)
  pc.lid.add(capsule.group)
  capsule.group.position.set(0, pc.camY - 0.085, 0.06)

  // Граница «ваш экран / что видят они»: капсула срезается по ней, как в настоящем показе
  const knife = new Plane(new Vector3(-1, 0, 0), 0)
  for (const m of capsule.mats) m.clippingPlanes = [knife]
  const edge = new Mesh(new PlaneGeometry(0.012, SH), new MeshBasicMaterial({ toneMapped: false }))
  edge.position.set(0, LH / 2 - 0.025, 0.13)
  pc.lid.add(edge)

  // Голос: ровная дуга сбоку от лица, столбики стоят поперёк пути
  const onScreen = (x, y) => new Vector3((x - 0.5) * SW, LH / 2 - 0.025 + (0.5 - y) * SH, 0.05)
  const curve = new CatmullRomCurve3([onScreen(0.33, 0.7), onScreen(0.265, 0.58), onScreen(0.235, 0.42), onScreen(0.245, 0.26), onScreen(0.29, 0.13), onScreen(0.36, 0.06)])
  const VN = 44
  const voice = new InstancedMesh(new RoundedBoxGeometry(0.013, 1, 0.006, 2, 0.003), new MeshBasicMaterial({ color: LIME, toneMapped: false }), VN)
  voice.frustumCulled = false
  pc.lid.add(voice)
  const vp = Array.from({ length: VN }, (_, i) => {
    const u = i / (VN - 1), d = curve.getTangentAt(u)
    return { p: curve.getPointAt(u), a: Math.atan2(d.y, d.x) }
  })

  const papers = story.docs.map((d, i) => sheet(i, d, story.cols))
  papers.forEach((p) => scene.add(p.m))
  const HOME = [[-1.95, 1.5, -0.35], [1.75, 1.42, -0.1], [-1.55, 0.86, 0.5]]
  // На телефоне по бокам места нет: файлы висят над ноутбуком
  const ABOVE = [[-1.35, 2.72, -0.9], [1.35, 2.72, -0.9], [0, 2.86, -1]]
  // Найденная строка летит из прайса в капсулу
  const chip = canvas(432, 84)
  chip.g.fillStyle = LIME
  chip.g.beginPath(); chip.g.roundRect(0, 0, 432, 84, 20); chip.g.fill()
  chip.g.fillStyle = '#111113'
  chip.g.textBaseline = 'middle'
  chip.g.font = `640 44px ${FONT}`
  chip.g.fillText(ROWS[2][0], 20, 44)
  chip.g.fillText(ROWS[2][1], 280, 44)
  const found = new Mesh(new PlaneGeometry(0.837, 0.163), new MeshBasicMaterial({ map: chip.t, transparent: true, toneMapped: false }))
  found.material.depthTest = false
  found.renderOrder = 5
  scene.add(found)

  let W = 1, H = 1, quality = 1
  function resize() {
    W = el.clientWidth || 1
    H = el.clientHeight || 1
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 2 : 1.75) * quality)
    renderer.setSize(W, H, false)
    cut = true
    if (still) frame(0)
  }

  const o = new Object3D()
  const v = new Vector3(), at = new Vector3(), w1 = new Vector3(), w2 = new Vector3()
  const cam = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 }
  // n — какая сцена идёт, s — секунд с её начала
  const now = { n: 0, s: 0, intro: still ? 1 : 0, paused: false }
  let t = 0, lastCall = '', lastMark = -1, cut = true, visible = true, raf = 0, prev = 0, slow = 0, frames = 0
  const mouse = { x: 0, y: 0, gx: 0, gy: 0 }
  // Ноутбук можно покрутить рукой, отпустил — возвращается. shut — насколько закрыта крышка
  const hand = { yaw: 0, pitch: 0, held: false }
  let shut = 0

  function frame(dt) {
    t += dt
    if (now.intro < 1) now.intro = Math.min(1, now.intro + dt / 1.7)
    else if (!now.paused && !still) {
      now.s += dt
      if (now.s > DUR[now.n]) { now.s = 0; now.n = (now.n + 1) % DUR.length }
    }
    const { n, s } = now
    const m = moment(n, s, story)

    // Камера
    const shot = n === 1 && W / H < 1.45 ? { ...SHOTS[1], at: [0, 1.62, -0.9], h: 3.7 } : SHOTS[n], k = 2 * Math.tan((FOV / 2) * (Math.PI / 180))
    const dist = Math.max(shot.h, shot.w / (W / H)) / k
    mouse.x = damp(mouse.x, mouse.gx, 3, dt)
    mouse.y = damp(mouse.y, mouse.gy, 3, dt)
    if (!hand.held) { hand.yaw = damp(hand.yaw, 0, 2.6, dt); hand.pitch = damp(hand.pitch, 0, 2.6, dt) }
    const yaw = shot.yaw + hand.yaw + mouse.x * 0.16 + Math.sin(t * 0.35) * 0.012
    const pitch = clamp(shot.pitch + hand.pitch + 0.02 - mouse.y * 0.08, -0.02, 0.7)
    const goal = {
      x: shot.at[0] + Math.sin(yaw) * Math.cos(pitch) * dist, y: shot.at[1] + Math.sin(pitch) * dist, z: shot.at[2] + Math.cos(yaw) * Math.cos(pitch) * dist,
      tx: shot.at[0], ty: shot.at[1], tz: shot.at[2]
    }
    for (const q in goal) cam[q] = cut ? goal[q] : damp(cam[q], goal[q], hand.held ? 14 : 3.6, dt)
    cut = false
    const pull = (1 - ease(now.intro)) * 1.6
    camera.position.set(cam.x, cam.y + pull * 0.5, cam.z + pull)
    camera.lookAt(at.set(cam.tx, cam.ty, cam.tz))
    camera.aspect = W / H
    camera.updateProjectionMatrix()

    // Уходим вниз по странице — ноутбук закрывается
    const r = el.getBoundingClientRect()
    shut = damp(shut, still ? 0 : clamp((-r.top / r.height - 0.3) / 0.5, 0, 1), 9, dt)
    pc.lid.rotation.x = lerp(1.5, -0.24, ease(now.intro) * (1 - ease(shut)))
    pc.lid.updateWorldMatrix(true, false)

    // Экран звонка
    const key = `${n}|${Math.floor(t * (m.talk || m.me ? 14 : 5))}|${m.caption}|${m.slide.toFixed(2)}|${m.mark.toFixed(2)}|${m.wipe.toFixed(3)}`
    if (key !== lastCall) {
      lastCall = key
      drawCall(tex.g, tex.c.width, tex.c.height, { t, talk: m.talk, me: m.me, caption: m.caption, slide: m.slide, mark: m.mark, wipe: m.wipe, story, text: call })
      tex.t.needsUpdate = true
    }

    // Капсула
    capsule.group.scale.setScalar(Math.max(0.001, span(now.intro, 0.8, 1)))
    capsule.update(m, m.item, t, still || dt === 0 ? 0.6 : dt)
    const wx = (m.wipe - 0.5) * SW
    edge.position.x = wx
    edge.visible = m.wipe < 0.995 && m.wipe > 0.005
    pc.lid.localToWorld(w1.set(m.wipe > 0.995 ? 9 : wx, 1, 0))
    knife.setFromNormalAndCoplanarPoint(w2.set(-1, 0, 0).transformDirection(pc.lid.matrixWorld), w1)

    // Голос
    const loud = m.voice
    voice.visible = loud > 0.01
    if (voice.visible) {
      vp.forEach((q, i) => {
        const u = i / (VN - 1), env = Math.sin(Math.PI * u) ** 0.8
        const h = (0.3 + 0.7 * Math.abs(Math.sin(u * 15 - t * 5) * Math.cos(u * 6.5 - t * 2.3))) * 0.22 * env + 0.012
        o.position.copy(q.p)
        o.rotation.set(0, 0, q.a)
        o.scale.set(1, h * loud + 0.002, 1)
        o.updateMatrix()
        voice.setMatrixAt(i, o.matrix)
      })
      voice.instanceMatrix.needsUpdate = true
    }

    // Файлы: прилетают, прайс выходит вперёд, строка находится и уходит в капсулу
    const find = n === 1
    papers.forEach(({ m: p }, i) => {
      const come = find ? span(s, 0.1 + i * 0.14, 1.1 + i * 0.14) : 0
      const gone = find ? span(s, 4.9 + i * 0.12, 5.6 + i * 0.12) : 0
      const near = find && i === 1 ? span(s, 1.6, 2.5) : 0
      const a = come * (1 - gone)
      p.visible = a > 0.004
      const tall = W / H < 1.45
      const h = (tall ? ABOVE : HOME)[i], side = i === 1 ? 1 : -1
      const out = clamp(W / H / 1.7, 1, 1.22)
      p.position.set(lerp(h[0] * out + side * (1 - come) * 1.6 + side * gone * 1.2, 1.12, near), lerp(h[1] + Math.sin(t * 0.9 + i * 2) * 0.03, 1.27, near), lerp(h[2] + (1 - come) * 0.8, 0.35, near))
      p.rotation.set(-0.06, lerp(-side * 0.3 + side * (1 - come) * 0.9, -0.12, near), lerp(-side * 0.05, 0, near))
      p.scale.setScalar(lerp(tall ? 0.95 : 1, 1.12, near))
      p.material.opacity = a
    })
    const mark = find ? span(s, 2.6, 3.3) : 0
    if (mark !== lastMark) { lastMark = mark; papers[1].draw(mark) }
    const fly = find ? span(s, 3.6, 4.8) : 0
    found.visible = fly > 0 && fly < 0.995
    if (found.visible) {
      papers[1].m.updateWorldMatrix(true, false)
      papers[1].m.localToWorld(w1.set(0, -0.365, 0.03))
      pc.lid.localToWorld(w2.set(0, pc.camY - 0.16, 0.16))
      found.position.lerpVectors(w1, w2, fly)
      found.position.y += Math.sin(fly * Math.PI) * 0.3
      found.position.z += Math.sin(fly * Math.PI) * 0.7
      found.rotation.y = -0.12 * (1 - fly)
      found.scale.setScalar(lerp(1.12, 0.35, fly))
      found.material.opacity = 1 - span(fly, 0.86, 1)
    }

    renderer.render(scene, camera)
    onTick?.(n, clamp(s / DUR[n], 0, 1))
  }

  function loop(ms) {
    raf = requestAnimationFrame(loop)
    const real = (ms - prev) / 1000
    prev = ms
    // Слабая видеокарта: снижаем чёткость, а не частоту кадров
    if (++frames > 40 && real < 0.5) {
      slow = slow * 0.95 + real * 0.05
      if (slow > 0.03 && quality > 0.55) { quality *= 0.8; slow = 0.016; frames = 0; const c = { ...cam }; resize(); Object.assign(cam, c); cut = false }
    }
    // Время кадра бывает раньше старта цикла: отрицательный шаг раздувал капсулу
    frame(clamp(real, 0, 0.05))
  }
  function run() {
    const want = visible && !document.hidden && !still
    if (want && !raf) { prev = performance.now(); frames = 0; slow = 0.016; raf = requestAnimationFrame(loop) }
    if (!want && raf) { cancelAnimationFrame(raf); raf = 0 }
  }
  paint()
  resize()
  new ResizeObserver(resize).observe(el)
  document.addEventListener('visibilitychange', run)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() }).observe(el)
  if (!still && matchMedia('(hover: hover)').matches)
    addEventListener('pointermove', (e) => { mouse.gx = e.clientX / innerWidth - 0.5; mouse.gy = e.clientY / innerHeight - 0.5 }, { passive: true })
  /** Цвета темы: при запуске и по кнопке в шапке */
  function paint() {
    readTheme()
    scene.background = backdrop()
    scene.environmentIntensity = P.env
    sun.intensity = P.sun
    floor.material.opacity = P.shadow
    edge.material.color.set(P.edge)
    pc.paint()
    lastCall = ''
  }
  const api = {
    now,
    paint() { paint(); frame(0) },
    get capsule() { return capsule.size },
    get lid() { return pc.lid.rotation.x },
    get yaw() { return hand.yaw },
    turn(dx, dy) { hand.held = true; hand.yaw = clamp(hand.yaw - dx * 0.006, -1.15, 1.15); hand.pitch = clamp(hand.pitch + dy * 0.004, -0.2, 0.5) },
    letGo() { hand.held = false },
    /** Включить сцену n. Без анимации показываем её главный миг. */
    show(n) { now.n = n; now.s = still ? PEAK[n] : 0; if (still) { cut = true; for (let i = 0; i < 4; i++) frame(0) } },
    pause(v) { now.paused = v },
    /** Для снимков: показать миг без ожидания */
    freeze(n, s) { cancelAnimationFrame(raf); raf = -1; Object.assign(now, { n, s, intro: 1, paused: true }); mouse.gx = mouse.gy = 0; cut = true; for (let i = 0; i < 40; i++) frame(0.03) }
  }
  if (still) api.show(2)
  else frame(0.016)
  run()
  return api
}
