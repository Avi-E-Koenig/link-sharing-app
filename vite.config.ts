import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Served from the domain root on Vercel, so the default base '/' works with client-side routes
export default defineConfig({
  plugins: [react()],
});
