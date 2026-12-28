import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig } from 'vite';
import JavaScriptObfuscator from 'javascript-obfuscator';

function obfuscateGameChunks() {
  return {
    name: 'obfuscate-game-chunks',
    apply: 'build',
    writeBundle(options, bundle) {
      const outDir = resolve(options.dir || 'dist');
      const assetsDir = join(outDir, 'assets');
      cpSync(resolve('snd'), join(outDir, 'snd'), { recursive: true });
      cpSync(resolve('voice'), join(outDir, 'voice'), { recursive: true });
      cpSync(resolve('models'), join(outDir, 'models'), { recursive: true });
      const vendorFiles = new Set(
        Object.values(bundle)
          .filter((item) => item.type === 'chunk' && item.name === 'v')
          .map((item) => item.fileName.replace(/^assets\//, ''))
      );
      for (const file of readdirSync(assetsDir)) {
        if (!file.endsWith('.js') || vendorFiles.has(file)) continue;
        const full = join(assetsDir, file);
        const code = readFileSync(full, 'utf8');
        const result = JavaScriptObfuscator.obfuscate(code, {
          compact: true,
          controlFlowFlattening: false,
          deadCodeInjection: false,
          identifierNamesGenerator: 'hexadecimal',
          numbersToExpressions: false,
          renameGlobals: false,
          renameProperties: false,
          selfDefending: false,
          simplify: true,
          // names stay scrambled; hiding every text and number as well made the game loop twice as slow
          splitStrings: false,
          stringArray: false,
          target: 'browser',
          unicodeEscapeSequence: false
        });
        writeFileSync(full, result.getObfuscatedCode(), 'utf8');
      }
    }
  };
}

// Vercel sets VERCEL_ENV to 'production' only for the live site
export default defineConfig({
  define: { __DEV_TOOLS__: JSON.stringify(process.env.VERCEL_ENV !== 'production') },
  publicDir: false,
  worker: { format: 'es', rollupOptions: { output: { entryFileNames: 'assets/w-[hash].js' } } },
  esbuild: {
    legalComments: 'none'
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app-[hash].js',
        chunkFileNames: 'assets/c-[hash].js',
        assetFileNames: 'assets/[hash][extname]',
        manualChunks(id) {
          if (id.includes('/vendor/') || id.includes('\\vendor\\')) {
            return 'v';
          }
        }
      }
    }
  },
  plugins: [obfuscateGameChunks()]
});
