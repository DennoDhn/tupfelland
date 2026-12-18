# Stimme und Klang

## Überblick

| Ebene | Quelle | Zur Laufzeit |
|---|---|---|
| Musik | Eigene Komposition, in `src/core/music.js` als Notenfolgen hinterlegt | Synthese mit der Web Audio API |
| Geräusche und Atmosphäre | `src/core/audio.js`, `src/core/ambience.js` | Synthese mit der Web Audio API |
| Instrumente im Musikpavillon | `audio/inst/<instrument>/*.mp3`: Einzeltöne aus CC0-Bibliotheken | Abspielen mit Tonhöhenverschiebung, Hall und Hüllkurve (`src/core/samples.js`) |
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

**Erfahrungen bei der Erstellung (Version 1):**

- Einzelne Wörter („Rot.“, „Eins.“) klingen bei Piper oft verschluckt. Deshalb sind alle Zeilen kurze Sätze mit einem tragenden Zusatz („Rot, wie eine Erdbeere.“, „Und zwei.“).
- Die Verständlichkeit wurde mit einer automatischen Spracherkennung (Whisper *small*) gegengeprüft. Ein Mensch hat die Dateien **nicht** angehört. Bitte einmal alle Sätze anhören, bevor das Kind spielt.
- Andere freie deutsche Stimmen (*kerstin*, *thorsten_emotional*) wurden ausprobiert. *Thorsten high* war am klarsten.

## Instrumentklänge

| Instrument | Quelle (CC0) | Tonumfang (MIDI) |
|---|---|---|
| Klavier | VCSL – Grand Piano (Kawai) | 60–96 |
| Xylophon | VCSL – Xylophone | 67–103 |
| Glockenspiel | VCSL – Glockenspiel | 79–108 |
| Marimba (Memory-Klänge) | VCSL – Marimba | 55–96 |
| Harfe | VCSL – Concert Harp | 48–86 |
| Gitarre | VCSL – Strumstick (gezupftes Saiteninstrument) | 55–81 |
| Flöte | VCSL – Barocke Sopranblockflöte | 84–96 |
| Orgel | VCSL – Pipe Organ | 60–84 |
| Geige | VSCO 2 CE – Solo Violin, Arco Vibrato | 55–81 |
| Kalimba | VCSL – Kalimba (Tansania) | 67–92 |
| Handglocken (Memory-Klänge) | VCSL – Hand Chimes | 72–92 |
| Trommeln, Bongos, Becken, Rassel … | VCSL – Percussion | – |
| Handpan | synthetisiert (additive Synthese mit leichter Schwebung) | D-Kurd-Tonleiter |

`tools/samples.py` wählt pro Instrument einige Stütztöne aus, schneidet sie zu, normalisiert sie und erzeugt `src/core/sample-map.js` mit der **klingenden** Tonhöhe jedes Samples. Diese wird per Tonhöhenanalyse gemessen und nicht aus dem Dateinamen übernommen. Dazwischen liegende Töne entstehen durch Tonhöhenverschiebung des nächstgelegenen Samples (höchstens ±3 Halbtöne). Fehlt ein Sample, zum Beispiel weil es noch nicht geladen ist, spielt sofort ein synthetischer Ersatzklang, damit jede Berührung sofort hörbar ist.

**Ehrlicher Hinweis:** Die Zuordnung der Tonhöhen wurde maschinell gemessen und geprüft. Dabei wurde ein Oktavfehler beim Glockenspiel gefunden und behoben. Wie die Instrumente auf dem iPad-Lautsprecher klingen, hat **niemand angehört**.

## Stimme in Version 2

**Untersuchung: Gibt es eine natürlichere, wärmere Offline-Stimme?**

| Kandidat | Ergebnis |
|---|---|
| Piper *thorsten-high* (bisher) | klar und gleichmäßig. Bleibt die Standardstimme. |
| Piper *kerstin-medium* (weiblich) | weicher, aber auch mit Artikel-Verschluckern („Der Ball“ → „Debald“). Insgesamt nicht klar besser, deshalb nicht eingebaut. |
| Piper *thorsten_emotional-medium* | lebendiger, aber unruhig und für Kleinkinder eher zu theatralisch |
| Chatterbox multilingual (offen, lokal ausführbar) | klingt in Ausschnitten natürlicher, erzeugte aber **erfundene Wortanhänge** (z. B. „…macht Moen. Ähm …“), verschluckte Wortanfänge und brauchte 13–17 s je Satz. Für ein Kinderprogramm ist das zu unzuverlässig, deshalb wird es nicht verwendet. |

Die Bewertung beruht auf **automatischer Spracherkennung (Whisper *small*)** und Signalprüfungen, **nicht auf Anhören**: Die Entwicklungsumgebung hat keinen Lautsprecher. Ob eine Stimme „warm“ klingt, lässt sich damit nicht beurteilen. Diese Einschätzung steht noch aus.

**Neue Sätze (300):** Alle wurden mit *thorsten-high* erzeugt. Kurze Zeilen mit höchstens drei Wörtern werden etwas langsamer gesprochen (`length_scale` 1,22), weil der Artikel sonst verschluckt wird. Ergebnis der Whisper-Gegenprüfung (Wortgleichheit nach Normalisierung):

| Gruppe | Zeilen | von Whisper wortgleich erkannt |
|---|---|---|
| Sätze (Einleitungen, Musik, Puzzle, Memory …) | 26 | 18 (Rest: zusammengesetzte Wörter wie „Puzzlehaus“ → „Putzlerhaus“) |
| Zahlensätze („Das sind drei.“, „Lade vier Äpfel ein.“) | 40 | 32 |
| Einzelwörter mit Artikel („Der Ball.“, „Das Dreieck.“) | 84 | 45 |
| „Wo ist das …?“ (Buchstabe im Satz) | 60 | 23 mit dem richtigen Buchstaben am Ende |
| Einzelne Buchstaben, „A wie Apfel“, Laute („Bö – Ball“) | 90 | sehr wenige |

