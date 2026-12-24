// sidebar only gets notes summary then user can click on each to get more
type Props = {
    bookName: string;
    notes: Summary[];
    selectedID: string | null;
    sortKey: string;
    onSelect: (ID: string) => void;
    onCreate: () => void;
    onDelete: (ID: string) => void;
    onSortChange: (sortKey: string) => void;
    onClose: () => void;
};


export function Sidebar({ bookName, notes, selectedID, sortKey, onSelect, onCreate, onDelete, onSortChange, onClose }: Props) {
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
            <button className="new-note" onClick={onCreate}>New note</button>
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
                    <li key={note.ID} className={note.ID === selectedID ? 'note-item selected' : 'note-item'}>
                        <button className="note-title" aria-current={note.ID === selectedID} onClick={() => onSelect(note.ID)}>{note.title || 'Untitled'}</button>

                        <button className="note-delete" aria-label={`Delete ${note.title || 'Untitled'}`} onClick={() => onDelete(note.ID)}>Delete Note</button>
                    </li>
                ))}
            </ul>

            <button className="close-book" onClick={onClose}>Back to start</button>
        </aside>
    );
}
