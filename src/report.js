// Draws the report on canvases, so any language prints correctly, then wraps the pages in a PDF.
import { RIDE, LEVELS, active, day, judge, reading, ropeState, states, tension } from './logic.js'
import { color, mark } from './logo.js'
const W = 794, H = 1123, M = 50, K = 2, INK = '#15181d', SOFT = '#535a64', LINE = '#d8dce2', R = W - M
const F = 'Barlow, "Noto Sans", system-ui, sans-serif'
const image = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src })
export async function pages(ins, set) {
  await Promise.all([400, 600, 700].map(w => document.fonts.load(`${w} 16px Barlow`)))
  const j = judge(ins), hue = color(set.color), BLUE = hue.main, out = []; let c, y
  const cnv = () => { const e = document.createElement('canvas'); e.width = W * K; e.height = H * K; c = e.getContext('2d'); c.scale(K, K); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); out.push(e) }
  const logo = await image(set.logo || 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="${BLUE}"/>${mark(hue)}</svg>`))
  const text = (s, x, at, size = 13, w = 400, col = INK, align = 'left', max) => { c.font = `${w} ${size}px ${F}`; c.fillStyle = col; c.textAlign = align; s = String(s); if (max) while (s.length > 1 && c.measureText(s).width > max) s = s.replace(/…$/, '').slice(0, -1) + '…'; c.fillText(s, x, at) }
  const wrap = (s, max, size, w = 400) => { c.font = `${w} ${size}px ${F}`; const lines = []; for (const para of String(s).split('\n')) { let l = ''; for (let word of para.split(/\s+/)) { while (c.measureText(word).width > max) { let n = word.length; while (c.measureText(word.slice(0, n)).width > max) n--; if (l) lines.push(l); l = ''; lines.push(word.slice(0, n)); word = word.slice(n) } if (l && c.measureText(l + ' ' + word).width > max) { lines.push(l); l = word } else l = l ? l + ' ' + word : word } lines.push(l) } return lines }
  const block = (s, x, max, size = 13, w = 400, col = INK, lh = 1.4) => { for (const l of wrap(s, max, size, w)) { text(l, x, y + size, size, w, col); y += size * lh } }
  const rule = (at, col = LINE, h = 1) => { c.fillStyle = col; c.fillRect(M, at, W - 2 * M, h) }
  const box = (x, at, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, at, w, h, r); c.fill() }
  const head = () => { cnv(); const k = logo ? Math.min(34 / logo.height, 120 / logo.width) : 0; if (logo) c.drawImage(logo, M, 30, logo.width * k, logo.height * k); text(set.company || 'LiftCheck', M + (logo ? logo.width * k + 11 : 0), 45, 15, 700, INK, 'left', 330); text([ins.lift && 'Lift ' + ins.lift, ins.building].filter(Boolean).join(', ') || 'Unnamed lift', M + (logo ? logo.width * k + 11 : 0), 62, 11.5, 400, SOFT, 'left', 330)
    const tag = ins.sample ? 'SAMPLE, made-up data' : j.result === 'Draft' ? 'DRAFT' : ''; if (tag) { c.font = `700 12px ${F}`; const w = c.measureText(tag).width + 20; c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(R - w, 34, w, 24); text(tag, R - 10, 50.5, 12, 700, INK, 'right') } rule(74, INK, 1.5); y = 96 }
  const need = h => { if (y + h > H - 66) head() }
  const title = (s, keep = 70) => { need(keep); y += 12; text(s, M, y + 16, 18, 700); y += 30 }
  const state = (s, x, at) => { const [l, bg, col] = { pass: ['Pass', '#dcf3e1', '#0a5a26'], fail: ['Fail', '#fde1df', '#96180f'], na: ['N/A', '#e9ecf0', '#444b55'], skip: ['Not tested', '#e9ecf0', '#444b55'], none: ['Not done', '#fff', '#444b55'] }[s]; c.font = `600 12px ${F}`; const w = c.measureText(l).width + 30; box(x, at - 14, w, 20, 5, bg); c.strokeStyle = col; c.lineWidth = 1.8; c.beginPath(); if (s === 'pass') { c.moveTo(x + 8, at - 4); c.lineTo(x + 11.5, at); c.lineTo(x + 17.5, at - 8) } else if (s === 'fail') { c.moveTo(x + 8.5, at - 8); c.lineTo(x + 16.5, at); c.moveTo(x + 16.5, at - 8); c.lineTo(x + 8.5, at) } else { c.moveTo(x + 8, at - 4); c.lineTo(x + 17, at - 4) } c.stroke(); text(l, x + 23, at, 12, 600, col) }
  const table = (cols, rows) => { const hd = () => { cols.forEach(([l, x]) => text(l, x, y + 11, 11, 400, SOFT)); y += 18; rule(y) }; need(60); hd()
    for (const r of rows) { const ls = r.map((v, i) => typeof v === 'object' ? null : wrap(v, (cols[i + 1]?.[1] ?? R) - cols[i][1] - 12, 13, i ? 400 : 600)), h = Math.max(...ls.map(l => l?.length || 1)) * 17 + 12; if (y + h > H - 66) { head(); hd() } r.forEach((v, i) => ls[i] ? ls[i].forEach((l, n) => text(l, cols[i][1], y + 19 + n * 17, 13, i ? 400 : 600)) : state(v.s, cols[i][1], y + 19)); y += h; rule(y) } }
  const chart = (name, note, runs, key, limit, sym) => { const all = runs.flatMap(r => r.series[key]).map(p => p[1]); if (!all.length) return; need(168); text(name, M, y + 12, 13, 700); c.font = `700 13px ${F}`; text(note, M + c.measureText(name).width + 7, y + 12, 13, 400, SOFT); y += 20
    const s = runs[0].series[key], T = s.at(-1)[0], top = Math.max(...all.map(Math.abs), limit || 0) * 1.08, lo = sym ? -top : key === 'noise' ? Math.floor((Math.min(...all) - 4) / 10) * 10 : 0, h = 112, x0 = M + 30, x1 = R - 74, X = t => x0 + t / T * (x1 - x0), Y = v => y + (top - v) / (top - lo) * h, raw = (top - lo) / 3, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map(m => m * p).find(m => m >= raw)
    for (let v = Math.ceil(lo / st) * st; v <= top; v += st) { c.fillStyle = '#e4e7eb'; c.fillRect(x0, Y(v), x1 - x0, 1); text(+v.toFixed(2), x0 - 6, Y(v) + 4, 10.5, 400, SOFT, 'right') }
    const dt = T > 90 ? 20 : T > 40 ? 10 : 5; for (let t = 0; t < T; t += dt) text(t + ' s', X(t), y + h + 14, 10.5, 400, SOFT, 'center')
    c.strokeStyle = '#2a78d6'; c.lineWidth = sym ? 1.1 : 1.8; c.lineJoin = 'round'; c.beginPath(); s.forEach(([t, v], i) => c[i ? 'lineTo' : 'moveTo'](X(t), Y(v))); c.stroke()
    if (limit) { c.strokeStyle = SOFT; c.lineWidth = 1; c.setLineDash([5, 4]); for (const v of sym ? [limit, -limit] : [limit]) { c.beginPath(); c.moveTo(x0, Y(v)); c.lineTo(x1, Y(v)); c.stroke(); text((sym ? 'Guide ' : 'Limit ') + v, x1 + 6, Y(v) + 4, 10.5, 400, SOFT) } c.setLineDash([]) }
    y += h + 26 }
  // Page 1
  head(); y += 6; block('Lift ride quality and condition report', M, 560, 29, 700, INK, 1.12); y += 14
  const lines = wrap(j.why, 370, 13.5), bh = Math.max(132, 62 + lines.length * 19); box(M, y, W - 2 * M, bh, 10, BLUE); text(j.result === 'Draft' ? 'Not finished' : j.result, M + 22, y + 38, 24, 700, '#fff'); lines.forEach((l, n) => text(l, M + 22, y + 63 + n * 19, 13.5, 400, '#fff'))
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(R - 210, y + 18, 1, bh - 36); text(j.score ?? '–', R - 190, y + 56, 48, 700, '#fff'); c.font = `700 48px ${F}`; text('/ 100', R - 184 + c.measureText(j.score ?? '–').width, y + 56, 15, 600, '#fff'); [['Ride quality', j.rs], ['Car and landings', j.vs], ['Technical checks', j.ts]].filter(x => x[1] != null).forEach(([l, v], n) => { text(l, R - 190, y + 80 + n * 18, 13, 400, '#fff'); text(v + '%', R - 20, y + 80 + n * 18, 13, 600, '#fff', 'right') }); y += bh + 22
  const info = [['Building', ins.building], ['Lift', ins.lift], ['Type', ins.kind], ['Load', ins.load], ['Speed', ins.speed], ['Floors', ins.floors], ['Inspector', ins.inspector], ['Date', day(ins.date)]].filter(x => x[1]), cw = (W - 2 * M) / 4
  for (let i = 0; i < info.length; i += 4) { const row = info.slice(i, i + 4), ls = row.map(r => wrap(r[1], cw - 14, 13.5, 600)); row.forEach((r, n) => { text(r[0], M + n * cw, y + 10, 11, 400, SOFT); ls[n].forEach((l, q) => text(l, M + n * cw, y + 27 + q * 17, 13.5, 600)) }); y += 22 + Math.max(...ls.map(l => l.length)) * 17 }
  const rd = RIDE.map(r => [r, reading(ins, r)]), tested = rd.filter(x => 'value' in x[1]); title(`Ride quality: ${tested.filter(x => x[1].state === 'pass').length} of ${tested.length} tested items passed`)
  table([['Check', M], ['Measured', 322], ['Limit used', 432], ['Source', 550], ['Result', 632]], rd.map(([r, v]) => [r.name, 'value' in v ? `${v.value} ${r.unit}` : '–', `${r.id === 'stop' ? '±' : ''}${ins.limits[r.id]} ${r.unit}${r.id === 'stop' ? '' : ' or less'}`, v.from || '–', { s: v.state }]))
  y += 8; if (rd.some(x => x[1].from === 'Phone')) block('“Phone” values come from an uncalibrated phone without ISO 18738-1 weighting. They are a guide only.', M, W - 2 * M, 11.5, 400, SOFT)
  if (ins.notes) { title('Notes'); block(ins.notes, M, W - 2 * M, 13) }
  // Graphs: the ride with the most horizontal vibration
  const worst = [...ins.runs].sort((a, b) => b.horizontal - a.horizontal)[0]
  if (worst) { const n1 = v => v.toFixed(1); title(`Ride graphs, travelling ${worst.up ? 'up' : 'down'}${ins.runs.length > 1 ? ` (worst of ${ins.runs.length} rides)` : ''}`, 230); chart('Speed', `m/s, highest ${worst.speed.toFixed(2)}`, [worst], 'speed'); chart('Horizontal vibration', `milli-g, ${n1(worst.horizontal)} peak-to-peak, largest at ${Math.round(worst.knock)} s`, [worst], 'horizontal', ins.limits.horizontal / 2, true); if (worst.series.noise) chart('Noise in the car', `dB(A), highest ${n1(worst.noise)}`, [worst], 'noise', +ins.limits.noise) }
  for (const g of active(ins)) {
    const st = states(ins, g), n = st.filter(x => x === 'pass' || x === 'fail').length; title(`${g.name}: ${st.filter(x => x === 'pass').length} of ${n} checked items passed`, 130)
    if (g.id === 'ropes') {
      const rs = ropeState(ins), t = [['car', 'Car side'], ['cwt', 'Counterweight side']].map(([k, l]) => [l, tension(ins, k)]).filter(x => !x[1].empty), swing = ins.ropes.method === 'swings', u = swing ? 's for 10 swings' : ins.ropes.unit
      if (rs !== 'skip' && t.length) { block(`Rope tension, limit ±${ins.limits.rope}% from the average${ins.ropes.at ? '. ' + ins.ropes.at : ''}`, M, W - 2 * M, 13, 600); y += 6
        table([['Rope', M], ['Reading', 250], ['From average', 432], ['Result', 632]], t.flatMap(([l, x]) => x.rows.map((r, q) => [`${l}, rope ${q + 1}`, r.v == null ? '–' : `${r.v} ${u}`, r.dev == null ? '–' : `${r.dev > 0 ? '+' : r.dev < 0 ? '−' : ''}${Math.abs(r.dev).toFixed(1)}% ${Math.abs(r.dev) < .05 ? '' : r.dev > 0 ? 'tighter' : 'looser'}`, { s: r.state }]))); y += 14 }
      else table([['Check', M], ['Finding', 250], ['Result', 632]], [['Rope tension', '–', { s: rs }]])
    }
    table([['Check', M], ['Finding', 250], ['Result', 632]], g.checks.map(v => { const s = ins.visual[v.id] || 'none'; return [v.name, ins.snags.filter(x => x.from === v.id).map(x => (x.title || 'Snag') + (x.status === 'fixed' ? ' (fixed)' : '')).join('. ') || (s === 'pass' ? 'No defects found' : '–'), { s }] }))
  }
  // Snags
  if (ins.snags.length) title(`Snag list: ${j.open} open, ${ins.snags.length - j.open} fixed`, 190)
  for (const [n, s] of ins.snags.entries()) {
    const pics = (await Promise.all([...s.photos.map(p => [p, 'Before']), ...s.after.map(p => [p, 'After'])].map(async ([p, l]) => [await image(p), l]))).filter(p => p[0]), rows = [['Where', s.where], ['Action', s.action], ['Responsible', s.who], ['Due', day(s.due)], ['Status', s.status === 'fixed' ? 'Fixed' : 'Open']].filter(r => r[1]), tl = wrap(`${n + 1}. ${s.title || 'Snag'}`, W - 2 * M - 110, 14.5, 700), rl = rows.map(r => wrap(r[1], W - 2 * M - 100, 13))
    need(Math.min(700, 28 + tl.length * 19 + rl.flat().length * 18 + (pics.length ? 150 : 0))); y += 8; const lv = LEVELS.find(l => l[0] === s.level)[1], [bg, col] = { critical: ['#fde1df', '#96180f'], major: ['#ffe4d3', '#823204'], minor: ['#fff0c9', '#634500'] }[s.level]; c.font = `700 12px ${F}`; const w = c.measureText(lv).width + 18; box(R - w, y, w, 21, 5, bg); text(lv, R - 9, y + 15, 12, 700, col, 'right')
    tl.forEach(l => { text(l, M, y + 15, 14.5, 700); y += 19 }); y += 3; rows.forEach((r, q) => rl[q].forEach((l, z) => { if (y + 18 > H - 66) head(); if (!z) text(r[0], M, y + 13, 13, 400, SOFT); text(l, M + 92, y + 13, 13); y += 18 }))
    for (let q = 0; q < pics.length; q += 4) { need(134); y += 6; pics.slice(q, q + 4).forEach(([im, l], z) => { const x = M + z * 176, k = Math.min(166 / im.width, 104 / im.height); c.drawImage(im, x, y, im.width * k, im.height * k); text(l, x, y + 120, 11, 400, SOFT) }); y += 124 } y += 8; rule(y)
  }
  need(130); y += 26; for (const [n, [k, l]] of [['inspector', 'Inspector'], ['client', 'Client or main contractor']].entries()) { const x = M + n * 360, s = ins.sign[k] || {}, im = s.img && await image(s.img); if (im) { const z = Math.min(300 / im.width, 56 / im.height); c.drawImage(im, x, y + 56 - im.height * z, im.width * z, im.height * z) } c.fillStyle = INK; c.fillRect(x, y + 58, 334, 1.2); text(l, x, y + 76, 13, 700); text([s.name, day(s.date)].filter(Boolean).join(', ') || 'Name, signature, date', x, y + 93, 12.5, 400, SOFT, 'left', 330) }
  out.forEach((e, n) => { c = e.getContext('2d'); text('Not a statutory safety inspection. Use a calibrated instrument for official ride acceptance.', M, H - 32, 10.5, 400, SOFT); text(`Page ${n + 1} of ${out.length}`, R, H - 32, 10.5, 400, SOFT, 'right') })
  return out
}
export async function pdf(canvases, title = 'Lift inspection report') {
  const enc = new TextEncoder(), parts = [], at = []; let len = 0; const put = b => { b = typeof b === 'string' ? enc.encode(b) : b; parts.push(b); len += b.length }, obj = (n, f) => { at[n] = len; put(n + ' 0 obj\n'); f(); put('\nendobj\n') }, n = canvases.length
  put('%PDF-1.4\n'); obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => put(`<</Type/Pages/Count ${n}/Kids[${canvases.map((_, i) => 4 + i * 3 + ' 0 R').join(' ')}]>>`)); obj(3, () => put(`<</Producer(LiftCheck)/Title<FEFF${[...Array(title.length).keys()].map(i => title.charCodeAt(i).toString(16).padStart(4, '0')).join('')}>>>`))
  for (const [i, c] of canvases.entries()) { const o = 4 + i * 3, jpg = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .88))).arrayBuffer()), draw = 'q 595.28 0 0 841.89 0 0 cm /I Do Q'
    obj(o, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${o + 2} 0 R>>>>/Contents ${o + 1} 0 R>>`)); obj(o + 1, () => put(`<</Length ${draw.length}>>stream\n${draw}\nendstream`)); obj(o + 2, () => { put(`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`); put(jpg); put('\nendstream') }) }
  const x = len; put(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map(v => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${at.length}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`)
  return new Blob(parts, { type: 'application/pdf' })
}
