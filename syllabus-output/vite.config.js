import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base path resolution:
//  - Default './' keeps the build portable for sub-path hosts (GitHub Pages
//    project sites, preview deploys served from a folder).
//  - Root-domain hosts (Vercel / Netlify / Surge) need an absolute '/' base so
//    that a hard refresh on a nested BrowserRouter route (e.g. /lesson/x)
//    still resolves the hashed asset URLs correctly. The deploy commands set
//    DEPLOY_BASE=/ to opt into this.
export default defineConfig({
  base: process.env.DEPLOY_BASE || './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
  },
});
