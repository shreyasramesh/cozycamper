import { air, type Rig } from './rig'
import * as T from 'three'
import { add, batch, box, cyl, group, label, pi, rock, shadow, stick, V } from './art'
import { elevation, mix, point, suspension, type Car } from './land'
export const ink = '#21222c',
  trim = '#393e40',
  cream = '#fff1c9',
  mint = '#238782',
  glass = '#253e49',
  steel = '#b1a892',
  oak = '#b96b34',
  rust = '#cf4721'
const tire = new T.TorusGeometry(0.355, 0.146, 8, 22)
function wheel(r: T.Group, x: number, y: number, z: number, spare = false) {
  const g = group(r, x, y, z)
  add(g, tire, ink)
  for (let k = 0; k < 24; k++) {
    const a = (k / 12) * pi
    box(g, '#27272e', 0.471 * Math.sin(a), 0.471 * Math.cos(a), 0, 0.102, 0.065, 0.33).rotation.z = -a
  }
  cyl(g, ink, 0, 0, 0, 0.339, 0.24, 20, 'z')
  cyl(g, '#343438', 0, 0, 0.098, 0.26, 0.107, 20, 'z')
  cyl(g, '#545050', 0, 0, 0.143, 0.207, 0.045, 16, 'z')
  cyl(g, ink, 0, 0, 0.178, 0.11, 0.055, 12, 'z')
  for (let k = 0; k < 6; k++)
    cyl(
      g,
      ink,
      0.154 * Math.sin((k * pi) / 3),
      0.154 * Math.cos((k * pi) / 3),
      0.17,
      0.039,
      0.016,
      8,
      'z',
    )
  batch(g)
  if (!spare) g.rotation.y = (Math.sign(x) * pi) / 2
  return g
}
export function buildTruck(scene: T.Scene) {
  const root = group(scene),
    body = group(root)
  const rearLamp = new T.MeshLambertMaterial({
    color: '#982817',
    emissive: '#ee2806',
    emissiveIntensity: 0.34,
  })
  const light = new T.MeshLambertMaterial({ color: cream, emissive: '#ffb459', emissiveIntensity: 0.24 })
  shadow(root, 0, 0.118, 0, 4, 7.6, 0.84)
  const white = '#faf9f5',
    metal = '#44454a',
    graphite = '#32343a',
    black = '#16161b',
    alum = '#b7b6ae'
  const wheels: { g: T.Group; a: number; k: number }[] = []
  const orange = new T.MeshLambertMaterial({ color: '#e5811a', emissive: '#ff9d13' })
  box(body, ink, 0, 0.637, 0, 1.84, 0.39, 5.79)
  box(body, white, 0, 1.13, -1.383, 2.12, 0.739, 3.72, 0.124)
  box(body, ink, 0, 0.719, -1.37, 2.146, 0.244, 3.77, 0.047)
  box(body, white, 0, 1.468, -2.52, 2.091, 0.301, 1.43, 0.147)
  box(body, white, 0, 1.644, -2.53, 1.353, 0.089, 1.07, 0.044)
  box(body, white, 0, 1.823, -0.577, 2.012, 0.907, 2.067, 0.116)
  box(body, glass, 0, 1.872, -1.765, 1.904, 0.844, 0.165, 0.075).rotation.x = -0.506
  for (const k of [-1, 1])
    stick(body, white, V(k * 0.947, 1.486, -1.995), V(k * 0.926, 2.233, -1.563), 0.065)
  box(body, white, 0, 2.262, -0.56, 2.045, 0.116, 2.046, 0.057)
  box(body, ink, 0, 1.253, -3.231, 1.471, 0.702, 0.128, 0.061)
  for (let i = -8; i <= 8; i++) box(body, metal, i * 0.076, 1.294, -3.299, 0.036, 0.552, 0.04)
  label(body, 'R A M', 0, 1.329, -3.324, 0.794, 0.247, '#898a83', '#252429', 95).rotation.y = pi
  box(body, trim, 0, 0.804, -3.281, 2.187, 0.217, 0.193, 0.07)
  box(body, ink, 0, 0.952, -3.441, 1.25, 0.075, 0.097)
  box(body, alum, 0, 0.802, -3.41, 0.484, 0.068, 0.036)
  box(body, rust, 0, 0.792, -3.44, 0.117, 0.123, 0.09)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.29
    cyl(body, ink, x, 1.069, -3.411, 0.132, 0.156, 16, 'z')
    cyl(body, orange, x, 1.069, -3.488, 0.105, 0.018, 16, 'z')
    for (let j = 0; j < 6; j++)
      cyl(
        body,
        '#9e491d',
        x + 0.074 * Math.cos((j * pi) / 3),
        1.069 + 0.074 * Math.sin((j * pi) / 3),
        -3.501,
        0.022,
        0.014,
        6,
        'z',
      )
  }
  // Rack, Roam case and detachably mounted satellite terminal.
  box(body, ink, 0, 2.359, -0.608, 1.945, 0.132, 1.97, 0.041)
  box(body, graphite, 0.15, 2.51, -1.36, 1.56, 0.198, 0.533, 0.046)
  for (const x of [-0.42, 0.69]) box(body, ink, x, 2.52, -1.36, 0.053, 0.204, 0.555)
  const dish = group(body)
  box(dish, trim, 0, 0, 0, 0.619, 0.061, 0.434)
  box(dish, white, 0, 0.037, 0, 0.584, 0.017, 0.412)
  batch(dish)
  for (let k = -2; k <= 2; k++) box(body, orange, k * 0.272, 2.284, -1.612, 0.103, 0.049, 0.048)
  // Black Fleet shell on the removable tray.
  box(body, graphite, 0, 1.979, 1.843, 2.255, 1.67, 2.756, 0.044)
  box(body, graphite, 0, 2.737, -0.269, 2.254, 0.203, 1.594, 0.037)
  box(body, ink, 0, 1.109, 1.84, 2.392, 0.206, 2.842)
  box(body, ink, 0, 0.854, 3.159, 2.221, 0.27, 0.213, 0.035)
  box(body, black, 0, 0.569, 3.171, 0.235, 0.157, 0.312)
  label(body, 'UTAH  01', 0, 0.834, 3.273, 0.474, 0.138, '#571d13', '#ffbd65')
  const soft = group(body, 0, 2.794, 0),
    roof = group(body)
  box(soft, '#eae3d7', 0, 0.448, 1.07, 2.185, 0.89, 4.186)
  for (const z of [-1.045, 3.18])
    for (const k of [-1, 1]) stick(soft, trim, V(0.48 * k, 0, z), V(1.036 * k, 0.883, z), 0.014)
  box(roof, black, 0, 2.862, 1.073, 2.344, 0.099, 4.426, 0.043)
  box(roof, alum, 0, 2.915, 1.073, 2.352, 0.038, 4.435, 0.018)
  box(roof, '#202839', 0, 2.957, 0.475, 1.802, 0.052, 2.167)
  for (let k = -3; k <= 3; k++) box(roof, '#637081', k * 0.252, 2.987, 0.475, 0.013, 0.008, 2.17)
  for (let k = -4; k <= 4; k++) box(roof, '#637081', 0, 2.987, 0.475 + k * 0.267, 1.796, 0.008, 0.015)
  box(roof, cream, 0, 2.958, 2.48, 0.554, 0.139, 0.578, 0.067)
  box(body, black, 1.177, 2.709, 1.091, 0.179, 0.196, 4.306, 0.068)
  // Side hatches share a hinge at the tray edge. Passenger-side centre opens as a worktop.
  const lids: { g: T.Group; k: number; j: number }[] = []
  const drawers: T.Group[] = []
  for (const k of [-1, 1]) {
    const x = (v: number) => v * k
    for (const a of [-1, 1]) {
      const z = a * 1.88
      wheels.push({ g: wheel(root, x(0.994), 0.522, z), a, k })
      box(body, ink, x(0.995), 1.061, z, 0.338, 0.147, 0.877, 0.042)
      for (const l of [-1, 1]) {
        box(body, ink, x(0.996), 0.918, z + l * 0.583, 0.333, 0.149, 0.527, 0.036).rotation.x = l * 0.71
        box(body, ink, x(0.996), 0.689, z + l * 0.729, 0.325, 0.143, 0.283, 0.037).rotation.x = l * 1.39
      }
    }
    for (const z of [-1.099, -0.049]) {
      box(body, ink, x(1.014), 1.871, z, 0.045, 0.673, 0.975, 0.021)
      box(body, glass, x(1.039), 1.875, z, 0.017, 0.596, 0.888)
      box(body, '#485766', x(1.052), 2.056, z, 0.012, 0.206, 0.889)
      box(body, black, x(1.079), 1.436, z + 0.322, 0.049, 0.062, 0.21)
      box(body, '#c6c6c4', x(1.062), 1.185, z + 0.493, 0.009, 0.658, 0.012)
    }
    box(body, trim, x(1.046), 0.57, -0.576, 0.235, 0.082, 2.041)
    box(body, trim, x(1.169), 1.61, -1.601, 0.381, 0.067, 0.084)
    box(body, ink, x(1.325), 1.758, -1.61, 0.18, 0.321, 0.188, 0.05)
    box(body, orange, x(1.425), 1.798, -1.628, 0.012, 0.029, 0.142)
    box(body, ink, x(0.888), 1.254, -3.221, 0.401, 0.342, 0.112, 0.045)
    for (const y of [1.193, 1.321]) box(body, light, x(0.882), y, -3.281, 0.347, 0.031, 0.016)
    box(body, ink, x(0.952), 0.849, 2.814, 0.451, 0.488, 0.865, 0.075)
    box(body, metal, x(1.166), 0.846, 2.863, 0.04, 0.374, 0.653)
    box(body, steel, x(1.195), 0.849, 2.837, 0.016, 0.053, 0.125)
    box(body, ink, x(0.959), 0.85, 0.756, 0.423, 0.535, 0.594)
    box(body, metal, x(1.158), 0.861, 0.766, 0.043, 0.433, 0.48)
    box(body, ink, x(0.96), 0.708, 2.407, 0.388, 0.514, 0.059)
    box(body, metal, x(0.969), 1.573, 3.251, 0.367, 0.716, 0.074)
    box(body, rearLamp, x(0.918), 1.011, 3.275, 0.45, 0.114, 0.043)
    box(body, alum, x(0.934), 0.992, 3.301, 0.32, 0.029, 0.015)
    box(body, alum, x(1.107), 2.39, 3.22, 0.037, 0.839, 0.04)
    for (const y of [1.332, 1.696, 2.269, 2.67]) box(body, alum, x(0.968), y, 3.301, 0.058, 0.068, 0.036)
    for (const z of [0.31, 1.94]) {
      box(soft, graphite, x(1.102), 0.526, z, 0.02, 0.457, 0.853)
      box(soft, glass, x(1.115), 0.526, z, 0.008, 0.392, 0.79)
    }
    for (const [j, z] of [0.79, 1.886, 2.934].entries()) {
      const w = [0.544, 1.583, 0.451][j]
      const lid = group(body, x(1.213), 1.228, z)
      lids.push({ g: lid, k, j })
      box(body, black, x(1.136), 1.558, z, 0.049, 0.694, w)
      box(lid, graphite, 0, 0.346, 0, 0.074, 0.682, w, 0.032)
      box(lid, black, x(0.041), 0.524, 0, 0.031, 0.09, 0.159)
      box(lid, alum, x(0.062), 0.534, 0, 0.011, 0.022, 0.114)
      for (const l of [-1, 1])
        for (const y of [0.061, 0.637]) cyl(lid, steel, 0, y, (w * 0.5 - 0.05) * l, 0.014, 0.084, 6, 'x')
      if (j === 1 && k === 1) box(lid, '#e3ae67', -0.049, 0.342, 0, 0.054, 0.628, 1.509, 0.024)
      for (let i = 0; i < (j === 1 ? 3 : 1); i++) {
        const zz = z + (j === 1 ? i - 1 : 0) * 0.507
        box(body, [oak, '#53595b', '#a08c76'][i], x(1.17), 1.536, zz, 0.037, 0.417, 0.394, 0.017)
        box(body, black, x(1.192), 1.55, zz, 0.015, 0.355, 0.047)
      }
      batch(lid)
    }
    const drawer = group(body, 0, 1.1, 0.021)
    drawers.push(drawer)
    box(drawer, metal, x(0.973), 0, 0, 0.796, 0.238, 0.816)
    box(drawer, black, x(1.391), 0, 0, 0.062, 0.256, 0.824)
    box(drawer, steel, x(1.423), 0.023, 0, 0.023, 0.053, 0.159)
    box(drawer, k === 1 ? '#537681' : oak, x(0.979), 0.15, 0, 0.534, 0.093, 0.588)
    batch(drawer)
  }
  // Snorkel and traction boards
  cyl(body, ink, 1.083, 1.645, -1.976, 0.116, 0.304)
  stick(body, ink, V(1.083, 1.716, -1.976), V(1.043, 2.376, -1.619), 0.083)
  box(body, ink, 1.046, 2.413, -1.683, 0.19, 0.181, 0.29, 0.056)
  box(body, black, -1.177, 2.389, 1.488, 0.125, 0.422, 1.383, 0.053)
  for (let j = 0; j < 12; j++) box(body, trim, -1.247, 2.385, 0.923 + j * 0.102, 0.05, 0.316, 0.037)
  box(body, rust, -1.278, 2.385, 1.5, 0.027, 0.429, 0.04)
  for (let i = 0; i < 3; i++) cyl(body, alum, -1.15, 2.288, 2.42 + i * 0.149, 0.046, 0.087, 10, 'x')
  box(body, ink, 1.144, 2.306, 1.871, 0.062, 0.67, 1.754, 0.026)
  // The front pane slides over the fixed rear pane to serve the worktop.
  const pane = group(body, 0, 0, 1.469)
  for (const [node, x, z] of [
    [pane, 1.234, 0],
    [body, 1.184, 2.271],
  ] as const) {
    box(node, glass, x, 2.304, z, 0.029, 0.56, 0.781)
    box(node, '#4e6470', x + 0.022, 2.47, z, 0.013, 0.202, 0.781)
    box(node, ink, x + 0.028, 2.304, z - 0.385, 0.023, 0.561, 0.035)
  }
  box(pane, metal, 1.267, 2.289, -0.318, 0.019, 0.117, 0.031)
  batch(pane)
  box(body, '#694839', 1.182, 2.304, 1.469, 0.01, 0.539, 0.754)
  box(body, '#dfa65d', 1.194, 2.051, 1.469, 0.03, 0.045, 0.769)
  box(body, trim, 1.193, 2.338, 1.63, 0.024, 0.281, 0.37)
  box(body, '#ffcc7e', 1.21, 2.438, 1.63, 0.01, 0.068, 0.301)
  cyl(body, cream, 1.19, 2.16, 1.242, 0.028, 0.168)
  cyl(body, alum, 1.19, 2.25, 1.242, 0.031, 0.018)
  // Rear entry, service hatch and recovery trundle
  box(body, alum, 0.109, 2.036, 3.247, 0.837, 1.437, 0.051, 0.024)
  box(body, black, 0.109, 2.046, 3.284, 0.769, 1.377, 0.032)
  box(body, alum, -0.583, 1.689, 3.249, 0.426, 0.617, 0.057, 0.027)
  box(body, metal, -0.583, 1.689, 3.283, 0.351, 0.544, 0.039, 0.017)
  box(body, orange, 0.742, 2.485, 3.257, 0.171, 0.079, 0.041)
  const door = group(body, -0.267, 2.044, 3.31)
  box(door, alum, 0.373, 0, 0, 0.742, 1.361, 0.059, 0.026)
  box(door, black, 0.356, 0.178, 0.031, 0.492, 0.756, 0.031)
  box(door, glass, 0.356, 0.178, 0.052, 0.45, 0.713, 0.019)
  box(door, '#526373', 0.356, 0.335, 0.065, 0.451, 0.284, 0.01)
  box(door, ink, 0.356, 0.156, 0.07, 0.462, 0.024, 0.029)
  cyl(door, alum, 0.665, 0.041, 0.035, 0.039, 0.044, 12, 'z')
  box(door, ink, 0.361, 0.142, -0.047, 0.605, 0.86, 0.027)
  box(door, '#5b6464', 0.361, 0.142, -0.069, 0.566, 0.82, 0.013)
  box(door, trim, 0.374, 0.057, -0.082, 0.701, 0.041, 0.024)
  box(door, metal, 0.365, -0.495, -0.038, 0.615, 0.25, 0.018)
  const trunk = group(body, 0, 1.042, 3.301)
  box(trunk, black, 0, 0, 0, 1.217, 0.223, 0.129)
  box(trunk, trim, 0, 0, 0.064, 0.422, 0.062, 0.05)
  box(trunk, metal, 0, -0.079, -0.939, 1.197, 0.05, 1.85)
  for (const k of [-1, 1]) box(trunk, trim, 0.568 * k, 0, -0.94, 0.056, 0.189, 1.87)
  for (let i = 0; i < 4; i++)
    box(
      trunk,
      [steel, ink, '#b74a2f', '#79664a'][i],
      0,
      0.017,
      -0.301 - i * 0.438,
      0.981,
      0.131,
      0.395,
      0.048,
    )
  const steps = group(body, 0.112, 1.316, 3.374)
  for (let i = 0; i < 6; i++) {
    box(steps, alum, 0, -0.201 * i, 0.12 + 0.239 * i, 0.676, 0.038, 0.214)
    box(steps, trim, 0, 0.024 - 0.201 * i, 0.12 + 0.239 * i, 0.634, 0.018, 0.161)
    if (i < 5)
      for (const k of [-0.336, 0.336])
        for (const a of [-1, 1])
          stick(
            steps,
            steel,
            V(k, -0.203 * i, 0.239 * i + 0.237 + a * 0.169),
            V(k, -0.203 * (i + 1), 0.239 * i + 0.237 - a * 0.169),
            0.018,
            6,
          )
  }
  for (const k of [-0.33, 0.33]) cyl(steps, metal, k, -1.12, 1.37, 0.025, 0.244)
  for (const k of [-0.354, 0.354]) {
    for (const z of [-0.32, -0.74, -1.62]) box(trunk, black, k, 0.096, z, 0.06, 0.023, 0.395)
  }
  for (let i = 0; i < 3; i++) cyl(trunk, steel, 0.42 + 0.037 * i, 0.101, -0.98, 0.014, 1.44, 6, 'z')
  box(trunk, '#383b3b', -0.201, 0.131, -0.298, 0.453, 0.071, 0.184, 0.028)
  box(trunk, '#e55323', -0.26, 0.171, -0.298, 0.223, 0.021, 0.059)
  for (const g of [steps, door, soft, roof, trunk, body]) batch(g)
  const beams = new T.SpotLight('#ffb449', 190, 54, 0.53, 0.69, 1.1)
  body.add(beams, beams.target)
  beams.position.set(0, 1.43, -3.55)
  beams.target.position.set(0, 0.27, -14)
  let height = 0,
    pitch = 0,
    roll = 0,
    lift = 0,
    tilt = 0,
    open = 0
  function update(car: Car, r: Rig, dt: number, night: number) {
    const a = suspension(car),
      f = dt === 0 ? 1 : 1 - Math.exp(-dt * [12, 6, 9][r.mode])
    height = mix(height, a.height, f)
    pitch = mix(pitch, a.pitch, f)
    roll = mix(roll, a.roll - car.speed * car.turn * 0.004, f)
    root.position.set(car.x, height + 0.061, -car.s)
    root.rotation.set(pitch, -car.yaw, roll, 'YXZ')
    const pressure = air(r),
      slow = dt === 0 ? 1 : 1 - Math.exp(-dt * 4)
    lift = mix(lift, pressure.lift, slow)
    tilt = mix(tilt, pressure.tilt, slow)
    body.position.y = lift - 0.012
    body.rotation.x = -lift / 2.25
    body.rotation.z = tilt
    for (const { g, a, k } of wheels) {
      const p = point(car.x, car.s, car.yaw, k * 0.994, -a * 1.88)
      g.position.y = 0.516 + (elevation(p.x, p.s) - height + a * 1.88 * pitch - k * 0.994 * roll)
      g.rotation.set(0, (k * pi) / 2 - (a === -1 ? car.turn * 0.43 : 0), -car.spin * k, 'YXZ')
    }
    open = mix(open, +r.roof, slow)
    pane.position.z = mix(pane.position.z, r.hatch ? 2.24 : 1.469, slow)
    roof.position.y = open * 0.875
    soft.scale.y = Math.max(0.001, open)
    door.rotation.y = mix(door.rotation.y, r.steps ? -2.03 : 0, slow)
    steps.scale.z = mix(steps.scale.z, r.steps ? 1 : 0.001, slow)
    steps.scale.y = steps.scale.z
    steps.visible = steps.scale.z > 0.01
    trunk.position.z = mix(trunk.position.z, r.trundle ? 5.156 : 3.301, slow)
    for (const { g, k, j } of lids)
      g.rotation.z = mix(
        g.rotation.z,
        (k === 1 && j === 1 ? r.board : r.lockers) ? (-k * pi) / 2 : 0,
        slow,
      )
    for (const [i, g] of drawers.entries())
      g.position.x = mix(g.position.x, (i === 0 ? -1 : 1) * (r.cab ? 0.502 : -0.426), slow)
    dish.position.set(r.link && r.roof ? -3.32 : -0.436, r.link && r.roof ? 0.128 : 2.436, -0.637)
    rearLamp.emissiveIntensity = car.speed < 0 ? 0.97 : 0.4 + night * 0.45
    light.emissiveIntensity = r.lights ? 1.8 : 0.17
    orange.emissiveIntensity = r.lights ? 1.55 : 0.33
    beams.intensity = r.lights ? 63 : 0
  }
  return { root, body, update }
}
