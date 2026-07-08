import multer from 'multer'
import { mkdirSync } from 'node:fs'
import { extname, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomBytes } from 'node:crypto'

const __dirname = dirname(fileURLToPath(import.meta.url))
const POSTS_DIR = resolve(__dirname, '..', 'uploads', 'posts')
const AVATARS_DIR = resolve(__dirname, '..', 'uploads', 'avatars')
mkdirSync(POSTS_DIR, { recursive: true })
mkdirSync(AVATARS_DIR, { recursive: true })

const ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.avif'])

function makeStorage(dir: string) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (_req, file, cb) => {
      const ext = extname(file.originalname).toLowerCase() || '.jpg'
      cb(null, `${Date.now()}-${randomBytes(6).toString('hex')}${ext}`)
    },
  })
}

function imageFilter(_req: unknown, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  const ext = extname(file.originalname).toLowerCase()
  if (file.mimetype.startsWith('image/') && ALLOWED.has(ext)) cb(null, true)
  else cb(new Error('Only image files (jpg, png, gif, webp, avif, svg) are allowed.'))
}

export const uploadPost = multer({
  storage: makeStorage(POSTS_DIR),
  fileFilter: imageFilter,
  limits: { fileSize: 12 * 1024 * 1024 },
})

export const uploadAvatar = multer({
  storage: makeStorage(AVATARS_DIR),
  fileFilter: imageFilter,
  limits: { fileSize: 6 * 1024 * 1024 },
})
