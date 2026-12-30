import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

const TEMPLATE = join(import.meta.dirname, 'service-worker.js');

function listFiles(folder: string): string[] {
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name !== 'sw.js')
    .map(entry => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort();
}

/**
 * Erzeugt nach dem Build dist/sw.js für den Offline-Betrieb.
 * Darin steht zu jeder Datei eine Prüfsumme. Ändert sich eine Datei, laden die Geräte automatisch die neue Version.
 */
export function serviceWorker(): Plugin {
  let outputFolder: string;
  return {
    name: 'boost-service-worker',
    apply: 'build',
    configResolved(config) {
      outputFolder = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const checksums: Record<string, string> = {};
      for (const file of listFiles(outputFolder)) {
        const checksum = createHash('sha256').update(readFileSync(join(outputFolder, file)));
        checksums[file === 'index.html' ? './' : file] = checksum.digest('base64');
      }
      const files = JSON.stringify(checksums);
      const version = createHash('sha256').update(files).digest('hex').slice(0, 10);
      const code = readFileSync(TEMPLATE, 'utf8')
        .replace("'__VERSION__'", () => JSON.stringify(version))
        .replace("'__FILES__'", () => files);
      writeFileSync(join(outputFolder, 'sw.js'), code);
    },
  };
}
