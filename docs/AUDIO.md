# Stimme und Klang

## Überblick

| Ebene | Quelle | Zur Laufzeit |
|---|---|---|
| Musik | Eigene Komposition, in `src/core/music.js` als Notenfolgen hinterlegt | Synthese mit der Web Audio API |
| Geräusche und Atmosphäre | `src/core/audio.js`, `src/core/ambience.js` | Synthese mit der Web Audio API |
| Stimme | `audio/voice/<id>.mp3` (vorab erzeugt) | wird nur abgespielt |

Es gibt **keine Sprachsynthese zur Laufzeit und keinen Online-Dienst**.

## Eigene Stimme aufnehmen (empfohlen)

Die schönste Stimme für ein Kleinkind ist die eines vertrauten Menschen. Jede Datei lässt sich einzeln ersetzen:

1. Einen Satz aus der Tabelle unten ruhig, langsam und freundlich mit dem Handy aufnehmen (Sprachmemos genügt).
2. In MP3 umwandeln, zum Beispiel mit
   `ffmpeg -i aufnahme.m4a -af "highpass=f=75,loudnorm=I=-17:TP=-2" -ac 1 -ar 24000 -b:a 56k audio/voice/hallo_1.mp3`
3. Unter genau dem Dateinamen der Tabelle in `audio/voice/` ablegen.
4. `npm run build` ausführen, damit der Service Worker eine neue Version bekommt, und anschließend neu bereitstellen.

Fehlt eine Datei, bleibt die App stumm an dieser Stelle. Es entsteht kein Fehler.
Der Name des Kindes kann so in eigenen Aufnahmen vorkommen (z. B. in `hallo_1`), ohne im Code zu stehen.

## Synthetische Stimme neu erzeugen

```bash
pip install piper-tts
# de_DE-thorsten-high.onnx und .onnx.json von huggingface.co/rhasspy/piper-voices
# (Pfad de/de_DE/thorsten/high) nach ./voices/ laden
npm run voice                          # alle Sätze
python3 tools/gen_voice.py --model voices/de_DE-thorsten-high.onnx --only hallo_1,c_rot
```

Benötigt werden außerdem `ffmpeg` (mit libmp3lame). Die Texte stehen in `tools/lines.json`.

**Erfahrungen bei der Erstellung:**

- Einzelne Wörter („Rot.“, „Eins.“) klingen bei Piper oft verschluckt. Deshalb sind alle Zeilen kurze Sätze mit einem tragenden Zusatz („Rot, wie eine Erdbeere.“, „Und zwei.“).
- Die Verständlichkeit wurde mit einer automatischen Spracherkennung (Whisper *small*) gegengeprüft. Ein Mensch hat die Dateien **nicht** angehört. Bitte einmal alle Sätze anhören, bevor das Kind spielt.
- Andere freie deutsche Stimmen (*kerstin*, *thorsten_emotional*) wurden ausprobiert. *Thorsten high* war am klarsten.

## Alle Sätze

