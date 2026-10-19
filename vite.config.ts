import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// import { nitro } from 'nitro/vite' // 1. Try removing this first

const config = defineConfig({
  server: {
    allowedHosts: ['.ngrok-free.dev'],
  },
  resolve: {
    tsconfigPaths: true,
    dedupe: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      '@tanstack/react-router',
    ],
  },
  plugins: [
    devtools(),
    // nitro(), // 2. The Nitro plugin is known to break HMR here [citation:7]
    tanstackStart(), // Must come before Tailwind and React
    tailwindcss(),
    viteReact(), // React plugin MUST be last
  ],
})

export default config
