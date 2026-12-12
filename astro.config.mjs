// @ts-check
import { defineConfig } from 'astro/config';

// Site 100 % statique.
// SITE_URL et BASE_PATH sont fournis par la GitHub Action (voir .github/workflows/deploy.yml) :
// - sans nom de domaine : https://<compte>.github.io + /<nom-du-dépôt>
// - avec un nom de domaine : https://ton-domaine.fr + rien
// En local, on reste sur http://localhost:4321.
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
});
