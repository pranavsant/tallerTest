/**
 * IIdGenerator — port interface for ID generation.
 *
 * Defined here so use cases can request an ID without depending on
 * any third-party library (uuid lives in infrastructure).
 */
export interface IIdGenerator {
  generate(): string;
}
