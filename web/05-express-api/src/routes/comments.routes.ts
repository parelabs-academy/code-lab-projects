// Comments are nested under /posts/:id/comments.
// This file is kept as a placeholder for standalone comment routes
// if you want to add: GET /comments/:id, PATCH /comments/:id, etc.

import { Router } from "express";

const router = Router();

// Example standalone route (uncomment if needed):
// router.get("/:id", authenticate, commentsController.getComment);

export default router;
