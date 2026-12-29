// Объёмные картинки под фильмом и знак у скачивания. Рисует их одна общая видеокарта
// по очереди и переносит на обычные холсты: лишних контекстов нет, при прокрутке
// картинка не отстаёт от страницы. Рисуется только то, что сейчас на экране.
import {
  CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, Group, MathUtils, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial,
  ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, WebGLRenderer
} from 'three'
import { FONT, LIME, canvas, laptop, roundRect, slab, studio } from './scene.js'
import { P, backdrop, readTheme } from './theme.js'

const { damp, lerp, clamp } = MathUtils
const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x) }
const span = (s, a, b) => ease((s - a) / (b - a))
const back = (x) => { x = clamp(x, 0, 1) - 1; return 1 + 2.1 * x ** 3 + 1.1 * x ** 2 }
// Немного собственного света: иначе белое выходит серым, а жёлтое горчичным
const glow = (color, k = 0.3, more = {}) => new MeshStandardMaterial({ color, roughness: 0.5, emissive: color, emissiveIntensity: k, ...more })
const pale = () => glow(P.plate, P.plateGlow)
const gloss = (color) => new MeshPhysicalMaterial({ color, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12 })

function solid(parent, geo, mat) {
  const m = new Mesh(geo, mat)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  return m
}
/** Плашка с надписью: толщина настоящая, текст лежит на лицевой стороне. */
function plate(parent, text, { size = 0.2, w, h, d = 0.12, r, pad = 0.2, color = P.ink, weight = 560, mat = pale() }) {
  const PX = 300
  const probe = document.createElement('canvas').getContext('2d')
  probe.font = `${weight} ${size * PX}px ${FONT}`
  w ??= probe.measureText(text).width / PX + pad * 2
  h ??= size * 2.1
  const g = new Group()
  parent.add(g)
  solid(g, slab(w, h, d, r ?? h * 0.36), mat)
  const { c, g: q, t } = canvas(Math.ceil(w * PX), Math.ceil(h * PX))
  t.anisotropy = 8
  q.font = probe.font
  q.textAlign = 'center'
  q.textBaseline = 'middle'
  q.fillStyle = '#fff'
  q.fillText(text, c.width / 2, c.height / 2 + size * PX * 0.04)
  const face = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: t, color, transparent: true, depthWrite: false, toneMapped: false }))
  face.position.z = d + 0.004
  g.add(face)
  return Object.assign(g, { w, h, body: mat, ink: face.material.color })
}

/** Свет и пол. floor — высота, на которую ложится тень. */
function room(env, ground, floor, size = 3.4) {
  const scene = new Scene()
  scene.background = ground
  scene.environment = env
  scene.environmentIntensity = P.env
  const sun = new DirectionalLight('#ffffff', P.sun)
  sun.position.set(-3, 6, 5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 16 })
  sun.shadow.mapSize.setScalar(1024)
  sun.shadow.radius = 7
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.02
  scene.add(sun)
  if (floor !== undefined) {
    const f = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: P.shadow }))
    f.rotation.x = -Math.PI / 2
    f.position.y = floor
    f.receiveShadow = true
    scene.add(f)
  }
  return scene
}
/** Стена позади: на неё падает тень, и видно, что предмет висит в воздухе. */
function wall(scene, z) {
  const m = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: P.wallShadow }))
  m.position.z = z
  m.receiveShadow = true
  scene.add(m)
}

/* ───── 1. Чат: окно программы слоями, в него влетают файлы ───── */

