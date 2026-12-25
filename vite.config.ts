import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import online from './vercel.json' with { type: 'json' }

export default defineConfig({
  plugins: [react()],
  // The same headers as online, so the tests also run under the content security policy
  preview: {
    headers: Object.fromEntries(online.headers[0].headers.map(({ key, value }) => [key, value])),
  },
})
