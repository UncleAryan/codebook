type Props = {
    ID: string;
    onSave: () => void;
}

type Status = 'loading' | 'saved' | 'not_saved' | 'saving';

const AUTOSAVE_DELAY = 500;

const STATUS_TO_LABELS: Record<Status, string> = {
    loading: 'Loading...',
    saved: 'Saved!',
    not_saved: 'Changes not saved!',
    saving: 'Saving...',
};

export function Editor() {
    return (
        <div>
            
        </div>
    );
}