**Wie das zu lesen ist:** Whisper erkennt einzelne Wörter und Buchstaben ohne Satzzusammenhang grundsätzlich schlecht, auch bei echten Sprechern. Eine niedrige Quote heißt also nicht automatisch, dass die Aufnahme unverständlich ist. Umgekehrt beweist eine hohe Quote nicht, dass ein Satz gut klingt. **Besonders unsicher sind die Buchstabenlaute** (`al_*`, „Bö“, „Mmm“): Gedehnte Laute kann die synthetische Stimme nur annähernd. Deshalb ist der Buchstaben*name* („Be wie Ball“) voreingestellt, und der Laut lässt sich im Elternbereich zuschalten.

**Empfehlung:** Einmal den Buchstabenbaum und das Memory-Zelt durchhören. Unpassende Dateien lassen sich einzeln durch eigene Aufnahmen ersetzen (siehe oben). Am wertvollsten sind dabei `al_*` (Laute) und `aw_*` (Buchstabe mit Wort).

## Bilderbuch-Erzählung (Version 2.1)

Die neue Geschichte „Tupf und der verlorene Tupfen“ hat 23 Seiten. Jede Seite ist **eine** Aufnahme (`tupfen_1` … `tupfen_23`), damit Betonung und Satzmelodie innerhalb einer Seite zusammenhängen. Dazu kommen kurze Figurenstimmen zum Antippen (`tb_*`), die Buchtitel (`titel_*`) und die Frage im Regal (`regal_intro`).

- **Quelle der Texte:** Die Erzähltexte stehen nur in `src/books/tupfen.js` (Feld `text`). `node tools/book_lines.mjs` übernimmt sie nach `tools/lines.json` (ohne Anführungszeichen); `--check` meldet Abweichungen.
- **Erzeugen:** `python3 tools/gen_voice.py --model … --only tupfen_1,…`. Für `tupfen_*` gilt eine eigene Einstellung: `length_scale` 1,16 (ruhiges Tempo) und 0,7 s Pause zwischen den Sätzen (sonst 0,35 s). Titel werden wie die erste Geschichte gesprochen.
- **Dauer (gemessen mit ffprobe):** 23 Seiten zusammen **8 Minuten 5 Sekunden** reine Erzählung (13–30 s je Seite). Mit Titel, Umblättern und kurzen Pausen zum Schauen ergibt das etwa 9–10 Minuten.
- **Whisper-Gegenprüfung (*small*):** 23 Seiten, Wortübereinstimmung nach Normalisierung 0,78–1,00 (Mittel 0,91). Die Abweichungen sind fast alle typische Erkennungsfehler: die Fantasienamen („Tupf“ → „Topf“, „Pieks“ → „Piks“), Zahlen als Ziffern, zusammengeschriebene Wörter. Auffällig und darum einmal neu erzeugt bzw. umformuliert: Seite 2 („Zählst du mit?“ wurde zu „Du kannst mitzählen!“). Bei `tb_pieks_hallo` und am Satzanfang von Seite 17 und 23 erkennt Whisper „Pieks“ unsicher („Peaks“, „Tix“). Ob das beim Anhören stört, ist **nicht geprüft**.
- **Nicht angehört.** Betonung, Wärme und Pausen wurden nur gemessen. Wenn eine Seite holpert, lässt sie sich einzeln ersetzen: eigene Aufnahme als `audio/voice/tupfen_<n>.mp3` speichern und `npm run build` ausführen.

**Vorrang der Stimme im Buch:** Während erzählt wird, werden Geräusche und Atmosphäre um etwa 45 % leiser (die Musik wird ohnehin abgesenkt), und Figuren sprechen nicht dazwischen. Ihre Geräusche und Animationen laufen weiter. Beim Umblättern, Zurückgehen oder Zuklappen endet die laufende Erzählung sofort.

## Alle Sätze

416 Sätze, in der Reihenfolge von `tools/lines.json`.

