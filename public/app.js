const glyphs = {
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  G: ['01110','10001','10000','10111','10001','10001','01110'],
  I: ['11111','00100','00100','00100','00100','00100','11111'],
  K: ['10001','10010','10100','11000','10100','10010','10001'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'],
  N: ['10001','11001','11001','10101','10011','10011','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'],
  P: ['11110','10001','10001','11110','10000','10000','10000'],
  R: ['11110','10001','10001','11110','10100','10010','10001']
};
const canvas = document.querySelector('#matrix');
const ctx = canvas.getContext('2d');
const lines = ['MANIGOPAL', 'KAKKIRENI'];
let frame;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = reducedMotion.matches;
let elapsed = 0;
let lastFrameTime = null;
let animation;
function chooseNameAnimation() {
  animation = {
    effect: Math.random() < .5 ? 'wave' : 'sequential',
    direction: Math.random() < .5 ? 1 : -1,
    phase: Math.random() * Math.PI * 2
  };
  elapsed = 0;
}
chooseNameAnimation();
function drawMatrix(time = 0) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) { lastFrameTime = null; return; }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue('--accent').trim();
  const off = styles.getPropertyValue('--matrix-off').trim();
  const unit = width / 56;
  const yUnit = height / 16;
  if (!motionPaused && lastFrameTime !== null) elapsed += Math.min(100, Math.max(0, time - lastFrameTime));
  lastFrameTime = motionPaused ? null : time;
  if (elapsed >= 18000) chooseNameAnimation();
  const tick = Math.floor(elapsed / 1000);
  ctx.clearRect(0, 0, width, height);
  lines.forEach((line, row) => {
    [...line].forEach((letter, col) => {
      const pattern = glyphs[letter];
      const letterIndex = row * line.length + col;
      const activeLetter = animation.direction === 1 ? tick : 17 - tick;
      const intensity = motionPaused ? .94 : animation.effect === 'sequential'
        ? (activeLetter === letterIndex ? 1 : .68)
        : .82 + .18 * Math.cos(animation.phase + elapsed / 1000 * 2 - animation.direction * letterIndex * .55);
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 5; x++) {
          const lit = pattern[y][x] === '1';
          const px = (1.5 + col * 6 + x + .5) * unit;
          const py = (.5 + row * 8 + y + .5) * yUnit;
          ctx.beginPath();
          ctx.arc(px, py, Math.min(unit, yUnit) * .34, 0, Math.PI * 2);
          ctx.fillStyle = lit ? accent : off;
          ctx.globalAlpha = lit ? intensity : .68;
          if (lit && intensity > .8 && document.documentElement.dataset.theme === 'dark') {
            ctx.shadowColor = accent;
            ctx.shadowBlur = unit * 1.5 * (intensity - .65);
          } else ctx.shadowBlur = 0;
          ctx.fill();
        }
      }
    });
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  if (!motionPaused) frame = requestAnimationFrame(drawMatrix);
}
function restartMatrix() {
  cancelAnimationFrame(frame);
  drawMatrix(performance.now());
}
new ResizeObserver(restartMatrix).observe(canvas);
const motionButton = document.querySelector('#motion-toggle');
function updateMotionControl() {
  motionButton.textContent = motionPaused ? 'Play animation' : 'Pause animation';
  motionButton.setAttribute('aria-label', (motionPaused ? 'Play' : 'Pause') + ' name animation');
}
motionButton.addEventListener('click', () => {
  motionPaused = !motionPaused;
  lastFrameTime = null;
  updateMotionControl();
  restartMatrix();
});
reducedMotion.addEventListener('change', () => {
  motionPaused = reducedMotion.matches;
  lastFrameTime = null;
  updateMotionControl();
  restartMatrix();
});
updateMotionControl();

