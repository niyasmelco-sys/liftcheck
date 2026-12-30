import test from 'node:test'
import assert from 'node:assert/strict'
import { analyse, example, peakToPeak, aLevel } from '../src/ride.js'
import { CHECKS, RIDE, SEGMENTS, VISUAL, ropeState, tension, judge, newInspection, newSnag, reading, day } from '../src/logic.js'
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} should be about ${b}`)
for (const [name, o] of Object.entries({ up: {}, down: { up: false }, 'iPhone sign': { sign: -1 }, 'tilted 15 degrees': { tilt: .26 }, 'slow lift': { V: 1, A: .6, J: .8, D: 12 }, 'fast lift': { V: 4, A: 1.2, J: 1.4, D: 150 }, '30 readings a second': { hz: 30 } }))
  test('ride figures: ' + name, () => {
    const r = analyse(example(o).samples), e = { V: 1.75, A: .9, J: 1.2, D: 45, up: true, ...o }
    assert.equal(r.error, undefined); assert.equal(r.up, e.up)
    near(r.speed, e.V, e.V * .04, 'speed'); near(r.distance, e.D, e.D * .04, 'distance'); near(r.accel, e.A, .08, 'acceleration'); near(r.jerk, e.J, .3, 'jerk')
    assert.ok(r.horizontal > 8 && r.horizontal < 24, 'horizontal ' + r.horizontal); assert.ok(r.series.speed.length < 520)
  })
test('a knock raises horizontal vibration and is found', () => { const a = analyse(example({ knock: 0 }).samples), b = analyse(example({ knock: 20 }).samples); assert.ok(b.horizontal > a.horizontal + 8); near(b.knock, 19, .6, 'knock time') })
test('bad recordings are refused', () => {
  const still = Array.from({ length: 900 }, (_, i) => [i / 60, 0, 0, 9.81])
  for (const s of [[], still.slice(0, 200), still, still.map(([t], i) => [t, Math.sin(i) * 3, 0, 9.81])]) assert.ok(analyse(s).error)
})
test('peak to peak and sound level', () => {
  near(peakToPeak(Array.from({ length: 640 }, (_, i) => 5 * Math.sin(i / 10))).value, 10, .1, 'sine')
  const bins = new Float32Array(4096).fill(-200); bins[Math.round(1000 / (24000 / 4096))] = -20; near(aLevel(bins, 48000), -20, .1, '1 kHz'); bins.fill(-200); bins[17] = -20; near(aLevel(bins, 48000), -39.1, 1.2, '100 Hz')
})
const full = () => { const i = newInspection(); RIDE.forEach(r => i.entered[r.id] = r.limit); CHECKS.forEach(v => i.visual[v.id] = 'pass'); i.ropes = { ...i.ropes, count: 4, car: [100, 101, 99, 100] }; return i }
test('results', () => {
  assert.equal(judge(newInspection()).result, 'Draft'); assert.equal(judge(full()).result, 'Accepted'); assert.equal(judge(full()).score, 100)
  let i = full(); i.snags.push(newSnag()); assert.equal(judge(i).result, 'Accepted with snags'); i.snags[0].status = 'fixed'; assert.equal(judge(i).result, 'Accepted')
  i = newInspection(); i.snags.push(newSnag({ level: 'critical' })); assert.equal(judge(i).result, 'Not accepted')
  i = full(); for (const v of VISUAL.slice(0, 6)) i.visual[v.id] = 'fail'; assert.equal(judge(i).vs, 40); assert.equal(judge(i).score, 80); for (const v of CHECKS.filter(c => !VISUAL.includes(c)).slice(0, 17)) i.visual[v.id] = 'fail'; assert.equal(judge(i).result, 'Needs correction')
  i = full(); i.entered.horizontal = 15.04; assert.equal(reading(i, RIDE[0]).state, 'pass'); i.entered.horizontal = 15.1; assert.equal(reading(i, RIDE[0]).state, 'fail'); assert.equal(judge(i).rs, 86)
  i = full(); for (const r of RIDE) i.skipped[r.id] = true; assert.equal(judge(i).score, 100); assert.equal(judge(i).rs, null)
})
test('worst ride counts, typed value wins', () => { const i = newInspection(); i.runs = [{ jerk: 1.1 }, { jerk: 1.7 }]; assert.equal(reading(i, RIDE[3]).value, 1.7); i.entered.jerk = '1.2'; assert.deepEqual(reading(i, RIDE[3]).from, 'Entered'); assert.equal(day('2027-01-05'), '5 Jan 2027') })
test('rope tension', () => {
  const i = full(); i.ropes = { count: 4, method: 'meter', unit: 'kg', car: [100, '110', 95, 95], cwt: [] }
  assert.deepEqual(tension(i, 'car').rows.map(r => [r.dev, r.state]), [[0, 'pass'], [10, 'fail'], [-5, 'pass'], [-5, 'pass']]); assert.equal(ropeState(i), 'fail'); assert.equal(judge(i).result, 'Accepted with snags')
  i.ropes.car[1] = ''; assert.equal(ropeState(i), 'none'); assert.equal(judge(i).left, 1); i.ropes.car = [100, 100, 100, 100]; i.ropes.cwt = [90]; assert.equal(ropeState(i), 'none'); i.ropes.cwt = [90, 90, 90, 90]; assert.equal(ropeState(i), 'pass')
  i.ropes = { ...i.ropes, method: 'swings', car: [10, 10, 10, 9], cwt: [] }; const t = tension(i, 'car'); assert.ok(t.rows[3].dev > 15 && t.rows[0].dev < 0, 'a faster rope is tighter'); i.skipped.rope = true; assert.equal(ropeState(i), 'skip')
})
test('areas can be left out, ids are unique', () => {
  const i = full(); delete i.visual['mr-brake']; assert.equal(judge(i).result, 'Draft'); i.parts.machine = false; assert.equal(judge(i).result, 'Accepted'); assert.equal(new Set(CHECKS.map(c => c.id)).size, CHECKS.length); assert.equal(SEGMENTS.length, 5)
})
