import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://only-need-3.yusakman.workers.dev',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  devToolbar: { enabled: false },
});
