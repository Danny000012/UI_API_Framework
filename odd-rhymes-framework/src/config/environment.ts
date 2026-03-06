import * as dotenv from 'dotenv';
import { BrowserConfig } from '../types';

dotenv.config();

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config = {
  env: process.env['ENV'] ?? 'dev',

  api: {
    baseUrl: requireEnv('API_BASE_URL', 'https://jsonplaceholder.typicode.com'),
    timeout: parseInt(process.env['API_TIMEOUT'] ?? '10000', 10),
    apiKey: process.env['API_KEY'],
    apiSecret: process.env['API_SECRET'],
  },

  ui: {
    baseUrl: requireEnv('UI_BASE_URL', 'https://the-internet.herokuapp.com'),
    browser: (process.env['BROWSER'] ?? 'chrome') as BrowserConfig['browser'],
    headless: process.env['HEADLESS'] !== 'false',
    implicitWait: parseInt(process.env['IMPLICIT_WAIT'] ?? '5000', 10),
    pageLoadTimeout: parseInt(process.env['PAGE_LOAD_TIMEOUT'] ?? '30000', 10),
  },

  reporting: {
    allureResultsDir: process.env['ALLURE_RESULTS_DIR'] ?? 'allure-results',
  },
} as const;

export type Config = typeof config;
