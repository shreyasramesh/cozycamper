import { buildCamp, phases, step, type Stage } from './camp'
import {
  start,
  clamp,
  elevation,
  point,
  blocked,
  distance,
  drive,
  resetRoad,
  mix,
  sites,
  fork,
  road,
  type Site,
} from './land'
import { V } from './art'
import { baseRig, advancePower, modes, type Rig } from './rig'
import { title, hud, helpPanel, btn, icon, mapPanel, rigPanel, panel } from './ui'
import { Soundscape } from './audio'
import { stops } from './walkaround'
import './style.css'
import * as T from 'three'
import { makeWorld } from './world'
import { buildTruck } from './truck'
import { sky } from './sky'
const el = (id: string) => document.getElementById(id)!
const canvas = el('view') as HTMLCanvasElement,
  screen = el('screen')
const small = matchMedia('(pointer:coarse)').matches || innerWidth < 820
const gl = canvas.getContext('webgl2', {
  alpha: false,
  antialias: true,
  powerPreference: 'high-performance',
})
if (!gl)
  el('loading').innerHTML =
    '<b>WebGL 2 is unavailable</b><span>Enable graphics acceleration or try another browser.</span>'
const renderer = new T.WebGLRenderer({ canvas, context: gl!, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(48, 1, 0.045, 1010)
const skyLight = sky(scene, small),
  world = makeWorld(scene, small),
  truck = buildTruck(scene),
  car = start()
function resize() {
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, small ? 1.4 : 1.6, Math.sqrt(1950000 / (innerWidth * innerHeight))),
  )
  renderer.setSize(innerWidth, innerHeight, false)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
resize()
addEventListener('resize', resize)
function hero(t: number) {
  const narrow = camera.aspect < 0.8
  const scale = narrow ? Math.max(1.1, 0.697 / camera.aspect) : Math.max(1.04, 1.54 / camera.aspect)
  camera.position.set((6 + Math.sin(t * 0.087) * 0.33) * scale, 3.4 * scale, 9.0 * scale)
  camera.lookAt(0, 2.8, 0)
  camera.setViewOffset(
    innerWidth,
    innerHeight,
    -innerWidth * (narrow ? 0.032 : 0.17),
    -innerHeight * 0.055,
    innerWidth,
    innerHeight,
  )
}
const camp = buildCamp(scene),
  audio = new Soundscape(),
  modal = el('modal')
const held = new Set<string>()
let rig = baseRig(),
  site: Site = 1,
  route: Site = 1,
  stage: Stage = 'drive',
  phase = 0
let home = true,
  walking = false,
  photo = false,
  auto = false,
  near = false,
  dialog = '',
  tabNo = 0
let stageAge = 0,
  spin = 0,
  tilt = 0,
  zoom = 1,
  foot = { x: 0, s: 0, yaw: 0 },
  footSpeed = 0,
  walkStep = 0,
  sound = false
let inspect = -1,
  previewBed = false,
  previewAge = 0
let timer = 0,
  saveTime = 0,
  animating = false,
  trailTime = 0,
  freeze = 0
let snapshot = '',
  autoPic = false,
  notice = 0,
  dirty = true
type Photo = { caption: string; src: string }
function saved(key: string) {
  try {
    return localStorage.getItem('utah.' + key)
  } catch {
    return null
  }
}
function store(key: string, text: string) {
  try {
    localStorage.setItem('utah.' + key, text)
    return true
  } catch {
    return false
  }
}
function readAlbum(): Photo[] {
  try {
    return JSON.parse(saved('album') || '[]')
      .slice(0, 16)
      .filter((q: Photo) => /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(q.src))
  } catch {
    return []
  }
}
let album = readAlbum()
function save() {
  if (home || dialog === 'finish') return
  store('trip', JSON.stringify({ rig, car, stage, site, trailTime }))
}
function begin(resume: boolean) {
  let data
  try {
    data = resume ? JSON.parse(saved('trip') || 'null') : null
  } catch {
    data = null
  }
  if (data?.car && step.includes(data.stage)) {
    Object.assign(car, data.car, { speed: 0 })
    rig = { ...baseRig(), ...data.rig }
    site = data.site
    stage = data.stage
    trailTime = data.trailTime || 0
  } else {
    Object.assign(car, start())
    rig = baseRig()
    site = route
    stage = 'drive'
    trailTime = 0
  }
  home = false
  phase = phases[stage]
  stageAge = 3
  auto = photo = walking = false
  spin = tilt = 0
  zoom = 1
  near = distance(car, sites[site]) < 11
  truck.update(car, rig, 0, phase)
  close()
  save()
  if (!data) {
    say('Drive with the arrows or choose Cruise')
    schedulePic('Cedar Pass', 0.7)
  }
}
function say(s: string, ms = 3100) {
  clearTimeout(notice)
  el('toast').textContent = s
  notice = window.setTimeout(() => (el('toast').textContent = ''), ms)
}
function schedulePic(label: string, delay = 0.6) {
  snapshot = label
  autoPic = true
  freeze = timer + delay
}
function capture(label: string, automatic: boolean) {
  const thumb = document.createElement('canvas')
  const ratio = canvas.width / canvas.height
  thumb.width = Math.round(Math.min(1280, canvas.width, 1100 * ratio))
  thumb.height = Math.round(thumb.width / ratio)
  thumb.getContext('2d')!.drawImage(canvas, 0, 0, thumb.width, thumb.height)
  const src = thumb.toDataURL('image/jpeg', 0.86)
  album.unshift({ caption: label, src })
  album = album.slice(0, 16)
  let stored = store('album', JSON.stringify(album))
  while (!stored && album.length > 3) {
    album.pop()
    stored = store('album', JSON.stringify(album))
  }
  if (!automatic) {
    audio.tone(872, 111, 0.068)
    say(stored ? 'Saved in your journal' : 'Photo kept for this session')
    el('fade').animate([{ background: 'white', opacity: 0.72 }, { opacity: 0 }], { duration: 320 })
  }
}
function drawUI() {
  dirty = true
  if (inspect >= 0) {
    const item = stops[inspect],
      key = item.switch
    const active = key === 'bed' ? previewBed : key && rig[key]
    const locked = (key === 'portable' && stage === 'drive') || (key === 'trundle' && rig.steps)
    screen.innerHTML = `<div class="bar"><div class="pill">Walkaround · ${inspect + 1} / ${stops.length}</div>${btn('endTour', 'Back to trip', 'pill')}</div>
   <div class="bottom tour"><div><h3>${item.name}</h3><p>${item.text}</p></div><div class="row">${inspect ? btn('previous', icon('ArrowLeft'), 'circle') : ''}${key && !locked ? btn('operate', (active ? item.on : item.off)!, 'pill') : ''}${btn(inspect === stops.length - 1 ? 'endTour' : 'next', inspect === stops.length - 1 ? 'Finish' : 'Next ' + icon('ArrowRight'), 'primary')}</div></div>`
    return
  }
  screen.innerHTML = home
    ? title(sound, !!saved('trip'), album.length > 0)
    : hud(stage, sound, walking, auto, photo, near, site)
  sub()
}
function sub() {
  const line = el('sub')
  if (!line) return
  if (walking) line.textContent = Math.round(distance(foot, car)) + ' m to truck'
  else if (stage === 'drive') {
    line.textContent = near
      ? 'At camp · map'
      : (car.s < fork - 4 ? (site === 1 ? 'Right at fork' : 'Left at fork') : 'To camp') +
        ' · ' +
        Math.round(distance(car, sites[site])) +
        ' m'
    if (el('speed')) {
      el('speed').textContent = String(Math.round(Math.abs(car.speed) * 2.237))
      el('mode').textContent = modes[rig.mode] + (auto ? ' · Cruise' : '')
    }
  } else line.textContent = sites[site].name
}
function renderDialog() {
  dirty = true
  if (!dialog) {
    modal.innerHTML = ''
    return
  }
  if (dialog === 'help') modal.innerHTML = helpPanel()
  if (dialog === 'map')
    modal.innerHTML = mapPanel(
      route,
      home ? start() : walking ? foot : car,
      home,
      !home && stage !== 'drive',
    )
  if (dialog === 'rig') {
    const last = modal.querySelector('section')?.scrollTop || 0
    modal.innerHTML = rigPanel(rig, phase, stage === 'drive', tabNo)
    modal.querySelector('section')!.scrollTop = last
  }
  if (dialog === 'menu')
    modal.innerHTML = panel(
      'Cedar Pass',
      'Trip paused',
      btn('close', icon('Play') + 'Resume trip', 'primary full') +
        btn(
          'sound',
          icon(sound ? 'Volume2' : 'VolumeX') + (sound ? 'Mute sound' : 'Turn on sound'),
          'pill full',
        ) +
        btn('help', icon('Keyboard') + 'How to play', 'pill full') +
        btn('home', icon('House') + 'Save & exit', 'pill full') +
        btn('new', icon('RotateCcw') + 'Start over', 'pill full'),
    )
  if (dialog === 'new')
    modal.innerHTML = panel(
      'Trip 01',
      'Start a new night?',
      `<p>Your photos will stay in the journal. A new drive will replace this trip.</p>${btn('restart', 'Choose a campsite', 'primary full')}${btn('close', 'Cancel', 'pill full')}`,
    )
  if (dialog === 'journal' || dialog === 'finish') {
    const finish = dialog === 'finish'
    const prints = album
      .map(
        (p, j) =>
          `<div class="print">${btn('print-' + j, `<img src="${p.src}" alt="Trip photograph ${j + 1}">`, '')}<a download="cedar-pass-${j + 1}.jpg" href="${p.src}"><span></span>${icon('Download')}</a></div>`,
      )
      .join('')
    modal.innerHTML = panel(
      finish ? 'Trip 01 · Complete' : 'Cedar Pass',
      finish ? 'One night in Utah' : 'Photo journal',
      (finish
        ? `<p>You woke up at ${sites[site].name}. ${site ? 'Next time, take the left fork and hike to West Point.' : 'Next time, take the right fork to wake up on the rim.'}</p>`
        : '') +
        (finish
          ? btn('replay', 'Try the other campsite', 'primary full') +
            btn('done', 'Return to title', 'pill full')
          : '') +
        `<p>${album.length ? 'Your latest photos, saved on this device. Tap a photo to enlarge it or the arrow to download.' : 'Your road, camp and sunrise photos will appear here. Use the camera to add your own.'}</p><div class="grid">${prints}</div>`,
      'gallery',
    )
    modal.querySelectorAll('.print span').forEach((n, j) => (n.textContent = album[j].caption))
  }
}
function open(id: string) {
  held.clear()
  dialog = id
  route = site
  drag = null
  if (id === 'rig') tabNo = stage === 'drive' ? 0 : 1
  renderDialog()
}
function close() {
  if (dialog === 'finish') {
    home = true
    stage = 'drive'
    phase = 0
    rig = baseRig()
    Object.assign(car, start())
    truck.update(car, rig, 0, 0)
  }
  dialog = ''
  modal.innerHTML = ''
  held.clear()
  drawUI()
}
function advance() {
  if (animating) return
  if (walking) {
    action('walk')
    return
  }
  if (stage === 'drive' && !near) {
    action('cruise')
    return
  }
  if (stage === 'brewed') {
    if (stageAge < 2.95) {
      say('Let the coffee finish pouring.')
      return
    }
    save()
    store('trip', '')
    open('finish')
    return
  }
  if (stage === 'coffee' && (!rig.pump || rig.water < 0.1)) {
    say(!rig.pump ? 'Turn on the water pump in Truck → Power.' : 'Refilling from the spare can.')
    if (rig.pump && rig.water < 0.1) {
      const refill = Math.min(2, rig.aux)
      rig.aux -= refill
      rig.water += refill
      save()
    }
    return
  }
  const next = step[step.indexOf(stage) + 1]
  auto = false
  held.clear()
  spin = tilt = 0
  zoom = 1
  car.speed = 0
  function commit() {
    stage = next
    stageAge = 0
    switch (next) {
      case 'camp':
        Object.assign(rig, {
          left: 0,
          right: 0,
          trundle: false,
          cab: false,
          lockers: false,
          lights: false,
          view: 0,
        })
        break
      case 'raised':
        rig.roof = true
        break
      case 'stairs':
        rig.trundle = false
        rig.steps = true
        break
      case 'shade':
        rig.awning = true
        rig.porch = true
        break
      case 'board':
        rig.board = true
        rig.lockers = false
        break
      case 'produce':
        rig.hatch = true
        break
      case 'prep':
        rig.lockers = false
        break
      case 'fry':
        audio.tone(105, 46, 0.37)
        break
      case 'supper':
        schedulePic('Skillet supper', 0.36)
        break
      case 'dusk':
        schedulePic('Last light', 0.84)
        break
      case 'stars':
        rig.hatch = false
        rig.fire = true
        schedulePic('Under the stars', 2.1)
        break
      case 'inside':
        rig.fire = false
        rig.heater = true
        break
      case 'bed':
        rig.bed = true
        break
      case 'dawn':
        rig.porch = false
        advancePower(rig, 2, false, 8)
        phase = 3
        rig.heater = false
        schedulePic('First light', 2.25)
        break
      case 'coffee':
        rig.bed = false
        break
      case 'brewed':
        rig.water -= 0.1
        break
    }
    save()
    drawUI()
    audio.tone(141, 66, 0.23)
  }
  if (next === 'dawn' || next === 'inside' || next === 'coffee') {
    animating = true
    el('fade').style.opacity = '1'
    setTimeout(
      () => {
        commit()
        el('fade').style.opacity = '0'
        animating = false
      },
      next === 'dawn' ? 1150 : 340,
    )
  } else commit()
}
function toTitle() {
  home = true
  auto = walking = photo = false
  stage = 'drive'
  phase = 0
  rig = baseRig()
  Object.assign(car, start())
  truck.update(car, rig, 0, 0)
  snapshot = ''
  dialog = ''
  close()
}
function toggleGear(key: keyof Rig) {
  const val = rig[key]
  if (typeof val !== 'boolean') return
  if (key === 'trundle' && rig.steps) return
  if (key === 'link' && !val) say('Satellite terminal active · simulated connection')
  Object.assign(rig, { [key]: !val })
  if (['cab', 'trundle', 'lockers', 'shower', 'portable'].includes(key)) {
    spin = key === 'shower' || key === 'portable' ? -1.62 : key === 'trundle' ? 0 : 1.48
    car.speed = 0
    auto = false
    close()
  } else renderDialog()
  save()
}
function action(id: string) {
  if (animating) return
  audio.tone(414, 215, 0.054, 0.056)
  if (id === 'tour') {
    previewBed = false
    walking = false
    auto = false
    car.speed = 0
    inspect = 0
    spin = tilt = 0
    close()
    return
  }
  if (inspect >= 0) {
    if (id === 'endTour') {
      rig.cab = rig.trundle = false
      inspect = -1
      spin = tilt = 0
      drawUI()
      save()
      return
    }
    if (id === 'operate') {
      const k = stops[inspect].switch
      if (k === 'bed') {
        previewBed = !previewBed
        previewAge = 0
      } else if (k) Object.assign(rig, { [k]: !rig[k] })
    } else if (id === 'next' || id === 'previous') {
      const key = stops[inspect].switch
      if (key === 'cab' || key === 'trundle') rig[key] = false
      previewBed = false
      spin = tilt = 0
      inspect = clamp(inspect + (id === 'next' ? 1 : -1), 0, stops.length - 1)
    }
    drawUI()
    return
  }
  if (id === 'sound') {
    sound = !sound
    audio.set(sound)
    store('muted', String(!sound))
    drawUI()
    renderDialog()
    return
  }
  if (id === 'start') {
    if (saved('muted') !== 'true') {
      sound = true
      audio.set(true)
    }
    if (saved('trip')) begin(true)
    else open('map')
    return
  }
  if (id === 'restart') {
    toTitle()
    open('map')
    return
  }
  if (id === 'replay') {
    site = (1 - site) as Site
    toTitle()
    open('map')
    return
  }
  if (id === 'done') {
    toTitle()
    return
  }
  if (id === 'home') {
    save()
    toTitle()
    return
  }
  if (id === 'close') {
    close()
    return
  }
  if (['map', 'menu', 'help', 'new', 'rig', 'journal'].includes(id)) {
    open(id)
    return
  }
  if (id.startsWith('print-')) {
    const back = dialog,
      j = Number(id.slice(6))
    modal.innerHTML = panel(
      'Trip journal',
      'Cedar Pass',
      `<img class="fullimg" src="${album[j].src}" alt="Saved photo">${btn('back', 'Back to journal', 'pill full')}`,
      'gallery',
    )
    modal.querySelectorAll('button').forEach((b) => (b.dataset.do = 'back'))
    dialog = back
    return
  }
  if (id === 'back') {
    renderDialog()
    return
  }
  if (id.startsWith('site')) {
    route = +id.slice(-1) as Site
    renderDialog()
    return
  }
  if (id === 'confirm') {
    if (home) {
      begin(false)
      return
    }
    if (site !== route && stage === 'drive') {
      if (car.s > fork) {
        car.s = fork - 10
        resetRoad(car, route)
        say('Returned to the fork for your new route.')
      }
      site = route
      near = false
      save()
    }
    close()
    return
  }
  if (id.startsWith('toggle-')) {
    toggleGear(id.slice(7) as keyof Rig)
    return
  }
  if (id === 'wash') {
    if (!rig.pump) say('Switch on the water pump under Power.')
    else if (rig.water >= 2) {
      rig.water -= 2
      renderDialog()
      say('Hot shower · ' + rig.water.toFixed(1) + ' gal remaining')
      save()
    } else say('The water tank is almost empty.')
    return
  }
  if (/^tab|^mode|^lens/.test(id)) {
    const i = +id.slice(-1)
    if (id.startsWith('tab')) tabNo = i
    else if (id.startsWith('mode')) rig.mode = i
    else {
      rig.view = i
      spin = tilt = 0
      close()
    }
    renderDialog()
    save()
    return
  }
  if (home || dialog) return
  if (id === 'photo') {
    photo = !photo
    zoom = 1
    drawUI()
    return
  }
  if (id === 'in' || id === 'out') {
    zoom = clamp(zoom + (id === 'in' ? 0.3 : -0.3), 0.7, 2.6)
    return
  }
  if (id === 'snap') {
    snapshot = walking ? 'On foot' : stage === 'drive' ? 'On the trail' : sites[site].name
    autoPic = false
    freeze = timer
    return
  }
  if (id === 'act') {
    advance()
    return
  }
  if (id === 'walk' && !['inside', 'bed', 'dawn'].includes(stage)) {
    if (!walking) {
      foot = { ...point(car.x, car.s, car.yaw, 3.58, -1), yaw: car.yaw }
      car.speed = 0
      auto = false
      walkStep = 0
      say('Drag to look around · follow the path on your map')
    }
    walking = !walking
    spin = tilt = 0
    held.clear()
  }
  if (stage === 'drive' && !walking) {
    if (id === 'reset') {
      resetRoad(car, site)
      spin = tilt = 0
      rig.view = 0
      auto = false
      say('Back on the trail')
    }
    if (id === 'cruise') {
      if (auto) {
        auto = false
        car.speed = 0
      } else if (!near) {
        if (Math.abs(car.x - road(car.s, site)) > 2 || car.s > sites[site].s || Math.cos(car.yaw) < 0.64)
          resetRoad(car, site)
        auto = true
        spin = tilt = 0
        say('Cruise engaged · steer to take over')
      }
    }
  }
  drawUI()
}
let drag: { p: number; x: number; y: number } | null = null
let updateNear = false
const keys: Record<string, string> = { arrowleft: 'a', arrowright: 'd', arrowup: 'w', arrowdown: 's' }
const command: Record<string, string> = {
  m: 'map',
  r: 'reset',
  f: 'walk',
  c: 'photo',
  j: 'journal',
  t: 'rig',
  e: 'act',
  ' ': 'cruise',
}
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase()
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if ((k === 'enter' || k === ' ') && e.target instanceof HTMLButtonElement) return
  if (k === 'escape') {
    action(inspect >= 0 ? 'endTour' : dialog ? 'close' : photo ? 'photo' : home ? 'help' : 'menu')
    return
  }
  if (dialog || home || inspect >= 0) return
  if (e.key === 'Enter' || (k === ' ' && photo)) {
    e.preventDefault()
    if (!e.repeat) action(photo ? 'snap' : 'act')
    return
  }
  if (photo) return
  const key = keys[k] || k
  if (['a', 's', 'd', 'w'].includes(key)) {
    e.preventDefault()
    held.add(key)
  } else if (command[k]) {
    e.preventDefault()
    if (!e.repeat) action(command[k])
  }
})
addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase()
  held.delete(keys[k] || k)
})
addEventListener('blur', () => {
  held.clear()
  drag = null
  save()
})
addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    held.clear()
    save()
    audio.set(false)
  } else audio.set(sound)
})
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement
  const control =
    target.closest<HTMLElement>('button[data-do]') || (target.classList.contains('scrim') ? target : null)
  if (control?.dataset.do) {
    control.blur()
    action(control.dataset.do)
  }
})
modal.addEventListener('input', (ev) => {
  const elem = ev.target as HTMLInputElement,
    k = elem.dataset.range as 'left' | 'right' | 'tires'
  if (k) {
    rig[k] = Number(elem.value)
    el(k).textContent = elem.value + ' psi'
    save()
    dirty = true
  }
})
const activePads = new Map<number, HTMLElement>()
document.addEventListener('pointerdown', (e) => {
  const target = e.target as HTMLElement
  const pad = target.closest<HTMLElement>('[data-hold]')
  if (pad) {
    e.preventDefault()
    activePads.set(e.pointerId, pad)
    pad.setPointerCapture(e.pointerId)
    held.add(pad.dataset.hold!)
    pad.classList.add('pressed')
    return
  }
  if (target === canvas && !home && !dialog) {
    drag = { p: e.pointerId, x: e.clientX, y: e.clientY }
    canvas.setPointerCapture(e.pointerId)
  }
})
document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.p) return
  const dx = (e.clientX - drag.x) * 0.006,
    dy = (e.clientY - drag.y) * 0.004
  if (walking) foot.yaw -= dx
  else spin += dx
  tilt = clamp(tilt + dy, -0.68, 1.09)
  drag.x = e.clientX
  drag.y = e.clientY
})
function release(e: PointerEvent) {
  const item = activePads.get(e.pointerId)
  activePads.delete(e.pointerId)
  if (item) {
    held.delete(item.dataset.hold!)
    item.classList.remove('pressed')
  }
  if (drag?.p === e.pointerId) drag = null
}
document.addEventListener('pointerup', release)
document.addEventListener('pointercancel', release)
function simulate(dt: number) {
  const steer = Number(held.has('d')) - Number(held.has('a')),
    gas = Number(held.has('w')) - Number(held.has('s'))
  if (walking) {
    foot.yaw += steer * dt * 1.78
    footSpeed = gas * 3.95
    const p = point(foot.x, foot.s, foot.yaw, 0, footSpeed * dt)
    const dx = p.x - car.x,
      ds = p.s - car.s
    if (
      !blocked(p.x, p.s, world.obstacles, 0.36) &&
      (Math.abs(dx * Math.cos(car.yaw) - ds * Math.sin(car.yaw)) > 1.43 ||
        Math.abs(dx * Math.sin(car.yaw) + ds * Math.cos(car.yaw)) > 3.68)
    ) {
      foot.x = p.x
      foot.s = p.s
      walkStep += dt * Math.abs(gas) * 8
    }
  } else if (stage === 'drive') {
    if (auto && (gas || steer)) {
      auto = false
      updateNear = true
    }
    if (gas || auto || steer) {
      rig.cab = rig.lockers = rig.trundle = false
    }
    drive(car, site, auto, steer, gas, dt, world.obstacles, rig.mode, rig.tires, rig.locker)
    if (auto && car.s > sites[site].s - 1.68) {
      auto = false
      car.speed = 0
      updateNear = true
    }
    if (!drag && Math.abs(car.speed) > 1) {
      spin = mix(spin, 0, dt * 2.3)
      tilt = mix(tilt, 0, dt * 2.3)
    }
    let here = distance(car, sites[site]) < 11.25
    const other = (1 - site) as Site
    if (!auto && distance(car, sites[other]) < 11.25) {
      site = other
      here = true
    }
    if (near !== here) {
      near = here
      updateNear = true
    }
  }
}
const at = V(),
  cam = V()
