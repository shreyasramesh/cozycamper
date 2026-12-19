import { clamp } from './land.ts'
export const modes = ['Street', 'Desert', 'Crawl'] as const
export const lenses = ['Chase', 'Dash', 'Bumper', 'Hitch'] as const
export const powerKeys = ['fridge', 'heater', 'inverter', 'link', 'lights', 'porch', 'pump'] as const
export function baseRig() {
  return {
    mode: 1,
    tires: 24,
    left: 50,
    right: 50,
    locker: false,
    lights: false,
    porch: false,
    fridge: true,
    heater: false,
    inverter: false,
    link: false,
    pump: true,
    portable: false,
    shower: false,
    fire: false,
    steps: false,
    awning: false,
    roof: false,
    board: false,
    hatch: false,
    bed: false,
    trundle: false,
    lockers: false,
    cab: false,
    water: 20,
    battery: 233,
    aux: 2.5,
    view: 0,
  }
}
export type Rig = ReturnType<typeof baseRig>
export const chargeCapacity = 270
export function power(r: Rig, phase: number, moving: boolean) {
  const daylight = Math.max(0, 1 - Math.abs(phase > 2 ? 3 - phase : phase) * 0.84)
  const solar = phase >= 1.35 && phase < 2.74 ? 0 : Math.round((200 + (r.portable ? 130 : 0)) * daylight)
  const load =
    (r.fridge ? 33 : 0) +
    (r.heater ? 25 : 0) +
    (r.inverter ? 75 : 0) +
    (r.link ? 44 : 0) +
    (r.porch ? 17 : 0) +
    (r.lights ? 110 : 0) +
    (r.pump ? 2 : 0)
  return { solar, load, net: solar + (moving ? 225 : 0) - load }
}
export function advancePower(r: Rig, phase: number, moving: boolean, hours: number) {
  const p = power(r, phase, moving)
  r.battery = clamp(r.battery + (p.net * hours) / 12.8, 0, chargeCapacity)
  if (!r.battery) for (const k of powerKeys) r[k] = false
}
export function air(r: Rig) {
  return { lift: ((r.left + r.right) / 2 - 50) * 0.0016, tilt: (r.right - r.left) * 0.00081 }
}
