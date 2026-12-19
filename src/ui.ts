import {
  createElement,
  VolumeX,
  Volume2,
  BookOpen,
  Play,
  MapPin,
  Keyboard,
  Map,
  Camera,
  Footprints,
  ChevronsRight,
  X,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CarFront,
  Pause,
  Check,
  Sunrise,
  Trees,
  Tent,
  House,
  Download,
  Maximize,
  Minimize,
} from 'lucide'
const symbols = {
  VolumeX,
  Volume2,
  BookOpen,
  Play,
  MapPin,
  Keyboard,
  Map,
  Camera,
  Footprints,
  ChevronsRight,
  X,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CarFront,
  Pause,
  Check,
  Sunrise,
  Trees,
  Tent,
  House,
  Download,
  Maximize,
  Minimize,
}
type Sym = keyof typeof symbols
export const icon = (name: Sym) => createElement(symbols[name]).outerHTML
export const circle = (id: string, name: Sym, hint: string) =>
  `<button data-do="${id}" title="${hint}" aria-label="${hint}" class="circle">${icon(name)}</button>`
export const btn = (id: string, content: string, cls = 'pill') =>
  `<button data-do="${id}" class="${cls}" ${id === 'rig' ? 'aria-label="Truck"' : id === 'previous' ? 'aria-label="Previous stop"' : id === 'snap' ? 'aria-label="Take photo"' : ''}>${content}</button>`
const brand = `<div class="brand"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><circle cx="32" cy="32" r="29"/><circle cx="39" cy="21" r="6" fill="currentColor" stroke="none"/><path d="m5 39 16-18 14 17 9-10 14 13M16 46h32M25 52h14"/></svg>Cozy Camper</div>`
export const soundBtn = (on: boolean) =>
  circle('sound', on ? 'Volume2' : 'VolumeX', on ? 'Mute sound' : 'Turn on sound')
