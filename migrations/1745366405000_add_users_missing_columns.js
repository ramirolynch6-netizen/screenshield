// The core users table is created by migrate.js but is missing several columns
// that the application code references. This migration adds them safely.
module.exports = {
  name: 'add_users_missing_columns',
  up: async (client) => {
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS company_name        VARCHAR(255)`);
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_tier   VARCHAR(50) DEFAULT 'free'`);
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id  VARCHAR(255)`);
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_session_id   VARCHAR(255)`);
    await client.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS tier_updated_at     TIMESTAMPTZ`);

    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_stripe_session_id ON users (stripe_session_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_users_subscription_tier ON users (subscription_tier)`);
  }
};
