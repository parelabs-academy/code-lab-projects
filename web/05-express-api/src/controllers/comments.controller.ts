// Comments are handled via posts.controller.ts since they are
// nested resources (/posts/:id/comments).
// This file re-exports for clarity if standalone comment routes are needed.
export {
  listComments,
  createComment,
  deleteComment,
} from "./posts.controller";
