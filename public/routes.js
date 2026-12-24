(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PortfolioRoutes = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const pages = [
    { path: '/', mode: 'spectate', type: 'solarHome', title: 'Solar model', label: 'Solar model' },
    { path: '/simple', mode: 'normal', type: 'home', title: 'Portfolio', label: 'Overview' },
    { path: '/normal/about', mode: 'normal', type: 'bio', title: 'About me', label: 'About me' },
    { path: '/normal/projects', mode: 'normal', type: 'projects', title: 'Projects', label: 'Projects' },
    { path: '/normal/credentials', mode: 'normal', type: 'credentials', title: 'Certificates', label: 'Credentials' },
    { path: '/normal/location', mode: 'normal', type: 'location', title: 'Hyderabad, India', label: 'Location' },
    { path: '/spectate/github', mode: 'spectate', type: 'github', title: 'GitHub activity', label: 'GitHub' },
    { path: '/spectate/commits', mode: 'spectate', type: 'commits', title: 'Recent commits', label: 'Commits', parent: '/spectate/github' },
    { path: '/spectate/repositories', mode: 'spectate', type: 'repositories', title: 'Repositories', label: 'Repositories', parent: '/spectate/github' },
    { path: '/spectate/leetcode', mode: 'spectate', type: 'leetcode', title: 'LeetCode', label: 'LeetCode' },
    { path: '/spectate/startups', mode: 'spectate', type: 'startups', title: 'Startup ideas', label: 'Startup ideas' },
    { path: '/spectate/workbench', mode: 'spectate', type: 'workbench', title: 'Undeployed work', label: 'Undeployed work' },
    ...[
      ['custom-os-microkernel', 'Custom OS Microkernel'],
      ['dynamic-headlight-management', 'Dynamic Headlight Management'],
      ['rotary-mechanical-adder-matrix', 'Rotary Mechanical Adder Matrix']
    ].flatMap(([slug, title], index) => [
      { path: '/normal/projects/' + slug, mode: 'normal', type: 'project', title, index, parent: '/normal/projects' },
      { path: '/spectate/workbench/' + slug, mode: 'spectate', type: 'workbenchItem', title, index, parent: '/spectate/workbench' }
    ]),
    ...[
      ['aws-solutions-architect', 'AWS Certified Solutions Architect – Associate'],
      ['matlab-onramp', 'MATLAB Onramp'],
      ['cloud-architecting', 'Cloud Architecting'],
      ['cloud-foundations', 'Cloud Foundations']
    ].map(([slug, title], index) => ({ path: '/normal/credentials/' + slug, mode: 'normal', type: 'credential', title, index, parent: '/normal/credentials' })),
    ...[
      ['motorsport-simulation-studio', 'Motorsport Simulation Studio'],
      ['embedded-systems-lab', 'Embedded Systems Lab']
    ].map(([slug, title], index) => ({ path: '/spectate/startups/' + slug, mode: 'spectate', type: 'startup', title, index, parent: '/spectate/startups' }))
  ];
  const byPath = new Map(pages.map(p => [p.path, p]));
  function get(path) {
    const normalized = path.length > 1 ? path.replace(/\/$/, '') : path;
    if (normalized === '/spectate' || normalized === '/spectate/solar') return byPath.get('/');
    return byPath.get(normalized);
  }
  function children(path) { return pages.filter(p => p.parent === path); }
  function navigation(mode) { return pages.filter(p => p.mode === mode && !p.parent); }
  function legacy(hash) {
    const paths = { home: '/', bio: '/normal/about', projects: '/normal/projects', credentials: '/normal/credentials',
      location: '/normal/location', github: '/spectate/github', leetcode: '/spectate/leetcode',
      startups: '/spectate/startups', workbench: '/spectate/workbench' };
    return paths[hash.replace(/^#/, '')];
  }
  return { pages, get, children, navigation, legacy };
});
