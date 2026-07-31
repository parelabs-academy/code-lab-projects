/**
 * Application Route Constants
 *
 * Centralises all route strings to eliminate magic strings scattered across
 * the codebase. Functions are used for dynamic segments to provide
 * type-safe route generation.
 *
 * Usage:
 *   import { ROUTES } from "@/constants/routes";
 *   <Link href={ROUTES.COURSE(course.slug)}>View Course</Link>
 */

export const ROUTES = {
  // ---------------------------------------------------------------------------
  // Public Routes
  // ---------------------------------------------------------------------------

  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  COURSES: "/courses",

  /** Course detail/landing page */
  COURSE: (slug: string) => `/courses/${slug}`,

  // ---------------------------------------------------------------------------
  // Student (Authenticated)
  // ---------------------------------------------------------------------------

  STUDENT: {
    DASHBOARD: "/dashboard",
    MY_COURSES: "/dashboard/my-courses",
    POINTS: "/dashboard/points",
    TRANSACTIONS: "/dashboard/transactions",
    PROFILE: "/dashboard/profile",
    CERTIFICATES: "/dashboard/certificates",

    /**
     * In-lesson learning page.
     * @param courseSlug - The course's URL slug
     * @param lessonSlug - The lesson's URL slug
     */
    LEARN: (courseSlug: string, lessonSlug: string) => `/learn/${courseSlug}/${lessonSlug}`,

    /** Checkout page — optionally pre-selected with a course */
    CHECKOUT: "/checkout",
    CHECKOUT_SUCCESS: "/checkout/success",
  },

  // ---------------------------------------------------------------------------
  // Mentor
  // ---------------------------------------------------------------------------

  MENTOR: {
    DASHBOARD: "/mentor",
    COURSES: "/mentor/courses",
    CREATE_COURSE: "/mentor/courses/create",

    /** Edit course page for a specific course ID */
    EDIT_COURSE: (id: string) => `/mentor/courses/${id}/edit`,

    /** Manage lessons for a specific course */
    MANAGE_LESSONS: (id: string) => `/mentor/courses/${id}/lessons`,

    /** Analytics for a specific course */
    COURSE_ANALYTICS: (id: string) => `/mentor/courses/${id}/analytics`,
  },

  // ---------------------------------------------------------------------------
  // Admin
  // ---------------------------------------------------------------------------

  ADMIN: {
    DASHBOARD: "/admin",
    USERS: "/admin/users",
    TRANSACTIONS: "/admin/transactions",
    ANALYTICS: "/admin/analytics",
    COURSES: "/admin/courses",

    /** Edit a specific user's details */
    EDIT_USER: (id: string) => `/admin/users/${id}`,
  },

  // ---------------------------------------------------------------------------
  // API Routes (internal — used in server actions / fetch calls)
  // ---------------------------------------------------------------------------

  API: {
    AUTH: "/api/auth",
    MIDTRANS_WEBHOOK: "/api/webhooks/midtrans",
    AI_TUTOR: "/api/ai/tutor",
    AI_QUIZ: "/api/ai/quiz",
  },
} as const;

// ---------------------------------------------------------------------------
// Role-based default redirect paths
// ---------------------------------------------------------------------------

/**
 * After sign-in, redirect users to their role-specific dashboard.
 * Used in middleware and auth callbacks.
 */
export const ROLE_REDIRECT: Record<string, string> = {
  ADMIN: ROUTES.ADMIN.DASHBOARD,
  MENTOR: ROUTES.MENTOR.DASHBOARD,
  STUDENT: ROUTES.STUDENT.DASHBOARD,
};

/**
 * Routes that require authentication.
 * The middleware checks all paths starting with these prefixes.
 */
export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/learn",
  "/checkout",
  "/mentor",
  "/admin",
] as const;

/**
 * Routes only accessible to authenticated users who are NOT yet logged in.
 * Redirects to dashboard if already authenticated.
 */
export const AUTH_ONLY_ROUTES = [ROUTES.LOGIN, ROUTES.REGISTER] as const;
