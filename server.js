const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, 'public');
const githubUser = process.env.GITHUB_USERNAME || 'Manigopal2006';
const leetcodeUser = process.env.LEETCODE_USERNAME || '';
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const cache = new Map();

async function cached(key, load) {
  const entry = cache.get(key);
  if (entry && entry.expires > Date.now()) return entry.promise;
  const promise = load().catch(error => { cache.delete(key); throw error; });
  cache.set(key, { promise, expires: Date.now() + 10 * 60 * 1000 });
  return promise;
}

async function github(pathname) {
  const response = await fetch('https://api.github.com' + pathname, {
    headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'Manigopal-Portfolio' },
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('GitHub is currently unavailable');
  return response.json();
}

async function githubActivity() {
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(githubUser)) throw new Error('Invalid GitHub username');
  const [profile, repos] = await Promise.all([
    github('/users/' + githubUser),
    github('/users/' + githubUser + '/repos?type=owner&sort=pushed&per_page=100')
  ]);
  const recentRepos = repos.filter(r => !r.fork && !r.archived).slice(0, 8);
  const results = await Promise.allSettled(recentRepos.map(async repo => {
    const commits = await github('/repos/' + repo.full_name + '/commits?author=' + encodeURIComponent(githubUser) + '&per_page=5');
    return commits.map(c => ({
      sha: c.sha, message: c.commit.message.split('\n')[0],
      date: c.commit.author.date, url: c.html_url, repo: repo.name
    }));
  }));
  const commits = results.flatMap(r => r.status === 'fulfilled' ? r.value : [])
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 12);
  return {
    username: profile.login, url: profile.html_url, repos: profile.public_repos,
    followers: profile.followers, following: profile.following,
    stars: repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    recentRepos: recentRepos.slice(0, 5).map(r => ({
      name: r.name, description: r.description, language: r.language, url: r.html_url, updated: r.pushed_at
    })),
    commits, partial: results.some(r => r.status === 'rejected')
  };
}

async function leetcodeActivity(username) {
  const response = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Referer': 'https://leetcode.com/', 'User-Agent': 'Mozilla/5.0' },
    body: JSON.stringify({
      query: 'query getUserStats($username: String!) { matchedUser(username: $username) { username submitStats { acSubmissionNum { difficulty count } } } }',
      variables: { username }
    }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('LeetCode is currently unavailable');
  const result = await response.json();
  if (result.errors || !result.data?.matchedUser) throw new Error('LeetCode profile could not be found');
  return result.data.matchedUser;
}

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
    try {
      if (url.pathname === '/api/config') return json(res, 200, { githubUser, leetcodeUser });
      if (url.pathname === '/api/github') return json(res, 200, await cached('github', githubActivity));
      if (url.pathname === '/api/leetcode') {
        const username = url.searchParams.get('username') || leetcodeUser;
        if (!/^[a-zA-Z0-9_-]{1,30}$/.test(username)) return json(res, 400, { error: 'Enter a valid LeetCode username' });
        return json(res, 200, await cached('leetcode:' + username.toLowerCase(), () => leetcodeActivity(username)));
      }
      return json(res, 404, { error: 'Not found' });
    } catch (error) {
      return json(res, 502, { error: error.message || 'Service unavailable' });
    }
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
  const file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}).listen(process.env.PORT || 3000, () => console.log('Portfolio running on http://localhost:' + (process.env.PORT || 3000)));
