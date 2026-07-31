# AcademyHub — API Reference

All API routes live under `/api/`. Most data mutations use **Server Actions** (not REST endpoints), but the following routes exist for webhooks, streaming AI, and Midtrans integration.

---

## Authentication

All protected endpoints require a valid NextAuth session cookie.
Include credentials in same-origin requests (`credentials: "include"`).

Unauthenticated requests to protected routes return:
```json
{ "error": "Unauthorized", "status": 401 }
```

---

## NextAuth Routes

### `GET/POST /api/auth/[...nextauth]`

Handled automatically by NextAuth. Do not call these directly.

| Route | Description |
|-------|-------------|
| `GET /api/auth/session` | Returns the current session object |
| `POST /api/auth/signin/credentials` | Sign in with email/password |
| `GET /api/auth/signin/google` | Initiate Google OAuth |
| `GET /api/auth/callback/google` | Google OAuth callback |
| `POST /api/auth/signout` | Sign out and clear session cookie |

---

## AI Endpoints

### `POST /api/ai/tutor`

Streams an AI tutor response for the in-lesson chat interface.

**Auth required:** Yes (any role)

**Request Body:**
```json
{
  "messages": [
    { "role": "user", "content": "Apa itu Server Components?" },
    { "role": "assistant", "content": "Server Components adalah..." }
  ],
  "courseSlug": "ai-web-development-bootcamp"
}
```

**Response:** `text/event-stream` (Server-Sent Events)

Each chunk is a token from Claude's response. Use the Vercel AI SDK's `useChat()` hook on the client to consume the stream.

**Errors:**
- `400 Bad Request` — missing `messages` or `courseSlug`
- `401 Unauthorized` — no active session
- `429 Too Many Requests` — rate limit exceeded (implement per-user rate limiting)
- `500 Internal Server Error` — AI provider error

---

### `POST /api/ai/quiz`

Generates 5 multiple-choice questions from lesson content.

**Auth required:** Yes (any enrolled student)

**Request Body:**
```json
{
  "lessonId": "cm1abc123",
  "courseId": "cm1def456"
}
```

**Response:**
```json
{
  "questions": [
    {
      "id": "q1",
      "question": "Apa fungsi utama Server Components?",
      "options": [
        "Render di browser saja",
        "Render di server, mengurangi JavaScript di client",
        "Menggantikan API routes",
        "Hanya untuk styling"
      ],
      "correctIndex": 1,
      "explanation": "Server Components di-render di server sehingga tidak menambah bundle JavaScript di client."
    }
  ]
}
```

**Errors:**
- `400 Bad Request` — missing `lessonId` or `courseId`
- `403 Forbidden` — user not enrolled in the course
- `404 Not Found` — lesson not found
- `500 Internal Server Error` — AI generation failed

---

## Payment Endpoints

### `POST /api/checkout`

Creates a Midtrans Snap transaction for a course purchase.

**Auth required:** Yes (STUDENT role)

**Request Body:**
```json
{
  "courseId": "cm1abc123",
  "pointsToRedeem": 100
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `courseId` | string | Yes | The course to purchase |
| `pointsToRedeem` | 0 \| 100 \| 200 \| 300 | No | Points to apply as discount |

**Response:**
```json
{
  "snapToken": "abc123...",
  "redirectUrl": "https://app.sandbox.midtrans.com/snap/...",
  "orderId": "AH-XYZ123-1731234567890",
  "amount": 2700000
}
```

**Errors:**
- `400 Bad Request` — invalid courseId or already enrolled
- `402 Payment Required` — insufficient points balance
- `404 Not Found` — course not found or not published
- `500 Internal Server Error` — Midtrans API error

---

### `POST /api/webhooks/midtrans`

Receives payment status notifications from Midtrans.

**Auth required:** No (but signature verification is mandatory)

**This endpoint is called by Midtrans servers, not by the client.**

Configure in Midtrans dashboard:
- Sandbox: `https://your-ngrok-url.ngrok.io/api/webhooks/midtrans`
- Production: `https://academyhub.id/api/webhooks/midtrans`

**Request Body (from Midtrans):**
```json
{
  "transaction_time": "2024-11-01 10:30:00",
  "transaction_status": "settlement",
  "transaction_id": "midtrans-txn-id",
  "status_message": "midtrans payment notification",
  "status_code": "200",
  "signature_key": "sha512hash...",
  "payment_type": "credit_card",
  "order_id": "AH-XYZ123-1731234567890",
  "merchant_id": "G12345",
  "gross_amount": "3000000.00",
  "fraud_status": "accept",
  "currency": "IDR"
}
```

**Processing Logic:**

1. Verify `signature_key` = SHA512(`order_id` + `status_code` + `gross_amount` + `serverKey`)
2. If verification fails → return `400` (prevents spoofing)
3. Map `transaction_status` to internal `TransactionStatus`:
   - `capture` / `settlement` → `SUCCESS`
   - `pending` → `PENDING`
   - `deny` / `cancel` / `failure` → `FAILED`
   - `expire` → `EXPIRED`
   - `refund` → `REFUNDED`
4. Update `Transaction` record in DB
5. If `SUCCESS`: create `Enrollment`, award `FIRST_ENROLLMENT` or standard points
6. Return `200 OK`

**Response:**
```json
{ "message": "OK" }
```

---

## Course Data (via Server Actions)

Server Actions are called directly from React Server/Client Components using the `action` attribute or programmatic invocation. They are not REST endpoints but are documented here for clarity.

### `getCourses(filters)`

Returns a paginated list of published courses.

**Parameters:**
```typescript
{
  search?: string;
  level?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "popular";
  page?: number;       // default: 1
  pageSize?: number;   // default: 12
  isFeatured?: boolean;
  mentorId?: string;
}
```

**Returns:** `PaginatedResponse<CourseCard>`

---

### `getCourseBySlug(slug)`

Returns a single course with all lessons and mentor info.

**Returns:** `CourseWithDetails | null`

---

### `registerUser(data)`

Creates a new STUDENT account.

**Parameters:** `{ name: string; email: string; password: string }`

**Returns:** `ApiResponse<{ id: string; email: string }>`

---

### `getUserEnrollments(userId?)`

Returns all enrollments for the current (or specified) user with progress.

**Returns:** `EnrollmentWithCourse[]`

---

### `getUserPoints(userId?)`

Returns the user's point summary.

**Returns:** `PointSummary`

---

## Error Response Format

All API routes return errors in this format:

```json
{
  "error": "Human-readable error message",
  "code": "MACHINE_READABLE_CODE"
}
```

Common error codes:

| Code | Meaning |
|------|---------|
| `UNAUTHORIZED` | No valid session |
| `FORBIDDEN` | Insufficient role/permissions |
| `NOT_FOUND` | Resource does not exist |
| `VALIDATION_ERROR` | Invalid request body |
| `ALREADY_EXISTS` | Duplicate resource (e.g., already enrolled) |
| `INSUFFICIENT_POINTS` | Not enough points to redeem |
| `PAYMENT_FAILED` | Midtrans transaction creation failed |
| `SIGNATURE_INVALID` | Webhook signature mismatch |
