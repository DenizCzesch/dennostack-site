// Übernimmt Tokens und Komponenten aus dem dennostack Design System.
// Aufruf: npm run design -- <Ordner mit tokens.json und components/bundle.css>
// Ergebnis in src/design/ nie von Hand ändern. Eigene Ergänzungen: src/design/site.css
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const quelle = process.argv[2];
if (!quelle) {
  console.error('Bitte den Ordner mit tokens.json und components/bundle.css angeben.');
  process.exit(1);
}
const ziel = new URL('../src/design/', import.meta.url);
const t = JSON.parse(readFileSync(join(quelle, 'tokens.json'), 'utf8'));
const kopf = `/* Automatisch erzeugt aus dem dennostack Design System, Version ${t.version}. Nicht von Hand ändern. */\n`;

const zeilen = (tokens, thema) =>
  tokens
    .filter((x) => (thema === 'dark' ? typeof x.value === 'object' : true))
    .map((x) => `  --${x.name}: ${typeof x.value === 'object' ? x.value[thema] : x.value};`)
    .join('\n');

const alle = [...t.color.tokens, ...t.spacing.tokens, ...t.radius.tokens, ...t.shadow.tokens, ...t.layout.tokens];
const schriften = Object.entries(t.type.families).map(([n, w]) => `  --font-${n}: ${w};`).join('\n');
const dunkel = zeilen(alle, 'dark');

const stile = t.type.groups
  .flatMap((g) =>
    g.styles.map((s) => {
      const r = [
        `font-family: var(--font-${s.family ?? g.family})`,
        `font-size: ${s.fontSize}`,
        `line-height: ${s.lineHeight}`,
        `font-weight: ${s.fontWeight}`,
      ];
      if (s.letterSpacing) r.push(`letter-spacing: ${s.letterSpacing}`);
      return `.${s.name} { ${r.join('; ')}; }`;
    }),
  )
  .join('\n');

writeFileSync(
  new URL('tokens.css', ziel),
  `${kopf}
:root {
  color-scheme: light;
${schriften}
${zeilen(alle, 'light')}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${dunkel.replace(/^/gm, '  ')}
  }
}

:root[data-theme="dark"] {
  color-scheme: dark;
${dunkel}
}

${stile}
`,
);

// Schriften werden selbst gehostet, der Import von Google Fonts fällt weg.
const css = readFileSync(join(quelle, 'components/bundle.css'), 'utf8').replace(/^@import url\([^)]*\);\s*/gm, '');
if (/https?:\/\//.test(css)) throw new Error('bundle.css verweist noch auf einen fremden Server.');
writeFileSync(new URL('components.css', ziel), kopf + '\n' + css);
console.log(`Design System Version ${t.version} übernommen.`);
