const express = require('express');
const router = express.Router();

// POST /api/newsletter/subscribe
// Body: { email: string, source: string }
router.post('/subscribe', async (req, res) => {
  const pool = req.app.get('pool');
  const { email, source } = req.body;

  // Basic email validation
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ success: false, message: 'Email is required.' });
  }

  const emailTrimmed = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailTrimmed)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }

  if (!source || typeof source !== 'string') {
    return res.status(400).json({ success: false, message: 'Source is required.' });
  }

  const sourceTrimmed = source.trim().slice(0, 500);

  try {
    await pool.query(
      `INSERT INTO newsletter_subscribers (email, source)
       VALUES ($1, $2)
       ON CONFLICT (email) DO UPDATE SET source = $2`,
      [emailTrimmed, sourceTrimmed]
    );

    res.json({ success: true, message: 'Subscribed successfully.' });
  } catch (err) {
    console.error('[Newsletter] Subscribe error:', err.message);
    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
  }
});

module.exports = router;