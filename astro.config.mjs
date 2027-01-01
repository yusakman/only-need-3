import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://only-need-3.yusakmanullang93.workers.dev',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  devToolbar: { enabled: false },
});
