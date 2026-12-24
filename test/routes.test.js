const test = require('node:test');
const assert = require('node:assert/strict');
const routes = require('../public/routes');

test('every page has a unique path and a valid parent', () => {
  assert.equal(new Set(routes.pages.map(page => page.path)).size, routes.pages.length);
  for (const page of routes.pages) {
    assert.equal(routes.get(page.path), page);
    if (page.parent) {
      const parent = routes.get(page.parent);
      assert.ok(parent, page.path);
      assert.equal(parent.mode, page.mode);
    }
  }
});

test('legacy section links resolve to registered pages', () => {
  for (const hash of ['#home', '#bio', '#projects', '#credentials', '#location', '#github', '#leetcode', '#startups', '#workbench']) {
    assert.ok(routes.get(routes.legacy(hash)), hash);
  }
});

test('detail pages are linked to their indexes', () => {
  assert.equal(routes.children('/normal/projects').length, 3);
  assert.equal(routes.children('/normal/credentials').length, 4);
  assert.equal(routes.children('/spectate/startups').length, 2);
  assert.equal(routes.children('/spectate/workbench').length, 3);
});
