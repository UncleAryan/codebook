// sidebar only gets notes summary then user can click on each to get more
type Props = {
    notes: Summary[];
    selectedID: string | null;
    onSelect: (ID: string) => void;
    onCreate: () => void;
    onDelete: (ID: string) => void;
};

export function Sidebar({ notes, selectedID, onSelect, onCreate, onDelete }: Props) {
    return (
        <aside className="sidebar">
            <button className="new-note" onClick={onCreate}> New Note </button>
            {notes.length === 0 && <p className="sidebar-empty">No notes yet!</p>}

            <ul className="notes-list">
                {notes.map((note) => (
                    <li key={note.ID} className={note.ID === selectedID ? 'note-item selected' : 'note-item'}>
                        <button className="note-title" onClick={() => onSelect(note.ID)}>{note.title || 'Untitled'}</button>

                        <button className="note-delete" aria-label={`Delete ${note.title || 'Untitled'}`} onClick={() => onDelete(note.ID)}>Delete Note</button>
                    </li>
                ))}
            </ul>
        </aside>
    );
}