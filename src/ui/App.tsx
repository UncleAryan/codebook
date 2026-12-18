import { useState } from 'react';
import './App.css';
import { Sidebar } from './components/Sidebar';
import { use } from './hooks/use';

function App() {
    const { notes, refresh } = use();
    const [selectedID, setSelectedID] = useState<string | null>(null);

    async function handleCreate() {
        const note = await window.api.create();
        await refresh();
        setSelectedID(note.ID);
    }

    async function handleDelete(ID: string) {
        if (selectedID === ID) {
            setSelectedID(null);
        }
        await window.api.del(ID);
        await refresh();
    }

    return (
        <div className='app'>
            <Sidebar notes={notes} selectedID={selectedID} onSelect={setSelectedID} onCreate={handleCreate} onDelete={handleDelete} />
        </div>
    );
}

export default App;