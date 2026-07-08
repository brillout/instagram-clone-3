import { db } from './db.ts'
import { hashPassword } from './auth.ts'
import { writeSeedAvatar, writeSeedPoster } from './images.ts'

export const DEMO_PASSWORD = 'password123'

interface SeedPost {
  caption: string
  location?: string
  likesFrom?: string[]
  comments?: { by: string; text: string }[]
}

interface SeedUser {
  username: string
  fullName: string
  email: string
  bio: string
  website?: string
  follows: string[]
  posts: SeedPost[]
}

const USERS: SeedUser[] = [
  {
    username: 'emma.wilson',
    fullName: 'Emma Wilson',
    email: 'emma@example.com',
    bio: '🌍 Travel & sunsets\n📷 Chasing light around the world\nCurrently: Lisbon',
    website: 'emmawilson.co',
    follows: ['alex_rivera', 'sofia.designs', 'david.travels', 'nina.eats'],
    posts: [
      {
        caption: 'Golden hour never disappoints 🌅 There is something about the way the light hits the water at the end of the day.',
        location: 'Algarve, Portugal',
        likesFrom: ['alex_rivera', 'sofia.designs', 'marcus.fit', 'nina.eats', 'david.travels'],
        comments: [
          { by: 'sofia.designs', text: 'This is stunning 😍' },
          { by: 'david.travels', text: 'Adding this to my list!' },
        ],
      },
      {
        caption: 'Little streets, big adventures.',
        location: 'Lisbon, Portugal',
        likesFrom: ['nina.eats', 'lily.arts', 'theo.codes'],
        comments: [{ by: 'lily.arts', text: 'The colors here 🎨' }],
      },
      {
        caption: 'Morning coffee with a view ☕',
        location: 'Sintra',
        likesFrom: ['alex_rivera', 'marcus.fit'],
      },
    ],
  },
  {
    username: 'alex_rivera',
    fullName: 'Alex Rivera',
    email: 'alex@example.com',
    bio: 'Photographer 📸\nCapturing moments, one frame at a time.\nPrints available ↓',
    website: 'alexrivera.photo',
    follows: ['emma.wilson', 'lily.arts', 'sofia.designs'],
    posts: [
      {
        caption: 'Shadows and light. Shot on a 50mm, no edits.',
        location: 'Downtown',
        likesFrom: ['emma.wilson', 'lily.arts', 'sofia.designs', 'theo.codes', 'nina.eats', 'marcus.fit'],
        comments: [
          { by: 'lily.arts', text: 'Composition is perfect 🔥' },
          { by: 'emma.wilson', text: 'Teach me your ways!' },
        ],
      },
      {
        caption: 'Concrete jungle where dreams are made of.',
        likesFrom: ['emma.wilson', 'david.travels'],
        comments: [{ by: 'theo.codes', text: 'That framing 👌' }],
      },
    ],
  },
  {
    username: 'sofia.designs',
    fullName: 'Sofia Martinez',
    email: 'sofia@example.com',
    bio: '✷ Product designer\n✷ Making pixels behave\n✷ Coffee-driven',
    website: 'sofia.design',
    follows: ['emma.wilson', 'alex_rivera', 'theo.codes'],
    posts: [
      {
        caption: 'New brand exploration for a client. Loving these gradients lately.',
        likesFrom: ['emma.wilson', 'alex_rivera', 'theo.codes', 'lily.arts'],
        comments: [{ by: 'theo.codes', text: 'Would ship this 🚀' }],
      },
      {
        caption: 'Desk setup finally complete. Clean space, clear mind.',
        location: 'Home Studio',
        likesFrom: ['marcus.fit', 'nina.eats'],
      },
    ],
  },
  {
    username: 'marcus.fit',
    fullName: 'Marcus Chen',
    email: 'marcus@example.com',
    bio: '💪 Coach & lifter\nHelping you get 1% better every day.\nDM for coaching',
    follows: ['emma.wilson', 'nina.eats'],
    posts: [
      {
        caption: 'No shortcuts. Just show up. 🏋️ Day 214 of consistency.',
        location: 'The Gym',
        likesFrom: ['emma.wilson', 'nina.eats', 'david.travels'],
        comments: [{ by: 'nina.eats', text: 'Inspiring! 💪' }],
      },
    ],
  },
  {
    username: 'lily.arts',
    fullName: 'Lily Nguyen',
    email: 'lily@example.com',
    bio: '🎨 Illustrator & painter\nCommissions open\nMaking the world a little more colorful',
    website: 'lilymakes.art',
    follows: ['alex_rivera', 'sofia.designs', 'emma.wilson'],
    posts: [
      {
        caption: 'Latest piece — took about 20 hours. Swipe to see the details... (imagine a swipe 😄)',
        likesFrom: ['alex_rivera', 'sofia.designs', 'emma.wilson', 'theo.codes', 'nina.eats'],
        comments: [
          { by: 'sofia.designs', text: 'Absolutely gorgeous 🤩' },
          { by: 'alex_rivera', text: 'The detail!!' },
        ],
      },
      {
        caption: 'Studio days are the best days.',
        location: 'The Studio',
        likesFrom: ['emma.wilson'],
      },
    ],
  },
  {
    username: 'david.travels',
    fullName: 'David Kim',
    email: 'david@example.com',
    bio: '✈️ 34 countries and counting\nSolo travel tips & guides\nNext stop: Japan 🇯🇵',
    follows: ['emma.wilson', 'nina.eats', 'marcus.fit'],
    posts: [
      {
        caption: 'Mountains have a way of putting everything in perspective. 🏔️',
        location: 'Swiss Alps',
        likesFrom: ['emma.wilson', 'marcus.fit', 'nina.eats', 'lily.arts'],
        comments: [{ by: 'emma.wilson', text: 'Dream destination 😍' }],
      },
      {
        caption: 'Found this tiny ramen shop down an alley. Best meal of the trip.',
        location: 'Tokyo, Japan',
        likesFrom: ['nina.eats', 'marcus.fit'],
        comments: [{ by: 'nina.eats', text: 'I need the address 🍜' }],
      },
    ],
  },
  {
    username: 'nina.eats',
    fullName: 'Nina Patel',
    email: 'nina@example.com',
    bio: '🍜 Food is my love language\nHome cook · recipe developer\nEat well, live well',
    website: 'ninaeats.kitchen',
    follows: ['emma.wilson', 'david.travels', 'marcus.fit'],
    posts: [
      {
        caption: 'Sunday brunch done right 🥞 Recipe on my site — link in bio!',
        location: 'My Kitchen',
        likesFrom: ['emma.wilson', 'david.travels', 'marcus.fit', 'sofia.designs'],
        comments: [
          { by: 'marcus.fit', text: 'Macro-friendly? 😅' },
          { by: 'emma.wilson', text: 'Saving this!' },
        ],
      },
      {
        caption: 'Fresh pasta from scratch. Worth every minute.',
        likesFrom: ['david.travels', 'lily.arts'],
      },
    ],
  },
  {
    username: 'theo.codes',
    fullName: 'Theo Brooks',
    email: 'theo@example.com',
    bio: '</> Building things for the web\nOpen source enthusiast\nCoffee → code → repeat',
    website: 'theo.dev',
    follows: ['sofia.designs', 'alex_rivera'],
    posts: [
      {
        caption: 'Shipped a new side project this weekend. There is no better feeling than deploy → it works. 🚀',
        likesFrom: ['sofia.designs', 'alex_rivera', 'lily.arts'],
        comments: [{ by: 'sofia.designs', text: 'Congrats! 🎉' }],
      },
    ],
  },
]

