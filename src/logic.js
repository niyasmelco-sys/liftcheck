export const RIDE = [
  { id: 'horizontal', name: 'Horizontal vibration, peak-to-peak', unit: 'milli-g', limit: 15, dp: 1 },
  { id: 'vertical', name: 'Vertical vibration, peak-to-peak', unit: 'milli-g', limit: 20, dp: 1 },
  { id: 'accel', name: 'Acceleration and deceleration', unit: 'm/s²', limit: 1, dp: 2 },
  { id: 'jerk', name: 'Jerk', unit: 'm/s³', limit: 1.5, dp: 2 },
  { id: 'noise', name: 'Noise in the moving car', unit: 'dB(A)', limit: 55, dp: 1 },
  { id: 'door', name: 'Door noise', unit: 'dB(A)', limit: 60, dp: 1 },
  { id: 'stop', name: 'Stopping accuracy, worst floor', unit: 'mm', limit: 10, dp: 0 },
]
export const VISUAL = [
  { id: 'walls', name: 'Car walls', look: 'Scratches, dents, stains, joints aligned, colour and grain match' },
  { id: 'ceiling', name: 'Ceiling and lights', look: 'All lights work, even brightness, no flicker, clean panels' },
  { id: 'floor', name: 'Floor', look: 'Level, no cracks or loose edges, neat skirting' },
  { id: 'mirror', name: 'Mirror and handrail', look: 'Firm, clean, no chips or sharp edges' },
  { id: 'doors', name: 'Car doors', look: 'Even gaps, no rubbing marks, smooth movement' },
  { id: 'buttons', name: 'Buttons and display', look: 'Light up, clear and straight, correct floor, Braille present' },
  { id: 'landing', name: 'Landing doors and frames', look: 'Every floor: straight, no dents, even gaps, neat wall finish' },
  { id: 'sills', name: 'Sills', look: 'Clean, level, no damage' },
  { id: 'clean', name: 'Cleanliness', look: 'No protective film, glue, dust or fingerprints' },
  { id: 'signs', name: 'Signs', look: 'Load plate, emergency instructions, correct language' },
]
// Checks by place. "crit" ones start as critical when they fail; the inspector can change that.
const seg = (p, rows) => rows.map(([k, name, look, crit]) => ({ id: p + '-' + k, name, look, crit: !!crit }))
export const SEGMENTS = [
  { id: 'car', name: 'Car and landings', checks: VISUAL },
  { id: 'ropes', name: 'Ropes', tech: true, checks: seg('rope', [
    ['wires', 'Rope condition', 'No broken wires, rust, kinks or flat spots. Diameter within the manufacturer’s limit', 1], ['ends', 'Rope ends and fixings', 'Sockets or wedges sound, lock nuts tight, split pins fitted, springs even', 1], ['seat', 'Ropes in the grooves', 'All ropes sit at the same depth, no slipping, no crossed ropes'], ['oil', 'Cleaning and lubrication', 'Clean, lubricated only as the manufacturer allows']]) },
  { id: 'machine', name: 'Machine room', tech: true, checks: seg('mr', [
    ['access', 'Access and door', 'Safe way in, door locks and opens from inside without a key, warning sign fitted'], ['light', 'Lighting and ventilation', 'Enough light to work, fan or cooling works, temperature in range'], ['motor', 'Machine and motor', 'No oil leak, unusual noise, vibration or overheating. Fixings tight'], ['brake', 'Brake', 'Opens and closes cleanly, linings in good condition, no oil on the drum or disc', 1], ['sheave', 'Traction sheave', 'Grooves not worn, guards fitted, rope retainers in place'], ['governor', 'Overspeed governor', 'Seal unbroken, plate readable, turns freely, switch works', 1], ['control', 'Controller and drive', 'Clean, covers fitted, wiring tight and labelled, earthing connected'], ['switch', 'Main switch', 'Marked with the lift number, can be locked off'], ['rescue', 'Rescue equipment', 'Instructions, tools and two-way communication present and working'], ['tidy', 'Cleanliness', 'Dry, no stored items, floor openings protected']]) },
  { id: 'shaft', name: 'Shaft', tech: true, checks: seg('sh', [
    ['rails', 'Guide rails', 'Straight, joints smooth, clean or lubricated as specified'], ['brackets', 'Brackets and fixings', 'Bolts tight, clips fitted, welds and anchors sound'], ['locks', 'Landing door locks', 'Every floor: lock engages fully, contact works, door cannot be opened without the key', 1], ['gear', 'Landing door gear', 'Rollers, hangers and guides good, doors close by themselves'], ['weight', 'Counterweight', 'Weights secured, guide shoes good, frame sound'], ['cartop', 'Car top', 'Stop switch and inspection control work, guard rail firm, clean', 1], ['cable', 'Travelling cable and wiring', 'Hangs free, no twist or damage, fixed properly'], ['limits', 'Limit switches', 'Top and bottom switches firm, aligned and working', 1], ['gap', 'Running clearances', 'Car, doors, counterweight and walls clear for the full travel'], ['wall', 'Shaft walls and light', 'No loose material or water, shaft light works, no other services']]) },
  { id: 'pit', name: 'Pit', tech: true, checks: seg('pit', [
    ['access', 'Pit access', 'Ladder firm and easy to reach'], ['stop', 'Stop switch, light and socket', 'Stop switch works and is reachable, light and socket work', 1], ['buffers', 'Buffers', 'Firm and upright, no rust or damage, oil level right where fitted', 1], ['tension', 'Governor tension weight', 'Rope tight, wheel turns, clear of the floor, switch works', 1], ['safety', 'Safety gear and guide shoes', 'Under the car: clean, free to move, shoes not worn', 1], ['comp', 'Compensation chain or ropes', 'Hangs freely, not touching the floor, fixings sound'], ['screen', 'Counterweight screen', 'Fitted, firm and undamaged'], ['refuge', 'Safety space', 'Refuge space clear, sign readable'], ['dry', 'Water and cleanliness', 'Dry, no oil, rubbish or stored items']]) },
]
export const CHECKS = SEGMENTS.flatMap(s => s.checks)
export const active = i => SEGMENTS.filter(s => i.parts?.[s.id] !== false)
export const LEVELS = [['critical', 'Critical', 'Safety risk. Stop using the lift and report it.'], ['major', 'Major', 'Clearly visible, or affects the ride. Fix before handover.'], ['minor', 'Minor', 'Small cosmetic mark. Fix by the agreed date.']]
export const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const day = s => { const [y, m, d] = (s || '').split('-').map(Number); return y ? `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}` : '' }
export const blankSettings = { company: '', logo: '', color: 'teal', inspector: '', limits: Object.fromEntries(RIDE.map(r => [r.id, r.limit])), cal: null }
blankSettings.limits.rope = 5
export const newInspection = (s = blankSettings) => ({ id: id(), made: Date.now(), building: '', lift: '', kind: 'Passenger', load: '', speed: '', floors: '', inspector: s.inspector, date: today(), notes: '', limits: { ...blankSettings.limits, ...s.limits }, runs: [], entered: {}, skipped: {}, parts: {}, ropes: { count: 6, method: 'meter', unit: 'kg', car: [], cwt: [], at: '' }, visual: {}, snags: [], sign: { inspector: {}, client: {} } })
export const newSnag = o => ({ id: id(), title: '', level: 'minor', where: '', action: '', who: '', due: '', status: 'open', photos: [], after: [], from: '', ...o })
const num = v => v === '' || v == null || !isFinite(v) ? null : +v
// What a ride check reads: a typed value wins, otherwise the worst phone ride. Judged as shown, after rounding.
export function reading(i, r) {
  if (i.skipped[r.id]) return { state: 'skip' }
  const typed = num(i.entered[r.id]), phone = i.runs.map(x => num(x[r.id])).filter(v => v != null)
  if (typed == null && !phone.length) return { state: 'none' }
  const value = +(typed ?? Math.max(...phone)).toFixed(r.dp), limit = num(i.limits[r.id]) ?? r.limit
  return { value, limit, from: typed != null ? 'Entered' : 'Phone', state: Math.abs(value) <= limit ? 'pass' : 'fail' }
}
// Compares each rope with the average of its side. Swing time works because tension follows 1 / time squared.
export function tension(i, side) {
  const r = i.ropes, vals = Array.from({ length: +r.count || 0 }, (_, n) => { const v = num(r[side][n]); return v > 0 ? v : null }), got = vals.filter(v => v != null)
  if (!got.length) return { state: 'none', empty: true, rows: vals.map(v => ({ v })) }
  const pull = v => r.method === 'swings' ? 1 / v ** 2 : v, avg = got.reduce((a, v) => a + pull(v), 0) / got.length, limit = num(i.limits.rope) ?? 5
  const rows = vals.map(v => v == null ? { v } : { v, dev: +((pull(v) / avg - 1) * 100).toFixed(1) }).map(x => ({ ...x, state: x.dev == null ? 'none' : Math.abs(x.dev) <= limit ? 'pass' : 'fail' }))
  return { rows, limit, avg: r.method === 'meter' ? avg : null, state: got.length < vals.length || vals.length < 2 ? 'none' : rows.some(x => x.state === 'fail') ? 'fail' : 'pass' }
}
export function ropeState(i) {
  if (i.skipped.rope) return 'skip'
  const a = tension(i, 'car'), b = tension(i, 'cwt'); if (a.empty && b.empty) return 'none'
  const used = [a, b].filter(x => !x.empty).map(x => x.state); return used.includes('none') ? 'none' : used.includes('fail') ? 'fail' : 'pass'
}
export const states = (i, s) => [...(s.id === 'ropes' ? [ropeState(i)] : []), ...s.checks.map(c => i.visual[c.id] || 'none')]
export function judge(i) {
  const ride = RIDE.map(r => reading(i, r).state), on = active(i), car = on.filter(s => !s.tech).flatMap(s => states(i, s)), tech = on.filter(s => s.tech).flatMap(s => states(i, s)), vis = car.concat(tech)
  const pct = a => { const n = a.filter(x => x === 'pass' || x === 'fail').length; return n ? Math.round(a.filter(x => x === 'pass').length / n * 100) : null }
  const rs = pct(ride), vs = pct(car), ts = pct(tech), parts = [rs, vs, ts].filter(x => x != null), score = parts.length ? Math.round(parts.reduce((a, b) => a + b) / parts.length) : null
  const left = ride.filter(x => x === 'none').length + vis.filter(x => x === 'none').length, open = i.snags.filter(s => s.status === 'open')
  const count = Object.fromEntries(LEVELS.map(([k]) => [k, open.filter(s => s.level === k).length]))
  const failed = ride.concat(vis).includes('fail')
  const result = count.critical ? 'Not accepted' : left || score == null ? 'Draft' : score < 60 ? 'Not accepted' : score < 75 ? 'Needs correction' : count.major || count.minor || failed ? 'Accepted with snags' : 'Accepted'
  const many = (n, w) => `${n} ${w} ${n === 1 ? 'defect' : 'defects'}`
  const why = count.critical ? `${many(count.critical, 'critical')} open. Do not use the lift until it is fixed and rechecked.` : result === 'Draft' ? `${left} ${left === 1 ? 'check is' : 'checks are'} not done yet.` : [count.major && `${many(count.major, 'major')} to fix before handover.`, count.minor && `${many(count.minor, 'minor')} to fix by the agreed date.`, failed && !open.length && 'Some checks failed. See the tables.', !failed && !open.length && 'All tested items passed and no snags are open.'].filter(Boolean).join(' ')
  return { score, rs, vs, ts, left, result, why, count, open: open.length }
}
