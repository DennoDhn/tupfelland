#!/usr/bin/env python3
"""Bereitet echte Instrumentenaufnahmen für die Musikwelt auf.

Quellen (beide CC0 / gemeinfrei, keine Namensnennung nötig – wir nennen sie trotzdem):
  * Versilian Community Sample Library (VCSL)  https://github.com/sgossner/VCSL
  * VS Chamber Orchestra Community Edition      https://github.com/sgossner/VSCO-2-CE

Benutzung (einmalig, die Ergebnisse liegen im Repository):
    GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 --filter=blob:none --no-checkout https://github.com/sgossner/VCSL  ../vcsl
    GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 --filter=blob:none --no-checkout https://github.com/sgossner/VSCO-2-CE ../vsco
    python3 tools/samples.py --vcsl ../vcsl --vsco ../vsco

Je Ton: Mono, 44,1 kHz, Stille am Anfang entfernt, auf feste Länge gekürzt, weich
ausgeblendet, Spitzenpegel normalisiert, MP3 64 kbit/s. Die Tonhöhe jeder Datei wird
gemessen und mit dem Dateinamen verglichen (Warnung bei Abweichung).
Erzeugt audio/inst/<instrument>/<ton>.mp3 und src/core/sample-map.js.
"""
import argparse, json, math, os, subprocess, sys, tempfile

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio', 'inst')

NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}


def midi(name):
    n = name[:-1] if name[-1].isdigit() and not name[-2:-1] == '-' else name[:-2]
    o = int(name[len(n):])
    return 12 * (o + 1) + NOTE[n]


