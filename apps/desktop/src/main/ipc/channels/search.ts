import { ipcMain } from 'electron';
import { ipcChannels, searchSchema, settingsSchema } from '@shared/ipc';
import { SearchService } from '../../services/search.service';
import { SettingsService } from '../../services/settings.service';
import { ResumeImportService } from '../../services/resume-import.service';

export function registerSearchChannels(searchService: SearchService): void {
    ipcMain.handle(ipcChannels.searchQuery, (_event, payload) => {
        const parsed = searchSchema.parse(payload);
        return searchService.search(parsed);
    });
}

export function registerSettingsChannels(settingsService: SettingsService): void {
    ipcMain.handle(ipcChannels.settingsGet, () => settingsService.get());
    ipcMain.handle(ipcChannels.settingsSet, (_event, payload) => {
        const parsed = settingsSchema.parse(payload);
        return settingsService.save(parsed);
    });
}

export function registerResumeChannels(resumeImportService: ResumeImportService): void {
    ipcMain.handle(ipcChannels.resumeImportFiles, (_event, payload: { filePaths: string[] }) => {
        return resumeImportService.importFiles(payload.filePaths);
    });
}
