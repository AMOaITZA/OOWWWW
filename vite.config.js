import { defineConfig } from 'vite';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cpSync } from 'node:fs';

const root = dirname(fileURLToPath(import.meta.url));

// El juego usa rutas de imágenes y audio desde JSON y JavaScript:
// Vite no los reconoce necesariamente como imports, por eso se copian íntegros.
function preserveStaticAssets() {
  return {
    name: 'oowwww-preserve-static',
    apply: 'build',
    closeBundle() {
      const output = resolve(root, 'dist');
      cpSync(resolve(root, 'assets'), resolve(output, 'assets'), { recursive: true });
    },
  };
}
export default defineConfig({
  base: '/',
  plugins: [preserveStaticAssets()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(root, 'index.html'),
        game: resolve(root, 'game.html'),
        viajes: resolve(root, 'game/viajes.html'),
      },
    },
  },
});
