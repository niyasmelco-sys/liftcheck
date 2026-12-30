import { Capacitor } from '@capacitor/core'
// Anonymous count of opens and installs for the public web address only, never in the Android or iPhone app files.
// CODE is the site code of a GoatCounter account (CODE.goatcounter.com). Empty means nothing is counted.
const CODE = import.meta.env.VITE_COUNT_CODE ?? 'mohamedbeo', HOST = import.meta.env.VITE_COUNT_HOST ?? 'niyasmelco-sys.github.io'
export const counting = !!CODE && !Capacitor.isNativePlatform() && location.hostname === HOST
// These notes stay in this browser and are never sent
const get = k => { try { return localStorage.getItem('liftcheck-' + k) } catch { return null } }
const put = (k, v) => { try { localStorage.setItem('liftcheck-' + k, v) } catch { /* storage blocked */ } }
export const countOn = () => get('count') !== 'off'
export const setCount = on => put('count', on ? 'on' : 'off')
// Only these two fixed names are ever sent: nothing an inspector enters or measures
const send = (name, done) => {
  if (!counting || !countOn() || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return
  const i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = done
  i.src = `https://${CODE}.goatcounter.com/count?${new URLSearchParams({ p: name, e: 'true', rnd: Math.random().toString(36).slice(2, 8) })}`
}
const installed = () => get('installed') || send('liftcheck-installed', () => put('installed', '1'))
export function startCounting() {
  if (!counting) return
  addEventListener('appinstalled', installed)
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) installed() // iPhones only tell us this way
  const today = new Date().toDateString(); if (get('day') !== today) send('liftcheck-opened', () => put('day', today))
}
