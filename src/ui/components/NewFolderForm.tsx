import { useState, type SubmitEvent } from "react";

type Props = {
    onCreate: (name: string) => Promise<void>;
    onClose: () => void;
};

export function NewFolderForm({onCreate, onClose}: Props) {
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);

    async function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        setBusy(true);
        setFailed(false);

        try {
            await onCreate(name.trim());
            onClose();
        } catch (error) {
            console.log('Could not create folder', error);
            setFailed(true);
            setBusy(false);
        }
    }

    return (
        <form className="folder-form" onSubmit={handleSubmit}>
            <input aria-label="Folder name" placeholder="Folder name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required autoFocus />

            <div className="sidebar-actions">
                <button type="submit" className="new-note" disabled={busy}>Create</button>
                <button type="button" className="new-note" disabled={busy} onClick={onClose}>Cancel</button>
            </div>

            {failed && <p role="alert">Couldn't create folder.</p>}
        </form>
    );
}