// sidebar only gets notes summary then user can click on each to get more
type Props = {
    bookName: string;
    notes: Summary[];
    selectedID: string | null;
    onSelect: (ID: string) => void;
    onCreate: () => void;
    onDelete: (ID: string) => void;
};

export function Sidebar({ bookName, notes, selectedID, onSelect, onCreate, onDelete }: Props) {
    return (
        <aside className="sidebar">
            <h2 className="book-name">{bookName}</h2>
            <button className="new-note" onClick={onCreate}>New note</button>
            {notes.length === 0 && <p className="sidebar-empty">No notes yet. Create one to start.</p>}

            <ul className="note-list">
                {notes.map((note) => (
                    <li key={note.ID} className={note.ID === selectedID ? 'note-item selected' : 'note-item'}>
                        <button className="note-title" aria-current={note.ID === selectedID} onClick={() => onSelect(note.ID)}>{note.title || 'Untitled'}</button>

                        <button className="note-delete" aria-label={`Delete ${note.title || 'Untitled'}`} onClick={() => onDelete(note.ID)}>Delete Note</button>
                    </li>
                ))}
            </ul>
        </aside>
    );
}