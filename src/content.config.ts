import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Das Schema ist der Vertrag für alle, die hier schreiben: Denno, Claude und spätere Agenten.
// Fehlt ein Pflichtfeld, bricht der Build ab.

const quelle = z.object({
  titel: z.string().min(3),
  url: z.url(),
  datum: z.coerce.date(),
  art: z.enum(['primär', 'sekundär']),
  // Zahl oder Aussage stammt vom Anbieter selbst
  selbstangabe: z.boolean().default(false),
});

const basis = z.object({
  titel: z.string().min(5).max(110),
  kurzantwort: z.string().min(40).max(320),
  sprache: z.enum(['de', 'en']).default('de'),
  veroeffentlicht: z.coerce.date(),
  stand: z.coerce.date(),
  themen: z.array(z.enum(['workflows-agenten', 'ki-suche', 'content-mit-ki'])).min(1),
  quellen: z.array(quelle),
  entstehung: z.object({
    // Wobei KI geholfen hat, in einem Satz
    ki: z.string().min(3),
    // Wer inhaltlich geprüft hat und dafür verantwortlich ist
    geprueft_von: z.string().min(3),
  }),
  entwurf: z.boolean().default(true),
});

const standNachStart = {
  message: '"stand" darf nicht vor "veroeffentlicht" liegen.',
  path: ['stand'],
};

const fieldNotes = defineCollection({
  loader: glob({ base: './content/field-notes', pattern: '**/*.md' }),
  schema: basis
    .extend({
      format: z.enum(['Beobachtung', 'Einordnung', 'Methode', 'Werkstatt', 'Replikation', 'Lab Report']),
    })
    .refine((d) => d.stand >= d.veroeffentlicht, standNachStart),
});

const news = defineCollection({
  loader: glob({ base: './content/news', pattern: '**/*.md' }),
  schema: basis
    .extend({
      kw: z.string().regex(/^\d{4}-KW\d{2}$/, 'Format: 2027-KW01'),
      meldungen: z
        .array(z.object({ titel: z.string().min(5), datum: z.coerce.date(), quelle: z.url() }))
        .min(3)
        .max(5),
    })
    .refine((d) => d.stand >= d.veroeffentlicht, standNachStart),
});

const lexicon = defineCollection({
  loader: glob({ base: './content/lexicon', pattern: '**/*.md' }),
  schema: basis
    .extend({
      id: z.string().regex(/^LEX-\d{3}$/, 'Format: LEX-001'),
      begriff_de: z.string().min(2),
      begriff_en: z.string().min(2),
      abgrenzung: z.string().min(20),
      verwandt: z.array(z.string().regex(/^LEX-\d{3}$/)).default([]),
      naechste_pruefung: z.coerce.date(),
    })
    .refine((d) => d.stand >= d.veroeffentlicht, standNachStart),
});

export const collections = { 'field-notes': fieldNotes, news, lexicon };
