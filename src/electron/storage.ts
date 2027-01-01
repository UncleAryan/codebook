import { shell } from 'electron';
import path from "node:path";
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';

// groups 8-4-4-4-12 hex UUID
const FORMAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// folder naming format and rules
const MAX_FOLDER_NAME_LEN = 100;
const FORBIDDEN_CHARS = /[<>:"/\\|?*\p{Cc}]/u;
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

// returns note's directory
let bookDir: string | null = null;
function getDir(): string {
    if (!bookDir) {
        throw new Error('No Book is open');
    }

    return bookDir;
}

export async function openDir(dir: string): Promise<void> {
    await fs.readdir(dir);

    while (queue.size > 0) {
        await Promise.allSettled(queue.values());
    }

    bookDir = dir;
}

async function findPath(ID: string): Promise<string | null> {
    const dir = getDir();
    const folderNames = await listFolderNames(dir);
    const parents = [dir, ...folderNames.map((name) => path.join(dir, name))];

    for (const parent of parents) {
        const notePath = path.join(parent, `${ID}.json`);
        const exists = await fs.access(notePath).then(() => true, () => false);

        if (exists) {
            return notePath;
        }
    }

    return null;
}

async function listFolderNames(dir: string): Promise<string[]>{
    const entries = await fs.readdir(dir, {withFileTypes: true});
    const folders = entries.filter((entry) => entry.isDirectory() && isValidFolderName(entry.name));

    return folders.map((entry) => entry.name);
}

function isValidFolderName(name: string): boolean {
    return name.length > 0 && name.length <= MAX_FOLDER_NAME_LEN && name === name.trim() && !name.startsWith('.') && !name.endsWith('.') && !FORBIDDEN_CHARS.test(name) && !WINDOWS_RESERVED.test(name);
}

export function assertValidID(ID: unknown): asserts ID is string {
    if (typeof ID !== 'string' || !FORMAT.test(ID)) {
        throw new Error('Invalid ID');
    }
}

export function assertValidFolderName(name: unknown): asserts name is string {
    if (typeof name !== 'string' || !isValidFolderName(name)) {
        throw new Error('Invalid folder name');
    }
}

// creating a folder
export async function createFolder(name: string): Promise<void> {
    await fs.mkdir(path.join(getDir(), name));
}

export async function renameFolder(currentName: string, newName: string): Promise<void> {
    const dir = getDir();
    const folderNames = await listFolderNames(dir);
    const isNameTaken = folderNames.some((name) => name !== currentName && name.toLowerCase() === newName.toLowerCase());

    if (isNameTaken) {
        throw new Error('Folder already exists');
    }

    await Promise.allSettled(queue.values());
    await fs.rename(path.join(dir, currentName), path.join(dir, newName));
}

export async function deleteFolder(name: string): Promise<void> {
    await shell.trashItem(path.join(getDir(), name));
}

// creating the note
export async function createNote(folder: string | null): Promise<Note> {
    const now = Date.now();

    const note: Note = {
        ID: randomUUID(),
        title: 'Untitled',
        content: '',
        created: now,
        modified: now,
        schemaVersion: 1,
    }

    await writeJSON(path.join(getDir(), folder ?? '', `${note.ID}.json`), note);

    return note;
}

// writing note to file system by creating folder if missing, writing to temp file, then final file
// Node had easy to read documentation on fs for file systems communication
export async function writeJSON(finalPath: string, value: unknown): Promise<void> {
    const tempPath = `${finalPath}.${randomUUID()}.tmp`;

    try {
        await fs.writeFile(tempPath, JSON.stringify(value, null, 2), 'utf-8');
        await fs.rename(tempPath, finalPath);
    } catch (error) {
        await fs.rm(tempPath, { force: true });
        throw error;
    }
} 

// read a written note from its path given
export async function readNote(notePath: string): Promise<Note | null> {
    let raw: string;
    let note: Note;

    try {
        raw = await fs.readFile(notePath, 'utf-8');
        note = JSON.parse(raw) as Note;
    } catch(error)  {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return null;
        }
        throw error;
    }

    if (typeof note.title !== 'string' || typeof note.content !== 'string') {
        throw new Error('Invalid note');
    }

    return {...note, ID: path.basename(notePath, '.json')};
}

// get a written note using readNote()
export async function getNote(ID: string): Promise<Note | null> {
    assertValidID(ID);

    const notePath = await findPath(ID);
    
    return notePath ? readNote(notePath) : null;
}

// using queue to map one promise per note to avoid save/del running on a ID at same time
// order of execution will be determined by arrival order
const queue = new Map<string, Promise<unknown>>();
function enqueue<T>(ID: string, operation: () => Promise<T>): Promise<T> {
    const previousOperation = queue.get(ID) ?? Promise.resolve();
    const nextOperation = previousOperation.catch(() => {}).then(operation);
    queue.set(ID, nextOperation);

    // to make sure queue doesn't keep growing 
    void nextOperation.catch(() => {}).then(() => {
        if (queue.get(ID) === nextOperation) {
            queue.delete(ID);
        }
    });

    return nextOperation;
}

async function updateNote(ID: string, changes: Partial<Pick<Note, 'title' | 'content'>>): Promise<Note> {
    return enqueue(ID, async () => {
        const notePath = await findPath(ID);
        const existing = notePath ? await readNote(notePath) : null;

        // we promise a Note shape so error is needed if note doesn't exist
        if (!existing || !notePath) {
            throw new Error('Note not found');
        }

        const note: Note = {
            ...existing,
            ...changes,
            modified: Date.now(),
        };


        await writeJSON(notePath, note);

        return note;
    });
}

// saving a note
export async function saveNote({ ID, title, content }: Update): Promise<Note> {
    return updateNote(ID, { title, content });
}

export async function renameNote(ID: string, title: string): Promise<void> {
    await updateNote(ID, { title });
}

// deleting a note
export async function deleteNote(ID: string): Promise<void> {
    assertValidID(ID);

    return enqueue(ID, async () => {
        const notePath = await findPath(ID);

        if (notePath) {
            await shell.trashItem(notePath);
        }
    });
}

export async function moveNote(ID: string, folder: string | null): Promise<void> {
    return enqueue(ID, async () => {
        const currentPath = await findPath(ID);

        if (!currentPath) {
            throw new Error('Note not found');
        }

        await fs.rename(currentPath, path.join(getDir(), folder ?? '', `${ID}.json`));
    });
}

async function listSummaries(dir: string): Promise<Summary[]> {
    const names = await fs.readdir(dir);
    const noteNames = names.filter((name) => name.endsWith('.json') && FORMAT.test(path.basename(name, '.json')));

    const notes = await Promise.all(noteNames.map((name) => readNote(path.join(dir, name)).catch((error) => {
        console.error(`Skipping note ${name} because `, error);
        return null;
    })));

    const notNullNotes = notes.filter((note) => note !== null);
    const summaries: Summary[] = notNullNotes.map(({ID, title, modified}) => ({ID, title, modified}));
    
    return summaries;
}

export async function listNotes(): Promise<BookContents> {
    const dir = getDir();
    const folderNames = await listFolderNames(dir);

    const folders = await Promise.all(folderNames.map(async (name) => {
        try {
            const folder: Folder = {
                name: name,
                notes: await listSummaries(path.join(dir, name))
            };

            return folder;
        } catch (error) {
            console.error(`Skipping folder ${name} because `, error);
            return null;
        }
    }));

    const bookContents: BookContents = {
        folders: folders.filter((folder) => folder !== null),
        notes: await listSummaries(dir)
    };

    return bookContents;
}