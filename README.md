# Instagram Clone

A full-stack **Instagram clone** built with React, TypeScript, Express and SQLite. It recreates the core Instagram experience — a photo feed, profiles, following, likes, comments, saves, stories, search, an explore grid and image uploads — with a pixel-faithful, fully responsive UI for both desktop and mobile.

![Feed](docs/screenshots/feed.png)

## Features

**Accounts & profiles**
- Sign up, log in and log out with secure sessions (JWT in an httpOnly cookie, bcrypt-hashed passwords)
- One-click demo login to explore instantly
- Profiles with avatar, bio, website, post grid and follower / following counts
- Edit your profile and upload a profile photo
- Followers / following lists

**Posts & the feed**
- A home feed of posts from people you follow (plus your own), with infinite scroll
- Create posts by uploading an image with a caption and location (drag-and-drop or file picker)
- Double-tap / tap to **like** (with the heart animation), **comment**, **save** and share-link
- Post detail view with the full comment thread
- Delete your own posts and moderate comments on them

**Discovery**
- **Explore** grid ranked by popularity, with hover stats
- **Search** users by name or username
- Suggested accounts to follow
- A stories bar

**Experience**
- Faithful Instagram layout: collapsible left sidebar, right-hand suggestions rail, and a mobile top bar + bottom tab navigation
- Optimistic UI updates, toasts, loading states and empty states throughout
- Self-hosted webfont and generated placeholder imagery, so it looks right **with no external network access**

<p align="center">
  <img src="docs/screenshots/post.png" width="49%" alt="Post detail" />
  <img src="docs/screenshots/profile.png" width="49%" alt="Profile" />
</p>

## Tech stack

| Layer     | Technology                                                        |
| --------- | ----------------------------------------------------------------- |
| Frontend  | React 18, TypeScript, Vite, React Router, Tailwind CSS            |
| Backend   | Node.js, Express, TypeScript (run with `tsx`)                     |
| Database  | SQLite via `better-sqlite3`                                       |
| Auth      | JWT (httpOnly cookie) + bcrypt                                    |
| Uploads   | `multer` (stored on disk, served statically)                     |

## Getting started

### Prerequisites

- Node.js 18+ (developed on Node 22)

### Install

```bash
npm install
```

### Development

Runs the API (port **3001**) and the Vite dev server (port **5173**) together. Vite proxies `/api` and `/uploads` to the backend.

```bash
npm run dev
```

Then open **http://localhost:5173**. On first run the database is seeded with demo users, posts, likes and comments.

### Production build

```bash
npm run build     # builds the client into dist/
npm start         # serves the API + built client on port 3001
```

Open **http://localhost:3001**.

### Other scripts

```bash
npm run typecheck   # type-check the client and server
```

## Demo accounts

The database is seeded with eight demo users. Log in with any of them, or click **“Log in with a demo account”**.

| Username        | Password      |
| --------------- | ------------- |
| `emma.wilson`   | `password123` |
| `alex_rivera`   | `password123` |
| `sofia.designs` | `password123` |
| `nina.eats`     | `password123` |
| `theo.codes`    | `password123` |

…and `marcus.fit`, `lily.arts`, `david.travels` (all `password123`). You can also create your own account from the sign-up page.

## Project structure

```
├── server/                # Express + SQLite backend
│   ├── index.ts           # App entry: middleware, static files, route mounting
│   ├── db.ts              # SQLite connection & schema
│   ├── auth.ts            # JWT / bcrypt helpers & auth middleware
│   ├── upload.ts          # multer image-upload configuration
│   ├── serialize.ts       # Shapes API responses for users / posts / comments
│   ├── images.ts          # Generates placeholder posters & avatars (SVG)
│   ├── seed.ts            # First-run demo data
│   └── routes/            # auth, posts, users
│
├── src/                   # React frontend
│   ├── main.tsx / App.tsx # Providers & routing
│   ├── api.ts             # Typed API client
│   ├── context/           # Auth, UI (modals) and Toast providers
│   ├── hooks/             # usePost, useInfinitePosts
│   ├── components/        # Layout, PostCard, PostModal, CreatePostModal, …
│   └── pages/             # Feed, Explore, Profile, EditProfile, Saved, Login, …
│
└── docs/screenshots/      # Images used in this README
```

## API overview

All API routes are under `/api` and, except for auth, require a valid session cookie.

| Method   | Endpoint                          | Description                     |
| -------- | --------------------------------- | ------------------------------- |
| `POST`   | `/api/auth/register` · `/login` · `/logout` | Account & session          |
| `GET`    | `/api/auth/me`                    | Current user                    |
| `GET`    | `/api/posts/feed` · `/explore`    | Feed & explore (paginated)      |
| `POST`   | `/api/posts`                      | Create a post (multipart image) |
| `GET`/`DELETE` | `/api/posts/:id`            | Read / delete a post            |
| `POST`/`DELETE` | `/api/posts/:id/like` · `/save` | Like / save toggles       |
| `POST`/`DELETE` | `/api/posts/:id/comments`  | Add / delete comments           |
| `GET`    | `/api/users/:username`            | Profile                         |
| `POST`/`DELETE` | `/api/users/:username/follow` | Follow / unfollow          |
| `GET`    | `/api/users/:username/followers` · `/following` | Relationship lists |
| `GET`    | `/api/users/suggestions` · `/search` · `/saved` | Discovery            |
| `PATCH`  | `/api/users/me`                   | Update profile                  |
| `POST`   | `/api/users/me/avatar`            | Upload avatar                   |

## Notes

- **Data** is stored in a local SQLite file at `data/app.db`, and uploaded images in `uploads/`. Both are git-ignored and created automatically. Delete the `data/` folder to reset and re-seed.
- Seed post images and default avatars are **generated as SVGs**, so the app has attractive content without any external image hosts.

---

Built as a demonstration project. Not affiliated with Instagram or Meta.
