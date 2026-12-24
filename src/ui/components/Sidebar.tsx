// sidebar only gets notes summary then user can click on each to get more
type Props = {
    notes: Summary[];
    selectedID: string | null;
    sortKey: string;
    isSortOpen: boolean;
    onSelect: (ID: string) => void;
    onCreate: () => void;
    onDelete: (ID: string) => void;
    onSortChange: (sortKey: string) => void;
    setIsSortOpen: (isSortOpen: boolean) => void;
};


export function Sidebar({ notes, selectedID, sortKey, isSortOpen, onSelect, onCreate, onDelete, onSortChange, setIsSortOpen }: Props) {
    
    const sortedNotes = [...notes].sort((a, b) => {
        if (sortKey === 'alphabetical') {
            return (a.title || 'Untitled').localeCompare(b.title || 'Untitled');
        }
        if (sortKey === 'date') {
            return new Date(b.modified).getTime() - new Date(a.modified).getTime(); // newest first
        }
        return 0;
    });

    const chooseSort = (key: string) => {
        onSortChange(key);
        setIsSortOpen(false);
    };
    return (
        <aside className="sidebar">
            <button className="new-note" onClick={onCreate}>New note</button>
            <div className="sort-menu">
                <button aria-expanded={isSortOpen} onClick={() => setIsSortOpen(!isSortOpen)}>
                    Sort
                </button>

                {isSortOpen && (
                    <div className="sort-dropdown">
                        <button className="sort-option" onClick={() => chooseSort('alphabetical')}>
                            Sort alphabetically
                        </button>
                        <button className="sort-option" onClick={() => chooseSort('date')}>
                            Sort by date
                        </button>
                    </div>
                )}
            </div>

            <ul className="note-list">
                {sortedNotes.map((note) => (
                    <li key={note.ID} className={note.ID === selectedID ? 'note-item selected' : 'note-item'}>
                        <button className="note-title" aria-current={note.ID === selectedID} onClick={() => onSelect(note.ID)}>{note.title || 'Untitled'}</button>

                        <button className="note-delete" aria-label={`Delete ${note.title || 'Untitled'}`} onClick={() => onDelete(note.ID)}>Delete Note</button>
                    </li>
                ))}
            </ul>
        </aside>
    );
}
