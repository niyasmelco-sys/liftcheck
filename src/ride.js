// Turns raw phone motion readings into ride figures. Simplified from the ideas in ISO 18738-1:
// no human-response weighting, so figures are a guide and not an ISO measurement.
export const G = 9.80665
const HZ = 64
const mean = a => a.reduce((n, v) => n + v, 0) / a.length
export function smooth(a, sec) {
  const h = Math.max(0, Math.round(sec * HZ / 2)), sum = [0]; for (const v of a) sum.push(sum.at(-1) + v)
  return a.map((_, i) => { const p = Math.max(0, i - h), q = Math.min(a.length, i + h + 1); return (sum[q] - sum[p]) / (q - p) })
}
// Largest swing between one peak and the next opposite peak, and where it happens
export function peakToPeak(a, from = 0, to = a.length) {
  let best = 0, at = from, prev = 0, peak = 0, pi = from
  for (let i = from; i < to; i++) {
    if (a[i] * peak < 0) { if (Math.abs(peak - prev) > best && prev * peak <= 0) { best = Math.abs(peak - prev); at = pi } prev = peak; peak = a[i]; pi = i }
    else if (Math.abs(a[i]) > Math.abs(peak)) { peak = a[i]; pi = i }
  }
  if (Math.abs(peak - prev) > best) { best = Math.abs(peak - prev); at = pi }
  return { value: best, at }
}
const slope = (a, sec) => { const h = Math.round(sec * HZ / 2); let d = 0; for (let k = -h; k <= h; k++) d += k * k; return a.map((_, i) => { if (i < h || i >= a.length - h) return 0; let n = 0; for (let k = -h; k <= h; k++) n += k * a[i + k]; return n / d * HZ }) }
function thin(a, n = 480) { // keeps the peaks
  if (a.length <= n) return a.map((v, i) => [i / HZ, v])
  const out = [], step = a.length / (n / 2)
  for (let s = 0; s < a.length; s += step) { let lo = Math.floor(s), hi = lo; for (let i = lo; i < Math.min(a.length, s + step); i++) { if (a[i] < a[lo]) lo = i; if (a[i] > a[hi]) hi = i } for (const i of lo < hi ? [lo, hi] : [hi, lo]) out.push([i / HZ, a[i]]) }
  return out.map(([t, v]) => [+t.toFixed(2), +v.toFixed(3)])
}
// samples: [[seconds, x, y, z], ...] with gravity included, in m/s2
export function analyse(samples) {
  if (samples.length < 60) return { error: 'No motion readings arrived. Use the app on a phone or tablet.' }
  const t0 = samples[0][0], end = samples.at(-1)[0] - t0
  const rate = samples.length / end
  if (end < 6) return { error: 'The test was too short. Record the whole ride, with 3 still seconds before and after.' }
  if (rate < 20) return { error: 'This device sends too few motion readings for a ride test.' }
  const n = Math.floor(end * HZ), ax = [[], [], []]; let j = 0
  for (let i = 0; i < n; i++) { const t = t0 + i / HZ; while (j < samples.length - 2 && samples[j + 1][0] < t) j++; const a = samples[j], b = samples[j + 1], f = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0] || 1))); for (const k of [0, 1, 2]) ax[k].push(a[k + 1] + (b[k + 1] - a[k + 1]) * f) }
  const rest = Math.round(1.5 * HZ), g = ax.map(a => mean(a.slice(0, rest))), size = Math.hypot(...g)
  if (size < 8 || size > 11.5) return { error: 'The phone was moving at the start. Keep it still for 3 seconds, then ride.' }
  const wobble = Math.max(...ax.map((a, k) => Math.max(...a.slice(0, rest).map(v => Math.abs(v - g[k])))))
  if (wobble > .6) return { error: 'The phone was moving at the start. Keep it still for 3 seconds, then ride.' }
  const u = g.map(v => v / size), e = Math.abs(u[0]) < .8 ? [1, 0, 0] : [0, 1, 0], d = e[0] * u[0] + e[1] * u[1]
  let p = e.map((v, k) => v - d * u[k]); const pl = Math.hypot(...p); p = p.map(v => v / pl)
  const q = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]]
  const along = w => ax[0].map((v, i) => v * w[0] + ax[1][i] * w[1] + ax[2][i] * w[2])
  const vert = along(u).map(v => v - size)
  let v = 0; const raw = vert.map(a => v += a / HZ), drift = mean(raw.slice(-HZ)) - mean(raw.slice(0, HZ))
  const speed = raw.map((s, i) => s - drift * i / (n - 1)), top = Math.max(...speed.map(Math.abs))
  if (top < .15) return { error: 'No lift movement was found. Start the test before the doors close, then ride.' }
  const on = Math.max(.05, top * .04), from = Math.max(0, speed.findIndex(s => Math.abs(s) > on) - 16), to = Math.min(n, speed.findLastIndex(s => Math.abs(s) > on) + 17)
  const base = smooth(vert, .3), milli = 1000 / G
  const vv = ((s) => vert.map((a, i) => (a - s[i]) * milli))(smooth(vert, .5))
  const hs = [p, q].map(w => { const a = along(w), s = smooth(a, 1); return a.map((x, i) => (x - s[i]) * milli) }), hp = hs.map(a => peakToPeak(a, from, to)), worst = hp[0].value >= hp[1].value ? 0 : 1
  const jk = slope(smooth(vert, .15), .5), max = a => Math.max(...a.slice(from, to).map(Math.abs))
  let dist = 0; for (const s of speed) dist += s / HZ
  const steady = Math.abs(drift) / end
  return { secs: +end.toFixed(1), up: dist > 0, distance: Math.abs(dist), speed: top, horizontal: hp[worst].value, vertical: peakToPeak(vv, from, to).value, accel: max(base), jerk: max(jk), knock: +(hp[worst].at / HZ).toFixed(1), unsure: steady > .05, series: { speed: thin(speed.map(Math.abs)), horizontal: thin(hs[worst]) } }
}
// A-weighted level in dB of one FFT frame (decibels per bin)
export function aLevel(bins, rate) {
  let sum = 0; const w = rate / 2 / bins.length
  for (let i = 1; i < bins.length; i++) { const f2 = (i * w) ** 2; if (f2 < 400 || !isFinite(bins[i])) continue; const r = 12194 ** 2 * f2 * f2 / ((f2 + 20.6 ** 2) * Math.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2)); sum += 10 ** ((bins[i] + 20 * Math.log10(r) + 2) / 10) }
  return 10 * Math.log10(sum || 1e-12)
}
// A made-up ride with known figures, for the sample inspection and the tests
export function example({ V = 1.75, A = .9, J = 1.2, D = 45, up = true, tilt = 0, sign = 1, knock = 9, hz = 60 } = {}) {
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5
  const tj = A / J, ta = V / A - tj, r = 2 * tj + ta, tc = D / V - r, end = 2 * r + tc
  const f = x => x < 0 || x > r ? 0 : x < tj ? J * x : x < tj + ta ? A : A - J * (x - tj - ta), out = [], noise = []
  for (let t = 0; t < end + 6; t += 1 / hz) {
    const x = t - 3, m = x > 0 && x < end ? Math.min(1, x / r, (end - x) / r) : 0, k = Math.exp(-(((x - 16) / .2) ** 2))
    const h = (m * (3.2 * Math.sin(x * 9) + 2 * Math.sin(x * 15.7) + 2 * rnd()) + k * knock * Math.sin((x - 16) * 14 + 1.2) + .4 * rnd()) * G / 1000
    const v = sign * (G + (up ? 1 : -1) * (f(x) - f(x - r - tc)) + (m * (4 * Math.sin(x * 21) + 2 * rnd())) * G / 1000), c = Math.cos(tilt), s = Math.sin(tilt)
    out.push([t, h * c + v * s, m * 2 * Math.sin(x * 11) * G / 1000, v * c - h * s])
    if (out.length % 8 === 1) noise.push([+t.toFixed(2), +(38 + 13 * Math.sqrt(m) + 1.4 * rnd() + k).toFixed(1)])
  }
  return { samples: out, noise }
}
