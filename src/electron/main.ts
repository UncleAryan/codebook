import { app, BrowserWindow } from 'electron';
import path from 'path';
import { isDev } from './util.js'
import { pollResources } from './resourceManager.js';

app.on("ready", () => {
    const window = new BrowserWindow({});

    if (isDev()) {
        window.loadURL('http://localhost:5555');
    } else {
        window.loadFile(path.join(app.getAppPath(), '/dist-react/index.html'));    
    }

    pollResources();
});