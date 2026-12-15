# Konzept

## 1. Ausgangslage: Analyse der bestehenden Projekte

Vor dem Entwurf wurden die vorhandenen Repositories gelesen (nur gelesen, nichts verändert). Sie dienten als Anregung, nicht als Grundlage:

| Projekt | Was gut ist | Was Tupfelland anders macht |
|---|---|---|
| **bunte-welt-** | Sehr viele Inhalte; offline-fähig; bereits für Tablets gedacht. | Die Oberfläche besteht vor allem aus Emojis und Textmenüs, die ein Kleinkind nicht lesen kann. Der Code ist minifiziert und daher schwer zu pflegen. Es kommen geschützte Markenfiguren vor (z. B. Peppa, Paw Patrol), die man nicht verwenden darf. Sehr viele Reize gleichzeitig. → Tupfelland setzt auf **wenige, tiefe Orte**, eine **eigene Figur**, **keinen Text** in der Kinderoberfläche und lesbaren, modularen Code. |
| **spielewelt** | Klare Spiele (Memory, Puzzle) und eigene Playwright-Tests. Die Tests waren eine gute Vorlage. | Sieht schlicht und eher wie ein Formular aus, und die Spiele haben Ziele, die für zwei- bis dreijährige Kinder zu früh kommen. → Tupfelland bietet **offenes Spiel ohne Gewinnen oder Verlieren**. |
| **christmas** | Ruhige Stimmung; aufgenommene Stimme statt Roboterstimme. | Nur ein Thema. → Das Prinzip „lieber vorab aufgenommene Sätze als Live-Sprachsynthese“ wurde übernommen. |
| **Mathematik** | Saubere Aufgabenlogik. | Richtet sich an Schulkinder. Für diese Zielgruppe nicht passend. |

## 2. Zielgruppe

Ein Kind von etwa 2½–3 Jahren, das allein mit einem iPad spielt:

- **kann nicht lesen**: Navigation läuft nur über Bilder, Orte und Klänge.
- **tippt ungenau, wischt, tippt mehrfach und mit mehreren Fingern**: Trefferflächen sind groß und werden automatisch vergrößert, Mehrfach-Antippen ist gebremst, Gesten des Systems (Zoomen, Doppeltippen, Kontextmenü) sind abgeschaltet.
- **kann sich kurz konzentrieren**: Jeder Ort ist sofort verständlich, und jede Berührung hat innerhalb von 100 ms eine sichtbare und hörbare Folge.
- **lernt durch Wiederholung**: Dieselben Handlungen funktionieren jedes Mal und werden zuverlässig vertont.
- **reagiert empfindlich auf Lautstärke und Hektik**: Alles ist weich, die Pausen sind lang und die Musik leise.

## 3. Pädagogische Leitlinien

1. **Es gibt keine Fehler, nur Versuche.** Falsch einsortiertes Obst hüpft aus dem Korb, und Tupf fragt neugierig „Wohin gehört das wohl?“. Das passiert nur bei jedem zweiten Fehlversuch, damit es nicht nervt.
2. **Selbstwirksamkeit statt Belohnung.** Das Kind erlebt die Wirkung seiner Handlung (ein Frosch singt, eine Fläche wird rot). Es sammelt keine Punkte oder Abzeichen.
3. **Sprache in Sätzen.** Farben, Tiere, Zahlen und Orte werden in kurzen, natürlichen Sätzen gesagt („Rot, wie eine Erdbeere.“, „Schau mal, die Kuh! Die Kuh macht muh.“). Das ist auch technisch nötig, weil einzelne Wörter synthetisch abgehackt klingen.
4. **Ein Ende ist erlaubt.** Das Häuschen bietet ein Abendritual. Die optionale Spielzeit-Begrenzung führt nicht zu einem Sperrbildschirm, sondern dazu, dass Tupf schlafen geht.
5. **Keine Bindungsmechaniken**: keine täglichen Aufgaben, keine Serien, kein „komm morgen wieder“.
6. **Sanft wachsende Herausforderung**: Der Obstgarten fängt mit zwei Sorten an und steigert sich erst nach mehreren Runden (oder per Einstellung).

