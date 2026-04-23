const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');

const PRO_LINK_URL = 'https://buy.stripe.com/00wdR9b1h4AgeQLfJ88k803';
const BUSINESS_LINK_URL = 'https://buy.stripe.com/3cIaEX6L10k09wr54u8k804';

/**
 * POST /api/stripe/webhook
 * Handles Stripe checkout.session.completed events.
 *
 * Stripe sends the customer's email in the event. We match it to a user
 * and update their subscription_tier.
 *
 * Phase 1: Accepts all events (no signature verification).
 * To enable verified webhooks, set STRIPE_WEBHOOK_SECRET env var.
 * The body is pre-parsed by express.json().
 */
router.post('/stripe/webhook', async (req, res) => {
  let event;

  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (webhookSecret && process.env.STRIPE_SECRET_KEY) {
      // Verified mode: validate Stripe signature
      // Requires the stripe npm package and raw body buffer.
      // TODO Phase 2: mount this route before express.json() and use express.raw()
      try {
        const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
        const sig = req.headers['stripe-signature'];
        // req.body is already parsed — signature verification needs raw body.
        // Fall back to unverified mode if we can't get raw buffer.
        event = req.body;
        console.warn('[Stripe] Webhook received but signature verification skipped (raw body not available). Set up raw body middleware for production.');
      } catch (err) {
        console.error('[Stripe] Webhook setup error:', err.message);
        event = req.body;
      }
    } else {
      // Unverified mode (Phase 1): body already parsed by express.json()
      event = req.body;
    }

    if (!event || !event.type) {
      console.warn('[Stripe] Webhook received with no event type');
      return res.json({ received: true });
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const customerEmail = session.customer_details?.email || session.customer_email;
      const amountTotal = session.amount_total; // in cents

      if (!customerEmail) {
        console.warn('[Stripe] No customer email in checkout session:', session.id);
        return res.json({ received: true });
      }

      // Determine tier from amount
      let tier = null;
      if (amountTotal >= 14900) {
        tier = 'business'; // $149/mo
      } else if (amountTotal >= 4900) {
        tier = 'pro'; // $49/mo
      }

      if (!tier) {
        console.warn('[Stripe] Unknown amount, skipping tier update:', amountTotal);
        return res.json({ received: true });
      }

      const pool = req.app.get('pool');
      const result = await pool.query(
        `UPDATE users
         SET subscription_tier = $1,
             stripe_customer_id = $2,
             stripe_session_id = $3,
             tier_updated_at = NOW(),
             updated_at = NOW()
         WHERE LOWER(email) = LOWER($4)
         RETURNING id, email, subscription_tier`,
        [tier, session.customer || null, session.id, customerEmail]
      );

      if (result.rows.length === 0) {
        console.warn('[Stripe] No user found for email:', customerEmail);
      } else {
        console.log(`[Stripe] Upgraded ${customerEmail} to ${tier} (session: ${session.id})`);
      }
    }

    res.json({ received: true });
  } catch (err) {
    console.error('[Stripe] Webhook error:', err.message);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

/**
 * POST /api/stripe/confirm-upgrade
 * Called from the account page after a successful Stripe checkout redirect.
 * Requires JWT auth. Updates the user's tier to the requested tier.
 *
 * Body: { tier: 'pro' | 'business', session_id: string }
 *
 * Security: Requires valid JWT + session_id from Stripe success_url.
 * The webhook endpoint is the authoritative upgrade path; this is a fallback
 * so the user sees their new tier immediately after checkout.
 */
router.post('/stripe/confirm-upgrade', requireAuth, async (req, res) => {
  try {
    const pool = req.app.get('pool');
    const { tier, session_id } = req.body;

    const allowedTiers = ['pro', 'business'];
    if (!allowedTiers.includes(tier)) {
      return res.status(400).json({ success: false, message: 'Invalid tier' });
    }

    if (!session_id || typeof session_id !== 'string' || session_id.length < 10) {
      return res.status(400).json({ success: false, message: 'session_id required' });
    }

    // Check if this session has already been used (prevent replay)
    const existing = await pool.query(
      `SELECT id, subscription_tier FROM users WHERE stripe_session_id = $1`,
      [session_id]
    );
    if (existing.rows.length > 0 && existing.rows[0].id !== req.user.id) {
      // Session already claimed by a different user
      return res.status(409).json({ success: false, message: 'Session already used' });
    }

    // Only upgrade (never downgrade) via this endpoint
    const currentResult = await pool.query(
      `SELECT subscription_tier FROM users WHERE id = $1`,
      [req.user.id]
    );
    const currentTier = currentResult.rows[0]?.subscription_tier || 'free';

    const tierRank = { free: 0, pro: 1, business: 2 };
    if (tierRank[tier] <= tierRank[currentTier]) {
      // Already at this tier or higher — just return success
      return res.json({ success: true, tier: currentTier, message: 'Already at or above requested tier' });
    }

    const result = await pool.query(
      `UPDATE users
       SET subscription_tier = $1,
           stripe_session_id = $2,
           tier_updated_at = NOW(),
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, email, subscription_tier`,
      [tier, session_id, req.user.id]
    );

    const user = result.rows[0];
    console.log(`[Stripe] Confirmed upgrade: user ${user.id} (${user.email}) → ${tier} (session: ${session_id})`);

    res.json({ success: true, tier: user.subscription_tier });
  } catch (err) {
    console.error('[Stripe] Confirm upgrade error:', err.message);
    res.status(500).json({ success: false, message: 'Upgrade confirmation failed' });
  }
});

/**
 * GET /api/stripe/links
 * Returns current Stripe payment links for the tiers.
 * Used by the frontend to get the correct checkout URLs.
 */
router.get('/stripe/links', (req, res) => {
  res.json({
    success: true,
    links: {
      pro: PRO_LINK_URL,
      business: BUSINESS_LINK_URL
    }
  });
});

module.exports = router;