function chat({ env, img }) {
  const scene = room(env, backdrop())
  wall(scene, -0.6)
  const all = new Group()
  scene.add(all)
  const K = 0.002, IW = 1680, IH = 1005
  const tex = new CanvasTexture(img)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  // На самом окне под поднятыми частями пусто, иначе они видны дважды
  const bare = canvas(IW, IH)
  bare.t.anisotropy = 8
  bare.g.drawImage(img, 0, 0, IW, IH)
  bare.g.fillStyle = P.hole
  const hole = (x, y, w, h, r) => { bare.g.beginPath(); bare.g.roundRect(x, y, w, h, r); bare.g.fill() }
  // Кусок снимка с настоящей толщиной: x, y, ширина и высота в точках снимка
  const cut = (x, y, w, h, r, d, map = tex) => {
    if (map === tex) hole(x, y, w, h, r)
    const g = new Group()
    g.position.set((x + w / 2 - IW / 2) * K, (IH / 2 - y - h / 2) * K, map === tex ? 0 : -d)
    all.add(g)
    solid(g, slab(w * K, h * K, d, r * K, 0.006), pale())
    const geo = new ShapeGeometry(roundRect(w * K - 0.004, h * K - 0.004, r * K), 10)
    const p = geo.attributes.position, uv = geo.attributes.uv
    for (let i = 0; i < p.count; i++) uv.setXY(i, (x + w / 2 + p.getX(i) / K) / IW, 1 - (y + h / 2 - p.getY(i) / K) / IH)
    const face = new Mesh(geo, new MeshBasicMaterial({ map, toneMapped: false }))
    face.position.z = d + 0.002
    g.add(face)
    return g
  }
  cut(0, 0, IW, IH, 34, 0.07, bare.t)
  const side = cut(14, 344, 354, 84, 16, 0.03)
  const drop = cut(462, 338, 1126, 158, 26, 0.03)
  const bx = document.documentElement.lang === 'en' ? 1356 : document.documentElement.lang === 'uk' ? 1299 : 1302
  // Вокруг кнопки на тёмном снимке жёлтый отсвет: стираем и его
  if (P.dark) { bare.g.shadowColor = P.hole; bare.g.shadowBlur = 26; hole(bx - 10, 78, 1607 - bx, 90, 24) }
  const turn = cut(bx, 88, 1587 - bx, 62, 16, 0.05)
  const files = ['PDF', 'DOCX', 'XLSX'].map((x) => plate(all, x, { size: 0.17, w: 0.62, h: 0.78, d: 0.05, r: 0.07, weight: 640 }))
  const START = [[1.72, -0.42, 0.8], [1.02, -0.86, 1.05], [1.9, 0.42, 0.55]]
  return {
    scene, h: 2.6, w: 4.25, at: [0.2, -0.04, 0], yaw: -0.34, pitch: 0.16, peak: 3.1,
    update(t, dt, on) {
      const lift = back(on)
      side.position.z = 0.09 * lift
      drop.position.z = 0.17 * lift
      turn.position.z = (0.32 + Math.sin(t * 1.6) * 0.03) * lift
      files.forEach((f, i) => {
        const s = (t + 5.6 - i * 0.5) % 5.6
        const go = span(s, 2.6, 3.8), come = back((s - 0.2) / 0.8), gone = span(s, 3.6, 3.9)
        const a = START[i]
        f.position.set(lerp(a[0], 0.1 + i * 0.32, go), lerp(a[1] + Math.sin(t * 1.3 + i * 2) * 0.04, 0.17, go) + Math.sin(go * Math.PI) * 0.35, lerp(a[2], 0.24, go) + Math.sin(go * Math.PI) * 0.4)
        f.rotation.set(0.1 * (1 - go), lerp(0.28 - i * 0.12, 0, go), lerp([-0.1, 0.09, 0.05][i], 0, go))
        f.scale.setScalar(Math.max(0.001, come * lerp(1, 0.3, go) * (1 - gone)))
      })
    }
  }
}

/* ───── 2. Болтовня остаётся позади, вопросы выходят вперёд ───── */

function hands({ env, D }) {
  const scene = room(env, backdrop())
  wall(scene, -0.95)
  const say = D.talk.map((x) => plate(scene, x, { size: 0.21, pad: 0.26 }))
  const max = Math.max(...say.map((p) => p.w))
  const lime = new Color(LIME), body = new Color(P.plate), ink = new Color(P.ink), dim = new Color(P.dim), onLime = new Color('#111113')
  return {
    scene, h: 3, w: max + 1, at: [0, -0.02, 0], yaw: 0.34, pitch: 0.08, peak: 6,
    update(t) {
      const s = t % 9
      say.forEach((p, i) => {
        const ask = i % 2
        const come = back((s - 0.1 - i * 0.55) / 0.75) * (1 - span(s, 8.4, 8.9))
        const hit = ask ? span(s, 2.6 + i * 0.35, 3.3 + i * 0.35) : 0
        const calm = ask ? 0 : span(s, 2.4, 3.3)
        p.position.set((ask ? max - p.w : p.w - max) / 2 * 0.9, 0.9 - i * 0.6 + Math.sin(t * 1.1 + i) * 0.018, hit * 0.5 - calm * 0.4 - (1 - come) * 0.7)
        p.rotation.y = (1 - come) * -0.9
        p.scale.setScalar(Math.max(0.001, come))
        p.body.color.lerpColors(body, lime, hit)
        p.body.emissive.copy(p.body.color)
        p.body.emissiveIntensity = lerp(P.plateGlow, 0.42, hit)
        p.ink.lerpColors(ink, ask ? onLime : dim, ask ? Math.min(1, hit * 2.5) : calm)
      })
    }
  }
}

