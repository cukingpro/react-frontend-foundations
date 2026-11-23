import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/dashboard-api': {
        target: process.env.DASHBOARD_API_TARGET ?? 'http://127.0.0.1:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/dashboard-api/, ''),
        cookiePathRewrite: { '/auth': '/dashboard-api/auth' },
      },
    },
  },
  test: { include: ['src/**/*.test.ts'] },
});
