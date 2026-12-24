import { app } from "electron";
import path from "node:path";
import fs from 'node:fs/promises';

function getBooksFile(): string {
    const bookFilePath = path.join(app.getPath('userData'), 'books.json');

    return bookFilePath;
}

async function readRecent(): Promise<string[]> {
    try {
        const recentBookPath = await fs.readFile(getBooksFile(), 'utf-8');
        const recent: unknown  = JSON.parse(recentBookPath);

        if (Array.isArray(recent)) {
            const recentFiltered = recent.filter((dir) => typeof dir === 'string');
            return recentFiltered;
        }
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
            console.error('Cannot read recent Books', error);
        }
    }

    const userDataPath = app.getPath('userData');
    const oldNotesDir = path.join(userDataPath, 'notes');
    const fallBackFolder = fs.access(oldNotesDir).then(() => [oldNotesDir], () => []);

    return fallBackFolder;
}