| Datei (`audio/voice/…mp3`) | Text |
|---|---|
| `hallo_1` | Hallo! Schön, dass du da bist. |
| `hallo_2` | Hallo! Wie schön, dich zu sehen! |
| `hallo_3` | Komm, wir spielen in Tupfelland! |
| `abend_hallo` | Guten Abend! Es wird schon dunkel in Tupfelland. |
| `ort_wiese` | Wir gehen auf die Versteckwiese. |
| `ort_teich` | Wir gehen zum Froschteich. |
| `ort_malhaus` | Wir gehen ins Malhaus. |
| `ort_garten` | Wir gehen in den Obstgarten. |
| `ort_buch` | Wir schauen ins Bilderbuch. |
| `ort_haus` | Wir besuchen Tupfs Häuschen. |
| `wiese_intro` | Wer versteckt sich denn da? Schau mal nach! |
| `kuckuck` | Kuckuck, da bin ich! |
| `alle_gefunden` | Da seid ihr ja alle! |
| `an_kuh` | Schau mal, die Kuh! Die Kuh macht muh. |
| `an_schaf` | Schau mal, das Schaf! Das Schaf macht mäh. |
| `an_hase` | Schau mal, der Hase! Hopp, hopp, hopp. |
| `an_igel` | Schau mal, der Igel! |
| `an_fuchs` | Schau mal, der Fuchs! |
| `an_maus` | Schau mal, die Maus! Die Maus macht piep. |
| `an_schwein` | Schau mal, das Schwein! Oink, oink. |
| `an_katze` | Schau mal, die Katze! Die Katze macht miau. |
| `an_hund` | Schau mal, der Hund! Der Hund macht wau, wau. |
| `an_eule` | Schau mal, die Eule! Die Eule macht uhu. |
| `an_ente` | Da ist ja die Ente! Quak, quak! |
| `an_pferd` | Schau mal, das Pferd! |
| `an_frosch` | Der Frosch macht quak. |
| `teich_intro` | Die Frösche können singen. Hör mal! |
| `teich_gross` | Der große Frosch singt tief. |
| `teich_klein` | Der kleine Frosch singt hoch. |
| `mal_intro` | Such dir eine Farbe aus! |
| `mal_schoen` | Oh, ist das schön bunt! |
| `mal_neu` | Ein neues Bild. |
| `c_rot` | Rot, wie eine Erdbeere. |
| `c_orange` | Orange, wie eine Möhre. |
| `c_gelb` | Gelb, wie die Sonne. |
| `c_gruen` | Grün, wie das Gras. |
| `c_blau` | Blau, wie der Himmel. |
| `c_lila` | Lila, wie eine Pflaume. |
| `c_rosa` | Rosa, wie ein Schweinchen. |
| `c_braun` | Braun, wie Schokolade. |
| `c_weiss` | Weiß, wie der Schnee. |
| `garten_intro` | Hilfst du mir? Das Obst kommt in die Körbe. |
| `garten_wohin` | Wohin gehört das? |
| `garten_ja_1` | Ja, genau! |
| `garten_ja_2` | Da passt es! |
| `garten_ja_3` | Prima! |
| `garten_fertig` | Alles eingesammelt. Danke schön! |
| `f_apfel` | Ein roter Apfel. |
| `f_birne` | Eine gelbe Birne. |
| `f_pflaume` | Eine blaue Pflaume. |
| `f_orange` | Und eine Orange. |
| `z_1` | Eins. |
| `z_2` | Und zwei. |
| `z_3` | Und drei. |
| `z_4` | Und vier. |
| `z_5` | Und fünf. |
| `sterne_intro` | Wie viele Sterne leuchten? |
| `buch_1` | Das ist Tupf. Tupf wohnt in Tupfelland. |
| `buch_2` | Eines Abends fällt ein kleiner Stern vom Himmel. Plumps! |
| `buch_3` | Oh. Der kleine Stern ist traurig. Er möchte wieder nach Hause, hoch in den Himmel. |
| `buch_4` | Tupf fragt den Hasen. Der Hase springt ganz hoch. Hopp! Aber nicht hoch genug. |
| `buch_5` | Da hat die Eule eine Idee. Ein Ballon! |
| `buch_6` | Alle pusten zusammen. Der Ballon wird groß und rund. |
| `buch_7` | Der kleine Stern fliegt mit dem Ballon hinauf. Höher und höher. |
| `buch_8` | Jetzt leuchtet der kleine Stern wieder am Himmel. Danke, Tupf! Gute Nacht. |
| `buch_tipp` | Tipp mich mal an! |
| `buch_ende` | Ende. |
| `nacht_1` | Es wird langsam dunkel in Tupfelland. |
| `nacht_2` | Die Tiere sind müde und gähnen. |
| `nacht_3` | Tupf kuschelt sich ins Bett. |
| `nacht_4` | Gute Nacht, Tupfelland. Schlaf gut. Bis bald! |
| `tupf_kichern` | Hihi! Das kitzelt! |
| `tupf_hallo` | Hallo, ich bin Tupf! |
| `sonne` | Da ist die Sonne. Sie scheint so warm. |
| `mond` | Da ist der Mond am Himmel. |
| `wolke` | Eine Wolke. Es regnet! |
| `ballon` | Ein Ballon! |
| `schneemann` | Ein Schneemann! |
