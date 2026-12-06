import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackRouter } from '@tanstack/router-plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const config = defineConfig(({ mode }) => {
  const rootEnv = loadEnv(mode, resolve(process.cwd(), '..'), '')
  const frontendEnv = loadEnv(mode, process.cwd(), '')
  const env = { ...rootEnv, ...frontendEnv }
  const localApiTarget =
    env.VITE_API_PROXY_TARGET_LOCAL ||
    env.VITE_API_PROXY_TARGET ||
    'http://127.0.0.1:5000'
  const productionApiTarget =
    env.TRUSTED_API_PROXY_TARGET_PROD || localApiTarget

  return {
    resolve: { tsconfigPaths: true },
    server: {
      proxy: {
        '/api': {
          target: localApiTarget,
          changeOrigin: true,
        },
        '/media': {
          target: localApiTarget,
          changeOrigin: true,
        },
      },
    },
    preview: {
      proxy: {
        '/api': {
          target: productionApiTarget,
          changeOrigin: true,
        },
        '/media': {
          target: productionApiTarget,
          changeOrigin: true,
        },
      },
    },
    plugins: [
      devtools(),
      tailwindcss(),
      tanstackRouter({ target: 'react', autoCodeSplitting: true }),
      viteReact(),
    ],
  }
})

export default config
