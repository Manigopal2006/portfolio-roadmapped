const test = require('node:test');
const assert = require('node:assert/strict');
const snapshot = require('../github-snapshot.json');

test('public snapshot has dated repository data for the repository list', () => {
  assert.ok(Number.isFinite(Date.parse(snapshot.snapshotAt)));
  assert.ok(snapshot.repositories.length > 0);
  assert.ok(snapshot.repositories.every(repo => Number.isFinite(Date.parse(repo.updated))));
  assert.ok(snapshot.repositories.some(repo => repo.name === 'venom-alias-rattle'));
  assert.ok(snapshot.repositories.some(repo => repo.name === '7-3-pattern-for-ml-autocorrection'));
});
