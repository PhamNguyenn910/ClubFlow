import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The front end calls relative /api paths only. Both the dev server (npm run dev) and the
// preview of the build (npx vite preview) forward them to the API on port 3001: the mock in
// PA#3, the Express server in PA#4.
const proxy = {
  '/api': { target: 'http://localhost:3001' },
};

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
});
