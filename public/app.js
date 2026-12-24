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
let effect = 'wave';
let frame;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function drawMatrix(time = 0) {
  const rect = canvas.getBoundingClientRect();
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
  const tick = Math.floor(time / 1000);
  ctx.clearRect(0, 0, width, height);
  lines.forEach((line, row) => {
    [...line].forEach((letter, col) => {
      const pattern = glyphs[letter];
      const intensity = reducedMotion.matches ? .9 : effect === 'sequential'
        ? ((tick % 9 === col) ? 1 : .56)
        : .68 + .32 * Math.cos((time / 1000 - col * .55) * Math.PI);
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
  if (!reducedMotion.matches) frame = requestAnimationFrame(drawMatrix);
}
function restartMatrix() {
  cancelAnimationFrame(frame);
  drawMatrix(performance.now());
}
new ResizeObserver(restartMatrix).observe(canvas);
reducedMotion.addEventListener('change', restartMatrix);

const content = {
  normal: [
    { id: 'bio', label: 'About me', kicker: 'Profile', title: 'About me', type: 'bio' },
    { id: 'projects', label: 'Projects', kicker: 'Selected work', title: 'Projects', type: 'projects' },
    { id: 'credentials', label: 'Credentials', kicker: 'Learning', title: 'Certificates', type: 'credentials' },
    { id: 'location', label: 'Location', kicker: 'Location', title: 'Hyderabad, India', type: 'location' }
  ],
  spectate: [
    { id: 'github', label: 'GitHub', kicker: 'Code', title: 'GitHub activity', type: 'github' },
    { id: 'leetcode', label: 'LeetCode', kicker: 'Practice', title: 'LeetCode', type: 'leetcode' },
    { id: 'startups', label: 'Startup ideas', kicker: 'Explorations', title: 'Startup ideas', type: 'startups' },
    { id: 'workbench', label: 'Undeployed work', kicker: 'Workbench', title: 'Undeployed work', type: 'workbench' }
  ]
};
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
function rows(items, status = 'PROJECT') {
  return '<div class="entry-list">' + items.map((p, i) => `
    <article class="entry-row">
      <div class="entry-number">${String(i + 1).padStart(2, '0')}</div>
      <div><div class="entry-label">${status}</div><h3>${p.name}</h3><p>${p.desc}</p>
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
    case 'projects': return rows(projects);
    case 'credentials': return '<div class="credential-list">' + credentials.map(([name, issuer]) => `<article class="credential-row"><span class="credential-mark" aria-hidden="true">✧</span><div><h3>${name}</h3><p>${issuer}</p></div></article>`).join('') + '</div>';
    case 'location': return `<p class="section-description">Based in Hyderabad, Telangana, India.</p>
      <img class="location-map" src="/hyderabad.svg" alt="Schematic map of Hyderabad showing nearby landmarks" loading="lazy">
      <button class="map-toggle" type="button" aria-expanded="false">Show interactive map</button>
      <a class="external-link" href="https://www.openstreetmap.org/?mlat=17.3850&amp;mlon=78.4867#map=12/17.3850/78.4867" target="_blank" rel="noopener noreferrer">Open map ↗</a>`;
    case 'github': return '<div id="github-feed" aria-live="polite"><p class="section-description">Loading public GitHub activity…</p></div>';
    case 'leetcode': return `<form id="leetcode-form" class="profile-form">
      <label for="leetcode-username">LeetCode username</label>
      <div><input id="leetcode-username" name="username" required pattern="[a-zA-Z0-9_-]{1,30}" maxlength="30" placeholder="Enter username"><button type="submit">Load profile</button></div>
      </form><div id="leetcode-feed" aria-live="polite"><p class="section-description">Enter a username to view public problem statistics.</p></div>`;
    case 'startups': return '<p class="section-description">Early ideas inspired by my interests in engineering and motorsport.</p>' + rows(startupIdeas, 'CONCEPT');
    case 'workbench': return '<p class="section-description">Systems projects from my workbench. Deployment status has not been confirmed.</p>' + rows(projects, 'WORKBENCH');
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
async function loadGithub() {
  const feed = document.querySelector('#github-feed');
  if (!feed) return;
  try {
    const data = await getJson('/api/github');
    if (!feed.isConnected) return;
    feed.innerHTML = `<a class="external-link" href="${githubLink(data.url)}" target="_blank" rel="noopener noreferrer">@${escapeHtml(data.username)} ↗</a>
      <div class="stats-line">${stat('Repositories', data.repos)}${stat('Followers', data.followers)}${stat('Following', data.following)}${stat('Stars', data.stars)}</div>
      <h3 class="subheading">Recent commits</h3>
      <p class="section-description">Public commits from recent repositories.</p>
      <div class="activity-list">${data.commits.length ? data.commits.map(c => `<a class="activity-row" href="${githubLink(c.url)}" target="_blank" rel="noopener noreferrer"><span class="activity-date">${dateLabel(c.date)}</span><span><strong>${escapeHtml(c.message)}</strong><small>${escapeHtml(c.repo)} · ${escapeHtml(c.sha.slice(0, 7))}</small></span><span>↗</span></a>`).join('') : '<p class="section-description">No recent public commits found in the sampled repositories.</p>'}</div>
      ${data.partial ? '<p class="section-description">Some repositories could not be loaded.</p>' : ''}
      <h3 class="subheading">Recently updated repositories</h3>
      <div class="activity-list">${data.recentRepos.map(r => `<a class="activity-row" href="${githubLink(r.url)}" target="_blank" rel="noopener noreferrer"><span class="activity-date">${dateLabel(r.updated)}</span><span><strong>${escapeHtml(r.name)}</strong><small>${escapeHtml(r.language || 'Repository')}</small></span><span>↗</span></a>`).join('')}</div>`;
  } catch {
    if (feed.isConnected) feed.innerHTML = '<p class="section-description">GitHub activity is unavailable right now.</p><a class="external-link" href="https://github.com/Manigopal2006" target="_blank" rel="noopener noreferrer">Visit GitHub ↗</a>';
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
    const username = saved || config.leetcodeUser;
    if (username && !input.value) { input.value = username; load(username); }
  } catch {
    if (saved && form.isConnected && !input.value) { input.value = saved; load(saved); }
  }
}
let mode = 'normal';
let observer;
function renderMode(next) {
  mode = next;
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  const entries = content[mode];
  document.querySelector('#section-nav').innerHTML = '<div class="nav-caption">CONTENTS</div>' + entries.map((e, i) =>
    `<a href="#${e.id}" class="${i === 0 ? 'active' : ''}"><span>${String(i + 1).padStart(2, '0')}</span>${e.label}</a>`).join('');
  document.querySelector('#sections').innerHTML = entries.map(e =>
    `<section class="panel" id="${e.id}"><div class="section-kicker">${e.kicker}</div><h2>${e.title}</h2>${bodyFor(e.type)}</section>`).join('');
  if (observer) observer.disconnect();
  const links = [...document.querySelectorAll('.section-nav a')];
  function activate(id) {
    links.forEach(a => {
      a.classList.toggle('active', a.hash === '#' + id);
      if (a.hash === '#' + id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  activate(entries[0].id);
  links.forEach(a => a.addEventListener('click', () => activate(a.hash.slice(1))));
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) activate(entry.target.id);
  }, { rootMargin: '-10% 0px -55% 0px' });
  document.querySelectorAll('#sections section').forEach(s => observer.observe(s));
  const mapToggle = document.querySelector('.map-toggle');
  if (mapToggle) mapToggle.addEventListener('click', () => {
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
  if (mode === 'spectate') { loadGithub(); loadLeetcode(); }
}
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  if (mode === button.dataset.mode) return;
  renderMode(button.dataset.mode);
  if (location.hash && location.hash !== '#home') history.replaceState(null, '', location.pathname + location.search);
}));
document.querySelectorAll('[data-effect]').forEach(button => button.addEventListener('click', () => {
  effect = button.dataset.effect;
  document.querySelectorAll('[data-effect]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  restartMatrix();
}));
const themeButton = document.querySelector('#theme');
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode');
  restartMatrix();
}
try { applyTheme(localStorage.getItem('portfolio-theme') === 'light' ? 'light' : 'dark'); }
catch { applyTheme('dark'); }
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try { localStorage.setItem('portfolio-theme', theme); } catch {}
});
function restoreSection() {
  const id = location.hash.slice(1);
  const next = content.spectate.some(entry => entry.id === id) ? 'spectate' : 'normal';
  if (next !== mode) renderMode(next);
  const target = document.getElementById(id);
  if (target) target.scrollIntoView();
}
renderMode(content.spectate.some(entry => entry.id === location.hash.slice(1)) ? 'spectate' : 'normal');
if (location.hash) requestAnimationFrame(restoreSection);
window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (content.spectate.some(entry => entry.id === id) && mode !== 'spectate' ||
      content.normal.some(entry => entry.id === id) && mode !== 'normal') restoreSection();
});
