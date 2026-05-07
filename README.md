# News Aggregator Platform

A full-stack news aggregation platform that pulls articles from RSS feeds (and optionally NewsAPI), presents them in a personalised React frontend, and exposes server-rendered SEO pages via a JSP/Tomcat tier. Users can register, subscribe to sources, browse by category, bookmark articles, and share to social platforms — all secured with JWT authentication.

## Architecture

```
┌──────────────┐        ┌──────────────────────┐        ┌───────────┐
│   React SPA  │◄──────►│  Node/Express API    │◄──────►│  MongoDB  │
│  (Vite:3000) │  /api  │     (port 5000)      │        │           │
└──────────────┘        └──────────┬───────────┘        └───────────┘
                                   │
                          node-cron │ every 30 min
                                   ▼
                        ┌─────────────────────┐
                        │  RSS Feeds / NewsAPI │
                        └─────────────────────┘

┌──────────────────┐         GET /api/articles/:id
│  JSP/Tomcat SEO  │────────────────────────────────►  Node API
│   (port 8080)    │  renders Open Graph <meta> tags
└──────────────────┘
```

## Tech Stack

| Tier | Technologies |
|------|-------------|
| Frontend | React 18, React Router 6, Axios, Vite 5 |
| Backend | Node.js, Express 4, Mongoose 8, node-cron, rss-parser |
| Database | MongoDB 6+ |
| Security | JWT (access + refresh), bcryptjs, helmet, express-rate-limit, express-mongo-sanitize, CORS |
| SEO Tier | Jakarta Servlet 6, JSP, JSTL 3, Tomcat 10+, org.json |

## Features

- **Personalised feed** — articles filtered by user's subscribed sources/categories
- **Category tabs** — browse articles by category (technology, science, business, etc.)
- **Bookmarks** — save/remove articles; dedicated bookmarks page
- **Share to X / WhatsApp** — one-click social sharing links
- **Scheduled RSS fetching** — node-cron pulls all sources every 30 minutes
- **SHA-256 deduplication** — hash of `title|link` prevents duplicate articles
- **JWT authentication** — access token + httpOnly refresh cookie with silent refresh
- **bcrypt password hashing** — salt rounds = 10
- **Open Graph SEO pages** — JSP tier renders full `<meta>` tags for social crawlers
- **Security hardening** — helmet, rate limiting on auth routes, CORS with credentials, mongo-sanitize

## Prerequisites

| Requirement | Version | Notes |
|-------------|---------|-------|
| Node.js | 20+ | LTS recommended |
| MongoDB | 6+ | Community or Atlas |
| JDK | 17+ | Only for JSP tier |
| Maven | 3.8+ | Only for JSP tier |
| Apache Tomcat | 10+ | Only for JSP tier (Jakarta EE 9+) |

## Project Structure

```
news-aggregator/
├── backend/            # Express REST API + cron jobs
│   ├── scripts/        # seed.js — populates default RSS sources
│   └── src/
│       ├── routes/     # auth, articles, sources, bookmarks
│       ├── jobs/       # fetchJob.js (30-min cron)
│       ├── services/   # rss.service, newsapi.service, fetchAll
│       ├── models/     # User, Article, Source, Bookmark
│       └── middleware/ # auth, validation, error handler
├── frontend/           # React SPA (Vite)
│   └── src/
│       ├── pages/      # Feed, Login, Register, Bookmarks, Subscriptions
│       ├── components/ # Navbar, ArticleCard, CategoryTabs, etc.
│       └── api/        # Axios client with token refresh
├── jsp-seo/            # Server-rendered SEO pages
│   └── src/main/
│       ├── java/       # ArticleServlet
│       └── webapp/     # JSP views, web.xml
└── README.md           # ← you are here
```

## Quick Start

### TL;DR (copy-paste)

