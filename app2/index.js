const http = require('http');
const fs = require('fs');

const FILE = 'notes.json';
if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, '[]');

const server = http.createServer((req, res) => {
  // 1. Home Page (Frontend HTML)
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <!DOCTYPE html>
      <html>
      <head><title>App 2 - Quick Notes</title></head>
      <body style="font-family: sans-serif; max-width: 500px; margin: 50px auto;">
        <h2>App 2: Quick Notes App (Port 3002)</h2>
        <input id="noteInput" type="text" placeholder="Write a quick note..." style="width: 70%; padding: 8px;" />
        <button onclick="addNote()" style="padding: 8px 12px;">Save</button>
        <ul id="list" style="margin-top: 20px; line-height: 1.8;"></ul>

        <script>
          async function loadNotes() {
            const res = await fetch('/notes');
            const notes = await res.json();
            document.getElementById('list').innerHTML = notes.map(n => '<li>' + n + '</li>').join('');
          }
          async function addNote() {
            const text = document.getElementById('noteInput').value;
            if (!text) return;
            await fetch('/notes', { method: 'POST', body: JSON.stringify({ text }) });
            document.getElementById('noteInput').value = '';
            loadNotes();
          }
          loadNotes();
        </script>
      </body>
      </html>
    `);
  }
  // 2. API: Saare notes fetch karna
  else if (req.method === 'GET' && req.url === '/notes') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(fs.readFileSync(FILE));
  }
  // 3. API: Naya note save karna
  else if (req.method === 'POST' && req.url === '/notes') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { text } = JSON.parse(body);
      const notes = JSON.parse(fs.readFileSync(FILE));
      notes.push(text);
      fs.writeFileSync(FILE, JSON.stringify(notes));
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });
  }
});

server.listen(3002, '0.0.0.0', () => {
  console.log('App 2 (Quick Notes) running on port 3002');
});
