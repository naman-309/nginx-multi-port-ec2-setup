const http = require('http');
const url = require('url');

const links = {}; // Memory me URLs store karne ke liye

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);

  // 1. Home Page (Frontend HTML)
  if (req.method === 'GET' && parsedUrl.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html>
      <head><title>App 1 - URL Shortener</title></head>
      <body style="font-family: sans-serif; max-width: 500px; margin: 50px auto;">
        <h2>App 1: Simple URL Shortener (Port 3001)</h2>
        <input id="longUrl" type="text" placeholder="https://google.com" style="width: 70%; padding: 8px;" />
        <button onclick="shorten()" style="padding: 8px 12px;">Shorten</button>
        <p id="result" style="margin-top: 20px; font-weight: bold;"></p>

        <script>
          async function shorten() {
            const longUrl = document.getElementById('longUrl').value;
            const res = await fetch('/shorten?url=' + encodeURIComponent(longUrl));
            const data = await res.json();
            const shortLink = window.location.origin + '/' + data.code;
            document.getElementById('result').innerHTML = 'Short URL: <a href="' + shortLink + '" target="_blank">' + shortLink + '</a>';
          }
        </script>
      </body>
      </html>
    `);
  }
  // 2. API: Short URL generate karna
  else if (req.method === 'GET' && parsedUrl.pathname === '/shorten') {
    const originalUrl = parsedUrl.query.url;
    const code = Math.random().toString(36).substring(2, 7);
    links[code] = originalUrl;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ code }));
  }
  // 3. Redirect: Short code kholne par original URL par bhejna
  else {
    const code = parsedUrl.pathname.slice(1);
    if (links[code]) {
      res.writeHead(302, { Location: links[code] });
      res.end();
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Short URL not found');
    }
  }
});

server.listen(3001, '0.0.0.0', () => {
  console.log('App 1 (URL Shortener) running on port 3001');
});
