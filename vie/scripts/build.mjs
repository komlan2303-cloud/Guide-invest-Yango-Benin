// Construit dist/ pour Capacitor : code minifié, module natif bundlé, CSP stricte.
import { build, transform } from 'esbuild';
import { readFile, writeFile, mkdir, rm, cp, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(join(out, 'js'), { recursive: true });
await mkdir(join(out, 'css'), { recursive: true });

// 1) Module natif (Capacitor + RevenueCat + Preferences)
await build({
  entryPoints: [join(root, 'src/native.js')], bundle: true, minify: true, format: 'iife',
  target: ['es2020', 'safari15', 'chrome100'], outfile: join(out, 'js/native.js'), legalComments: 'none', logLevel: 'warning'
});

// 2) Scripts du jeu : minification et renommage des variables locales
for (const f of (await readdir(join(root, 'js'))).filter(f => f.endsWith('.js'))) {
  const src = await readFile(join(root, 'js', f), 'utf8');
  const { code } = await transform(src, { minify: true, target: 'es2020', legalComments: 'none' });
  await writeFile(join(out, 'js', f), code);
}
const css = await transform(await readFile(join(root, 'css/style.css'), 'utf8'), { loader: 'css', minify: true });
await writeFile(join(out, 'css/style.css'), css.code);
await cp(join(root, 'legal'), join(out, 'legal'), { recursive: true });

// 3) index.html : CSP stricte + module natif chargé en premier
// Aucun script distant, aucun eval, aucune requête réseau depuis la WebView (les achats passent par le code natif).
const csp = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
  "font-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'", "frame-src 'none'"
].join('; ');
let html = await readFile(join(root, 'index.html'), 'utf8');
html = html
  .replace('<meta charset="UTF-8">', `<meta charset="UTF-8">\n<meta http-equiv="Content-Security-Policy" content="${csp}">\n<meta name="referrer" content="no-referrer">`)
  .replace('<script src="js/config.js"></script>', '<script src="js/native.js"></script>\n<script src="js/config.js"></script>');
await writeFile(join(out, 'index.html'), html);
console.log('✔ dist/ prêt');
