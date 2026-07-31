# AcademyHub

**A production-quality Learning Management System (LMS) capstone project built with Next.js 15, TypeScript, Prisma, and AI-powered features.**

AcademyHub demonstrates how to build a real-world Indonesian edtech platform — complete with multi-role authentication, Midtrans payment integration, a gamification points system, and AI-powered tutoring and quiz generation using Claude.

---

## Features

- Multi-role authentication (Student, Mentor, Admin) via NextAuth v5
- Credentials + Google OAuth sign-in
- Course catalog with search, filtering by level, and sorting
- Full course detail and lesson player pages
- Midtrans Snap payment gateway (Indonesian market)
- AI tutor chat powered by Claude 3.5 Haiku (streaming)
- AI quiz generator from lesson content
- Gamification: point rewards for completing lessons and quizzes
- Point redemption for checkout discounts (5%, 10%, 15%)
- Student progress tracking per lesson and course
- Certificate issuance on course completion
- Mentor dashboard for course and lesson management
- Admin panel for user, course, and transaction management
- Responsive design with Tailwind CSS

---

## Tech Stack

| | Technology |
|-|-----------|
| Framework | Next.js 15 (App Router, PPR) |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS 3 |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth v5 (JWT) |
| Payments | Midtrans Snap |
| AI | Vercel AI SDK + Anthropic Claude |
| State | Zustand 5 |
| Runtime | Node.js 20+ |
| Deployment | Vercel |

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/yourusername/academy-hub.git
cd academy-hub

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env.local
# Edit .env.local with your database URL, NextAuth secret, and API keys

# 4. Set up the database
npm run db:push
npm run db:seed

# 5. Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

**Quick login after seeding:**

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@academyhub.id | Admin123! |
| Mentor | mentor1@academyhub.id | Mentor123! |
| Student | student1@academyhub.id | Student123! |

See [docs/SETUP.md](docs/SETUP.md) for the full setup guide.

---

## Project Structure

```
academy-hub/
├── prisma/
│   ├── schema.prisma          # 10 models: User, Course, Lesson, Enrollment,
│   │                          #   LessonProgress, Transaction, PointLedger,
│   │                          #   Comment, Certificate, + NextAuth tables
│   └── seed.ts                # 8 users, 4 courses, 36 lessons, transactions
│
├── src/
│   ├── app/                   # Next.js App Router pages
│   ├── actions/               # Server Actions (auth, course, enrollment, points)
│   ├── lib/                   # Singletons: prisma, auth, midtrans, ai, utils
│   ├── components/            # Reusable UI components
│   ├── constants/             # Routes, point reward values
│   ├── store/                 # Zustand: cart with multi-course + point discount
│   ├── types/                 # Domain types + NextAuth augmentation
│   └── hooks/                 # Custom React hooks
│
└── docs/
    ├── ARCHITECTURE.md        # System design, data flow, auth and payment flows
    ├── API.md                 # Endpoint reference including webhook spec
    └── SETUP.md               # Step-by-step development setup
```

---

## Database Schema Overview

```
User (STUDENT | MENTOR | ADMIN)
  ├── Courses (as mentor)
  ├── Enrollments → Courses
  ├── LessonProgress → Lessons
  ├── Transactions → Courses
  ├── PointLedger (EARNED | REDEEMED)
  ├── Comments → Lessons
  └── Certificates → Courses

Course
  └── Lessons (VIDEO | ARTICLE | QUIZ)
```

---

## Key Implementation Highlights

### Prisma Singleton (hot-reload safe)

```typescript
// src/lib/prisma.ts
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ log: [...] });
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

### Role-Aware JWT

```typescript
// NextAuth jwt callback in src/lib/auth.ts
async jwt({ token, user }) {
  if (user) { token.id = user.id; token.role = user.role; }
  return token;
}
```

### Point Ledger (immutable audit trail)

Points are never stored as a column — the balance is always derived:
```
balance = SUM(EARNED entries) - SUM(REDEEMED entries)
```

### Multi-Course Cart with Discounts

```typescript
// src/store/cartStore.ts — Zustand with sessionStorage persistence
const { addCourse, applyPointDiscount, totalPrice } = useCartStore();
```

---

## Bootcamp Curriculum Connection

This project is the capstone for the **AI & Web Development Bootcamp** curriculum:

| Module | Topic |
|--------|-------|
| Module 1 | TypeScript fundamentals |
| Module 2 | Next.js 15 App Router |
| Module 3 | Database design with Prisma |
| Module 4 | Authentication with NextAuth v5 |
| Module 5 | UI with Tailwind CSS |
| Module 6 | Payment integration (Midtrans) |
| Module 7 | AI integration (Vercel AI SDK) |
| Module 8 | State management (Zustand) |
| Module 9 | Testing and quality assurance |
| Module 10 | Deployment and monitoring |

---

## Contributing

This project is a learning capstone. Contributions, bug reports, and suggestions are welcome.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes following conventional commits
4. Open a pull request with a description of what you changed and why

Please follow the existing code style (ESLint + Prettier configs are included).

---

## License

MIT License — free to use for learning and personal projects.

---

Built as part of the AcademyHub bootcamp capstone. Powered by Next.js, Prisma, and Claude AI.
