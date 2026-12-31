// Strukturierte Daten der Startseite. Einzige Quelle für den JSON-LD-Block im
// Seitenkopf und für den sichtbaren Graphen (components/Wissensgraph.astro).
// Nur belegte Angaben: Was hier steht, lesen auch Suchmaschinen.
import { site } from './site';

export interface Eintrag { '@type': string; '@id': string; name: string; [eigenschaft: string]: unknown }
const id = (kurz: string) => `${site.url}/#${kurz}`;
const zu = (kurz: string) => ({ '@id': id(kurz) });

export const graph: Eintrag[] = [
  {
    '@type': 'Person',
    '@id': id('person'),
    name: 'Deniz Czesch',
    alternateName: 'Denno',
    url: `${site.url}/`,
    workLocation: zu('offenburg'),
    alumniOf: zu('htw'),
    knowsAbout: [zu('workflows'), zu('ki-suche'), zu('content'), zu('claude-code'), zu('n8n')],
    sameAs: site.profile.map((p) => p.url),
  },
  {
    '@type': 'WebSite',
    '@id': id('website'),
    name: site.name,
    url: `${site.url}/`,
    description: site.beschreibung,
    inLanguage: 'de',
    isAccessibleForFree: true,
    publisher: zu('person'),
    about: [zu('workflows'), zu('ki-suche'), zu('content')],
  },
  { '@type': 'DefinedTerm', '@id': id('workflows'), name: 'KI-Workflows und Agenten' },
  { '@type': 'DefinedTerm', '@id': id('ki-suche'), name: 'KI-Suche (GEO)', alternateName: 'Generative Engine Optimization' },
  { '@type': 'DefinedTerm', '@id': id('content'), name: 'Content mit KI' },
  {
    '@type': 'Thesis',
    '@id': id('masterarbeit'),
    name: 'Masterarbeit zu GEO',
    author: zu('person'),
    about: zu('ki-suche'),
    sourceOrganization: zu('htw'),
  },
  { '@type': 'CollegeOrUniversity', '@id': id('htw'), name: 'HTW Berlin' },
  { '@type': 'Place', '@id': id('offenburg'), name: 'Offenburg' },
  { '@type': 'Thing', '@id': id('claude-code'), name: 'Claude Code' },
  { '@type': 'Thing', '@id': id('n8n'), name: 'n8n' },
];

export const schema = { '@context': 'https://schema.org', '@graph': graph };

/** Knoten und Pfeile direkt aus den Daten ableiten, damit Bild und Code nie auseinanderlaufen. */
export const knoten = [
  ...graph.map((e) => ({ id: e['@id'].split('#')[1]!, typ: e['@type'], name: e.name })),
  ...site.profile.map((p) => ({ id: p.name.toLowerCase(), typ: 'URL', name: p.name as string })),
];
export const kanten = graph.flatMap((e) => {
  const von = e['@id'].split('#')[1]!;
  return Object.entries(e).flatMap(([was, wert]) => {
    if (was === 'sameAs') return site.profile.map((p) => ({ von, nach: p.name.toLowerCase(), was }));
    return [wert].flat().flatMap((w) =>
      w && typeof w === 'object' && '@id' in w ? [{ von, nach: String(w['@id']).split('#')[1]!, was }] : []);
  });
});
