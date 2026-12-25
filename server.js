require('dotenv').config();
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');

const app = express();
const PORT = process.env.PORT || 3000;
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Built-in password hashing (no extra package needed)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// 1. Setup SQLite Database (todo.db)
const db = new sqlite3.Database('./todo.db');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      login_count INTEGER DEFAULT 0,
      last_login TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS login_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      login_time TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      task_date TEXT NOT NULL,
      task_time TEXT DEFAULT '',
      priority TEXT DEFAULT 'Medium',
      category TEXT DEFAULT 'Personal',
      is_completed INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Safely add priority & category columns if upgrading an older todo.db
  db.run(`ALTER TABLE tasks ADD COLUMN priority TEXT DEFAULT 'Medium'`, () => {});
  db.run(`ALTER TABLE tasks ADD COLUMN category TEXT DEFAULT 'Personal'`, () => {});

  db.run(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);
});

// 2. Create Account (Register)
app.post('/api/register', (req, res) => {
  const username = (req.body.username || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters.' });
  }

  const hash = hashPassword(password);

  db.run(
    'INSERT INTO users (username, password_hash, login_count, last_login) VALUES (?, ?, 0, NULL)',
    [username, hash],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ error: 'That username is already taken. Please log in.' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: 'Account created successfully! Please log in.', username });
    }
  );
});

// 3. Login (Verify Username & Password + Record Login History)
app.post('/api/login', (req, res) => {
  const username = (req.body.username || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const hash = hashPassword(password);

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: 'Account not found. Please create an account first.' });
    if (user.password_hash !== hash) return res.status(401).json({ error: 'Incorrect password.' });

    const newCount = user.login_count + 1;
    db.run(
      'UPDATE users SET login_count = ?, last_login = ? WHERE id = ?',
      [newCount, now, user.id],
      () => {
        db.run('INSERT INTO login_history (user_id, login_time) VALUES (?, ?)', [user.id, now]);
        res.json({
          id: user.id,
          username: user.username,
          login_count: newCount,
          last_login: now,
        });
      }
    );
  });
});

// 4. Get tasks for a specific user & date
app.get('/api/tasks', (req, res) => {
  const { user_id, date } = req.query;
  db.all(
    `SELECT * FROM tasks 
     WHERE user_id = ? AND task_date = ? 
     ORDER BY is_completed ASC, task_time ASC, id ASC`,
    [user_id, date],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// 5. Get full task & login history for a user
app.get('/api/history/:user_id', (req, res) => {
  const { user_id } = req.params;

  db.get('SELECT id, username, login_count, last_login FROM users WHERE id = ?', [user_id], (err, user) => {
    if (err || !user) return res.status(404).json({ error: 'User not found' });

    db.all(
      'SELECT login_time FROM login_history WHERE user_id = ? ORDER BY id DESC LIMIT 10',
      [user_id],
      (err, logins) => {
        if (err) return res.status(500).json({ error: err.message });

        db.all(
          'SELECT * FROM tasks WHERE user_id = ? ORDER BY task_date DESC, task_time ASC, id DESC',
          [user_id],
          (err, tasks) => {
            if (err) return res.status(500).json({ error: err.message });

            const total = tasks.length;
            const completed = tasks.filter((t) => t.is_completed === 1).length;
            res.json({
              user,
              stats: { total, completed, pending: total - completed },
              logins,
              tasks,
            });
          }
        );
      }
    );
  });
});

// 6. Add a new task
app.post('/api/tasks', (req, res) => {
  const { user_id, title, task_date, task_time, priority, category } = req.body;
  if (!user_id || !title || !task_date) {
    return res.status(400).json({ error: 'user_id, title, and task_date are required' });
  }

  const taskPriority = priority || 'Medium';
  const taskCategory = category || 'Personal';

  db.run(
    `INSERT INTO tasks (user_id, title, task_date, task_time, priority, category) VALUES (?, ?, ?, ?, ?, ?)`,
    [user_id, title.trim(), task_date, task_time || '', taskPriority, taskCategory],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        id: this.lastID,
        user_id,
        title: title.trim(),
        task_date,
        task_time: task_time || '',
        priority: taskPriority,
        category: taskCategory,
        is_completed: 0,
      });
    }
  );
});

// 7. Update an existing task (Inline Edit)
app.patch('/api/tasks/:id', (req, res) => {
  const { title, task_date, task_time, priority, category } = req.body;
  if (!title || !task_date) {
    return res.status(400).json({ error: 'title and task_date are required' });
  }

  db.run(
    `UPDATE tasks SET title = ?, task_date = ?, task_time = ?, priority = ?, category = ? WHERE id = ?`,
    [title.trim(), task_date, task_time || '', priority || 'Medium', category || 'Personal', req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// 8. Move all unfinished tasks from one date to another
app.post('/api/tasks/move-unfinished', (req, res) => {
  const { user_id, from_date, to_date } = req.body;
  if (!user_id || !from_date || !to_date) {
    return res.status(400).json({ error: 'user_id, from_date, and to_date are required' });
  }

  db.run(
    `UPDATE tasks SET task_date = ? WHERE user_id = ? AND task_date = ? AND is_completed = 0`,
    [to_date, user_id, from_date],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ moved: this.changes });
    }
  );
});

// 9. Toggle tick (completed / pending)
app.patch('/api/tasks/:id/toggle', (req, res) => {
  db.run(
    `UPDATE tasks SET is_completed = CASE WHEN is_completed = 0 THEN 1 ELSE 0 END WHERE id = ?`,
    [req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// 10. Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  db.run(`DELETE FROM tasks WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// 11. Quick Notes routes
app.get('/api/notes/:user_id', (req, res) => {
  db.all('SELECT * FROM notes WHERE user_id = ? ORDER BY id DESC', [req.params.user_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/notes', (req, res) => {
  const { user_id, content } = req.body;
  if (!user_id || !content) return res.status(400).json({ error: 'user_id and content required' });
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  db.run('INSERT INTO notes (user_id, content, updated_at) VALUES (?, ?, ?)', [user_id, content.trim(), now], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, content: content.trim(), updated_at: now });
  });
});

app.delete('/api/notes/:id', (req, res) => {
  db.run('DELETE FROM notes WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// 12. Gemini AI: Break a big goal into daily tasks
app.post('/api/ai/suggest', async (req, res) => {
  const { goal } = req.body;
  if (!goal) return res.status(400).json({ error: 'Goal is required' });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Break this goal into 3 to 5 short, actionable to-do tasks with suggested 24-hour times (HH:MM). Return ONLY a valid JSON array like [{"title":"Read chapter 1","time":"09:00"}]. Goal: "${goal}"`,
    });

    const raw = response.text.replace(/```json|```/g, '').trim();
    const tasks = JSON.parse(raw);
    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ error: 'AI generation failed', details: err.message });
  }
});

// 13. Gemini AI: Daily Review & Coach
app.post('/api/ai/review', async (req, res) => {
  const { completed, pending } = req.body;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Give a brief, warm 2-sentence daily review and 1 short tip for tomorrow based on these tasks. Completed: ${JSON.stringify(completed || [])}. Pending: ${JSON.stringify(pending || [])}.`,
    });
    res.json({ review: response.text.trim() });
  } catch (err) {
    res.status(500).json({ error: 'AI review failed', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});