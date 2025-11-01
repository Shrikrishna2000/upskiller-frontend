import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, 
    // Vite uses port 5173 by default, so you can omit this if 5173 is fine.
  },
});