import { app, BrowserWindow, dialog, shell } from "electron";
import path from "node:path";
import fs from 'node:fs/promises';

import { openDir, writeJSON } from './storage.js';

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


function toBook(dir: string): Book {
    const book = {
        name: path.basename(dir) || dir,
        path: dir
    }

    return book;
}

async function openAndRemember(dir: string, recent: string[]): Promise<Book> {
    await openDir(dir);
    await writeJSON(getBooksFile(), [dir, ...recent.filter((other) => other != dir)]);

    const book = toBook(dir);

    return book;
}

export async function openBook(dir: unknown): Promise<Book> {
    const recent = await readRecent();

    if (typeof dir !== 'string' || !recent.includes(dir)) {
        throw new Error('Unknown Book');
    }

    return openAndRemember(dir, recent);
}

export async function deleteBook(dir: unknown): Promise<void> {
    const recent = await readRecent();

    if (typeof dir !== 'string' || !recent.includes(dir)) {
        throw new Error('Unknown Book');
    }

    const exists = await fs.access(dir).then(() => true, () => false);

    if (exists) {
        await shell.trashItem(dir);
    }

    await writeJSON(getBooksFile(), recent.filter((other) => other !== dir));
}

export async function listBooks(): Promise<Book[]> {
    const listOfRecentBooks = await readRecent();
    const list = listOfRecentBooks.map(toBook);

    return list;
}

export async function chooseBook(): Promise<Book | null> {
    const {filePaths} = await dialog.showOpenDialog(BrowserWindow.getAllWindows()[0], {
        title: 'Choose a folder',
        properties: ['openDirectory', 'createDirectory'],
    });

    if (filePaths.length === 0) {
        return null;
    }

    const book = openAndRemember(filePaths[0], await readRecent());

    return book;
}