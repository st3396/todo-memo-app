require('dotenv').config();
const path = require('path');
const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 一覧取得
app.get('/api/items', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, title, memo, completed, created_at FROM items ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GET /api/items error:', err);
    res.status(500).json({ error: '一覧の取得に失敗しました' });
  }
});

// 新規作成
app.post('/api/items', async (req, res) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  const memo = typeof req.body.memo === 'string' ? req.body.memo.trim() : '';

  if (!title) {
    return res.status(400).json({ error: 'タイトルは必須です' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO items (title, memo) VALUES ($1, $2) RETURNING id, title, memo, completed, created_at',
      [title, memo]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /api/items error:', err);
    res.status(500).json({ error: '追加に失敗しました' });
  }
});

// 完了状態の切り替え
app.patch('/api/items/:id', async (req, res) => {
  const id = Number(req.params.id);
  const completed = req.body.completed;

  if (!Number.isInteger(id) || typeof completed !== 'boolean') {
    return res.status(400).json({ error: '入力値が不正です' });
  }

  try {
    const result = await pool.query(
      'UPDATE items SET completed = $1 WHERE id = $2 RETURNING id, title, memo, completed, created_at',
      [completed, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '対象が見つかりません' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('PATCH /api/items/:id error:', err);
    res.status(500).json({ error: '更新に失敗しました' });
  }
});

// 削除
app.delete('/api/items/:id', async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'IDが不正です' });
  }

  try {
    const result = await pool.query('DELETE FROM items WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '対象が見つかりません' });
    }
    res.status(204).send();
  } catch (err) {
    console.error('DELETE /api/items/:id error:', err);
    res.status(500).json({ error: '削除に失敗しました' });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});