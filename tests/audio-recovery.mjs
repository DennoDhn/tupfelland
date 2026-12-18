// Regressionstests für den Audio-Lebenszyklus (Node, ohne Browser). Simuliert iPadOS-Zustände;
// keine Aussage über die tatsächliche Tonausgabe der Hardware.
import assert from 'node:assert/strict';
let time = 100;
Object.defineProperty(globalThis, 'performance', { value: { now: () => time }, configurable: true });
globalThis.setInterval = () => 0;
const doc = new EventTarget(); doc.hidden = false;
globalThis.document = doc;
const win = new EventTarget(); globalThis.window = win;
let sessionType = 'auto', sessionWrites = 0;
const audioSession = { state: 'active', get type() { return sessionType; }, set type(v) { sessionWrites++; sessionType = v; } };
Object.defineProperty(globalThis, 'navigator', { value: { audioSession, userAgent: 'test', maxTouchPoints: 5 }, configurable: true });
let contexts = 0;
class Param {
  value = 1;
  cancelScheduledValues() {}
  setTargetAtTime(v) { this.value = v; }
  setValueAtTime(v) { this.value = v; }
  linearRampToValueAtTime(v) { this.value = v; }
  exponentialRampToValueAtTime(v) { this.value = v; }
}
class Node {
  gain = new Param(); frequency = new Param(); Q = new Param(); playbackRate = new Param();
  threshold = new Param(); knee = new Param(); ratio = new Param(); attack = new Param(); release = new Param();
  connect(n) { return n; } disconnect() {} start() {} stop() {}
}
class Context {
  state = 'suspended'; currentTime = 0; sampleRate = 1000; destination = new Node();
  resumes = 0; fail = false;
  constructor() { contexts++; }
  createDynamicsCompressor() { return new Node(); } createGain() { return new Node(); }
  createConvolver() { return new Node(); } createBufferSource() { return new Node(); }
  createBuffer(c, len, rate) { const data = Float32Array.from({ length: len }, () => 0.1); return { sampleRate: rate, getChannelData: () => data }; }
  decodeAudioData(buf, ok) { const b = this.createBuffer(1, 200, 1000); ok(b); return Promise.resolve(b); }
  resume() { this.resumes++; if (!this.fail) this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  close() { this.state = 'closed'; return Promise.resolve(); }
}
win.AudioContext = Context;
const { audio, initAudio, resumeAudio, needsAudioRecovery, disposeAudio, audioStatus, setVolumes, audioLog } = await import('../src/core/audio.js');

// 1. Anlegen: genau ein Kontext, Audio-Sitzung VOR dem Anlegen auf „playback“.
const ctx = initAudio();
assert.equal(ctx.state, 'running'); assert.equal(sessionType, 'playback'); assert.equal(sessionWrites, 1);
assert.equal(contexts, 1); assert.equal(initAudio(), ctx, 'zweites initAudio liefert denselben Kontext');

// 2. Lautstärken; ungültige Werte (alte/kaputte Speicherstände) werden ignoriert.
setVolumes({ sfx: 0.5 }, { music: true });
assert.equal(audio.bus.sfx.gain.value, 0.25); assert.equal(audio.bus.music.gain.value, 0);
setVolumes({ sfx: NaN, music: 'laut', voice: 7 }, { voice: 'ja', sfx: null });
assert.equal(audio.vol.sfx, 0.5); assert.equal(audio.vol.music, 0.5); assert.equal(audio.vol.voice, 1);
assert.equal(audio.muted.voice, false); assert.equal(audio.muted.music, true);
setVolumes({}, { music: false });

// 3. Läuft der Kontext, fasst eine Berührung nichts an (kein resume, keine Sitzungsänderung).
ctx.currentTime = 0.5; const r0 = ctx.resumes, w0 = sessionWrites;
for (let i = 0; i < 20; i++) { time += 300; ctx.currentTime += 0.3; resumeAudio(true); }
assert.equal(ctx.resumes, r0); assert.equal(sessionWrites, w0);
assert.equal(needsAudioRecovery(), false);

// 4. Hintergrund/Vordergrund.
doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); assert.equal(ctx.state, 'suspended');
assert.equal(needsAudioRecovery(), false, 'im Hintergrund nie erneuern');
doc.hidden = false; doc.dispatchEvent(new Event('visibilitychange')); assert.equal(ctx.state, 'running');

// 5. Unterbrechung (Anruf/Siri): Freigabe in der Berührung, Sitzung darf jetzt korrigiert werden.
ctx.state = 'interrupted'; sessionType = 'auto'; resumeAudio(true);
assert.equal(ctx.state, 'running'); assert.equal(sessionType, 'playback');
time += 200; ctx.currentTime += 0.2; audioStatus(); // Uhr läuft wieder

