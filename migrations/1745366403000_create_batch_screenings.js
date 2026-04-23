module.exports = {
  name: 'create_batch_screenings',
  up: async (client) => {
    await client.query(`
      CREATE TABLE IF NOT EXISTS batch_screenings (
        id            SERIAL PRIMARY KEY,
        batch_id      TEXT NOT NULL,
        row_index     INTEGER NOT NULL,
        query_name    TEXT NOT NULL,
        query_type    TEXT,
        query_country TEXT,
        fuzzy_match   BOOLEAN DEFAULT true,
        status        TEXT NOT NULL,
        match_count   INTEGER DEFAULT 0,
        matches       JSONB,
        matched_lists TEXT[],
        ip_address    TEXT,
        created_at    TIMESTAMPTZ DEFAULT NOW()
      )
    `);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_batch_screenings_batch_id ON batch_screenings (batch_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_batch_screenings_status ON batch_screenings (status)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_batch_screenings_created_at ON batch_screenings (created_at DESC)`);
  }
};