const projects = [
  { name: 'Custom OS Microkernel', desc: 'A custom microkernel exploring local thread execution, process snapshots and interrupt-driven I/O.', tags: ['C', 'C++', 'Linux', 'IPC'] },
  { name: 'Dynamic Headlight Management', desc: 'A predictive model for adjusting headlight intensity using ambient light and PWM control.', tags: ['C++', 'MATLAB', 'Embedded RTOS'] },
  { name: 'Rotary Mechanical Adder Matrix', desc: 'A Curta-inspired mechanical calculator exploring multi-roller state transitions and deterministic outputs.', tags: ['Kinematics', 'Mechanical modeling'] }
];
const credentials = [
  ['AWS Certified Solutions Architect – Associate', 'Amazon Web Services'],
  ['MATLAB Onramp', 'MathWorks'],
  ['Cloud Architecting', 'AWS Academy Graduate'],
  ['Cloud Foundations', 'AWS Academy Graduate']
];
const startupIdeas = [
  { name: 'Motorsport Simulation Studio', desc: 'An exploratory idea for tools that help enthusiasts visualize vehicle dynamics and race engineering concepts.', tags: ['Simulation', 'Motorsport'] },
  { name: 'Embedded Systems Lab', desc: 'A concept for a learning environment that brings embedded models and hardware behavior into one workspace.', tags: ['Education', 'Embedded systems'] }
];
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function githubLink(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'github.com' ? escapeHtml(parsed.href) : 'https://github.com/Manigopal2006';
  } catch { return 'https://github.com/Manigopal2006'; }
}
function dateLabel(date) {
  if (!date) return 'Unknown date';
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? 'Unknown date' : value.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
function routeLink(path, label, className = '') {
  return `<a data-route href="${escapeHtml(path)}" class="${className}">${escapeHtml(label)}</a>`;
}
function rows(items, status, parent) {
  const children = PortfolioRoutes.children(parent);
  return '<div class="entry-list">' + items.map((p, i) => `
    <article class="entry-row">
      <div class="entry-number">${String(i + 1).padStart(2, '0')}</div>
      <div><div class="entry-label">${status}</div><h3>${children[i] ? routeLink(children[i].path, p.name) : escapeHtml(p.name)}</h3><p>${p.desc}</p>
      <div class="tags">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div></div>
    </article>`).join('') + '</div>';
}
function bodyFor(type) {
  switch (type) {
    case 'bio': return `
      <p class="bio-text">I’m Manigopal, a Computer Science student at VIT-AP University with a curiosity for systems, embedded engineering and data science. I enjoy building tools that bring ideas from the drawing board into working software. Outside of coding, I follow Formula 1 and motorsport engineering.</p>
      <div class="meta-grid">
        <div><div class="meta-label">Education</div><div class="meta-value">VIT-AP University</div></div>
        <div><div class="meta-label">Degree</div><div class="meta-value">B.Tech CSE · 2027</div></div>
        <div><div class="meta-label">Based in</div><div class="meta-value">Hyderabad, India</div></div>
      </div>`;
    case 'projects': return rows(projects, 'PROJECT', '/normal/projects');
    case 'credentials': return '<div class="credential-list">' + credentials.map(([name, issuer], i) => `<article class="credential-row"><span class="credential-mark" aria-hidden="true">✧</span><div><h3>${routeLink(PortfolioRoutes.children('/normal/credentials')[i].path, name)}</h3><p>${issuer}</p></div></article>`).join('') + '</div>';
    case 'location': return `<p class="section-description">Based in Hyderabad, Telangana, India.</p>
      <img class="location-map" src="/hyderabad.svg" alt="Schematic map of Hyderabad showing nearby landmarks" loading="lazy">
      <button class="map-toggle" type="button" aria-expanded="false">Show interactive map</button>
      <a class="external-link" href="https://www.openstreetmap.org/?mlat=17.3850&amp;mlon=78.4867#map=12/17.3850/78.4867" target="_blank" rel="noopener noreferrer">Open map ↗</a>`;
    case 'github':
    case 'solar':
    case 'commits':
    case 'repositories': return '<div id="github-feed" aria-live="polite"><p class="section-description">Loading public GitHub activity…</p></div>';
    case 'leetcode': return `<form id="leetcode-form" class="profile-form">
      <label for="leetcode-username">LeetCode username</label>
      <div><input id="leetcode-username" name="username" required pattern="[a-zA-Z0-9_-]{1,30}" maxlength="30" placeholder="Enter username"><button type="submit">Load profile</button></div>
      </form><div id="leetcode-feed" aria-live="polite"><p class="section-description">Enter a username to view public problem statistics.</p></div>`;
    case 'startups': return '<p class="section-description">Early ideas inspired by my interests in engineering and motorsport.</p>' + rows(startupIdeas, 'CONCEPT', '/spectate/startups');
    case 'workbench': return '<p class="section-description">Systems projects from my workbench. Deployment status has not been confirmed.</p>' + rows(projects, 'WORKBENCH', '/spectate/workbench');
    default: return '';
  }
}

async function getJson(url) {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Service unavailable');
  return data;
}
function stat(label, value) {
  return `<div><div class="meta-label">${escapeHtml(label)}</div><div class="stat-value">${escapeHtml(value)}</div></div>`;
}
function githubTopics() {
  return '<div class="topic-links">' + PortfolioRoutes.children('/spectate/github').map(p => routeLink(p.path, p.label + ' →')).join('') + '</div>';
}
function activityRows(items, kind) {
  if (!items.length) return '<p class="section-description">No public activity found in the available sample.</p>';
  return '<div class="activity-list">' + items.map(item => {
    const commit = kind === 'commits';
    const title = commit ? item.message : item.name;
    const subtitle = commit ? item.repo + ' · ' + item.sha.slice(0, 7) : item.language || 'Repository';
    return `<a class="activity-row" href="${githubLink(item.url)}" target="_blank" rel="noopener noreferrer"><span class="activity-date">${dateLabel(commit ? item.date : item.updated)}</span><span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(subtitle)}</small></span><span>↗</span></a>`;
  }).join('') + '</div>';
}
async function loadGithub(page) {
  const feed = document.querySelector('#github-feed');
  try {
    const data = await getJson('/api/github');
    if (currentPage !== page) return;
    if (!feed || !feed.isConnected) return;
    if (page.type === 'solarHome') {
      feed.innerHTML = '<div id="solar-model"></div>';
      mountSolarView(feed.querySelector('#solar-model'), data);
    } else if (page.type === 'github') {
      feed.innerHTML = `<a class="external-link" href="${githubLink(data.url)}" target="_blank" rel="noopener noreferrer">@${escapeHtml(data.username)} ↗</a>
        <div class="stats-line">${stat('Repositories', data.repos)}${stat('Followers', data.followers)}${stat('Following', data.following)}${stat('Stars', data.stars)}</div>${githubTopics()}`;
    } else if (page.type === 'solar') {
      feed.innerHTML = '<div id="solar-model"></div>';
      mountSolarView(feed.querySelector('#solar-model'), data);
    } else if (page.type === 'commits') {
      feed.innerHTML = '<p class="section-description">Recent public commits from the sampled repositories.</p>' + activityRows(data.commits, 'commits');
    } else if (page.type === 'repositories') {
      feed.innerHTML = '<p class="section-description">Public repositories ordered by recent updates.</p>' + activityRows(data.solarRepos || data.recentRepos, 'repositories');
    }
    if (data.partial && page.type !== 'github') feed?.insertAdjacentHTML('beforeend', '<p class="section-description">Some repository activity could not be loaded.</p>');
  } catch {
    if (feed?.isConnected) feed.innerHTML = '<p class="section-description">GitHub activity is unavailable right now.</p><a class="external-link" href="https://github.com/Manigopal2006" target="_blank" rel="noopener noreferrer">Visit GitHub ↗</a>';
  }
}
async function loadLeetcode() {
  const form = document.querySelector('#leetcode-form');
  if (!form) return;
  const input = form.elements.username;
  const feed = document.querySelector('#leetcode-feed');
  let requestId = 0;
  async function load(username) {
    const current = ++requestId;
    feed.innerHTML = '<p class="section-description">Loading LeetCode profile…</p>';
    try {
      const data = await getJson('/api/leetcode?username=' + encodeURIComponent(username));
      if (!feed.isConnected || current !== requestId) return;
      const counts = data.submitStats?.acSubmissionNum || [];
      feed.innerHTML = `<a class="external-link" href="https://leetcode.com/u/${encodeURIComponent(data.username)}/" target="_blank" rel="noopener noreferrer">@${escapeHtml(data.username)} ↗</a>
        <div class="stats-line">${counts.map(c => stat(c.difficulty === 'All' ? 'Total solved' : c.difficulty, c.count)).join('')}</div>`;
    } catch {
      if (feed.isConnected && current === requestId) feed.innerHTML = '<p class="section-description">Could not load this profile. Check the username or try again later.</p>';
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const username = input.value.trim();
    if (!username) return;
    try { localStorage.setItem('portfolio-leetcode', username); } catch {}
    load(username);
  });
  let saved = '';
  try { saved = localStorage.getItem('portfolio-leetcode') || ''; } catch {}
  try {
    const config = await getJson('/api/config');
    if (!form.isConnected) return;
    const username = saved || config.leetcodeUser || 'manigopal_Kakkireni';
    if (username && !input.value) { input.value = username; load(username); }
  } catch {
    if (saved && form.isConnected && !input.value) { input.value = saved; load(saved); }
  }
}
let mode = 'normal';
let currentPage;
function detailBody(page) {
  if (page.type === 'credential') {
    const [name, issuer] = credentials[page.index];
    return `<div class="detail-copy"><div class="meta-label">Credential</div><h2>${escapeHtml(name)}</h2><p>Issued by ${escapeHtml(issuer)}.</p></div>`;
  }
  const item = (page.type === 'startup' ? startupIdeas : projects)[page.index];
  const label = page.type === 'startup' ? 'Concept' : page.type === 'workbenchItem' ? 'Workbench' : 'Project';
  return `<div class="detail-copy"><div class="meta-label">${label}</div><p class="bio-text">${escapeHtml(item.desc)}</p>
    <div class="tags">${item.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div></div>`;
}
function breadcrumbs(page) {
  const trail = [];
  let parent = page.parent && PortfolioRoutes.get(page.parent);
  while (parent) {
    trail.unshift(routeLink(parent.path, parent.label));
    parent = parent.parent && PortfolioRoutes.get(parent.parent);
  }
  const home = page.mode === 'normal' ? '/simple' : '/';
  return `<div class="breadcrumbs">${routeLink(home, 'Home')}${trail.map(link => '<span aria-hidden="true">/</span>' + link).join('')}<span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(page.label || page.title)}</span></div>`;
}
function bindMap() {
  const mapToggle = document.querySelector('.map-toggle');
  if (!mapToggle) return;
  mapToggle.addEventListener('click', () => {
    const existing = document.querySelector('.interactive-map');
    if (existing) {
      existing.remove();
      document.querySelector('img.location-map').hidden = false;
      mapToggle.textContent = 'Show interactive map';
      mapToggle.setAttribute('aria-expanded', 'false');
    } else {
      const map = document.createElement('iframe');
      map.className = 'location-map interactive-map';
      map.title = 'Interactive OpenStreetMap of Hyderabad';
      map.src = 'https://www.openstreetmap.org/export/embed.html?bbox=78.35%2C17.30%2C78.60%2C17.48&layer=mapnik&marker=17.3850%2C78.4867';
      document.querySelector('img.location-map').hidden = true;
      mapToggle.before(map);
      mapToggle.textContent = 'Show schematic map';
      mapToggle.setAttribute('aria-expanded', 'true');
    }
  });
}
const expandedSections = new Set();
function navId(path) { return 'nav-' + (path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'); }
function renderNavigation(page) {
  let ancestor = page;
  while (ancestor.parent) {
    expandedSections.add(ancestor.parent);
    ancestor = PortfolioRoutes.get(ancestor.parent);
    if (!ancestor) break;
  }
  function entryHtml(entry) {
    const children = PortfolioRoutes.children(entry.path);
    const active = entry.path === page.path;
    const id = navId(entry.path);
    const open = expandedSections.has(entry.path);
    return `<div class="nav-branch">
      <div class="nav-row">
        <a data-route href="${entry.path}" class="${active ? 'active' : ''}" ${active ? 'aria-current="page"' : ''}>${escapeHtml(entry.label)}</a>
        ${children.length ? `<button class="nav-expand" type="button" data-expand="${entry.path}" aria-label="${escapeHtml((open ? 'Collapse ' : 'Expand ') + entry.label)}" aria-expanded="${open}" aria-controls="${id}"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ''}
      </div>
      ${children.length ? `<div class="nav-children" id="${id}" ${open ? '' : 'hidden'}>${children.map(entryHtml).join('')}</div>` : ''}
    </div>`;
  }
  const nav = document.querySelector('#section-nav');
  nav.innerHTML = `<div class="nav-caption">Explore</div>
    <button class="nav-mobile-toggle" type="button" aria-expanded="false" aria-controls="nav-tree">Explore sections <span>⌄</span></button>
    <div class="nav-tree" id="nav-tree">${PortfolioRoutes.navigation(page.mode).map(entryHtml).join('')}</div>`;
  nav.querySelectorAll('[data-expand]').forEach(button => button.addEventListener('click', () => {
    const path = button.dataset.expand;
    const open = !expandedSections.has(path);
    if (open) expandedSections.add(path); else expandedSections.delete(path);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', (open ? 'Collapse ' : 'Expand ') + PortfolioRoutes.get(path).label);
    document.getElementById(navId(path)).hidden = !open;
  }));
  const mobile = nav.querySelector('.nav-mobile-toggle');
  mobile.addEventListener('click', () => {
    const open = mobile.getAttribute('aria-expanded') !== 'true';
    mobile.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('mobile-open', open);
  });
  nav.classList.remove('mobile-open');
}
function renderPage(page, focus = false) {
  currentPage = page;
  mode = page.mode;
  const home = page.type === 'home' || page.type === 'solarHome';
  const solarHome = page.type === 'solarHome';
  document.body.dataset.page = solarHome ? 'solar-home' : home ? 'home' : 'topic';
  document.querySelector('.hero').hidden = !home;
  lastFrameTime = null;
  if (home) restartMatrix(); else cancelAnimationFrame(frame);
  document.title = solarHome ? 'Manigopal Kakkireni | Solar model' : home ? 'Manigopal Kakkireni | Portfolio' : page.title + ' | Manigopal Kakkireni';
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  renderNavigation(page);
  const area = document.querySelector('#sections');
  if (solarHome) {
    area.innerHTML = `<section class="solar-landing"><div class="solar-heading"><div><p class="section-kicker">GitHub activity</p>
      <h2>Repository solar model</h2></div>${routeLink('/spectate/github', 'GitHub activity →', 'solar-activity-link')}</div>
      ${bodyFor('solar')}</section>`;
  } else if (home) {
    area.innerHTML = `<section class="panel"><p class="section-kicker">Profile</p><h2>About me</h2>${bodyFor('bio')}
      <div class="topic-links">${PortfolioRoutes.navigation('normal').filter(p => p.type !== 'home').map(p => routeLink(p.path, p.label + ' →')).join('')}</div></section>`;
  } else {
    const detail = ['project', 'credential', 'startup', 'workbenchItem'].includes(page.type);
    area.innerHTML = `${breadcrumbs(page)}<section class="panel">
      <p class="section-kicker">${escapeHtml(mode === 'normal' ? 'Portfolio' : 'Solar view')}</p>
      <h1 class="page-title" tabindex="-1">${escapeHtml(page.title)}</h1>
      ${detail ? detailBody(page) : bodyFor(page.type)}</section>`;
  }
  bindMap();
  if (mode === 'spectate' && (solarHome || ['github', 'solar', 'commits', 'repositories'].includes(page.type))) loadGithub(page);
  if (page.type === 'leetcode') loadLeetcode();
  if (focus) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    (home ? document.querySelector('#name-heading') : area.querySelector('.page-title'))?.focus({ preventScroll: true });
  }
}
function navigate(path) {
  const page = PortfolioRoutes.get(path);
  if (!page) return;
  if (location.pathname !== page.path || location.hash) history.pushState(null, '', page.path);
  renderPage(page, true);
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-route]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || !PortfolioRoutes.get(url.pathname)) return;
  event.preventDefault();
  navigate(url.pathname);
});
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  navigate(button.dataset.mode === 'normal' ? '/simple' : '/');
}));
const themeButton = document.querySelector('#theme');
const colorInput = document.querySelector('#accent-color');
function applyColor(color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return;
  document.documentElement.style.setProperty('--tone', color);
  colorInput.value = color;
  restartMatrix();
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
  restartMatrix();
}
try {
  applyTheme(localStorage.getItem('portfolio-theme') === 'light' ? 'light' : 'dark');
  applyColor(localStorage.getItem('portfolio-color') || '#d6b98b');
} catch { applyTheme('dark'); }
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try { localStorage.setItem('portfolio-theme', theme); } catch {}
});
colorInput.addEventListener('input', () => {
  applyColor(colorInput.value);
  try { localStorage.setItem('portfolio-color', colorInput.value); } catch {}
});
function pageFromLocation() {
  return PortfolioRoutes.get(location.pathname) || PortfolioRoutes.get('/') ;
}
const legacyPath = location.pathname === '/' && PortfolioRoutes.legacy(location.hash);
if (legacyPath) history.replaceState(null, '', legacyPath);
renderPage(pageFromLocation());
window.addEventListener('popstate', () => {
  renderPage(pageFromLocation());
  window.scrollTo({ top: 0, behavior: 'instant' });
});
