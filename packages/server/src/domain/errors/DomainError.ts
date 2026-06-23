/**
 * DomainError — base class for all domain-layer exceptions.
 *
 * Using a typed hierarchy lets application and interface layers catch
 * domain errors distinctly from unexpected runtime errors.
 */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
    // Restore prototype chain (required when extending built-ins in TS)
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class EventNotFoundError extends DomainError {
  constructor(id: string) {
    super(`Event with id "${id}" was not found.`);
    this.name = "EventNotFoundError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class EventConflictError extends DomainError {
  constructor(message: string) {
    super(message);
    this.name = "EventConflictError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
