import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import tsconfigPaths from 'vite-tsconfig-paths'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'

const isLadleRun = process.env.npm_lifecycle_event?.startsWith('ladle') ?? false

const config = defineConfig({
  plugins: isLadleRun
    ? [viteReact()]
    : [
        devtools(),
        nitro({ rollupConfig: { external: [/^@sentry\//] } }),
        tsconfigPaths({ projects: ['./tsconfig.json'] }),
        tanstackStart(),
        viteReact(),
      ],
})

export default config
