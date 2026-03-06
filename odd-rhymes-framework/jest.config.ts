import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['**/tests/**/*.test.ts'],
  moduleNameMapper: {
    '^@src/(.*)$': '<rootDir>/src/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
  },
  setupFilesAfterFramework: [],
  globalSetup: './src/config/globalSetup.ts',
  globalTeardown: './src/config/globalTeardown.ts',
  reporters: [
    'default',
    [
      'allure-jest',
      {
        resultsDir: 'allure-results',
        testMode: true,
      },
    ],
  ],
  testTimeout: 60000,
  verbose: true,
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
};

export default config;
