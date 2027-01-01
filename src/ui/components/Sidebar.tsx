import { useEffect, useState, type DragEvent, type MouseEvent } from "react";
import { NameForm } from "./NameForm";
import { ChevronIcon } from "./ChevronIcon";
import { FilePlusIcon } from "./FilePlusIcon";
import { FolderPlusIcon } from "./FolderPlusIcon";
import { TrashIcon } from "./TrashIcon";

// sidebar only gets notes summary then user can click on each to get more
type Props = {
    bookName: string;
    bookPath: string;
    folders: Folder[];
    notes: Summary[];
    selectedNoteID: string | null;
    selectedFolderID: string | null; 
    sortKey: string;
    onSelectNote: (ID: string) => void;
    onSelectFolder: (name: string) => void;
    onCreateNote: (folder: string | null) => void;
    onCreateFolder: (name: string) => Promise<void>;
    onRenameNote: (ID: string, currentTitle: string, newTitle: string) => Promise<void>;
    onDelete: (ID: string) => void;
    onRenameFolder: (currentName: string, newName: string) => Promise<void>;
    onDeleteFolder: (name: string) => void;
    onMoveNote: (ID: string, folder: string | null) => void;
    onSortChange: (sortKey: string) => void;
    onClose: () => void;
};

const NOTE_DRAG_TYPE = 'application/x-codebook-note';

