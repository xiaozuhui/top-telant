import Database from 'better-sqlite3';
import { app } from 'electron';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { schemaStatements } from './migrations';

let database: Database.Database | null = null;

function getDatabasePath(): string {
    const baseDir = app.getPath('userData');
    const dbPath = join(baseDir, 'data', 'top-talent.db');
    mkdirSync(dirname(dbPath), { recursive: true });
    return dbPath;
}

export function getDatabase(): Database.Database {
    if (database) {
        return database;
    }

    database = new Database(getDatabasePath());
    database.pragma('journal_mode = WAL');
    database.pragma('foreign_keys = ON');

    for (const statement of schemaStatements) {
        database.exec(statement);
    }

    return database;
}
