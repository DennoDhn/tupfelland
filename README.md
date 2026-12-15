# Tupfelland

**Eine ruhige, liebevoll gestaltete Entdeckungswelt für Kinder ab etwa zwei Jahren, gemacht für das iPad.**

Ohne Werbung, ohne Käufe, ohne Konto, ohne Tracking. Läuft nach dem ersten Laden komplett offline.

![Die Karte von Tupfelland im Sommer](docs/img/karte-sommer.jpg)

Tupf ist ein kleines, rundes Wesen mit Tupfen und einem Keimblatt auf dem Kopf. Es wohnt in Tupfelland, einer Hügelwelt mit sechs Orten, die über den gepunkteten *Tupfenweg* verbunden sind. Die Welt folgt der echten Uhr und dem echten Kalender: Morgens ist das Licht warm, abends glühen die Hügel, nachts stehen Sterne am Himmel. Im Frühling fliegen Blüten, im Herbst färben sich die Bäume, im Winter liegt Schnee und auf der Karte steht ein Schneemann.

## Die sechs Orte

| | |
|---|---|
| ![Versteckwiese](docs/img/versteckwiese.jpg) | **Versteckwiese** – Hinter Büschen, Heuhaufen und Steinen verstecken sich Tiere. Antippen, und sie schauen heraus und machen ihr Geräusch. Nachts sind andere Tiere wach (Eule, Igel, Katze, Maus). *Gegenstandspermanenz, Tiernamen, Tierlaute.* |
| ![Froschteich](docs/img/froschteich.jpg) | **Froschteich** – Fünf Frösche, groß bis klein, singen jeweils einen eigenen Ton. Die großen singen tief, die kleinen hoch. Manchmal singt ein Frosch eine kleine Melodie vor. Außerdem gibt es eine Libelle und eine Entenfamilie. *Größe ↔ Tonhöhe, Rufen und Antworten.* |
| ![Malhaus](docs/img/malhaus.jpg) | **Malhaus** – Eine Farbe antippen, dann eine Fläche im Bild: Sie füllt sich mit einer weichen Welle, und die Farbe wird gesagt („Rot, wie eine Erdbeere“). Sechs Bilder und ein freies Blatt zum Malen mit dem Finger. Bilder bleiben gespeichert. *Farbnamen, Ursache und Wirkung, Kreativität.* |
| ![Obstgarten](docs/img/obstgarten.jpg) | **Obstgarten** – Früchte vom Baum in den passenden Korb ziehen (oder antippen und dann den Korb antippen). Beim Einsortieren wird mitgezählt. Landet eine Frucht im falschen Korb, hüpft sie freundlich wieder heraus. Die Schwierigkeit wächst langsam von 2 auf 4 Sorten. *Sortieren, Zählen bis 5, Feinmotorik.* |
| ![Bilderbuch](docs/img/bilderbuch.jpg) | **Bilderbuch** – „Tupf und der kleine Stern“: eine kurze Gutenachtgeschichte über acht Seiten. Sie wird vorgelesen, und auf jeder Seite lässt sich etwas antippen. *Sprache, Erzählstruktur, Vorfreude.* |
| ![Häuschen](docs/img/haeuschen.jpg) | **Tupfs Häuschen** – Sterne am Fenster zählen, die Lampe an- und ausschalten und Tupf ins Bett bringen. Mit dem Abendritual wird das Spielen auf Wunsch sanft beendet. *Ritual, Zählen, Ruhe.* |

![Die Karte im Winter](docs/img/karte-winter.jpg)

## Was Tupfelland bewusst *nicht* macht

- Keine Punkte, Sterne zum Sammeln, Level oder Bestenlisten.
- Kein „Falsch!“, kein Fehlerton, kein Zeitdruck. Ein Fehler ist einfach ein weiterer Versuch.
- Keine Pflichtaufgaben, Tagesbelohnungen, Streaks oder Benachrichtigungen.
- Keine Werbung, keine Käufe, keine Konten, keine Analyse und keine externen Server.
- Kein endloses Scrollen und keine Effekte, die ständig um Aufmerksamkeit kämpfen.

Die Hintergründe dazu stehen in [docs/KONZEPT.md](docs/KONZEPT.md).

## Auf dem iPad benutzen

