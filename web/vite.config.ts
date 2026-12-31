import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom' },
  server: {
    // Tarayıcı aynı adresle konuşur; CORS ayarı gerekmez, oturum çerezi sorunsuz taşınır.
    proxy: { '/api': 'http://127.0.0.1:8081' },
  },
})
