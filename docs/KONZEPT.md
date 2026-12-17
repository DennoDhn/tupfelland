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
6. **Sanft wachsende Herausforderung**: Alle Spiele fangen klein an und wachsen unsichtbar mit (siehe Abschnitt 7.3).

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

## 7. Ausbau zu Version 2.0

### 7.1 Bestandsaufnahme von Version 1

Vor dem Ausbau wurde der Stand von Version 1 vollständig gelesen und im Branch `sicherung-v1.0` gesichert. Die Bestandsaufnahme ergab:

- **Was trägt:** Tupf, die Bildsprache, die Klangwelt mit Leitmotiv, das Prinzip „keine Fehler, nur Versuche“, die Sperre des Elternbereichs, die Spielzeit als Abendritual, offline zuerst. All das bleibt unverändert.
- **Was nicht mitwächst:** Sechs Orte decken vor allem das Alter von zwei bis drei Jahren ab. Das Malhaus konnte nur Flächen füllen. Die Karte hatte keinen Platz für weitere Orte.
- **Entscheidungen:**
  - Die Karte wird ein **verschiebbares Panorama** mit drei Gegenden. Es gibt Platz für elf Orte, und ein Kind versteht das Wischen sofort.
  - Das Malhaus geht in der **Kreativwerkstatt** auf, weil sie alles kann, was das Malhaus konnte, und mehr. Ausgemalte Bilder aus Version 1 werden beim ersten Öffnen automatisch in die neue Galerie übernommen.
  - Alle anderen Orte bleiben. Der Obstgarten nutzt jetzt das gemeinsame Stufensystem.
  - Ein **Verzeichnis der Orte** (`registry.js`) ersetzt verstreute Listen. Karte, Elternbereich und Tests lesen daraus.

### 7.2 Die neuen Orte und ihre Pädagogik

| Ort | Kernidee | Warum so |
|---|---|---|
| **Musikpavillon** | Echte Instrumentklänge, Multitouch, Gleiten über Tasten; Tasten in Tonhöhenfarben | Kleinkinder lernen Klang durch Ausprobieren. Die **Zaubermusik** macht aus zufälligem Tippen ein bekanntes Lied (*Alle meine Entchen*, *Hänschen klein* …). Das Kind erlebt sich als Musiker, ohne Noten zu kennen. Das Vor- und Nachspielen mit Tupf übt Zuhören und Gedächtnis, ohne Bewertung: Jeder Versuch wird bejubelt. |
| **Kreativwerkstatt** | Wenige, deutlich verschiedene Werkzeuge mit Klang | Jedes Werkzeug fühlt sich anders an (Wachs körnig, Wasserfarbe verlaufend, Glitzer funkelnd), und Striche erzeugen leise Töne. Der Farbeimer respektiert die Linien von Ausmalbildern. Das ist für kleine Hände leichter als genaues Ausmalen. Speichern geschieht automatisch, es gibt keinen „Speichern?“-Dialog. |
| **Puzzlehaus** | Großzügiges Einrasten, Antippen als Alternative zum Ziehen | Ziehen über weite Strecken ist für Zweijährige schwer. Das Antippen hält sie im Spiel, und das lebendig werdende Bild ist die einzige „Belohnung“. Schatten- und Formenpuzzle üben Formwahrnehmung. |
| **Memory-Zelt** | Erst offen zuordnen, dann verdeckt | Klassisches Memory überfordert unter etwa drei Jahren das Arbeitsgedächtnis. „Finde das Gleiche“ übt dasselbe Vergleichen ohne Merkaufgabe. Das Klang-Memory übt das Hören. Später kommen Paare mit gleichem Inhalt in anderer Form hinzu (A/a, 3/•••), was das abstrakte Denken fördert. |
| **Buchstabenbaum** | Neugier statt Abfrage | Buchstaben hängen als Früchte am Baum, und das Kind entscheidet selbst, welche es antippt. Die Abfrage „Wo ist das …?“ startet nur, wenn das Kind Tupf antippt. Anlautbilder sind kindgerecht und eindeutig gewählt (A Apfel, B Ball … X Xylophon, Y Yak). Nachzeichnen mit Startpunkt und Richtungspfeil folgt der in Deutschland üblichen Schreibrichtung. |
| **Zahlenzug** | Zählen als Handlung | Jeder Fahrgast wird angetippt, bekommt seine Zahl und wird so **genau einmal** gezählt (Eins-zu-eins-Zuordnung). Der letzte Fahrgast nennt die Menge (Kardinalprinzip). Die Reihenfolge der Aktivitäten folgt der Entwicklung des Zahlbegriffs: zählen → eine Menge herstellen → Ziffer und Menge zuordnen → vergleichen. |

### 7.3 Das mitwachsende Stufensystem

