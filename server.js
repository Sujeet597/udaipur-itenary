// Udaipur trip server: serves the website and stores hotel votes in SQLite.
// Run:  node server.js        (Node 22.5+; uses the built-in node:sqlite, no npm install)
// Then open http://localhost:3000
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const PORT = process.env.PORT || 3000;
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'votes.db');
// Must match the ids in index.html's hotel list
const HOTELS = ['zostel', 'jagat', 'udaikothi', 'budget', 'lakend', 'radisson', 'trident'];

const db = new DatabaseSync(DB_FILE);
db.exec(`CREATE TABLE IF NOT EXISTS votes (
  voter_key  TEXT PRIMARY KEY,          -- lower-cased name: one vote per person
  voter_name TEXT NOT NULL,
  hotel_id   TEXT NOT NULL,
  voted_at   TEXT NOT NULL DEFAULT (datetime('now'))
)`);
const upsert = db.prepare(`INSERT INTO votes (voter_key, voter_name, hotel_id) VALUES (?, ?, ?)
  ON CONFLICT(voter_key) DO UPDATE SET voter_name = excluded.voter_name, hotel_id = excluded.hotel_id, voted_at = datetime('now')`);
const remove = db.prepare('DELETE FROM votes WHERE voter_key = ?');
const all = db.prepare('SELECT voter_name AS name, hotel_id AS hotel, voted_at AS at FROM votes ORDER BY voted_at');

const STATIC = { '/': 'index.html', '/index.html': 'index.html' };
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', ...cors });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 2000) { reject(new Error('too large')); req.destroy(); } });
    req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch (e) { reject(e); } });
  });
}

const cleanName = n => String(n || '').replace(/\s+/g, ' ').trim().slice(0, 30);

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'OPTIONS') return send(res, 204, '');

    if (url.pathname === '/api/votes' && req.method === 'GET') {
      return send(res, 200, { votes: all.all() });
    }

    if (url.pathname === '/api/vote' && req.method === 'POST') {
      const { name, hotel } = await readJson(req);
      const n = cleanName(name);
      if (!n) return send(res, 400, { error: 'Name is required' });
      if (hotel === null) remove.run(n.toLowerCase());               // take back my vote
      else if (HOTELS.includes(hotel)) upsert.run(n.toLowerCase(), n, hotel);
      else return send(res, 400, { error: 'Unknown hotel' });
      return send(res, 200, { votes: all.all() });
    }

    if (req.method === 'GET' && STATIC[url.pathname]) {
      const html = fs.readFileSync(path.join(__dirname, STATIC[url.pathname]), 'utf8');
      return send(res, 200, html, 'text/html');
    }

    send(res, 404, { error: 'Not found' });
  } catch (e) {
    send(res, 400, { error: 'Bad request' });
  }
}).listen(PORT, () => console.log(`Udaipur trip running at http://localhost:${PORT}  (votes in ${DB_FILE})`));
