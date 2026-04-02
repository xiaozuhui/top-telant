export const schemaStatements = [
    `CREATE TABLE IF NOT EXISTS candidates (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT,
    phone TEXT,
    location TEXT,
    current_title TEXT,
    summary TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
    `CREATE TABLE IF NOT EXISTS resumes (
    id TEXT PRIMARY KEY,
    candidate_id TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    raw_text TEXT NOT NULL,
    sanitized_text TEXT NOT NULL,
    parse_status TEXT NOT NULL,
    parse_version TEXT NOT NULL,
    imported_at TEXT NOT NULL,
    parsed_at TEXT NOT NULL,
    FOREIGN KEY(candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
  )`,
    `CREATE TABLE IF NOT EXISTS candidate_experiences (
    id TEXT PRIMARY KEY,
    candidate_id TEXT NOT NULL,
    company_name TEXT,
    title TEXT,
    start_date TEXT,
    end_date TEXT,
    description TEXT,
    industry TEXT,
    FOREIGN KEY(candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
  )`,
    `CREATE TABLE IF NOT EXISTS candidate_skills (
    id TEXT PRIMARY KEY,
    candidate_id TEXT NOT NULL,
    skill_name TEXT NOT NULL,
    normalized_skill_name TEXT NOT NULL,
    proficiency INTEGER,
    evidence TEXT,
    FOREIGN KEY(candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
  )`,
    `CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
    `CREATE VIRTUAL TABLE IF NOT EXISTS candidate_search USING fts5(
    candidate_id UNINDEXED,
    content
  )`,
];