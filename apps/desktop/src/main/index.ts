import { app } from 'electron';
import { createMainWindow } from './window';
import { registerIpcHandlers } from './ipc/register';
import { getDatabase } from './db/client';

app.whenReady().then(async () => {
    getDatabase();
    registerIpcHandlers();
    await createMainWindow();

    app.on('activate', async () => {
        if (app.windows.length === 0) {
            await createMainWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
