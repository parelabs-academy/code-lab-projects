# AcademyHub — Development Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 18.x or 20.x | LTS recommended. Use [nvm](https://github.com/nvm-sh/nvm) to manage versions |
| npm / pnpm | Latest | pnpm is faster; both work |
| PostgreSQL | 14+ | Local install or Docker |
| Git | Any | For version control |

**Verify your setup:**
```bash
node --version    # should be v18.x or v20.x
npm --version     # or pnpm --version
psql --version    # PostgreSQL client
```

---

## Step 1 — Clone and Install

```bash
# Clone the repository
git clone https://github.com/yourusername/academy-hub.git
cd academy-hub

# Install dependencies
npm install
# or with pnpm (faster)
pnpm install
```

---

## Step 2 — PostgreSQL Database Setup

### Option A: Local PostgreSQL

```bash
# macOS (Homebrew)
brew install postgresql@16
brew services start postgresql@16

# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Create database and user
psql postgres -c "CREATE USER academy_user WITH PASSWORD 'your_password';"
psql postgres -c "CREATE DATABASE academy_hub OWNER academy_user;"
```

### Option B: Docker

```bash
docker run -d \
  --name academy-hub-db \
  -e POSTGRES_USER=academy_user \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=academy_hub \
  -p 5432:5432 \
  postgres:16-alpine
```

---

## Step 3 — Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.example .env.local
```

Open `.env.local` and set each variable:

### Database

```env
DATABASE_URL="postgresql://academy_user:your_password@localhost:5432/academy_hub"
```

### NextAuth

```env
# Generate with: openssl rand -base64 32
AUTH_SECRET="your-generated-secret-here"

# Development URL
AUTH_URL="http://localhost:3000"
```

To generate AUTH_SECRET:
```bash
openssl rand -base64 32
```

### Google OAuth (Optional)

Skip this if you only need credentials login.

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or select existing)
3. Enable the Google+ API
4. Go to Credentials > Create Credentials > OAuth 2.0 Client ID
5. Application type: Web application
6. Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`

```env
AUTH_GOOGLE_ID="your-client-id.apps.googleusercontent.com"
AUTH_GOOGLE_SECRET="your-client-secret"
```

### Midtrans (Payment Gateway)

1. Register at [Midtrans Dashboard](https://dashboard.sandbox.midtrans.com)
2. Go to Settings > Access Keys
3. Copy your Sandbox Server Key and Client Key

```env
MIDTRANS_SERVER_KEY="SB-Mid-server-xxxx"
MIDTRANS_CLIENT_KEY="SB-Mid-client-xxxx"
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="SB-Mid-client-xxxx"
MIDTRANS_IS_PRODUCTION=false
```

**Note:** `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` must start with `NEXT_PUBLIC_` to be available in the browser for loading the Snap.js script.

Configure the payment notification URL in Midtrans Dashboard:
- Settings > Configuration > Payment Notification URL
- For local development, use [ngrok](https://ngrok.com): `https://your-id.ngrok.io/api/webhooks/midtrans`

### AI Keys (Optional — choose one or both)

```env
# Anthropic (Claude) — primary AI provider
ANTHROPIC_API_KEY="sk-ant-..."

# OpenAI (GPT-4o-mini) — optional fallback
OPENAI_API_KEY="sk-..."
```

Get Anthropic API key: [console.anthropic.com](https://console.anthropic.com)
Get OpenAI API key: [platform.openai.com](https://platform.openai.com)

---

## Step 4 — Database Migration and Seeding

```bash
# Generate Prisma Client from schema
npm run db:generate

# Push schema to database (creates tables)
npm run db:push

# Alternatively, use migrations (recommended for teams)
npm run db:migrate

# Seed the database with demo data
npm run db:seed
```

If you need a clean slate:
```bash
# Drop all data and re-seed
npm run db:reset
```

---

## Step 5 — Start the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

### Optional: Prisma Studio (Database GUI)

```bash
npm run db:studio
```

Opens at [http://localhost:5555](http://localhost:5555) — a visual interface to browse and edit your database.

---

## Test Accounts

After running `npm run db:seed`, the following accounts are available:

| Role | Email | Password | Notes |
|------|-------|----------|-------|
| Admin | admin@academyhub.id | Admin123! | Full access to admin panel |
| Mentor | mentor1@academyhub.id | Mentor123! | Owns AI Bootcamp and Basic Komputer |
| Mentor | mentor2@academyhub.id | Mentor123! | Owns Python DS and WordPress courses |
| Student | student1@academyhub.id | Student123! | Enrolled in AI Bootcamp and Basic Komputer |
| Student | student2@academyhub.id | Student123! | Enrolled in Python DS and WordPress |
| Student | student3@academyhub.id | Student123! | Enrolled in all 4 courses |
| Student | student4@academyhub.id | Student123! | Pending payment for AI Bootcamp |
| Student | student5@academyhub.id | Student123! | Enrolled in Python DS and Basic Komputer |

---

## Useful Commands

```bash
# Development
npm run dev            # Start dev server with hot reload
npm run build          # Build for production
npm run start          # Start production server

# Code Quality
npm run lint           # ESLint check
npm run format         # Prettier format all files

# Database
npm run db:generate    # Regenerate Prisma Client after schema changes
npm run db:push        # Sync schema to DB (no migration file)
npm run db:migrate     # Create and apply migration
npm run db:seed        # Run seed script
npm run db:studio      # Open Prisma Studio GUI
npm run db:reset       # Drop DB + re-migrate + re-seed
```

---

## Common Issues

### "Cannot connect to database"

- Verify PostgreSQL is running: `pg_isready -h localhost`
- Check `DATABASE_URL` format: `postgresql://user:password@host:port/database`
- Ensure the database and user exist: `psql -l`

### "PrismaClientKnownRequestError: Table does not exist"

Run the migration first:
```bash
npm run db:push
```

### "Module not found: @prisma/client"

Regenerate the client:
```bash
npm run db:generate
```

### Midtrans "Invalid server key"

- Ensure you're using the correct Sandbox vs. Production key
- Check `MIDTRANS_IS_PRODUCTION` matches your key prefix (`SB-` for sandbox)

### AI features not working

- Verify `ANTHROPIC_API_KEY` is set and starts with `sk-ant-`
- Check your Anthropic account has credits
- The AI features gracefully degrade if no key is provided

---

## Production Deployment (Vercel)

1. Push your code to a GitHub repository
2. Import the project in [Vercel Dashboard](https://vercel.com/new)
3. Set all environment variables in Vercel Project Settings > Environment Variables
4. Change `AUTH_URL` to your production domain: `https://academyhub.id`
5. Set `MIDTRANS_IS_PRODUCTION=true` and use production Midtrans keys
6. Run `npm run db:migrate` against your production database before deploying

**Database hosting options for production:**
- [Neon](https://neon.tech) — serverless PostgreSQL (free tier available)
- [Supabase](https://supabase.com) — PostgreSQL with extras
- [Railway](https://railway.app) — simple managed PostgreSQL
- [Aiven](https://aiven.io) — enterprise-grade managed databases