# Instrument → (Quelle, Ordner, Länge s, [(Ton/Schlüssel, Datei)], tonal?)
def spec():
    S = {}
    kp = 'Chordophones/Zithers/Grand Piano, Kawai'
    S['klavier'] = ('vcsl', kp, 3.2, [(n, f'GPiano_sus_{n}_v3_rr1_Player.wav') for n in
                    ['C3', 'E3', 'G#3', 'C4', 'E4', 'G#4', 'C5', 'D#5', 'F#5', 'A5', 'C6']], True)
    xy = 'Idiophones/Struck Idiophones/Xylophone/Medium Mallets'
    S['xylophon'] = ('vcsl', xy, 1.3, [(n, f'Xylo_Medium_{n}_ff_01_far.wav') for n in ['G3', 'C4', 'G4', 'C5', 'G5', 'C6', 'G6']], True)
    gl = 'Idiophones/Struck Idiophones/Glockenspiel'
    S['glockenspiel'] = ('vcsl', gl, 2.2, [(n, f'glock_medium_{n}_01.wav') for n in ['G4', 'C5', 'G5', 'C6', 'G6', 'C7']], True)
    ma = 'Idiophones/Struck Idiophones/Marimba'
    S['marimba'] = ('vcsl', ma, 1.6, [(n, f'Marimba_hit_Outrigger_{n}_med_01.wav') for n in ['G2', 'F3', 'C4', 'G4', 'B4', 'F5', 'C6']], True)
    hp = 'Chordophones/Composite Chordophones/Concert Harp'
    harp = [('C3', 'KSHarp_C3_mf3.wav')] + [(n, f'KSHarp_{n}_mf1.wav') for n in ['E3', 'G3', 'B3', 'D4', 'F4', 'A4', 'C5', 'E5', 'G5', 'B5', 'D6']]
    S['harfe'] = ('vcsl', hp, 2.6, harp, True)
    st = 'Chordophones/Composite Chordophones/Strumstick'
    gt = [('G2', 'Strumstick_Finger_Str1_Main_G2_vl2_rr1.wav'), ('B2', 'Strumstick_Finger_Str2_Main_B2_vl2_rr1.wav'),
          ('D3', 'Strumstick_Finger_Str2_Main_D3_vl2_rr1.wav'), ('E3', 'Strumstick_Finger_Str3_Main_E3_vl2_rr1.wav'),
          ('G3', 'Strumstick_Finger_Str3_Main_G3_vl2_rr1.wav'), ('B3', 'Strumstick_Finger_Str3_Main_B3_vl2_rr1.wav'),
          ('D4', 'Strumstick_Finger_Str3_Main_D4_vl2_rr1.wav'), ('F#4', 'Strumstick_Finger_Str3_Main_F#4_vl2_rr1.wav'),
          ('A4', 'Strumstick_Finger_Str3_Main_A4_vl2_rr1.wav')]
    S['gitarre'] = ('vcsl', st, 2.4, gt, True)
    rc = 'Aerophones/Edge-blown Aerophones/Baroque Soprano Recorder'
    S['floete'] = ('vcsl', rc, 2.6, [(n, f'SopRecorder_Sus_{n}_rr1_Main.wav') for n in ['C5', 'E5', 'G5', 'A#5', 'C6']], True)
    og = 'Aerophones/Edge-blown Aerophones/Pipe Organ/Quiet'
    S['orgel'] = ('vcsl', og, 2.6, [(n, f'NT5_Man3Quiet_{n}_rr1.wav') for n in ['C3', 'D#3', 'F#3', 'A3', 'C4', 'D#4', 'F#4', 'A4', 'C5']], True)
    vl = 'Strings/Solo Violin/Arco Vib'
    S['geige'] = ('vsco', vl, 2.6, [(n, f'LLVln_ArcoVib_{n}_p.wav') for n in ['G3', 'C4', 'E4', 'A4', 'C5', 'E5', 'A5']], True)
    kl = 'Idiophones/Plucked Idiophones/Kalimba, Tanzania'
    S['kalimba'] = ('vcsl', kl, 2.0, [(n, f'MBira3_pluck_Main_{n}_50_100_rr2.wav') for n in
                    ['G3_k6', 'C#4_k5', 'F4_k21', 'G4_k22', 'A#4_k2', 'E5_k25', 'G#5_k26']], True)
    ch = 'Idiophones/Struck Idiophones/Hand Chimes'
    S['glocken'] = ('vcsl', ch, 3.0, [(n, f'sus_{n}_r01_main.wav') for n in ['C4', 'E4', 'G#4', 'C5', 'E5', 'G#5']], True)
    # Schlagwerk: Schlüssel statt Tonhöhe
    P = 'Membranophones/Struck Membranophones/'
    I = 'Idiophones/Struck Idiophones/'
    drums = [
        ('pauke', P + 'Bass Drum 2/bassdrum_hit_mf1.wav', 1.6),
        ('snare', P + 'Snare Drum, Modern 1/Snare2_HitSN_v5_rr1_Mid.wav', 0.8),
        ('tom', P + 'Tom 1/TomH_HitM_v3_rr1_Mid.wav', 1.0),
        ('becken', I + 'Suspended Cymbal 1/susCymb1_hit_mp1.wav', 2.6),
        ('tamburin', I + 'Tambourine 1/Tamb1_Hit_v2_rr1_Mid.wav', 0.9),
        ('rassel', I + 'Shaker, Small/Mid_ShakerDouble_Down_rr1.wav', 0.6),
        ('triangel', I + 'Triangles/triangle3_hit_mp.wav', 2.4),
        ('holzblock', I + 'Woodblock/wood_click_mp.wav', 0.4),
        ('bongo_hoch', P + 'Bongos/BongoH_Hit1_v2_rr1_Mid.wav', 0.8),
        ('bongo_tief', P + 'Bongos/BongoL_Hit1_v2_rr1_Mid.wav', 0.9),
        ('bongo_hoch_dumpf', P + 'Bongos/BongoH_HitMuted1_v2_rr1_Mid.wav', 0.5),
        ('bongo_tief_dumpf', P + 'Bongos/BongoL_HitMuted2_v2_rr1_Mid.wav', 0.5),
    ]
    S['schlagwerk'] = ('vcsl', '', None, [(k, p, d) for k, p, d in drums], False)
    return S


FORCE_OFFSET = {'glockenspiel': 12}
_LIST = {}


