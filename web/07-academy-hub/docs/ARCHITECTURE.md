# AcademyHub — Architecture Documentation

## Overview

AcademyHub is a production-quality Learning Management System (LMS) built as a capstone project for a web development bootcamp. It demonstrates real-world patterns for authentication, payment processing, AI integration, and gamification.

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Next.js 15 (App Router) | Full-stack React framework with RSC and Server Actions |
| Language | TypeScript 5 (strict) | Type safety across the entire codebase |
| Styling | Tailwind CSS 3 | Utility-first CSS; no runtime overhead |
| Database | PostgreSQL | Relational data for structured LMS data |
| ORM | Prisma 5 | Type-safe DB access, migrations, seeding |
| Auth | NextAuth v5 (Beta) | Credentials + Google OAuth, JWT sessions |
| Payments | Midtrans (Snap) | Indonesian payment gateway |
| AI | Vercel AI SDK + Claude | Quiz generation and AI tutoring |
| State | Zustand 5 | Lightweight client-side state (cart) |
| Deployment | Vercel | Zero-config deployment with edge functions |

---

## Folder Structure

```
academy-hub/
├── prisma/
│   ├── schema.prisma          # Database schema (all models and enums)
│   └── seed.ts                # Demo data for development
│
├── src/
│   ├── app/                   # Next.js App Router pages and layouts
│   │   ├── (auth)/            # Login / Register pages (route group)
│   │   ├── (public)/          # Homepage, course listing (unauthenticated)
│   │   ├── dashboard/         # Student dashboard (protected)
│   │   ├── mentor/            # Mentor dashboard (protected, role-gated)
│   │   ├── admin/             # Admin panel (protected, role-gated)
│   │   ├── learn/             # In-lesson learning interface (protected)
│   │   ├── checkout/          # Payment flow (protected)
│   │   └── api/               # API Route Handlers (webhooks, AI streaming)
│   │
│   ├── components/            # Reusable UI components
│   │   ├── ui/                # Primitive components (Button, Card, Input…)
│   │   ├── course/            # Course-specific components
│   │   ├── lesson/            # Lesson player, progress tracker
│   │   ├── layout/            # Navbar, Sidebar, Footer
│   │   └── shared/            # Cross-concern (AITutor, PointsBadge…)
│   │
│   ├── actions/               # Next.js Server Actions
│   │   ├── auth.ts            # Register, profile update, password change
│   │   ├── course.ts          # CRUD with role-based access
│   │   ├── enrollment.ts      # Enrollment check and creation
│   │   └── points.ts          # Award and redeem points
│   │
│   ├── lib/                   # Core singletons and utilities
│   │   ├── prisma.ts          # PrismaClient singleton (hot-reload safe)
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── midtrans.ts        # Payment gateway client
│   │   ├── ai.ts              # Vercel AI SDK wrappers
│   │   └── utils.ts           # Pure utility functions
│   │
│   ├── constants/             # Application-wide constants
│   │   ├── points.ts          # Point reward values and redemption tiers
│   │   └── routes.ts          # Centralised route strings
│   │
│   ├── store/                 # Zustand client state stores
│   │   └── cartStore.ts       # Multi-course cart with point discounts
│   │
│   ├── types/                 # TypeScript type definitions
│   │   ├── index.ts           # Domain types derived from Prisma
│   │   └── next-auth.d.ts     # Session/JWT augmentation
│   │
│   └── hooks/                 # Custom React hooks
│       ├── useEnrollment.ts   # Enrollment status + progress
│       └── usePoints.ts       # Point balance with optimistic updates
│
├── docs/                      # Project documentation
│   ├── ARCHITECTURE.md        # This file
│   ├── API.md                 # API endpoint reference
│   └── SETUP.md               # Development setup guide
│
└── public/                    # Static assets
```

---

## Data Flow

### Server-Side Rendering (Default)

```
Browser Request
     │
     ▼
Next.js Middleware        ← checks auth, redirects if unauthenticated
     │
     ▼
Page Component (RSC)      ← async, runs on server
     │
     ├── Server Action / Direct Prisma call
     │        │
     │        ▼
     │   PostgreSQL ──► PrismaClient ──► Typed result
     │
     ▼
Rendered HTML             ← streamed to browser (PPR)
     │
     ▼
Client Hydration          ← only interactive islands hydrate
```

### Client Mutations (Server Actions)

