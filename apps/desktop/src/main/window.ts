import { BrowserWindow, shell } from 'electron';
import { join } from 'node:path';

export async function createMainWindow(): Promise<BrowserWindow> {
    const browserWindow = new BrowserWindow({
        width: 1440,
        height: 960,
        minWidth: 1200,
        minHeight: 800,
        backgroundColor: '#f4f1ea',
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false,
        },
    });

    browserWindow.webContents.setWindowOpenHandler(({ url }) => {
        void shell.openExternal(url);
        return { action: 'deny' };
    });

    if (process.env.ELECTRON_RENDERER_URL) {
        await browserWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
    } else {
        await browserWindow.loadFile(join(__dirname, '../renderer/index.html'));
    }

    return browserWindow;
}
