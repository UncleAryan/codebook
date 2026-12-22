import { app } from 'electron';
import path from "node:path";
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';

// groups 8-4-4-4-12 hex UUID
const FORMAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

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

export function assertValidID(ID: unknown): asserts ID is string {
    if (typeof ID !== 'string' || !FORMAT.test(ID)) {
        throw new Error('Invalid ID');
    }
}

// creating the note
export async function create(): Promise<Note> {
    const now = Date.now();

    const note: Note = {
        ID: randomUUID(),
        title: 'Untitled',
        content: '',
        created: now,
        modified: now,
        schemaVersion: 1,
    }

    await write(note);

    return note;
}

// writing note to file system by creating folder if missing, writing to temp file, then final file
// Node had easy to read documentation on fs for file systems communication
async function write(note: Note): Promise<void> {
    await fs.mkdir(getDir(), { recursive: true });

    const finalPath = getPath(note.ID);
    const tempPath = `${finalPath}.${randomUUID()}.tmp`;

    try {
        await fs.writeFile(tempPath, JSON.stringify(note, null, 2), 'utf-8');
        await fs.rename(tempPath, finalPath);
    } catch (error) {
        await fs.rm(tempPath, { force: true });
        throw error;
    }
} 

// get a written note
export async function get(ID: string): Promise<Note | null> {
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

    return note;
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
export async function save(update: Update): Promise<Note> {
    return enqueue(update.ID, async () => {
        const existing = await get(update.ID);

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

        await write(note);

        return note;
    });
}

// deleting a note
export async function del(ID: string): Promise<void> {
    assertValidID(ID);

    return enqueue(ID, () => fs.rm(getPath(ID), { force: true }));
}

// return list of note summaries for sidebar viewing
export async function list(): Promise<Summary[]> {
    await fs.mkdir(getDir(), { recursive: true });

    const names = await fs.readdir(getDir()); 
    const summaries: Summary[] = [];

    for (const name of names) {
        const ID = path.basename(name, '.json');
        if (name.endsWith('.json') && FORMAT.test(ID)) {
            let note: Note | null;

            try {
                note = await get(ID);
            } catch (error) {
                console.error(`Skipping file ${name} because `, error);
                continue; 
            }
            
            // since note can be null
            if (note) {
                summaries.push({
                    ID: note.ID,
                    title: note.title,
                    modified: note.modified,
                });
            }
        }
    }

    return summaries;
}