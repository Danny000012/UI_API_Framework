import { ApiClient } from '../../src/api/apiClient';
import { assertResponse } from '../../src/api/apiAssertions';
import { schemaValidator, userSchema } from '../../src/api/schemaValidator';
import { User, Post, Comment } from '../../src/types';

const client = new ApiClient();

beforeAll(() => {
  schemaValidator.compileSchema('user', userSchema as never);
});

// ── GET /users ─────────────────────────────────────────────────
describe('GET /users — List all users @smoke', () => {
  it('should return 200 with 10 users', async () => {
    const response = await client.get<User[]>('/users');

    assertResponse(response)
      .hasStatus(200)
      .hasContentType('application/json')
      .respondsWithin(3000)
      .bodyIsArray()
      .arrayHasMinLength(10);

    expect(response.data).toHaveLength(10);
  });

  it('should return users with valid schema @regression', async () => {
    const response = await client.get<User[]>('/users');

    response.data.forEach((user) => {
      const result = schemaValidator.validate('user', user);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  it('should return users with valid email format', async () => {
    const response = await client.get<User[]>('/users');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    response.data.forEach((user) => {
      expect(emailRegex.test(user.email)).toBe(true);
    });
  });
});

// ── GET /users/:id ─────────────────────────────────────────────
describe('GET /users/:id — Get single user @smoke', () => {
  it('should return user with complete nested objects', async () => {
    const response = await client.get<User>('/users/1');

    assertResponse(response)
      .hasStatus(200)
      .bodyIsObject()
      .bodyHasProperty('address')
      .bodyHasProperty('company');

    const user = response.data;
    expect(user.address).toBeDefined();
    expect(user.address?.city).toBeDefined();
    expect(user.company?.name).toBeDefined();
  });
});

// ── GET /users/:id/posts ───────────────────────────────────────
describe('GET /users/:id/posts — User posts relationship @regression', () => {
  it('should return posts belonging to user', async () => {
    const response = await client.get<Post[]>('/users/1/posts');

    assertResponse(response)
      .hasStatus(200)
      .bodyIsArray()
      .arrayHasMinLength(1);

    response.data.forEach((post) => {
      expect(post.userId).toBe(1);
    });
  });
});

// ── Contract Tests ─────────────────────────────────────────────
describe('Contract validation — required fields @regression', () => {
  it('every user must have id, name, username, and email', async () => {
    const response = await client.get<User[]>('/users');

    response.data.forEach((user) => {
      expect(user.id).toBeDefined();
      expect(typeof user.id).toBe('number');
      expect(user.name).toBeTruthy();
      expect(user.username).toBeTruthy();
      expect(user.email).toBeTruthy();
    });
  });

  it('no two users should share the same email', async () => {
    const response = await client.get<User[]>('/users');
    const emails = response.data.map((u) => u.email.toLowerCase());
    const uniqueEmails = new Set(emails);

    expect(uniqueEmails.size).toBe(emails.length);
  });

  it('no two users should share the same username', async () => {
    const response = await client.get<User[]>('/users');
    const usernames = response.data.map((u) => u.username.toLowerCase());
    const unique = new Set(usernames);

    expect(unique.size).toBe(usernames.length);
  });
});

// ── GET /comments?postId=:id ───────────────────────────────────
describe('GET /comments — Filter comments by postId @regression', () => {
  it('should return comments for a specific post', async () => {
    const response = await client.get<Comment[]>('/comments', {
      params: { postId: 1 },
    });

    assertResponse(response)
      .hasStatus(200)
      .bodyIsArray()
      .arrayHasMinLength(1);

    response.data.forEach((comment) => {
      expect(comment.postId).toBe(1);
    });
  });

  it('all comment emails should be valid format', async () => {
    const response = await client.get<Comment[]>('/comments', {
      params: { postId: 1 },
    });
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    response.data.forEach((comment) => {
      expect(emailRegex.test(comment.email)).toBe(true);
    });
  });
});