/** Populates the database with demo content the first time the app runs. */
export function seedIfEmpty(): void {
  const count = (db.prepare('SELECT COUNT(*) n FROM users').get() as { n: number }).n
  if (count > 0) return

  const insertUser = db.prepare(
    `INSERT INTO users (username, full_name, email, password_hash, avatar_url, bio, website)
     VALUES (@username, @full_name, @email, @password_hash, @avatar_url, @bio, @website)`,
  )
  const insertPost = db.prepare(
    `INSERT INTO posts (user_id, image_url, caption, location, created_at)
     VALUES (@user_id, @image_url, @caption, @location, @created_at)`,
  )
  const insertLike = db.prepare(
    `INSERT OR IGNORE INTO likes (user_id, post_id, created_at) VALUES (?, ?, ?)`,
  )
  const insertComment = db.prepare(
    `INSERT INTO comments (post_id, user_id, text, created_at) VALUES (?, ?, ?, ?)`,
  )
  const insertFollow = db.prepare(
    `INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)`,
  )
  const passwordHash = hashPassword(DEMO_PASSWORD)
  const ids: Record<string, number> = {}

  // Timestamps count backwards from "now" so the feed has a natural order.
  const base = Date.parse('2026-07-07T18:00:00Z')
  let minuteOffset = 0
  const ts = (): string => {
    minuteOffset += 47 + (minuteOffset % 13) * 11
    return new Date(base - minuteOffset * 60_000).toISOString().replace('T', ' ').slice(0, 19)
  }

  const tx = db.transaction(() => {
    for (const u of USERS) {
      const info = insertUser.run({
        username: u.username,
        full_name: u.fullName,
        email: u.email,
        password_hash: passwordHash,
        avatar_url: writeSeedAvatar(u.username, u.fullName),
        bio: u.bio,
        website: u.website ?? '',
      })
      ids[u.username] = Number(info.lastInsertRowid)
    }

    for (const u of USERS) {
      for (const target of u.follows) {
        if (ids[target]) insertFollow.run(ids[u.username], ids[target])
      }
    }

    let postSeed = 0
    for (const u of USERS) {
      for (const p of u.posts) {
        const createdAt = ts()
        const info = insertPost.run({
          user_id: ids[u.username],
          image_url: writeSeedPoster(`${u.username}-${postSeed++}`),
          caption: p.caption,
          location: p.location ?? '',
          created_at: createdAt,
        })
        const postId = Number(info.lastInsertRowid)
        for (const liker of p.likesFrom ?? []) {
          if (ids[liker]) insertLike.run(ids[liker], postId, createdAt)
        }
        for (const c of p.comments ?? []) {
          if (ids[c.by]) insertComment.run(postId, ids[c.by], c.text, createdAt)
        }
      }
    }
  })
  tx()
  console.log(`[seed] created ${USERS.length} demo users with posts, likes and comments.`)
}
