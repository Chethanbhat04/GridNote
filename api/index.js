const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Create a connection pool using environment variables set in Vercel
const pool = mysql.createPool({
  host: process.env.DB_SERVER || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'CsNoteDB',
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  // Important for serverless: close idle connections faster
  enableKeepAlive: false,
});

// ─── Database Init ───────────────────────────────────────────────
let dbInitialized = false;

async function initDB() {
  if (dbInitialized) return;
  try {
    const connection = await pool.getConnection();

    await connection.query(`
      CREATE TABLE IF NOT EXISTS settings (
        setting_key VARCHAR(50) PRIMARY KEY,
        setting_value VARCHAR(255)
      )
    `);

    await connection.query(`
      CREATE TABLE IF NOT EXISTS notes (
        id VARCHAR(36) PRIMARY KEY,
        type VARCHAR(20) NOT NULL,
        title VARCHAR(255) NOT NULL,
        content LONGTEXT,
        tag VARCHAR(50),
        materials LONGTEXT,
        isPinned BOOLEAN DEFAULT FALSE,
        isLocked BOOLEAN DEFAULT FALSE,
        createdAt BIGINT NOT NULL,
        updatedAt BIGINT NOT NULL,
        deletedAt BIGINT
      )
    `);

    try { await connection.query('ALTER TABLE notes CHANGE gameTag tag VARCHAR(50)'); } catch (e) {}
    try { await connection.query('ALTER TABLE notes ADD COLUMN isPinned BOOLEAN DEFAULT FALSE'); } catch (e) {}
    try { await connection.query('ALTER TABLE notes ADD COLUMN isLocked BOOLEAN DEFAULT FALSE'); } catch (e) {}

    dbInitialized = true;
    console.log('Database initialized successfully');
    connection.release();
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
}

// ─── Routes ──────────────────────────────────────────────────────

app.get('/api/settings/password', async (req, res) => {
  await initDB();
  try {
    const [rows] = await pool.query('SELECT setting_value FROM settings WHERE setting_key = "master_password"');
    if (rows.length > 0 && rows[0].setting_value) {
      res.json({ hasPassword: true });
    } else {
      res.json({ hasPassword: false });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/settings/password', async (req, res) => {
  await initDB();
  try {
    const { password } = req.body;
    await pool.query(
      'INSERT INTO settings (setting_key, setting_value) VALUES ("master_password", ?) ON DUPLICATE KEY UPDATE setting_value = ?',
      [password, password]
    );
    res.json({ message: 'Password set' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/settings/verify-password', async (req, res) => {
  await initDB();
  try {
    const { password } = req.body;
    const [rows] = await pool.query('SELECT setting_value FROM settings WHERE setting_key = "master_password"');
    if (rows.length > 0 && rows[0].setting_value === password) {
      res.json({ success: true });
    } else {
      res.json({ success: false });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/notes', async (req, res) => {
  await initDB();
  try {
    const [rows] = await pool.query('SELECT * FROM notes');
    const parsedNotes = rows.map(note => ({
      ...note,
      isPinned: !!note.isPinned,
      isLocked: !!note.isLocked,
      materials: note.materials ? JSON.parse(note.materials) : null
    }));
    res.json(parsedNotes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/notes', async (req, res) => {
  await initDB();
  try {
    const { id, type, title, content, tag, materials, isPinned, isLocked, createdAt, updatedAt, deletedAt } = req.body;
    await pool.query(
      'INSERT INTO notes (id, type, title, content, tag, materials, isPinned, isLocked, createdAt, updatedAt, deletedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, type, title, content || '', tag || '', materials ? JSON.stringify(materials) : null, isPinned || false, isLocked || false, createdAt, updatedAt, deletedAt || null]
    );
    res.status(201).json({ message: 'Note created' });
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/notes/:id', async (req, res) => {
  await initDB();
  try {
    const { id } = req.params;
    const { title, content, tag, materials, isPinned, isLocked, updatedAt, deletedAt } = req.body;
    await pool.query(
      'UPDATE notes SET title = ?, content = ?, tag = ?, materials = ?, isPinned = ?, isLocked = ?, updatedAt = ?, deletedAt = ? WHERE id = ?',
      [title, content || '', tag || '', materials ? JSON.stringify(materials) : null, isPinned || false, isLocked || false, updatedAt, deletedAt || null, id]
    );
    res.json({ message: 'Note updated' });
  } catch (error) {
    console.error('Error updating note:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/notes/:id', async (req, res) => {
  await initDB();
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM notes WHERE id = ?', [id]);
    res.json({ message: 'Note deleted permanently' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ error: error.message });
  }
});

// Export as Vercel serverless function
module.exports = app;
