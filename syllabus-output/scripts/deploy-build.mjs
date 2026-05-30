// One-command production build for root-domain static hosts.
//
// Sets DEPLOY_BASE=/ (absolute asset URLs so nested-route hard refreshes work),
// runs the Vite build, then writes the 200.html / 404.html SPA fallbacks.
// Cross-platform: avoids shell-specific inline env-var syntax.

import { spawnSync } from 'node:child_process';

// Honor a pre-set DEPLOY_BASE (e.g. GitHub Pages project sites need
// "/<repo-name>/"); otherwise default to "/" for root-domain hosts.
const env = { ...process.env, DEPLOY_BASE: process.env.DEPLOY_BASE || '/' };

const build = spawnSync('npx', ['vite', 'build'], {
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
});

if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

const prepare = spawnSync('node', ['scripts/prepare-deploy.mjs'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

process.exit(prepare.status ?? 0);