```
User Interaction (form submit / button click)
     │
     ▼
Client Component calls Server Action
     │
     ▼
Server Action runs on server
     ├── Validates input
     ├── Checks auth (via auth())
     ├── Runs Prisma mutation
     └── Calls revalidatePath() to refresh cached data
     │
     ▼
Updated UI re-renders (seamless, no full page reload)
```

---

## Authentication Flow

```
1. User visits /login
2. Submits email + password
3. NextAuth Credentials.authorize() called:
   a. Prisma query: find user by email
   b. bcrypt.compare(inputPassword, storedHash)
   c. Check isActive flag
   d. Return { id, email, name, image, role } or null
4. On success: JWT created with { id, role, email, name, image }
5. JWT stored in HttpOnly cookie (auth-token)
6. Subsequent requests: middleware decodes JWT, injects to headers
7. Server Components: call auth() to get typed Session
8. Role check: session.user.role === "ADMIN" | "MENTOR" | "STUDENT"
```

### Google OAuth Flow

```
1. User clicks "Login with Google"
2. NextAuth redirects to Google consent screen
3. Google returns code to /api/auth/callback/google
4. NextAuth exchanges code for tokens, fetches profile
5. PrismaAdapter:
   a. Finds existing user by email (allowDangerousEmailAccountLinking: true)
   b. Creates Account record linking to User
   c. If new user, creates User with role: STUDENT
6. JWT created with role fetched from DB
```

---

## Payment Flow (Midtrans Snap)

```
1. Student clicks "Beli Kursus"
2. cartStore validates items and applied discount
3. POST /api/checkout:
   a. auth() verifies user
   b. Checks course is not already purchased
   c. Creates Transaction record (status: PENDING)
   d. Calls snap.createTransaction({ order_id, amount, ... })
   e. Returns { snapToken, redirectUrl }
4. Client opens Midtrans Snap popup (window.snap.pay(token))
5. Student completes payment
6. Midtrans sends webhook to /api/webhooks/midtrans:
   a. verifyMidtransSignature() prevents spoofing
   b. Maps transaction_status to internal TransactionStatus
   c. Updates Transaction record
   d. On SUCCESS: calls createEnrollment(), awardPoints()
7. Student is redirected to /checkout/success
```

---

## Points System

| Event | Points |
|-------|--------|
| First enrollment | +50 |
| Lesson completed | +10 |
| Quiz passed | +25 |
| Course completed | +100 |
| Profile completed | +20 |

### Redemption Tiers

| Points Required | Discount |
|----------------|----------|
| 100 points | 5% off |
| 200 points | 10% off |
| 300 points | 15% off |

Points are stored in the `point_ledger` table as immutable entries (EARNED / REDEEMED).
The current balance is always computed as `SUM(EARNED) - SUM(REDEEMED)` — never stored as a column.
This preserves full audit history and prevents balance manipulation.

---

## AI Integration

### Quiz Generator

```
Lesson content (markdown text)
     │
     ▼
generateQuiz(content, title) in src/lib/ai.ts
     │
     ▼
Claude 3.5 Haiku (via Vercel AI SDK)
  - Prompt: "Create 5 multiple-choice questions in Bahasa Indonesia..."
  - Temperature: 0.7 (creative but structured)
  - Response: JSON array of QuizQuestion objects
     │
     ▼
JSON.parse() + validation
     │
     ▼
Quiz rendered in lesson UI
     │
     ▼
On pass (≥60%): awardPoints(userId, "QUIZ_PASSED")
```

### AI Tutor (Streaming)

```
Student types question in chat UI
     │
     ▼
POST /api/ai/tutor
  - Body: { messages: ChatMessage[], courseSlug: string }
     │
     ▼
streamAiTutor(messages, courseContext) in src/lib/ai.ts
     │
     ▼
Claude 3.5 Haiku streams response tokens
     │
     ▼
Response piped via StreamingTextResponse
     │
     ▼
useChat() hook (Vercel AI SDK) renders tokens as they arrive
```

---

## Role-Based Access Control

| Route Prefix | Required Role | Middleware Action |
|-------------|--------------|-------------------|
| /dashboard/* | STUDENT, MENTOR, ADMIN | Redirect to /login if no session |
| /mentor/* | MENTOR, ADMIN | Redirect to /dashboard if wrong role |
| /admin/* | ADMIN | Redirect to /dashboard if wrong role |
| /learn/* | STUDENT (enrolled) | Check enrollment + redirect |
| /checkout/* | Any authenticated | Redirect to /login if no session |

Role checks in middleware use the JWT claim (no DB query) for performance.
Fine-grained checks in Server Actions re-fetch from DB to catch role changes.
