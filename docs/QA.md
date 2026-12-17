# Qualitätssicherung (Version 2.0)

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
