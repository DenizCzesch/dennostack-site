# dennostack.com

Website von Deniz Czesch (Denno) zu KI im Marketing: Workflows und Agenten, KI-Suche (GEO), Content mit KI.

Statische Seite mit [Astro](https://astro.build), ausgeliefert über Cloudflare Workers. Kein CMS, keine Datenbank, keine Anfragen an fremde Server.

## Lokal starten

```sh
npm ci
npm run dev      # Entwicklung auf http://localhost:4321
npm run check    # Typen, Inhaltsschema, Build, Links: läuft auch in GitHub Actions
```

## Aufbau

| Ordner | Inhalt |
|---|---|
| `content/` | Beiträge als Markdown: `field-notes`, `news`, `lexicon`, je Sprache ein Unterordner |
| `src/content.config.ts` | Pflichtfelder je Beitragstyp |
| `src/design/` | Designsystem (`tokens.css`, `components.css` erzeugt) und Ergänzungen (`site.css`) |
| `src/pages/`, `src/layouts/`, `src/components/` | Seiten und Bausteine |
| `scripts/` | Designsystem übernehmen, Vorschaubild erzeugen, fertige Seite prüfen |

## Lizenz

Der Code steht unter der [MIT-Lizenz](LICENSE). Texte und Bilder, insbesondere alles unter `content/` und die Texte der Seiten, sind davon ausgenommen: alle Rechte vorbehalten.
