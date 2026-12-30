import { analyse, aLevel } from './ride.js'
// Microphone level in dB, corrected by the person's own calibration
export async function listen(cal, onLevel) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
  const ctx = new AudioContext(); await ctx.resume(); const an = ctx.createAnalyser(); an.fftSize = 8192; an.smoothingTimeConstant = 0; ctx.createMediaStreamSource(stream).connect(an)
  const bins = new Float32Array(an.frequencyBinCount), t = setInterval(() => { an.getFloatFrequencyData(bins); const v = aLevel(bins, ctx.sampleRate) + (cal || 0); if (isFinite(v) && v > (cal || 0) - 110) onLevel(v) }, 125)
  return () => { clearInterval(t); stream.getTracks().forEach(x => x.stop()); ctx.close() }
}
// Must be called straight from a tap, because iPhone asks for permission
export async function recordRide(cal, onTick) {
  const D = window.DeviceMotionEvent; if (!D) throw Error('This device has no motion sensor. Use a phone or tablet.')
  // Some browsers answer 'denied' yet still send readings, so only the readings decide.
  let refused = false; if (D.requestPermission) try { refused = await D.requestPermission() !== 'granted' } catch { refused = true }
  const samples = [], noise = []; let t0 = null, stopMic, lock, micError = ''
  const on = e => { const a = e.accelerationIncludingGravity; if (a?.x == null) return; const t = performance.now() / 1000; t0 ??= t; samples.push([t - t0, a.x, a.y, a.z]) }
  addEventListener('devicemotion', on)
  const begun = performance.now(), wake = async () => { try { lock = await navigator.wakeLock?.request('screen') } catch { /* optional */ } }; wake()
  if (cal != null) try { stopMic = await listen(cal, v => noise.push([+((performance.now() / 1000) - (t0 ?? 0)).toFixed(2), +v.toFixed(1)])) } catch { micError = 'The microphone was not available, so noise was not measured.' }
  const timer = setInterval(() => onTick({ secs: Math.floor((performance.now() - begun) / 1000), samples, refused, quiet: !samples.length && performance.now() - begun > 2000 }), 150)
  const close = () => { removeEventListener('devicemotion', on); clearInterval(timer); stopMic?.(); lock?.release?.() }
  return { cancel: close, stop: () => { close(); return { ...build(samples, noise), micError } } }
}
export function build(samples, noise = []) {
  const r = analyse(samples); if (r.error) return r
  const tidy = noise.filter(x => x[0] >= 0); if (tidy.length > 8) { r.noise = Math.max(...tidy.map(x => x[1])); r.series.noise = tidy.filter((_, i) => i % Math.ceil(tidy.length / 480) === 0) }
  return r
}