| Datei (`audio/voice/…mp3`) | Text |
|---|---|
| `hallo_1` | Hallo! Schön, dass du da bist. |
| `hallo_2` | Hallo! Wie schön, dich zu sehen! |
| `hallo_3` | Komm, wir spielen in Tupfelland! |
| `abend_hallo` | Guten Abend! Es wird schon dunkel in Tupfelland. |
| `ort_wiese` | Wir gehen auf die Versteckwiese. |
| `ort_teich` | Wir gehen zum Froschteich. |
| `ort_malhaus` | Wir gehen in die Kreativwerkstatt. |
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
| `ort_musik` | Wir gehen in den Musikpavillon. |
| `ort_puzzle` | Wir gehen ins Puzzlehaus. |
| `ort_memory` | Wir gehen ins Memory-Zelt. |
| `ort_abc` | Wir gehen zum Buchstabenbaum. |
| `ort_zahlen` | Wir fahren mit dem Zahlenzug. |
| `musik_intro` | Willkommen im Musikpavillon! Such dir ein Instrument aus. |
| `musik_nach` | Hör mal zu. Und jetzt du! |
| `musik_schoen` | Das klingt wunderschön! |
| `musik_zauber` | Zaubermusik! Jetzt wird aus jedem Ton ein Lied. |
| `musik_trommel` | Trommel mit mir! |
| `i_klavier` | Das Klavier. |
| `i_xylophon` | Das Xylophon. |
| `i_glockenspiel` | Das Glockenspiel. |
| `i_kalimba` | Die Kalimba. |
| `i_harfe` | Die Harfe. |
| `i_gitarre` | Die Gitarre. |
| `i_trommeln` | Die Trommeln. |
| `i_bongos` | Die Bongos. |
| `i_handpan` | Die Händpän. |
| `i_floete` | Die Flöte. |
| `i_orgel` | Die Orgel. |
| `i_geige` | Die Geige. |
| `mal_galerie` | Das sind deine Bilder! |
| `c_schwarz` | Schwarz, wie die Nacht. |
| `w_finger` | Fingerfarbe! |
| `w_wachs` | Der Wachsmalstift. |
| `w_stift` | Der Buntstift. |
| `w_aquarell` | Wasserfarbe! |
| `w_regenbogen` | Der Regenbogenpinsel! |
| `w_glitzer` | Glitzerzauber! |
| `w_stempel` | Die Stempel! |
| `w_eimer` | Der Farbeimer. Tipp auf eine Fläche! |
| `w_radierer` | Der Radiergummi. |
| `memory_intro` | Welche Karten gehören zusammen? |
| `memory_gleich` | Finde das Gleiche! |
| `memory_hoer` | Hör gut zu! Welche Karten klingen gleich? |
| `form_kreis` | Der Kreis. |
| `form_quadrat` | Das Quadrat. |
| `form_dreieck` | Das Dreieck. |
| `form_rechteck` | Das Rechteck. |
| `form_stern` | Der Stern. |
| `form_herz` | Das Herz. |
| `form_oval` | Das Oval. |
| `form_raute` | Die Raute. |
| `puzzle_intro` | Welches Puzzle möchtest du legen? |
| `puzzle_fertig` | Geschafft! Das Bild ist fertig. |
| `puzzle_schatten` | Wer passt in welchen Schatten? |
| `puzzle_formen` | Welche Form passt in welches Loch? |
| `t_apfel` | Der Apfel. |
| `t_birne` | Die Birne. |
| `t_banane` | Die Banane. |
| `t_erdbeere` | Die Erdbeere. |
| `t_kirsche` | Die Kirschen. |
| `t_traube` | Die Weintrauben. |
| `t_zitrone` | Die Zitrone. |
| `t_orange` | Die Orange. |
| `t_karotte` | Die Karotte. |
| `t_tomate` | Die Tomate. |
| `t_gurke` | Die Gurke. |
| `t_auto` | Das Auto. |
| `t_bus` | Der Bus. |
| `t_lok` | Die Lokomotive. |
| `t_flugzeug` | Das Flugzeug. |
| `t_boot` | Das Boot. |
| `t_fahrrad` | Das Fahrrad. |
| `t_traktor` | Der Traktor. |
| `t_rakete` | Die Rakete. |
| `t_ball` | Der Ball. |
| `t_tasse` | Die Tasse. |
| `t_schuh` | Der Schuh. |
| `t_uhr` | Die Uhr. |
| `t_hut` | Der Hut. |
| `t_schirm` | Der Regenschirm. |
| `t_teddy` | Der Teddy. |
| `t_schluessel` | Der Schlüssel. |
| `t_lampe` | Die Lampe. |
| `t_geschenk` | Die Überraschung. |
| `t_buch` | Das Buch. |
| `t_jojo` | Das Jo-Jo. |
| `t_nest` | Das Nest. |
| `t_clown` | Der Clown. |
| `t_fuss` | Der Fuß. |
| `t_oelkanne` | Die Ölkanne. |
| `t_sonne` | Die Sonne. |
| `t_mond` | Der Mond. |
| `t_stern` | Der Stern. |
| `t_herz` | Das Herz. |
| `t_blume` | Die Blume. |
| `t_baum` | Der Baum. |
| `t_haus` | Das Haus. |
| `t_affe` | Das Äffchen. |
| `t_delfin` | Der Delfin. |
| `t_fisch` | Der Fisch. |
| `t_giraffe` | Die Giraffe. |
| `t_loewe` | Der Löwe. |
| `t_oktopus` | Der Oktopus. |
| `t_pinguin` | Der Pinguin. |
| `t_qualle` | Die Qualle. |
| `t_vogel` | Der Vogel. |
| `t_wal` | Der Wal. |
| `t_yak` | Der Jak. |
| `t_zebra` | Das Zebra. |
| `t_schnecke` | Die Schnecke. |
| `ln_a` | A. |
| `aw_a` | A wie Apfel. |
| `al_a` | Aaa – Apfel. |
| `ln_b` | Be. |
| `aw_b` | Be wie Ball. |
| `al_b` | Bö – Ball. |
| `ln_c` | Tse. |
| `aw_c` | Tse wie Clown. |
| `al_c` | Tse – Clown. |
| `ln_d` | De. |
| `aw_d` | De wie Delfin. |
| `al_d` | Dö – Delfin. |
| `ln_e` | E. |
| `aw_e` | E wie Ente. |
| `al_e` | Eee – Ente. |
| `ln_f` | Eff. |
| `aw_f` | Eff wie Fisch. |
| `al_f` | Fff – Fisch. |
| `ln_g` | Ge. |
| `aw_g` | Ge wie Giraffe. |
| `al_g` | Gö – Giraffe. |
| `ln_h` | Ha. |
| `aw_h` | Ha wie Hase. |
| `al_h` | Hhh – Hase. |
| `ln_i` | I. |
| `aw_i` | I wie Igel. |
| `al_i` | Iii – Igel. |
| `ln_j` | Jott. |
| `aw_j` | Jott wie Jo-Jo. |
| `al_j` | Jö – Jo-Jo. |
| `ln_k` | Ka. |
| `aw_k` | Ka wie Katze. |
| `al_k` | Kö – Katze. |
| `ln_l` | Ell. |
| `aw_l` | Ell wie Löwe. |
| `al_l` | Lll – Löwe. |
| `ln_m` | Emm. |
| `aw_m` | Emm wie Maus. |
| `al_m` | Mmm – Maus. |
| `ln_n` | Enn. |
| `aw_n` | Enn wie Nest. |
| `al_n` | Nnn – Nest. |
| `ln_o` | O. |
| `aw_o` | O wie Oktopus. |
| `al_o` | Ooo – Oktopus. |
| `ln_p` | Pe. |
| `aw_p` | Pe wie Pinguin. |
| `al_p` | Pö – Pinguin. |
| `ln_q` | Ku. |
| `aw_q` | Ku wie Qualle. |
| `al_q` | Kw – Qualle. |
| `ln_r` | Err. |
| `aw_r` | Err wie Rakete. |
| `al_r` | Rrr – Rakete. |
| `ln_s` | Ess. |
| `aw_s` | Ess wie Sonne. |
| `al_s` | Sss – Sonne. |
| `ln_t` | Te. |
| `aw_t` | Te wie Tomate. |
| `al_t` | Tö – Tomate. |
| `ln_u` | U. |
| `aw_u` | U wie Uhr. |
| `al_u` | Uuu – Uhr. |
| `ln_v` | Fau. |
| `aw_v` | Fau wie Vogel. |
| `al_v` | Fff – Vogel. |
| `ln_w` | We. |
| `aw_w` | We wie Wal. |
| `al_w` | Www – Wal. |
| `ln_x` | Iks. |
| `aw_x` | Iks wie Xylophon. |
| `al_x` | Ks – Xylophon. |
| `ln_y` | Üpsilon. |
| `aw_y` | Üpsilon wie Jak. |
| `al_y` | Üüü – Jak. |
| `ln_z` | Tsett. |
| `aw_z` | Tsett wie Zebra. |
| `al_z` | Ts – Zebra. |
| `ln_ae` | Ä. |
| `aw_ae` | Ä wie Äffchen. |
| `al_ae` | Äää – Äffchen. |
| `ln_oe` | Ö. |
| `aw_oe` | Ö wie Ölkanne. |
| `al_oe` | Ööö – Ölkanne. |
| `ln_ue` | Ü. |
| `aw_ue` | Ü wie Überraschung. |
| `al_ue` | Üüü – Überraschung. |
| `ln_sz` | Eszett. |
| `aw_sz` | Eszett, wie in Fuß. |
| `al_sz` | Sss, wie in Fuß. |
| `abc_intro` | Am Buchstabenbaum wachsen Buchstaben. Tipp eine Frucht an! |
| `abc_toll` | Toll gemacht! |
| `n_1` | Eins. |
| `sind_1` | Das ist einer! |
| `gib_1` | Lade einen Apfel ein. |
| `wo_1` | Wo ist einer? |
| `n_2` | Zwei. |
| `sind_2` | Das sind zwei! |
| `gib_2` | Lade zwei Äpfel ein. |
| `wo_2` | Wo sind zwei? |
| `n_3` | Drei. |
| `sind_3` | Das sind drei! |
| `gib_3` | Lade drei Äpfel ein. |
| `wo_3` | Wo sind drei? |
| `n_4` | Vier. |
| `sind_4` | Das sind vier! |
| `gib_4` | Lade vier Äpfel ein. |
| `wo_4` | Wo sind vier? |
| `n_5` | Fünf. |
| `sind_5` | Das sind fünf! |
| `gib_5` | Lade fünf Äpfel ein. |
| `wo_5` | Wo sind fünf? |
| `n_6` | Sechs. |
| `sind_6` | Das sind sechs! |
| `gib_6` | Lade sechs Äpfel ein. |
| `wo_6` | Wo sind sechs? |
| `n_7` | Sieben. |
| `sind_7` | Das sind sieben! |
| `gib_7` | Lade sieben Äpfel ein. |
| `wo_7` | Wo sind sieben? |
| `n_8` | Acht. |
| `sind_8` | Das sind acht! |
| `gib_8` | Lade acht Äpfel ein. |
| `wo_8` | Wo sind acht? |
| `n_9` | Neun. |
| `sind_9` | Das sind neun! |
| `gib_9` | Lade neun Äpfel ein. |
| `wo_9` | Wo sind neun? |
| `n_10` | Zehn. |
| `sind_10` | Das sind zehn! |
| `gib_10` | Lade zehn Äpfel ein. |
| `wo_10` | Wo sind zehn? |
| `zahl_intro` | Tut tut! Der Zahlenzug kommt. |
| `zahl_zaehl` | Komm, wir zählen! Tipp jeden an. |
| `zahl_mehr` | Wo sind mehr? |
| `zahl_toll` | Super gezählt! |
| `abcwo_a` | Wo ist das A? |
| `abcklein_a` | Wo ist das kleine A? |
| `abcwo_b` | Wo ist das Be? |
| `abcklein_b` | Wo ist das kleine Be? |
| `abcwo_c` | Wo ist das Tse? |
| `abcklein_c` | Wo ist das kleine Tse? |
| `abcwo_d` | Wo ist das De? |
| `abcklein_d` | Wo ist das kleine De? |
| `abcwo_e` | Wo ist das E? |
| `abcklein_e` | Wo ist das kleine E? |
| `abcwo_f` | Wo ist das Eff? |
| `abcklein_f` | Wo ist das kleine Eff? |
| `abcwo_g` | Wo ist das Ge? |
| `abcklein_g` | Wo ist das kleine Ge? |
| `abcwo_h` | Wo ist das Ha? |
| `abcklein_h` | Wo ist das kleine Ha? |
| `abcwo_i` | Wo ist das I? |
| `abcklein_i` | Wo ist das kleine I? |
| `abcwo_j` | Wo ist das Jott? |
| `abcklein_j` | Wo ist das kleine Jott? |
| `abcwo_k` | Wo ist das Ka? |
| `abcklein_k` | Wo ist das kleine Ka? |
| `abcwo_l` | Wo ist das Ell? |
| `abcklein_l` | Wo ist das kleine Ell? |
| `abcwo_m` | Wo ist das Emm? |
| `abcklein_m` | Wo ist das kleine Emm? |
| `abcwo_n` | Wo ist das Enn? |
| `abcklein_n` | Wo ist das kleine Enn? |
| `abcwo_o` | Wo ist das O? |
| `abcklein_o` | Wo ist das kleine O? |
| `abcwo_p` | Wo ist das Pe? |
| `abcklein_p` | Wo ist das kleine Pe? |
| `abcwo_q` | Wo ist das Ku? |
| `abcklein_q` | Wo ist das kleine Ku? |
| `abcwo_r` | Wo ist das Err? |
| `abcklein_r` | Wo ist das kleine Err? |
| `abcwo_s` | Wo ist das Ess? |
| `abcklein_s` | Wo ist das kleine Ess? |
| `abcwo_t` | Wo ist das Te? |
| `abcklein_t` | Wo ist das kleine Te? |
| `abcwo_u` | Wo ist das U? |
| `abcklein_u` | Wo ist das kleine U? |
| `abcwo_v` | Wo ist das Fau? |
| `abcklein_v` | Wo ist das kleine Fau? |
| `abcwo_w` | Wo ist das We? |
| `abcklein_w` | Wo ist das kleine We? |
| `abcwo_x` | Wo ist das Iks? |
| `abcklein_x` | Wo ist das kleine Iks? |
| `abcwo_y` | Wo ist das Üpsilon? |
| `abcklein_y` | Wo ist das kleine Üpsilon? |
| `abcwo_z` | Wo ist das Tsett? |
| `abcklein_z` | Wo ist das kleine Tsett? |
| `abcwo_ae` | Wo ist das Ä? |
| `abcklein_ae` | Wo ist das kleine Ä? |
| `abcwo_oe` | Wo ist das Ö? |
| `abcklein_oe` | Wo ist das kleine Ö? |
| `abcwo_ue` | Wo ist das Ü? |
| `abcklein_ue` | Wo ist das kleine Ü? |
| `abcwo_sz` | Wo ist das Eszett? |
| `abcklein_sz` | Wo ist das kleine Eszett? |
| `regal_intro` | Welche Geschichte möchtest du hören? |
| `titel_stern` | Tupf und der kleine Stern. |
| `titel_tupfen` | Tupf und der verlorene Tupfen. |
| `tb_hase` | Ein Radieschen ist auch rund. Möchtest du knabbern? |
| `tb_kueken` | Blubb, blubb! Was finden wir denn da? |
| `tb_frosch` | Quak! Es ist in den Wald gerollt! |
| `tb_mut` | Immer nur ein Stein. Du schaffst das! |
| `tb_lotte` | Ich bin Lotte. Ich habe ganz viel Zeit. |
| `tb_eule` | Schuhu! Du bist nicht allein. |
| `tb_licht` | Juhu! Jetzt ist der Wald ganz hell! |
| `tb_pieks_hallo` | Hallo! Ich bin Pieks. |
| `tb_pieks_kitzel` | Hihi! Meine Stacheln wackeln! |
| `tb_tupfen` | Mein Tupfen! Da ist er ja! |
| `tb_freunde` | Wir sind Tupfen-Freunde! |
| `tb_stern` | Hallo, kleiner Stern! |
| `tupfen_1` | Guten Morgen, Tupfelland! Die Sonne kitzelt Tupf an der Nase. Tupf reckt sich und streckt sich, so hoch er nur kann. Dann hüpft er aus seinem Häuschen. Hopp! Der kleine Vogel singt: Tirili, tirili. Guten Morgen, Vogel!, ruft Tupf. Was für ein schöner Morgen. |
| `tupfen_2` | Tupf schaut in die Pfütze. Da ist ja Tupf! Wie jeden Morgen zählt er seine Tupfen. Du kannst mitzählen! Eins, zwei, drei, vier, fünf. Fünf? Tupf zählt noch einmal. Eins, zwei, drei, vier, fünf. Oh nein! Ein Tupfen fehlt! Der große, runde Tupfen am Bauch ist weg. |
| `tupfen_3` | Tupf wird ganz traurig. Eine kleine Träne kullert über seine Wange. Ohne meinen Tupfen bin ich doch nicht richtig Tupf, schnieft er. Dann wischt er die Träne weg. Ich gehe meinen Tupfen suchen, sagt er. Und wenn es ganz, ganz weit ist! Tupf holt tief Luft und hüpft los. Hopp, hopp, hopp. |
| `tupfen_4` | Im Garten sitzt der Hase und knabbert an einer Möhre. Hase, hast du meinen Tupfen gesehen? Er ist rund und hell, wie ein kleiner Mond. Der Hase wackelt mit den Ohren. Rund? Hier, nimm ein Radieschen! Das Radieschen ist rund. Aber es ist rot. Und es ist ein bisschen schmutzig. Tupf muss lachen. Danke, Hase. Aber das ist kein Tupfen. |
| `tupfen_5` | Am Teich schwimmt Mama Ente mit ihren drei Küken. Habt ihr meinen Tupfen gesehen? Rund und hell, wie ein kleiner Mond? Quak, quak! Die Küken tauchen unter. Blubb, blubb, blubb. Sie finden einen Kiesel, eine Feder und ein Blatt. Aber keinen Tupfen. Tut uns leid, piepsen die Küken. |
| `tupfen_6` | Da ruft der Frosch von seinem Seerosenblatt: Quak! Ich habe etwas gesehen! Etwas Rundes, Helles. Es ist gerollt und gerollt, über den Bach bis in den Wald. Tupf hüpft vor Freude in die Luft, so hoch er kann. Danke, lieber Frosch! Und schon ist er unterwegs. |
| `tupfen_7` | Doch am Bach bleibt Tupf stehen. Das Wasser gluckert und plätschert. Die Steine im Bach sind nass und glatt. Tupf wird ganz mulmig im Bauch. Was ist, wenn ich ins Wasser plumpse? Tupf hüpft einen Schritt vor. Und wieder einen Schritt zurück. Hm. Was soll er nur machen? |
| `tupfen_8` | Da paddelt das kleinste Küken heran. Ich zeig dir, wie es geht! Immer nur ein Stein. Schritt für Schritt. Tupf atmet tief ein. Hopp, auf den ersten Stein. Hopp, auf den zweiten. Hopp, hopp, hopp! Geschafft! Tupf ist über den Bach gekommen. |
| `tupfen_9` | Am anderen Ufer kriecht eine Schnecke über ein Blatt. Ganz, ganz langsam. Ich bin Lotte, sagt sie. Dein Tupfen ist hier vorbeigerollt. Schnell wie der Wind! Na ja, sagt Lotte und lächelt. Für eine Schnecke ist alles schnell wie der Wind. Tupf kichert. Danke, Lotte. Kommst du heute Abend zu mir? Dann feiern wir. Ich komme, sagt Lotte. Aber es kann ein bisschen dauern. |
| `tupfen_10` | Nun steht Tupf am Waldrand. Die Bäume sind hoch, viel höher als sein Häuschen. Die Sonne geht schon schlafen, und zwischen den Stämmen wird es dunkel. Tupf macht sich ganz klein. Da drinnen ist es so dunkel, flüstert er. Ich traue mich nicht. |
| `tupfen_11` | Schuhu! Auf einem dicken Ast sitzt die Eule. Hab keine Angst, kleiner Tupf. Im Dunkeln ist es nur dunkel. Die Bäume sind dieselben Bäume wie am Tag. Und schau einmal genau hin: Du bist nicht allein. Tupf schaut genau hin. Was blinkt denn da? |
| `tupfen_12` | Plötzlich leuchtet ein kleines Licht. Und noch eins. Und noch eins! Die Glühwürmchen sind aufgewacht. Sie tanzen um Tupf herum und machen ihm den Weg hell. Tupf lächelt. Mit so vielen kleinen Lichtern ist der Wald gar nicht mehr gruselig. Er ist sogar ein bisschen schön. |
| `tupfen_13` | Da raschelt es im Laub. Rasch, rasch, rasch. Ein Blätterhaufen bewegt sich! Und dann hört Tupf etwas. Schnief. Schnief. Da weint ja jemand! Tupf nimmt seinen ganzen Mut zusammen und schaut nach. |
| `tupfen_14` | Unter den Blättern liegt eine kleine, stachelige Kugel. Hallo, sagt Tupf ganz leise. Ich bin Tupf. Warum weinst du denn? Langsam schaut ein Näschen heraus. Dann ein Auge. Dann zwei. Ich bin Pieks, sagt der kleine Igel. Und er schnieft noch einmal ganz leise. |
| `tupfen_15` | Alle laufen vor mir weg, schnieft Pieks. Weil ich so pieksig bin. Ich habe keinen einzigen Freund. Tupf setzt sich neben ihn. Ganz nah, aber nicht zu nah, wegen der Stacheln. Ich laufe nicht weg, sagt Tupf. Ich bleibe hier bei dir. Da hört Pieks auf zu weinen. |
| `tupfen_16` | Da strahlt Pieks. Darf ich dir meinen Schatz zeigen? Heute Morgen ist ein kleiner Mond zu mir gerollt. Rund und hell. Er steckt auf meinen Stacheln, schau! Tupf macht große Augen. Das ist kein Mond. Das ist mein Tupfen! |
| `tupfen_17` | Pieks wird ganz still. Dann ist er gar nicht für mich, sagt er leise. Vorsichtig zupft er den Tupfen von seinen Stacheln. Hier, Tupf. Er gehört dir. Tupf drückt den Tupfen an seinen Bauch. Klick! Da sitzt er wieder, genau an seinem Platz. Danke, Pieks, sagt Tupf. Das war sehr lieb von dir. |
| `tupfen_18` | Tupf zählt: Eins, zwei, drei, vier, fünf, sechs. Alle Tupfen sind wieder da! Aber Pieks schaut auf den Boden. Da hat Tupf eine Idee. Pieks, willst du mein Freund sein? Komm mit nach Tupfelland! Pieks nickt so doll, dass alle seine Stacheln wackeln. |
| `tupfen_19` | Zusammen gehen die beiden durch den Wald. Pieks kennt jeden Weg, und die Glühwürmchen leuchten. Doch am Bach bleibt Pieks stehen. Jetzt zeigt Tupf, wie es geht: Immer nur ein Stein. Hopp, hopp, hopp! Geschafft! Zu zweit ist man viel mutiger. |
| `tupfen_20` | In Tupfelland warten schon alle. Oh, ein Igel, ruft der Hase und hüpft ein Stück zurück. Der pikst doch! Tupf lacht. Pieks ist außen ein bisschen pieksig. Aber innen ist er ganz weich und lieb. Das ist Pieks. Mein neuer Freund. |
| `tupfen_21` | Das muss gefeiert werden! Die Frösche singen, die Enten tanzen, und der Hase bringt Möhren für alle. Tupf hat noch eine Idee. Mit Beerensaft malt er Pieks bunte Tupfen auf die Stacheln. Rot, gelb und blau. Jetzt sind wir Tupfen-Freunde, ruft Pieks. Und er dreht sich im Kreis, damit alle seine bunten Tupfen sehen können. |
| `tupfen_22` | Ganz zum Schluss kommt noch jemand angekrochen. Es ist Lotte, die Schnecke. Bin ich zu spät?, fragt sie. Nein, rufen alle. Du kommst genau richtig! Denn jetzt geht der Mond auf. Rund und hell. Fast wie ein großer Tupfen. Und alle schauen zusammen in den Himmel. |
| `tupfen_23` | Es wird Nacht in Tupfelland. Am Himmel blinkt der kleine Stern, als wollte er Hallo sagen. Pieks kuschelt sich in ein weiches Blätterbett vor Tupfs Häuschen. Er ist müde, aber glücklich. Gute Nacht, Pieks. Gute Nacht, Tupf. Ein Tupfen kann verloren gehen. Aber ein Freund, der bleibt. |
| `tb_kueken2` | Komm, ich zeig dir, wie es geht! |

