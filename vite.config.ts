import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import {defineConfig} from 'vite';

dotenv.config();

/**
 * Email API Plugin — mounts Express-based email dispatch routes on the
 * Vite dev server and preview server so /api/submit-form works locally
 * during development without needing a separate backend process.
 */
function emailApiPlugin() {
  // Dynamically import to avoid bundling issues
  let apiRouter: any = null;

  return {
    name: 'email-api-plugin',
    async configureServer(server: any) {
      try {
        const apiModule = await import('./server/api');
        apiRouter = apiModule.default;
        const apiApp = express();
        apiApp.use(express.json({ limit: '10mb' }));
        apiApp.use(express.urlencoded({ extended: true }));
        apiApp.use('/api', apiRouter);
        server.middlewares.use(apiApp);
        console.log('[Vite Plugin] Email API mounted at /api/submit-form');
      } catch (err: any) {
        console.warn('[Vite Plugin] Could not mount email API (non-fatal):', err?.message);
      }
    },
    async configurePreviewServer(server: any) {
      try {
        if (!apiRouter) {
          const apiModule = await import('./server/api');
          apiRouter = apiModule.default;
        }
        const apiApp = express();
        apiApp.use(express.json({ limit: '10mb' }));
        apiApp.use(express.urlencoded({ extended: true }));
        apiApp.use('/api', apiRouter);
        server.middlewares.use(apiApp);
      } catch (err: any) {
        console.warn('[Vite Plugin] Could not mount preview email API:', err?.message);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), emailApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      chunkSizeWarningLimit: 2000,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
