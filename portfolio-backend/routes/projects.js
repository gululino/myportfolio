const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const auth = require('../middleware/auth');

// ── PUBLIC ROUTES ──────────────────────────────────────────

// GET /api/projects — all published projects
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM projects WHERE published = true';
    const params = [];

    if (category && category !== 'all') {
      query += ' AND category = $1';
      params.push(category);
    }

    query += ' ORDER BY sort_order ASC, created_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/projects/:slug — single project
router.get('/:slug', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM projects WHERE slug = $1 AND published = true',
      [req.params.slug]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── ADMIN ROUTES (protected) ───────────────────────────────

// GET /api/projects/admin/all — all projects including unpublished
router.get('/admin/all', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/projects — create project
router.post('/', auth, async (req, res) => {
  const { title, slug, description, overview, category, tags, highlights, stack, featured, published, sort_order } = req.body;

  if (!title || !slug || !category) {
    return res.status(400).json({ error: 'Title, slug and category are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO projects (title, slug, description, overview, category, tags, highlights, stack, featured, published, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [title, slug, description, overview, category,
       tags || [], highlights || [], stack || [],
       featured || false, published !== false, sort_order || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Slug already exists' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/projects/:id — update project
router.put('/:id', auth, async (req, res) => {
  const { title, slug, description, overview, category, tags, highlights, stack, featured, published, sort_order } = req.body;

  try {
    const result = await pool.query(
      `UPDATE projects SET
        title=$1, slug=$2, description=$3, overview=$4, category=$5,
        tags=$6, highlights=$7, stack=$8, featured=$9, published=$10, sort_order=$11
       WHERE id=$12 RETURNING *`,
      [title, slug, description, overview, category,
       tags || [], highlights || [], stack || [],
       featured || false, published !== false, sort_order || 0,
       req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/projects/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
