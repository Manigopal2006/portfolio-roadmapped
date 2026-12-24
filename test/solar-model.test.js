const test = require('node:test');
const assert = require('node:assert/strict');
const { build } = require('../public/solar-model');

test('newer updates are closer to the centre', () => {
  const result = build([
    { name: 'old', updated: '2025-01-01T00:00:00Z' },
    { name: 'new', updated: '2026-01-01T00:00:00Z' },
    { name: 'middle', updated: '2025-06-01T00:00:00Z' }
  ]);
  assert.deepEqual(result.planets.map(p => p.name), ['new', 'middle', 'old']);
  assert.ok(result.planets[0].radius < result.planets[1].radius);
  assert.ok(result.planets[1].radius < result.planets[2].radius);
});

test('links and commits in the same UTC minute create one eclipse', () => {
  const result = build([
    { name: 'a', updated: '2026-01-01', commits: [{ sha: 'abc', date: '2026-01-01T12:00:01Z' }] },
    { name: 'b', updated: '2026-01-02', commits: [{ sha: 'abc', date: '2026-01-01T12:00:58Z' }] }
  ], [['a', 'b'], ['missing', 'a']]);
  assert.equal(result.eclipses.length, 1);
  assert.deepEqual(result.eclipses[0].reasons, ['Linked repositories', 'Shared commit', 'Commits in the same UTC minute']);
});

test('different minutes and invalid timestamps do not create eclipses', () => {
  const result = build([
    { name: 'a', updated: 'invalid', commits: [{ date: '2026-01-01T12:00:59Z' }] },
    { name: 'b', updated: '2026-01-01', commits: [{ date: '2026-01-01T12:01:00Z' }, { date: 'invalid' }] }
  ]);
  assert.equal(result.eclipses.length, 0);
  assert.ok(result.planets.every(p => Number.isFinite(p.radius)));
});
