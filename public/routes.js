(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PortfolioRoutes = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const pages = [
    { path: '/', mode: 'normal', type: 'home', title: 'Portfolio', label: 'Overview' },
    { path: '/normal/about', mode: 'normal', type: 'bio', title: 'About me', label: 'About me' },
    { path: '/normal/education', mode: 'normal', type: 'education', title: 'Education', label: 'Education' },
    { path: '/normal/projects', mode: 'normal', type: 'projects', title: 'Projects', label: 'Projects' },
    { path: '/normal/credentials', mode: 'normal', type: 'credentials', title: 'Certificates', label: 'Credentials' },
    { path: '/normal/location', mode: 'normal', type: 'location', title: 'Hyderabad, India', label: 'Location' },
    { path: '/spectate/github', mode: 'normal', type: 'github', title: 'GitHub activity', label: 'GitHub' },
    { path: '/spectate/repositories', mode: 'normal', type: 'repositories', title: 'Repositories', label: 'Repositories', parent: '/spectate/github' },
    { path: '/spectate/leetcode', mode: 'normal', type: 'leetcode', title: 'LeetCode', label: 'LeetCode' },
    ...[
      ['ssc', 'Class X · SSC'],
      ['intermediate', 'Class XII · Intermediate'],
      ['undergraduate', 'Undergraduate · VIT-AP']
    ].map(([slug, title], index) => ({ path: '/normal/education/' + slug, mode: 'normal', type: 'educationStage', title, label: title, index, parent: '/normal/education' })),
    ...[
      ['custom-os-microkernel', 'Custom OS Microkernel'],
      ['venom-alias-rattle', 'venom-alias-rattle'],
      ['7-3-pattern-for-ml-autocorrection', '7:3 — ML autocorrection']
    ].map(([slug, title], index) => ({ path: '/normal/projects/' + slug, mode: 'normal', type: 'project', title, label: title, index, parent: '/normal/projects' })),
    ...[
      ['aws-solutions-architect', 'AWS Certified Solutions Architect – Associate'],
      ['matlab-onramp', 'MATLAB Onramp'],
      ['cloud-architecting', 'Cloud Architecting'],
      ['cloud-foundations', 'Cloud Foundations']
    ].map(([slug, title], index) => ({ path: '/normal/credentials/' + slug, mode: 'normal', type: 'credential', title, label: title, index, parent: '/normal/credentials' })),

  ];
  const byPath = new Map(pages.map(p => [p.path, p]));
  function get(path) {
    const normalized = path.length > 1 ? path.replace(/\/$/, '') : path;
    if (normalized === '/spectate/commits') return byPath.get('/spectate/github');
    if (['/simple', '/spectate', '/spectate/solar'].includes(normalized)) return byPath.get('/');
    return byPath.get(normalized);
  }
  function children(path) { return pages.filter(p => p.parent === path); }
  function navigation(mode) { return pages.filter(p => p.mode === mode && !p.parent); }
  function legacy(hash) {
    const paths = { home: '/', bio: '/normal/about', projects: '/normal/projects', credentials: '/normal/credentials',
      location: '/normal/location', education: '/normal/education', github: '/spectate/github', leetcode: '/spectate/leetcode',
      startups: '/', workbench: '/' };
    return paths[hash.replace(/^#/, '')];
  }
  return { pages, get, children, navigation, legacy };
});
