// A made-up inspection, always marked as a sample
import { CHECKS, newInspection, newSnag } from './logic.js'
import { example } from './ride.js'
import { build } from './sensors.js'
const svg = s => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 200 133">${s}</svg>`)
const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#d92d20" stroke-width="3"/>`
const wall = svg(`<rect width="200" height="133" fill="#c4cad0"/><path d="M66 0V133M133 0V133" stroke="#98a1a9" stroke-width="2"/><path d="M82 84l34-22M86 90l22-14" stroke="#5c666f" stroke-width="2.4" stroke-linecap="round"/>${ring(100, 76, 29)}`)
const frame = svg(`<rect width="200" height="133" fill="#e9e2d6"/><path d="M50 133V18H150V133" fill="#aab2ba" stroke="#69737d" stroke-width="9"/><path d="M100 22V133" stroke="#69737d" stroke-width="2"/><path d="M146 68q-8 9 0 18" stroke="#e9e2d6" stroke-width="6" fill="none"/>${ring(149, 77, 20)}`)
export function sample() {
  const make = o => { const { samples, noise } = example(o), r = build(samples, noise); return { ...r, id: o.up ? 'su' : 'sd', at: Date.now() } }
  return { ...newInspection(), sample: true, building: 'Example Tower', lift: 'L1', load: '1,000 kg, 13 persons', speed: '1.75 m/s', floors: '14 stops, 45 m travel', inspector: 'Sample Inspector',
    runs: [make({ up: true, knock: 16 }), make({ up: false, knock: 0 })], entered: { door: 57, stop: 4 }, skipped: {},
    ropes: { count: 6, method: 'meter', unit: 'kg', at: 'Car at mid-travel', car: [162, 158, 160, 175, 161, 159], cwt: [] },
    visual: { ...Object.fromEntries(CHECKS.map(c => [c.id, 'pass'])), walls: 'fail', landing: 'fail', 'pit-dry': 'fail' },
    snags: [newSnag({ title: 'Knock felt during travel', level: 'major', where: 'About mid-travel, going up', action: 'Check rail alignment and joints, then retest', who: 'Installation team', from: 'horizontal' }), newSnag({ title: 'Dent on landing door frame', level: 'major', where: 'Floor 7, right side', action: 'Repair or replace the frame', who: 'Installation team', from: 'landing', photos: [frame] }), newSnag({ title: 'Rope 4 is tighter than the others', level: 'major', where: 'Car side', action: 'Equalise the ropes, run the lift, then measure again', who: 'Service team', from: 'rope' }), newSnag({ title: 'Oil and dust on the pit floor', where: 'Pit, beside the car buffer', action: 'Clean the pit and check for a leak', who: 'Service team', from: 'pit-dry' }), newSnag({ title: 'Scratch on rear panel, about 60 mm', where: 'Car rear wall, centre panel', action: 'Polish or replace the panel', who: 'Finishing team', from: 'walls', photos: [wall] })] }
}
