import path from "node:path";
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';

// groups 8-4-4-4-12 hex UUID
const FORMAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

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

// returns note's path
function getPath(id: string): string {
    const notePath = path.join(getDir(), `${id}.json`);

    return notePath;
}

export function assertValidID(ID: unknown): asserts ID is string {
    if (typeof ID !== 'string' || !FORMAT.test(ID)) {
        throw new Error('Invalid ID');
    }
}

// creating a folder


// creating the note
export async function createNote(): Promise<Note> {
    const now = Date.now();

    const note: Note = {
        ID: randomUUID(),
        title: 'Untitled',
        content: '',
        created: now,
        modified: now,
        schemaVersion: 1,
    }

    await writeJSON(getPath(note.ID), note);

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

// get a written note
export async function getNote(ID: string): Promise<Note | null> {
    assertValidID(ID);

    let raw: string;
    let note: Note;

    try {
        raw = await fs.readFile(getPath(ID), 'utf-8');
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

    return {...note, ID};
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

// saving a note
export async function saveNote(update: Update): Promise<Note> {
    return enqueue(update.ID, async () => {
        const existing = await getNote(update.ID);

        // we promise a Note shape so error is needed if note doesn't exist
        if (!existing) {
            throw new Error('Note not found');
        }

        const note: Note = {
            ...existing,
            title: update.title,
            content: update.content,
            modified: Date.now(),
        };

        await writeJSON(getPath(note.ID), note);

        return note;
    });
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

// return list of note summaries for sidebar viewing
export async function listNotes(): Promise<Summary[]> {
    const names = await fs.readdir(getDir()); 
    const namesJSON = names.filter((name) => name.endsWith('.json'));
    const baseNames = namesJSON.map((name) => path.basename(name, '.json'));
    const IDs = baseNames.filter((ID) => FORMAT.test(ID));

    const notes = await Promise.all(IDs.map((ID) => getNote(ID).catch((error) => {
        console.error(`Skipping note ${ID} because `, error);
        return null;
    })));
    
    const notNullNotes = notes.filter((note) => note !== null);
    const summaries: Summary[] = notNullNotes.map(({ID, title, modified}) => ({ID, title, modified}));

    return summaries;
}