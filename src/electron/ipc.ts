import { ipcMain, type IpcMainInvokeEvent } from "electron";
import { DEV_SERVER_URL, isDev } from "./util.js";
import { assertValidID, assertValidFolderName, createFolder, createNote, deleteFolder, deleteNote, getNote, listNotes, moveNote, renameFolder, renameNote, saveNote } from "./storage.js";

import { listBooks, chooseBook, openBook, deleteBook } from "./books.js";
import { assertValidMenuTarget, showMenu } from "./menu.js";

const MAX_TITLE_LEN = 200;
const MAX_CONTENT_LEN = 1_000_000;

export function registerHandlers(): void {
    handle('notes:list', () => listNotes());

    handle('notes:get', (ID) => {
        assertValidID(ID);
        return getNote(ID);
    });

    handle('notes:create', (folder) => {
        if (folder !== null) {
            assertValidFolderName(folder);
        }
        return createNote(folder);
    });

    handle('folders:create', (name) => {
        assertValidFolderName(name);
        return createFolder(name);
    });

    handle('folders:rename', (currentName, newName) => {
        assertValidFolderName(currentName);
        assertValidFolderName(newName);
        return renameFolder(currentName, newName);
    });

    handle('folders:delete', (name) => {
        assertValidFolderName(name);
        return deleteFolder(name);
    });

    handle('notes:save', (update) => saveNote(parseNoteUpdate(update)));

    handle('notes:rename', (ID, title) => {
        assertValidID(ID);
        checkValidTitle(title);
        return renameNote(ID, title);
    });

    handle('notes:delete', (ID) => {
        assertValidID(ID);
        return deleteNote(ID);
    });

    handle('notes:move', (ID, folder) => {
        assertValidID(ID);
        if (folder !== null) {
            assertValidFolderName(folder);
        }
        return moveNote(ID, folder);
    });

    handle('books:list', () => listBooks());
    handle('books:choose', () => chooseBook());
    handle('books:open', (dir) => openBook(dir));
    handle('books:delete', (dir) => deleteBook(dir));

    handle('menu:show', (target) => {
        assertValidMenuTarget(target);
        return showMenu(target);
    });
}

/*
    Takes array of unknown arguments using rest parameter
    Using ipcMain.handle() to register listener for channel
    Listener's return is sent to renderer
    Every channel has to go through assertTrustedSender()
    If any handler throws, Electrons send error and renderer's Promise rejects
*/
function handle(channel: string, handler: (...args: unknown[]) => unknown): void {
    ipcMain.handle(channel, (event, ...args: unknown[]) => {
        assertTrustedSender(event);
        return handler(...args);
    });
}

function assertTrustedSender(event: IpcMainInvokeEvent): void {
    const frameURL = event.senderFrame?.url;
    // since frameURL can be string or null
    if (!frameURL) {
        throw new Error('Unknown sender');
    }

    const url = new URL(frameURL);
    const trusted = isDev() ? url.origin === new URL(DEV_SERVER_URL).origin : url.protocol === 'file:';
    if (!trusted) {
        throw new Error(`Blocked IPC call from ${url.origin}`);
    }
}

function parseNoteUpdate(value: unknown): Update {
    if (typeof value !== 'object' || value === null) {
        throw new Error("Invalid update");
    }

    const { ID, title, content }  = value as Record<string, unknown>;

    assertValidID(ID);
    checkValidTitle(title);
    checkValidContent(content);

    return { ID, title, content };
}

function checkValidTitle(title: unknown): asserts title is string {
    if (typeof title !== 'string' || title.length > MAX_TITLE_LEN) {
        throw new Error('Invalid title');
    }
}

function checkValidContent(content: unknown): asserts content is string {
    if (typeof content !== 'string' || content.length > MAX_CONTENT_LEN) {
        throw new Error('Invalid content');
    }
}