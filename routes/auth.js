const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { signToken, requireAuth } = require('../middleware/auth');
const { sendPasswordResetEmail } = require('../services/email');

/**
 * POST /api/auth/signup
 * Create a new account with email + password
 */
router.post('/auth/signup', async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const { email, password, name, company_name } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email is required' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }
    if (!name || name.trim().length < 1) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already exists
    const existing = await pool.query(
      'SELECT id FROM users WHERE LOWER(email) = $1',
      [normalizedEmail]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Create user
    const result = await pool.query(
      `INSERT INTO users (email, name, password_hash, company_name, created_at, updated_at)
       VALUES ($1, $2, $3, $4, NOW(), NOW())
       RETURNING id, email, name, company_name, subscription_tier, created_at`,
      [normalizedEmail, name.trim(), password_hash, company_name ? company_name.trim() : null]
    );

    const user = result.rows[0];
    const token = signToken({
      id: user.id,
      email: user.email,
      name: user.name,
      companyName: user.company_name
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        companyName: user.company_name,
        subscriptionTier: user.subscription_tier || 'free',
        createdAt: user.created_at
      }
    });
  } catch (err) {
    console.error('[Auth] Signup error:', err.message);
    res.status(500).json({ success: false, message: 'Signup failed. Please try again.' });
  }
});

/**
 * POST /api/auth/login
 * Authenticate with email + password, returns JWT
 */
router.post('/auth/login', async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
      'SELECT id, email, name, company_name, subscription_tier, password_hash FROM users WHERE LOWER(email) = $1',
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = result.rows[0];

    if (!user.password_hash) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      name: user.name,
      companyName: user.company_name
    });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        companyName: user.company_name,
        subscriptionTier: user.subscription_tier || 'free'
      }
    });
  } catch (err) {
    console.error('[Auth] Login error:', err.message);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
});

/**
 * GET /api/auth/me
 * Get current user info + screening count
 */
router.get('/auth/me', requireAuth, async (req, res) => {
  try {
    const pool = req.app.get('pool');

    const result = await pool.query(
      `SELECT u.id, u.email, u.name, u.company_name, u.subscription_tier, u.tier_updated_at, u.created_at,
              COUNT(s.id) AS screening_count,
              COUNT(s.id) FILTER (
                WHERE s.created_at >= (CURRENT_DATE AT TIME ZONE 'UTC')
                  AND s.created_at < ((CURRENT_DATE + INTERVAL '1 day') AT TIME ZONE 'UTC')
              ) AS today_count
       FROM users u
       LEFT JOIN screenings s ON s.user_id = u.id
       WHERE u.id = $1
       GROUP BY u.id`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const user = result.rows[0];
    const tier = user.subscription_tier || 'free';
    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        companyName: user.company_name,
        subscriptionTier: tier,
        tierUpdatedAt: user.tier_updated_at,
        createdAt: user.created_at,
        screeningCount: parseInt(user.screening_count),
        todayCount: parseInt(user.today_count),
        dailyLimit: tier === 'free' ? 5 : null,
        remainingToday: tier === 'free' ? Math.max(0, 5 - parseInt(user.today_count)) : null
      }
    });
  } catch (err) {
    console.error('[Auth] Me error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch user info' });
  }
});

/**
 * POST /api/auth/forgot-password
 * Generates a password reset token and sends a reset email.
 * Always responds with a generic message (don't reveal if email exists).
 * Rate limit: max 3 requests per email per hour.
 */
router.post('/auth/forgot-password', async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const { email } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Generic response — don't reveal whether account exists
    const genericResponse = res.json.bind(res, {
      success: true,
      message: 'If an account with that email exists, we sent a reset link. Check your inbox (and spam).'
    });

    // Look up user (silently succeed if not found)
    const userResult = await pool.query(
      'SELECT id, email, name FROM users WHERE LOWER(email) = $1',
      [normalizedEmail]
    );

    if (userResult.rows.length === 0) {
      return genericResponse();
    }

    const user = userResult.rows[0];

    // Rate limit: max 3 reset requests per user per hour
    const rateCheck = await pool.query(
      `SELECT COUNT(*) AS cnt FROM password_reset_tokens
       WHERE user_id = $1 AND created_at > NOW() - INTERVAL '1 hour'`,
      [user.id]
    );

    if (parseInt(rateCheck.rows[0].cnt) >= 3) {
      // Still return generic response (don't leak existence)
      return genericResponse();
    }

    // Generate a secure random token (32 bytes = 64 hex chars)
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Persist token
    await pool.query(
      `INSERT INTO password_reset_tokens (user_id, token, expires_at)
       VALUES ($1, $2, $3)`,
      [user.id, token, expiresAt]
    );

    // Build reset URL
    const baseUrl = process.env.APP_URL || 'https://screenshield.dev';
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;

    // Send email (fire-and-forget on failure — we still return success)
    sendPasswordResetEmail({
      to: user.email,
      resetUrl,
      name: user.name
    }).catch(err => {
      console.error('[Auth] Failed to send reset email:', err.message);
    });

    return genericResponse();
  } catch (err) {
    console.error('[Auth] Forgot-password error:', err.message);
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
});

/**
 * POST /api/auth/reset-password
 * Validates token, updates password, marks token used.
 */
router.post('/auth/reset-password', async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const { token, password } = req.body;

    if (!token || typeof token !== 'string') {
      return res.status(400).json({ success: false, message: 'Reset token is required' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }

    // Look up token
    const tokenResult = await pool.query(
      `SELECT id, user_id, expires_at, used
       FROM password_reset_tokens
       WHERE token = $1`,
      [token]
    );

    if (tokenResult.rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset link. Please request a new one.' });
    }

    const resetToken = tokenResult.rows[0];

    if (resetToken.used) {
      return res.status(400).json({ success: false, message: 'This reset link has already been used. Please request a new one.' });
    }

    if (new Date() > new Date(resetToken.expires_at)) {
      return res.status(400).json({ success: false, message: 'This reset link has expired. Please request a new one.' });
    }

    // Hash the new password
    const password_hash = await bcrypt.hash(password, 12);

    // Update password + mark token used in a transaction
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      await client.query(
        'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [password_hash, resetToken.user_id]
      );

      await client.query(
        'UPDATE password_reset_tokens SET used = true WHERE id = $1',
        [resetToken.id]
      );

      await client.query('COMMIT');
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }

    res.json({ success: true, message: 'Password reset successfully. You can now log in.' });
  } catch (err) {
    console.error('[Auth] Reset-password error:', err.message);
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
});

module.exports = router;
