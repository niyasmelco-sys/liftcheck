// Drives the built app like a person: node test/ui.mjs phone|small|tablet|web
import { createRequire } from 'node:module'
import http from 'node:http'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { example } from '../src/ride.js'
const { chromium } = createRequire(import.meta.url)('playwright')
const name = process.argv[2] || 'phone', [w, h] = { phone: [390, 844], small: [320, 568], tablet: [820, 1180], web: [1280, 800] }[name], out = process.env.SHOTS || 'test/shots'; await mkdir(out, { recursive: true })
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webmanifest: 'application/json', woff2: 'font/woff2' }
const s = http.createServer(async (q, r) => { let f = q.url.split('?')[0]; if (f === '/') f = '/index.html'; try { const d = await readFile('dist' + f); r.setHeader('content-type', T[f.split('.').pop()] || ''); r.end(d) } catch { r.statusCode = 404; r.end() } }).listen(0)
const U = `http://localhost:${s.address().port}/`, b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: name !== 'web', acceptDownloads: true }), p = await c.newPage(), bad = []
p.setDefaultTimeout(8000); p.on('pageerror', e => bad.push(e.message)); p.on('console', m => m.type() === 'error' && bad.push(m.text()))
const btn = (n, exact = true) => p.getByRole('button', { name: n, exact }).first(), tab = async n => { await p.locator('.tabs a', { hasText: n }).click(); await p.waitForTimeout(150) }
const fits = async l => { const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('button,.tabs a,.parts a,select')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 43.5).map(e => e.textContent.slice(0, 20)), cut: [...document.querySelectorAll('button,.tag,.tabs a,h1,h2,h3,label span')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 2).map(e => e.textContent.slice(0, 30)) })); assert.deepEqual(r, { over: 0, small: [], cut: [] }, l) }
const shot = (l, full = false) => p.screenshot({ path: `${out}/${name}-${l}.png`, fullPage: full })
await p.goto(U); await p.waitForSelector('.empty'); assert.equal(await p.locator('.hero').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(10, 102, 112)'); await fits('home'); await shot('0-home')
// A new inspection, by hand
await btn('New inspection').click(); await p.getByLabel('Building or project').fill('மத்திய கோபுரம் Tower'); await p.getByLabel('Lift number').fill('L2'); await p.getByLabel('Inspector').fill('Test Person'); await fits('details'); await shot('1-details')
await tab('Ride'); await fits('ride'); await shot('2-ride')
await btn('Start ride test').click(); await p.waitForTimeout(2300); assert.match(await p.locator('.test').innerText(), /No motion readings/); await btn('Stop').click(); assert.match(await p.locator('.test').innerText(), /No motion readings arrived/)
// A simulated ride through the real sensor event
const ride = example({ knock: 16, D: 12 }).samples
await btn('Start ride test').click(); await p.waitForTimeout(100)
await p.evaluate(sm => { const real = performance.now.bind(performance), t0 = real(); let i = 0; performance.now = () => i ? t0 + sm[i - 1][0] * 1000 : real(); for (const [, x, y, z] of sm) { i++; const e = new Event('devicemotion'); e.accelerationIncludingGravity = { x, y, z }; dispatchEvent(e) } }, ride)
await p.waitForTimeout(400); await shot('3-live'); await btn('Stop').click(); await p.waitForSelector('.figs'); const figs = await p.locator('.figs').innerText(); assert.match(figs, /1\.7\d m\/s/); assert.match(figs, /1[12]\.\d m\n/); await fits('ride result'); await shot('4-ride-result', true)
await btn('Keep this ride').click(); await p.waitForSelector('details.card'); await p.getByLabel('Value, dB(A)').first().fill('52'); await p.getByLabel('Value, dB(A)').nth(1).fill('66'); await p.getByLabel('Value, mm').fill('4'); await btn('Add to snag list').click()
// Checks, segment by segment
await tab('Checks'); const parts = await p.locator('.parts a').allInnerTexts(); assert.equal(parts.length, 5); await fits('checks')
for (const [n, part] of ['Car and landings', 'Ropes', 'Machine room', 'Shaft', 'Pit'].entries()) {
  await p.locator('.parts a', { hasText: part }).click(); await p.waitForTimeout(120)
  if (part === 'Ropes') { await p.getByLabel('Number of ropes').selectOption('5'); for (const [k, v] of [150, 152, 149, 171, 150].entries()) await p.getByLabel(`Car side, rope ${k + 1}, kg`).fill(String(v)); assert.match(await p.locator('.ropes').innerText(), /\+10\.8%\s*Too tight/); await fits('ropes'); await p.locator('.card').first().scrollIntoViewIfNeeded(); await shot('5-ropes', true); await btn('Add to snag list').click() }
  for (const q of await p.locator('.checks .seg .pass').all()) await q.click()
  if (n === 0) { await p.locator('.checks .fail').first().click(); await p.getByLabel('Defect').fill('Scratch on rear panel'); await p.locator('.snag input[type=file]').nth(1).setInputFiles('public/icon-512.png'); await p.waitForSelector('.thumb'); await fits('snag'); await shot('6-snag') }
  if (part === 'Pit') { const li = p.locator('.checks>li', { hasText: 'Buffers' }); await li.locator('.fail').first().click(); assert.equal(await li.locator('.critical').getAttribute('aria-pressed'), 'true'); await fits('pit'); await shot('7-pit') }
}
await tab('Report'); await p.waitForSelector('.pages img'); assert.match(await p.locator('.result').innerText(), /Not accepted[\s\S]*1 critical/)
await tab('Snags'); assert.equal(await p.locator('.fold').count(), 4); await p.locator('.fold', { hasText: 'Buffers' }).click(); await btn('Mark as fixed').click(); await fits('snags'); await shot('8-snags')
await tab('Report'); await p.waitForSelector('.pages img'); assert.match(await p.locator('.result').innerText(), /Accepted with snags/)
const cv = await p.locator('.sign canvas').first(); await cv.scrollIntoViewIfNeeded(); const bx = await cv.boundingBox(); await p.mouse.move(bx.x + 30, bx.y + 50); await p.mouse.down(); await p.mouse.move(bx.x + 120, bx.y + 20, { steps: 6 }); await p.mouse.move(bx.x + 200, bx.y + 60, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(900); await fits('report'); assert.match(await p.locator('.sign').first().innerText(), /Signed/)
// Saved after reload
await p.reload(); await p.waitForSelector('.pages img'); assert.match(await p.locator('h1').innerText(), /Lift L2/); assert.match(await p.locator('.sign').first().innerText(), /Signed/)
if (name === 'web') { const [d] = await Promise.all([p.waitForEvent('download'), btn('Share or save PDF').click()]); await d.saveAs(out + '/made.pdf'); assert.match(d.suggestedFilename(), /^LiftCheck .*L2.*\.pdf$/); assert.equal(readFileSync(out + '/made.pdf').subarray(0, 5).toString(), '%PDF-') }
// Sample and settings
await btn('All lifts').click(); await btn('Open the sample inspection').click(); await p.waitForSelector('.pages img'); await p.waitForTimeout(500); await fits('sample'); await shot('9-report'); assert.match(await p.locator('.result').innerText(), /Accepted with snags/)
if (name === 'web') { const [d] = await Promise.all([p.waitForEvent('download'), btn('Share or save PDF').click()]); await d.saveAs(out + '/sample.pdf'); for (const [n, im] of (await p.locator('.pages img').all()).entries()) await writeFile(`${out}/page${n + 1}.jpg`, Buffer.from(await im.evaluate(async e => { const q = new Uint8Array(await (await fetch(e.src)).arrayBuffer()); let t = ''; for (const x of q) t += String.fromCharCode(x); return btoa(t) }), 'base64')) }
await btn('All lifts').click(); await shot('a-list'); assert.equal(await p.locator('.list li').count(), 2); await btn('Settings').click(); await fits('settings')
for (const [hue, rgb] of [['Teal', 'rgb(10, 102, 112)'], ['Graphite', 'rgb(44, 50, 59)'], ['Blue', 'rgb(31, 79, 216)'], ['Teal', 'rgb(10, 102, 112)']]) { await btn(hue).click(); await p.waitForTimeout(80); assert.equal(await p.locator('.bar').evaluate(e => getComputedStyle(e).backgroundColor), rgb) }
await p.reload(); await p.waitForSelector('.hues'); await p.waitForTimeout(100); assert.equal(await btn('Teal').getAttribute('aria-pressed'), 'true')
for (const hue of ['Teal', 'Graphite']) { await btn(hue).click(); await btn('All lifts').click(); await shot('c-home-' + hue); await p.locator('.list button').first().click(); await p.waitForSelector('.pages img'); await p.waitForTimeout(900); await shot('c-report-' + hue); if (hue === 'Teal') { const px = await p.locator('.pages img').first().evaluate(e => { const c = document.createElement('canvas'); c.width = e.naturalWidth; c.height = e.naturalHeight; const x = c.getContext('2d'); x.drawImage(e, 0, 0); return [...x.getImageData(1000, 340, 1, 1).data] }); assert.ok(Math.abs(px[0] - 10) < 14 && Math.abs(px[1] - 102) < 14, 'report colour ' + px) } await btn('All lifts').click(); await btn('Settings').click() }
 await btn('Start calibration').click(); await p.waitForTimeout(1200); await p.getByLabel('Meter reading, dB(A)').fill('60'); await btn('Save calibration').click(); assert.match(await p.locator('.page').innerText(), /Microphone calibrated/); await shot('b-settings', true)
if (name === 'web') { const [d] = await Promise.all([p.waitForEvent('download'), btn('Save a backup').click()]); await d.saveAs(out + '/b.json'); const c2 = await b.newContext(), p2 = await c2.newPage(); await p2.goto(U + '#/settings'); await p2.locator('input[accept*=json]').setInputFiles(out + '/b.json'); await p2.waitForFunction(() => /2 inspections added/.test(document.body.innerText)); await p.goto(U); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500); await c.setOffline(true); await p.reload(); await p.waitForSelector('.list li'); const cd = await c.newCDPSession(p); assert.deepEqual((await cd.send('Page.getInstallabilityErrors')).installabilityErrors.filter(e => e.errorId !== 'in-incognito'), []) ; await c.setOffline(false) }
await p.goto(U); await p.locator('.list button').last().click(); await tab('Details'); await btn('Delete inspection').click(); await btn('Tap again to delete').click(); await p.waitForFunction(() => document.querySelectorAll('.list li').length === 1)
assert.deepEqual(bad, []); console.log(name, 'all good'); process.exit()
