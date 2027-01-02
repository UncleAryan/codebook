import {assertValidFolderName, createFolder, createNote, deleteFolder, deleteNote, getNote, listNotes, moveNote, openDir, renameFolder, renameNote, saveNote} from '../src/electron/storage.js';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

vi.mock('electron', () => ({
    shell: {
        trashItem: (target: string) => fs.rm(target, {recursive: true}),
    },
}));

let book: string;

beforeEach(async () => {
    book = await fs.mkdtemp(path.join(os.tmpdir(), 'codebook-'));
    await openDir(book);
});

afterEach(async () => {
    vi.restoreAllMocks();
    await fs.rm(book, {recursive: true});
});

test('a new note can be read back', async () => {
    const note = await createNote(null);
    expect(await getNote(note.ID)).toEqual(note);
});

test('a note created in a folder is stored in that folder', async () => {
    await createFolder('Test');
    const note = await createNote('Test');
    expect(await fs.readdir(path.join(book, 'Test'))).toEqual([`${note.ID}.json`]);
    expect(await getNote(note.ID)).toEqual(note);
});

test('saving changes the title and content', async () => {
    const {ID} = await createNote(null);
    await saveNote({ID, title: 'Test', content: 'Testing...'});
    expect(await getNote(ID)).toMatchObject({ID, title: 'Test', content: 'Testing...'});
});