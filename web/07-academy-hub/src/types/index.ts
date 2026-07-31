/**
 * AcademyHub Domain Types
 *
 * These types are derived from and extend the Prisma-generated types.
 * Prisma enums are re-exported for convenience so consumers don't need to
 * import from both `@prisma/client` and `@/types`.
 *
 * Naming convention:
 *  - `With*` suffix  → relation included (e.g. CourseWithMentor)
 *  - `Summary` suffix → aggregated/computed view
 *  - `Input` suffix  → data accepted by server actions / API routes
 *  - `Filters` suffix → query filter parameters
 */

import type {
  User as PrismaUser,
  Course as PrismaCourse,
  Lesson as PrismaLesson,
  Enrollment as PrismaEnrollment,
  LessonProgress as PrismaLessonProgress,
  Transaction as PrismaTransaction,
  PointLedger as PrismaPointLedger,
  Comment as PrismaComment,
  Certificate as PrismaCertificate,
} from "@prisma/client";

// ---------------------------------------------------------------------------
// Re-export Prisma Enums
// ---------------------------------------------------------------------------

export type {
  UserRole,
  CourseLevel,
  CourseStatus,
  LessonType,
  TransactionStatus,
  EnrollmentStatus,
  PointType,
} from "@prisma/client";

// ---------------------------------------------------------------------------
// Base Entity Aliases
// ---------------------------------------------------------------------------

export type User = PrismaUser;
export type Lesson = PrismaLesson;
export type Enrollment = PrismaEnrollment;
export type LessonProgress = PrismaLessonProgress;
export type Transaction = PrismaTransaction;
export type PointLedger = PrismaPointLedger;
export type Comment = PrismaComment;
export type Certificate = PrismaCertificate;

// ---------------------------------------------------------------------------
// Course Variants
// ---------------------------------------------------------------------------

/** Course with its mentor (User) record included */
export type CourseWithMentor = PrismaCourse & {
  mentor: Pick<PrismaUser, "id" | "name" | "image" | "email">;
};

/** Course with full details for the course detail / learn pages */
export type CourseWithDetails = PrismaCourse & {
  mentor: Pick<PrismaUser, "id" | "name" | "image" | "email">;
  lessons: PrismaLesson[];
  _count: {
    enrollments: number;
    lessons: number;
  };
};

/** Course card data — lightweight, suitable for listing pages */
export type CourseCard = Pick<
  PrismaCourse,
  | "id"
  | "slug"
  | "title"
  | "shortDesc"
  | "thumbnail"
  | "price"
  | "originalPrice"
  | "level"
  | "status"
  | "isFeatured"
  | "totalDuration"
  | "tags"
  | "mentorId"
> & {
  mentor: Pick<PrismaUser, "id" | "name" | "image">;
  _count: {
    enrollments: number;
    lessons: number;
  };
};

// ---------------------------------------------------------------------------
// Lesson Variants
// ---------------------------------------------------------------------------

/** Lesson enriched with the current user's progress record */
export type LessonWithProgress = PrismaLesson & {
  lessonProgress: PrismaLessonProgress[];
};

// ---------------------------------------------------------------------------
// Enrollment Variants
// ---------------------------------------------------------------------------

/** Enrollment with its associated course and progress data */
export type EnrollmentWithCourse = PrismaEnrollment & {
  course: CourseWithDetails;
  /** Computed on the server: lessons completed / total lessons */
  progressPercent: number;
  completedLessonCount: number;
};

// ---------------------------------------------------------------------------
// Transaction Variants
// ---------------------------------------------------------------------------

/** Transaction with basic course info for display in history pages */
export type TransactionWithCourse = PrismaTransaction & {
  course: Pick<PrismaCourse, "id" | "slug" | "title" | "thumbnail" | "level">;
};

// ---------------------------------------------------------------------------
// Points
// ---------------------------------------------------------------------------

/** Aggregated point balance for a user */
export interface PointSummary {
  totalEarned: number;
  totalRedeemed: number;
  balance: number;
  ledger: PrismaPointLedger[];
}

/**
 * Point discount tiers — maps points spent to discount percentage.
 * Defined here so cart logic and UI share the same source of truth.
 */
export interface PointDiscount {
  pointsRequired: number;
  discountPercent: number;
  label: string;
}

// ---------------------------------------------------------------------------
// Dashboard & Analytics
// ---------------------------------------------------------------------------

/** Statistics for the student dashboard */
export interface StudentDashboardStats {
  enrolledCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  totalPointsBalance: number;
  totalSpent: number;
  totalLessonsCompleted: number;
}

/** Statistics for the mentor dashboard */
export interface MentorDashboardStats {
  totalCourses: number;
  publishedCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageCompletionRate: number;
}

/** Statistics for the admin dashboard */
export interface AdminDashboardStats {
  totalUsers: number;
  totalStudents: number;
  totalMentors: number;
  totalCourses: number;
  totalRevenue: number;
  revenueThisMonth: number;
  newUsersThisMonth: number;
  activeEnrollments: number;
}

/** A single data point for charts / graphs */
export interface ChartDataPoint {
  label: string;
  value: number;
}

// ---------------------------------------------------------------------------
// API Response Wrappers
// ---------------------------------------------------------------------------

/**
 * Generic API response wrapper used by all server actions and API routes.
 * `success: false` always comes with an `error` message.
 * `success: true` always comes with `data`.
 */
export type ApiResponse<T = unknown> =
  | { success: true; data: T; message?: string }
  | { success: false; error: string; data?: never };

/**
 * Paginated list response with full pagination metadata.
 * Use `hasNextPage` and `hasPrevPage` for cursor-based UI controls.
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// ---------------------------------------------------------------------------
// Server Action Input Types
// ---------------------------------------------------------------------------

/** Input for the registerUser server action */
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

/** Input for the updateProfile server action */
export interface ProfileInput {
  name: string;
  image?: string;
}

/** Filter parameters for the getCourses server action */
export interface CourseFilters {
  search?: string;
  level?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured?: boolean;
  mentorId?: string;
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  pageSize?: number;
}

/** Input for the createCourse server action */
export interface CreateCourseInput {
  title: string;
  shortDesc: string;
  description: string;
  thumbnail?: string;
  price: number;
  originalPrice?: number;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  totalDuration: number;
  tags: string[];
}

/** Input for the updateCourse server action (all fields optional) */
export type UpdateCourseInput = Partial<CreateCourseInput> & {
  status?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isFeatured?: boolean;
};

// ---------------------------------------------------------------------------
// Quiz Types
// ---------------------------------------------------------------------------

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizResult {
  score: number;
  totalQuestions: number;
  passed: boolean;
  pointsAwarded: number;
  answers: number[];
  timeTakenSeconds: number;
}

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

export interface NavItem {
  label: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  children?: NavItem[];
}

// ---------------------------------------------------------------------------
// Activity Feed
// ---------------------------------------------------------------------------

export type ActivityType =
  | "enrollment"
  | "lesson_completed"
  | "course_completed"
  | "points_earned"
  | "points_redeemed"
  | "purchase"
  | "certificate_issued";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  description: string;
  createdAt: Date;
  user?: Pick<PrismaUser, "id" | "name" | "image">;
  metadata?: Record<string, unknown>;
}
