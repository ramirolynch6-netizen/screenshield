const express = require('express');
const router = express.Router();
const { pingAll: pingAllEngines, BASE_URL } = require('../services/search-engine-ping');

// ─── Helpers ────────────────────────────────────────────────────────────────

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function requireAdmin(req, res, next) {
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) {
    return res.status(503).json({ error: 'Admin auth not configured. Set ADMIN_SECRET env var.' });
  }
  const provided = req.headers['x-admin-secret'] || req.body?.adminSecret;
  if (!provided || provided !== adminSecret) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// ─── Public API ──────────────────────────────────────────────────────────────

// List published posts
router.get('/api/blog', async (req, res) => {
  const pool = req.app.get('pool');
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
  const offset = (page - 1) * limit;

  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, meta_description, created_at, updated_at
       FROM blog_posts
       WHERE published = true
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM blog_posts WHERE published = true'
    );
    const total = parseInt(countResult.rows[0].count);

    res.json({ posts: rows, total, page, limit, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error('[Blog] Error listing posts:', err.message);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Get single published post by slug
router.get('/api/blog/:slug', async (req, res) => {
  const pool = req.app.get('pool');
  const { slug } = req.params;

  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, content, meta_description, created_at, updated_at
       FROM blog_posts
       WHERE slug = $1 AND published = true`,
      [slug]
    );

    if (!rows.length) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ post: rows[0] });
  } catch (err) {
    console.error('[Blog] Error fetching post:', err.message);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// ─── Admin API (requires x-admin-secret header) ───────────────────────────────

// Get single post with full content (admin)
router.get('/api/admin/blog/:id/content', requireAdmin, async (req, res) => {
  const pool = req.app.get('pool');
  const { id } = req.params;

  try {
    const { rows } = await pool.query(
      'SELECT id, title, slug, content, meta_description, published, created_at, updated_at FROM blog_posts WHERE id = $1',
      [id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Post not found' });
    res.json({ content: rows[0].content, post: rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch post content' });
  }
});

// List all posts (including drafts)
router.get('/api/admin/blog', requireAdmin, async (req, res) => {
  const pool = req.app.get('pool');

  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, meta_description, published, created_at, updated_at
       FROM blog_posts
       ORDER BY created_at DESC`
    );
    res.json({ posts: rows });
  } catch (err) {
    console.error('[Blog Admin] Error listing posts:', err.message);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Create post
router.post('/api/admin/blog', requireAdmin, async (req, res) => {
  const pool = req.app.get('pool');
  const { title, content, meta_description, published } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  let slug = slugify(title);
  if (!slug) {
    return res.status(400).json({ error: 'Title must contain alphanumeric characters' });
  }

  try {
    // Ensure slug is unique by appending a counter if needed
    let finalSlug = slug;
    let counter = 1;
    while (true) {
      const existing = await pool.query('SELECT id FROM blog_posts WHERE slug = $1', [finalSlug]);
      if (!existing.rows.length) break;
      finalSlug = `${slug}-${counter++}`;
    }

    const { rows } = await pool.query(
      `INSERT INTO blog_posts (title, slug, content, meta_description, published)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title.trim(), finalSlug, content || '', meta_description || '', published === true]
    );

    const createdPost = rows[0];
    res.status(201).json({ post: createdPost });

    // Auto-ping search engines when a post is published
    if (createdPost.published) {
      const postUrl = `${BASE_URL}/blog/${createdPost.slug}`;
      pingAllEngines([postUrl]).catch(err =>
        console.warn('[Blog] SEO ping failed after create:', err.message)
      );
    }
  } catch (err) {
    console.error('[Blog Admin] Error creating post:', err.message);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// Update post
router.put('/api/admin/blog/:id', requireAdmin, async (req, res) => {
  const pool = req.app.get('pool');
  const { id } = req.params;
  const { title, content, meta_description, published } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }

  try {
    // Check post exists
    const existing = await pool.query('SELECT id, slug FROM blog_posts WHERE id = $1', [id]);
    if (!existing.rows.length) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Regenerate slug from new title if title changed
    let newSlug = slugify(title);
    let finalSlug = newSlug;
    let counter = 1;
    while (true) {
      const conflict = await pool.query(
        'SELECT id FROM blog_posts WHERE slug = $1 AND id != $2',
        [finalSlug, id]
      );
      if (!conflict.rows.length) break;
      finalSlug = `${newSlug}-${counter++}`;
    }

    const { rows } = await pool.query(
      `UPDATE blog_posts
       SET title = $1, slug = $2, content = $3, meta_description = $4,
           published = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [title.trim(), finalSlug, content || '', meta_description || '',
       published === true, id]
    );

    const updatedPost = rows[0];
    res.json({ post: updatedPost });

    // Auto-ping search engines when a post is published (or updated while published)
    if (updatedPost.published) {
      const postUrl = `${BASE_URL}/blog/${updatedPost.slug}`;
      pingAllEngines([postUrl]).catch(err =>
        console.warn('[Blog] SEO ping failed after update:', err.message)
      );
    }
  } catch (err) {
    console.error('[Blog Admin] Error updating post:', err.message);
    res.status(500).json({ error: 'Failed to update post' });
  }
});

// Delete post
router.delete('/api/admin/blog/:id', requireAdmin, async (req, res) => {
  const pool = req.app.get('pool');
  const { id } = req.params;

  try {
    const { rowCount } = await pool.query('DELETE FROM blog_posts WHERE id = $1', [id]);
    if (!rowCount) {
      return res.status(404).json({ error: 'Post not found' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('[Blog Admin] Error deleting post:', err.message);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// Verify admin secret
router.post('/api/admin/verify', requireAdmin, (req, res) => {
  res.json({ success: true });
});

module.exports = router;
