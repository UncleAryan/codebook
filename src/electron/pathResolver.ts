import { app } from 'electron';
import path from 'node:path';

export function getPreloadPath(): string {
    return path.join(app.getAppPath(), 'dist-electron', 'src', 'electron', 'preload.cjs');
}

/*
    Points at built React page
    Load once in prod 
    Load Vite's server in dev for instant reloads
*/
export function getUIPath(): string {
    return path.join(app.getAppPath(), 'dist-react', 'index.html');
}