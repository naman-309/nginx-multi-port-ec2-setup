const http = require('http');
const os = require('os');

const server = http.createServer((req, res) => {
  // 1. Home Page (Frontend HTML)
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html>
      <head><title>App 3 - Server Health</title></head>
      <body style="font-family: sans-serif; max-width: 500px; margin: 50px auto;">
        <h2>App 3: EC2 Server Health (Port 3003)</h2>
        <button onclick="loadStats()" style="padding: 8px 12px;">Refresh Stats</button>
        <div id="stats" style="margin-top: 20px; line-height: 1.8; background: #f4f4f4; padding: 15px; border-radius: 6px;"></div>

        <script>
          async function loadStats() {
            const res = await fetch('/stats');
            const data = await res.json();
            document.getElementById('stats').innerHTML =
              '<b>Hostname:</b> ' + data.hostname + '<br>' +
              '<b>Uptime:</b> ' + data.uptime + ' seconds<br>' +
              '<b>Free RAM:</b> ' + data.freeMem + ' MB / ' + data.totalMem + ' MB<br>' +
              '<b>CPU Cores:</b> ' + data.cpus;
          }
          loadStats();
        </script>
      </body>
      </html>
    `);
  }
  // 2. API: Live Server Stats fetch karna
  else if (req.method === 'GET' && req.url === '/stats') {
    const stats = {
      hostname: os.hostname(),
      uptime: Math.floor(os.uptime()),
      freeMem: Math.round(os.freemem() / 1024 / 1024),
      totalMem: Math.round(os.totalmem() / 1024 / 1024),
      cpus: os.cpus().length
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(stats));
  }
});

server.listen(3003, '0.0.0.0', () => {
  console.log('App 3 (Server Health) running on port 3003');
});
