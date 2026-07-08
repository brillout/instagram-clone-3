import express from 'express'
import cookieParser from 'cookie-parser'
import { existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NextFunction, Request, Response } from 'express'
import { MulterError } from 'multer'

import { attachUser } from './auth.ts'
import authRoutes from './routes/auth.ts'
import postRoutes from './routes/posts.ts'
import userRoutes from './routes/users.ts'
import { seedIfEmpty, DEMO_PASSWORD } from './seed.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const UPLOADS_DIR = resolve(ROOT, 'uploads')
const DIST_DIR = resolve(ROOT, 'dist')
const PORT = Number(process.env.PORT) || 3001
const isProd = process.env.NODE_ENV === 'production'

seedIfEmpty()

const app = express()
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// Serve uploaded & seed images with a long cache lifetime.
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '7d',
    setHeaders: (res, path) => {
      if (path.endsWith('.svg')) res.setHeader('Content-Type', 'image/svg+xml')
    },
  }),
)

// Every API route may read the current user; auth is enforced per-route.
app.use('/api', attachUser)
app.use('/api/auth', authRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/users', userRoutes)
app.get('/api/health', (_req, res) => res.json({ ok: true, demoPassword: DEMO_PASSWORD }))

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }))

// Serve the built SPA in production; the Vite dev server handles it otherwise.
if (isProd && existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR))
  app.get('*', (_req, res) => res.sendFile(resolve(DIST_DIR, 'index.html')))
}

// Centralised error handler — turns thrown errors (incl. upload errors) into JSON.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof MulterError) {
    const msg =
      err.code === 'LIMIT_FILE_SIZE' ? 'That image is too large.' : `Upload error: ${err.message}`
    return res.status(400).json({ error: msg })
  }
  if (err instanceof Error) {
    return res.status(400).json({ error: err.message })
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong.' })
})

app.listen(PORT, () => {
  console.log(`\n  📷 Instagram clone API running at http://localhost:${PORT}`)
  if (!isProd) console.log(`     Vite dev server proxies here from http://localhost:5173\n`)
})
