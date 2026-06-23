/**
 * UuidIdGenerator — infrastructure implementation of IIdGenerator.
 *
 * Wraps the `uuid` library so the application layer never depends on it directly.
 */

import { v4 as uuidv4 } from "uuid";
import type { IIdGenerator } from "../../application/ports/IIdGenerator";

export class UuidIdGenerator implements IIdGenerator {
  generate(): string {
    return uuidv4();
  }
}
