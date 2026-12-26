import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/react/') ||
              id.includes('/node_modules/react-dom/') ||
              id.includes('/node_modules/scheduler/')) {
            return 'react-vendor';
          }
          if (id.includes('/node_modules/lucide-react/')) return 'icons';
          // Keep shared leaf modules out of the entry chunk so lazy views never
          // import back from index-*.js (circular async/entry graphs).
          if (id.includes('/src/lib/theme-palettes.')) return 'theme-palettes';
          if (id.includes('/src/components/TriloraSymbol.')) return 'app-shared';
          // Supabase is left with its importers to avoid an empty forced chunk.
        },
      },
    },
  },
});
