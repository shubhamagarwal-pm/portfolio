// Astro config: fully static output, deployed to Cloudflare Pages on every push.
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://shubhamagarwal-pm.pages.dev',
  trailingSlash: 'never',
  build: {
    // /how-i-built-this.html is served by Cloudflare Pages at /how-i-built-this (short, clean URLs)
    format: 'file',
    // CSS goes inline in each page: no render-blocking stylesheet request (helps LCP)
    inlineStylesheets: 'always',
  },
  // The walkthrough form page is noindex, so it stays out of the sitemap too.
  integrations: [sitemap({ filter: (page) => !page.endsWith('/walkthrough') })],
  vite: {
    plugins: [tailwindcss()],
    // Never inline scripts or assets: keeps the CSP strict (script-src 'self', no 'unsafe-inline')
    build: { assetsInlineLimit: 0 },
  },
});
