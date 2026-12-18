# Qualitätssicherung (Version 2.0 bis 2.1.1)

**Kurz gesagt:** Alles wurde automatisch in **Chromium** und in **WebKit** (der Browser-Engine von Safari) unter Linux geprüft, in drei iPad-Bildschirmgrößen und mit simulierter Touch-Eingabe. **Auf einem echten iPad wurde nichts getestet**, und **niemand hat die Klänge angehört**. Die Tabelle unten trennt das genau.

## Was wie geprüft wurde

| Prüfung | Wie | Echtes Gerät? |
|---|---|---|
| Alle 11 Orte über die Karte erreichbar, Kartenwischen | Playwright, Chromium **und WebKit**, 3 Größen | nein, simuliert |
| Kreativwerkstatt: malen, automatisch speichern (IndexedDB) | Playwright, Chromium und WebKit | nein |
| Kreativwerkstatt: alle 9 Werkzeuge, Farbeimer mit Linien-Grenze, Rückgängig (9 Schritte ≈ 8,5 MB), Ausmalbild, Galerie, Übernahme der Bilder aus Version 1 | eigene Playwright-Skripte + Screenshots, Chromium | nein |
| Musikpavillon: alle 12 Instrumente öffnen, über alle Tasten gleiten, Zaubermusik, Tupf-Vorspiel | Playwright-Skript + Screenshots quer/hoch, Chromium | nein |
| Musikpavillon: Klaviersamples werden geladen | Playwright, Chromium und WebKit | nein |
| Puzzle: 4 Teile ziehen bzw. antippen bis zum fertigen, lebendigen Bild | Playwright, Chromium und WebKit | nein |
| Puzzle: 12 Teile, Schattenpuzzle (quer/hoch) | Skript + Screenshots, Chromium | nein |
| Memory: verdecktes Memory mit Fehlversuchen bis zum Ende | Playwright, Chromium und WebKit | nein |
| Memory: „Finde das Gleiche“, Klang-Memory, Zahlen mit 8 Paaren | Skript + Screenshots, Chromium | nein |
| Buchstabenbaum: Frucht antippen → Buchstabe groß | Playwright, Chromium und WebKit | nein |
| Buchstabenbaum: Nachzeichnen (M), Hochformat | Skript + Screenshots, Chromium | nein |
| Zahlenzug: Zug fährt ein, Fahrgäste zählen | Playwright, Chromium und WebKit | nein |
| Zahlenzug: Einladen, Ziffer nachzeichnen, Stufe „Lernen“ hochkant | Skript + Screenshots, Chromium | nein |
| Elternbereich: Sperre, Stufe global und je Bereich, feste Vorgaben, Instrumente (eines bleibt immer an), Alles zurücksetzen | Playwright, Chromium | nein |
| Spielzeit-Ende → Gute-Nacht, Navigation gesperrt | Playwright, Chromium und WebKit | nein |
| Offline: Neuladen ohne Netz, Sprachdatei aus dem Cache | Playwright, Chromium und WebKit | nein |
| Keine JavaScript-Fehler in der Konsole (alle obigen Läufe) | automatisch | – |
| `sw.js` passt zum Dateistand (527 Dateien) | `npm run check` | – |
| Sprachdateien: jede im Code benutzte ID hat eine Datei | Skript | – |
| Verständlichkeit der Stimme | Whisper *small* (automatische Spracherkennung), siehe [AUDIO.md](AUDIO.md) | **nicht angehört** |
| Tonhöhen der Instrumentsamples | Tonhöhenanalyse in `tools/samples.py` | **nicht angehört** |

**Letzte Läufe:**

- `npm test` lokal in Chromium: alle Prüfungen bestanden (3 Größen).
- GitHub Actions, Branch `ausbau-v2`: **Chromium und WebKit bestanden** (Lauf 49601914368, je 3 Größen, ca. 130 Einzelprüfungen pro Engine).

WebKit ließ sich in der Entwicklungsumgebung nicht installieren. Deshalb läuft der WebKit-Test in der CI. Playwright-WebKit unter Linux ist **nicht** Safari auf iPadOS: Die Engine ist dieselbe, aber Touch-Verhalten, Audio-Freigabe, Speichergrenzen und das Verhalten von Home-Bildschirm-Apps unterscheiden sich.

## Bei der Prüfung gefunden und behoben (Auswahl)