Vier Stufen (Entdecken, Verstehen, Ausprobieren, Lernen) beschreiben **Angebote**, keine Leistung. Jede Stufe hat pro Bereich ein kleines Band, z. B. 2–4 Puzzleteile. Innerhalb dieses Bandes bewegt sich Tupfelland nach einer einzigen, transparenten Regel:

- nach **drei vollständig gespielten Runden** ein Schritt mehr,
- nach **zweimal vorzeitigem Verlassen** ein Schritt zurück.

Fehlversuche zählen **nicht**: Wer bei einem Memory zehnmal danebenliegt und es zu Ende spielt, hat eine „ganze Runde“ gespielt. So wird das Kind nicht vermessen, es wird nur sein Interesse beachtet. Die Stufe verlässt Tupfelland nie von selbst; das entscheiden die Eltern. Der Elternbereich zeigt pro Bereich in einem Satz, was gerade angeboten wird und warum („6 Teile · passt sich an“).

### 7.4 Bewusst nicht umgesetzt

- **Eine zweite (weibliche) Stimme** wurde ausprobiert (Piper *kerstin*) und blieb in der automatischen Prüfung nicht klar besser. Ohne eine Hörprobe wurde sie nicht eingebaut. Am besten ersetzt die Stimme eines Elternteils die Dateien, siehe [AUDIO.md](AUDIO.md).
- **Mikrofon** (z. B. Nachsingen): Das wäre eine Datenerfassung und eine Berechtigungsabfrage für ein Kind. Deshalb ist es weggelassen.
- **Weitere Instrumente** (Cello, Trompete, Akkordeon …): Zwölf gut spielbare Instrumente sind für die Zielgruppe mehr als genug. Jedes weitere würde die Auswahlseite überladen.

## 8. Bilderbuchwelt (Version 2.1)

### 8.1 Bestandsaufnahme

Das Bilderbuch aus Version 1 war eine einzige Szene mit acht fest eingebauten Seiten. Für eine zweite, deutlich längere Geschichte trug das nicht: Seiten, Navigation und Vorlesen waren ineinander verschränkt, Musik und Atmosphäre galten für das ganze Buch, und es gab keine gespeicherte Seite. Der iPad-Audio-Hotfix 2.0.1 (Neustart der Audio-Engine, Wiederaufnahme nach Unterbrechungen) bleibt unangetastet. Der Leser nutzt nur die vorhandenen Schnittstellen (`say`, `stopVoice`, `playTheme`, `setAmbience`, `setVolumes`), und nach einem Audio-Neustart baut `main.js` automatisch die Musik und Atmosphäre der *aktuellen Seite* wieder auf.

### 8.2 Aufbau

- **Bücher sind Module** in `src/books/`. Jede Seite beschreibt nur ihren Inhalt: Text, Sprachdatei, Stimmung (Musik, Atmosphäre, Partikel), Zeichnung, Reaktionen beim Antippen und eine optionale Auftritts-Animation. Das Format steht in `src/books/kit.js`.
- **Ein gemeinsamer Leser** (`src/scenes/buch.js`) übernimmt alles andere: Bücherregal, Aufschlagen vom Cover aus, 3D-Umblättern (im ruhigen Modus ein weiches Überblenden), große Pfeile, Lautsprecher-Knopf, Fortschrittspunkte, Lesezeichen, automatisches Vorlesen und Weiterblättern, vergrößerte Trefferflächen, Weiterlesen nach dem Drehen des iPads.
- **Neue Geschichte = neues Modul + ein Eintrag in `src/books/index.js`.** Die Bücher werden erst geladen, wenn das Regal sie zeigt; offline kommen sie aus dem Cache des Service Workers.
- **„Tupf und der kleine Stern“** ist unverändert übernommen (gleiche Texte, Aufnahmen und Bilder, folgt weiter der Jahreszeit) und bekommt erstmals ein eigenes Cover.

### 8.3 Die neue Geschichte: „Tupf und der verlorene Tupfen“

Eines Morgens zählt Tupf in der Pfütze nur fünf Tupfen: Der große Bauchtupfen fehlt. Tupf ist traurig, beschließt aber, ihn zu suchen. Der Hase bietet ein rundes Radieschen an, die Entenküken tauchen nach Kieseln, und der Frosch hat gesehen, wie etwas Rundes über den Bach in den Wald gerollt ist. Am Bach hat Tupf Angst; ein Küken zeigt ihm „Immer nur ein Stein“. Lotte, die langsame Schnecke, findet alles „schnell wie der Wind“. Am dunklen Waldrand sagt die Eule: „Im Dunkeln ist es nur dunkel.“ Glühwürmchen leuchten den Weg. Unter einem Laubhaufen weint der kleine Igel Pieks, vor dem alle weglaufen, weil er pieksig ist. Auf seinen Stacheln steckt sein Schatz, ein „kleiner Mond“: Tupfs Tupfen. Pieks gibt ihn zurück, obwohl es ihm schwerfällt. Tupf bietet ihm Freundschaft an, führt ihn nun selbst über den Bach, stellt ihn in Tupfelland vor („außen pieksig, innen weich“), und alle feiern ein Tupfen-Fest. Zuletzt kommt Lotte, genau richtig zum Mondaufgang. Am Himmel blinkt der kleine Stern aus der ersten Geschichte. *„Ein Tupfen kann verloren gehen. Aber ein Freund, der bleibt.“*

