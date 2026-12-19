import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The preview proxy reaches the dev server through the sandbox hostname,
// which is only known at runtime, so host checking is relaxed in preview mode.
const isPreview = process.env.BASE44_PREVIEW_MODE === '1';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: isPreview ? true : undefined,
  },
  preview: {
    host: '0.0.0.0',
  },
});
