// Sprachausgabe: spielt vorproduzierte Aufnahmen (audio/voice/<id>.mp3) über die Audio-Engine.
// Keine Browser-Sprachsynthese. Eine neue Zeile ersetzt die laufende, damit sich nichts überlagert.
import { audio, duck } from './audio.js';

const cache = new Map();
let current = null;
let queueToken = 0;

const MAX_CACHED = 32; // dekodierte Aufnahmen im Speicher (schont ältere iPads)

function load(id) {
  if (cache.has(id)) {
    // zuletzt benutzt → ans Ende (einfache LRU)
    const p = cache.get(id);
    cache.delete(id);
    cache.set(id, p);
    return p;
  }
  const ctx = audio.ctx;
  if (!ctx) return Promise.resolve(null);
  const p = fetch(`audio/voice/${id}.mp3`)
    .then(r => { if (!r.ok) throw new Error(id); return r.arrayBuffer(); })
    .then(buf => new Promise((res, rej) => ctx.decodeAudioData(buf, res, rej)))
    .catch(() => { cache.delete(id); return null; });
  cache.set(id, p);
  while (cache.size > MAX_CACHED) cache.delete(cache.keys().next().value);
  return p;
}

/** Lädt Zeilen im Voraus, damit sie ohne Verzögerung starten. */
export function preload(ids) {
  if (!audio.ctx) return;
  ids.forEach(load);
}

export function stopVoice() {
  queueToken++;
  if (current) {
    try { current.src.stop(); } catch (_) {}
    current.src.disconnect();
    current.g.disconnect();
    current.resolve(false);
    current = null;
  }
  duck(false);
}

export const isSpeaking = () => !!current;

/**
 * Spricht eine Zeile. Gibt ein Promise zurück, das nach dem Ende auflöst (true)
 * oder bei Abbruch/fehlender Datei (false).
 */
export function say(id, { delay = 0, interrupt = true } = {}) {
  if (!audio.ctx) return Promise.resolve(false);
  if (audio.muted.voice || audio.vol.voice <= 0.01) return Promise.resolve(false);
  if (!interrupt && current) return Promise.resolve(false);
  if (interrupt) stopVoice();
  const token = ++queueToken;
  const ctx = audio.ctx;
  return load(id).then(buf => new Promise(resolve => {
    if (!buf || token !== queueToken || audio.ctx !== ctx) return resolve(false);
    const src = audio.ctx.createBufferSource();
    src.buffer = buf;
    const g = audio.ctx.createGain();
    g.gain.value = 1;
    src.connect(g).connect(audio.bus.voice);
    const start = audio.ctx.currentTime + 0.02 + delay;
    src.start(start);
    duck(true);
    const me = { src, g, token, resolve };
    current = me;
    src.onended = () => {
      src.disconnect(); g.disconnect();
      if (current === me) { current = null; duck(false); }
      resolve(token === queueToken);
    };
  }));
}

/** Mehrere Zeilen nacheinander; bricht ab, sobald etwas anderes gesprochen wird. */
export async function sayChain(ids, gap = 0.25) {
  const tok = queueToken + 1;
  for (let i = 0; i < ids.length; i++) {
    const ok = await say(ids[i], { delay: i ? gap : 0 });
    if (!ok || queueToken !== tok + i) return false;
  }
  return true;
}
