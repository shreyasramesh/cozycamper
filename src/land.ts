export type Point = { x: number; s: number }
export type Site = 0 | 1
export const clamp = (x: number, l = 0, h = 1) => Math.min(h, Math.max(l, x))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export const distance = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.s - q.s)
export function seed(n: number) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}
export const fork = 195
export const sites = [
  {
    x: -85,
    s: 408,
    name: 'Juniper Grove',
    short: 'Grove',
    type: 'Sheltered',
    note: 'Wind in the pines, a soft dirt road and a footpath to the overlook.',
  },
  {
    x: 94,
    s: 464,
    name: 'Sunrise Rim',
    short: 'Rim',
    type: 'Rocky',
    note: 'Climb the sandstone steps for a wide-open view from your bed.',
  },
] as const
export const lookout = { x: -117, s: 446 }
export function road(s: number, i: Site = 1) {
  const turn = smooth(2, 51, s) * -13 + smooth(52, 107, s) * 28 - smooth(110, 168, s) * 19
  if (s <= fork) return turn
  return (
    turn +
    (i === 0
      ? -54 * smooth(195, 283, s) + 14 * smooth(283, 324, s) - 41 * smooth(323, 398, s)
      : 51 * smooth(195, 280, s) - 16 * smooth(280, 332, s) + 63 * smooth(332, 433, s))
  )
}
export const routeYaw = (s: number, i: Site) => Math.atan((road(s + 1, i) - road(s - 1, i)) / 2)
export function nearRoad(x: number, s: number) {
  if (s < fork) return Math.hypot(x - road(s), Math.min(s + 45, 0))
  return Math.min(
    Math.hypot(x - road(s, 0), Math.max(s - sites[0].s, 0)),
    Math.hypot(x - road(s, 1), Math.max(s - sites[1].s, 0)),
  )
}
export const pad = (x: number, s: number) =>
  Math.min(Math.hypot(x + 85, s - 408), Math.hypot(x - 94, s - 464))
export function pathX(s: number) {
  return -85 - 32 * smooth(408, 446, s) + 2 * Math.sin((s - 408) * 0.165)
}
export const pathDist = (x: number, s: number) => Math.hypot(pathX(s) - x, Math.max(408 - s, s - 446, 0))
export const edge = (x: number, s: number) =>
  Math.min(
    493 - s + 6 * Math.cos(x * 0.1) - smooth(20, -80, x) * 27,
    139 - Math.abs(x) + Math.sin(s * 0.11) * 10,
    s + 80,
  )
export function elevation(x: number, s: number) {
  const d = nearRoad(x, s),
    p = pad(x, s)
  const high =
    smooth(0, 80, s) * 3.7 -
    smooth(92, 182, s) * 3 +
    smooth(190, 400, s) * 10 +
    smooth(295, 420, s) * smooth(0, 50, x) * 6
  const wave =
    1.25 * Math.sin(0.069 * s + 0.028 * x) +
    0.54 * Math.sin(0.13 * x - 0.067 * s) +
    0.21 * Math.cos(0.23 * s + 0.12 * x)
  const hill =
    3 * Math.sin(0.06 * x - 0.04 * s) +
    1.5 * Math.cos(0.11 * x + 0.07 * s) +
    0.29 * Math.cos(x * 0.31 + s * 0.23)
  const bumps = 0.032 * Math.sin(1.3 * s + 0.6 * x) + 0.022 * Math.cos(x * 2.3 + s * 0.57)
  const rock =
    smooth(298, 310, s) *
    (1 - smooth(325, 342, s)) *
    smooth(5, 30, x) *
    (0.13 * Math.sin(s * 1.4 + x * 0.17) + 0.09 * Math.cos(0.7 * s + 0.45 * x))
  return (
    high +
    (wave + hill * smooth(4, 31, d) + bumps + rock) * smooth(13, 30, p) -
    smooth(0, -14, edge(x, s)) * 52
  )
}
export function point(x: number, s: number, yaw: number, right: number, forward: number) {
  return {
    x: x + Math.cos(yaw) * right + Math.sin(yaw) * forward,
    s: s + Math.cos(yaw) * forward - Math.sin(yaw) * right,
  }
}
export const start = () => ({ x: 0, s: 0, yaw: 0, speed: 0, turn: 0, spin: 0 })
export type Car = ReturnType<typeof start>
export type Obstacle = Point & { radius: number }
export function blocked(x: number, s: number, objects: Obstacle[], margin: number) {
  if (edge(x, s) < margin + 1) return true
  for (const o of objects) {
    if (Math.abs(x - o.x) < o.radius + margin && Math.hypot(x - o.x, s - o.s) < o.radius + margin)
      return true
  }
  return false
}
export function resetRoad(c: Car, i: Site) {
  const s = clamp(c.s, -5, sites[i].s)
  Object.assign(c, { s, x: road(s, i), yaw: routeYaw(s, i), speed: 0, turn: 0 })
}
export function drive(
  c: Car,
  i: Site,
  auto: boolean,
  steer: number,
  gas: number,
  dt: number,
  objects: Obstacle[],
  mode = 1,
  tires = 24,
  locker = false,
) {
  const site = sites[i],
    d = nearRoad(c.x, c.s)
  const grip = clamp(1.08 - Math.abs(tires - 24) * 0.012 + (locker ? 0.19 : 0), 0.47, 1)
  const limit = [11, 14, 4.2][mode] * (d > 5 ? 0.59 * grip : 1)
  let speed = gas * (gas > 0 ? limit : 4.2)
  if (auto) {
    const look = Math.min(c.s + 6 + Math.abs(c.speed) * 0.48, site.s)
    const diff = angle(Math.atan2(road(look, i) - c.x, look - c.s) - c.yaw)
    steer = clamp(diff * 2.1, -1, 1)
    speed = Math.min(limit, clamp((site.s - c.s) * 0.8, 0, 9.8), Math.max(2.5, 10 - 6 * Math.abs(steer)))
  }
  c.speed += clamp(speed - c.speed, -dt * (c.speed > 0 ? 9 : 4), dt * (c.speed < 0 ? 8 : 4.7 * grip))
  c.turn = mix(c.turn, steer, 1 - Math.exp(-dt * 7))
  c.yaw += c.turn * clamp(c.speed * (mode === 2 ? 0.35 : 0.245) * (locker ? 0.91 : 1), -1.05, 1.18) * dt
  const step = c.speed * dt,
    next = point(c.x, c.s, c.yaw, 0, step)
  if (!blocked(next.x, next.s, objects, 1.1)) {
    c.x = next.x
    c.s = next.s
    c.spin += step / 0.49
  } else c.speed = 0
}
export function suspension(c: Car) {
  const at = (r: number, f: number) => {
    let p = point(c.x, c.s, c.yaw, r, f)
    return elevation(p.x, p.s)
  }
  const fl = at(-0.96, 1.88),
    fr = at(0.96, 1.88),
    bl = at(-0.96, -1.88),
    br = at(0.96, -1.88)
  return {
    height: (fl + fr + bl + br) * 0.25,
    pitch: Math.atan((fl + fr - bl - br) / 7.52),
    roll: Math.atan((fr + br - fl - bl) / 3.84),
  }
}
