import Ajv, { JSONSchemaType, ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';
import { ValidationResult } from '../types';
import { logger } from '../utils/logger';

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

export class SchemaValidator {
  private readonly validators = new Map<string, ValidateFunction>();

  /**
   * Compile and cache a schema by name for reuse across tests
   */
  compileSchema<T>(name: string, schema: JSONSchemaType<T>): void {
    if (!this.validators.has(name)) {
      this.validators.set(name, ajv.compile(schema));
      logger.debug(`Schema compiled and cached: ${name}`);
    }
  }

  /**
   * Validate data against a named (pre-compiled) schema
   */
  validate<T>(name: string, data: unknown): ValidationResult {
    const validator = this.validators.get(name);
    if (!validator) {
      throw new Error(`Schema "${name}" not found. Call compileSchema() first.`);
    }

    const valid = validator(data) as boolean;
    const errors = validator.errors?.map(
      (e) => `${e.instancePath || 'root'} ${e.message ?? 'unknown error'}`
    ) ?? [];

    if (!valid) {
      logger.warn(`Schema validation failed for "${name}": ${errors.join(', ')}`);
    }

    return { valid, errors };
  }

  /**
   * Validate inline — no caching, one-shot use
   */
  validateInline<T>(schema: JSONSchemaType<T>, data: unknown): ValidationResult {
    const validate = ajv.compile(schema);
    const valid = validate(data) as boolean;
    const errors = validate.errors?.map(
      (e) => `${e.instancePath || 'root'} ${e.message ?? 'unknown error'}`
    ) ?? [];
    return { valid, errors };
  }
}

export const schemaValidator = new SchemaValidator();

// ── Reusable Schemas ──────────────────────────────────────────

export const postSchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    userId: { type: 'integer' },
    title: { type: 'string', minLength: 1 },
    body: { type: 'string', minLength: 1 },
  },
  required: ['id', 'userId', 'title', 'body'],
  additionalProperties: false,
} as const;

export const userSchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string', minLength: 1 },
    username: { type: 'string', minLength: 1 },
    email: { type: 'string', format: 'email' },
    phone: { type: 'string' },
    website: { type: 'string' },
    address: {
      type: 'object',
      properties: {
        street: { type: 'string' },
        suite: { type: 'string' },
        city: { type: 'string' },
        zipcode: { type: 'string' },
      },
      required: ['street', 'suite', 'city', 'zipcode'],
    },
    company: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        catchPhrase: { type: 'string' },
        bs: { type: 'string' },
      },
      required: ['name', 'catchPhrase', 'bs'],
    },
  },
  required: ['id', 'name', 'username', 'email'],
} as const;

export const commentSchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    postId: { type: 'integer' },
    name: { type: 'string', minLength: 1 },
    email: { type: 'string', format: 'email' },
    body: { type: 'string', minLength: 1 },
  },
  required: ['id', 'postId', 'name', 'email', 'body'],
} as const;
