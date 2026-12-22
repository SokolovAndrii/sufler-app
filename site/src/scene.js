// 3D-сцена: занавес, ноутбук со звонком, капсула под камерой, материалы, голос.
// Все модели собраны кодом, файлов моделей нет. Рисуется, только пока видна.
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, BufferAttribute, CanvasTexture, CatmullRomCurve3,
  CircleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LinearFilter, MathUtils, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, PointLight, Points, BufferGeometry, DirectionalLight, Scene, ShaderMaterial, Shape, SpotLight,
  SRGBColorSpace, Vector3, WebGLRenderer
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { drawCall, wrap } from './call.js'
import { moment, LISTEN, THINK } from './script.js'

const LIME = '#f2d24b'
const FONT = '"Onest Variable", "Segoe UI", system-ui, sans-serif'
const { damp, lerp, clamp, smoothstep } = MathUtils

function roundRect(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
const slab = (w, h, d, r, b = 0.012) =>
  new ExtrudeGeometry(roundRect(w - b * 2, h - b * 2, r), { depth: d - b * 2, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, b)

/**
 * live — картинка меняется на ходу. Такой холст держим в памяти процессора и без
 * уменьшенных копий: иначе каждая перезаливка давала рывок до 80 мс.
 */
function canvas(w, h, live) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  if (live) { t.generateMipmaps = false; t.minFilter = LinearFilter } else t.anisotropy = 4
  return { c, g: c.getContext('2d', { willReadFrequently: !!live }), t }
}

/** Студийный свет для отражений: мягкие панели вместо файла HDR. */
function studio(renderer) {
  const s = new Scene()
  s.background = new Color('#0a070d')
  const panel = (color, power, w, h, x, y, z) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel('#fff1e2', 5, 6, 2.5, 0, 6, 1)
  panel('#ffd9e2', 3.5, 1.2, 6, -7, 2, 2)
  panel('#ffe9a0', 4, 0.8, 5, 7, 2, -1)
  panel('#7a2a50', 1.5, 8, 3, 0, 1, -8)
  panel('#ffffff', 1.2, 5, 1, 0, 1, 8)
  const pm = new PMREMGenerator(renderer)
  const rt = pm.fromScene(s, 0.03)
  pm.dispose()
  return rt.texture
}

/* ───── занавес ───── */

const CURTAIN_VERT = `
uniform float uT, uOpen, uSide, uW, uH;
varying vec2 vUv; varying vec3 vN; varying float vPh; varying vec3 vP;
float fold(float ph, float y){ return sin(ph) + .34*sin(ph*2.31+1.3) + .16*sin(ph*.43+y*1.4+uT*.35); }
void main(){
  vUv = uv;
  float u = uv.x;
  float squeeze = 1. - uOpen*.8;
  float hang = 1. - uv.y;
  // Складки подобраны сверху и расходятся книзу.
  float w = uW*squeeze*(1. + hang*hang*.1*uOpen);
  float ph = u*uW*6.2 + sin(hang*2.6+u*3.)*.12;
  float amp = mix(.075,.15,uOpen)*(.75+hang*.45);
  float sway = sin(uT*.6+u*2.)*.03*hang;
  vec3 p = vec3(uSide*(uW - u*w) + sway, (uv.y-.5)*uH, amp*fold(ph,uv.y));
  float dz = amp*(cos(ph)+.785*cos(ph*2.31+1.3))*uW*6.2;
  vN = normalize(vec3(uSide*dz/w, .12, 1.));
  vPh = ph; vP = p;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const CURTAIN_FRAG = `
uniform float uT, uVoice, uLight; uniform vec2 uSpot;
varying vec2 vUv; varying vec3 vN; varying float vPh; varying vec3 vP;
float hash(float n){ return fract(sin(n*91.7)*4375.5); }
void main(){
  vec3 n = normalize(vN);
  vec3 l = normalize(vec3(uSpot.x-vP.x, uSpot.y-vP.y+1.2, 2.4));
  float d = max(dot(n,l),0.);
  float pool = exp(-dot(vP.xy-uSpot,vP.xy-uSpot)*.16);
  vec3 deep = vec3(.016,.006,.018), plum = vec3(.155,.030,.105), hi = vec3(.66,.27,.42);
  float sheen = pow(d,7.);
  vec3 c = mix(deep, plum, d*(.22+pool*1.15)) + hi*sheen*(.05+.34*pool);
  // Световая нить по гребню складки: по ней сверху вниз бежит сигнал.
  float k = floor(vPh/6.2831+.25);
  float crest = abs(fract(vPh/6.2831+.25)-.5);
  float thread = smoothstep(.022,.0,crest);
  float run = fract(vUv.y*1.1 + uT*(.10+.12*hash(k)) + hash(k*3.));
  float pulse = pow(run,14.)*(.5+uVoice);
  vec3 tc = mix(vec3(1.,.55,.62), vec3(1.,.78,.2), step(.55,hash(k*7.)));
  c += tc*thread*(.035 + pulse*1.7)*step(.35,hash(k*5.));
  c *= smoothstep(.0,.16,vUv.y)*.55+.45;
  gl_FragColor = vec4(c*uLight,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function curtain(side, W, H, z, open) {
  const m = new ShaderMaterial({
    vertexShader: CURTAIN_VERT, fragmentShader: CURTAIN_FRAG, side: DoubleSide,
    uniforms: { uT: { value: 0 }, uOpen: { value: open }, uSide: { value: side }, uW: { value: W }, uH: { value: H }, uVoice: { value: 0 }, uLight: { value: 1 }, uSpot: { value: { x: 0, y: 0.4 } } }
  })
  const mesh = new Mesh(new PlaneGeometry(1, 1, 300, 14), m)
  mesh.frustumCulled = false
  mesh.position.set(0, H / 2 - 0.02, z)
  return mesh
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

function laptop(callTex) {
  const root = new Group()
  const metal = new MeshPhysicalMaterial({ color: '#8f8789', metalness: 0.92, roughness: 0.38, clearcoat: 0.25, clearcoatRoughness: 0.5 })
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
  const well = add(slab(2.8, 1.12, 0.01, 0.05, 0.003), dark)
  well.rotation.x = -Math.PI / 2
  well.position.set(0, top - 0.006, -0.34)
  const keys = keyboard()
  const caps = new InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.12), new MeshStandardMaterial({ color: '#1b1721', roughness: 0.62, metalness: 0.1 }), keys.length)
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
  leg.g.fillStyle = '#cfc3dc'
  leg.g.textAlign = 'center'
  leg.g.textBaseline = 'middle'
  const kx = 1600 / 2.8, kz = 660 / 1.155
  for (const k of keys) {
    leg.g.font = `500 ${k.label.length > 1 ? 22 : 34}px ${FONT}`
    leg.g.fillText(k.label, (k.x + 1.4) * kx, (k.z + 0.075) * kz)
  }
  const legend = new Mesh(new PlaneGeometry(2.8, 1.155), new MeshBasicMaterial({ map: leg.t, transparent: true, opacity: 0.75, depthWrite: false }))
  legend.rotation.x = -Math.PI / 2
  legend.position.set(0, top + 0.0265, z0 - 0.075 + 1.155 / 2)
  root.add(legend)
  const pad = add(slab(1.15, 0.62, 0.006, 0.05, 0.002), new MeshPhysicalMaterial({ color: '#776f73', metalness: 0.85, roughness: 0.3 }))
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
  const glass = add(slab(LW - 0.03, LH - 0.03, 0.008, 0.125, 0.002), new MeshPhysicalMaterial({ color: '#050407', roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 }), lid)
  glass.position.set(0, LH / 2, 0)
  const screen = new Mesh(new PlaneGeometry(SW, SH), new MeshBasicMaterial({ map: callTex, toneMapped: false }))
  screen.position.set(0, LH / 2 - 0.025, 0.0095)
  lid.add(screen)
  const camY = LH - 0.052
  const lens = new Mesh(new CircleGeometry(0.02, 24), new MeshBasicMaterial({ color: '#31304a' }))
  lens.position.set(0, camY, 0.0095)
  const led = new Mesh(new CircleGeometry(0.008, 12), new MeshBasicMaterial({ color: '#7dffb2', toneMapped: false }))
  led.position.set(0.055, camY, 0.0096)
  lid.add(lens, led)
  // Знак на крышке: две орбиты и капсула
  const mark = canvas(256, 256)
  const g = mark.g
  g.translate(128, 128)
  g.strokeStyle = g.fillStyle = '#e8ddf4'
  g.lineWidth = 9
  for (const a of [1, -1]) { g.save(); g.rotate((a * Math.PI) / 4); g.beginPath(); g.ellipse(0, 0, 92, 38, 0, 0, 7); g.stroke(); g.restore() }
  g.beginPath(); g.roundRect(-21, -12, 42, 24, 12); g.fill()
  const logo = new Mesh(new PlaneGeometry(0.6, 0.6), new MeshBasicMaterial({ map: mark.t, transparent: true }))
  logo.rotation.y = Math.PI
  logo.position.set(0, LH / 2, -0.052)
  lid.add(logo)
  return { root, lid, camY }
}

/* ───── капсула ───── */

function makeCapsule(text) {
  const group = new Group()
  const R = 0.1, D = 0.05, E = 0.002
  const geo = new ExtrudeGeometry(roundRect(2 * R + 2 * E, 2 * R + 2 * E, R), { depth: D, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 14 })
  const src = geo.attributes.position.array.slice()
  const body = new Mesh(geo, new MeshPhysicalMaterial({ color: '#09070b', roughness: 0.62, metalness: 0, envMapIntensity: 0.5, specularIntensity: 0.35 }))
  body.castShadow = true
  body.frustumCulled = false
  // Свечение вокруг: видно, что капсула — главный предмет сцены
  const halo = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { s: { value: new Vector3(1, 1, 0.1) }, k: { value: 1 } },
    vertexShader: 'uniform vec3 s; varying vec2 v; void main(){ vec2 z = s.xy+1.1; v = position.xy*z; gl_Position = projectionMatrix*modelViewMatrix*vec4(v,0.,1.); }',
    fragmentShader: 'uniform vec3 s; uniform float k; varying vec2 v; void main(){ vec2 q = abs(v)-s.xy*.5+s.z; float d = length(max(q,0.))+min(max(q.x,q.y),0.)-s.z; float g = exp(-max(d,0.)*9.)*smoothstep(.5,.0,d); gl_FragColor = vec4(vec3(1.,.8,.3)*g*.55*k,1.); }'
  }))
  halo.position.z = -0.01
  halo.frustumCulled = false
  const PX = 560, TW = 1.9, TH = 0.8
  const tex = canvas(TW * PX, TH * PX, true)
  const face = new Mesh(new PlaneGeometry(TW, TH), new MeshBasicMaterial({ map: tex.t, transparent: true, depthWrite: false, toneMapped: false }))
  face.position.z = D + 0.0135
  group.add(halo, body, face)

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
    const end = (right, y) => {
      g.font = f(0.043)
      const w = g.measureText(text.end).width + 0.115 * PX
      g.fillStyle = 'rgba(255,246,255,.12)'
      g.beginPath(); g.roundRect(right - w, y - 0.042 * PX, w, 0.084 * PX, 0.042 * PX); g.fill()
      g.fillStyle = '#d6d0dc'
      g.fillRect(right - w + 0.033 * PX, y - 0.013 * PX, 0.026 * PX, 0.026 * PX)
      g.fillText(text.end, right - w + 0.077 * PX, y + 0.002 * PX)
      return w
    }
    if (m.mode !== 'answer') {
      const label = text[m.mode]
      g.font = f(0.054)
      const tw = g.measureText(label).width
      g.font = f(0.043)
      const ew = g.measureText(text.end).width + 0.115 * PX
      const w = tw + ew + 0.32 * PX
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
      g.fillStyle = '#f4f0f5'
      g.font = f(0.054)
      g.fillText(label, x + 0.115 * PX, y + 0.003 * PX)
      end(w / 2 - 0.034 * PX, y)
    } else {
      goal.w = 1.66
      const x = (-goal.w / 2 + 0.09) * PX
      const max = (goal.w - 0.18) * PX
      const ew = end((goal.w / 2 - 0.06) * PX, 0.085 * PX)
      g.font = f(0.043)
      g.fillStyle = 'rgba(244,240,245,.58)'
      let q = item.q
      while (g.measureText(q).width > max - ew - 0.04 * PX) q = q.slice(0, -2)
      g.fillText(q === item.q ? q : q.trimEnd() + '…', x, 0.087 * PX)
      g.font = f(0.066, 480)
      g.fillStyle = '#f4f0f5'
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
        if (!m.end && n <= 0) { g.fillStyle = LIME; g.fillRect(x + g.measureText(part).width + 5, y - 0.032 * PX, 3, 0.064 * PX); g.fillStyle = '#f4f0f5' }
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
    body.position.y = halo.position.y = -size.h / 2
    halo.material.uniforms.s.value.set(size.w, size.h, r)
    face.position.y = -TH / 2
  }
  return {
    group, halo, goal, size,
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

/* ───── материалы ───── */

function sheet(kind, title) {
  const { c, g, t } = canvas(420, 560)
  const paper = kind === 3 ? '#2b2136' : '#f1edf4'
  g.fillStyle = paper
  g.fillRect(0, 0, c.width, c.height)
  const ink = kind === 3 ? '#f3eff5' : '#241b2b'
  const grey = kind === 3 ? '#5a4b6b' : '#c9c1d1'
  const ext = ['PDF', 'DOCX', 'XLSX', 'PPTX', 'JPG'][kind]
  const tint = ['#d8433f', '#4d74d6', '#2f9c68', '#e08a3c', '#8c6bd8'][kind]
  g.fillStyle = tint
  g.beginPath(); g.roundRect(32, 32, 92, 40, 10); g.fill()
  g.fillStyle = '#fff'
  g.font = `700 21px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(ext, 78, 53)
  g.textAlign = 'left'
  g.fillStyle = ink
  g.font = `650 ${title.length > 11 ? 34 : 42}px ${FONT}`
  g.fillText(title, 32, 120)
  const line = (x, y, w, h = 10, col = grey) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill() }
  if (kind === 0) {
    g.fillStyle = grey; g.beginPath(); g.arc(76, 214, 42, 0, 7); g.fill()
    line(140, 186, 200, 14); line(140, 216, 150); line(140, 238, 170)
    for (let i = 0; i < 9; i++) line(32, 294 + i * 25, [356, 330, 344, 210, 356, 300, 350, 338, 160][i], 10, i === 4 || i === 5 ? '#f2d24b' : grey)
  } else if (kind === 1) for (let i = 0; i < 14; i++) line(32, 172 + i * 25, [356, 320, 350, 240, 0, 356, 338, 300, 0, 350, 356, 322, 344, 180][i], 10, i === 6 || i === 7 ? '#f2d24b' : grey)
  else if (kind === 2) {
    for (let r = 0; r < 9; r++) for (let q = 0; q < 4; q++) {
      g.fillStyle = r === 5 ? '#f7e28d' : r === 0 ? '#d3e8dc' : r % 2 ? '#fff' : '#e9e3ee'
      g.fillRect(32 + q * 90, 168 + r * 38, 87, 35)
      line(44 + q * 90, 181 + r * 38, q === 0 ? 56 : 34, 9, r === 5 ? '#8a6b00' : '#b0a5bb')
    }
  } else if (kind === 3) {
    ;[120, 176, 150, 236, 280].forEach((h, i) => { g.fillStyle = i === 4 ? LIME : '#7a5f96'; g.beginPath(); g.roundRect(38 + i * 72, 500 - h, 54, h, 8); g.fill() })
  } else {
    g.fillStyle = '#efe3c4'; g.fillRect(32, 160, 356, 360)
    g.strokeStyle = '#3a4d86'; g.lineWidth = 5; g.lineCap = 'round'
    for (let i = 0; i < 7; i++) {
      g.beginPath()
      for (let x = 0; x < [280, 300, 220, 290, 120, 300, 200][i]; x += 9) g.lineTo(56 + x, 200 + i * 44 + Math.sin(x * 0.7 + i) * 9 * Math.sin(x * 0.13))
      g.stroke()
    }
    g.strokeStyle = '#d8433f'; g.beginPath(); g.ellipse(170, 376, 74, 24, -0.05, 0, 7); g.stroke()
  }
  const geo = new PlaneGeometry(0.66, 0.88, 14, 14)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.pow(p.getX(i) + 0.1, 2) * 0.32 - Math.pow(p.getY(i), 2) * 0.12)
  geo.computeVertexNormals()
  const m = new Mesh(geo, new MeshStandardMaterial({ map: t, side: DoubleSide, roughness: 0.85, color: '#cbbfc6', envMapIntensity: 0.55 }))
  m.castShadow = true
  return m
}

/* ───── сцена ───── */

/*
 * Кадры прокрутки. pos и at — камера, rot — поворот ноутбука, ox/oy — сдвиг
 * картинки в долях экрана, чтобы освободить место тексту.
 */
const WIDE = [
  { pos: [0.1, 1.9, 7.3], at: [0, 1.0, -0.3], rot: -0.4, ox: 0.2, oy: 0.03 },
  { pos: [-0.4, 1.8, 6.0], at: [0, 1.08, -0.5], rot: 0.26, ox: 0.215, oy: 0.02 },
  { pos: [0.2, 2.2, 7.9], at: [0, 1.35, -0.3], rot: -0.16, ox: -0.23, oy: 0.03 },
  { pos: [0, 2.0, 4.5], at: [0, 1.5, -1.0], rot: 0, ox: 0, oy: -0.15 },
  { pos: [1.3, 4.6, 5.9], at: [0, 0.8, -0.2], rot: -0.14, ox: 0.2, oy: 0.05 }
]
const TALL = [
  { pos: [0, 1.8, 7.8], at: [0, 1.1, -0.3], rot: -0.24, ox: 0, oy: -0.265 },
  { pos: [-0.3, 1.8, 6.3], at: [0, 1.1, -0.6], rot: 0.2, ox: 0, oy: -0.2 },
  { pos: [0.2, 2.1, 8.6], at: [0, 1.5, -0.3], rot: -0.12, ox: 0, oy: -0.2 },
  { pos: [0, 1.9, 4.1], at: [0, 1.62, -1.0], rot: 0, ox: 0, oy: -0.24 },
  { pos: [0.8, 4.8, 6.9], at: [0, 0.9, -0.2], rot: -0.1, ox: 0, oy: -0.17 }
]

export function createStage(el, { items, cap, call, docs, still }) {
  const renderer = new WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  const phone = matchMedia('(max-width: 800px)').matches
  renderer.shadowMap.enabled = !phone
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  scene.background = new Color('#0b080e')
  scene.environment = studio(renderer)
  scene.environmentIntensity = 1
  const camera = new PerspectiveCamera(32, 1, 0.1, 60)

  const spot = new SpotLight('#fff0c8', 130, 14, 0.5, 0.75, 1.7)
  spot.position.set(1.8, 6.4, 3.4)
  spot.target.position.set(0, 0.5, -0.3)
  spot.castShadow = !phone
  spot.shadow.mapSize.set(1024, 1024)
  spot.shadow.bias = -0.0004
  spot.shadow.normalBias = 0.02
  // Тени пересчитываются, только когда что-то действительно сдвинулось
  spot.shadow.autoUpdate = false
  const rim = new PointLight('#ff9fc0', 4.5, 8, 1.8)
  rim.position.set(-2.6, 3.4, -2.6)
  const key = new DirectionalLight('#ffe7c4', 0.9)
  key.position.set(-3, 3, 5)
  scene.add(spot, spot.target, rim, key)

  // Пол: лак сцены, поэтому свет и занавес в нём чуть видны
  const floor = new Mesh(new CircleGeometry(12, 64), new MeshStandardMaterial({ color: '#150c12', roughness: 0.38, metalness: 0.3 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const back = [curtain(-1, 7.2, 7.4, -4.2, 0), curtain(1, 7.2, 7.4, -4.35, 0)]
  back[0].position.x = 0.25
  back[1].position.x = -0.25
  const front = [curtain(-1, 4.6, 6.6, 1.9, 0), curtain(1, 4.6, 6.6, 1.9, 0)]
  for (const f of front) f.renderOrder = 2
  scene.add(...back, ...front)

  // Луч рампы
  const beam = new Mesh(new CylinderGeometry(0.15, 2.3, 7.2, 48, 1, true), new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec2 v; varying vec3 n, e; void main(){ v=uv; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); e=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float k; varying vec2 v; varying vec3 n, e; void main(){ float f=pow(abs(dot(n,e)),2.6); gl_FragColor=vec4(vec3(1.,.86,.55)*f*v.y*v.y*.17*k,1.); }'
  }))
  beam.position.set(0.9, 3.45, 1.1)
  beam.rotation.set(0.42, 0, -0.26)
  scene.add(beam)

  // Пылинки в луче
  const N = phone ? 120 : 260
  const dust = new BufferGeometry()
  const dp = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) dp.set([(Math.random() - 0.5) * 7, Math.random() * 4.5, (Math.random() - 0.6) * 5], i * 3)
  dust.setAttribute('position', new BufferAttribute(dp, 3))
  const dustMat = new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { t: { value: 0 }, r: { value: 1 } },
    vertexShader: 'uniform float t,r; varying float a; void main(){ vec3 p=position; p.y=mod(p.y+t*.05+sin(t*.2+p.x*4.)*.1,4.5); p.x+=sin(t*.13+p.z*5.)*.2; vec4 q=modelViewMatrix*vec4(p,1.); a=.25+.55*abs(sin(t*.5+position.x*9.)); gl_PointSize=r*9./-q.z*(1.+fract(position.z*7.)*1.4); gl_Position=projectionMatrix*q; }',
    fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.87,.6)*smoothstep(.5,0.,d)*a*.5,1.); }'
  })
  const motes = new Points(dust, dustMat)
  motes.frustumCulled = false
  scene.add(motes)

  const tex = canvas(phone ? 800 : 1120, phone ? 500 : 700, true)
  const pc = laptop(tex.t)
  const rig = new Group()
  rig.add(pc.root)
  scene.add(rig)
  const capsule = makeCapsule(cap)
  pc.lid.add(capsule.group)
  capsule.group.position.set(0, pc.camY - 0.085, 0.1)

  const papers = docs.map((d, i) => sheet(i, d))
  papers.forEach((m) => rig.add(m))
  const homes = [[-1.35, 2.5, 0.3], [0.75, 2.72, -0.2], [-1.42, 1.3, 0.8], [1.3, 1.5, 0.75], [-0.3, 2.95, -0.7]]

  // Голос: ровная волна в плоскости экрана. Выходит сбоку от лица, огибает его и
  // втекает в левый край капсулы. Столбики стоят поперёк пути, поэтому не слипаются.
  const onScreen = (x, y) => new Vector3((x - 0.5) * SW, LH / 2 - 0.025 + (0.5 - y) * SH, 0.07)
  const curve = new CatmullRomCurve3([onScreen(0.335, 0.72), onScreen(0.282, 0.6), onScreen(0.262, 0.44), onScreen(0.275, 0.27), onScreen(0.315, 0.13), onScreen(0.375, 0.055)])
  const VN = 46
  const voice = new InstancedMesh(new RoundedBoxGeometry(0.014, 1, 0.006, 2, 0.003), new MeshBasicMaterial({ color: LIME, toneMapped: false }), VN)
  voice.frustumCulled = false
  pc.lid.add(voice)
  const vp = Array.from({ length: VN }, (_, i) => {
    const u = i / (VN - 1), d = curve.getTangentAt(u)
    return { p: curve.getPointAt(u), a: Math.atan2(d.y, d.x) }
  })

  let W = 1, H = 1, tall = false
  function resize() {
    W = el.clientWidth || 1
    H = el.clientHeight || 1
    tall = W / H < 1
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.6 : 1.75) * quality)
    renderer.setSize(W, H, false)
    dustMat.uniforms.r.value = renderer.getPixelRatio()
  }
  let quality = 1
  resize()
  new ResizeObserver(resize).observe(el)

  const state = { p: 0, goal: 0, intro: still ? 1 : 0, mx: 0, my: 0, gx: 0, gy: 0, voice: 0, docs: 0, beat: -1, since: 0 }
  const o = new Object3D()
  const v = new Vector3(), at = new Vector3(), tmp = new Vector3()
  let clock = 0, lastCall = '', visible = true, raf = 0, prev = 0, slow = 0, frames = 0

  const ease = (x) => x * x * (3 - 2 * x)
  const mix = (a, b, k, f) => lerp(a[f], b[f], k)

  function current() {
    const beat = clamp(Math.round(state.p), 0, 4)
    if (beat !== state.beat) { state.beat = beat; state.since = clock }
    const s = clock - state.since
    const item = items[0]
    const ask = Math.max(LISTEN, item.q.split(' ').length * 0.28)
    const start = 0.8 + ask + THINK
    if (still) return { item, m: moment(item, beat === 1 ? 2.4 : beat === 2 ? start - 0.5 : start + 5) }
    if (beat === 0) return { item, m: moment(item, Math.max(0, s - (state.first ? 0 : 1.6)), { loop: true }) }
    if (beat === 1) return { item, m: moment(item, 0.8 + (s % (ask + 0.6)) * 0.98) }
    if (beat === 2) return { item, m: { ...moment(item, start - 0.4) } }
    if (beat === 3) return { item, m: moment(item, start + s - 0.15) }
    return { item, m: { ...moment(item, start + 20), me: true } }
  }

  function frame(dt) {
    clock += dt
    const t = clock
    state.p = still ? state.goal : damp(state.p, state.goal, 5, dt)
    state.mx = damp(state.mx, state.gx, 3, dt)
    state.my = damp(state.my, state.gy, 3, dt)
    const set = tall ? TALL : WIDE
    const i = Math.min(3, Math.floor(state.p))
    const k = ease(clamp((state.p - i - 0.12) / 0.76, 0, 1))
    const a = set[i], b = set[i + 1]
    const far = tall ? Math.max(1, 0.74 / (W / H)) * 1.12 : Math.max(1, 1.45 / (W / H))
    v.fromArray(a.pos).lerp(tmp.fromArray(b.pos), k)
    at.fromArray(a.at).lerp(tmp.fromArray(b.at), k)
    v.sub(at).multiplyScalar(far).add(at)
    const pull = 1 - state.intro
    v.z += pull * 1.4
    v.x += state.mx * 0.32
    v.y += -state.my * 0.16 + pull * 0.35
    camera.position.copy(v)
    camera.lookAt(at)
    camera.aspect = W / H
    const ox = mix(a, b, k, 'ox'), oy = mix(a, b, k, 'oy')
    camera.setViewOffset(W, H, -ox * W, oy * H * -1, W, H)
    rig.rotation.y = mix(a, b, k, 'rot') + state.mx * 0.06 + Math.sin(t * 0.4) * 0.012

    // Занавес и крышка: крышка открывается вслед за занавесом
    const open = ease(state.intro)
    for (const c of front) c.material.uniforms.uOpen.value = open
    const lift = ease(clamp((state.intro - 0.35) / 0.65, 0, 1))
    pc.lid.rotation.x = lerp(1.5, -0.24, lift)
    beam.material.uniforms.k.value = lift
    const { m, item } = current()
    state.voice = damp(state.voice, m.talk ? 1 : 0, 6, dt)
    for (const c of [...front, ...back]) {
      const u = c.material.uniforms
      u.uT.value = t
      u.uVoice.value = state.voice
    }

    const shot = `${Math.floor(t * (m.talk || m.me ? 12 : 4))}${m.caption}`
    if (shot !== lastCall && lift > 0.02) {
      lastCall = shot
      drawCall(tex.g, tex.c.width, tex.c.height, { look: item.who, t, talk: m.talk, me: m.me, caption: m.caption, text: call })
      tex.t.needsUpdate = true
    }
    const shown = clamp((lift - 0.8) / 0.2, 0, 1)
    capsule.group.scale.setScalar(Math.max(0.001, shown))
    capsule.group.position.z = 0.1 + Math.sin(t * 1.3) * 0.008
    capsule.update(m, item, t, dt)
    capsule.halo.material.uniforms.k.value = 0.65 + state.voice * 0.35 + (m.mode === 'thinking' ? 0.3 + 0.3 * Math.sin(t * 5) : 0)
    // Материалы: прилетают на втором кадре и уходят в капсулу к третьему
    const come = smoothstep(state.p, 1.25, 1.85), gone = smoothstep(state.p, 2.2, 2.75)
    papers.forEach((d, n) => {
      const c = ease(clamp(come * 1.5 - n * 0.1, 0, 1)), q = ease(clamp(gone * 1.5 - n * 0.1, 0, 1))
      const h = homes[n], narrow = tall ? 0.66 : 1
      d.visible = c > 0.001 && q < 0.999
      d.position.set(
        lerp(h[0] * narrow * (1 + (1 - c) * 2.4), 0, q),
        lerp(h[1] + (1 - c) * 1.6 + Math.sin(t * 0.8 + n * 1.7) * 0.05, 2.0, q),
        lerp(h[2] + (1 - c) * 2, -1.25, q)
      )
      d.rotation.set(-0.08 + Math.sin(t * 0.6 + n) * 0.06, -h[0] * 0.24 + (1 - c) * 2.2 + q * 3, h[0] * -0.07 + Math.cos(t * 0.5 + n) * 0.03)
      d.scale.setScalar(lerp(1, 0.05, q) * (tall ? 0.8 : 1))
    })

    // Голос виден на первом кадре
    const vis = smoothstep(state.p, 0.45, 0.8) * (1 - smoothstep(state.p, 1.3, 1.6)) * (0.18 + 0.82 * state.voice)
    voice.visible = vis > 0.01
    if (voice.visible) {
      vp.forEach((q, n) => {
        const u = n / (VN - 1), env = Math.sin(Math.PI * u) ** 0.8
        const h = (0.3 + 0.7 * Math.abs(Math.sin(u * 15 - t * 5) * Math.cos(u * 6.5 - t * 2.3))) * 0.2 * env + 0.014
        o.position.copy(q.p)
        o.rotation.set(0, 0, q.a)
        o.scale.set(1, h * vis + 0.004, 1)
        o.updateMatrix()
        voice.setMatrixAt(n, o.matrix)
      })
      voice.instanceMatrix.needsUpdate = true
    }
    if (state.intro < 1 || Math.abs(state.p - state.goal) > 0.002 || (come > 0 && gone < 1) || frames % 12 === 0) spot.shadow.needsUpdate = true
    dustMat.uniforms.t.value = t
    renderer.render(scene, camera)
  }

  function loop(now) {
    raf = requestAnimationFrame(loop)
    const real = (now - prev) / 1000
    prev = now
    // Слабая видеокарта: снижаем чёткость, а не частоту кадров.
    if (++frames > 40 && real < 0.5) {
      slow = slow * 0.95 + real * 0.05
      if (slow > 0.03 && quality > 0.55) { quality *= 0.8; slow = 0.016; frames = 0; resize() }
    }
    // Время кадра бывает раньше старта цикла: отрицательный шаг раздувал капсулу
    frame(clamp(real, 0, 0.05))
  }
  function run() {
    const want = visible && !document.hidden && !still
    if (want && !raf) { prev = performance.now(); frames = 0; slow = 0.016; raf = requestAnimationFrame(loop) }
    if (!want && raf) { cancelAnimationFrame(raf); raf = 0 }
  }
  document.addEventListener('visibilitychange', run)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() }).observe(el)
  if (!still && matchMedia('(hover: hover)').matches)
    addEventListener('pointermove', (e) => { state.gx = e.clientX / innerWidth - 0.5; state.gy = e.clientY / innerHeight - 0.5 }, { passive: true })
  // Первый кадр сразу: шейдеры собираются до того, как занавес тронется
  frame(0.016)
  run()
  return {
    state,
    get ratio() { return quality },
    get capsule() { return capsule.size },
    seek(p) { state.goal = p; if (still) { state.since = -99; for (let n = 0; n < 3; n++) frame(0.6) } },
    /** Для снимков: показать состояние без ожидания. */
    freeze(p, sec, intro = 1) { state.goal = state.p = p; state.intro = intro; state.first = true; state.beat = clamp(Math.round(p), 0, 4); state.since = clock - sec; cancelAnimationFrame(raf); raf = -1; for (let n = 0; n < 30; n++) { state.since += 0.03; frame(0.03) } }
  }
}
