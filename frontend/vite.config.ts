import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // ensure only one copy of three.js is bundled (R3F and direct imports share it)
    dedupe: ['three'],
  },
})
