#!/usr/bin/env python3
"""Erzeugt alle Sprachzeilen von Tupfelland offline.

Stimme: Piper TTS (MIT) mit dem deutschen Sprachmodell „Thorsten – high“ (CC0).
Die App selbst nutzt zur Laufzeit KEINE Sprachsynthese und KEINEN externen Dienst;
sie spielt nur die hier erzeugten MP3-Dateien ab.

Benutzung:
    pip install piper-tts
    # Modell + .json von huggingface.co/rhasspy/piper-voices (de/de_DE/thorsten/high) laden
    python3 tools/gen_voice.py --model /pfad/de_DE-thorsten-high.onnx [--only id1,id2]

Eigene Aufnahmen: Einfach eine Datei audio/voice/<id>.mp3 ersetzen (z. B. mit der
Stimme von Mama oder Papa). Siehe docs/AUDIO.md.
"""
import argparse, json, os, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINES = os.path.join(ROOT, 'tools', 'lines.json')
OUT = os.path.join(ROOT, 'audio', 'voice')

# Für Kleinkinder etwas langsamer und ruhiger als die Standardeinstellung.
SLOW = {'length_scale': 1.06, 'noise_scale': 0.55, 'noise_w': 0.7}
# Geschichten noch etwas gemächlicher
SHORT = {'length_scale': 1.22, 'noise_scale': 0.5, 'noise_w': 0.6}
STORY = {'length_scale': 1.14, 'noise_scale': 0.5, 'noise_w': 0.7}
# Lange Bilderbuch-Seiten (v2.1): etwas zügiger als STORY, dafür längere Pausen zwischen den Sätzen
BOOK = {'length_scale': 1.16, 'noise_scale': 0.5, 'noise_w': 0.7, 'silence': 0.7}

# Filterkette: Brummen weg, etwas Wärme, Zischlaute leicht gedämpft, Stille an den Rändern
# entfernt, Lautheit auf ein einheitliches Niveau gebracht.
AF = (
    'highpass=f=75,'
    'equalizer=f=220:t=q:w=1.0:g=2,'
    'equalizer=f=6500:t=q:w=1.5:g=-3,'
    'silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.08,'
    'areverse,silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.1,areverse,'
    'loudnorm=I=-17:TP=-2:LRA=7,'
    'adelay=50,apad=pad_dur=0.15'
)


def synth(text, model, params, wav_path):
    cmd = [sys.executable, '-m', 'piper', '-m', model, '-f', wav_path,
           '--length-scale', str(params['length_scale']),
           '--noise-scale', str(params['noise_scale']),
           '--noise-w-scale', str(params['noise_w']),
           '--sentence-silence', str(params.get('silence', 0.35))]
    subprocess.run(cmd, input=text.encode('utf-8'), check=True, capture_output=True)


def encode(wav_path, mp3_path):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav_path, '-af', AF,
                    '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '56k', mp3_path], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', required=True)
    ap.add_argument('--only', default='')
    args = ap.parse_args()
    lines = {k: v for k, v in json.load(open(LINES, encoding='utf-8')).items() if not k.startswith('_')}
    only = set(filter(None, args.only.split(',')))
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for key, text in lines.items():
            if only and key not in only:
                continue
            params = STORY if key.startswith(('buch_', 'nacht_', 'titel_')) else SLOW
            if key.startswith('tupfen_'):
                params = BOOK
            # Kurze Zeilen (Einzelwörter mit Artikel, Buchstaben) etwas langsamer:
            # sonst verschluckt die Stimme den Artikel.
            if params is SLOW and len(text.split()) <= 3:
                params = SHORT
            wav = os.path.join(tmp, key + '.wav')
            synth(text, args.model, params, wav)
            encode(wav, os.path.join(OUT, key + '.mp3'))
            print('✓', key)
    manifest = sorted(k for k in lines)
    with open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8') as fh:
        json.dump(manifest, fh)


if __name__ == '__main__':
    main()
