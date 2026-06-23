/**
 * errorHandler — central Express error-handling middleware.
 *
 * Translates domain/application exceptions into appropriate HTTP responses.
 * Lives in interfaces because it maps application errors → HTTP status codes.
 */

import type { Request, Response, NextFunction } from "express";
import { DomainError } from "../../../domain/errors/DomainError";
import {
  NotFoundError,
  ValidationError,
  ConflictError,
} from "../../../application/errors/ApplicationError";

interface ErrorResponse {
  error: string;
  message: string;
  details?: unknown;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response<ErrorResponse>,
  _next: NextFunction
): void {
  // 404 — resource not found
  if (err instanceof NotFoundError) {
    res.status(404).json({
      error: "NOT_FOUND",
      message: err.message,
    });
    return;
  }

  // 400 — bad input
  if (err instanceof ValidationError) {
    res.status(400).json({
      error: "VALIDATION_ERROR",
      message: err.message,
      details: err.fields,
    });
    return;
  }

  // 409 — scheduling conflict
  if (err instanceof ConflictError) {
    res.status(409).json({
      error: "CONFLICT",
      message: err.message,
      details: { conflictingIds: err.conflictingIds },
    });
    return;
  }

  // 422 — domain rule violation (invalid entity state)
  if (err instanceof DomainError) {
    res.status(422).json({
      error: "DOMAIN_ERROR",
      message: err.message,
    });
    return;
  }

  // 500 — unexpected
  console.error("[errorHandler] Unhandled error:", err);
  res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    message: "An unexpected error occurred.",
  });
}
