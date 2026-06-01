const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');

// Stub out db/tracking so tests run without a real DB
const trackingStub = {
  pageViews: 0,
  signups: [],
  async recordPageView() { this.pageViews++; },
  async recordEmailSignup(email, name, zip) {
    const exists = this.signups.find(s => s.email === email);
    if (exists) return false;
    this.signups.push({ email, name, zip, signed_up_at: new Date() });
    return true;
  },
  async getStats() { return { views: this.pageViews, signups: this.signups.length }; },
  async getRecentSignups() { return this.signups; },
};

// Patch require cache before loading app
const trackingPath = require.resolve('../db/tracking');
require.cache[trackingPath] = {
  exports: trackingStub,
  id: trackingPath,
  filename: trackingPath,
  loaded: true,
  parent: null,
  children: [],
  paths: [],
};

const app = require('../server');

function makeRequest(port, method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body ? new URLSearchParams(body).toString() : null;
    const options = {
      hostname: 'localhost',
      port,
      method,
      path,
      headers: data
        ? { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(data) }
        : {},
    };
    const req = http.request(options, res => {
      let chunks = '';
      res.on('data', d => chunks += d);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: chunks }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, () => resolve(server));
  });
}

test('GET / returns 200 and landing page HTML', async () => {
  const server = await startServer();
  const port = server.address().port;
  const res = await makeRequest(port, 'GET', '/', null);
  server.close();
  assert.equal(res.status, 200);
  assert.ok(res.body.includes('Paw'), 'should contain brand name');
  assert.ok(res.body.includes('Waitlist') || res.body.includes('waitlist'), 'should have waitlist CTA');
});

test('POST /signup with valid email redirects with success message', async () => {
  const server = await startServer();
  const port = server.address().port;
  const res = await makeRequest(port, 'POST', '/signup', { email: 'test@example.com', name: 'Test User', zip: '92037' });
  server.close();
  assert.equal(res.status, 303);
  assert.ok(res.headers.location, 'should have Location header');
  assert.ok(res.headers.location.includes('msg='), 'redirect should include msg param');
  assert.ok(!res.headers.location.toLowerCase().includes('valid+email'), 'should not be an error redirect');
});

test('POST /signup with invalid email redirects with error', async () => {
  const server = await startServer();
  const port = server.address().port;
  const res = await makeRequest(port, 'POST', '/signup', { email: 'notanemail' });
  server.close();
  assert.equal(res.status, 303);
  assert.ok(res.headers.location.includes('valid'), 'should mention valid email in error');
});

test('GET /admin/stats returns 200 with stats', async () => {
  // Pre-load the stub with data
  trackingStub.pageViews = 5;
  trackingStub.signups = [{ email: 'alice@example.com', name: 'Alice', zip: '92037', signed_up_at: new Date() }];
  const server = await startServer();
  const port = server.address().port;
  const res = await makeRequest(port, 'GET', '/admin/stats', null);
  server.close();
  assert.equal(res.status, 200);
  assert.ok(res.body.includes('Page Views'), 'should show page views label');
  assert.ok(res.body.includes('alice@example.com'), 'should list signup email');
});