## Audio-Freigabe, Fehlerbehebung und Audio-Hilfe (Version 2.1.1)

### Was nach dem Update auf 2.1 kaputt war – und warum

**1. Die Schalter im Elternbereich reagierten auf iPad/iPhone nicht (bestätigt).**
Jeder Schalter ist eine unsichtbare Checkbox über einer gezeichneten Pille. Chromium (Android, Desktop) zieht die Checkbox mit `inset: 0` auf die volle Größe von 58 × 34 px. **WebKit (Safari, jede iPadOS-/iOS-App) lässt sie bei ihrer Eigengröße von 12 × 12 px oben links.** Ein Tipp auf den sichtbaren Schalter traf daher ins Leere. Gemessen wurde das in der CI mit Playwright-WebKit: Checkbox 12 × 12, Treffer auf `SPAN.p-toggle`, Zustand vor und nach dem Tipp gleich. In Chromium war die Checkbox 58 × 34 groß und schaltete um. Betroffen waren **alle** Schalter des Elternbereichs auf Apple-Geräten, vermutlich schon seit Version 1. Aufgefallen ist es nicht, weil die automatischen Tests nie einen Schalter in seiner sichtbaren Mitte angetippt haben.
*Behebung:* ausdrückliche Größe (`width/height: 100%`, `appearance: none`) in `styles/app.css`. Der neue Test `tests/audio-center.mjs` tippt jeden Ton-Schalter in seiner sichtbaren Mitte an, in Chromium **und** WebKit.

