import type { Request, Response, NextFunction } from "express";
import { z, type ZodSchema } from "zod";

interface ValidationSchema {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
}

/**
 * Middleware factory that validates req.body, req.params, and/or req.query
 * against provided Zod schemas. Parsed values replace the originals.
 */
export function validate(schemas: ValidationSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const combined: Record<string, unknown> = {};

      if (schemas.body) {
        combined.body = schemas.body.parse(req.body);
      }
      if (schemas.params) {
        combined.params = schemas.params.parse(req.params);
      }
      if (schemas.query) {
        combined.query = schemas.query.parse(req.query);
      }

      // Replace request fields with parsed (transformed) values
      Object.assign(req, combined);

      next();
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Convenience wrapper: validate a full schema object shaped as
 * { body?, params?, query? } — used with schemas that export the entire shape.
 */
export function validateSchema<T extends ValidationSchema>(schema: z.ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      }) as T;

      if (parsed.body !== undefined) Object.assign(req, { body: parsed.body });
      if (parsed.params !== undefined) Object.assign(req, { params: parsed.params });
      if (parsed.query !== undefined) Object.assign(req, { query: parsed.query });

      next();
    } catch (err) {
      next(err);
    }
  };
}
