// Printable QR card for a link: node scripts/qr.mjs https://your-link out/card.png
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import QR from 'qrcode'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { COLORS, mark } from '../src/logo.js'
const { chromium } = createRequire(import.meta.url)('playwright'), [url, out] = process.argv.slice(2), c = COLORS.teal
const code = await QR.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: { dark: '#06343a' } })
const font = w => `@font-face{font-family:B;font-weight:${w};src:url(data:;base64,${readFileSync(`node_modules/@fontsource/barlow/files/barlow-latin-${w}-normal.woff2`).toString('base64')})}`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 880 }, deviceScaleFactor: 2 })
await p.setContent(`<style>${font(400)}${font(600)}${font(700)}body{margin:0;height:880px;box-sizing:border-box;padding:46px 60px;background:${c.main};color:#fff;font:400 23px/1.35 B}header{display:flex;align-items:center;gap:16px}header svg{width:74px}h1{margin:0;font-size:52px;line-height:1}h2{margin:20px 0 24px;font-size:29px;line-height:1.2;font-weight:600}.qr svg{width:480px;height:480px;border-radius:22px;display:block}p{margin:22px 0 0}b{font-weight:700}small{display:block;font-size:18px;margin-top:6px}</style>
<header><svg viewBox="18 4 64 92">${mark(c)}</svg><h1>LiftCheck</h1></header><h2>Lift ride quality, rope tension and condition checks</h2><div class="qr">${code}</div><p><b>Scan with your phone camera. Free.</b><small>Test version. Not a safety inspection.</small></p>`)
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200)
const png = PNG.sync.read(await p.screenshot({ path: out }))
assert.equal(jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data, url); console.log('scans as', url); process.exit(0)