/* ───── 3. Барабан с приветствиями ───── */

function tongue({ env, D }) {
  const scene = room(env, backdrop())
  const drum = new Group()
  scene.add(drum)
  const N = D.hi.length, H = 0.98, W = 3, R = H / 2 / Math.tan(Math.PI / N) + 0.05
  const faces = D.hi.map((x, i) => {
    const arm = new Group()
    arm.rotation.x = (-i / N) * Math.PI * 2
    drum.add(arm)
    const p = plate(arm, x, { size: 0.62, w: W, h: H, d: 0.12, r: 0.12 })
    p.position.z = R - 0.12
    return p
  })
  const core = solid(drum, new CylinderGeometry(R * 0.86, R * 0.86, W * 0.98, 48), new MeshStandardMaterial({ color: P.core, roughness: 0.6 }))
  core.rotation.z = Math.PI / 2
  for (const x of [-1, 1]) {
    const cap = solid(drum, new CylinderGeometry(R * (x > 0 ? 0.98 : 0.8), R * (x > 0 ? 0.98 : 0.8), 0.08, 64), gloss(P.cap))
    cap.rotation.z = Math.PI / 2
    cap.position.x = x * (W / 2 + 0.06)
  }
  const ink = new Color(P.ink), dim = new Color(P.faint)
  return {
    scene, h: 3.5, w: 4.7, at: [0.1, 0, 0], yaw: 0.42, pitch: 0.12, peak: 1,
    update(t) {
      const step = Math.floor(t / 1.9), k = back(((t % 1.9) - 1.15) / 0.75)
      const a = ((step + k) / N) * Math.PI * 2
      drum.rotation.x = a
      faces.forEach((p, i) => p.ink.lerpColors(dim, ink, span(Math.cos(a - (i / N) * Math.PI * 2), 0.74, 0.97)))
    }
  }
}

/* ───── 4. Что остаётся на компьютере и что уходит ───── */

function safe({ env, D }) {
  const scene = room(env, backdrop(), -0.95, 4)
  const s = canvas(1000, 625)
  s.t.anisotropy = 8
  const g = s.g
  g.fillStyle = P.screen
  g.fillRect(0, 0, 1000, 625)
  g.textBaseline = 'middle'
  g.fillStyle = P.ink
  g.font = `600 78px ${FONT}`
  g.fillText(D.here, 70, 100)
  D.list.forEach((x, i) => {
    const y = 232 + i * 100
    g.fillStyle = P.screenLine
    g.fillRect(70, y - 52, 860, 3)
    g.fillStyle = P.screenDim
    g.font = `500 58px ${FONT}`
    g.fillText(x, 70, y + 4)
  })
  const pc = laptop(s.t)
  pc.root.position.set(-1.2, -0.95, -0.1)
  pc.root.rotation.y = 0.34
  pc.root.scale.setScalar(0.92)
  pc.lid.rotation.x = -0.24
  scene.add(pc.root)
  scene.updateMatrixWorld(true)
  const out = (y) => pc.lid.localToWorld(new Vector3(1.6, y, 0.03))
  const ai = ['Gemini', 'Claude'].map((x, i) => {
    const p = plate(scene, x, { size: 0.27, w: 1.45, h: 0.66, d: 0.28, r: 0.2, color: P.aiInk, mat: gloss(P.ai) })
    p.position.set(2.1, i ? -0.61 : 0.17, 0.2)
    p.rotation.y = -0.16
    return p
  })
  // Два провода от ноутбука к нейросетям, по ним едет то, что уходит
  const wires = ai.map((p, i) => {
    const c = new CatmullRomCurve3([out(1.5 - i * 0.85), out(1.55 - i * 0.85).add(new Vector3(0.3, 0.12, 0.1)), new Vector3(1.02, p.position.y + 0.14, 0.3), new Vector3(1.4, p.position.y, 0.32)])
    solid(scene, new TubeGeometry(c, 48, 0.014, 10), new MeshStandardMaterial({ color: P.wire, roughness: 0.5 }))
    return c
  })
  const beads = [0, 1, 2, 3].map(() => solid(scene, new SphereGeometry(0.075, 32, 24), glow(LIME, 0.4)))
  const tag = plate(scene, D.text, { size: 0.17, d: 0.05, pad: 0.16 })
  tag.position.set(1.62, 0.95, 0.2)
  tag.rotation.y = -0.1
  return {
    scene, h: 2.8, w: 6.35, at: [0.2, 0.05, 0], yaw: 0.08, pitch: 0.17, peak: 1.2,
    update(t) {
      beads.forEach((b, i) => {
        const k = (t * 0.32 + i * 0.25) % 1
        wires[i % 2].getPointAt(ease(k), b.position)
        b.scale.setScalar(Math.max(0.001, span(k, 0, 0.14) * (1 - span(k, 0.9, 1))))
      })
      tag.position.y = 0.95 + Math.sin(t * 1.2) * 0.025
    }
  }
}

