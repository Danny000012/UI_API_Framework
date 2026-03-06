import { ApiClient } from '../../src/api/apiClient';
import { assertResponse } from '../../src/api/apiAssertions';
import { schemaValidator, postSchema } from '../../src/api/schemaValidator';
import { TestDataFactory } from '../../src/utils/testDataFactory';
import { Post } from '../../src/types';

const client = new ApiClient();

// Pre-compile schemas once for the entire suite
beforeAll(() => {
  schemaValidator.compileSchema('post', postSchema as never);
});

// ── GET /posts ─────────────────────────────────────────────────
describe('GET /posts — List all posts @smoke @regression', () => {
  it('should return 200 with an array of posts', async () => {
    const response = await client.get<Post[]>('/posts');

    assertResponse(response)
      .hasStatus(200)
      .hasContentType('application/json')
      .respondsWithin(3000)
      .bodyIsArray()
      .arrayHasMinLength(1);
  });

  it('should return 100 posts total', async () => {
    const response = await client.get<Post[]>('/posts');
    expect(response.data).toHaveLength(100);
  });

  it('should return posts with correct schema', async () => {
    const response = await client.get<Post[]>('/posts');
    const posts = response.data;

    // Validate first 5 posts against schema
    posts.slice(0, 5).forEach((post) => {
      const result = schemaValidator.validate('post', post);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });
});

// ── GET /posts/:id ─────────────────────────────────────────────
describe('GET /posts/:id — Retrieve single post @smoke @regression', () => {
  it('should return 200 with a valid post object', async () => {
    const response = await client.get<Post>('/posts/1');

    assertResponse(response)
      .hasStatus(200)
      .hasContentType('application/json')
      .respondsWithin(3000)
      .bodyIsObject()
      .bodyPropertyEquals('id', 1)
      .matchesSchema('post');
  });

  it('should return 404 for a non-existent post @regression', async () => {
    try {
      await client.get<Post>('/posts/99999');
      fail('Expected 404 but request succeeded');
    } catch (error: unknown) {
      const axiosError = error as { response?: { status: number } };
      expect(axiosError.response?.status).toBe(404);
    }
  });

  it('should have correct userId and title fields', async () => {
    const response = await client.get<Post>('/posts/1');
    const post = response.data;

    expect(post.userId).toBe(1);
    expect(typeof post.title).toBe('string');
    expect(post.title.length).toBeGreaterThan(0);
    expect(typeof post.body).toBe('string');
  });
});

// ── POST /posts ────────────────────────────────────────────────
describe('POST /posts — Create a post @regression', () => {
  it('should create a new post and return 201', async () => {
    const newPost = TestDataFactory.createPost({ userId: 1 });
    const response = await client.post<Post>('/posts', newPost);

    assertResponse(response)
      .hasStatus(201)
      .hasContentType('application/json')
      .respondsWithin(3000)
      .bodyIsObject()
      .bodyHasProperty('id');

    expect(response.data.title).toBe(newPost.title);
    expect(response.data.body).toBe(newPost.body);
    expect(response.data.userId).toBe(newPost.userId);
  });

  it('should handle special characters in title @regression', async () => {
    const newPost = TestDataFactory.createPostWithSpecialChars();
    const response = await client.post<Post>('/posts', newPost);

    assertResponse(response).hasStatus(201);
    expect(response.data.title).toBe(newPost.title);
  });
});

// ── PUT /posts/:id ─────────────────────────────────────────────
describe('PUT /posts/:id — Full update @regression', () => {
  it('should update post and return 200', async () => {
    const updatedPost: Post = {
      id: 1,
      userId: 1,
      title: 'Updated by Odd Rhymes QA Framework',
      body: 'This post was updated via the PUT endpoint.',
    };

    const response = await client.put<Post>('/posts/1', updatedPost);

    assertResponse(response)
      .hasStatus(200)
      .respondsWithin(3000);

    expect(response.data.title).toBe(updatedPost.title);
    expect(response.data.id).toBe(1);
  });
});

// ── PATCH /posts/:id ───────────────────────────────────────────
describe('PATCH /posts/:id — Partial update @regression', () => {
  it('should partially update a post title', async () => {
    const patch = { title: 'Patched by Odd Rhymes' };
    const response = await client.patch<Post>('/posts/1', patch);

    assertResponse(response)
      .hasStatus(200)
      .respondsWithin(3000);

    expect(response.data.title).toBe(patch.title);
  });
});

// ── DELETE /posts/:id ──────────────────────────────────────────
describe('DELETE /posts/:id — Delete post @regression', () => {
  it('should delete post and return 200', async () => {
    const response = await client.delete<Record<string, never>>('/posts/1');
    assertResponse(response).hasStatus(200);
    expect(response.data).toEqual({});
  });
});

// ── GET /posts?userId=:id ──────────────────────────────────────
describe('GET /posts — Filter by userId @regression', () => {
  it('should return only posts for userId=1', async () => {
    const response = await client.get<Post[]>('/posts', {
      params: { userId: 1 },
    });

    assertResponse(response).hasStatus(200).bodyIsArray();

    const posts = response.data;
    expect(posts.length).toBeGreaterThan(0);
    posts.forEach((post) => {
      expect(post.userId).toBe(1);
    });
  });
});

// ── Performance Baseline ───────────────────────────────────────
describe('Performance baseline @smoke', () => {
  it('GET /posts should respond under 2000ms consistently', async () => {
    const iterations = 3;
    const times: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const response = await client.get<Post[]>('/posts');
      times.push(response.responseTime);
    }

    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    const max = Math.max(...times);

    console.log(`  Response times: ${times.join('ms, ')}ms`);
    console.log(`  Average: ${avg.toFixed(0)}ms | Max: ${max}ms`);

    expect(max).toBeLessThan(2000);
  });
});
