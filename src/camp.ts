import * as T from 'three'
import type { Rig } from './rig'
import { batch, box, cyl, group, pi, rock, shadow, stick, V } from './art'
import { clamp, mix, seed, smooth, type Car } from './land'
import { cream, ink, oak, trim, mint, rust, steel } from './truck'
export const phases = {
  drive: 0,
  camp: 0.35,
  raised: 0.43,
  stairs: 0.48,
  shade: 0.57,
  board: 0.64,
  produce: 0.68,
  prep: 0.72,
  fry: 0.85,
  supper: 0.94,
  dusk: 1,
  stars: 2,
  inside: 2,
  bed: 2,
  dawn: 3,
  coffee: 3,
  brewed: 3,
}
export type Stage = keyof typeof phases
export const step = Object.keys(phases) as Stage[]
export function buildCamp(scene: T.Scene) {
  const root = group(scene),
    yard = group(root),
    bed = group(root),
    kitchen = group(yard, 1.576, 0.21, 1.87)
  kitchen.scale.setScalar(0.74)
  kitchen.rotation.y = pi / 2
  const dark = '#593224',
    tan = '#edad5a',
    canvas = '#788783'
  const bulb = new T.MeshBasicMaterial({ color: '#fff5b8' })
  const shade = group(yard, 1.21, 2.77, 3.222)
  const shadePoints = [
    [0, -4.25],
    [2.48, -4.25],
    [2.48, 0],
    [1.85, 1.82],
    [0, 2.35],
    [-2.35, 2.35],
    [-2.35, 0],
  ]
  const cloth = new T.MeshLambertMaterial({ color: '#b3afa1', side: T.DoubleSide })
  for (let i = 0; i < shadePoints.length - 1; i++) {
    const [x, z] = shadePoints[i],
      [a, b] = shadePoints[i + 1]
    const g = new T.BufferGeometry().setFromPoints([V(), V(x, -0.25, z), V(a, -0.25, b)])
    g.computeVertexNormals()
    const sheet = new T.Mesh(g, cloth)
    sheet.castShadow = sheet.receiveShadow = true
    shade.add(sheet)
    stick(shade, ink, V(0, -0.042, 0), V(a, -0.296, b), 0.023)
    stick(shade, trim, V(x, -0.25, z), V(a, -0.25, b), 0.027)
    rock(shade, bulb, a, -0.314, b, 0.045, 0.04, 0.045)
  }
  batch(shade)
  const chair = group(yard, 4.49, 0, 3.3)
  chair.rotation.y = -1.03
  box(chair, canvas, 0, 0.56, 0, 0.8, 0.077, 0.76)
  box(chair, canvas, 0, 1.009, -0.43, 0.823, 0.98, 0.081, 0.034).rotation.x = -0.19
  box(chair, dark, 0, 1.41, -0.54, 0.832, 0.083, 0.09)
  for (const x of [-0.407, 0.407]) {
    for (const z of [-1, 1]) stick(chair, trim, V(x, 0, 0.42 * z), V(x, 0.802, -z * 0.32), 0.029)
    stick(chair, trim, V(x, 0.33, -0.31), V(x, 1.5, -0.543), 0.027)
    box(chair, oak, x, 0.832, 0, 0.11, 0.052, 0.85)
  }
  batch(chair)
  shadow(yard, 4.53, 0.085, 3.3, 1.86, 1.85)
  const fire = group(yard, 3.42, 0.09, 5.46)
  shadow(fire, 0, 0.012, 0, 2.63, 2.58, 0.76)
  box(fire, trim, 0, 0.124, 0, 0.648, 0.308, 0.48, 0.053)
  for (const k of [-1, 1]) {
    box(fire, ink, 0, 0.151, 0.249 * k, 0.593, 0.137, 0.019)
    for (const x of [-0.28, 0.28]) cyl(fire, steel, x, 0.051, 0.19 * k, 0.023, 0.338)
  }
  for (let k = -4; k <= 4; k++) box(fire, trim, k * 0.063, 0.294, 0, 0.028, 0.02, 0.39)
  batch(fire)
  const blaze = new T.ConeGeometry(1, 1, 7)
  const flames = Array.from({ length: 24 }, (_, k) => {
    const a = k * 2.387,
      f = new T.Mesh(
        blaze,
        new T.MeshBasicMaterial({
          color: ['#ff8a1c', '#ffb234', '#fff38d', '#ff5411'][k % 4],
          transparent: true,
          opacity: 0.86,
          depthWrite: false,
        }),
      )
    f.position.set(0.238 * Math.cos(a), 0.311, 0.164 * Math.sin(a))
    f.scale.set(0.079, 0.291, 0.071)
    fire.add(f)
    f.castShadow = false
    return f
  })
  const glow = new T.PointLight('#ff7222', 7, 9)
  fire.add(glow)
  glow.position.y = 0.81
  const stripLight = new T.PointLight('#ffae52', 4.6, 7)
  stripLight.position.set(3, 2, 0.8)
  yard.add(stripLight)
  // Fold-out camp kitchen.
  const solar = group(yard, -3.8, 0.416, 2)
  solar.rotation.z = 0.5
  for (let k = 0; k < 3; k++) {
    box(solar, '#182b3e', 0, 0, k * 0.51, 1.162, 0.061, 0.49)
    for (let i = 0; i < 8; i++)
      box(solar, '#596b7a', i * 0.14 - 0.49, 0.032, k * 0.51, 0.004, 0.014, 0.472)
  }
  batch(solar)
  const tent = group(yard, -4.25, 0, -2)
  box(tent, '#454341', 0, 1, 0, 1.282, 2, 1.28, 0.063)
  box(tent, ink, 0, 1.072, 0.65, 1.062, 1.79, 0.021)
  box(tent, '#565552', 0, 1.021, 0.678, 0.981, 1.671, 0.025)
  for (const x of [-0.6, 0.6])
    for (const z of [-0.6, 0.6]) stick(tent, trim, V(x, 1.986, z), V(0, 2.352, 0), 0.026)
  cyl(tent, cream, 1, 0.28, 0, 0.219, 0.552)
  box(tent, steel, 0.682, 1.41, 0, 0.19, 0.61, 0.412)
  batch(tent)
  box(kitchen, mint, 0, 1.115, 0, 0.965, 0.155, 0.741, 0.045)
  box(kitchen, ink, 0, 1.187, 0, 0.895, 0.045, 0.68, 0.017)
  for (const x of [-0.303, 0.303]) cyl(kitchen, steel, x, 1.116, 0.372, 0.049, 0.056, 16, 'z')
  const produce = group(yard)
  produce.rotation.y = pi / 2
  produce.scale.setScalar(0.74)
  box(produce, tan, 0.735, 1.071, 0, 0.459, 0.056, 0.62, 0.028)
  for (const [x, z] of [
    [0.67, 0.15],
    [0.84, 0.045],
    [0.635, 0.005],
  ]) {
    rock(produce, '#ef4422', x, 1.183, z, 0.087, 0.082, 0.087, true)
    rock(produce, '#507434', x, 1.258, z, 0.047, 0.014, 0.032)
  }
  for (const x of [0.659, 0.823]) rock(produce, '#fff4d6', x, 1.17, -0.161, 0.074, 0.071, 0.056, true)
  batch(produce)
  // Lantern at the far end of the bench.
  cyl(kitchen, ink, -0.794, 1.087, -0.22, 0.123, 0.088)
  cyl(kitchen, bulb, -0.794, 1.234, -0.22, 0.091, 0.21)
  cyl(kitchen, trim, -0.794, 1.369, -0.22, 0.122, 0.068)
  for (const x of [-0.9, -0.69]) cyl(kitchen, ink, x, 1.23, -0.22, 0.012, 0.24)
  const lantern = new T.PointLight('#ffba6a', 1.6, 3.8)
  lantern.position.set(-0.67, 1.57, -0.24)
  kitchen.add(lantern)
  batch(kitchen)
  const skillet = group(kitchen, 0, 1.216, 0)
  cyl(skillet, ink, 0, 0.042, 0, 0.334, 0.092, 40)
  cyl(skillet, '#48372a', 0, 0.091, 0, 0.31, 0.01, 40)
  box(skillet, ink, -0.486, 0.048, 0.107, 0.443, 0.055, 0.094, 0.023).rotation.y = 0.214
  const ingredients = group(skillet)
  for (let k = 0; k < 32; k++) {
    const a = k * 2.4,
      r = 0.262 * Math.sqrt(k / 32),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r
    rock(
      ingredients,
      k % 4 === 0 ? '#f5ab28' : k % 5 === 0 ? '#e43417' : '#ef5832',
      x,
      0.124,
      z,
      0.052,
      0.044,
      0.051,
      true,
    )
    if (k % 3 === 0) rock(ingredients, '#639727', x, 0.158, z, 0.046, 0.009, 0.025).rotation.y = a
  }
  batch(skillet)
  batch(ingredients)
  const eggs = group(skillet)
  for (const x of [-0.125, 0.111]) {
    rock(eggs, '#fff3c4', x, 0.157, -x * 0.39, 0.157, 0.027, 0.167, true)
    rock(eggs, '#ffad00', x, 0.187, -x * 0.39, 0.066, 0.036, 0.068, true)
  }
  batch(eggs)
  const cup = group(kitchen, 0, 1.213, 0)
  cyl(cup, cream, 0, 0.123, 0, 0.147, 0.253, 32)
  cyl(cup, mint, 0, 0.24, 0, 0.153, 0.026, 32)
  const liquid = cyl(
    cup,
    new T.MeshLambertMaterial({ color: '#623921', emissive: 0x100600 }),
    0,
    0.255,
    0,
    0.137,
    0.007,
    32,
  )
  cyl(cup, mint, 0, 0.025, 0, 0.15, 0.041, 32)
  for (const y of [0.05, 0.19]) box(cup, cream, 0.187, y, 0, 0.13, 0.03, 0.03)
  box(cup, cream, 0.24, 0.121, 0, 0.031, 0.157, 0.031)
  batch(cup)
  const kettle = group(kitchen, 0.54, 1.357, 0.06)
  cyl(kettle, trim, 0, 0.015, 0, 0.153, 0.232, 24)
  cyl(kettle, ink, 0, 0.158, 0, 0.135, 0.05, 24)
  cyl(kettle, oak, 0, 0.211, 0, 0.039, 0.085)
  stick(kettle, trim, V(-0.092, 0, 0), V(-0.273, 0.172, 0), 0.033)
  stick(kettle, oak, V(0.108, 0.12, 0), V(0.223, 0.103, 0), 0.028)
  stick(kettle, oak, V(0.22, 0.115, 0), V(0.205, -0.069, 0), 0.028)
  batch(kettle)
  const stream = cyl(kitchen, '#66351a', 0, 1.603, 0, 0.012, 0.316)
  const steam = Array.from({ length: 14 }, () =>
    rock(
      kitchen,
      new T.MeshBasicMaterial({ color: '#ffefd3', transparent: true, opacity: 0.18, depthWrite: false }),
      0,
      0,
      0,
      0.043,
      0.067,
      0.054,
    ),
  )
  // Insulated pod. The aperture is aligned with the actual rear axle.
  box(bed, dark, 0, 1.052, 1.5, 2.49, 0.151, 3.46)
  box(bed, '#b47749', 0, 2.87, 1.52, 2.36, 0.092, 2.85)
  for (const x of [-1, 1]) {
    box(bed, '#875235', x * 1.14, 1.94, 1.46, 0.15, 1.92, 2.73)
    box(bed, oak, x, 1.956, 2.673, 0.23, 1.931, 0.214, 0.038)
    box(bed, dark, x * 0.9, 1.936, 2.645, 0.051, 1.544, 0.136, 0.021)
    for (let i = 0; i < 5; i++)
      cyl(bed, i % 2 ? '#557368' : '#678479', x * (0.86 + i * 0.068), 1.962, 2.414, 0.072, 1.7, 8)
    box(bed, tan, x * 0.99, 1.79, 2.36, 0.308, 0.118, 0.13, 0.02)
  }
  box(bed, dark, 0, 2.68, 2.665, 2.25, 0.329, 0.21)
  box(bed, cream, 0, 1.26, 1.56, 2.224, 0.271, 2.207, 0.109)
  box(bed, '#aa4029', 0, 1.392, 1.36, 1.85, 0.143, 1.63, 0.07)
  for (const z of [1.3, 1.41, 1.59, 1.76, 1.83, 1.9, 1.971])
    box(bed, z > 1.82 ? mint : tan, 0, 1.467, z, 1.78, 0.03, 0.043)
  for (const x of [-1, 1]) {
    rock(bed, '#375558', x * 0.21, 1.467, 1.451, 0.183, 0.164, 0.6, true)
    rock(bed, '#ddd2af', x * 0.215, 1.601, 1.97, 0.125, 0.222, 0.111, true).rotation.z = -x * 0.179
    rock(bed, '#a04a2d', x * 0.23, 1.759, 1.962, 0.119, 0.082, 0.109, true)
    cyl(bed, '#ad4827', x * 0.215, 1.523, 1.947, 0.122, 0.046)
  }
  const blind = box(root, '#40362b', 0, 1.951, 2.624, 2.112, 1.721, 0.09)
  const room = group(root),
    sofa = group(room)
  box(room, '#625441', 0, 2.748, -1.012, 2.23, 1.852, 0.094)
  box(room, '#322e2e', 0, 1.787, 0.506, 2.18, 1.111, 0.13)
  for (const x of [-0.51, 0.51]) {
    box(room, '#4d4540', x, 1.806, 0.582, 0.965, 0.935, 0.038, 0.018)
    box(room, steel, x, 2.122, 0.609, 0.34, 0.028, 0.02)
  }
  box(room, '#54422b', -0.736, 2.377, 2.422, 0.285, 0.041, 0.569, 0.018)
  box(room, steel, -0.746, 2.404, 2.371, 0.049, 0.012, 0.236)
  box(room, '#653820', -0.747, 2.414, 2.547, 0.041, 0.037, 0.155, 0.01)
  cyl(room, cream, -0.985, 2.433, 2.005, 0.066, 0.162)
  cyl(room, bulb, -0.985, 2.532, 2.005, 0.012, 0.051)
  const monitor = box(
    room,
    new T.MeshBasicMaterial({ color: '#55979b' }),
    -0.451,
    1.913,
    2.469,
    0.042,
    0.211,
    0.336,
  )
  for (let k = 0; k < 5; k++) box(room, '#d1b891', -0.423, 1.967, 2.38 + 0.036 * k, 0.01, 0.066, 0.019)

  // Facing aft, the birch galley is on the right of the image (driver side).
  box(room, '#916943', 0, 1.23, 1.018, 2.28, 0.061, 4.35)
  box(room, '#d4b995', 0, 3.62, 1.01, 2.35, 0.071, 4.356)
  for (const k of [-1, 1]) {
    box(room, '#423e3a', k * 1.12, 2.108, 1.28, 0.082, 1.752, 3.87)
    box(room, '#766e60', k * 1.12, 3.19, 1.014, 0.082, 0.84, 4.38)
    box(room, bulb, k * 0.841, 3.563, 1.094, 0.033, 0.048, 1.58)
    for (const z of [-0.29, 1.067, 2.269]) {
      box(room, ink, k * 1.08, 3.164, z, 0.034, 0.541, 1.032)
      box(room, '#5c6870', k * 1.056, 3.182, z, 0.019, 0.424, 0.936)
    }
    for (const z of [0.29, 2.012]) {
      box(room, '#caba9e', 0, 3.572, z, 0.514, 0.044, 0.514)
      cyl(room, '#766856', 0, 3.534, z, 0.218, 0.038, 20)
      for (let j = 0; j < 6; j++)
        box(room, steel, 0, 3.505, z, 0.39, 0.022, 0.014).rotation.y = (j * pi) / 6
    }
  }
  box(room, trim, 0, 2.374, 3.185, 2.23, 2.5, 0.108)
  box(room, '#c1ae90', 0.101, 2.108, 3.119, 0.833, 1.647, 0.071)
  box(room, ink, 0.101, 2.339, 3.054, 0.631, 0.883, 0.091)
  box(room, '#c0894d', 0.101, 2.335, 2.998, 0.574, 0.796, 0.037)
  box(room, ink, 0.101, 2.338, 2.966, 0.606, 0.027, 0.031)
  box(room, ink, -0.792, 1.784, 1.888, 0.605, 1.037, 2.363)
  box(room, '#dfb87d', -0.792, 2.306, 1.888, 0.677, 0.095, 2.363)
  box(room, trim, -0.791, 2.353, 1.515, 0.451, 0.024, 0.604)
  box(room, ink, -0.791, 2.366, 1.515, 0.382, 0.016, 0.543)
  stick(room, steel, V(-0.982, 2.352, 1.594), V(-0.982, 2.639, 1.594), 0.024)
  stick(room, steel, V(-0.982, 2.639, 1.594), V(-0.752, 2.639, 1.594), 0.024)
  box(room, '#36373a', -0.479, 1.82, 2.598, 0.027, 0.775, 0.639)
  box(room, steel, -0.452, 2.143, 2.598, 0.032, 0.036, 0.538)
  for (let i = 0; i < 3; i++) box(room, steel, -0.479, 1.53 + 0.29 * i, 1.511, 0.04, 0.032, 0.51)
  box(room, trim, 0.824, 1.499, 1.715, 0.541, 0.403, 2.05)
  box(sofa, '#556362', 0.789, 1.772, 1.734, 0.642, 0.17, 2.073, 0.073)
  box(sofa, '#495052', 1.006, 2.136, 1.734, 0.17, 0.651, 2.073, 0.064)
  box(room, ink, 0.959, 2.51, 1.821, 0.046, 0.526, 1.667)
  box(room, '#314560', 0.918, 2.51, 1.821, 0.024, 0.426, 1.586)
  box(room, tan, 0, 2.366, -0.197, 2.183, 0.097, 1.526)
  box(room, '#cdc0a5', 0, 2.485, -0.197, 2.172, 0.171, 1.519, 0.079)
  box(room, '#897b5f', 0, 2.586, -0.066, 2.043, 0.196, 1.259, 0.088)
  for (const x of [-0.51, 0.51]) box(room, cream, x, 2.781, -0.741, 0.842, 0.282, 0.472, 0.119)
  const extension = group(room)
  box(extension, '#c5b695', 0, 2.504, 1.017, 2.124, 0.202, 0.988, 0.077)
  box(extension, '#737961', 0, 2.608, 1.012, 2.067, 0.125, 0.973, 0.062)
  batch(extension)
  batch(sofa)
  batch(room)
  const cabin = new T.PointLight('#ffc48c', 2.24, 3.8)
  room.add(cabin)
  cabin.position.set(0, 3.034, 1.54)
  batch(bed)
  batch(yard)
  function update(
    car: Car,
    y: number,
    stage: Stage,
    t: number,
    age: number,
    phase: number,
    r: Rig,
    interior: boolean,
  ) {
    root.visible = stage !== 'drive'
    if (!root.visible) return
    root.position.set(car.x, y, -car.s)
    root.rotation.y = -car.yaw
    monitor.visible = r.inverter
    room.visible = interior
    sofa.visible = !r.bed
    extension.visible = r.bed
    extension.scale.z = r.bed ? smooth(0, 0.95, age) : 1
    extension.position.z = 0.534 * (1 - extension.scale.z)
    bed.visible = !interior && (stage === 'bed' || stage === 'dawn')
    yard.visible = !bed.visible && !interior
    solar.visible = r.portable
    tent.visible = r.shower
    shade.visible = r.awning
    shade.scale.x = stage === 'shade' ? Math.max(0.01, smooth(0, 0.9, age)) : 1
    chair.visible = fire.visible = r.awning
    stripLight.intensity = r.porch ? 5 : 0.04
    kitchen.visible =
      r.board && ['prep', 'fry', 'supper', 'dusk', 'stars', 'coffee', 'brewed'].includes(stage)
    kitchen.position.y = 0.518 - (50 - (r.left + r.right) * 0.5) * 0.00293 + (r.right - r.left) * 0.00128
    produce.visible = stage === 'produce' || stage === 'prep' || stage === 'fry'
    const travel = stage === 'produce' ? smooth(0.32, 1, age) : 1
    const lower = stage === 'produce' ? smooth(0.86, 1.56, age) : 1
    produce.position.set(
      mix(0.88, kitchen.position.x, travel),
      kitchen.position.y + (1 - lower) * 0.94,
      kitchen.position.z,
    )
    lantern.intensity = r.porch ? 1.8 : 0.68
    blind.visible = bed.visible
    blind.position.y = 1.951 + (stage === 'dawn' ? smooth(0.03, 1.65, age) * 1.62 : 0)
    const coffee = stage === 'coffee' || stage === 'brewed'
    const boiling = stage === 'brewed' && age < 3
    cup.visible = kettle.visible = coffee
    skillet.visible = !coffee
    ingredients.visible = stage !== 'prep' && stage !== 'camp'
    eggs.visible = stage === 'supper' || stage === 'dusk' || stage === 'stars'
    const pour = stage === 'brewed' ? smooth(0, 0.7, age) - smooth(2.6, 3.5, age) : 0
    kettle.position.set(0.574 - 0.251 * pour, 1.199 + 0.566 * pour, 0.061 - 0.061 * pour)
    kettle.rotation.z = pour * 0.615
    stream.visible = pour > 0.987
    liquid.visible = stage === 'brewed' && age > 0.62
    for (const [i, f] of flames.entries()) {
      f.visible = r.fire
      const z = Math.sin(t * 8.54 + i * 7.4)
      f.scale.y = 0.243 + 0.126 * z + 0.051 * Math.sin(i * 5 + t * 12)
      f.position.y = 0.281 + f.scale.y * 0.5
      f.rotation.z = 0.29 * Math.cos(i + t * 5)
    }
    glow.intensity =
      +r.fire * (4.6 + Math.sin(t * 17) * 0.77 + Math.cos(t * 11)) * clamp(phase * 1.22, 0.5, 1)
    for (const [k, m] of steam.entries()) {
      const a = (k / 14 + t * 0.43) % 1
      m.visible =
        stage === 'fry' ||
        stage === 'supper' ||
        stage === 'dusk' ||
        (stage === 'brewed' && (!boiling || age > 1))
      const w = coffee ? 0.082 : 0.25
      m.position.set(
        w * Math.cos(4.2 * k) + 0.065 * Math.sin(9 * a + k) + a * 0.07,
        1.41 + a * 0.582,
        w * Math.sin(k * 4.2),
      )
      ;(m.material as T.MeshBasicMaterial).opacity = 0.21 * Math.sin(a * pi)
      m.scale.x = m.scale.z = mix(0.021, 0.065, a)
      m.castShadow = false
    }
  }
  return { root, update }
}
