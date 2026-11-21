# Tarat's Garden 🌱

A personal digital garden built with Next.js 16 — featuring writings, projects, experiments, and an AI-powered knowledge base.

## ✨ Features

### Core Content

- **📝 Writings** - Blog posts, essays, and thoughts (paginated, chronological)
- **🚀 Projects** - Side projects and experiments (paginated, tag-filtered)
- **📚 Library** - Reading list with status and ratings
- **🎯 List 100** - Life goals and bucket list
- **💼 Resume** - Work experience and achievements

### Interactive Features

#### 🌐 Copresence
A shared WebSocket room turns other visitors’ cursor positions into soft heat spots on the page.

**Tech:** PartySocket, Canvas API, WebSockets

#### 🔮 Semantic Network (/network)
Interactive D3.js force-directed graph visualizing connections between projects, writings, and experience based on semantic similarity of embeddings.

**Features:**
- Cosine similarity-based connections
- Domain-specific coloring (projects, writings, experience)
- Draggable nodes
- Zoom/pan navigation
- Click nodes to navigate

**Tech:** D3.js, sentence-transformers embeddings

#### 🤖 Tarat AI (/tarat-ai)
RAG-powered AI assistant trained on all content. Ask questions about projects, writings, books, or work experience.

**How it works:**
1. Pre-generated embeddings for all content (projects, writings, books, list100, experience)
2. Client-side semantic search using `@xenova/transformers` (all-mpnet-base-v2)
3. Query classification to determine which domain to search
4. Top-K retrieval of relevant context
5. LLM generation (Groq API) with style-matched responses

**Features:**
- Fully client-side embedding search (no backend vector DB)
- Domain-aware routing (automatically picks projects/writings/books/experience/list100)
- Progressive model loading with status indicators
- Markdown-formatted responses

**Tech:** @xenova/transformers, Groq API, Python (sentence-transformers for embedding generation)

#### 🎵 Spotify Integration
Shows top track of the week on homepage using Spotify API.

**Tech:** spotify-web-api-node, Next.js Server Actions

#### ❤️ Like Button
Firebase-powered like button on writings (real-time counter, IP-based rate limiting).

**Tech:** Firebase Admin SDK, Firestore

### Technical Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** TailwindCSS 4 + Custom Prose
- **Fonts:** Geist Sans, Geist Mono, Canela (display)
- **Content:** Markdown + Gray Matter (frontmatter parsing)
- **Deployment:** Caddy on the VPS, with a capped Next.js service
- **Startup metrics:** PostHog
- **Real-time:** PartySocket client and a same-origin WebSocket cursor room
- **AI/ML:** @xenova/transformers, Groq API, sentence-transformers (Python)
- **Database:** Firebase (likes)
- **Visualization:** D3.js (network graph)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (for Next.js 16)
- Python 3.11+ (for embedding generation)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Install Python dependencies for embeddings (optional)
cd taratai
pip install -r requirements.txt
cd ..
```

### Environment Variables

Create a `.env.local` file:

```env
# Groq API (for Tarat AI)
GROQ_API_KEY=your_groq_api_key

# Public host for the cursor room
NEXT_PUBLIC_PARTYKIT_URL=https://www.tarat.space

# Spotify API
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
SPOTIFY_REFRESH_TOKEN=your_spotify_refresh_token


# Firebase (for like button)
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
```


### Development

```bash
# Start dev server (uses webpack for @xenova/transformers compatibility)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Note:** This project uses `--webpack` flag instead of Turbopack due to `@xenova/transformers` requiring specific webpack configurations for browser compatibility.

### Building for Production

```bash
npm run build
npm run start
```

## 📊 Generating Embeddings (for Tarat AI)

Embeddings are pre-generated for all content and stored as JSON files in `/public`.

```bash
cd taratai

# Generate embeddings (creates .pkl files)
python3 create_embeddings.py

# Convert to JSON for Next.js
python3 covert_to_json.py

# Outputs to /public/embeddings-{domain}.json
```

**Domains:** projects, writings, experience, list100, books

## 📁 Project Structure

```
copresence/
├── src/
│   ├── app/
│   │   ├── (with-nav)/          # Routes with navigation
│   │   │   ├── projects/         # Projects listing + detail pages
│   │   │   ├── writings/         # Writings listing + detail pages
│   │   │   ├── library/          # Book library
│   │   │   ├── list100/          # Life goals
│   │   │   ├── resume/           # Work experience
│   │   │   ├── tarat-ai/         # RAG AI assistant
│   │   │   └── easter-eggs/      # Fun stuff
│   │   ├── network/              # Semantic network viz (no nav)
│   │   ├── api/
│   │   │   ├── tarat-ai/         # RAG endpoint
│   │   │   ├── likes/            # Like button API
│   │   │   └── writings/         # Writings metadata
│   │   ├── page.tsx              # Homepage
│   │   └── layout.tsx            # Root layout
│   ├── components/
│   │   ├── Copresence.tsx        # Real-time cursor viz
│   │   ├── GardenMap.tsx         # Semantic network
│   │   ├── LikeButton.tsx        # Firebase-powered likes
│   │   ├── TopNav.tsx            # Navigation bar
│   │   └── InstagramEmbed.tsx    # Social embeds
│   ├── lib/
│   │   ├── projects.ts           # Project loader
│   │   └── writings.ts           # Writings loader
│   └── utils/
│       ├── firebase.ts           # Firebase client
│       ├── firebase-admin.ts     # Firebase admin
│       └── colorsAPI.tsx         # Theming
├── projects/                     # Project markdown files
├── writings/                     # Writing markdown files
├── public/
│   ├── embeddings-*.json         # Pre-generated embeddings
│   ├── garden-map.json           # Network graph data
│   └── assets/                   # Images
├── taratai/                      # Python scripts for embeddings
│   ├── create_embeddings.py      # Generate embeddings
│   ├── covert_to_json.py         # Convert pkl to JSON
│   └── requirements.txt          # Python deps
├── hosting/start.cjs             # Production WebSocket room and Next entry point
├── party-kit-server/             # Original PartyKit implementation
└── next.config.ts                # Next.js config (webpack setup)
```

