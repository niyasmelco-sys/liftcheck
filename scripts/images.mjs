// Draws every icon from src/logo.js
import { createRequire } from 'node:module'
import { mark } from '../src/logo.js'
const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage()
const shot = async (path, s, k, bg = '#1f4fd8', inner = mark()) => { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>body{margin:0;height:100vh;display:grid;place-items:center;background:${bg}}svg{width:${k * 100}%;display:block}</style><svg viewBox="0 0 100 100">${inner}</svg>`); await p.screenshot({ path, omitBackground: bg === 'transparent' }) }
await shot('public/icon-192.png', 192, .86); await shot('public/icon-512.png', 512, .86); await shot('public/icon-maskable.png', 512, .66); await shot('public/apple-touch-icon.png', 180, .84)
await shot('assets/icon-only.png', 1024, .84); await shot('assets/icon-foreground.png', 1024, .54, 'transparent'); await shot('assets/splash.png', 2732, .26)
await p.setViewportSize({ width: 1200, height: 420 }); await p.setContent(`<body style="margin:0;background:#fff;display:flex;gap:40px;align-items:center;padding:30px">${[340, 160, 72, 36].map((s, i) => `<svg viewBox="0 0 100 100" style="width:${s}px;border-radius:${i === 1 ? 50 : 22}%;background:#1f4fd8">${mark()}</svg>`).join('')}</body>`); await p.screenshot({ path: process.argv[2] }); await b.close()
