# Proyek 05: Express Blog API

RESTful API untuk platform blog, dibangun dengan Node.js + Express + TypeScript + Prisma + PostgreSQL. Mencakup autentikasi JWT, validasi Zod, role-based access control, dan error handling terpusat.

## Tech Stack

| Teknologi | Versi | Kegunaan |
|---|---|---|
| Node.js | 20+ | Runtime |
| Express | 4.x | HTTP framework |
| TypeScript | 5.x | Type safety |
| Prisma | 5.x | ORM + migrations |
| PostgreSQL | 15+ | Database |
| bcryptjs | - | Password hashing |
| jsonwebtoken | - | JWT auth |
| Zod | 3.x | Schema validation |
| helmet | - | Security headers |
| morgan | - | HTTP logging |
| express-rate-limit | - | Rate limiting |

## Cara Menjalankan

### Prasyarat
- Node.js 20+
- PostgreSQL 15+ berjalan secara lokal

### Setup

```bash
# 1. Masuk ke direktori
cd 05-express-api

# 2. Install dependencies
npm install

# 3. Salin dan isi environment variables
cp .env.example .env
# Edit DATABASE_URL dengan koneksi PostgreSQL Anda

# 4. Push schema ke database
npm run db:push

# 5. Isi data awal (opsional)
npm run db:seed

# 6. Jalankan development server
npm run dev
# Server berjalan di http://localhost:3000
```

### Kredensial Setelah Seed

```
Admin:  admin@blog.com / admin123
Author: john@blog.com  / author123
```

## Struktur Proyek

```
src/
├── index.ts              # Entry point + graceful shutdown
├── app.ts                # Express setup (middleware, routes)
├── config/
│   └── env.ts            # Environment variable validation
├── lib/
│   └── prisma.ts         # Prisma client singleton
├── middleware/
│   ├── auth.ts           # JWT verify + req.user injection
│   ├── errorHandler.ts   # Centralized error handler
│   ├── validate.ts       # Zod validation middleware
│   └── rateLimit.ts      # Rate limiting (general + auth)
├── routes/
│   ├── index.ts          # Combine all routes + health check
│   ├── auth.routes.ts    # /auth/* routes
│   ├── posts.routes.ts   # /posts/* + nested comments
│   └── users.routes.ts   # /users/me
├── controllers/          # HTTP layer (parse req, call service, format res)
├── services/             # Business logic layer
└── schemas/              # Zod schemas for request validation
```

## API Documentation

Base URL: `http://localhost:3000/api/v1`

Semua response mengikuti format:
```json
{
  "success": true,
  "data": { ... },
  "message": "..." // hanya untuk mutation
}
```

Error response:
```json
{
  "success": false,
  "error": {
    "message": "Deskripsi error",
    "code": "ERROR_CODE",
    "details": [] // hanya untuk validation errors
  }
}
```

---

### Auth

#### `POST /api/v1/auth/register`
Daftarkan akun baru.

