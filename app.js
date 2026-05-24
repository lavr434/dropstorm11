/* ============================================================
   DROPSTORM — app.js (Express Server)
   ============================================================ */

const express  = require('express');
const path     = require('path');
const fs       = require('fs');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── View engine ──
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Static files ──
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Load mock data ──
const DB_PATH = path.join(__dirname, 'db.json');
let db = {};
try { db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')); } catch(e) {
  db = { cases: [], items: [], users: [], history: [] };
}

// ── Mock user middleware (demo) ──
app.use((req, res, next) => {
  res.locals.user = {
    id: 1, username: 'DemoPlayer', balance: 284.36, avatar: null
  };
  res.locals.onlineCount = Math.floor(Math.random() * 100 + 1400);
  res.locals.recentDrops = db.recentDrops || [];
  next();
});

// ════════════════════════════════
// ROUTES
// ════════════════════════════════

// Home
app.get('/', (req, res) => {
  res.render('home', { cases: db.cases || [], page: 'home', pageTitle: 'Кейсы CS2' });
});

// Case open page
app.get('/open/:id', (req, res) => {
  const caseData = (db.cases || []).find(c => String(c.id) === req.params.id) || null;
  res.render('open', { caseData, page: 'home', pageTitle: caseData ? caseData.name : 'Кейс' });
});

// Inventory
app.get('/inventory', (req, res) => {
  res.render('inventory', { items: db.items || [], page: 'inventory', pageTitle: 'Инвентарь' });
});

// Contracts
app.get('/contracts', (req, res) => {
  res.render('contracts', { items: db.items || [], page: 'contracts', pageTitle: 'Контракты' });
});

// Upgrade
app.get('/upgrade', (req, res) => {
  res.render('upgrade', { items: db.items || [], page: 'upgrade', pageTitle: 'Апгрейд' });
});

// Wheel
app.get('/wheel', (req, res) => {
  res.render('wheel', { page: 'wheel', pageTitle: 'Колесо Фортуны' });
});

// Quests
app.get('/quests', (req, res) => {
  res.render('quests', { page: 'quests', pageTitle: 'Задания' });
});

// History
app.get('/history', (req, res) => {
  res.render('history', { history: db.history || [], page: 'history', pageTitle: 'История' });
});

// Settings
app.get('/settings', (req, res) => {
  res.render('settings', { page: 'settings', pageTitle: 'Настройки' });
});

// Auth
app.get('/login',  (req, res) => res.render('login',    { error: null }));
app.get('/register',(req, res) => res.render('register', { error: null }));
app.get('/logout', (req, res) => res.redirect('/login'));
app.get('/demo',   (req, res) => res.redirect('/'));

app.post('/login',    (req, res) => res.redirect('/'));
app.post('/register', (req, res) => res.redirect('/'));

// API: sell item
app.post('/sell/:id', (req, res) => res.json({ success: true, message: 'Предмет продан' }));

// API: open case
app.post('/api/open/:caseId', (req, res) => {
  const caseData = (db.cases || []).find(c => String(c.id) === req.params.caseId);
  if (!caseData) return res.json({ success: false, error: 'Кейс не найден' });
  const items = caseData.items || db.items || [];
  const winner = items[Math.floor(Math.random() * items.length)];
  res.json({ success: true, item: winner });
});

// 404
app.use((req, res) => {
  res.status(404).send(`
    <!DOCTYPE html><html><head><title>404</title>
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@700;900&display=swap" rel="stylesheet">
    <style>body{background:#0b0c14;color:#fff;font-family:Montserrat,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;flex-direction:column;gap:16px}
    h1{font-size:80px;font-weight:900;color:#f5c542;margin:0} p{color:#8a9ab5} a{color:#f5c542;font-weight:700}</style>
    </head><body><h1>404</h1><p>Страница не найдена</p><a href="/">← На главную</a></body></html>
  `);
});

app.listen(PORT, () => {
  console.log(`\x1b[33m⚡ DropStorm running at http://localhost:${PORT}\x1b[0m`);
});

module.exports = app;
