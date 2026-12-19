import test from 'node:test'
import assert from 'node:assert/strict'
import { start, sites, drive, distance, resetRoad, suspension } from '../src/land.ts'
import { baseRig, power, advancePower, air } from '../src/rig.ts'
for (const [i, site] of sites.entries())
  test('Assisted drive to ' + site.name, () => {
    for (const hz of [20, 60]) {
      const c = start()
      for (let k = 0; k < 80 * hz; k++) {
        drive(c, i, true, 0, 0, 1 / hz, [])
        assert.ok(Number.isFinite(suspension(c).roll))
      }
      assert.ok(distance(c, site) < 1, JSON.stringify(c))
      c.x = 300
      resetRoad(c, i)
      assert.ok(distance(c, site) < 1)
    }
  })
test('Battery capacity, solar, lights, and independent leveling', () => {
  const r = baseRig()
  r.portable = true
  assert.equal(power(r, 0, false).solar, 330)
  r.left = 100
  r.right = 0
  assert.ok(air(r).tilt < 0)
  r.lights = true
  advancePower(r, 2, false, 60)
  assert.equal(r.lights, false)
  assert.equal(r.battery, 0)
  advancePower(r, 0, true, 10)
  assert.equal(r.battery, 270)
})
test('The eight-hour night uses battery only, and door lights add load', () => {
  const r = baseRig()
  r.heater = true
  r.portable = true
  const night = power(r, 2, false)
  assert.equal(night.solar, 0)
  assert.equal(night.net, -night.load)
  r.porch = true
  assert.ok(power(r, 2, false).load > night.load)
  const start = r.battery
  advancePower(r, 2, false, 8)
  assert.ok(r.battery > 0 && r.battery < start)
  assert.equal(power(r, 3, false).solar, 330)
})
test('A stopped truck stays put, reverses and respects obstacles', () => {
  const car = start()
  const obstacles = [{ x: 0, s: 6, radius: 1.2 }]
  for (let n = 0; n < 360; n++) drive(car, 0, false, 0, 1, 1 / 60, obstacles)
  assert.ok(car.s > 3 && car.s < 3.71)
  const stopped = car.s
  for (let n = 0; n < 60; n++) drive(car, 0, false, 0, 0, 1 / 60, obstacles)
  assert.equal(car.s, stopped)
  drive(car, 0, false, 0, -1, 1 / 60, obstacles)
  assert.ok(car.s < stopped)
})
