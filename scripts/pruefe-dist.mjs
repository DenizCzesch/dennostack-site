// Prüft die fertig gebaute Seite: tote interne Links, Bilder ohne Alternativtext,
// fehlende Metadaten, vergessene Platzhalter und Anfragen an fremde Server.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const alle = readdirSync(dist, { recursive: true }).map(String).filter((p) => statSync(join(dist, p)).isFile());
const fehler = [];
const melde = (datei, text) => fehler.push(`${datei}: ${text}`);
const html = alle.filter((p) => p.endsWith('.html'));
if (!html.length) melde('dist', 'keine HTML-Dateien gefunden');

const ids = new Map();
const inhalt = new Map(html.map((p) => [join(dist, p), readFileSync(join(dist, p), 'utf8')]));
for (const [p, h] of inhalt) ids.set(p, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
const ziel = (pfad) => join(dist, decodeURI(pfad), pfad.endsWith('/') ? 'index.html' : '');

for (const [pfad, h] of inhalt) {
  const name = relative(dist, pfad);
  if (!/<html[^>]+lang="/.test(h)) melde(name, 'lang fehlt');
  if (!/<title>[^<]{10,}<\/title>/.test(h)) melde(name, 'title fehlt oder ist zu kurz');
  if (!/<meta name="description" content="[^"]{40,}"/.test(h)) melde(name, 'description fehlt oder ist zu kurz');
  if ((h.match(/<h1[\s>]/g) ?? []).length !== 1) melde(name, 'genau eine h1 erwartet');
  for (const [tag] of h.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(tag)) melde(name, `Bild ohne alt: ${tag}`);
  for (const [p] of h.matchAll(/\[(WERT|N|DATUM|QUELLE|PFAD|TODO)\]|lorem ipsum/gi)) melde(name, `Platzhalter: ${p}`);
  // Alles, was der Browser von selbst lädt, muss vom eigenen Server kommen
  for (const [tag] of h.matchAll(/<(?:script|img|iframe|source|video|audio|embed|link)\b[^>]*>/g)) {
    if (/^<link/.test(tag) && !/rel="(?:stylesheet|preload|modulepreload|icon|preconnect|dns-prefetch)"/.test(tag)) continue;
    const u = tag.match(/\s(?:src|href|srcset)="((?:https?:)?\/\/[^"]+)"/)?.[1];
    if (u) melde(name, `lädt von fremdem Server: ${u}`);
  }
  const og = h.match(/<meta property="og:image" content="https:\/\/dennostack\.com([^"]+)"/)?.[1];
  if (!og || !existsSync(join(dist, og))) melde(name, 'Vorschaubild (og:image) fehlt');
  if (/\sstyle="/.test(h)) melde(name, 'style-Attribut, wird von der CSP blockiert');
  for (const [, u] of h.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(u)) continue;
    const [p, anker] = u.split('#');
    const datei = p === '' ? pfad : ziel(p);
    if (!existsSync(datei)) melde(name, `toter Link: ${u}`);
    else if (anker && !ids.get(datei)?.has(anker)) melde(name, `Sprungziel fehlt: ${u}`);
  }
}
for (const p of alle.filter((x) => x.endsWith('.css')))
  if (/url\(["']?(?:https?:)?\/\/|@import\s+["']?https?:/.test(readFileSync(join(dist, p), 'utf8'))) melde(p, 'CSS lädt von fremdem Server');

if (fehler.length) {
  console.error(`${fehler.length} Problem(e):\n- ${fehler.join('\n- ')}`);
  process.exit(1);
}
console.log(`Geprüft: ${html.length} Seiten, keine Probleme.`);