- Glockenspiel-Samples waren eine Oktave falsch zugeordnet → neu vermessen.
- Die Gitarrenakkord-Knöpfe überlappten im Hochformat → Größe hängt jetzt von der Breite ab.
- Puzzleteile lagen teilweise außerhalb des Bildschirms → eigene Ablage neben bzw. unter dem Brett.
- Nachzeichnen: negativer Animationswert führte zu einem Absturz → abgefangen.
- Zahlenzug: Lok und Wagen überlappten, Nachzeichnen blockierte das Weiterspielen → behoben, Tupf antippen überspringt.
- Wachsmalstift und Glitzer zeigten „Perlen“ durch halbtransparente Überlappungen → deckende Striche.
- Sprachzeilen kollidierten (Formen und Früchte nutzten dasselbe Präfix) → eigene IDs.
- Elternbereich: Die Werte von „Zaubermusik“ stimmten nicht mit der Musik-Szene überein → vereinheitlicht.
- CI: Der Pages-Deploy per Actions schlug fehl, weil Pages aus dem Branch veröffentlicht → Deploy-Job optional.

## Was NICHT getestet werden konnte

- **Echtes iPad mit Safari bzw. als Home-Bildschirm-App.** Das betrifft vor allem:
  - die Verzögerung beim Malen und Musizieren mit echten Fingern und dem Apple Pencil (Druckstärke wird unterstützt, ist aber ungetestet),
  - Multitouch mit mehreren Fingern gleichzeitig (Akkorde, Trommeln): simuliert wurde nur ein Zeiger zur Zeit,
  - die Speichergrenzen von iPadOS: Rückgängig-Speicher (begrenzt auf 48 MB), bis zu vier geladene Instrumente und IndexedDB mit bis zu 60 Bildern,
  - die Audio-Freigabe nach der ersten Berührung und den Stummschalter.
- **Hörprobe.** Instrumente, Stimme, Musik und Lautstärkeverhältnisse wurden technisch erzeugt und automatisch gemessen, aber nicht angehört.
- **Bildrate auf älteren iPads.** Gemessen wurde nur auf dem Entwicklungsrechner.
- **Verhalten echter Kinder.** Die wichtigste Prüfung steht noch aus.

## Checkliste für den ersten Test auf dem iPad

1. https://dennodhn.github.io/tupfelland/ in Safari öffnen, zum Home-Bildschirm hinzufügen und von dort starten.
2. Ist Ton zu hören, auch bei aktivem Stummschalter? Ist die Stimme gut verständlich und die Musik leise genug?
3. **Musikpavillon:** Klavier mit zwei Händen spielen. Reagiert jede Taste sofort? Klingt das Gleiten über die Tasten sauber? Die Geige mit dem Finger streichen.
4. **Kreativwerkstatt:** schnell mit dem Finger malen. Folgt der Strich ohne spürbare Verzögerung? App schließen, neu öffnen: Ist das Bild noch in der Galerie?
5. **Buchstabenbaum:** einige Buchstaben antippen und anhören, insbesondere im Elternbereich unter „Buchstaben sprechen: Laut“. Unpassende Aufnahmen notieren (siehe [AUDIO.md](AUDIO.md)).
6. Alle Orte einmal öffnen, dann den Flugmodus einschalten und die App neu starten.
7. Hoch- und Querformat ausprobieren.
8. Im Elternbereich die Stufe ändern und prüfen, ob Puzzle, Memory und Zahlenzug sich passend verändern.

## Audio-Hotfix 2.0.1

- Neuer Regressionstest `node tests/audio-recovery.mjs`: simuliert Unterbrechung, eingefrorene Audiouhr, geschlossenen Kontext und erneuten Sample-Download.
- E2E-Test kontrolliert jetzt zusätzlich den laufenden AudioContext, die Wiederaufnahme nach suspend() über einen Touch und das Signal am Effektkanal.
- Im Elternbereich kann „Ton testen“ die Engine neu aufbauen und ihren Zustand anzeigen. Einstellungen und Spielstände bleiben dabei erhalten.
- Ein echter iPad-Test (Home-Bildschirm-App, Sperren/Entsperren, App-Wechsel, Lautsprecher) bleibt erforderlich.

## Bilderbuchwelt 2.1

**Kurz gesagt:** Regal, Leser und beide Geschichten wurden automatisch in Chromium geprüft (3 iPad-Größen, quer und hochkant, simulierte Touch-Eingabe). WebKit läuft in der CI. **Nicht auf einem echten iPad getestet, nicht angehört.**