function cameraPose(t: number, inside = false) {
  if (home) {
    camera.fov = 48
    hero(t)
    return
  }
  camera.clearViewOffset()
  const narrow = camera.aspect < 0.83,
    zScale = narrow ? clamp(0.71 / camera.aspect, 1, 1.84) : Math.max(1, 1.22 / camera.aspect)
  let fov = 55
  const y = truck.root.position.y
  function local(v: T.Vector3, r: number, h: number, z: number) {
    const p = point(car.x, car.s, car.yaw, r, -z)
    v.set(p.x, y + h, -p.s)
  }
  function orbit(x: number, h: number, z: number, r: number, base: number, up: number) {
    const a = base + spin
    local(at, x, h, z)
    local(
      cam,
      x + Math.sin(a) * r * zScale,
      Math.max(h + 0.18, up + tilt * r) * Math.sqrt(zScale),
      z + r * zScale * Math.cos(a),
    )
    cam.y = Math.max(cam.y, elevation(cam.x, -cam.z) + 0.49)
  }
  function look(x: number, h: number, z: number, ang: number, down: number) {
    local(cam, x, h, z)
    const a = ang - spin
    local(at, x + Math.sin(a), h + Math.tan(clamp(down + tilt, -1.15, 1.15)), z + Math.cos(a))
  }
  if (stops[inspect]?.interior) {
    look(0.035, 2.64, 2.947, Math.PI, -0.205)
    fov = narrow ? 99 : 83
  } else if (inspect >= 0) {
    orbit(...stops[inspect].pose)
    fov = 53
  } else if (walking) {
    cam.set(foot.x, elevation(foot.x, foot.s) + 1.69 + Math.sin(walkStep) * 0.046, -foot.s)
    at.copy(cam).add(V(Math.sin(foot.yaw), Math.tan(tilt - 0.075), -Math.cos(foot.yaw)))
    fov = 70
  } else if (stage === 'drive') {
    if (rig.view === 0) {
      const drift = near ? 0 : clamp(Math.abs(car.speed) * 0.12)
      orbit(0, 1.46, -1.81, 12 + drift, 0.018, 5.57 + drift * 0.54)
    } else {
      const rear = rig.view === 3
      if (rear) look(0, 1.06, 3.57, 0, -0.078)
      else if (rig.view === 2) look(0, 1.08, -3.54, Math.PI, -0.095)
      else look(-0.359, 2.073, -1.988, Math.PI, -0.137)
      fov = 73
    }
  } else if (!inside && (stage === 'bed' || stage === 'dawn')) {
    spin = clamp(spin, -0.645, 0.645)
    tilt = clamp(tilt, -0.37, 0.46)
    look(0, 1.895, 0.935, 0, -0.052)
    fov = narrow ? 90 : 57
  } else if (inside) {
    look(0.035, 2.64, 2.947, Math.PI, -0.168)
    fov = narrow ? 97 : 78
  } else if (
    stage === 'prep' ||
    stage === 'fry' ||
    stage === 'supper' ||
    stage === 'coffee' ||
    stage === 'brewed'
  ) {
    const coffee = stage === 'coffee' || stage === 'brewed'
    local(at, 1.568, coffee ? 1.49 : 1.43, 1.829)
    const rad = (coffee ? 0.858 : 0.89) * (narrow ? 1.37 : 1)
    const a = spin + (coffee ? 1.03 : 1.76)
    local(cam, 1.57 + rad * Math.sin(a), (coffee ? 2.053 : 2.24) + tilt * 0.68, 1.84 + rad * Math.cos(a))
    fov = coffee ? 48 : 51
  } else if (stage === 'board' || stage === 'produce') orbit(1.51, 1.635, 1.82, 2.61, 1.38, 2.183)
  else if (stage === 'dusk' || stage === 'stars')
    orbit(2.09, 1.48, 2.46, 8.46, 0.58, stage === 'stars' ? 1.44 : 2.19)
  else if (stage === 'stairs') orbit(0.38, 1.61, 2.314, 7.34, 0.42, 2.683)
  else orbit(1.124, 1.53, 1.12, 9.428, 0.848, 3.27)
  camera.position.copy(cam)
  camera.lookAt(at)
  camera.fov = fov / zoom
  camera.updateProjectionMatrix()
  if (inspect >= 0 && !stops[inspect].interior)
    camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.092, innerWidth, innerHeight)
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
let prev = 0,
  period = 0,
  samples = 0,
  lastHud = 0
