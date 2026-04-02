import { ipcMain } from 'electron';
import { ipcChannels } from '@shared/ipc';

export function registerAppChannels(): void {
    ipcMain.handle(ipcChannels.appGetVersion, () => '0.1.0');
}
