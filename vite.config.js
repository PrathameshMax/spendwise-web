import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Port 5173 is the gateway's spa-base-url and its only CORS origin
// (config-repo/api-gateway.yml), so the dev server must not drift to 5174.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 5173,
    strictPort: true,
  },
  // npm test: Vitest runs test/ in a simulated browser (jsdom); globals lets
  // Testing Library clear the page after each test. Coverage goes to
  // coverage/lcov.info for SonarCloud.
  test: {
    environment: 'jsdom',
    globals: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx'],
      reporter: ['text', 'lcov'],
    },
  },
});
