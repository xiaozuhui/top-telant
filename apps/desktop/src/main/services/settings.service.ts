import type { AppSettings } from '@shared/types';
import { app } from 'electron';
import { getDatabase } from '../db/client';

const DEFAULT_SETTINGS: AppSettings = {
    dataDirectory: app.getPath('documents'),
    keepResumeCopy: true,
    localModelEnabled: false,
};

export class SettingsService {
    private readonly db = getDatabase();

    get(): AppSettings {
        const rows = this.db
            .prepare('SELECT key, value FROM app_settings')
            .all() as Array<{ key: keyof AppSettings; value: string }>;

        if (rows.length === 0) {
            this.save(DEFAULT_SETTINGS);
            return DEFAULT_SETTINGS;
        }

        const settings: AppSettings = { ...DEFAULT_SETTINGS };

        for (const row of rows) {
            if (row.key === 'keepResumeCopy' || row.key === 'localModelEnabled') {
                settings[row.key] = row.value === 'true' as never;
            } else {
                settings[row.key] = row.value as never;
            }
        }

        return settings;
    }

    save(settings: AppSettings): AppSettings {
        const now = new Date().toISOString();
        const upsert = this.db.prepare(
            `INSERT INTO app_settings (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        );

        const transaction = this.db.transaction(() => {
            upsert.run('dataDirectory', settings.dataDirectory, now);
            upsert.run('keepResumeCopy', String(settings.keepResumeCopy), now);
            upsert.run('localModelEnabled', String(settings.localModelEnabled), now);
        });

        transaction();
        return settings;
    }
}
