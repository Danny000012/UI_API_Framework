import { ApiResponse } from '../types';
import { schemaValidator } from './schemaValidator';
import { logger } from '../utils/logger';

export class ApiAssertions<T> {
  constructor(private readonly response: ApiResponse<T>) {}

  // ── Status ─────────────────────────────────────────────────

  hasStatus(expected: number): this {
    if (this.response.status !== expected) {
      throw new Error(
        `Expected status ${expected} but got ${this.response.status}`
      );
    }
    logger.debug(`✓ Status: ${this.response.status}`);
    return this;
  }

  hasStatusInRange(min: number, max: number): this {
    if (this.response.status < min || this.response.status > max) {
      throw new Error(
        `Expected status between ${min}–${max} but got ${this.response.status}`
      );
    }
    return this;
  }

  // ── Response Time ──────────────────────────────────────────

  respondsWithin(ms: number): this {
    if (this.response.responseTime > ms) {
      throw new Error(
        `Expected response within ${ms}ms but got ${this.response.responseTime}ms`
      );
    }
    logger.debug(`✓ Response time: ${this.response.responseTime}ms (limit: ${ms}ms)`);
    return this;
  }

  // ── Headers ────────────────────────────────────────────────

  hasHeader(key: string, value?: string): this {
    const actual = this.response.headers[key.toLowerCase()];
    if (actual === undefined) {
      throw new Error(`Expected header "${key}" to be present`);
    }
    if (value !== undefined && !actual.includes(value)) {
      throw new Error(`Expected header "${key}" to contain "${value}" but got "${actual}"`);
    }
    logger.debug(`✓ Header "${key}": ${actual}`);
    return this;
  }

  hasContentType(contentType: string): this {
    return this.hasHeader('content-type', contentType);
  }

  // ── Body ───────────────────────────────────────────────────

  bodyIsArray(): this {
    if (!Array.isArray(this.response.data)) {
      throw new Error(`Expected response body to be an array`);
    }
    return this;
  }

  bodyIsObject(): this {
    if (
      typeof this.response.data !== 'object' ||
      this.response.data === null ||
      Array.isArray(this.response.data)
    ) {
      throw new Error(`Expected response body to be an object`);
    }
    return this;
  }

  arrayHasMinLength(min: number): this {
    const data = this.response.data as unknown[];
    if (!Array.isArray(data) || data.length < min) {
      throw new Error(
        `Expected array length >= ${min} but got ${Array.isArray(data) ? data.length : 'non-array'}`
      );
    }
    return this;
  }

  bodyHasProperty(key: string): this {
    const data = this.response.data as Record<string, unknown>;
    if (!(key in data)) {
      throw new Error(`Expected body to have property "${key}"`);
    }
    return this;
  }

  bodyPropertyEquals(key: string, expected: unknown): this {
    const data = this.response.data as Record<string, unknown>;
    if (data[key] !== expected) {
      throw new Error(
        `Expected body.${key} to equal ${JSON.stringify(expected)} but got ${JSON.stringify(data[key])}`
      );
    }
    logger.debug(`✓ body.${key} === ${JSON.stringify(expected)}`);
    return this;
  }

  // ── Schema ─────────────────────────────────────────────────

  matchesSchema(schemaName: string): this {
    const result = schemaValidator.validate(schemaName, this.response.data);
    if (!result.valid) {
      throw new Error(
        `Schema validation failed for "${schemaName}":\n  ${result.errors.join('\n  ')}`
      );
    }
    logger.debug(`✓ Schema valid: ${schemaName}`);
    return this;
  }

  // ── Factory ────────────────────────────────────────────────

  static assert<T>(response: ApiResponse<T>): ApiAssertions<T> {
    return new ApiAssertions(response);
  }
}

/** Shorthand factory */
export const assertResponse = <T>(response: ApiResponse<T>): ApiAssertions<T> =>
  ApiAssertions.assert(response);
