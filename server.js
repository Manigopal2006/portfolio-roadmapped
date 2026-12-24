const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const routes = require('./public/routes');

const root = path.join(__dirname, 'public');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpeg': 'image/jpeg' };
const { handleApi } = require('./portfolio-api');

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    const result = await handleApi(url, req.method);
    return json(res, result.status, result.body);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
  if (/^\/spectate\/(startups|workbench)(?:\/|$)/.test(url.pathname)) {
    res.writeHead(302, { Location: '/' }); res.end(); return;
  }
  const page = routes.get(url.pathname);
  if (page && ['/simple', '/spectate', '/spectate/solar', '/spectate/commits'].includes(url.pathname.replace(/\/$/, ''))) {
    res.writeHead(302, { Location: page.path + url.search }); res.end(); return;
  }
  if (!page && !path.extname(url.pathname)) { res.writeHead(404); res.end('Page not found'); return; }
  const file = path.resolve(root, '.' + (page ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}).listen(process.env.PORT || 3000, () => console.log('Portfolio running on http://localhost:' + (process.env.PORT || 3000)));
