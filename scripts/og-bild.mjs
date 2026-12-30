// Erzeugt public/og.png (1200 x 630) aus den Design-Tokens. Braucht ein lokal installiertes Chrome.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pfad = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const chrome = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome nicht gefunden. Pfad in der Umgebungsvariable CHROME angeben.');

const css = ['src/design/fonts.css', 'src/design/tokens.css', 'src/design/components.css']
  .map((p) => readFileSync(pfad(p), 'utf8'))
  .join('\n')
  .replace(/url\("(@fontsource[^"]+)"\)/g, (_, p) => `url("${pathToFileURL(pfad(`node_modules/${p}`))}")`);
const html = `<!doctype html><html data-theme="light"><meta charset="utf-8"><style>${css}
body { width: 1200px; height: 630px; overflow: hidden; }
.rahmen { height: 630px; margin-inline: 48px; border-inline: 1px solid var(--line); padding: 56px 56px 48px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
.ds-header__brand { font-size: 32px; gap: 16px; } .ds-header__mark { width: 18px; height: 18px; border-radius: 4px; }
h1.ds-hero__title { font-size: 104px; } .ds-tagline { font-size: 20px; }
</style><div class="rahmen"><span class="ds-header__brand"><span class="ds-header__mark"></span>dennostack</span>
<h1 class="ds-hero__title">Wie Marketing mit KI <span class="ds-accent">wirklich</span> funktioniert.</h1>
<span class="ds-tagline">Workflows und Agenten · KI-Suche · Content mit KI</span></div></html>`;

const ordner = mkdtempSync(join(tmpdir(), 'og-'));
try {
  const datei = join(ordner, 'og.html');
  writeFileSync(datei, html);
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${join(ordner, 'profil')}`, '--window-size=1200,630', '--virtual-time-budget=2000', `--screenshot=${pfad('public/og.png')}`, pathToFileURL(datei).href], { stdio: 'ignore', timeout: 45000 });
  console.log('public/og.png erzeugt.');
} finally {
  rmSync(ordner, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
