import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // Supabase CLI guarda claves locales en .temp y las trazas contienen datos de QA.
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/supabase/.temp/**',
        '**/playwright-report/**', '**/test-results/**'],
    },
  },
})
