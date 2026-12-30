// Draws every icon from src/logo.js
import { createRequire } from 'node:module'
import { COLORS, mark } from '../src/logo.js'
const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage()
const shot = async (path, s, k, bg = '#1f4fd8', inner = mark()) => { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>body{margin:0;height:100vh;display:grid;place-items:center;background:${bg}}svg{width:${k * 100}%;display:block}</style><svg viewBox="0 0 100 100">${inner}</svg>`); await p.screenshot({ path, omitBackground: bg === 'transparent' }) }
await shot('public/icon-192.png', 192, .86); await shot('public/icon-512.png', 512, .86); await shot('public/icon-maskable.png', 512, .66); await shot('public/apple-touch-icon.png', 180, .84)
await shot('assets/icon-only.png', 1024, .84); await shot('assets/icon-foreground.png', 1024, .54, 'transparent'); await shot('assets/splash.png', 2732, .26)
for (const [k, c] of Object.entries(COLORS)) await shot(`assets/logo-${k}.png`, 1024, .84, c.main, mark(c))
await p.setViewportSize({ width: 1500, height: 560 }); await p.setContent(`<body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);gap:40px;padding:50px;font:600 34px sans-serif;text-align:center;color:#15181d">${Object.values(COLORS).map(c => `<div><svg viewBox="0 0 100 100" style="width:360px;border-radius:22%;background:${c.main}">${mark(c)}</svg><p style="margin:22px 0 0">${c.name}</p></div>`).join('')}</body>`); await p.screenshot({ path: process.argv[2] }); await b.close()