/* ───── 5. Знак Sufler: спереди это логотип, сбоку объёмный атом ───── */

function sign({ env }) {
  const scene = room(env, new Color(P.page))
  const all = new Group()
  scene.add(all)
  // Круг, наклонённый на этот угол, спереди виден как эллипс 26 × 10,5 из логотипа
  const lean = Math.acos(10.5 / 26)
  for (const side of [1, -1]) {
    const flat = new Group()
    flat.rotation.z = (side * Math.PI) / 4
    const r = solid(flat, new TorusGeometry(1, 0.062, 40, 180), gloss(P.sign))
    r.rotation.x = lean * side
    all.add(flat)
  }
  const pill = solid(all, new CapsuleGeometry(0.135, 0.2, 16, 40), glow(LIME, 0.4, { roughness: 0.3 }))
  pill.rotation.z = Math.PI / 2
  return {
    scene, h: 2.32, w: 2.32, at: [0, 0, 0], yaw: 0, pitch: 0, peak: 0, spin: true,
    update(t, dt, on, turn) {
      all.rotation.y = turn + Math.sin(t * 0.55) * 0.36 + (1 - back(on)) * -3.4
      all.rotation.x = Math.sin(t * 0.4) * 0.16
      all.scale.setScalar(lerp(0.7, 1, on))
    }
  }
}

const KIND = { chat, hands, tongue, safe, sign }

