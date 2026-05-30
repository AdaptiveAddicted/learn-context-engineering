// Prepares dist/ for a root-domain static deploy.
//
// Run AFTER a production build that used DEPLOY_BASE=/ (so hashed asset URLs
// are absolute). This copies the built index.html to the SPA-fallback file
// names that Surge (200.html) and GitHub Pages (404.html) expect, so a hard
// refresh on a nested BrowserRouter route still serves the app shell.
//
// Netlify / Cloudflare use public/_redirects (already copied into dist by
// Vite), and Vercel uses vercel.json — they don't need these copies.

import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(process.cwd(), 'dist');
const indexHtml = join(dist, 'index.html');

if (!existsSync(indexHtml)) {
  console.error('ERROR: dist/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

for (const fallback of ['200.html', '404.html']) {
  copyFileSync(indexHtml, join(dist, fallback));
  console.log(`Wrote dist/${fallback}`);
}

// GitHub Pages serves through Jekyll by default, which strips files/folders
// beginning with "_". An empty .nojekyll disables that so all Vite assets ship.
writeFileSync(join(dist, '.nojekyll'), '');
console.log('Wrote dist/.nojekyll');

console.log('dist/ is ready for deploy.');
