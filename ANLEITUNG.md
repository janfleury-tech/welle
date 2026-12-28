# Welle einrichten

Teil 1 genügt zum Ausprobieren (Hacker News geht sofort). Für die meisten anderen Quellen, die Podcast-Suche und Mitteilungen brauchst du auch Teil 2. Menünamen bei GitHub und Cloudflare können leicht abweichen.

## Teil 1: GitHub Pages

1. Auf `github.com/new` ein **öffentliches** Repository `welle` anlegen, «Add README» einschalten.
2. `github.com/DEIN-NAME/welle/upload/main` öffnen, `index.html`, `manifest.webmanifest` und `sw.js` hochladen, «Commit changes».
3. `github.com/DEIN-NAME/welle/settings/pages`: Branch `main`, Ordner `/ (root)`, «Save».
4. Nach ein bis zwei Minuten `https://DEIN-NAME.github.io/welle/` in Safari öffnen, Teilen > «Zum Home-Bildschirm».
5. Ab jetzt **immer über das Symbol** öffnen. Safari und die App auf dem Home-Bildschirm haben getrennte Daten.

Im Repository stehen keine persönlichen Daten: Quellen, Zugangscode und Hörpositionen liegen nur auf dem iPhone.

## Teil 2: Cloudflare (Gratis-Konto genügt)

Geht im Handybrowser, ist am Computer aber bequemer, weil du viel Code einfügst.

**A. Worker anlegen**
1. Auf `dash.cloudflare.com` anmelden, «Workers & Pages» > «Create» > «Worker», Name `welle`, «Deploy».
2. «Edit code»: den vorhandenen Code ganz löschen, den Inhalt von `worker.js` einfügen, «Deploy».
3. Die Adresse notieren, zum Beispiel `https://welle.DEIN-KONTO.workers.dev`.

**B. Werte erzeugen (in der App)**

Welle > Einstellungen > Cloudflare > «Einrichten». Dort findest du ALLOWED_ORIGIN zum Kopieren, «Code erzeugen» (APP_KEY) und «VAPID-Schlüssel erzeugen». Lass diese Seite offen, bis alles eingetragen ist: Der private Schlüssel wird nicht gespeichert.

**C. Werte eintragen**

Im Worker «Settings» > «Variables and Secrets» > «Add»:

| Name | Typ | Wert |
|---|---|---|
| `ALLOWED_ORIGIN` | Text | `https://DEIN-NAME.github.io` (ohne `/welle`, ohne Schrägstrich am Ende) |
| `APP_KEY` | Secret | der Zugangscode aus der App |
| `VAPID_PUBLIC` | Text | aus der App |
| `VAPID_PRIVATE` | Secret | aus der App |
| `VAPID_SUBJECT` | Text | `mailto:` und deine E-Mail-Adresse. Sie geht mit jeder Mitteilung an Apple. |

**D. Speicher und Zeitplan**
1. «Storage & Databases» > «KV» > «Create», Name `welle`.
2. Im Worker «Settings» > «Bindings» > «Add» > «KV namespace»: Variable name **`KV`** (gross), Namespace `welle`.
3. Im Worker «Settings» > «Triggers» > «Cron Triggers»: `*/15 * * * *`.
4. Falls Cloudflare danach fragt: «Deploy».

**E. Verbinden**

In der App die Worker-Adresse und den Zugangscode eintragen, «Speichern und prüfen». Dort muss stehen: «Proxy und Mitteilungen sind bereit.»

## Mitteilungen

1. Einstellungen > «Mitteilungen erlauben», dann «Testmitteilung senden».
2. Einstellungen > «Verwalten» > Quelle antippen > «Bei neuen Einträgen melden».

Der erste Lauf merkt sich nur den Bestand. Gemeldet wird erst, was danach erscheint. Pro Lauf prüft der Worker 15 Quellen, bei mehr als 15 gemeldeten Quellen dauert es entsprechend länger.

## Neue Version

Geänderte Dateien im Repository ersetzen. Die App merkt es beim nächsten Start und zeigt «Neue Version verfügbar». Ändert sich `worker.js`, den Code bei Cloudflare neu einfügen.

## Wenn etwas nicht geht

| Meldung | Ursache |
|---|---|
| Worker nicht erreichbar | Adresse falsch oder `ALLOWED_ORIGIN` stimmt nicht genau |
| Zugangscode stimmt nicht | `APP_KEY` in App und Worker verschieden |
| Für Mitteilungen fehlen noch KV oder VAPID-Werte | Tabelle C und Punkt D prüfen, Namen genau so schreiben |
| Server antwortet mit 403 oder 429 | Die Quelle sperrt Cloudflare, bei Reddit häufig |
| Test kommt, neue Einträge nicht | Cron Trigger fehlt, oder es gab seit dem Einschalten nichts Neues |
