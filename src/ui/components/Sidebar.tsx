import { useState } from "react";
import { NewFolderForm } from "./NewFolderForm";

// sidebar only gets notes summary then user can click on each to get more
type Props = {
    bookName: string;
    folders: Folder[];
    notes: Summary[];
    selectedNoteID: string | null;
    selectedFolderID: string | null; 
    sortKey: string;
    onSelectNote: (ID: string) => void;
    onSelectFolder: (name: string) => void;
    onCreateNote: () => void;
    onCreateFolder: (name: string) => Promise<void>;
    onDelete: (ID: string) => void;
    onSortChange: (sortKey: string) => void;
    onClose: () => void;
};


export function Sidebar({ bookName, folders, notes, selectedFolderID, selectedNoteID, sortKey, onSelectFolder, onSelectNote, onCreateFolder, onCreateNote, onDelete, onSortChange, onClose }: Props) {
    const [namingFolder, setNamingFolder] = useState(false);
    
    const sortedNotes = [...notes].sort((a, b) => {
        if (sortKey === 'alphabetical') {
            return (a.title || 'Untitled').localeCompare(b.title || 'Untitled');
        }
        if (sortKey === 'date') {
            return new Date(b.modified).getTime() - new Date(a.modified).getTime();
        }
        return 0;
    });
    
    return (
        <aside className="sidebar">
            <h2 className="book-name">{bookName}</h2>
            <div>
                <button className="new-note" onClick={onCreateNote}>New note</button>
                <button className="new-folder" onClick={() => setNamingFolder(true)}>New Folder</button>
            </div>

            {namingFolder && <NewFolderForm onCreate={onCreateFolder} onClose={() => setNamingFolder(false)} />}
            
            <div className="filter-bar">
                <label className="filter-label" htmlFor="sort-select">Sort</label>
                <select
                    id="sort-select"
                    className="filter-select"
                    value={sortKey}
                    onChange={(e) => onSortChange(e.target.value)}
                >
                    <option value="alphabetical">{"Title (A-Z)"}</option>
                    <option value="date">{"Modified Time (New to Old)"}</option>
                </select>
            </div>

            <ul className="note-list">
                {sortedNotes.map((note) => (
                    <li key={note.ID} className={note.ID === selectedNoteID ? 'note-item selected' : 'note-item'}>
                        <button className="note-title" aria-current={note.ID === selectedNoteID} onClick={() => onSelectNote(note.ID)}>{note.title || 'Untitled'}</button>

                        <button className="note-delete" aria-label={`Delete ${note.title || 'Untitled'}`} onClick={() => onDelete(note.ID)}>Delete Note</button>
                    </li>
                ))}
            </ul>

            <button className="close-book" onClick={onClose}>Back to start</button>
        </aside>
    );
}
