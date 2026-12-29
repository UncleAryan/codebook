// what is a note? might change this in the future
type Note = {
    ID: string;
    title: string;
    content: string;
    created: number;
    modified: number;
    schemaVersion: 1; // in the future, a note can be a code session
};

// Folder contains Notes
type Folder = {
    notes: Note[];
};

// sidebar needs these
type Summary = Pick<Note, 'ID' | 'title' | 'modified'>;

// needed when saving by editor
type Update = Pick<Note, 'ID' | 'title' | 'content'>;

// new type for the folder that holds notes
type Book = {
    name: string;
    path: string;
};

// API calls for now
interface API {
    listNotes: () => Promise<Summary[]>;
    getNote: (ID: string) => Promise<Note | null>;
    createNote: () => Promise<Note>;
    
    
    saveNote: (update: Update) => Promise<Note>;
    deleteNote: (ID: string) => Promise<void>;

    listBooks: () => Promise<Book[]>;
    chooseBook: () => Promise<Book | null>;
    openBook: (path: string) => Promise<Book>;
    deleteBook: (path: string) => Promise<void>;
}

// adding API to browser's Window type
interface Window {
    api: API;
}