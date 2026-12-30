import { getCollection } from 'astro:content';

// Bereiche erscheinen erst, wenn es den ersten veröffentlichten Beitrag gibt.
// Mit den Seitenvorlagen (Etappe 4) kommt der Bereich hier in die Liste.
export const bereiche = [
  { id: 'news', name: 'News', pfad: '/news/' },
  { id: 'field-notes', name: 'Field Notes', pfad: '/field-notes/' },
  { id: 'lexicon', name: 'Lexicon', pfad: '/lexicon/' },
] as const;

const slug = (id: string) => id.replace(/^(de|en)\//, '');

export async function veroeffentlicht() {
  const listen = await Promise.all(
    bereiche.map(async (b) =>
      (await getCollection(b.id, ({ data }) => !data.entwurf && data.sprache === 'de')).map((e) => ({
        bereich: b,
        titel: e.data.titel,
        kurzantwort: e.data.kurzantwort,
        datum: e.data.veroeffentlicht,
        url: `${b.pfad}${slug(e.id)}/`,
      })),
    ),
  );
  return listen.flat().sort((a, b) => b.datum.getTime() - a.datum.getTime());
}