def resolve(repo, path):
    """Findet die Datei auch in Unterordnern (manche Instrumente sind nach Pedal o. Ä. sortiert)."""
    if repo not in _LIST:
        out = subprocess.run(['git', '-C', repo, 'ls-tree', '-r', '--name-only', 'HEAD'], capture_output=True, text=True, check=True).stdout
        _LIST[repo] = out.splitlines()
    if path in _LIST[repo]:
        return path
    folder, name = os.path.split(path)
    hits = [p for p in _LIST[repo] if p.startswith(folder + '/') and p.endswith('/' + name)]
    if not hits:
        raise SystemExit(f'Nicht gefunden: {path}')
    return hits[0]


def fetch(repo, path, dst):
    path = resolve(repo, path)
    with open(dst, 'wb') as f:
        subprocess.run(['git', '-C', repo, 'cat-file', '-p', f'HEAD:{path}'], stdout=f, check=True)


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def autocorr_pitch(x, sr=44100):
    """Grundfrequenz per Autokorrelation (robust gegen Obertöne, gut für die Oktave)."""
    seg = x[int(0.08 * sr):int(0.6 * sr)]
    if len(seg) < 2048:
        seg = x[:min(len(x), int(0.5 * sr))]
    seg = seg - seg.mean()
    n = len(seg)
    sp = np.fft.rfft(seg, 2 * n)
    ac = np.fft.irfft(sp * np.conj(sp))[:n]
    ac /= ac[0] + 1e-9
    lo, hi = int(sr / 2200), int(sr / 40)
    k = lo + int(np.argmax(ac[lo:hi]))
    for d in (4, 3, 2):
        kk = int(round(k / d))
        if kk > lo and ac[kk] > 0.86 * ac[k]:
            k = kk
            break
    return 69 + 12 * math.log2(sr / k / 440)


def pitch_candidates(x, sr=44100):
    """Kandidaten für die Grundfrequenz: Spektralspitzen und harmonisches Produktspektrum."""
    seg = x[int(0.05 * sr):int(0.85 * sr)]
    if len(seg) < 4096:
        seg = x[:min(len(x), int(0.8 * sr))]
    seg = (seg - seg.mean()) * np.hanning(len(seg))
    n = 1 << 17
    mag = np.abs(np.fft.rfft(seg, n))
    freqs = np.fft.rfftfreq(n, 1 / sr)
    band = (freqs > 50) & (freqs < 5000)
    m = np.where(band, mag, 0)
    hps = m.copy()
    for h in (2, 3):
        d = m[::h]
        hps[:len(d)] *= d
    cands = [freqs[int(np.argmax(m))], freqs[int(np.argmax(hps))]]
    # weitere starke Spitzen
    idx = np.argsort(m)[::-1]
    for i in idx[:400]:
        f = freqs[i]
        if all(abs(1200 * math.log2(f / c)) > 50 for c in cands):
            cands.append(f)
        if len(cands) >= 6:
            break
    return [69 + 12 * math.log2(f / 440) for f in cands if f > 0]


SUSTAIN = {'floete', 'orgel', 'geige'}
LOOP = (0.55, 1.95)   # Schleifenbereich in Sekunden für gehaltene Töne
XF = 0.12             # Überblendung an der Schleifennaht


def make_loop(x, sr=44100):
    """Macht den Bereich LOOP nahtlos: das Ende wird in den Abschnitt vor dem Schleifenanfang überblendet."""
    a, b, f = int(LOOP[0] * sr), int(LOOP[1] * sr), int(XF * sr)
    x = x[:b + int(0.05 * sr)].copy()
    ramp = np.linspace(0, 1, f) ** 0.5
    x[b - f:b] = x[b - f:b] * (1 - ramp) + x[a - f:a] * ramp
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.89
    return x.astype(np.float32)


def process(x, dur, sr=44100):
    # Anfangsstille entfernen (bis 1,5 ms vor dem ersten deutlichen Ausschlag)
    peak = np.max(np.abs(x)) + 1e-9
    idx = int(np.argmax(np.abs(x) > peak * 0.02))
    x = x[max(0, idx - int(0.0015 * sr)):]
    if dur:
        x = x[:int(dur * sr)]
        n = len(x)
        fade = int(min(n * 0.35, 0.6 * sr))
        x[n - fade:] *= np.linspace(1, 0, fade) ** 2
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.89
    return x.astype(np.float32)


