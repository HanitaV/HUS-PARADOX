import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
/** Mỗi biến thể một lần build để kích thước không bị trộn chunk chung. */
const entry = process.env.SPIKE_ENTRY ?? 'index';
/** Cách ly nguồn để performance.now có độ phân giải 5 µs thay vì 100 µs. */
const headers = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' };

export default defineConfig({
  root,
  base: './',
  server: { port: 5199, headers },
  preview: { headers },
  build: {
    target: 'es2022',
    outDir: `${root}node_modules/.spike-phaser4/${entry}`,
    emptyOutDir: true,
    rolldownOptions: { input: `${root}spikes/phaser4/${entry}.html` },
  },
});
