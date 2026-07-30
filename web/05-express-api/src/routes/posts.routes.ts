import { Router } from "express";
import * as postsController from "@/controllers/posts.controller";
import { authenticate } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import {
  createPostSchema,
  updatePostSchema,
  listPostsSchema,
  createCommentSchema,
} from "@/schemas/posts.schema";

const router = Router();

// ─── Posts ────────────────────────────────────────────────────────────────────

/**
 * GET /posts
 * List posts with pagination, filtering, and search.
 * Public — but unauthenticated users only see published posts.
 */
router.get(
  "/",
  validate({ query: listPostsSchema.shape.query }),
  postsController.listPosts
);

/**
 * GET /posts/:slug
 * Get a single post by slug with author and comments.
 */
router.get("/:slug", postsController.getPost);

/**
 * POST /posts
 * Create a new post. Requires authentication.
 */
router.post(
  "/",
  authenticate,
  validate({ body: createPostSchema.shape.body }),
  postsController.createPost
);

/**
 * PUT /posts/:id
 * Update a post. Author or ADMIN only.
 */
router.put(
  "/:id",
  authenticate,
  validate({ body: updatePostSchema.shape.body }),
  postsController.updatePost
);

/**
 * DELETE /posts/:id
 * Delete a post. Author or ADMIN only.
 */
router.delete("/:id", authenticate, postsController.deletePost);

/**
 * PATCH /posts/:id/publish
 * Toggle published status. Author or ADMIN only.
 */
router.patch("/:id/publish", authenticate, postsController.togglePublish);

// ─── Nested Comments ──────────────────────────────────────────────────────────

/**
 * GET /posts/:id/comments
 * List comments for a post.
 */
router.get("/:id/comments", postsController.listComments);

/**
 * POST /posts/:id/comments
 * Add a comment to a post. Requires authentication.
 */
router.post(
  "/:id/comments",
  authenticate,
  validate({ body: createCommentSchema.shape.body }),
  postsController.createComment
);

/**
 * DELETE /posts/:id/comments/:commentId
 * Delete a comment. Author of comment or ADMIN only.
 */
router.delete(
  "/:id/comments/:commentId",
  authenticate,
  postsController.deleteComment
);

export default router;
