# dennostack-site

Öffentliches Repo der Website dennostack.com. Antworte und schreibe auf Deutsch.

## Grenzen
- Alles hier ist öffentlich, auch Branches, Pull Requests und Commit-Nachrichten. Keine Rohentwürfe, keine Interna, kein Kundenbezug, keine Zugangsdaten, keine Privatanschrift.
- Nichts geht ohne Dennos Merge online. Änderungen laufen über Branch (`content/…`, `feat/…`, `fix/…`) und Pull Request.
- Nichts erfinden: keine Zahlen, Quellen oder Erlebnisse. Beispiele in UI-Fragmenten sind als „Beispiel“ markiert.

## Ein fertiger Beitrag
- Liegt unter `content/<bereich>/de/<slug>.md`. Die Pflichtfelder stehen in `src/content.config.ts`.
- `entwurf: false` setzt Denno nach der inhaltlichen Prüfung.
- Jede Zahl hat eine Quelle mit Datum. Selbstangaben von Anbietern sind gekennzeichnet.
- `entstehung` nennt, wobei KI geholfen hat und wer geprüft hat.

## Sprache
Kurze Sätze, praxisnah, keine Buzzwords, keine Emojis. Keine Gedankenstriche als Satzzeichen, keine Konstruktion „nicht A, sondern B“.

## Technik
- Rein statisch, so wenige Pakete wie möglich. Neue Pakete nur mit Begründung im Pull Request.
- `src/design/tokens.css` und `components.css` werden erzeugt (`npm run design -- <Ordner>`), nie von Hand ändern. Ergänzungen gehören in `site.css`.
- Keine Inline-Styles und keine Inline-Skripte, die Regeln in `public/_headers` blockieren sie. Keine Anfragen an fremde Server.
- Ein Bereich erscheint in Navigation und Startseite, sobald sein erster Beitrag veröffentlicht ist. Die Seitenvorlagen für Beiträge fehlen noch, bis dahin schlägt die Link-Prüfung absichtlich fehl.
- Vor jedem Pull Request: `npm run check`.
