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
        <aside>

        </aside>
    );
}