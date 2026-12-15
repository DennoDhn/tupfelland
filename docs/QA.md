# Qualitätssicherung

## Automatische Tests (`npm test`)

`tests/e2e.mjs` startet einen eigenen Server und prüft mit Playwright (Chromium) in drei Bildschirmgrößen: iPad Air quer (1180×820), iPad Air hoch (820×1180) und iPad 9,7″ quer (1024×768).

- Der Start führt zur Karte, und alle sechs Orte lassen sich öffnen und wieder verlassen.
- In jedem Ort wird die wichtigste Interaktion ausgelöst: Tier aufdecken, Frosch singen lassen, Fläche ausmalen, Frucht einsortieren, Seite umblättern, Stern zählen bzw. Gute-Nacht-Ritual.
- Elternbereich: Kurzes Tippen öffnet ihn nicht, Gedrückthalten öffnet die Sperre, und der Code wird geprüft.
- Spielzeit-Begrenzung: Nach Ablauf erscheint das Häuschen im Abendmodus, der Home-Knopf ist verborgen, und andere Orte bleiben gesperrt, bis die Eltern sie freigeben.
- Offline: Nach dem ersten Laden wird die App mit abgeschaltetem Netz neu geladen und eine Sprachdatei aus dem Cache gespielt.
- Es treten keine JavaScript-Fehler in der Konsole auf.

Letzter Lauf: **alle Prüfungen bestanden** in allen drei Größen.

`npm run check` stellt sicher, dass `sw.js` zum aktuellen Stand der Dateien passt. Das verhindert, dass ein veralteter Cache ausgeliefert wird.

## Manuelle und visuelle Prüfung

Von allen Orten wurden Screenshots gemacht und kritisch durchgesehen: Quer- und Hochformat sowie alle vier Jahreszeiten und vier Tageszeiten auf der Karte. Dabei gefundene und behobene Probleme waren unter anderem:

- Tupf hob sich zu wenig vom Hintergrund ab → korallenfarbener Körper mit hellen Tupfen.
- Augen lösten sich von den Tieren (Chromium-Fehler bei verschachtelten CSS-Animationen) → Blinzeln läuft jetzt über SVG-Attribute.
- Zu kleine Trefferflächen im Bilderbuch → werden jetzt automatisch vergrößert.
- Die ersten Berührungen direkt nach dem Laden wurden verschluckt; der Übergangsvorhang blockierte Berührungen → behoben.
- Winterhügel waren zu blass, ein Hase saß auf statt hinter dem Busch, Rauch zog in die Sonne → behoben.
- Die Verständlichkeit der Stimme wurde mit Whisper geprüft. Abgehackte Einzelwörter wurden durch kurze Sätze ersetzt.

## Was NICHT getestet werden konnte

- **Echtes iPad und Safari/WebKit.** In der Entwicklungsumgebung gab es nur Chromium. Die Besonderheiten von iOS sind im Code berücksichtigt: Audio startet erst nach der ersten Berührung, `audioSession`, Vollbild über `apple-mobile-web-app-capable`, Safe Areas, Unterdrückung von Zoom und Gesten sowie Pausieren im Hintergrund. Geprüft auf dem Gerät ist das aber nicht.
- **Hörprobe durch einen Menschen.** Musik, Geräusche und Stimme wurden technisch erzeugt und automatisch geprüft, aber niemand hat sie angehört. Lautstärkeverhältnisse und Klangfarben sollten auf dem iPad einmal angehört werden.
- **Installation auf dem Home-Bildschirm und Offline-Betrieb unter iOS.** In Chromium funktioniert beides. iOS geht mit Service Workern bei Web-Apps auf dem Home-Bildschirm eigene Wege (Speicherplatz, Löschung nach langer Nichtnutzung).
- **GitHub-Actions-Workflow und Pages-Bereitstellung.** Sie wurden geschrieben, liefen aber noch nicht, weil das Repository noch nicht existierte.
- **Bildrate auf älterer Hardware.** Animationen nutzen nur `transform` und `opacity`, Partikel sind begrenzt, und der ruhige Modus reduziert die Last weiter. Gemessen wurde nur auf dem Entwicklungsrechner.
- **Verhalten echter Kleinkinder.** Die wichtigste Prüfung steht noch aus. Beobachten Sie, wo Ihr Kind hängen bleibt oder was es besonders oft wiederholt.

## Checkliste für den ersten Test auf dem iPad

1. Seite in Safari öffnen, zum Home-Bildschirm hinzufügen und von dort starten.
2. Ist Ton zu hören, auch mit aktivem Stummschalter? Passen die Lautstärken (Musik leise, Stimme gut verständlich)?
3. Alle Orte einmal öffnen, dann den Flugmodus einschalten und die App neu starten.
4. Halten Sie das iPad hochkant und quer.
5. Halten Sie das Zahnrad gedrückt, um zu prüfen, ob der Elternbereich gut erreichbar und für das Kind unerreichbar ist.
6. Probieren Sie die Spielzeit-Begrenzung einmal mit 10 Minuten aus.
