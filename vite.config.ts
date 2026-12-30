import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import packageJson from './package.json' with { type: 'json' };
import { serviceWorker } from './vite-plugins/serviceWorkerPlugin.ts';

/** Version aus package.json, beim Veröffentlichen ergänzt um die laufende Nummer des Builds */
const [major, minor] = packageJson.version.split('.');
const buildNumber = process.env.GITHUB_RUN_NUMBER;
const appVersion = [major, minor, buildNumber].filter(Boolean).join('.');

export default defineConfig({
  // Relative Pfade, weil die App bei GitHub Pages in einem Unterordner liegt
  base: './',
  define: { __APP_VERSION__: JSON.stringify(appVersion) },
  // Lizenzen der verwendeten Pakete, die mit veröffentlicht werden müssen
  build: { license: { fileName: 'paket-lizenzen.md' } },
  plugins: [react(), serviceWorker()],
  test: { include: ['src/**/*.test.ts'] },
});