**2. Kein Ton auf dem iPad (Ursache auf dem Gerät nicht bestätigt, Kandidaten alle behoben).**
Version 2.1 hat die Ton-Startlogik nicht verändert (`audio.js`, `main.js`, `voice.js` und `samples.js` sind identisch mit dem Hotfix 2.0.1). Der Vergleich mit dem Hotfix zeigt aber Schwachstellen, die auf einem iPad zu dauerhafter Stille führen können. Sie wurden erst mit dem großen 2.1-Update und einem Neustart der App wirksam:

| Schwachstelle (2.0.1 bis 2.1.0) | Folge | Änderung in 2.1.1 |
|---|---|---|
| Ein mit dem Schalter stummgeschalteter Kanal ließ sich auf dem iPad nicht wieder einschalten (siehe 1). Ein Fehltipp genügte, denn die 12 px große Fläche oben links war tatsächlich aktiv. | Musik, Geräusche oder Sprache bleiben dauerhaft stumm, **nur auf diesem Gerät**. Das Smartphone hat eigene Einstellungen. | Schalter repariert. „Automatisch reparieren“ schaltet den Ton wieder ein, wenn alle drei Kanäle aus sind. Die Audio-Hilfe zeigt stumme Kanäle an. |
| Gespeicherte Lautstärken wurden ungeprüft übernommen (`null`, Text, `NaN` aus älteren oder abgebrochenen Speicherständen). | Der Pegel in Web Audio wird `NaN` oder 0, und der Kanal bleibt still. | `sanitizeAudio()` beim Laden: nur ungültige Ton-Werte werden ersetzt und gespeichert, alles andere bleibt. Zusätzlich nimmt `setVolumes()` nur gültige Zahlen an. |
| Die Engine wurde bereits in `pointerdown` verworfen und neu angelegt. iOS/iPadOS und Android werten `pointerdown` bei Fingerberührung **nicht** als Aktion, die Ton freigeben darf. | Die neue Engine startet blockiert. Laufende Sprache und Musik werden dabei abgebrochen. | Verworfen und neu angelegt wird nur noch in `pointerup`, `touchend`, `click` und `keydown`. |
| „Eingefrorene Uhr“ führte nach 2,4 s zum Neuaufbau, ohne Mindestabstand und ohne Obergrenze. | Möglich ist eine Schleife, die alle paar Berührungen den Ton abreißt. | Neuaufbau erst nach ≥ 2 echten Freigabeversuchen und > 3 s Stillstand, höchstens alle 15 s und höchstens dreimal je Sitzung. |
| `navigator.audioSession.type` wurde bei **jeder** Berührung neu gesetzt, auch während Ton lief. | Unter iPadOS kann das die Audio-Sitzung umkonfigurieren oder unterbrechen. | Die Sitzung wird vor dem Anlegen gesetzt und danach nur, wenn gerade kein Ton läuft und der Wert abweicht. |
| „Ton testen“ im Elternbereich hat die Engine jedes Mal neu aufgebaut. | Unnötige Neustarts, und ausgerechnet der Test konnte den Ton kurz zerstören. | „Ton testen“ gibt nur frei. Der Neuaufbau ist ein eigener, beschrifteter Schritt in der Audio-Hilfe. |
| Nach einem Update übernahm der neue Service Worker sofort (`skipWaiting` + `clients.claim`). Eine laufende Seite konnte dann alte und neue Programmteile mischen. Eine installierte iPad-App startet selten neu und fragte nie nach Updates. | Ein uneinheitlicher Stand bis zum nächsten echten Neustart. | Bei `controllerchange` lädt die Seite einmal neu, aber nur im Hintergrund oder auf Start/Karte, nie mitten im Spiel. Beim Zurückkehren (höchstens alle 30 min) wird `registration.update()` aufgerufen. |
| Auf iPads ohne `navigator.audioSession` (vor iPadOS 17) folgt Web Audio dem Stummschalter. | Mit aktivem Stummschalter bleibt Tupfelland lautlos. | Einmal wird ein stiller `<audio>`-Ton in einer Berührung abgespielt. Die Audio-Hilfe weist auf den Stummschalter hin. |

