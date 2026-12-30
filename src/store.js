// Everything stays on this device, in IndexedDB.
import { blankSettings, newInspection } from './logic.js'
const open = new Promise((ok, no) => { const r = indexedDB.open('liftcheck', 1); r.onupgradeneeded = () => { r.result.createObjectStore('inspections', { keyPath: 'id' }); r.result.createObjectStore('kv') }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
const run = async (s, mode, f) => { const db = await open; return new Promise((ok, no) => { const t = db.transaction(s, mode), q = f(t.objectStore(s)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error) }) }
export const loadAll = async () => (await run('inspections', 'readonly', s => s.getAll())).map(i => ({ ...newInspection(), ...i })).sort((a, b) => b.made - a.made)
export const save = i => run('inspections', 'readwrite', s => s.put(i))
export const remove = id => run('inspections', 'readwrite', s => s.delete(id))
export const loadSettings = async () => { const s = await run('kv', 'readonly', x => x.get('settings')); return { ...blankSettings, ...s, limits: { ...blankSettings.limits, ...s?.limits } } }
export const saveSettings = v => run('kv', 'readwrite', s => s.put(v, 'settings'))
export function readBackup(text) {
  const b = JSON.parse(text); if (b.app !== 'liftcheck' || !Array.isArray(b.inspections)) throw Error('not a backup')
  return b.inspections.filter(i => i && typeof i.id === 'string' && Array.isArray(i.snags) && Array.isArray(i.runs) && i.sign && i.visual && i.entered && i.skipped && i.limits).map(i => ({ ...newInspection(), ...i }))
}
