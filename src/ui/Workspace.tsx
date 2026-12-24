import { useState } from 'react';
import './App.css';
import { Sidebar } from './components/Sidebar';
import { use } from './hooks/use';
import { Editor } from './components/Editor';

type Props = {
    book: Book; // aka the folder notes are stored in
};

export function Workspace({ book } : Props) {
    const { notes, refresh } = use();
    const [selectedID, setSelectedID] = useState<string | null>(null);

    async function handleCreate() {
        let note: Note;

        try {
            note = await window.api.create();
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
            await window.api.del(ID);
        } catch(error) {
            console.error('Could not delete note', error);
        }
        
        await refresh();
    }

    return (
        <div className='app'>
            <Sidebar bookName={book.name} notes={notes} selectedID={selectedID} onSelect={setSelectedID} onCreate={handleCreate} onDelete={handleDelete} />
        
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

export default App;