| Prüfung | Wie | Echtes Gerät? |
|---|---|---|
| Regal: beide Cover vollständig sichtbar und groß genug | `tests/books.mjs`, 3 Größen | nein, simuliert |
| Neues Buch: alle 23 Seiten vor, zwei zurück, alle 75 antippbaren Dinge auf jeder Seite ausgelöst, keine Fehler | `tests/books.mjs`, 3 Größen | nein |
| Erzählung startet automatisch nach dem Titel | `tests/books.mjs` (Chromium dekodiert MP3; falls eine Engine das nicht kann, meldet der Test „übersprungen“) | nein, **nicht angehört** |
| Stimme hat Vorrang: Geräusche leiser, Antippen unterbricht die Erzählung nicht | `tests/books.mjs` (Pegel- und Zustandsprüfung) | nein |
| Umblättern beendet die Erzählung sofort, neue Seite wird vorgelesen, Lautsprecher-Knopf wiederholt | `tests/books.mjs` | nein |
| Seite wird gespeichert, Wiederöffnen an derselben Stelle, „Von vorn“, Zuklappen am Ende setzt auf Anfang | `tests/books.mjs` | nein |
| Drehen des Geräts mitten im Buch → gleiche Seite | `tests/books.mjs` (Viewport-Wechsel) | nein |
| Erste Geschichte vollständig (8 Seiten, Abschluss „Ende“) | `tests/books.mjs` | nein |
| Automatisches Umblättern (4,5 s nach der Erzählung), Text zum Mitlesen | eigenes Skript, Chromium | nein |
| Offline: Buchmodul, Leser, Erzählung und Titel aus dem Cache | `tests/e2e.mjs`, Flugmodus simuliert | nein |
| Alle Seiten beider Bücher quer (1180×820) und hochkant (820×1180) als Bild geprüft; Überdeckungen mit den Knöpfen korrigiert | Screenshots, von Claude angesehen | nein |
| Umblätter-Animation (3D) mitten im Umschlag | Screenshots | nein |
| Audio-Hotfix 2.0.1 unverändert | `tests/audio-recovery.mjs` + e2e-Audioprüfungen bestehen weiter | nein |
| Verständlichkeit der Erzählung | Whisper *small*: Seiten 0,78–1,00, Mittel 0,91 (siehe [AUDIO.md](AUDIO.md)) | **nicht angehört** |
| Erzähldauer | ffprobe: 8:05 min reine Sprechzeit | – |

**Gefunden und behoben:** Figuren unter den Blätterpfeilen (Seiten 7, 20, 21, 23 je nach Format), schwebendes Radieschen, ein zu langer Fortschrittsbalken im Hochformat (überdeckte den Lautsprecher-Knopf), Umblättern wirkte wie ein Zoom (Drehrichtung geändert), der Buchtitel wurde vom Erzählstart abgeschnitten, Nachtwald-Seiten sahen gleich aus (eigene Baumreihen und Lichtkegel je Seite).

**Auf dem iPad bitte prüfen:**

1. Bilderbuch öffnen: Ist die Frage „Welche Geschichte möchtest du hören?“ zu hören? Wirkt das Regal einladend?
2. Neues Buch antippen: Folgt nach dem Titel die erste Seite? Ist die Erzählung gut verständlich und das Tempo angenehm? Ist die Musik leise genug?
3. Mitten im Satz umblättern: Bricht die Stimme sauber ab, ohne Knacken?
4. Umblättern mit dem Finger: Ist die Animation flüssig (vor allem auf älteren iPads)? Sonst hilft „Ruhiger Modus“.
5. Seite 8 (Steine antippen), 12 (Glühwürmchen), 17 (Tupfen zurück): Reagiert alles sofort?
6. App schließen, neu öffnen: Öffnet das Buch an der richtigen Seite?
7. Gerät sperren und entsperren, während vorgelesen wird: Kommt der Ton zurück? (Hotfix 2.0.1)

## Audio-Reparatur 2.1.1

