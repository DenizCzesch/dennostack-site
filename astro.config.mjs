// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://dennostack.com',
  output: 'static',
  trailingSlash: 'always',
  // Styles und Skripte bleiben eigene Dateien, damit die Sicherheitsregeln in
  // public/_headers ohne "unsafe-inline" auskommen.
  build: { format: 'directory', inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  // Deutsch ohne Präfix, Englisch später unter /en/
  i18n: {
    locales: ['de', 'en'],
    defaultLocale: 'de',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [sitemap()],
});
