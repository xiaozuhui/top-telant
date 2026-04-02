import { registerAppChannels } from './channels/app';
import { registerCandidateChannels } from './channels/candidates';
import { registerResumeChannels, registerSearchChannels, registerSettingsChannels } from './channels/search';
import { CandidateRepository } from '../repositories/candidate-repository';
import { ResumeImportService } from '../services/resume-import.service';
import { SearchService } from '../services/search.service';
import { SettingsService } from '../services/settings.service';

export function registerIpcHandlers(): void {
    const candidateRepository = new CandidateRepository();
    const settingsService = new SettingsService();
    const resumeImportService = new ResumeImportService(candidateRepository);
    const searchService = new SearchService(candidateRepository);

    registerAppChannels();
    registerCandidateChannels(candidateRepository);
    registerSettingsChannels(settingsService);
    registerResumeChannels(resumeImportService);
    registerSearchChannels(searchService);
}