Welche dieser Ursachen auf dem iPad der Familie tatsächlich gegriffen hat, ließ sich ohne Gerät nicht feststellen. Der **Diagnosebericht** der Audio-Hilfe zeigt es: Engine-Zustand, Neustarts, gespeicherte Stummschaltung, beim Laden reparierte Werte, Protokoll.

### Regeln für künftige Änderungen (bitte einhalten)

1. **Ton nur in echten Aktionen freigeben** (`pointerup`, `touchend`, `click`, `keydown`). In `pointerdown` darf die Engine höchstens angelegt, nie ersetzt werden.
2. **Es gibt genau einen AudioContext.** Ersetzt wird er nur über `rebuildAudio()` in `main.js`. Das Ersetzen ist begrenzt, und `audio.js` erzwingt diese Grenze.
3. **Die Audio-Sitzung nie während laufender Wiedergabe ändern.**
4. **Jede neue gespeicherte Ton-Einstellung** in `DEFAULTS` **und** in `sanitizeAudio()` aufnehmen.
5. **Jeder neue Schalter** nutzt `toggle()` aus `parents.js` (die WebKit-feste CSS) und wird in `tests/audio-center.mjs` per Tipp in die sichtbare Mitte geprüft.
6. **Nach jeder Dateiänderung** `npm run build` ausführen. Das erzeugt `sw.js` **und** die Prüfliste `src/core/audio-manifest.js` neu. `npm test` bricht ab, wenn eins davon veraltet ist.
7. CI (`.github/workflows/pages.yml`) führt alle Tests in **Chromium und WebKit** aus. Ein Merge nach `main` erfolgt nur, wenn beide grün sind.

