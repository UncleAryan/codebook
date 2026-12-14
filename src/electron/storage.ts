import { app } from 'electron';
import path from "node:path";

// returns note's directory
function getDir(): string {
    const dir = path.join(app.getPath('userData'), 'notes');

    return dir;
}

// returns note's path
function getPath(id: string): string {
    const notePath = path.join(getDir(), `${id}.json`);

    return notePath;
}