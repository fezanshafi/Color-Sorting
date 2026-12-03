import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { minify } from 'terser';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Custom production bundler plugin:
 * - Bundles classic sequential scripts (www/js/*.js) inside one strict private IIFE
 * - Runs Terser obfuscation/mangling + strips console.* and debugger calls
 * - Emits a single hashed script bundle in dist/assets/ without source maps
 */
function hardenedGameBundlePlugin() {
  const wwwDir = path.resolve(__dirname, 'www');
  const PLACEHOLDER = '<!-- __CSM_HARDENED_BUNDLE__ -->';
  let bundledAssetFileName = '';
  let bundledSource = '';

  return {
    name: 'csm-hardened-bundle',
    apply: 'build',

    async buildStart() {
      const scriptOrder = [
        'js/storage.js',
        'js/audio.js',
        'js/haptics.js',
        'js/levels.js',
        'js/ambient.js',
        'js/ads.js',
        'js/notifications.js',
        'js/game.js'
      ];

      const parts = scriptOrder.map((rel) => fs.readFileSync(path.join(wwwDir, rel), 'utf8'));
      const combinedSource = `(function () {\n'use strict';\nconst __csmReg = Object.create(null);\n${parts.join('\n')}\n})();`;

      const result = await minify(combinedSource, {
        compress: {
          drop_console: true,
          drop_debugger: true,
          dead_code: true,
          passes: 2,
          pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.warn', 'console.error']
        },
        mangle: {
          toplevel: true,
          reserved: ['Capacitor']
        },
        format: {
          comments: false
        },
        sourceMap: false
      });

      if (!result || !result.code) {
        throw new Error('Terser minification failed to emit bundle');
      }

      bundledSource = result.code;
      const hash = crypto.createHash('sha256').update(bundledSource).digest('hex').slice(0, 10);
      bundledAssetFileName = `assets/app.${hash}.js`;
    },

    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const stripped = html.replace(/^\s*<script\s+src="\.\/js\/[^"]+"[^>]*><\/script>\r?\n?/gm, '');
        if (!bundledAssetFileName) return stripped.replace('</body>', `  ${PLACEHOLDER}\n</body>`);
        return stripped.replace('</body>', `  <script defer src="./${bundledAssetFileName}"></script>\n</body>`);
      }
    },

    generateBundle() {
      if (bundledAssetFileName && bundledSource) {
        this.emitFile({
          type: 'asset',
          fileName: bundledAssetFileName,
          source: bundledSource
        });
      }
    }
  };
}

export default defineConfig({
  root: path.resolve(__dirname, 'www'),
  base: './',
  plugins: [hardenedGameBundlePlugin()],
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
    sourcemap: false,
    cssMinify: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: path.resolve(__dirname, 'www/index.html')
    }
  }
});
