// The model uses public push times for distance and UTC commit minutes for eclipses.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SolarModel = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function timestamp(value) {
    const time = Date.parse(value);
    return Number.isFinite(time) ? time : null;
  }
  function hash(value) {
    let n = 2166136261;
    for (const char of value) n = Math.imul(n ^ char.charCodeAt(0), 16777619);
    return n >>> 0;
  }
  function build(repos, links = []) {
    const ordered = repos.map(repo => ({ ...repo, time: timestamp(repo.updated) }))
      .sort((a, b) => (b.time ?? -Infinity) - (a.time ?? -Infinity) || a.name.localeCompare(b.name));
    if (!ordered.length) return { planets: [], eclipses: [] };
    const newest = ordered[0].time ?? 0;
    const oldest = Math.min(...ordered.map(r => r.time ?? newest));
    const span = Math.max(1, newest - oldest);
    const planets = ordered.map((repo, i) => {
      const age = repo.time === null ? span : newest - repo.time;
      const distance = Math.log1p(age / 86400000) / Math.max(1e-9, Math.log1p(span / 86400000));
      const radius = ordered.length === 1 ? 48 : 48 + distance * 145;
      const angle = (hash(repo.name) % 3600) * Math.PI / 1800;
      return { ...repo, index: i, radius, angle };
    });
    const pairs = new Map();
    function add(a, b, reason) {
      if (a === b || !a || !b) return;
      const key = [a.name, b.name].sort().join('\u0000');
      if (!pairs.has(key)) pairs.set(key, { a: a.name, b: b.name, reasons: [] });
      const reasons = pairs.get(key).reasons;
      if (!reasons.includes(reason)) reasons.push(reason);
    }
    const byName = new Map(planets.map(p => [p.name.toLowerCase(), p]));
    for (const link of links) {
      if (Array.isArray(link) && link.length === 2 && link.every(v => typeof v === 'string')) {
        add(byName.get(link[0].toLowerCase()), byName.get(link[1].toLowerCase()), 'Linked repositories');
      }
    }
    for (let i = 0; i < planets.length; i++) {
      const a = planets[i];
      const aMinutes = new Set((a.commits || []).map(c => timestamp(c.date)).filter(t => t !== null).map(t => Math.floor(t / 60000)));
      const aShas = new Set((a.commits || []).map(c => c.sha).filter(Boolean));
      for (let j = i + 1; j < planets.length; j++) {
        const b = planets[j];
        if ((b.commits || []).some(c => aShas.has(c.sha))) add(a, b, 'Shared commit');
        if ((b.commits || []).some(c => {
          const t = timestamp(c.date);
          return t !== null && aMinutes.has(Math.floor(t / 60000));
        })) add(a, b, 'Commits in the same UTC minute');
      }
    }
    const eclipses = [...pairs.values()];
    // Connected repositories share a direction so their eclipses appear between their orbits.
    const parent = new Map(planets.map(p => [p.name, p.name]));
    function find(name) {
      while (parent.get(name) !== name) name = parent.get(name);
      return name;
    }
    for (const pair of eclipses) parent.set(find(pair.b), find(pair.a));
    const groups = new Map();
    for (const p of planets) {
      const key = find(p.name);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p);
    }
    for (const group of groups.values()) {
      const angle = group[0].angle;
      group.forEach((p, i) => { p.angle = angle + (i - (group.length - 1) / 2) * .22; });
    }
    return { planets, eclipses };
  }
  return { build };
});