export function title(sound: boolean, resume = false, hasAlbum = false) {
  return `<div class="title">
    <div class="bar">${brand}<div class="row">${hasAlbum ? circle('journal', 'BookOpen', 'My journal') : ''}${soundBtn(sound)}${circle('help', 'Keyboard', 'Controls')}</div></div>
    <div class="cover"><div class="kicker">Trip 01</div><h1>One Night<br><i>in</i> Utah</h1>
      ${btn('start', icon('Play') + (resume ? 'Continue trip' : 'Start trip'), 'primary')}
    </div>
    ${btn(resume ? 'new' : 'help', resume ? icon('RotateCcw') + 'New trip' : icon('BookOpen') + 'How to play', 'hint')}
    <div class="location">${icon('MapPin')}Cedar Pass, Utah</div>
  </div>`
}
import { sites, road, lookout, type Point, type Site } from './land'
import { modes, lenses, power, type Rig } from './rig'
import type { Stage } from './camp'
export const instructions: Record<Stage, [string, string, string]> = {
  drive: [
    'On the trail',
    'Make camp',
    'Park anywhere in the clearing. The rear door frames your sunrise.',
  ],
  camp: [
    'Airbags lowered',
    'Raise pop-up roof',
    'The rear has settled. Use Truck to fine-tune the left and right airbags.',
  ],
  raised: [
    'Roof raised',
    'Extend six steps',
    'The rear drawer slides out below the door. Check it in Truck before unfolding the stairs.',
  ],
  stairs: [
    'Entry ready',
    'Unfold awning',
    'Swing the canopy around the passenger side and over the rear door.',
  ],
  shade: [
    'Under the awning',
    'Lower bamboo worktop',
    'Unlock the wide hatch beneath the pass-through window.',
  ],
  board: [
    'Kitchen open',
    'Open pass-through',
    'Slide the window open and bring the tomatoes and eggs out from the camper fridge.',
  ],
  produce: [
    'Ingredients ready',
    'Set up stove',
    'Take the portable stove from the driver-side storage bank.',
  ],
  prep: [
    'Skillet supper',
    'Sizzle tomatoes',
    'Warm the cast iron and add the tomatoes from the camper fridge.',
  ],
  fry: [
    'Skillet supper',
    'Crack in eggs',
    'Let the tomatoes soften. Finish with two eggs and watch the sun go down.',
  ],
  supper: [
    'Skillet supper',
    'Sit down for supper',
    'The eggs are set. Snap a photo before you take your plate outside.',
  ],
  dusk: [
    'Supper at sunset',
    'Light the fire',
    'Stay for the last light or step out to take a photograph.',
  ],
  stars: [
    'Under the stars',
    'Go inside',
    'Enjoy the fire. When you turn in, the burner will switch off.',
  ],
  inside: [
    'Inside the Fleet',
    'Extend the bed',
    'Slide out the bed platform and fit the sofa cushions into the gap.',
  ],
  bed: [
    'Lights out',
    'Sleep until dawn',
    'Eight hours will pass. Your fridge and heater use battery power overnight.',
  ],
  dawn: ['First light', 'Make coffee', 'Take in the view from bed, then head outside for coffee.'],
  coffee: [
    'Morning coffee',
    'Pour coffee',
    'Use water from the onboard tank and brew a cup on the bamboo worktop.',
  ],
  brewed: [
    'Morning at camp',
    'Finish trip',
    'Take a last walk or photograph the sunrise before you pack up.',
  ],
}
export const touchUI = () => matchMedia('(any-pointer:coarse)').matches || innerWidth < 955
export function hud(
  stage: Stage,
  sound: boolean,
  walking: boolean,
  auto: boolean,
  photo: boolean,
  near: boolean,
  site: Site,
) {
  const driving = stage === 'drive',
    movable = walking || driving
  const [tag, action, note] = instructions[stage]
  if (photo)
    return `<div class="finder"><div class="bar"><div class="pill">Photo mode</div>${circle('photo', 'X', 'Exit camera')}</div>
 <div class="shoot">${circle('out', 'Minimize', 'Zoom out')}${btn('snap', icon('Camera'), 'shutter')}${circle('in', 'Maximize', 'Zoom in')}</div></div>`
  const pad = (i: string, n: Sym) =>
    `<button class="pad" aria-label="${n}" data-hold="${i}">${icon(n)}</button>`
  const mobile = touchUI()
  const prompt = walking ? 'Back to truck' : driving && !near ? (auto ? 'Stop cruise' : 'Cruise') : action
  const id = walking ? 'walk' : driving && !near ? 'cruise' : 'act'
  const stepKey = id === 'walk' ? 'F' : id === 'cruise' ? 'Space' : 'E'
  const header = walking ? 'On foot' : driving ? sites[site].name : tag
  return `<div class="bar gamebar">
 ${btn('map', icon('Map') + `<span>${header}<small id="sub"></small></span>`, 'waypoint')}
 <div class="row">
 ${btn('rig', icon('CarFront') + '<span>Truck</span>', 'pill rigbtn')}
 ${circle('photo', 'Camera', 'Photo mode (C)')}${circle('journal', 'BookOpen', 'Trip journal (J)')}${!mobile ? soundBtn(sound) : ''}${circle('menu', 'Pause', 'Pause and settings')}
 </div></div>
 ${movable && mobile ? `<div class="pedals left">${pad('a', 'ArrowLeft')}${pad('d', 'ArrowRight')}</div><div class="pedals right">${pad('s', 'ArrowDown')}${pad('w', 'ArrowUp')}</div>` : ''}
 <div class="bottom ${mobile && movable ? 'touch' : ''}">
 ${driving && !walking && !near ? `<div class="speed"><span id="speed">0</span> MPH<span id="mode"></span></div>` : ''}
 ${!walking && (!driving || near) ? `<p class="note">${note}</p>` : ''}
 <div class="row actions">
 ${!walking && !['bed', 'inside', 'dawn'].includes(stage) ? circle('walk', 'Footprints', 'Explore on foot (F)') : ''}
 ${btn(id, (id === 'cruise' ? icon(auto ? 'Pause' : 'ChevronsRight') : '') + prompt + (!mobile ? '<kbd>' + stepKey + '</kbd>' : ''), 'primary')}
 ${driving && !walking ? circle('reset', 'RotateCcw', 'Reset to road (R)') : ''}
 </div>
 ${movable && !mobile ? `<div class="keys">WASD / arrows · ${walking ? 'Walk' : 'Drive'} &nbsp; · &nbsp; Drag to look &nbsp; · &nbsp; M Map</div>` : ''}
 </div>`
}
export function panel(tag: string, name: string, body: string, cls = '') {
  return `<div class="scrim" data-do="close"><section class="panel ${cls}" role="dialog" aria-modal="true" aria-label="${name}"><div class="panelhead"><div><div class="kicker">${tag}</div><h2>${name}</h2></div>${circle('close', 'X', 'Close')}</div>${body}</section></div>`
}
export function mapPanel(site: Site, position: Point, planning: boolean, fixed: boolean) {
  const xy = (x: number, s: number) => [195 + x * 1.01, 230 - s * 0.432]
  const line = (i: Site) =>
    Array.from({ length: Math.floor(sites[i].s / 4) + 1 }, (_, k) =>
      xy(road(4 * k, i), 4 * k).join(','),
    ).join(' ')
  const [x, y] = xy(position.x, position.s)
  const pin = (p: Point, fill: string, rad = 6) => {
    const [x, y] = xy(p.x, p.s)
    return `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" stroke="#fff6da" stroke-width="3"/>`
  }
  return panel(
    'Cedar Pass · Trip 01',
    planning ? 'Choose your camp' : 'Trail map',
    `
 <svg viewBox="0 0 390 252" class="map" aria-label="Cedar Pass roads, footpath and campsites">
 <rect width="390" height="252" fill="#efd5a7"/>
 ${Array.from({ length: 17 }, (_, k) => `<path d="M ${k * 25 - 35} -20 q 85 50 3 104 t 22 119 t -29 92" stroke="#c5875a" stroke-width=".95" opacity=".44" fill="none"/>`).join('')}
 <path fill="#80955b" d="M69 62 q-40 -58 30 -37t31 67q-57 22 -61 -30" opacity=".55"/>
 <path fill="#b74a20" opacity=".27" d="M338 0l-4 40 -21 41 19 20 -29 47 14 40 -32 64H390V0"/>
 ${([1 - site, site] as Site[]).map((i) => `<polyline points="${line(i)}" stroke="${i === site ? '#c45220' : '#987452'}" stroke-linejoin="round" stroke-width="${i === site ? 5 : 3}" fill="none"/>`).join('')}
 <path d="M109 54L91 49L77 37" stroke-width="2.5" stroke-dasharray="4 2" stroke="#42542c" fill="none"/>
 ${pin(lookout, '#496134', 4)}${sites.map((p, i) => pin(p, i === site ? '#be4e23' : '#635142')).join('')}
 <text x="27" y="25">Overlook</text><text x="15" y="74">Juniper Grove</text><text x="208" y="22">Sunrise Rim</text>
 <text x="212" y="231">Trailhead</text><text x="19" y="211" class="legend">— 4×4 road</text><text x="19" y="230" class="legend">┄ Footpath</text>
 <circle cx="${x}" cy="${y}" r="7" fill="#27647e" stroke="white" stroke-width="3"/></svg>
 <div class="choices">${sites.map((p, i) => `<button class="choice ${site === i ? 'chosen' : ''}" data-do="site${i}" aria-pressed="${site === i}" ${fixed ? 'disabled' : ''}>${icon(i ? 'Sunrise' : 'Trees')}<span><b>${p.name}</b><small>${p.type} · ${p.note}</small></span>${site === i ? icon('Check') : ''}</button>`).join('')}</div>
 ${btn('confirm', planning ? 'Hit the road' : fixed ? 'Back to camp' : 'Follow this route', 'primary full')}`,
    'atlas',
  )
}
export function rigPanel(r: Rig, phase: number, drive: boolean, tab: number) {
  const { solar, load, net } = power(r, phase, drive)
  const toggle = (key: keyof Rig, name: string, help: string, locked = false) =>
    `<button class="toggle" data-do="toggle-${key}" ${locked ? 'disabled' : ''}><span><b>${name}</b><small>${help}</small></span><strong class="${r[key] ? 'enabled' : ''}">${r[key] ? 'On' : 'Off'}</strong></button>`
  const range = (key: 'tires' | 'left' | 'right', name: string, min = 0, max = 150) =>
    `<label class="range">${name}<output id="${key}">${r[key]} psi</output><input type="range" data-range="${key}" min="${min}" max="${max}" value="${r[key]}" step="1"></label>`
  const buttons = (str: string, options: readonly string[], i: number) =>
    `<div class="segments">${options.map((n, k) => btn(str + k, n, k === i ? 'selected' : '')).join('')}</div>`
  return panel(
    'Ram 2500 Rebel · Fleet',
    'Truck controls',
    buttons('tab', ['Drive', 'Camp', 'Power', 'Tour'], tab) +
      [
        `<h3>Suspension</h3>${buttons('mode', modes, r.mode)}<small>${['Firm damping for level roads.', 'Softer damping for fast dirt tracks.', 'Slow gearing for precise wheel placement.'][r.mode]}</small>
 ${range('tires', 'Four-tire compressor', 15, 55)}
 ${toggle('locker', 'Rear locker', 'More traction in soft ground, wider turns.')}
 ${toggle('lights', 'Amber driving lamps', 'Four front lights and a wide beam.')}
 <h3>Driving camera</h3>${buttons('lens', lenses, r.view)}
 ${toggle('cab', 'Cab drawers', 'Slide out the paired rear-seat drawers while parked.', !drive)}`,
        `<h3>Rear airbags</h3>${range('left', 'Left')}${range('right', 'Right')}
 <small>Lower both sides for camp or adjust each side to level the truck.</small>
 ${toggle('trundle', 'Rear trundle', 'Available before you unfold the steps.', r.steps)}
 ${toggle('lockers', 'Side lockers', 'Open the gear and recovery compartments.')}
 ${toggle('portable', 'Portable solar · 130 W', 'Unpack the folding panel next to camp.', drive)}
 ${toggle('porch', 'Camp lights', 'Light the awning and worktop.', drive)}
 ${toggle('shower', 'Shower tent', 'Pitch the enclosure on the driver side.', drive)}
 ${r.shower ? btn('wash', 'Run shower · 2 gal', 'pill full') : ''}
 ${!drive ? '<small>Return to the trip to continue setup. Use the journal to keep your photographs.</small>' : '<small>Park at a campsite to unpack the rest of the kit.</small>'}`,
        `<div class="stats"><b>${Math.round(r.battery / 2.7)}%<small>Battery</small></b><b>${solar} W<small>Solar</small></b><b>${r.water.toFixed(1)}<small>Gallons</small></b></div>
 <small>2 × 135 Ah lithium · ${load} W load · ${net > 0 ? '+' : ''}${net} W net. The 200 W roof panel charges by day. The engine adds charge on the trail.</small>
 ${toggle('fridge', 'Fridge', 'Keep supplies cold · 33 W')}${toggle('pump', 'Water pump', 'Supply the sink and shower · 2 W')}
 ${toggle('heater', 'Diesel heater', 'Keep the cabin warm overnight · 25 W')}
 ${toggle('inverter', '2,000 W inverter', 'Power the editing station · 75 W load')}
 ${toggle('link', 'Starlink', 'Draws 44 W. Moves beside the truck at camp.')}
 <small>Energy use and driving response are simulated for this game.</small>`,
        `<h3>Take a walkaround</h3><p>Visit ten stops on the truck. Try the lights, open the storage and slide out the bed inside the Fleet.</p>${btn('tour', icon('CarFront') + 'Start walkaround', 'primary full')}`,
      ][tab] +
      btn('close', 'Back to trip', 'primary full'),
    'rigPanel',
  )
}
export function helpPanel() {
  return panel(
    'Field guide',
    'How to play',
    `<div class="guide">
 <h3>01 &nbsp; Pick your route</h3><p>Choose a campsite. Follow the twin tracks and the sign at the fork. Tap the destination to reopen your map.</p>
 <h3>02 &nbsp; Find your view</h3><p>Drive with WASD, arrow keys or the on-screen arrows. Cruise follows your selected trail. Steer to take over. Drag to look around.</p>
 <h3>03 &nbsp; Settle in</h3><p>Stop in the clearing. The back of your truck faces your morning view. Follow the orange actions to unfold the camper, cook and sleep. Open Truck to adjust gear.</p>
 <h3>04 &nbsp; Remember the night</h3><p>Tap the footprints to walk. Take photos with the camera. The journal and your place in the trip stay in this browser.</p>
 <p class="shortcuts">Space &nbsp; Cruise　 E &nbsp; Action　 F &nbsp; Walk<br>M &nbsp; Map　 C &nbsp; Camera　 J &nbsp; Journal<br>R &nbsp; Reset　 T &nbsp; Truck　 Esc &nbsp; Pause</p></div>
 ${btn('close', 'Got it', 'primary full')}`,
  )
}
