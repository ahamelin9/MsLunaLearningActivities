import { fileURLToPath } from 'node:url'
import { existsSync, readdirSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
// the recording page's save, under `npm run dev` only (VOX-7)
import { takesServer } from './scripts/voice/takes-server.mjs'
// "Unlock all"'s password, under `npm run dev` only, as the Worker checks it live (OPS-17)
import { unlockServer } from './scripts/dev-unlock.mjs'

const src = fileURLToPath(new URL('./src', import.meta.url))

/**
 * Luna's clips stay out of the built site (OPS-18): the Worker serves them
 * from R2, since Workers Free takes 20,000 static files and the clips alone
 * passed it. Their manifest and review page stay. `npm run dev` still plays
 * them from public/.
 */
function leaveClipsOut(): Plugin {
  let outDir = 'dist'
  return {
    name: 'leave-clips-out',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const voices = join(outDir, 'voice')
      if (!existsSync(voices)) return
      for (const voice of readdirSync(voices, { withFileTypes: true })) {
        if (!voice.isDirectory()) continue
        const dir = join(voices, voice.name)
        for (const file of readdirSync(dir)) if (file.endsWith('.m4a')) rmSync(join(dir, file))
      }
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), takesServer(), unlockServer(), leaveClipsOut()],
  resolve: {
    // `@/utils/audio` from anywhere in TypeScript; stylesheets use loadPaths below
    alias: { '@': src }
  },
  build: {
    // the app, and the password page the Worker shows until a device signs in (OPS-14)
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        gate: fileURLToPath(new URL('./gate.html', import.meta.url))
      }
    }
  },
  css: {
    // every page, game and lesson styles itself with a CSS module (DES-18b)
    modules: { localsConvention: 'camelCaseOnly' },
    // `@use 'styles/mixins'` from any depth
    preprocessorOptions: { scss: { loadPaths: [src] } }
  }
})
