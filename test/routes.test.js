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
});

test('replacement projects and GitHub redirects resolve', () => {
  assert.equal(routes.get('/normal/projects/venom-alias-rattle').title, 'venom-alias-rattle');
  assert.equal(routes.get('/normal/projects/7-3-pattern-for-ml-autocorrection').index, 2);
  assert.equal(routes.get('/spectate/commits').path, '/spectate/github');
  assert.equal(routes.get('/normal/projects/dynamic-headlight-management'), undefined);
});

test('removed sections are absent from navigation and routes', () => {
  for (const path of ['/spectate/startups', '/spectate/workbench']) {
    assert.equal(routes.get(path), undefined);
    assert.equal(routes.children(path).length, 0);
  }
});

test('education stages have ordered detail pages', () => {
  const stages = routes.children('/normal/education');
  assert.deepEqual(stages.map(stage => stage.index), [0, 1, 2]);
  assert.deepEqual(stages.map(stage => stage.path), [
    '/normal/education/ssc', '/normal/education/intermediate', '/normal/education/undergraduate'
  ]);
  assert.ok(routes.navigation('normal').some(page => page.type === 'education'));
});

test('every sidebar entry has a visible label', () => {
  for (const page of routes.pages) {
    assert.ok(typeof page.label === 'string' && page.label.trim(), page.path);
  }
});
