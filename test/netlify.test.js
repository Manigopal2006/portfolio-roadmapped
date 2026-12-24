const test = require('node:test');
const assert = require('node:assert/strict');
const { handler } = require('../netlify/functions/api');

test('Netlify adapter handles API rewrites and direct function paths', async () => {
  for (const path of ['/api/config', '/.netlify/functions/api/config']) {
    const response = await handler({ path, httpMethod: 'GET' });
    assert.equal(response.statusCode, 200);
    assert.ok(JSON.parse(response.body).githubUser);
  }
});

test('Netlify adapter validates query parameters and methods', async () => {
  const invalid = await handler({
    path: '/api/leetcode', httpMethod: 'GET', queryStringParameters: { username: 'invalid name!' }
  });
  assert.equal(invalid.statusCode, 400);
  assert.equal((await handler({ path: '/api/config', httpMethod: 'POST' })).statusCode, 405);
  assert.equal((await handler({ path: '/api/missing', httpMethod: 'GET' })).statusCode, 404);
});
