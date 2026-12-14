// what is a note? might change this in the future
type Note = {
    id: string;
    title: string;
    content: string;
    created: number;
    modified: number;
    schemaVersion: 1; // in the future, a note can be a code session
};

// sidebar needs these
type Summary = Pick<Note, 'id' | 'title' | 'modified'>;

// needed when saving by editor
type Update = Pick<Note, 'id' | 'title' | 'content'>;

// API calls for now
interface API {
    list: () => Promise<Summary[]>;
    get: (id: string) => Promise<Note | null>;
    add: () => Promise<Note>;
    save: (update: Update) => Promise<Note>;
    delete: (id: string) => Promise<void>;
}

// adding api to browser's Window type
interface Window {
    api: API;
}