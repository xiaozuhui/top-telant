import { z } from 'zod';

export const ipcChannels = {
    appGetVersion: 'app:getVersion',
    settingsGet: 'settings:get',
    settingsSet: 'settings:set',
    resumeImportFiles: 'resume:importFiles',
    candidateList: 'candidate:list',
    candidateGetDetail: 'candidate:getDetail',
    searchQuery: 'search:query',
} as const;

export const settingsSchema = z.object({
    dataDirectory: z.string().min(1),
    keepResumeCopy: z.boolean(),
    localModelEnabled: z.boolean(),
});

export const searchSchema = z.object({
    query: z.string().min(1),
    limit: z.number().int().positive().max(100).optional(),
});

export const candidateIdSchema = z.string().min(1);
