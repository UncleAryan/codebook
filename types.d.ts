// what is a note? might change this in the future
type Note = {
    ID: string;
    title: string;
    content: string;
    created: number;
    modified: number;
    schemaVersion: 1; // in the future, a note can be a code session
};

// Folder contains note summaries like sidebar does
type Folder = {
    name: string;
    notes: Summary[];
};

// Book now has to account for notes and folders
type BookContents = {
    folders: Folder[];
    notes: Summary[]; // these notes aren't in any folders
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

type MenuTarget = 'root' | 'folder' | 'note';
type MenuAction = 'new-note' | 'new-folder' | 'rename' | 'delete';

// API calls for now
interface API {
    listNotes: () => Promise<BookContents>;
    getNote: (ID: string) => Promise<Note | null>;
    createNote: (folder: string | null) => Promise<Note>;
    saveNote: (update: Update) => Promise<Note>;
    renameNote: (ID: string, title: string) => Promise<void>;
    deleteNote: (ID: string) => Promise<void>;
    moveNote: (ID: string, folder: string | null) => Promise<void>;

    listBooks: () => Promise<Book[]>;
    chooseBook: () => Promise<Book | null>;
    openBook: (path: string) => Promise<Book>;
    deleteBook: (path: string) => Promise<void>;

    createFolder: (name:string) => Promise<void>;
    renameFolder: (currentName: string, newName: string) => Promise<void>;
    deleteFolder: (name: string) => Promise<void>;

    showMenu: (target: MenuTarget) => Promise<MenuAction | null>;
}

// adding API to browser's Window type
interface Window {
    api: API;
}