| Faden | Wie er erzählt wird |
|---|---|
| Gefühle benennen | Traurig sein darf sein (Träne, langsamere und leisere Musik), danach Entschluss statt Trost von außen |
| Mut in kleinen Schritten | „Immer nur ein Stein“ am Bach; später gibt Tupf genau diesen Satz an Pieks weiter |
| Angst vor Dunkelheit | wird ernst genommen und sanft gewendet („Im Dunkeln ist es nur dunkel“, Glühwürmchen) |
| Anderssein, Freundschaft | Pieks wird gemieden; Tupf bleibt „ganz nah, aber nicht zu nah“. Freundschaft statt Besitz: Pieks gibt den Schatz zurück |
| Hilfsbereitschaft | Jede Figur hilft auf ihre Art, auch wenn es nicht klappt (Radieschen, Kieselsteine) |
| Wiedererkennen, Sprache | wiederkehrende Formel „rund und hell, wie ein kleiner Mond“, Lautmalereien (Hopp, Blubb, Rasch), kurze Sätze |
| Zählen nebenbei | fünf statt sechs Tupfen; antippen zählt mit, am Ende wieder bis sechs |
| Humor | Lotte, die Schnecke, die „ein bisschen“ zu spät kommt |

Die Erzählung dauert 8 Minuten reine Sprechzeit (siehe [AUDIO.md](AUDIO.md)), mit Umblättern und Schauen etwa 9–10 Minuten.

### 8.4 Bild, Bewegung und Klang je Seite

- **Jede Seite zeigt das, was erzählt wird**, mit eigener Szene: Morgen am Häuschen, Pfütze mit Spiegelbild, Garten mit Zaun und Beet, Ententeich, Seerosen und Frosch, Bach mit Trittsteinen, Waldrand im Abendlicht, Nachtwald mit Lichtschein, Laubhaufen, Fest mit Lichterkette, Mondaufgang, Gute-Nacht-Bild.
- **Bewegung:** Figuren atmen und blinzeln, die Sonne geht auf und unter, der Mond steigt, Glühwürmchen schweben, ein Laubhaufen raschelt, Pieks rollt sich auf, der Tupfen fliegt zurück an seinen Platz („Klick!“). Im ruhigen Modus wird all das stark reduziert.
- **Zum Antippen** gibt es auf jeder Seite mindestens zwei Dinge (insgesamt 75), z. B. Tupfen zählen, Küken tauchen lassen, über Steine hüpfen (jeder Stein ein Ton), Glühwürmchen anzünden (sechs Töne ergeben eine kleine Melodie), Frösche singen lassen. Kein Antippen ist nötig, um weiterzukommen: Wichtige Momente (Pieks rollt sich auf, der Tupfen kommt zurück) passieren nach einer Weile auch von selbst.
- **Musik und Atmosphäre wechseln mit der Stimmung**: dasselbe Tupfellied in sechs Färbungen (Morgen, traurig, mutig, Wald, Freundschaft, Fest) und neue Klangkulissen (Bach, Wald, Fest).

### 8.5 Bedienung und Einstellungen

- Große Pfeile (112 px) in den unteren Ecken, Lautsprecher oben links neben dem Zurück-Knopf, Fortschrittspunkte oben in der Mitte. Am Ende wird aus dem Pfeil ein kleines Buch: Zuklappen führt zurück ins Regal.
- **Regal:** Ein Cover antippen öffnet das Buch an der zuletzt gelesenen Seite (Lesezeichen am Cover). Der grüne Knopf „Von vorn“ startet neu. Ein zu Ende gelesenes Buch beginnt beim nächsten Mal wieder vorn.
- **Elternbereich → Bilderbuch:** automatisch vorlesen (an), von selbst umblättern (aus), Text zum Mitlesen (aus), Lesezeichen löschen.

### 8.6 Bewusst nicht umgesetzt

- **Wischen zum Umblättern**: Kleinkinder wischen oft unabsichtlich. Die Pfeile sind eindeutig.
- **Text im Bild für das Kind**: Der Text ist nur für Eltern zuschaltbar; für Zwei- bis Vierjährige zählt das Bild.
- **Eigene Musikstücke je Seite**: Ein eigenes Stück pro Seite würde die Welt unruhig machen. Das gemeinsame Leitmotiv in wechselnder Besetzung hält die Geschichte zusammen.