export function createViews(list, { D, img, still }) {
  const glc = document.createElement('canvas')
  const gl = new WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' })
  gl.toneMapping = NeutralToneMapping
  gl.shadowMap.enabled = true
  gl.shadowMap.type = PCFShadowMap
  gl.setPixelRatio(1)
  const env = studio(gl)
  const FOV = 28, K = 2 * Math.tan((FOV / 2) * (Math.PI / 180))
  const mouse = { x: 0, y: 0, gx: 0, gy: 0 }
  let ratio = Math.min(devicePixelRatio, 2), bw = 0, bh = 0

  /** Собрать все картинки заново в цветах нынешней темы */
  function paint(shot) {
    readTheme()
    for (const v of views) {
      v.scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); o.shadow?.dispose() })
      Object.assign(v, KIND[v.kind]({ env, D, img: shot }))
      draw(v, 0)
    }
  }
  const views = list.map((el) => {
    const v = { el, ctx: el.getContext('2d'), kind: el.dataset.view, see: false, t: 0, on: 0, turn: 0, push: 0, cam: new PerspectiveCamera(FOV, 1, 0.1, 40) }
    Object.assign(v, KIND[v.kind]({ env, D, img }))
    v.t = still ? v.peak : 0
    return v
  })

  function draw(v, dt) {
    const W = Math.round(v.el.clientWidth * ratio), H = Math.round(v.el.clientHeight * ratio)
    if (!W || !H) return
    if (v.el.width !== W || v.el.height !== H) { v.el.width = W; v.el.height = H }
    if (W > bw || H > bh) { bw = Math.max(bw, W); bh = Math.max(bh, H); gl.setSize(bw, bh, false) }
    v.t += dt
    v.on = still ? 1 : Math.min(1, v.on + dt / 1.1)
    if (v.spin && !v.held) { v.turn += v.push * dt; v.push = damp(v.push, 0, 1.6, dt) }
    v.update(v.t, dt, v.on, v.turn)
    const dist = Math.max(v.h, v.w / (W / H)) / K
    const yaw = v.yaw + mouse.x * 0.32, pitch = v.pitch - mouse.y * 0.2
    const [x, y, z] = v.at
    v.cam.aspect = W / H
    v.cam.position.set(x + Math.sin(yaw) * Math.cos(pitch) * dist, y + Math.sin(pitch) * dist, z + Math.cos(yaw) * Math.cos(pitch) * dist)
    v.cam.lookAt(x, y, z)
    v.cam.updateProjectionMatrix()
    gl.setViewport(0, 0, W, H)
    gl.setScissor(0, 0, W, H)
    gl.setScissorTest(true)
    gl.render(v.scene, v.cam)
    v.ctx.drawImage(glc, 0, bh - H, W, H, 0, 0, W, H)
  }

  let raf = 0, prev = 0, slow = 0.016, frames = 0
  function loop(ms) {
    raf = requestAnimationFrame(loop)
    const real = (ms - prev) / 1000, dt = clamp(real, 0, 0.05)
    prev = ms
    if (++frames > 30 && real < 0.5) {
      slow = slow * 0.95 + real * 0.05
      if (slow > 0.03 && ratio > 0.8) { ratio *= 0.8; slow = 0.016; frames = 0 }
    }
    mouse.x = damp(mouse.x, mouse.gx, 4, dt)
    mouse.y = damp(mouse.y, mouse.gy, 4, dt)
    for (const v of views) if (v.see) draw(v, dt)
  }
  function run() {
    const want = !still && !document.hidden && views.some((v) => v.see)
    if (want && !raf) { prev = performance.now(); frames = 0; slow = 0.016; raf = requestAnimationFrame(loop) }
    if (!want && raf) { cancelAnimationFrame(raf); raf = 0 }
  }
  // Первый кадр каждой картинки готовим заранее: так нет рывка при прокрутке
  for (const v of views) draw(v, 0)
  const eye = new IntersectionObserver((all) => { for (const e of all) views.find((v) => v.el === e.target).see = e.isIntersecting; run() }, { threshold: 0.12 })
  for (const v of views) eye.observe(v.el)
  document.addEventListener('visibilitychange', run)
  if (still) new ResizeObserver(() => views.forEach((v) => draw(v, 0))).observe(list[0])
  else {
    if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { mouse.gx = e.clientX / innerWidth - 0.5; mouse.gy = e.clientY / innerHeight - 0.5 }, { passive: true })
    // Знак крутится от прокрутки и рукой
    for (const v of views.filter((x) => x.spin)) {
      let last = scrollY
      addEventListener('scroll', () => { const d = scrollY - last; last = scrollY; if (v.see) v.push = clamp(v.push + d * 0.012, -7, 7) }, { passive: true })
      drag(v.el, (dx, dt) => { v.held = true; v.turn += dx * 0.011; v.push = clamp((dx * 0.011) / dt, -9, 9) }, () => { v.held = false })
    }
  }
  return { views, paint, get running() { return !!raf }, freeze() { cancelAnimationFrame(raf); raf = -1; for (const v of views) { v.t = v.peak; v.on = 1; draw(v, 0) } } }
}

/** Перетаскивание вбок мышью или пальцем. Прокрутка страницы пальцем остаётся. */
export function drag(el, move, end) {
  let id = null, x = 0, y = 0, ms = 0
  el.addEventListener('pointerdown', (e) => { id = e.pointerId; x = e.clientX; y = e.clientY; ms = e.timeStamp; el.setPointerCapture(id); el.classList.add('held') })
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return
    move(e.clientX - x, Math.max(0.008, (e.timeStamp - ms) / 1000), e.clientY - y)
    x = e.clientX; y = e.clientY; ms = e.timeStamp
  })
  const stop = (e) => { if (e.pointerId === id) { id = null; el.classList.remove('held'); end() } }
  el.addEventListener('pointerup', stop)
  el.addEventListener('pointercancel', stop)
}
