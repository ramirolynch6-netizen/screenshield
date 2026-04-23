module.exports = {
  name: 'create_page_views',
  up: async (client) => {
    await client.query(`
      CREATE TABLE IF NOT EXISTS page_views (
        id         SERIAL PRIMARY KEY,
        path       VARCHAR(500) NOT NULL,
        referrer   VARCHAR(500),
        user_agent VARCHAR(500),
        ip_hash    VARCHAR(64),
        utm_source VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON page_views (created_at)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_page_views_path ON page_views (path)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_page_views_ip_hash ON page_views (ip_hash)`);
  }
};
