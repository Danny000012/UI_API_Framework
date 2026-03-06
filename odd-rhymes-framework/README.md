# Odd Rhymes QA Automation Framework

> **Enterprise-grade API & UI test automation — TypeScript, Selenium, Allure**
>
> Built and maintained by [Odd Rhymes (PTY) Ltd](https://oddrhymes.com) · Johannesburg & Cape Town, South Africa

---

## What This Is

A production-ready test automation framework demonstrating professional QA engineering practices. It covers:

- **API automation** — full CRUD coverage, JSON schema validation, contract testing, performance baselines
- **UI automation** — Selenium WebDriver with the Page Object Model pattern
- **CI/CD integration** — GitHub Actions pipeline with nightly regression runs and Allure reporting
- **TypeScript throughout** — strict typing, no `any`, maintainable at scale

---

## Stack

| Layer | Technology |
|---|---|
| Language | TypeScript 5 |
| API Testing | Axios + custom assertion layer |
| Schema Validation | AJV (JSON Schema) |
| UI Testing | Selenium WebDriver 4 |
| Test Runner | Jest 29 |
| Reporting | Allure 2 |
| CI/CD | GitHub Actions |
| Logging | Winston |

---

## Project Structure

```
odd-rhymes-framework/
├── src/
│   ├── api/
│   │   ├── apiClient.ts          # Axios wrapper with logging & interceptors
│   │   ├── apiAssertions.ts      # Fluent assertion helpers
│   │   └── schemaValidator.ts    # AJV schema validation + reusable schemas
│   ├── ui/
│   │   ├── browserDriver.ts      # Selenium WebDriver factory
│   │   ├── basePage.ts           # Base Page Object class
│   │   └── pages/
│   │       └── loginPage.ts      # Login Page Object (demo)
│   ├── config/
│   │   ├── environment.ts        # Typed env config
│   │   ├── globalSetup.ts        # Jest global setup
│   │   └── globalTeardown.ts     # Jest global teardown
│   ├── utils/
│   │   ├── logger.ts             # Winston logger
│   │   └── testDataFactory.ts    # Test data generators
│   └── types/
│       └── index.ts              # Shared TypeScript types
├── tests/
│   ├── api/
│   │   ├── posts.test.ts         # Posts CRUD + performance
│   │   └── users.test.ts         # Users + contract validation
│   └── ui/
│       └── login.test.ts         # Selenium login tests
├── .github/
│   └── workflows/ci.yml          # CI pipeline
├── .env.example
├── jest.config.ts
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Chrome (for UI tests)
- ChromeDriver matching your Chrome version

### Installation

```bash
git clone https://github.com/your-username/odd-rhymes-framework.git
cd odd-rhymes-framework
npm install
cp .env.example .env
```

### Run Tests

```bash
# All tests
npm test

# API tests only
npm run test:api

# UI tests only (requires Chrome)
npm run test:ui

# Smoke suite only
npm run test:smoke

# Regression suite
npm run test:regression
```

### Generate Allure Report

```bash
npm run test:report
npm run report:open
```

---

## Key Patterns

### Fluent API Assertions

```typescript
assertResponse(response)
  .hasStatus(200)
  .hasContentType('application/json')
  .respondsWithin(2000)
  .bodyIsArray()
  .matchesSchema('post');
```

### JSON Schema Validation

```typescript
schemaValidator.compileSchema('post', postSchema);

const result = schemaValidator.validate('post', responseBody);
expect(result.valid).toBe(true);
```

### Page Object Model

```typescript
const loginPage = new LoginPage(browser);
await loginPage.open();
await loginPage.login('username', 'password');
expect(await loginPage.isLoginSuccessful()).toBe(true);
```

### Test Data Factory

```typescript
const post = TestDataFactory.createPost({ userId: 5 });
const users = TestDataFactory.createUsers(10);
```

---

## CI/CD Pipeline

The GitHub Actions workflow runs automatically on:
- Every push to `main` or `develop`
- Every pull request to `main`
- Nightly at 02:00 SAST (scheduled regression)

The pipeline publishes Allure reports to GitHub Pages on every successful `main` build.

---

## About Odd Rhymes

**Odd Rhymes (PTY) Ltd** is a QA automation consultancy based in South Africa. We help startups and scale-ups ship software faster and more confidently through test automation, CI/CD integration, and performance engineering.

- 🌐 [oddrhymes.com](https://oddrhymes.com)
- 💼 [Upwork Profile](https://www.upwork.com/freelancers/~016d0674b7ba9eea9e)
- 📧 hello@oddrhymes.com
- 🏆 ISTQB Certified · MCSD · MCSA

---

*Registered company · Johannesburg & Cape Town, South Africa*