### Audio-Hilfe im Elternbereich

Zu finden unter Elternbereich → Klang → **Audio-Hilfe – Öffnen**.

- **Statusanzeige** (grün, gelb oder rot) in Alltagssprache. Darunter die einzelnen Befunde: Klang-Engine, Lautstärken, gespeicherte Einstellungen, Audio-Sitzung/Stummschalter, Offline-Speicher, Audiodateien.
- **Ton-Tests** für Sprache, Musik, Instrumente (Klavier-Aufnahmen) und Geräusche. Jeder spielt einen kurzen Klang und **misst das Signal in der Klang-Engine** (Analyser am jeweiligen Kanal). Ob es aus dem Lautsprecher kommt, kann nur ein Mensch hören; das steht auch im Ergebnis.
- **Ton freigeben** weckt eine pausierte, blockierte oder vom System unterbrochene Engine (`resume()` in der Berührung).
- **Klang-Engine neu starten** baut die Engine komplett neu auf und startet danach Musik und Atmosphäre der aktuellen Szene.
- **Einstellungen reparieren** ersetzt nur ungültige Ton-Werte. Sind alle Kanäle aus, werden sie wieder eingeschaltet.
- **Ton-Einstellungen zurücksetzen** setzt nur Lautstärken und Stummschaltung zurück (mit Rückfrage).
- **Audiodateien prüfen** prüft alle 514 Sprach- und Instrumentendateien gegen die Prüfliste (Größe, MP3-Kopf, SHA-256) und meldet, ob sie offline gespeichert sind.
- **Fehlerhafte Dateien ersetzen** lädt die Dateien frisch vom Server, am Service-Worker-Cache vorbei (`?tupfel-fresh`). Erst nach erfolgreicher Prüfung wird die Kopie in den Offline-Speicher gelegt.
- **Automatisch reparieren** führt alles nacheinander aus: Einstellungen, Engine (Neuaufbau oder Freigabe noch innerhalb des Tipps), Service-Worker-Update, Dateiprüfung und -ersatz, Probeton mit Messung.
- **Technischer Bericht** zum Kopieren. Er enthält Version, Cache-Name, App- oder Browser-Modus, Gerätekennung (User-Agent), Engine-Daten, Einstellungen, Dateien, Tests und Protokoll. Er enthält keine Spielstände, Namen oder Adressen.

**Was die Audio-Hilfe nie tut:** Spielstände, Lesezeichen der Bücher, Bilder, Entwicklungsstufen oder andere Einstellungen löschen oder ändern. Sie leert auch nie den Offline-Speicher; sie ergänzt ihn nur oder ersetzt eine nachweislich beschädigte Datei durch eine geprüfte Kopie.
