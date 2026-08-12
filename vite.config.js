import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The React app is the whole asset and is served at the root by server/serve.js.
// (An earlier structure mounted it under /app/ alongside static landing and report
// pages served from public/. Those pages were never built, so the prefix bought
// nothing but a broken asset path for anyone running `vite preview`.)
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
