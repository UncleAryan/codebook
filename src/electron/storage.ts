import { app } from 'electron';
import path from "node:path";
import { randomUUID } from 'node:crypto';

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

export async function create(): Promise<Note> {
    const now = Date.now();

    const note: Note = {
        id: randomUUID(),
        title: 'untitled',
        content: '',
        created: now,
        modified: now,
        schemaVersion: 1,
    }

    return note;
}