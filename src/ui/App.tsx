import { useState } from 'react';
import './App.css';
import { Sidebar } from './components/Sidebar';
import { use } from './hooks/use';
import { Editor } from './components/Editor';

function App() {
    const { notes, refresh } = use();
    const [selectedID, setSelectedID] = useState<string | null>(null);
    const [sortKey, onSortChange] = useState<string>("alphabetical")
    const [isSortOpen, setIsSortOpen] = useState(false);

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
            <Sidebar 
            notes={notes} 
            selectedID={selectedID} 
            onSelect={setSelectedID} 
            onCreate={handleCreate} 
            onDelete={handleDelete} 
            sortKey={sortKey} 
            onSortChange={onSortChange}
            isSortOpen={isSortOpen}
            setIsSortOpen={setIsSortOpen}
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

export default App;
