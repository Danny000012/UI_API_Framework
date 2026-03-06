export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
  body?: unknown;
  timeout?: number;
}

export interface ApiResponse<T = unknown> {
  status: number;
  data: T;
  headers: Record<string, string>;
  responseTime: number;
}

// ── Validation ────────────────────────────────────────────────
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// ── Test Context ──────────────────────────────────────────────
export interface TestContext {
  testName: string;
  startTime: Date;
  environment: string;
}

// ── JSONPlaceholder Demo Models ───────────────────────────────
export interface Post {
  id?: number;
  userId: number;
  title: string;
  body: string;
}

export interface User {
  id?: number;
  name: string;
  username: string;
  email: string;
  address?: Address;
  phone?: string;
  website?: string;
  company?: Company;
}

export interface Address {
  street: string;
  suite: string;
  city: string;
  zipcode: string;
}

export interface Company {
  name: string;
  catchPhrase: string;
  bs: string;
}

export interface Comment {
  id?: number;
  postId: number;
  name: string;
  email: string;
  body: string;
}

// ── UI ────────────────────────────────────────────────────────
export interface BrowserConfig {
  browser: 'chrome' | 'firefox' | 'edge';
  headless: boolean;
  implicitWait: number;
  pageLoadTimeout: number;
}

export interface ElementLocator {
  strategy: 'id' | 'css' | 'xpath' | 'name' | 'className' | 'tagName';
  value: string;
}
