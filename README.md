# Servato Studio · Website

Statische Website, kein Framework, kein Build-Schritt. Live unter https://servatostudio.de
(GitHub → Netlify, jeder Push auf `main` wird nach etwa 30 Sekunden veröffentlicht).

Anschauen: im Ordner `python -m http.server 8151` und http://localhost:8151 öffnen,
nach CSS-Änderungen **Strg+F5**. Per Doppelklick (`file://`) funktionieren Formular und Check nicht.

## Dateien

```
index.html          Startseite: Hero mit Beispiel-Website, Laufband, Website-Check, Branchen, Abschluss
probleme.html       Vier Stellen, an denen Betriebe Kunden verlieren (Karten mit Ankern #problem-…)
arbeiten.html       Drei Konzept-Demos, je Desktop- und Handy-Ansicht
leistungen.html     Sechs Bausteine (Index mit Sprungmarken) + Ablauf in vier Wochen
preise.html         Drei Pakete, „In jedem Paket“, zwei FAQ, Seitenabschluss
ueber.html          Person, Steckbrief, drei Stationen, „Ehrlich gesagt“ (Klartext)
kontakt.html        Anruf/Mail oben, Formular mit Wahl Anruf oder E-Mail, Ablauf des Erstgesprächs
danke.html          Ziel des Formulars ohne JavaScript (noindex)
impressum, datenschutz, agb, widerruf, cookies  Rechtstexte
404.html            Wegweiser bei falscher Adresse

fonts/fonts.css     Geist + Instrument Serif Kursiv, lokal (latin, latin-ext)
styles/nocturne.css Grund-Tokens (stammt aus dem alten dunklen Design)
styles/site.css     Layout und Bausteine
styles/hell.css     helles Theme über den Tokens
styles/apple.css    Apple-Look + Gold, wird ZULETZT geladen und gewinnt.
                    Am Ende der Block „Servato-Check 25.10.2026“ mit allen Korrekturen dieser Nacht.
styles/linear.css   grüner Versuch vom 30.09., wird NICHT geladen (zum Zurückholen eine <link>-Zeile)
js/app.js           Website-Check, FAQ, Menü, Formular, Animationen (eine Datei für alle Seiten)
assets/arbeiten/    Demo-Bilder: *-v2-760/1140/1520 (Desktop), *-handy-260/520 (Handy), AVIF + JPG
_headers            Sicherheit (CSP) und Cache für Netlify
```

**Cache-Buster:** An allen CSS/JS-Links steht `?v=NN`. Bei jeder Änderung in allen HTML-Dateien hochzählen.
**Bilder ändern:** `/assets/*` ist laut `_headers` ein Jahr `immutable` gecacht. Geänderte Bilder
immer unter **neuem Dateinamen** ablegen, sonst sehen Wiederkehrer ein Jahr lang das alte.

## Marke

Hell, Gold `#8a5a00` als einzige Akzentfarbe, Geist für alles, Instrument Serif Kursiv mit Goldverlauf
nur für einzelne Satzteile in Überschriften (`<em class="serif">`, Satzzeichen außerhalb).
Knöpfe in warmem Fast-Schwarz `#1d1a15`, nie reines Schwarz. Anrede Sie.

## Regeln beim Erweitern

- **Keine Gedankenstriche** im sichtbaren Text. Streckenstrich zwischen Zahlen („Minute 5–10“) ist erlaubt.
- **Keine Kicker** (kleine Etiketten über Überschriften). Die Überschrift trägt sich selbst.
- **Kein Baustein auf zwei Seiten, kein Satz auf zwei Seiten.** Kopf, Fuß und der Seitenabschluss
  `.schluss` (Frage + Erstgespräch + Telefon) gehören zum Rahmen und stehen auf jeder Unterseite.
- **Nichts Erfundenes:** keine Kundenstimmen, Zähler oder Erfahrungswerte. Zahlen nur mit Quelle.
- **Keine Ortsnamen als Verkaufsargument.** Servato arbeitet deutschlandweit.
- Nebentext nicht heller als `#5c5c5c` auf Weiß, nichts unter 12 px, Tippziele mindestens 44 px.

## Preise ändern

| Wo | Was |
|---|---|
| `preise.html` | drei `.plan__price`, Betreuung im Hinweis, `<meta name="description">` |
| `index.html` | `hasOfferCatalog` und `priceRange` in den strukturierten Daten |
| `ueber.html` | „Sie zahlen Startpreise“ (590 €) im Klartext |
| `leistungen.html` | Verweis auf die Preisseite (keine Zahlen mehr) |

## Formular

Netlify Forms. Mit JavaScript sendet `initForm` in `js/app.js` im Hintergrund und zeigt eigene
Fehlermeldungen in Sie-Form. Ohne JavaScript prüft der Browser die Pflichtfelder, und Netlify leitet
auf `danke.html`. Felder: Name, Betrieb, E-Mail, Rückweg (Anruf/E-Mail), Telefon (nur bei Anruf Pflicht),
Erreichbarkeit, Nachricht, verstecktes `paket`.
Vorbelegung per Link: `kontakt.html?paket=Studio` (nur Visitenkarte/Studio/Wachstum) und `kontakt.html?check=42`.
Neue Felder müssen in `datenschutz.html` unter „Kontaktformular“ genannt werden.

Damit Anfragen ankommen: im Netlify-Dashboard **Forms → Form notifications → Email notification**.

## Rechtliches

Impressum und Datenschutz sind eigene Seiten (§ 5 DDG: unmittelbar erreichbar). Die Texte sind
**juristisch ungeprüft**. Die Datenschutzerklärung hat seit dem 25.10.2026 einen Abschnitt
„Werbung an Betriebe“ für Briefwerbung mit Daten aus Google Maps; er muss live sein, bevor der erste
Brief rausgeht. Grundlage: `D:\Claude Code\servato-check\email\recherche-recht.md`.

## Prüfen

`D:\Claude Code\servato-check\audit.py <runde>` misst alle Seiten in acht Breiten (Überlauf, Kontrast,
Zielflächen, Gedankenstriche, Kicker, Meta, tote Links, Steuerzeichen, Ausweichschrift) und macht
Bildschirmfotos. Befundliste mit allen Entscheidungen: `servato-check/befunde.md`.

## Veröffentlichen

Committen und auf `main` pushen, Netlify baut selbst. Änderungen sammeln, weil jedes Deploy
Netlify-Credits kostet. Das Drag-and-Drop-Feld in Netlify nicht benutzen, ein Zip dort kappt die
Git-Verknüpfung.
