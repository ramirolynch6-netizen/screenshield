module.exports = {
  name: 'create_csl_tables',
  up: async (client) => {
    // Required for similarity() / trigram search used in csl-api.js
    await client.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS csl_entries (
        id                       SERIAL PRIMARY KEY,
        source_id                TEXT,
        source                   TEXT NOT NULL,
        entity_number            TEXT,
        type                     TEXT,
        programs                 TEXT,
        name                     TEXT NOT NULL,
        name_lower               TEXT NOT NULL,
        addresses                TEXT,
        federal_register_notice  TEXT,
        start_date               TEXT,
        end_date                 TEXT,
        remarks                  TEXT,
        source_list_url          TEXT,
        alt_names                TEXT,
        citizenships             TEXT,
        dates_of_birth           TEXT,
        nationalities            TEXT,
        ids                      TEXT
      )
    `);

    // GIN trigram indexes power the similarity() queries in csl-api.js
    await client.query(`CREATE INDEX IF NOT EXISTS idx_csl_entries_name_lower_trgm ON csl_entries USING GIN (name_lower gin_trgm_ops)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_csl_entries_alt_names_trgm ON csl_entries USING GIN (alt_names gin_trgm_ops)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_csl_entries_source ON csl_entries (source)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_csl_entries_type ON csl_entries (type)`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS csl_metadata (
        id         SERIAL PRIMARY KEY,
        key        VARCHAR(255) UNIQUE NOT NULL,
        value      TEXT,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);
  }
};
