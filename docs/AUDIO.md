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

## Alle Sätze

377 Sätze, in der Reihenfolge von `tools/lines.json`.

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