export function Sidebar({ bookName, bookPath, folders, notes, selectedFolderID, selectedNoteID, sortKey, onSelectFolder, onSelectNote, onCreateFolder, onCreateNote, onRenameNote, onDelete, onRenameFolder, onDeleteFolder, onMoveNote, onSortChange, onClose }: Props) {
    const [namingFolder, setNamingFolder] = useState(false);
    const [renamingFolder, setRenamingFolder] = useState<string | null>(null);
    const [renamingNoteID, setRenamingNoteID] = useState<string | null>(null);
    const collapsedFoldersKey = `collapsedFolders:${bookPath}`;
    const [collapsedFolders, setCollapsedFolders] = useState<string[]>(() => JSON.parse(localStorage.getItem(collapsedFoldersKey) ?? '[]'));
    const [dropTarget, setDropTarget] = useState<string | null | undefined>(undefined);
    
    useEffect(() => {
        localStorage.setItem(collapsedFoldersKey, JSON.stringify(collapsedFolders));
    }, [collapsedFoldersKey, collapsedFolders]);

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

    function expandFolder(folderName: string) {
        setCollapsedFolders(collapsedFolders.filter((name) => name !== folderName));
    }

    function toggleFolder(folderName: string) {
        if (collapsedFolders.includes(folderName)) {
            expandFolder(folderName);
        } else {
            setCollapsedFolders([...collapsedFolders, folderName]);
        }
    }

    async function handleRenameFolder(currentName: string, newName: string) {
        await onRenameFolder(currentName, newName);
        setCollapsedFolders((current) => current.map((name) => name === currentName ? newName : name));
    }

    function handleDeleteFolder(folderName: string) {
        expandFolder(folderName);
        onDeleteFolder(folderName);
    }

    function handleCreateNote(folder: string | null) {
        if (folder !== null) {
            expandFolder(folder);
        }

        onCreateNote(folder);
    }

    async function handleRootMenu(event: MouseEvent) {
        const isEmptySpace = event.target === event.currentTarget;

        if (!isEmptySpace) {
            return;
        }

        const action = await window.api.showMenu('root');

        if (action === 'new-note') {
            handleCreateNote(null);
        } else if (action === 'new-folder') {
            setNamingFolder(true);
        }
    }

    async function handleFolderMenu(folderName: string) {
        if (folderName !== selectedFolderID) {
            onSelectFolder(folderName);
        }

        const action = await window.api.showMenu('folder');

        if (action === 'new-note') {
            handleCreateNote(folderName);
        } else if (action === 'rename') {
            setRenamingFolder(folderName);
        } else if (action === 'delete') {
            handleDeleteFolder(folderName);
        }
    }

    async function handleNoteMenu(noteID: string) {
        const action = await window.api.showMenu('note');

        if (action === 'rename') {
            setRenamingNoteID(noteID);
        } else if (action === 'delete') {
            onDelete(noteID);
        }
    }

    function handleDragStart(event: DragEvent, noteID: string) {
        event.dataTransfer.setData(NOTE_DRAG_TYPE, noteID);
        event.dataTransfer.effectAllowed = 'move';
    }

    function handleDragOver(event: DragEvent, folder: string | null) {
        if (!event.dataTransfer.types.includes(NOTE_DRAG_TYPE)) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        setDropTarget(folder);
    }

    function handleDragLeave(event: DragEvent) {
        const isStillInsideList = event.currentTarget.contains(event.relatedTarget as Node | null);

        if (!isStillInsideList) {
            setDropTarget(undefined);
        }
    }

    function handleDrop(event: DragEvent, folder: string | null) {
        const noteID = event.dataTransfer.getData(NOTE_DRAG_TYPE);

        if (!noteID) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        setDropTarget(undefined);
        onMoveNote(noteID, folder);
    }

    function renderNotes(unsorted: Summary[]) {
        const sortedNotes = sortNotes(unsorted).map((note) => note.ID === renamingNoteID ? (
            <li key={note.ID}>
                <NameForm
                    label="Note title"
                    initialName={note.title}
                    submitLabel="Rename"
                    onSubmit={(newTitle) => onRenameNote(note.ID, note.title, newTitle)}
                    onClose={() => setRenamingNoteID(null)}
                />
            </li>
        ) : (
            <li key={note.ID}
                className={note.ID === selectedNoteID ? 'note-item selected' : 'note-item'}
                draggable
                onDragStart={(event) => handleDragStart(event, note.ID)}
                onDragEnd={() => setDropTarget(undefined)}
                onContextMenu={() => handleNoteMenu(note.ID)}
            >
                <button className="note-title" aria-current={note.ID === selectedNoteID} onClick={() => onSelectNote(note.ID)}>{note.title || 'Untitled'}</button>
                <button className="delete-button" aria-label={`Delete ${note.title || 'Untitled'}`} title="Delete note" onClick={() => onDelete(note.ID)}><TrashIcon /></button>
            </li>
        ));

        return sortedNotes;
    }
    
    return (
        <aside className="sidebar">
            <h2 className="book-name">{bookName}</h2>
            <div className="sidebar-actions">
                <button className="new-note" aria-label="New note" title="New note" onClick={() => handleCreateNote(selectedFolderID)}>
                    <FilePlusIcon />
                </button>
                <button className="new-note" aria-label="New folder" title="New folder" onClick={() => setNamingFolder(true)}>
                    <FolderPlusIcon />
                </button>
            </div>

            {namingFolder && <NameForm label="Folder name" initialName="" submitLabel="Create" onSubmit={onCreateFolder} onClose={() => setNamingFolder(false)} />}
            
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

            <ul className={dropTarget === null ? 'note-list drop-target' : 'note-list'}
                onDragOver={(event) => handleDragOver(event, null)}
                onDragLeave={handleDragLeave}
                onDrop={(event) => handleDrop(event, null)}
                onContextMenu={handleRootMenu}
            >
                {sortedFolders.map((folder) => (
                    <li key={folder.name}
                        className={dropTarget === folder.name ? 'folder-item drop-target' : 'folder-item'}
                        onDragOver={(event) => handleDragOver(event, folder.name)}
                        onDrop={(event) => handleDrop(event, folder.name)}
                    >
                        {folder.name === renamingFolder ? (
                            <NameForm
                                label="Folder name"
                                initialName={folder.name}
                                submitLabel="Rename"
                                onSubmit={(newName) => handleRenameFolder(folder.name, newName)}
                                onClose={() => setRenamingFolder(null)}
                            />
                        ) : (
                            <div className="folder-row" onContextMenu={() => handleFolderMenu(folder.name)}>
                                <button className="folder-toggle"
                                        aria-label={`Show notes in ${folder.name}`}
                                        aria-expanded={!collapsedFolders.includes(folder.name)}
                                        onClick={() => toggleFolder(folder.name)}
                                >
                                    <ChevronIcon />
                                </button>
                                <button className={folder.name === selectedFolderID ? 'folder-name selected' : 'folder-name'}
                                        aria-pressed={folder.name === selectedFolderID}
                                        onClick={() => onSelectFolder(folder.name)}
                                >
                                    {folder.name}
                                </button>
                                <button className="delete-button" aria-label={`Delete folder ${folder.name}`} title="Delete folder" onClick={() => handleDeleteFolder(folder.name)}><TrashIcon /></button>
                            </div>
                        )}
                        {!collapsedFolders.includes(folder.name) && <ul className="folder-notes">{renderNotes(folder.notes)}</ul>}
                    </li>
                ))}

                {renderNotes(notes)}
            </ul>

            <button className="close-book" onClick={onClose}>Back to start</button>
        </aside>
    );
}
