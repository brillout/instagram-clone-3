import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const UPLOADS_DIR = resolve(__dirname, '..', 'uploads')
const SEED_DIR = resolve(UPLOADS_DIR, 'seed')

/** Deterministic pseudo-random generator seeded by a string. */
function seededRandom(seed: string): () => number {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0
  let state = h >>> 0 || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    state >>>= 0
    return state / 0xffffffff
  }
}

const PALETTES = [
  ['#f97794', '#623aa2'],
  ['#43e97b', '#38f9d7'],
  ['#fa709a', '#fee140'],
  ['#4facfe', '#00f2fe'],
  ['#667eea', '#764ba2'],
  ['#f093fb', '#f5576c'],
  ['#30cfd0', '#330867'],
  ['#a8edea', '#fed6e3'],
  ['#ff9a9e', '#fecfef'],
  ['#ffecd2', '#fcb69f'],
  ['#5ee7df', '#b490ca'],
  ['#c471f5', '#fa71cd'],
  ['#48c6ef', '#6f86d6'],
  ['#feada6', '#f5efef'],
  ['#e0c3fc', '#8ec5fc'],
]

/** Builds a colourful abstract SVG poster, deterministic for a given seed. */
export function generatePosterSVG(seed: string, width = 1080, height = 1080): string {
  const rand = seededRandom(seed)
  const palette = PALETTES[Math.floor(rand() * PALETTES.length)]
  const [c1, c2] = rand() > 0.5 ? palette : [palette[1], palette[0]]
  const angle = Math.floor(rand() * 360)
  const shapes: string[] = []
  const shapeCount = 4 + Math.floor(rand() * 5)
  for (let i = 0; i < shapeCount; i++) {
    const cx = Math.floor(rand() * width)
    const cy = Math.floor(rand() * height)
    const r = Math.floor(40 + rand() * (width / 3))
    const opacity = (0.06 + rand() * 0.18).toFixed(2)
    const white = rand() > 0.5
    if (rand() > 0.45) {
      shapes.push(
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${white ? '#ffffff' : '#000000'}" opacity="${opacity}"/>`,
      )
    } else {
      const size = r
      const rot = Math.floor(rand() * 90)
      shapes.push(
        `<rect x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}" rx="${Math.floor(
          size / 6,
        )}" transform="rotate(${rot} ${cx} ${cy})" fill="${white ? '#ffffff' : '#000000'}" opacity="${opacity}"/>`,
      )
    }
  }
  const rad = (angle * Math.PI) / 180
  const x2 = (Math.cos(rad) * 0.5 + 0.5).toFixed(3)
  const y2 = (Math.sin(rad) * 0.5 + 0.5).toFixed(3)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="${x2}" y2="${y2}">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  ${shapes.join('\n  ')}
</svg>`
}

/** Circular gradient avatar showing the user's initials. */
export function generateAvatarSVG(seed: string, initials: string, size = 320): string {
  const rand = seededRandom(seed + 'avatar')
  const palette = PALETTES[Math.floor(rand() * PALETTES.length)]
  const [c1, c2] = palette
  const fontSize = Math.round(size * 0.4)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="a" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#a)"/>
  <text x="50%" y="50%" dy="0.35em" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-weight="600" font-size="${fontSize}">${initials.toUpperCase()}</text>
</svg>`
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2)
  return parts[0][0] + parts[parts.length - 1][0]
}

/** Writes a seed image to disk once and returns its public URL path. */
export function writeSeedPoster(seed: string): string {
  mkdirSync(SEED_DIR, { recursive: true })
  const hash = createHash('sha1').update(seed).digest('hex').slice(0, 16)
  const filename = `poster-${hash}.svg`
  const filepath = resolve(SEED_DIR, filename)
  if (!existsSync(filepath)) writeFileSync(filepath, generatePosterSVG(seed))
  return `/uploads/seed/${filename}`
}

export function writeSeedAvatar(username: string, fullName: string): string {
  mkdirSync(SEED_DIR, { recursive: true })
  const filename = `avatar-${username}.svg`
  const filepath = resolve(SEED_DIR, filename)
  if (!existsSync(filepath)) writeFileSync(filepath, generateAvatarSVG(username, initialsOf(fullName || username)))
  return `/uploads/seed/${filename}`
}
