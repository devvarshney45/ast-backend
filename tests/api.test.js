const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const Blog = require('../src/models/Blog');
const Service = require('../src/models/Service');
const VastuContent = require('../src/models/VastuContent');
const { requireAdmin } = require('../src/middleware/adminAuth');
const { createApp } = require('../src/app');

function makeReq(server, method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data || '{}') });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('Mongoose Models validate required fields correctly', () => {
  const invalidBlog = new Blog({});
  const blogErr = invalidBlog.validateSync();
  assert.ok(blogErr.errors.title, 'Blog should require title');
  assert.ok(blogErr.errors.slug, 'Blog should require slug');
  assert.ok(blogErr.errors.excerpt, 'Blog should require excerpt');
  assert.ok(blogErr.errors.content, 'Blog should require content');

  const validBlog = new Blog({
    title: 'Test Vastu Blog',
    slug: 'test-vastu-blog',
    excerpt: 'Short summary',
    content: 'Full article body',
  });
  assert.equal(validBlog.validateSync(), undefined);

  const invalidService = new Service({});
  const srvErr = invalidService.validateSync();
  assert.ok(srvErr.errors.title, 'Service should require title');
  assert.ok(srvErr.errors.desc, 'Service should require desc');
  assert.ok(srvErr.errors.price, 'Service should require price');

  const defaultVastu = new VastuContent({});
  assert.equal(defaultVastu.key, 'main');
  assert.equal(defaultVastu.hero.layoutPriceText, '₹11,000 (up to 2,500 sq. ft.)');
  assert.equal(defaultVastu.hero.visitPriceText, 'Starts from ₹50,000');
});

test('requireAdmin middleware blocks unauthorized requests and allows valid x-admin-key', () => {
  process.env.ADMIN_SECRET = 'test-secret-123';
  let statusCalled = 0;
  let nextCalled = false;

  requireAdmin(
    { headers: {} },
    {
      status(code) {
        statusCalled = code;
        return { json: () => {} };
      },
    },
    () => {
      nextCalled = true;
    }
  );
  assert.equal(statusCalled, 401);
  assert.equal(nextCalled, false);

  requireAdmin(
    { headers: { 'x-admin-key': 'test-secret-123' } },
    { status: () => ({ json: () => {} }) },
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, true);
});

test('Express app health, 404, and auth-protected routes respond properly', async () => {
  process.env.ADMIN_SECRET = 'test-secret-123';
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  try {
    const health = await makeReq(server, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);
    assert.equal(health.body.service, 'astromadhu-backend');

    const missing = await makeReq(server, 'GET', '/api/non-existent');
    assert.equal(missing.status, 404);

    const unauthBlog = await makeReq(server, 'POST', '/api/blogs', { title: 'Hi' });
    assert.equal(unauthBlog.status, 401);

    const unauthVastu = await makeReq(server, 'PUT', '/api/vastu', { hero: { title: 'New' } });
    assert.equal(unauthVastu.status, 401);

    const unauthService = await makeReq(server, 'POST', '/api/services', { title: 'New' });
    assert.equal(unauthService.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

