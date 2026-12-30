// LinkedIn post picture, 1080 x 1350, from the live build: node scripts/linkedin.mjs https://your-link out/post.png
import { createRequire } from 'node:module'
import http from 'node:http'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import QR from 'qrcode'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { COLORS, mark } from '../src/logo.js'
const { chromium } = createRequire(import.meta.url)('playwright'), [url, out] = process.argv.slice(2), c = COLORS.teal
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2' }
const s = http.createServer((q, r) => { const f = q.url === '/' ? '/index.html' : q.url; try { const d = readFileSync('dist' + f); r.setHeader('content-type', T[f.split('.').pop()] || ''); r.end(d) } catch { r.statusCode = 404; r.end() } }).listen(0)
const b = await chromium.launch(), a = await b.newPage({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 2 })
await a.goto(`http://localhost:${s.address().port}/`); await a.getByRole('button', { name: 'Open the sample inspection' }).click(); await a.waitForSelector('.pages img')
const report = (await a.screenshot()).toString('base64')
await a.locator('.tabs a', { hasText: 'Checks' }).click(); await a.locator('.parts a', { hasText: 'Ropes' }).click(); await a.waitForSelector('.ropes'); await a.evaluate(() => scrollTo(0, document.querySelector('.ropes').getBoundingClientRect().top + scrollY - 150)); await a.waitForTimeout(300)
const ropes = (await a.screenshot()).toString('base64'), code = await QR.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 3, color: { dark: '#06343a' } })
const font = w => `@font-face{font-family:B;font-weight:${w};src:url(data:;base64,${readFileSync(`node_modules/@fontsource/barlow/files/barlow-latin-${w}-normal.woff2`).toString('base64')})}`
const p = await b.newPage({ viewport: { width: 1080, height: 1350 } })
await p.setContent(`<style>${font(400)}${font(600)}${font(700)}*{box-sizing:border-box}body{margin:0;height:1350px;position:relative;overflow:hidden;background:${c.main};color:#fff;font:400 30px/1.35 B}
header{position:absolute;left:70px;top:62px;display:flex;align-items:center;gap:16px;font:700 44px B}header svg{width:52px}h1{position:absolute;left:70px;top:166px;width:940px;margin:0;font:700 82px/1.02 B;letter-spacing:-.01em}
.ph{position:absolute;top:390px;width:330px;border:9px solid #06343a;border-radius:40px;overflow:hidden;background:#fff}.ph img{display:block;width:100%}.foot{position:absolute;left:0;right:0;bottom:0;height:356px;background:#fff;color:#15181d;padding:28px 70px;display:flex;gap:30px;align-items:center}.foot svg{width:312px;height:312px;display:block;flex:none}.foot b{display:block;font:700 42px/1.1 B;margin-bottom:12px}.foot small{display:block;font-size:24px;color:#535a64;margin-top:12px}
ul{position:absolute;left:790px;top:420px;width:250px;margin:0;padding:0;list-style:none;font:600 32px/1.15 B;display:grid;gap:24px}</style>
<header><svg viewBox="18 4 64 92">${mark(c)}</svg>LiftCheck</header><h1>Check a lift with your phone. Get a PDF report.</h1>
<div class="ph" style="left:70px"><img src="data:image/png;base64,${report}"></div><div class="ph" style="left:425px"><img src="data:image/png;base64,${ropes}"></div>
<ul><li>Ride quality</li><li>Rope tension</li><li>Machine room</li><li>Shaft and pit</li><li>Car finish</li><li>Snags with photos</li></ul>
<div class="foot">${code}<div><b>Scan to try it free</b>Android, iPhone, tablet and computer<small>Test version with sample data shown. A guide only, not a safety inspection.</small></div></div>`)
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250)
const png = PNG.sync.read(await p.screenshot({ path: out })); const cut = new PNG({ width: 460, height: 350 }); PNG.bitblt(png, cut, 0, 1000, 460, 350); assert.equal(jsQR(new Uint8ClampedArray(cut.data), 460, 350)?.data, url); console.log('scans as', url); process.exit(0)