## 🎨 Key Design Decisions

### Why Webpack instead of Turbopack?

`@xenova/transformers` requires specific webpack configurations (fallbacks, aliases) that Turbopack doesn't support yet in Next.js 16. The `--webpack` flag is added to all build scripts.

### Why Client-Side Embeddings?

Instead of using a vector database (Pinecone, Weaviate), embeddings are:
- Pre-generated during build time
- Served as static JSON
- Searched client-side using `@xenova/transformers`

**Benefits:**
- No backend infrastructure
- No API costs for embeddings
- Works offline after initial load
- Privacy-preserving (all searches happen locally)

**Tradeoffs:**
- Larger initial bundle (~5MB for embeddings JSON)
- Model loading time (~3-5s on first visit)
- Need to regenerate embeddings when content changes

### Markdown Processing

- Frontmatter parsed with `gray-matter`
- Rendered with custom MDX pipeline (rehype-pretty-code, remark-gfm)
- Syntax highlighting with Shiki

### Pagination Strategy

- **Writings:** All public entries are available in the server-rendered listing.
- **Projects:** All entries are server-rendered; tag filters provide optional client-side browsing.

## 🔧 Configuration

### Updating Content

1. Add/edit markdown files in `/projects` or `/writings`
2. Regenerate embeddings: `cd taratai && python3 create_embeddings.py && python3 covert_to_json.py`
3. Rebuild: `npm run build`

### Publishing for search

Use Markdown frontmatter `title` and `description` for the displayed content. Optional `seoTitle` and `seoDescription` provide a specific search title and summary without changing the visible heading. Keep `date` as the original publication date; set `updated` to the actual date of a substantial change (ISO `YYYY-MM-DD`). Optional `related` lists public content paths such as `/projects/smollms` or `/writings/Learning-GPU`. Writings with `hidden: true` are excluded from public listings and the sitemap.

After deploying, verify the live page and canonical URL, then review [the production sitemap](https://www.tarat.space/sitemap.xml). It contains public canonical pages, excludes query/filter URLs, and uses valid `updated` or publication dates when available. Submit this sitemap in Google Search Console and Bing Webmaster Tools for the verified site.

To notify participating search engines after deployment, run from this directory with Node.js 18+:

```bash
node scripts/submit-indexnow.mjs
```

The script checks the deployed public ownership key, validates production sitemap URLs, and sends one IndexNow request. HTTP 200 confirms submission acceptance; HTTP 202 means receipt with key validation pending. Neither confirms crawling, indexing, or ranking. The public key text file must remain deployed. See [IndexNow documentation](https://www.indexnow.org/documentation).

### Customizing AI Personality

Edit the style guide in `src/app/api/tarat-ai/route.ts`:

```typescript
const styleGuide = `
🧠 Style & Personality Guide
You are [Your Name]...
`;
```

### Adjusting Network Graph

Modify constants in `src/components/GardenMap.tsx`:

```typescript
const SIMILARITY_THRESHOLD = 0.35;  // Link threshold
const MAX_NEIGHBORS = 4;            // Max connections per node
```

## 📝 Writing Content

### Projects

Create `projects/my-project.md`:

```markdown
---
title: My Project
description: Short description
category: project
date: 2025-01-15
tags:
  - python
  - machine-learning
links:
  - type: github
    url: https://github.com/user/repo
  - type: link
    url: https://example.com
---

## Intro

Content here...
```

### Writings

Create `writings/my-post.md`:

```markdown
---
title: My Post
description: Short description
category: tech
date: 2025-01-15
---

Content here...
```

## 🚢 Deployment

The canonical site is https://www.tarat.space. Hostinger manages the apex A record and the www CNAME. Caddy handles HTTPS and redirects the apex to www.

Build off the VPS from the `copresence` directory with the garden environment configured:

```bash
npm ci
npm run build
node hosting/package.mjs
```

Install the resulting `.next/standalone` directory under `/srv/tarat-garden/releases/<release>`. Caddy needs read access to `public`, `.next/static`, and `static-html`. The dedicated `tarat-garden` service account needs read access to the release and write access to Next's ISR cache. Keep private runtime settings in the root-owned `/etc/tarat-garden/runtime.env` with mode 0600. Switch `/srv/tarat-garden/current` to the new release, then restart `tarat-garden.service`. Retain the previous release for rollback.

The templates are in `hosting/Caddyfile` and `hosting/tarat-garden.service`. Caddy serves immutable page HTML and assets from disk. The loopback service on port 3827 handles hourly page refreshes, client navigation and APIs. The same process serves the cursor room on loopback port 3829. Verify the homepage, one project and writing, the sitemap, and a read from the likes API after each deployment.

## 🤝 Contributing

This is a personal site, but feel free to:
- Report bugs
- Suggest features
- Fork for your own digital garden

## 📄 License

MIT License - See LICENSE file for details

---

**Built with 🌱 by Tarat**

[tarat.space](https://tarat.space) • [@tarat_211](https://x.com/tarat_211)
