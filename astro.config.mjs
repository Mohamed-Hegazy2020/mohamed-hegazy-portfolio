// @ts-check
import { defineConfig } from 'astro/config';

/**
 * Site settings come from environment variables so the same code works for:
 *  - local dev              (BASE_PATH not set  -> "/")
 *  - GitHub Pages sub-folder (BASE_PATH="/mh-portfolio/")
 *  - a custom domain         (BASE_PATH="/", SITE_URL="https://example.com")
 * See docs/implementation-plan.md (G5).
 */
const base = process.env.BASE_PATH || '/';
const site = process.env.SITE_URL || undefined;

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  // I1: files in ./assets are served from the site root (/logo, /favicon, /cv, /social, ...).
  publicDir: './assets',
  build: {
    format: 'directory',
  },
  vite: {
    build: {
      // One stylesheet for the whole site, so the order of CSS rules is the same on every page.
      // With a second page (404), Vite split the CSS into a shared file loaded after the page's own
      // file, and equal-weight rules (e.g. .btn vs .navbar__cv) swapped winners.
      cssCodeSplit: false,
    },
  },
});
