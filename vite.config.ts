import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('@supabase')) return 'vendor-supabase'
          if (id.includes('gsap')) return 'vendor-gsap'
          if (id.includes('motion') || id.includes('framer-motion')) {
            return 'vendor-motion'
          }
          if (id.includes('lucide-react')) return 'vendor-icons'
        },
      },
    },
  },
})
