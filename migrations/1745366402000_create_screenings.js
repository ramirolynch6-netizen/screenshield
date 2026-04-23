module.exports = {
  name: 'create_screenings',
  up: async (client) => {
    await client.query(`
      CREATE TABLE IF NOT EXISTS screenings (
        id            SERIAL PRIMARY KEY,
        query_name    TEXT NOT NULL,
        query_type    TEXT,
        query_country TEXT,
        fuzzy_match   BOOLEAN DEFAULT true,
        status        TEXT NOT NULL,
        match_count   INTEGER DEFAULT 0,
        results       JSONB,
        api_response  JSONB,
        ip_address    TEXT,
        matched_lists TEXT[],
        user_id       INTEGER REFERENCES users (id) ON DELETE SET NULL,
        created_at    TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_screenings_user_id ON screenings (user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_screenings_status ON screenings (status)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_screenings_created_at ON screenings (created_at DESC)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_screenings_user_created ON screenings (user_id, created_at DESC)`);
  }
};
