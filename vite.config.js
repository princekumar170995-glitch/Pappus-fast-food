import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Using relative base './' paired with HashRouter ensures clean deployment
// on GitHub Pages (both user.github.io/repo and custom domains) and reliable refresh.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,
  },
});
