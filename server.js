require('dotenv').config();
const express = require('express');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'changeme';
const IP_SECRET = process.env.IP_SECRET || 'replace_with_strong_secret';
const BAD_WORDS = (process.env.BAD_WORDS || '').split(',').filter(Boolean).map(s=>s.trim().toLowerCase());

// ensure data folder exists
if (!fs.existsSync(path.join(__dirname, 'data'))) fs.mkdirSync(path.join(__dirname, 'data'));

// DB init
const db = new sqlite3.Database(path.join(__dirname, 'data', 'data.db'));
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// rate limiter
const postLimiter = rateLimit({
  windowMs: 30 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '太快了，請稍等' }
});

// POST new comment
app.post('/api/comments', postLimiter, (req,res)=>{
  const content = (req.body.content||'').toString().slice(0,2000);
  if(!content || content.trim().length===0) return res.status(400).json({error:'留言不能空白'});
  if(BAD_WORDS.some(w=>w && content.toLowerCase().includes(w))) return res.status(400).json({error:'含有不當文字'});
  db.run(`INSERT INTO comments (content) VALUES (?)`, [content], function(err){
    if(err) return res.status(500).json({error:'DB錯誤'});
    res.json({ok:true});
  });
});

// 後台列表
app.get('/api/admin/list', (req,res)=>{
  const token = req.headers['x-admin-token'];
  if(token!==ADMIN_TOKEN) return res.status(403).json({error:'Forbidden'});
  db.all(`SELECT id, content, created_at FROM comments ORDER BY created_at DESC`, [], (err, rows)=>{
    if(err) return res.status(500).json({error:'DB錯誤'});
    res.json(rows);
  });
});

// 後台刪除
app.post('/api/admin/remove', (req,res)=>{
  const token = req.headers['x-admin-token'];
  if(token!==ADMIN_TOKEN) return res.status(403).json({error:'Forbidden'});
  const id = parseInt(req.body.id);
  if(!id) return res.status(400).json({error:'ID錯誤'});
  db.run(`DELETE FROM comments WHERE id=?`, [id], function(err){
    if(err) return res.status(500).json({error:'DB錯誤'});
    res.json({ok:true});
  });
});

app.listen(PORT, ()=>console.log(`Server running on port ${PORT}`));