## 4. Die Welt

**Tupf** ist eine eigene Figur: eine korallenfarbene Eiform mit cremefarbenen Tupfen, einem grünen Keimblatt und großen, freundlichen Augen. Die Form ist bewusst einfach, damit ein Kleinkind sie wiedererkennen und sogar nachmalen kann. Sie ist keiner bestehenden Figur nachempfunden.

**Tupfelland** hält eine durchgehende Bildsprache ein: Hügel mit Punktmuster, Tupfen als Motiv (Weg, Übergänge, Dächer, Bettdecke), weiche Formen ohne harte Kanten und eine gemeinsame dunkle Linienfarbe (Pflaume statt Schwarz).

**Lebendigkeit ohne Reizüberflutung**:

- Die Tageszeit (Uhrzeit) bestimmt Himmel, Licht, Sonne oder Mond und die Tiere auf der Wiese.
- Die Jahreszeit (Monat) bestimmt Farben, Bäume, Blumen, Pilze, Schneeglöckchen, Schneemann und die Partikel.
- Kleine Überraschungen: ein Ballon, der vorbeifliegt, Wolken, die beim Antippen klingend regnen, Tupf, der kichert, ein Hase, der hinter dem Busch hervorschaut, und Frösche, die Melodien vorsingen.
- Wer eine Weile nichts tut, sieht ein sanftes Leuchten an einer Stelle, die man antippen kann. Das lässt sich abschalten.

**Übergänge** zwischen Orten verwendet einen Vorhang aus Tupfen, der von der Stelle der Berührung aus wächst. So ist klar, dass das Tippen den Wechsel ausgelöst hat.

## 5. Klang

- **Leitmotiv „Tupfellied“**: ein eigens komponierter, ruhiger Walzer in F-Dur (3/4-Takt) mit A- und B-Teil und einer Atempause. Jeder Ort spielt es mit eigener Besetzung: Marimba auf der Karte, Zupfinstrument auf der Wiese, Glockenspiel im Malhaus, Flöte im Garten, Spieluhr im Bilderbuch. Am Teich gibt es nur Flächenklänge, weil die Frösche die Musik machen. Nachts ist es langsamer und leiser.
- **Umgebungsgeräusche** sind synthetisiert: Wind, Wasser, Vögel und nachts Grillen.
- **Interaktionen sind musikalisch**: Fast jede Berührung erzeugt einen Ton aus der pentatonischen Tonleiter, sodass auch zufälliges Tippen gut klingt.
- **Stimme**: freundlich, langsam und mit Pausen. Während die Stimme spricht, wird die Musik automatisch leiser (Ducking).
- Musik, Geräusche und Stimme haben eigene Lautstärkeregler und lassen sich einzeln stummschalten.

## 6. Bewusste Entscheidungen und Kompromisse

- **SVG statt gezeichneter Bilddateien**: scharf bei jeder Größe, einfärbbar nach Jahreszeit, klein (kein Bild-Download) und vollständig selbst erstellt. Der Preis ist ein etwas grafischer, flächiger Stil statt Aquarell. Das passt aber zur Zielgruppe, weil klare Formen leichter zu erkennen sind.
- **Vorgerenderte Stimme statt Web Speech API**: Die Stimmen der Systeme sind auf iPads unterschiedlich und oft mechanisch. Eine einheitliche, vorab geprüfte Stimme ist besser. Der Nachteil ist, dass die Thorsten-Stimme männlich und synthetisch ist. Am schönsten wäre die Stimme eines Elternteils, siehe [AUDIO.md](AUDIO.md).
- **Kein Name des Kindes im Code**: Das Repository könnte öffentlich sein. Eine Personalisierung mit eigener Aufnahme ist möglich, ohne den Namen zu veröffentlichen.
- **Kein Framework**: kein Build-Schritt, keine Abhängigkeiten, die veralten, schnelles Laden und leicht zu lesender Code.
