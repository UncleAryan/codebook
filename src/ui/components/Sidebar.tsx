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
    onDeleteFolder: (name: string) => void;
    onSortChange: (sortKey: string) => void;
    onClose: () => void;
};


export function Sidebar({ bookName, folders, notes, selectedFolderID, selectedNoteID, sortKey, onSelectFolder, onSelectNote, onCreateFolder, onCreateNote, onDelete, onDeleteFolder, onSortChange, onClose }: Props) {
    const [namingFolder, setNamingFolder] = useState(false);
    
    const sortedFolders = [...folders].sort((a, b) => a.name.localeCompare(b.name));

    function sortNotes(unsorted: Summary[]) {
        const sortedNotes = [...unsorted].sort((a, b) => {
            if (sortKey === 'alphabetical') {
                const sortedAlpha = (a.title || 'Untitled').localeCompare(b.title || 'Untitled');
                return sortedAlpha;
            }
            if (sortKey === 'date') {
                const sortedChrono = new Date(b.modified).getTime() - new Date(a.modified).getTime();
                return sortedChrono;
            }

            return 0;
        });

        return sortedNotes;
    }

    function renderNotes(unsorted: Summary[]) {
        const sortedNotes = sortNotes(unsorted).map((note) => (
            <li key={note.ID} className={note.ID === selectedNoteID ? 'note-item selected' : 'note-item'}>
                <button className="note-title" aria-current={note.ID === selectedNoteID} onClick={() => onSelectNote(note.ID)}>{note.title || 'Untitled'}</button>
                <button className="delete-button" aria-label={`Delete ${note.title || 'Untitled'}`} onClick={() => onDelete(note.ID)}>Delete</button>
            </li>
        ));

        return sortedNotes;
    }
    
    return (
        <aside className="sidebar">
            <h2 className="book-name">{bookName}</h2>
            <div className="sidebar-actions">
                <button className="new-note" onClick={onCreateNote}>New note</button>
                <button className="new-note" onClick={() => setNamingFolder(true)}>New folder</button>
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
                {sortedFolders.map((folder) => (
                    <li key={folder.name}>
                        <div className="folder-row">
                            <button className={folder.name === selectedFolderID ? 'folder-name selected' : 'folder-name'}
                                    aria-pressed={folder.name === selectedFolderID}
                                    onClick={() => onSelectFolder(folder.name)}
                            >
                                {folder.name}
                            </button>
                            <button className="delete-button" aria-label={`Delete folder ${folder.name}`} onClick={() => onDeleteFolder(folder.name)}>Delete</button>
                        </div>
                        <ul className="folder-notes">{renderNotes(folder.notes)}</ul>
                    </li>
                ))}

                {renderNotes(notes)}
            </ul>

            <button className="close-book" onClick={onClose}>Back to start</button>
        </aside>
    );
}
