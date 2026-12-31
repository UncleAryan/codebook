import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { use } from '../hooks/use';
import { Editor } from './Editor';

type Props = {
    book: Book; // aka the folder notes are stored in
    onClose: () => void;
};

export function Workspace({ book, onClose } : Props) {
    const { notes, refresh } = use();
    const [selectedID, setSelectedID] = useState<string | null>(null);
    const [sortKey, onSortChange] = useState<string>("alphabetical");

    async function handleCreate() {
        let note: Note;

        try {
            note = await window.api.createNote();
        } catch (error) {
            console.error('Could not create note', error);
            return;
        }
        
        await refresh();
        setSelectedID(note.ID);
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
                selectedID={selectedID}
                onSelect={setSelectedID}
                onCreate={handleCreate}
                onDelete={handleDelete}
                sortKey={sortKey}
                onSortChange={onSortChange}
                onClose={onClose}
            />

            <main className='editor-pane'>
                {selectedID ? (
                    <Editor key={selectedID} ID={selectedID} onSaved={refresh} />
                ) : (
                    <p className='editor-msg'>Select a note or create one.</p>
                )}
            </main>
        </div>
        
    );
}

export default Workspace;