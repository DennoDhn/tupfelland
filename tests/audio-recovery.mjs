// Regressionstests für den Audio-Lebenszyklus. Simuliert iPadOS-Zustände;
// keine Aussage über die tatsächliche Tonausgabe der Hardware.
import assert from 'node:assert/strict';
let time = 100;
Object.defineProperty(globalThis, 'performance', { value: { now: () => time }, configurable: true });
globalThis.setInterval = () => 0;
const doc = new EventTarget(); doc.hidden = false;
globalThis.document = doc;
const win = new EventTarget(); globalThis.window = win;
Object.defineProperty(globalThis, 'navigator', { value: { audioSession: { type: 'auto', state: 'active' } }, configurable: true });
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
const { audio, initAudio, resumeAudio, needsAudioRecovery, disposeAudio, audioStatus, setVolumes } = await import('../src/core/audio.js');
const ctx = initAudio();
assert.equal(ctx.state, 'running'); assert.equal(navigator.audioSession.type, 'playback');
assert.equal(contexts, 1);
setVolumes({ sfx: 0.5 }, { music: true });
assert.equal(audio.bus.sfx.gain.value, 0.25); assert.equal(audio.bus.music.gain.value, 0);
// Hintergrund/Vordergrund und echte Touch-Freigabe.
doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); assert.equal(ctx.state, 'suspended');
doc.hidden = false; doc.dispatchEvent(new Event('visibilitychange')); assert.equal(ctx.state, 'running');
ctx.state = 'interrupted'; navigator.audioSession.type = 'auto'; resumeAudio(true);
assert.equal(ctx.state, 'running'); assert.equal(navigator.audioSession.type, 'playback');
// Ein laufender Kontext mit eingefrorener Uhr und erfolglosem resume() muss erneuert werden.
ctx.fail = true; time += 2000; resumeAudio(true); time += 2600;
assert.equal(audioStatus().stalled, true); assert.equal(needsAudioRecovery(), true);
disposeAudio(); assert.equal(ctx.state, 'closed'); const fresh = initAudio();
assert.notEqual(fresh, ctx); assert.equal(fresh.state, 'running');
assert.equal(audio.bus.music.gain.value, 0); assert.equal(audio.bus.sfx.gain.value, 0.25);
fresh.currentTime = 1; time += 3000; assert.equal(needsAudioRecovery(), false);
// Ein permanent unterbrochener Kontext wird ebenfalls erkannt, aber nicht sofort ersetzt.
fresh.state = 'interrupted'; fresh.fail = true; resumeAudio(true);
assert.equal(needsAudioRecovery(), false); time += 2600; assert.equal(needsAudioRecovery(), true);
fresh.state = 'closed'; assert.equal(needsAudioRecovery(), true);
disposeAudio(); initAudio();
// Fehlgeschlagene Instrumenten-Downloads dürfen nicht dauerhaft als geladen gelten.
let fail = true;
globalThis.fetch = async () => ({ ok: !fail, arrayBuffer: async () => new ArrayBuffer(16) });
const samples = await import('../src/core/samples.js');
assert.equal(await samples.loadInstrument('klavier'), null); assert.equal(samples.isLoaded('klavier'), false);
fail = false; const loaded = await samples.loadInstrument('klavier');
assert.ok(loaded.buffers.length); assert.equal(samples.isLoaded('klavier'), true);
console.log('Audio-Regression: Freigabe, Vordergrund, Unterbrechung, eingefrorene Uhr, geschlossener Kontext, Einstellungen und Sample-Wiederholung OK.');
