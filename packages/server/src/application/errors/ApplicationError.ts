/**
 * ApplicationError — base class for application-layer exceptions.
 *
 * The interfaces layer catches these to produce appropriate HTTP responses.
 */
export class ApplicationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApplicationError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends ApplicationError {
  constructor(resource: string, id: string) {
    super(`${resource} with id "${id}" was not found.`);
    this.name = "NotFoundError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends ApplicationError {
  public readonly fields: Record<string, string>;

  constructor(message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = "ValidationError";
    this.fields = fields;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ConflictError extends ApplicationError {
  public readonly conflictingIds: string[];

  constructor(message: string, conflictingIds: string[] = []) {
    super(message);
    this.name = "ConflictError";
    this.conflictingIds = conflictingIds;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
