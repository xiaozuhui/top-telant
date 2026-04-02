import { contextBridge, ipcRenderer } from 'electron';
import { ipcChannels } from '@shared/ipc';
import type { AppSettings, ImportResumeResult, SearchCandidatesInput, SearchResult } from '@shared/types';

const api = {
    app: {
        getVersion: (): Promise<string> => ipcRenderer.invoke(ipcChannels.appGetVersion),
    },
    settings: {
        get: (): Promise<AppSettings> => ipcRenderer.invoke(ipcChannels.settingsGet),
        save: (settings: AppSettings): Promise<AppSettings> => ipcRenderer.invoke(ipcChannels.settingsSet, settings),
    },
    candidates: {
        list: () => ipcRenderer.invoke(ipcChannels.candidateList),
        getDetail: (candidateId: string) => ipcRenderer.invoke(ipcChannels.candidateGetDetail, candidateId),
    },
    resumes: {
        importFiles: (filePaths: string[]): Promise<ImportResumeResult> => ipcRenderer.invoke(ipcChannels.resumeImportFiles, { filePaths }),
    },
    search: {
        query: (input: SearchCandidatesInput): Promise<SearchResult[]> => ipcRenderer.invoke(ipcChannels.searchQuery, input),
    },
};

contextBridge.exposeInMainWorld('topTalent', api);

declare global {
    interface Window {
        topTalent: typeof api;
    }
}