1. Die veröffentlichte Adresse in **Safari** öffnen (siehe [Bereitstellung](#bereitstellung)).
2. **Teilen → „Zum Home-Bildschirm“** wählen. Danach startet Tupfelland im Vollbild wie eine App.
3. Einmal kurz alle Orte öffnen, solange das iPad online ist. Ab dann funktioniert alles **offline**, auch im Flugmodus.
4. Tipp für Eltern: Mit dem **Geführten Zugriff** (Einstellungen → Bedienungshilfen → Geführter Zugriff, dann dreimal die Seitentaste drücken) kann das Kind die App nicht versehentlich verlassen.

**Ton:** Tupfelland spielt auch dann Ton ab, wenn der Stummschalter des iPads aktiv ist (auf aktuellen iPadOS-Versionen, die die Audio-Session-API kennen). Die Lautstärke regeln die Seitentasten und der Elternbereich.

### Elternbereich

Das kleine Zahnrad oben rechts **1,5 Sekunden gedrückt halten**. Danach erscheinen drei Zahlen als Wörter („vier – sieben – zwei“), die auf einem Ziffernfeld eingetippt werden. Kinder, die noch nicht lesen können, kommen hier nicht durch.

Einstellbar sind:

- Lautstärke für **Musik, Geräusche und Stimme**, jeweils getrennt und einzeln stummschaltbar.
- **Spielzeit-Begrenzung** (aus, 10, 15, 20, 30 oder 45 Minuten). Danach führt Tupf ins Häuschen, sagt Gute Nacht, und die anderen Orte bleiben geschlossen, bis ein Erwachsener sie wieder freigibt.
- Orte ein- und ausblenden.
- Jahreszeit und Tageszeit festlegen oder automatisch wählen lassen.
- Schwierigkeit im Obstgarten.
- **Ruhiger Modus**: weniger Bewegung und Partikel, einfachere Übergänge.
- Hilfe-Hinweise (sanftes Leuchten nach einer Weile ohne Berührung).
- Gemalte Bilder löschen und alles zurücksetzen.

## Datenschutz

Tupfelland speichert nur Einstellungen und gemalte Bilder, und zwar **lokal auf dem Gerät** (`localStorage`). Es gibt keine Konten, keine Cookies, keine Analyse, keine Schriftarten oder Skripte von fremden Servern und keine Netzwerkanfragen außer dem Laden der App selbst. Daten verlassen das Gerät nie.

## Technik

- **Reines HTML, CSS und JavaScript** (ES-Module). Kein Framework, kein Build-Schritt, keine Laufzeit-Abhängigkeiten.
- **Alle Bilder sind Code**: Figuren, Landschaften und Orte werden zur Laufzeit als SVG erzeugt. Das hält sie auf jedem Bildschirm scharf, und die Welt kann sich nach Jahreszeit und Tageszeit umfärben. Es gibt eigene Anordnungen für Quer- und Hochformat.
- **Alle Musik und Geräusche sind synthetisiert** (Web Audio API): Marimba, Glockenspiel, gezupfte Saiten, Flöte und Flächenklänge, dazu Halleffekt, Ducking unter der Stimme und eigene Themen pro Ort, die alle auf einer gemeinsamen Melodie beruhen (dem *Tupfellied*).
- **Die Sprache** besteht aus 78 vorab erzeugten, kurzen MP3-Sätzen (ca. 1,3 MB), erstellt mit [Piper](https://github.com/rhasspy/piper) und der freien Stimme *Thorsten* (CC0). Es gibt keine Sprachsynthese zur Laufzeit und keinen Cloud-Dienst. Eigene Aufnahmen können die Dateien ersetzen, siehe [docs/AUDIO.md](docs/AUDIO.md).
- **PWA** mit Service Worker (Cache-first, versioniert über einen Inhalts-Hash), Manifest und Icons.
- Partikel (Schnee, Blätter, Glühwürmchen, Funkeln) laufen auf einem eigenen Canvas mit begrenzter Anzahl. Animationen nutzen nur `transform` und `opacity`.

```
index.html            App-Hülle
styles/app.css        Layout, Animationsklassen, Elternbereich
src/main.js           Navigation, Szenenwechsel, Leerlauf-Hinweise, Spielzeit
src/core/             audio, music, ambience, voice, fx, scene, settings, world
src/art/              Zeichen-Kit, Figuren, Landschaft, Orte, Malvorlagen
src/scenes/           start, map, wiese, teich, malhaus, garten, buch, haus
src/parents/          Elternbereich
audio/voice/          vorgerenderte Sprachdateien (MP3)
tools/                Dev-Server, Service-Worker-Generator, Icon- und Stimmen-Werkzeuge
tests/e2e.mjs         End-to-End-Tests (Playwright)
```

## Entwicklung

```bash
npm start            # lokaler Server auf Port 8080, zeigt auch die LAN-Adresse fürs iPad
npm run build        # sw.js neu erzeugen (nach JEDER Änderung an Dateien der App)
npm run check        # prüft, ob sw.js aktuell ist
npm install && npm test   # End-to-End-Tests mit Playwright/Chromium
```

Zum Ausprobieren auf dem iPad im gleichen WLAN genügt `npm start` und die angezeigte LAN-Adresse. Service Worker und „Zum Home-Bildschirm“ mit Offline-Betrieb setzen allerdings **HTTPS** voraus. Dafür eignet sich die Bereitstellung über GitHub Pages.

## Bereitstellung

Das Repository enthält einen GitHub-Actions-Workflow (`.github/workflows/pages.yml`). Er führt die Tests aus und veröffentlicht die App auf **GitHub Pages**:

1. Repository auf GitHub anlegen und den Code pushen.
2. Unter **Settings → Pages → Build and deployment → Source** die Option **GitHub Actions** wählen.
3. Nach jedem Push auf `main` ist die App kurz darauf unter `https://<benutzername>.github.io/tupfelland/` erreichbar.

Alle Pfade sind relativ, daher funktioniert jeder andere statische Hoster genauso. Es entstehen keine laufenden Kosten.

## Qualitätssicherung

Was getestet wurde und was nicht (z. B. echtes iPad und Safari), steht in [docs/QA.md](docs/QA.md).

## Lizenz und Danksagung

- Code, Illustrationen und Musik: eigens für dieses Projekt erstellt. Eine Lizenz ist noch nicht festgelegt. Bis dahin gilt: alle Rechte beim Inhaber des Repositorys.
- Stimme: *Thorsten* von Thorsten Müller, [CC0](https://creativecommons.org/publicdomain/zero/1.0/), erzeugt mit Piper (MIT).
