const githubUser = process.env.GITHUB_USERNAME || 'Manigopal2006';
const leetcodeUser = process.env.LEETCODE_USERNAME || 'manigopal_Kakkireni';

const cache = new Map();

async function cached(key, load) {
  const entry = cache.get(key);
  if (entry && entry.expires > Date.now()) return entry.promise;
  const promise = load().catch(error => { cache.delete(key); throw error; });
  const entryToCache = { promise, expires: Date.now() + 10 * 60 * 1000 };
  cache.set(key, entryToCache);
  promise.then(value => {
    if (value?.offlineSnapshot) entryToCache.expires = Date.now() + 30000;
  }, () => {});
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
  const repositories = repos.filter(r => !r.fork && !r.archived).slice(0, 12).map(r => ({
    name: r.name, description: r.description, language: r.language, url: r.html_url, updated: r.pushed_at || r.updated_at
  }));
  return {
    username: profile.login, url: profile.html_url, repos: profile.public_repos,
    followers: profile.followers, following: profile.following,
    stars: repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    repositories, recentRepos: repositories.slice(0, 5)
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

async function handleApi(url, method = 'GET') {
  if (method !== 'GET') return { status: 405, body: { error: 'Method not allowed' } };
  try {
    if (url.pathname === '/api/config') return { status: 200, body: { githubUser, leetcodeUser } };
    if (url.pathname === '/api/github') {
      const activity = await cached('github', async () => {
        try { return await githubActivity(); }
        catch (error) {
          if (githubUser.toLowerCase() !== 'manigopal2006') throw error;
          const snapshot = require('./github-snapshot.json');
          return { ...snapshot, offlineSnapshot: true };
        }
      });
      return { status: 200, body: activity };
    }
    if (url.pathname === '/api/leetcode') {
      const username = url.searchParams.get('username') || leetcodeUser;
      if (!/^[a-zA-Z0-9_-]{1,30}$/.test(username)) return { status: 400, body: { error: 'Enter a valid LeetCode username' } };
      return { status: 200, body: await cached('leetcode:' + username.toLowerCase(), () => leetcodeActivity(username)) };
    }
    return { status: 404, body: { error: 'Not found' } };
  } catch (error) {
    return { status: 502, body: { error: error.message || 'Service unavailable' } };
  }
}
module.exports = { handleApi };
