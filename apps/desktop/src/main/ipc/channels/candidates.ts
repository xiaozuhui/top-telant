import { ipcMain } from 'electron';
import { candidateIdSchema, ipcChannels } from '@shared/ipc';
import { CandidateRepository } from '../../repositories/candidate-repository';

export function registerCandidateChannels(candidateRepository: CandidateRepository): void {
    ipcMain.handle(ipcChannels.candidateList, () => candidateRepository.list());
    ipcMain.handle(ipcChannels.candidateGetDetail, (_event, candidateId: string) => {
        const parsedId = candidateIdSchema.parse(candidateId);
        return candidateRepository.findById(parsedId);
    });
}
