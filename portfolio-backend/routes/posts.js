const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// ── PUBLIC ROUTES ──────────────────────────────────────────

// GET /api/posts — all published posts
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, slug, excerpt, category, read_time, published_at, created_at
       FROM posts WHERE published = true
       ORDER BY published_at DESC, created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/posts/:slug — single post (full content)
router.get('/:slug', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM posts WHERE slug = $1 AND published = true',
      [req.params.slug]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── ADMIN ROUTES (protected) ───────────────────────────────

// GET /api/posts/admin/all — all posts including drafts
router.get('/admin/all', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM posts ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/posts — create post
router.post('/', auth, async (req, res) => {
  const { title, slug, excerpt, content, category, read_time, published } = req.body;

  if (!title || !slug) {
    return res.status(400).json({ error: 'Title and slug are required' });
  }

  try {
    const publishedAt = published ? new Date() : null;
    const result = await pool.query(
      `INSERT INTO posts (title, slug, excerpt, content, category, read_time, published, published_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [title, slug, excerpt, content, category, read_time || 5, published || false, publishedAt]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Slug already exists' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/posts/:id — update post
router.put('/:id', auth, async (req, res) => {
  const { title, slug, excerpt, content, category, read_time, published } = req.body;

  try {
    // Get current post to check if we're newly publishing
    const current = await pool.query('SELECT published, published_at FROM posts WHERE id=$1', [req.params.id]);
    if (current.rows.length === 0) return res.status(404).json({ error: 'Not found' });

    const wasPublished = current.rows[0].published;
    const existingPublishedAt = current.rows[0].published_at;
    const publishedAt = published && !wasPublished ? new Date() : existingPublishedAt;

    const result = await pool.query(
      `UPDATE posts SET
        title=$1, slug=$2, excerpt=$3, content=$4, category=$5,
        read_time=$6, published=$7, published_at=$8
       WHERE id=$9 RETURNING *`,
      [title, slug, excerpt, content, category, read_time || 5, published || false, publishedAt, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/posts/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM posts WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