**Body:**
```json
{
  "email": "user@example.com",
  "name": "Budi Santoso",
  "password": "password123"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "user": { "id": "...", "email": "...", "name": "...", "role": "AUTHOR" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

---

#### `POST /api/v1/auth/login`
Login dan dapatkan token.

**Body:**
```json
{
  "email": "john@blog.com",
  "password": "author123"
}
```

---

#### `POST /api/v1/auth/refresh`
Tukarkan refresh token dengan access token baru.

**Body:**
```json
{ "refreshToken": "eyJ..." }
```

---

#### `GET /api/v1/auth/me`
Dapatkan user yang sedang login. Requires: `Authorization: Bearer <token>`

---

### Posts

#### `GET /api/v1/posts`
List post dengan pagination dan filter.

**Query parameters:**
| Parameter | Type | Default | Keterangan |
|---|---|---|---|
| `page` | number | 1 | Halaman |
| `limit` | number | 10 | Item per halaman (max 100) |
| `search` | string | - | Cari berdasarkan judul/konten |
| `tag` | string | - | Filter berdasarkan nama tag |
| `published` | boolean | - | Filter status (admin only) |

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "title": "Getting Started with TypeScript",
      "slug": "getting-started-with-typescript",
      "excerpt": "...",
      "published": true,
      "createdAt": "2024-01-15T...",
      "author": { "id": "...", "name": "John Doe", "email": "..." },
      "tags": [{ "id": "...", "name": "TypeScript" }],
      "_count": { "comments": 2 }
    }
  ],
  "pagination": {
    "total": 42,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

#### `GET /api/v1/posts/:slug`
Dapatkan satu post beserta komentar.

---

#### `POST /api/v1/posts`
Buat post baru. **Auth required.**

**Body:**
```json
{
  "title": "Judul Post",
  "content": "Isi konten panjang...",
  "excerpt": "Ringkasan singkat (opsional)",
  "published": false,
  "tags": ["JavaScript", "TypeScript"]
}
```

Slug di-generate otomatis dari title. Jika ada duplikat, ditambah suffix `-2`, `-3`, dst.

---

#### `PUT /api/v1/posts/:id`
Update post. **Auth required. Hanya author atau ADMIN.**

---

#### `DELETE /api/v1/posts/:id`
Hapus post. **Auth required. Hanya author atau ADMIN.**

---

#### `PATCH /api/v1/posts/:id/publish`
Toggle status published/unpublished. **Auth required.**

---

### Comments

#### `GET /api/v1/posts/:id/comments`
Ambil semua komentar untuk sebuah post.

#### `POST /api/v1/posts/:id/comments`
Tambahkan komentar. **Auth required.** Post harus published.

**Body:**
```json
{ "content": "Artikel yang sangat membantu!" }
```

#### `DELETE /api/v1/posts/:id/comments/:commentId`
Hapus komentar. **Auth required. Hanya author komentar atau ADMIN.**

---

### Users

#### `GET /api/v1/users/me`
Profil lengkap user beserta jumlah post dan komentar.

#### `PUT /api/v1/users/me`
Update profil. Untuk ganti password, sertakan `currentPassword` dan `newPassword`.

---

## Konsep Kurikulum yang Didemonstrasikan

### Arsitektur Layered
- **Routes** — Hanya mendefinisikan endpoint dan middleware chain
- **Controllers** — Parse HTTP request, panggil service, format response
- **Services** — Business logic murni, tidak tahu soal HTTP
- **Prisma** — Data access layer

Pemisahan ini memudahkan testing dan maintainability.

### Autentikasi & Keamanan
- **JWT** dengan access token (15 menit) + refresh token (7 hari)
- **bcrypt** dengan 12 salt rounds untuk password hashing
- **Timing attack prevention** — `bcrypt.compare()` selalu dijalankan meski user tidak ada
- **Role-based access control** — `AUTHOR` dan `ADMIN` dengan izin berbeda
- **Helmet** — Set security headers (X-Content-Type-Options, X-Frame-Options, dll)
- **Rate limiting** — General (100 req/15 menit) + auth stricter (10 req/15 menit)

### Validasi dengan Zod
Semua input divalidasi sebelum masuk ke controller dengan schema Zod:
- Type coercion (string query params → number)
- Custom error messages dalam Bahasa Indonesia
- Transform (lowercase email, trim whitespace)

### Error Handling Terpusat
`errorHandler.ts` menangani semua jenis error:
- `AppError` — Error yang kita throw sendiri (409, 404, 403, dll)
- `ZodError` → HTTP 400 dengan field errors detail
- `Prisma P2002` → HTTP 409 (unique constraint)
- `Prisma P2025` → HTTP 404 (record not found)
- `TokenExpiredError` → HTTP 401
- Unhandled → HTTP 500

### Database
- **Prisma Schema** dengan relasi (User → Post → Comment, Post ↔ Tag)
- **Indexes** untuk query yang sering digunakan (slug, authorId, published)
- **Cascade deletes** — Hapus user menghapus semua post dan komentar
- **Prisma Client singleton** — Satu instance di seluruh aplikasi
- **Pagination** dengan `skip` + `take` + `count`
- **Upsert** untuk tag — buat jika belum ada, pakai yang ada jika sudah

### TypeScript di Backend
- Augmentasi `Express.Request` untuk `req.user`
- Generic request types: `Request<Params, Body, Query>`
- `as const` untuk immutable select objects
- Prisma generated types untuk type-safe queries

### Graceful Shutdown
`src/index.ts` menangani `SIGTERM` dan `SIGINT`:
1. Hentikan HTTP server (tidak terima koneksi baru)
2. Tunggu request yang sedang berjalan selesai
3. Disconnect Prisma
4. Exit

### Environment Configuration
`config/env.ts` memvalidasi semua env vars saat startup dengan fallback untuk development. App tidak akan start jika env kritis (`DATABASE_URL`) tidak ada.
