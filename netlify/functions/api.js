const { handleApi } = require('../../portfolio-api');

exports.handler = async function handler(event) {
  // The rewrite can expose either the original path or the function path.
  const endpoint = (event.path || '').split('/').filter(Boolean).pop();
  const url = new URL('/api/' + encodeURIComponent(endpoint || ''), 'https://portfolio.local');
  for (const [key, value] of Object.entries(event.queryStringParameters || {})) {
    if (value != null) url.searchParams.set(key, value);
  }
  const result = await handleApi(url, event.httpMethod);
  return {
    statusCode: result.status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    body: JSON.stringify(result.body)
  };
};
