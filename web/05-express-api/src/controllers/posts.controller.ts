import type { Request, Response, NextFunction } from "express";
import * as postsService from "@/services/posts.service";
import * as commentsService from "@/services/comments.service";
import type {
  CreatePostInput,
  UpdatePostInput,
  ListPostsQuery,
  CreateCommentInput,
} from "@/schemas/posts.schema";
import { AppError } from "@/middleware/errorHandler";

export async function listPosts(
  req: Request<object, object, object, ListPostsQuery>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const isAdmin = req.user?.role === "ADMIN";
    const result = await postsService.listPosts(req.query, isAdmin);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPost(
  req: Request<{ slug: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const post = await postsService.getPostBySlug(req.params.slug);
    res.status(200).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
}

export async function createPost(
  req: Request<object, object, CreatePostInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED");
    }
    const post = await postsService.createPost(req.body, req.user.id);
    res.status(201).json({
      success: true,
      message: "Post berhasil dibuat",
      data: post,
    });
  } catch (err) {
    next(err);
  }
}

export async function updatePost(
  req: Request<{ id: string }, object, UpdatePostInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED");
    }
    const post = await postsService.updatePost(
      req.params.id,
      req.body,
      req.user.id,
      req.user.role
    );
    res.status(200).json({
      success: true,
      message: "Post berhasil diperbarui",
      data: post,
    });
  } catch (err) {
    next(err);
  }
}

export async function deletePost(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED");
    }
    await postsService.deletePost(req.params.id, req.user.id, req.user.role);
    res.status(200).json({
      success: true,
      message: "Post berhasil dihapus",
    });
  } catch (err) {
    next(err);
  }
}

export async function togglePublish(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED");
    }
    const post = await postsService.togglePublish(
      req.params.id,
      req.user.id,
      req.user.role
    );
    res.status(200).json({
      success: true,
      message: `Post ${post.published ? "dipublikasikan" : "disembunyikan"}`,
      data: post,
    });
  } catch (err) {
    next(err);
  }
}

export async function listComments(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const comments = await commentsService.getCommentsByPost(req.params.id);
    res.status(200).json({ success: true, data: comments });
  } catch (err) {
    next(err);
  }
}

export async function createComment(
  req: Request<{ id: string }, object, CreateCommentInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED");
    }
    const comment = await commentsService.createComment(
      req.params.id,
      req.body.content,
      req.user.id
    );
    res.status(201).json({
      success: true,
      message: "Komentar berhasil ditambahkan",
      data: comment,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteComment(
  req: Request<{ id: string; commentId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError(401, "Autentikasi diperlukan", "UNAUTHENTICATED");
    }
    await commentsService.deleteComment(
      req.params.commentId,
      req.user.id,
      req.user.role
    );
    res.status(200).json({
      success: true,
      message: "Komentar berhasil dihapus",
    });
  } catch (err) {
    next(err);
  }
}