Fehlerursache und Änderungen: [AUDIO.md → Audio-Freigabe, Fehlerbehebung und Audio-Hilfe](AUDIO.md#audio-freigabe-fehlerbehebung-und-audio-hilfe-version-211).

| Prüfung | Wie | Echtes Gerät? |
|---|---|---|
| Schalter im Elternbereich reagieren in WebKit nicht (Ursache) | Messskript in der CI, Playwright **WebKit**: Checkbox 12 × 12 px, Tipp ohne Wirkung. Danach behoben. | nein, WebKit unter Linux |
| Jeder Ton-Schalter schaltet per Fingertipp in seiner sichtbaren Mitte, Engine-Pegel und Speicher folgen. Ebenso „Ruhiger Modus“. | `tests/audio-center.mjs`, Chromium **und WebKit**, Touch-Emulation | nein |
| Kaputter Speicherstand (`null`, Text, falsche Typen) wird beim Start repariert; Lesezeichen, Fortschritt, Stufe und Obstgarten-Runden bleiben | `tests/audio-center.mjs` + `tests/audio-recovery.mjs` | nein |
| Kein Neuaufbau bei laufendem Ton oder bei vielen Berührungen; kein Eingriff in die Audio-Sitzung während Wiedergabe | `tests/audio-recovery.mjs` (simulierter Kontext) + Browser-Test | nein |
| Blockierte/eingefrorene Engine: Neuaufbau erst nach 2 Versuchen und 3 s, höchstens alle 15 s, höchstens 3 Mal; ein geschlossener Kontext wird immer ersetzt | `tests/audio-recovery.mjs` | nein, simuliert |
| Hintergrund → pausiert; Vordergrund → läuft wieder; App-Neustart übernimmt gespeicherte Einstellungen | Browser-Test (Sichtbarkeit simuliert, Reload) | nein |
| Ton-Tests Sprache, Musik, Instrumente, Geräusche messen ein Signal am Kanal; ein stummer Kanal wird verständlich gemeldet | Browser-Test (Analyser-Messung) | nein – **niemand hat zugehört** |
| Automatisch reparieren: Ton wieder an, Engine läuft, Spielstände unverändert | Browser-Test | nein |
| Klang-Engine neu starten / Ton freigeben nach `suspend()` | Browser-Test | nein |
| Ton-Einstellungen zurücksetzen behält Lesezeichen und Stufe | Browser-Test + Node-Test | nein |
| Dateiprüfung: alle 514 Audiodateien ok; eine fehlende Datei (Server 404) wird erkannt; eine beschädigte Datei im Offline-Speicher wird erkannt, durch eine geprüfte Kopie ersetzt und ist danach offline verfügbar; der Cache wird nicht verkleinert | Browser-Test mit und ohne Service Worker | nein |
| Diagnosebericht mit Engine-Zustand und Protokoll, ohne Spielstände; Kopieren | Browser-Test | nein |
| Neuer Service Worker: Neuladen nur im Hintergrund oder auf Start/Karte | Code-Prüfung; nicht automatisiert getestet (Playwright kann kein echtes Update im Hintergrund nachstellen) | nein |
| Alle bisherigen Prüfungen (Orte, Bilderbuch, Offline …) | `tests/e2e.mjs`, Chromium und WebKit | nein |

**Nicht prüfbar ohne echtes Gerät:** ob auf dem iPad der Familie tatsächlich wieder Ton aus dem Lautsprecher kommt; das Verhalten bei Anruf, Siri, Bluetooth-Wechsel, Sperren/Entsperren und Stummschalter; welche der Kandidaten-Ursachen dort gegriffen hat. Das zeigt der Diagnosebericht.

### Geräte-Checkliste nach dem Update auf 2.1.1

1. Tupfelland vom Home-Bildschirm öffnen und einmal auf Start oder Karte gehen. Ist das Update noch nicht da: App schließen (nach oben wischen) und neu öffnen. Im Elternbereich muss „Tupfelland 2.1.1“ stehen.
2. Elternbereich → Klang: alle drei Schalter an- und ausschalten. Sie sollten sichtbar umspringen.
3. Audio-Hilfe öffnen → „Automatisch reparieren“. Danach nacheinander die vier Ton-Tests antippen und **hinhören**.
4. Kommt trotz grüner Tests kein Ton: Lautstärketasten, Kontrollzentrum (Stumm/Fokus), Bluetooth-Kopfhörer prüfen.
5. Bleibt es still: „Bericht erstellen“ → „Kopieren“ und den Bericht schicken.
6. Gerät sperren und entsperren, App wechseln, zurückkehren: Kommt der Ton spätestens nach einer Berührung zurück?
