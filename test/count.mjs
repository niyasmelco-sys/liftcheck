// Checks exactly what the anonymous counter sends. Uses a made-up code; every request is caught here, none leaves.
import { createRequire } from 'node:module'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
import { build, preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const make = async code => { process.env.VITE_COUNT_CODE = code; process.env.VITE_COUNT_HOST = 'localhost'; const outDir = mkdtempSync(tmpdir() + '/liftcheck-count-'); await build({ logLevel: 'error', build: { outDir } }); const s = await preview({ build: { outDir }, preview: { port: 0 }, logLevel: 'error' }); return `http://localhost:${s.httpServer.address().port}/` }
const b = await chromium.launch(), gif = Buffer.from('R0lGODlhAQABAAAAACwAAAAAAQABAAA=', 'base64')
const visit = async (url, init, up = true) => { const c = await b.newContext(), hits = [], state = { up }; await c.route(u => u.hostname !== 'localhost', r => { hits.push({ url: r.request().url(), ref: r.request().headers().referer }); return state.up ? r.fulfill({ contentType: 'image/gif', body: gif }) : r.abort() }); if (init) await c.addInitScript(init); const p = await c.newPage(); await p.goto(url); await p.waitForSelector('.hero'); await p.waitForTimeout(600); return { p, hits, state, names: () => hits.map(h => new URL(h.url).searchParams.get('p')) } }
const url = await make('test-code'), off = await make('')
let v = await visit(url); assert.deepEqual(v.names(), ['liftcheck-opened']); assert.equal(v.hits[0].ref, undefined); const u = new URL(v.hits[0].url); assert.equal(u.host, 'test-code.goatcounter.com'); assert.deepEqual([...u.searchParams.keys()], ['p', 'e', 'rnd'])
await v.p.getByRole('button', { name: 'Open the sample inspection' }).click(); await v.p.waitForSelector('.pages img'); await v.p.reload(); await v.p.waitForTimeout(600); assert.equal(v.hits.length, 1)
for (let n = 0; n < 2; n++) { await v.p.evaluate(() => { dispatchEvent(new Event('appinstalled')) }); await v.p.waitForTimeout(250) } assert.deepEqual(v.names(), ['liftcheck-opened', 'liftcheck-installed'])
await v.p.goto(url + '#/settings'); await v.p.getByLabel('Count this device').uncheck(); await v.p.evaluate(() => localStorage.removeItem('liftcheck-day')); await v.p.reload(); await v.p.waitForTimeout(500); assert.equal(v.hits.length, 2); assert.equal(await v.p.getByLabel('Count this device').isChecked(), false)
v = await visit(url, null, false); v.state.up = true; await v.p.reload(); await v.p.waitForTimeout(600); assert.equal(v.hits.length, 2) // tried again after no internet
v = await visit(url, () => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true })); assert.equal(v.hits.length, 0)
v = await visit(off); assert.equal(v.hits.length, 0); console.log('counter sends only opens and installs, and nothing when off'); process.exit(0)