function frame(ms: number) {
  requestAnimationFrame(frame)
  if (document.hidden) return
  if (!dirty && ((dialog && prev > 0) || (home && ms - prev < (reduced ? 750 : 45)))) return
  dirty = false
  const dt = prev ? clamp((ms - prev) * 0.001, 0, 0.25) : 0
  prev = ms
  timer += dt
  if (!dialog && !home && !animating && !photo && inspect < 0) {
    stageAge += dt
    trailTime += dt
    for (let left = dt; left > 0.00001; left -= 1 / 60) simulate(Math.min(left, 1 / 60))
    if (updateNear) {
      drawUI()
      updateNear = false
    }
    advancePower(rig, phase, stage === 'drive' && !walking, dt / 180)
    if (timer - saveTime > 2.5) {
      save()
      saveTime = timer
    }
    if (timer - lastHud > 0.155) {
      sub()
      lastHud = timer
    }
  }
  phase = mix(phase, phases[stage], 1 - Math.exp(-dt * 2.34))
  const preview = stops[inspect]?.interior
  const interior = inspect >= 0 ? !!preview : stage === 'inside' || (stage === 'bed' && stageAge < 1.8)
  const outsideTour = inspect >= 0 && !preview
  truck.root.visible = outsideTour || !(interior || stage === 'bed' || stage === 'dawn') || walking
  truck.update(car, rig, dt, phase)
  if (preview) {
    previewAge += dt
    camp.update(
      car,
      truck.root.position.y,
      'inside',
      timer,
      previewAge,
      phase,
      { ...rig, bed: previewBed },
      true,
    )
  } else
    camp.update(
      car,
      truck.root.position.y,
      outsideTour && ['inside', 'bed', 'dawn'].includes(stage) ? 'dusk' : stage,
      timer,
      stageAge,
      phase,
      rig,
      interior,
    )
  cameraPose(timer, interior)
  skyLight(camera, walking ? camera.position : truck.root.position, timer, phase)
  world.update(-camera.position.z)
  renderer.render(scene, camera)
  if (sound) audio.update(walking ? footSpeed : car.speed, stage, rig.fire, !home && !dialog, walking)
  el('loading')?.remove()
  if (snapshot && timer >= freeze && !home && !dialog && inspect < 0) {
    capture(snapshot, autoPic)
    snapshot = ''
  }
  if (!home && !dialog && dt > 0) {
    period += dt
    samples++
    if (samples === 48) {
      const fps = samples / period
      if (fps < 32 && renderer.getPixelRatio() > 0.68) {
        renderer.setPixelRatio(Math.max(0.65, renderer.getPixelRatio() * 0.79))
      }
      samples = period = 0
    }
  }
}
addEventListener('resize', () => {
  dirty = true
  drawUI()
})
drawUI()
requestAnimationFrame(frame)
