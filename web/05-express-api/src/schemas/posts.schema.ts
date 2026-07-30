import { z } from "zod";

export const createPostSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: "Judul wajib diisi" })
      .min(3, "Judul minimal 3 karakter")
      .max(255, "Judul maksimal 255 karakter")
      .trim(),
    content: z
      .string({ required_error: "Konten wajib diisi" })
      .min(10, "Konten minimal 10 karakter"),
    excerpt: z
      .string()
      .max(500, "Excerpt maksimal 500 karakter")
      .trim()
      .optional(),
    published: z.boolean().default(false),
    tags: z
      .array(z.string().min(1).max(50))
      .max(10, "Maksimal 10 tag")
      .default([]),
  }),
});

export const updatePostSchema = z.object({
  params: z.object({
    id: z.string({ required_error: "Post ID wajib diisi" }),
  }),
  body: z.object({
    title: z
      .string()
      .min(3, "Judul minimal 3 karakter")
      .max(255)
      .trim()
      .optional(),
    content: z.string().min(10, "Konten minimal 10 karakter").optional(),
    excerpt: z.string().max(500).trim().optional(),
    published: z.boolean().optional(),
    tags: z.array(z.string().min(1).max(50)).max(10).optional(),
  }),
});

export const listPostsSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((v) => (v ? parseInt(v, 10) : 1))
      .pipe(z.number().int().min(1)),
    limit: z
      .string()
      .optional()
      .transform((v) => (v ? parseInt(v, 10) : 10))
      .pipe(z.number().int().min(1).max(100)),
    tag: z.string().optional(),
    search: z.string().optional(),
    published: z
      .string()
      .optional()
      .transform((v) =>
        v === "true" ? true : v === "false" ? false : undefined
      ),
  }),
});

export const createCommentSchema = z.object({
  params: z.object({
    id: z.string({ required_error: "Post ID wajib diisi" }),
  }),
  body: z.object({
    content: z
      .string({ required_error: "Konten komentar wajib diisi" })
      .min(1, "Komentar tidak boleh kosong")
      .max(2000, "Komentar maksimal 2000 karakter")
      .trim(),
  }),
});

export type CreatePostInput = z.infer<typeof createPostSchema>["body"];
export type UpdatePostInput = z.infer<typeof updatePostSchema>["body"];
export type ListPostsQuery = z.infer<typeof listPostsSchema>["query"];
export type CreateCommentInput = z.infer<typeof createCommentSchema>["body"];
