// Bildergalerie der Kreativwerkstatt – lokal in IndexedDB (Bilder sind zu groß für localStorage).
// Fällt IndexedDB aus (z. B. privates Surfen oder eingebettete Vorschau), bleibt alles im Speicher,
// solange die App offen ist. Nichts verlässt das Gerät.
const DB = 'tupfelland';
const STORE = 'gallery';
const MAX_PICTURES = 60;

let dbp = null;
const memory = new Map();

function open() {
  if (dbp) return dbp;
  dbp = new Promise(resolve => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch (_) { resolve(null); }
  });
  return dbp;
}

function tx(db, mode, fn) {
  return new Promise((ok, err) => {
    const t = db.transaction(STORE, mode);
    const st = t.objectStore(STORE);
    const r = fn(st);
    t.oncomplete = () => ok(r && 'result' in r ? r.result : undefined);
    t.onerror = () => err(t.error);
    t.onabort = () => err(t.error);
  });
}

/** Bild speichern: { id, image: Blob, thumb: Blob, page, bg, updated } */
export async function savePicture(p) {
  const rec = { ...p, updated: Date.now() };
  const db = await open();
  if (!db) { memory.set(rec.id, rec); return; }
  try { await tx(db, 'readwrite', st => st.put(rec)); }
  catch (_) { memory.set(rec.id, rec); }
  prune();
}

export async function listPictures() {
  const db = await open();
  let all = [...memory.values()];
  if (db) {
    try { all = all.concat(await tx(db, 'readonly', st => st.getAll()) || []); } catch (_) {}
  }
  return all.sort((a, b) => b.updated - a.updated);
}

export async function getPicture(id) {
  if (memory.has(id)) return memory.get(id);
  const db = await open();
  if (!db) return null;
  try { return await tx(db, 'readonly', st => st.get(id)); } catch (_) { return null; }
}

export async function deletePicture(id) {
  memory.delete(id);
  const db = await open();
  if (db) { try { await tx(db, 'readwrite', st => st.delete(id)); } catch (_) {} }
}

export async function clearPictures() {
  memory.clear();
  const db = await open();
  if (db) { try { await tx(db, 'readwrite', st => st.clear()); } catch (_) {} }
}

/** Ältere Bilder über der Obergrenze entfernen (Speicher schonen). */
async function prune() {
  const all = await listPictures();
  for (const p of all.slice(MAX_PICTURES)) await deletePicture(p.id);
}

/** Speichernutzung schätzen (für den Elternbereich). */
export async function usage() {
  const all = await listPictures();
  const bytes = all.reduce((n, p) => n + (p.paint?.size || p.image?.size || 0) + (p.thumb?.size || 0), 0);
  return { count: all.length, bytes };
}
