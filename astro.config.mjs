import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://zolotar.team',
  output: 'static',
  build: {
    assets: '_astro',
  },
});
