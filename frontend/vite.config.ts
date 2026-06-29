import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import fs from 'fs'

// بلجن بسيط لنسخ ملف الـ redirects إلى مجلد dist بعد البناء مباشرة
const copyRedirects = () => ({
  name: 'copy-redirects',
  closeBundle() {
    try {
      if (fs.existsSync('public/_redirects')) {
        fs.copyFileSync('public/_redirects', 'dist/_redirects')
        console.log('_redirects copied successfully to dist!')
      }
    } catch (err) {
      console.error('Error copying _redirects:', err)
    }
  }
})

export default defineConfig({
  plugins: [react(), copyRedirects()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
})