def encode(x, dst):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', '64k', dst], input=x.tobytes(), check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--vcsl', required=True)
    ap.add_argument('--vsco', required=True)
    ap.add_argument('--only', default='')
    a = ap.parse_args()
    repos = {'vcsl': a.vcsl, 'vsco': a.vsco}
    only = set(filter(None, a.only.split(',')))
    smap = {}
    tmp = tempfile.mkdtemp()
    for inst, (src, folder, dur, picks, tonal) in spec().items():
        if only and inst not in only:
            continue
        os.makedirs(os.path.join(OUT, inst), exist_ok=True)
        entries = {}
        for p in picks:
            if tonal:
                key, fname = p
                path = f'{folder}/{fname}'
                name = key.split('_')[0]
                d = dur
            else:
                key, path, d = p
                name = key
            wav = os.path.join(tmp, 'x.wav')
            fetch(repos[src], path, wav)
            x = decode(wav)
            if tonal:
                entries[name.replace('#', 's')] = (midi(name), pitch_candidates(x), autocorr_pitch(x))
            else:
                entries[name] = 0
            if inst in SUSTAIN:
                y = process(x, None)
                y = make_loop(y)
            else:
                y = process(x, d)
            encode(y, os.path.join(OUT, inst, name.replace('#', 's') + '.mp3'))
        if tonal:
            # Gemeinsame Oktavverschiebung des Instruments per Mehrheit bestimmen
            # (viele Bibliotheken benennen das mittlere C als „C3“), dann je Ton feinstimmen.
            votes = {}
            for lab, cands, ac in entries.values():
                off = int(round((ac - lab) / 12)) * 12
                if abs(ac - lab - off) < 0.6:
                    votes[off] = votes.get(off, 0) + 1
            off = max(votes, key=votes.get) if votes else 0
            # Glockenspiel: unharmonische Obertöne täuschen jede Messung; physikalisch klingt es
            # zwei Oktaven über der Notation – die Dateinamen liegen eine Oktave darunter.
            off = FORCE_OFFSET.get(inst, off)
            fixed = {}
            for k, (lab, cands, ac) in entries.items():
                tgt = lab + off
                near = [c for c in cands + [ac] if abs(c - tgt) < 0.5]
                val = round(min(near, key=lambda c: abs(c - tgt)), 2) if near else tgt
                fixed[k] = val
                print(f'{inst:12s} {k:4s} Name {lab:3d} → klingt {val:6.2f}' + ('' if near else '  (nicht messbar, Name + Verschiebung)'))
            print(f'{inst:12s} Oktavverschiebung {off:+d} ({votes})')
            entries = fixed
        smap[inst] = entries
    # sample-map.js: welche Töne es je Instrument gibt (Dateiname → MIDI-Note)
    mp = os.path.join(ROOT, 'src', 'core', 'sample-map.js')
    old = {}
    if only and os.path.exists(mp):
        txt = open(mp, encoding='utf-8').read()
        a = txt.index('SAMPLE_MAP = ') + len('SAMPLE_MAP = ')
        old = json.loads(txt[a:txt.index('};', a) + 1])
    old.update(smap)
    with open(mp, 'w', encoding='utf-8') as f:
        f.write('// Automatisch erzeugt von tools/samples.py – nicht von Hand ändern.\n')
        f.write('// Instrument → { Datei (ohne .mp3, # als s) : MIDI-Note (0 = Schlagwerk) }\n')
        f.write('export const SAMPLE_MAP = ' + json.dumps(old, indent=1, ensure_ascii=False) + ';\n')
        f.write(f'/** Gehaltene Instrumente: Schleifenbereich in Sekunden (ab Tonbeginn). */\nexport const LOOPS = {json.dumps({k: list(LOOP) for k in sorted(SUSTAIN)})};\n')
    total = sum(os.path.getsize(os.path.join(dp, fn)) for dp, _, fs in os.walk(OUT) for fn in fs)
    print(f'Fertig. audio/inst: {total / 1024:.0f} KB')


if __name__ == '__main__':
    main()
