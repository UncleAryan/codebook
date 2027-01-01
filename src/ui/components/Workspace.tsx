import { useRef, useState } from 'react';
import { Sidebar } from './Sidebar';
import { use } from '../hooks/use';
import { Editor, type EditorHandle } from './Editor';

type Props = {
    book: Book; // aka the folder notes are stored in
    onClose: () => void;
};

export function Workspace({ book, onClose } : Props) {
    const { folders, notes, refresh } = use();
    const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
    const [selectedID, setSelectedID] = useState<string | null>(null);
    const editorRef = useRef<EditorHandle>(null);
    const [sortKey, onSortChange] = useState<string>("alphabetical");

    async function handleCreate(folder: string | null) {
        let note: Note;

        try {
            note = await window.api.createNote(folder);
        } catch (error) {
            console.error('Could not create note', error);
            return;
        }
        
        await refresh();
        setSelectedID(note.ID);
    }

    async function handleCreateFolder(name: string) {
        await window.api.createFolder(name);
        await refresh();
    }

    async function handleRenameFolder(currentName: string, newName: string) {
        await window.api.renameFolder(currentName, newName);
        setSelectedFolder((current) => current === currentName ? newName : current);
        await refresh();
    }

    function handleSelectFolder(name: string) {
        setSelectedFolder(name === selectedFolder ? null : name);
    }

    async function handleDeleteFolder(folderName: string) {
        const deletedFolder = folders.find((folder) => folder.name === folderName);
        const isOpenNoteInFolder = deletedFolder?.notes.some((note) => note.ID === selectedID);

        if (isOpenNoteInFolder) {
            setSelectedID(null);
        }

        setSelectedFolder((current) => current === folderName ? null : current);

        try {
            await window.api.deleteFolder(folderName);
        } catch (error) {
            console.error('Could not delete folder', error);
        }

        await refresh();
    }

    async function handleMoveNote(ID: string, folder: string | null) {
        try {
            await window.api.moveNote(ID, folder);
        } catch (error) {
            console.error('Could not move note', error);
        }

        await refresh();
    }

    async function handleRenameNote(ID: string, currentTitle: string, newTitle: string) {
        const openEditor = ID === selectedID ? editorRef.current : null;
        openEditor?.applyTitle(newTitle);

        try {
            await window.api.renameNote(ID, newTitle);
        } catch (error) {
            openEditor?.applyTitle(currentTitle);
            throw error;
        }

        await refresh();
    }

    async function handleDelete(ID: string) {
        if (selectedID === ID) {
            setSelectedID(null);
        }

        try {
            await window.api.deleteNote(ID);
        } catch(error) {
            console.error('Could not delete note', error);
        }
        
        await refresh();
    }
    

    return (
        <div className='app'>
            <Sidebar
                bookName={book.name}
                bookPath={book.path}
                folders={folders}
                notes={notes}
                selectedFolderID={selectedFolder}
                selectedNoteID={selectedID}
                onSelectFolder={handleSelectFolder}
                onSelectNote={setSelectedID}
                onCreateFolder={handleCreateFolder}
                onCreateNote={handleCreate}
                onRenameNote={handleRenameNote}
                onDelete={handleDelete}
                onRenameFolder={handleRenameFolder}
                onDeleteFolder={handleDeleteFolder}
                onMoveNote={handleMoveNote}
                sortKey={sortKey}
                onSortChange={onSortChange}
                onClose={onClose}
            />

            <main className='editor-pane'>
                {selectedID ? (
                    <Editor key={selectedID} ref={editorRef} ID={selectedID} onSaved={refresh} />
                ) : (
                    <p className='editor-msg'>Select a note or create one.</p>
                )}
            </main>
        </div>
        
    );
}

export default Workspace;