import { defineConfig } from 'vite';
import JavaScriptObfuscator from 'javascript-obfuscator';

function obfuscateGameChunks() {
  return {
    name: 'obfuscate-game-chunks',
    apply: 'build',
    renderChunk(code, chunk) {
      if (chunk.name === 'v' || !chunk.fileName.endsWith('.js')) return null;
      const result = JavaScriptObfuscator.obfuscate(code, {
        compact: true,
        controlFlowFlattening: false,
        deadCodeInjection: false,
        identifierNamesGenerator: 'hexadecimal',
        numbersToExpressions: true,
        renameGlobals: false,
        renameProperties: false,
        selfDefending: false,
        simplify: true,
        splitStrings: true,
        splitStringsChunkLength: 8,
        stringArray: true,
        stringArrayCallsTransform: true,
        stringArrayEncoding: ['base64'],
        stringArrayRotate: true,
        stringArrayShuffle: true,
        stringArrayThreshold: 0.75,
        target: 'browser',
        unicodeEscapeSequence: false
      });
      return { code: result.getObfuscatedCode(), map: null };
    }
  };
}

export default defineConfig({
  publicDir: false,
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