// 6. Eingefrorene Uhr + erfolgloses resume: erst nach ≥ 2 Versuchen und > 3 s erneuern.
ctx.fail = true; time += 2000; resumeAudio(true);
assert.equal(audioStatus().stalled, false); assert.equal(needsAudioRecovery(), false);
time += 1000; resumeAudio(true); assert.equal(needsAudioRecovery(), false, 'noch keine 3 s blockiert');
time += 2500; assert.equal(audioStatus().stalled, true); assert.equal(needsAudioRecovery(), true);
disposeAudio('Test', true); assert.equal(ctx.state, 'closed');
const fresh = initAudio();
assert.notEqual(fresh, ctx); assert.equal(fresh.state, 'running'); assert.equal(audio.autoRebuilds, 1);
assert.equal(audio.bus.sfx.gain.value, 0.25, 'Lautstärken gelten auch für die neue Engine');

// 7. Uhr läuft wieder → Versuchszähler zurück, keine Erneuerung.
fresh.currentTime = 1; time += 3000; assert.equal(needsAudioRecovery(), false);

// 8. Mindestabstand 15 s zwischen automatischen Erneuerungen, höchstens drei je Sitzung.
const block = c => { c.fail = true; c.state = 'interrupted'; resumeAudio(true); time += 1000; resumeAudio(true); time += 3200; };
time = 10000; // Abstand zur letzten Erneuerung (bei ~5600) noch < 15 s
block(fresh); assert.equal(needsAudioRecovery(), false, 'Mindestabstand');
time += 15000; assert.equal(needsAudioRecovery(), true);
disposeAudio('Test', true); let c3 = initAudio();
time += 16000; block(c3); assert.equal(needsAudioRecovery(), true);
disposeAudio('Test', true); const c4 = initAudio(); assert.equal(audio.autoRebuilds, 3);
time += 16000; block(c4); assert.equal(needsAudioRecovery(), false, 'höchstens drei automatische Erneuerungen');
// Ein geschlossener Kontext kann nie Ton geben – er wird immer ersetzt.
c4.state = 'closed'; assert.equal(needsAudioRecovery(), true);
disposeAudio('Test'); initAudio();
assert.ok(audioLog().some(l => l.includes('angelegt')), 'Protokoll führt Buch');

// 9. Fehlgeschlagene Instrumenten-Downloads dürfen nicht dauerhaft als geladen gelten.
let fail = true;
globalThis.fetch = async () => ({ ok: !fail, arrayBuffer: async () => new ArrayBuffer(16) });
const samples = await import('../src/core/samples.js');
assert.equal(await samples.loadInstrument('klavier'), null); assert.equal(samples.isLoaded('klavier'), false);
fail = false; const loaded = await samples.loadInstrument('klavier');
assert.ok(loaded.buffers.length); assert.equal(samples.isLoaded('klavier'), true);

// 10. Gespeicherte Einstellungen aus älteren/kaputten Ständen: nur ungültige Ton-Werte ersetzen.
const store = {
  'tupfelland.v1': JSON.stringify({
    vol: { music: 'abc', sfx: '0.4', voice: 3 }, muted: { music: 'yes', sfx: null, voice: true, alt: 1 },
    books: { tupfen: 5 }, progress: { wiese: { pos: 2 } }, stage: 'staunen', bookAutoRead: 'ja', unbekannt: 1,
  }),
};
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const S = await import('../src/core/settings.js');
const s = S.settings();
assert.deepEqual(s.vol, { music: 0.5, sfx: 0.4, voice: 1 });
assert.deepEqual(s.muted, { music: false, sfx: false, voice: true });
assert.equal(s.bookAutoRead, true);
assert.deepEqual(s.books, { tupfen: 5 }); assert.deepEqual(s.progress, { wiese: { pos: 2 } }); assert.equal(s.stage, 'staunen');
assert.ok(S.loadReport.fixed.length >= 4);
const saved = JSON.parse(store['tupfelland.v1']);
assert.deepEqual(saved.vol, s.vol, 'Reparatur wurde gespeichert'); assert.deepEqual(saved.books, { tupfen: 5 });
S.resetAudioSettings();
assert.deepEqual(S.settings().vol, { music: 0.5, sfx: 0.8, voice: 1 }); assert.equal(S.settings().muted.voice, false);
assert.deepEqual(S.settings().books, { tupfen: 5 }, 'Ton-Reset behält Lesezeichen'); assert.equal(S.settings().stage, 'staunen');
assert.deepEqual(S.repairAudioSettings(), []);
console.log('Audio-Regression: Anlegen, keine Eingriffe bei laufendem Ton, Vordergrund, Unterbrechung, begrenzte Erneuerung, geschlossener Kontext, Einstellungen-Reparatur und Sample-Wiederholung OK.');
