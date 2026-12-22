import { app, BrowserWindow, shell } from 'electron';
import { isDev, DEV_SERVER_URL } from './util.js'
import { getPreloadPath, getUIPath } from './pathResolver.js';
import { registerHandlers } from './ipc.js';

app.whenReady().then(() => {
    registerHandlers();
    initWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            initWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

function initWindow(): void {
    const window = new BrowserWindow({
        width: 1280,
        height: 720,
        minWidth: 800,
        minHeight: 600,
        autoHideMenuBar: true,
        webPreferences: {
            preload: getPreloadPath(),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
        }
    });
    
    if (isDev()) {
        window.loadURL(DEV_SERVER_URL);
    } else {
        window.loadFile(getUIPath());    
    }

    window.webContents.setWindowOpenHandler(({url}) => {
        if (url.startsWith('https://')) {
            shell.openExternal(url);
        }

        return { action: 'deny' };
    });

    window.webContents.on('will-navigate', (event) => {
        event.preventDefault();
    });
}