Open **three terminals** from the project root. Assumes Node 20+ and MongoDB 6+ are installed (see [Prerequisites](#prerequisites)).

```bash
# Terminal 1 — MongoDB (leave running)
brew services start mongodb-community          # macOS
# OR: mongod --dbpath /tmp/mongo-data          # any OS, foreground

# Terminal 2 — Backend (leave running)
cd backend && cp .env.example .env && npm install && npm run seed && npm run dev

# Terminal 3 — Frontend (leave running)
cd frontend && cp .env.example .env && npm install && npm run dev
```

Then open **http://localhost:3000** and register.

---

### Step-by-step (with expected output)

#### 1. Clone & enter the project

```bash
git clone <repo-url> news-aggregator
cd news-aggregator
```

#### 2. Start MongoDB

Pick whichever matches your OS:

```bash
# macOS — Homebrew (recommended, runs as a service in background)
brew services start mongodb-community

# Linux — systemd
sudo systemctl start mongod

# Any OS — run foreground in its own terminal
mkdir -p /tmp/mongo-data
mongod --dbpath /tmp/mongo-data
```

Verify MongoDB is listening:

```bash
mongosh --eval "db.runCommand({ping: 1})"
# Expected: { ok: 1 }
```

#### 3. Start the backend

In a **new terminal**:

```bash
cd backend
cp .env.example .env          # OPTIONAL: edit JWT_SECRET & JWT_REFRESH_SECRET
npm install                   # installs deps (~30s first time)
npm run seed                  # inserts 8 RSS sources into MongoDB
npm run dev                   # starts the API with nodemon
```

Expected output:

```
MongoDB connected: localhost
Server running on port 5000
[cron] fetch job scheduled (every 30 min)
[fetch] starting initial fetch…
[fetch] BBC News: +24 articles
[fetch] TechCrunch: +15 articles
...
```

Quick health check from another terminal:

```bash
curl http://localhost:5000/health
# Expected: {"status":"ok","timestamp":"..."}
```

#### 4. Start the frontend

In a **new terminal**:

```bash
cd frontend
cp .env.example .env          # defaults point to http://localhost:5000
npm install                   # installs deps (~30s first time)
npm run dev                   # starts Vite dev server with HMR
```

Expected output:

```
  VITE v5.x.x  ready in 420 ms
  ➜  Local:   http://localhost:3000/
  ➜  press h + enter to show help
```

#### 5. Use the app

Open **http://localhost:3000** in your browser and:

1. Click **Register**, create an account (password min 8 chars).
2. You're auto-logged-in and redirected to the feed.
3. Click category tabs (**All / General / Technology / Business / Sports**) to filter.
4. Click the 🔖 **bookmark** icon on any article, then visit **Bookmarks** to see it.
5. Click **Subscriptions** to pick which categories appear in *My Feed*.
6. Click the **X** or **WhatsApp** icons on an article to share.

> First load may show an empty feed for ~5 seconds — the cron job's initial fetch is running. Refresh and articles appear.

#### 6. (Optional) JSP SEO tier

Requires **JDK 17+**, **Maven 3.8+**, and **Tomcat 10+** (Jakarta EE 9+).

```bash
cd jsp-seo
mvn package                              # produces target/news-seo.war
cp target/news-seo.war $CATALINA_HOME/webapps/
$CATALINA_HOME/bin/catalina.sh run       # foreground, Ctrl+C to stop
```

Grab an article ID from the backend:

```bash
curl -s 'http://localhost:5000/api/articles?limit=1' | python3 -c "import sys,json;print(json.load(sys.stdin)['items'][0]['_id'])"
```

Then open: `http://localhost:8080/news-seo/article?id=<THAT_ID>` — you'll see an HTML page with full Open Graph `<meta>` tags. Use "View Source" to confirm.

---

### Verification checklist

After steps 1–5, verify each component is working:

- [ ] `curl http://localhost:5000/health` → `{"status":"ok"}`
- [ ] `curl http://localhost:5000/api/sources` → 8 sources returned
- [ ] `curl 'http://localhost:5000/api/articles?limit=3'` → `items` array populated (wait 10s after backend start)
- [ ] http://localhost:3000 loads with navbar + category tabs
- [ ] Register a test user → redirected to feed with articles
- [ ] Bookmark an article → it appears on `/bookmarks`

---

### Stopping everything

```bash
# Terminal 2 & 3: Ctrl+C stops backend and frontend

# Stop MongoDB
brew services stop mongodb-community      # macOS Homebrew
# OR kill the foreground mongod with Ctrl+C

# Stop Tomcat (if running)
$CATALINA_HOME/bin/catalina.sh stop
```

### Resetting the database

Start fresh (wipes all users, articles, bookmarks):

```bash
mongosh news-aggregator --eval "db.dropDatabase()"
cd backend && npm run seed               # re-populate sources
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `PORT` | `5000` | API server port |
| `MONGODB_URI` | `mongodb://localhost:27017/news-aggregator` | MongoDB connection string |
| `JWT_SECRET` | `your-jwt-secret-change-me` | Access token signing key |
| `JWT_REFRESH_SECRET` | `your-jwt-refresh-secret-change-me` | Refresh token signing key |
| `JWT_EXPIRES_IN` | `24h` | Access token TTL |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | Refresh token TTL |
| `NEWS_API_KEY` | `optional` | NewsAPI.org key (leave empty to skip) |
| `CLIENT_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |

### Frontend (`frontend/.env`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_API_URL` | `http://localhost:5000` | Backend API base URL |

### JSP Tier (system environment)

| Variable | Default | Purpose |
|----------|---------|---------|
| `BACKEND_API_URL` | `http://localhost:5000` | Node backend URL for servlet HTTP calls |

## API Endpoints

### Authentication (`/api/auth`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Create account (email + password) |
| POST | `/api/auth/login` | No | Login, returns access token + sets refresh cookie |
| POST | `/api/auth/refresh` | Cookie | Refresh access token via httpOnly cookie |
| POST | `/api/auth/logout` | No | Clears refresh cookie |
| GET | `/api/auth/me` | Yes | Get current user profile |

### Articles (`/api/articles`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/articles` | No | List articles (query: `category`, `page`, `limit`) |
| GET | `/api/articles/:id` | No | Get single article by ID |
| GET | `/api/articles/feed/personalized` | Yes | Articles from user's subscribed sources |

### Sources (`/api/sources`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/sources` | No | List all RSS sources |
| GET | `/api/sources/categories` | No | List available categories |
| POST | `/api/sources/subscribe` | Yes | Subscribe to a source |
| POST | `/api/sources/unsubscribe` | Yes | Unsubscribe from a source |

### Bookmarks (`/api/bookmarks`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/bookmarks` | Yes | List user's bookmarks |
| POST | `/api/bookmarks/:articleId` | Yes | Toggle bookmark on article |
| DELETE | `/api/bookmarks/:articleId` | Yes | Remove bookmark |

## Scheduled Jobs

The backend runs a **node-cron** job every 30 minutes (`*/30 * * * *`) plus an initial fetch 5 seconds after startup.

**Fetch cycle:**
1. Load all active `Source` documents from MongoDB
2. For each source, fetch its RSS feed (and optionally NewsAPI if `NEWS_API_KEY` is set)
3. For each article, compute `SHA-256(normalizedTitle + '|' + canonicalLink)`
4. If the hash already exists in the `Article` collection → skip (dedup)
5. Otherwise insert the new article with category, source reference, and publication date
6. Source failures are logged but do not halt the job — other sources continue processing

## Security

- **helmet** — sets secure HTTP headers (CSP, X-Frame-Options, etc.)
- **express-rate-limit** — rate limiting on `/api/auth/*` routes to prevent brute-force
- **CORS** — restricted to `CLIENT_ORIGIN` with `credentials: true`
- **express-mongo-sanitize** — strips `$` and `.` from user input to prevent NoSQL injection
- **httpOnly refresh cookie** — refresh token never accessible to JavaScript
- **bcryptjs** — passwords hashed with salt rounds = 10
- **JWT** — short-lived access tokens + long-lived refresh tokens

## NewsAPI (Optional)

Set `NEWS_API_KEY` in `backend/.env` to a valid [NewsAPI.org](https://newsapi.org/) key to supplement RSS feeds with additional articles. If left empty or set to `optional`, the NewsAPI service is skipped silently — RSS feeds still work independently.

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `MongoServerError: connect ECONNREFUSED` | MongoDB isn't running. Start it with `brew services start mongodb-community` or `mongod` |
| `EADDRINUSE: port 5000` | Another process is using port 5000. Kill it (`lsof -ti:5000 \| xargs kill`) or change `PORT` in `.env` |
| CORS errors in browser console | Ensure `CLIENT_ORIGIN` in backend `.env` matches your frontend URL exactly |
| Frontend shows blank page | Check that backend is running and `VITE_API_URL` is correct |
| JSP tier returns 500 | Verify `BACKEND_API_URL` points to running backend; ensure Tomcat 10+ (not 9) |
| `mvn package` fails | Requires JDK 17+. Check with `java -version` and `mvn -version` |
| No articles after startup | Wait 5–10 seconds for initial fetch, or check backend logs for RSS errors |

## License

MIT
