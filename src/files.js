import { Capacitor } from '@capacitor/core'
import { Share } from '@capacitor/share'
import { Directory, Filesystem } from '@capacitor/filesystem'
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob) })
// The share sheet in the installed app and on phones, a download on a computer
export async function hand(blob, name) {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({ path: name, data: await b64(blob), directory: Directory.Cache })
    try { await Share.share({ title: name, files: [uri] }) } catch (e) { if (!/cancel/i.test(e?.message || '')) throw e }
    return
  }
  const f = new File([blob], name, { type: blob.type })
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f], title: name }) } catch (e) { if (e.name === 'AbortError') return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
// Redrawing a photo makes it smaller and strips its location data
export async function photo(file, size = 1100, type = 'image/jpeg') {
  const url = URL.createObjectURL(file)
  try { const im = new Image(); im.src = url; await im.decode(); const k = Math.min(1, size / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL(type, .8) } finally { URL.revokeObjectURL(url) }
}
