import { useState, type KeyboardEvent, type SubmitEvent } from "react";

type Props = {
    label: string;
    initialName: string;
    submitLabel: string;
    onSubmit: (name: string) => Promise<void>;
    onClose: () => void;
};

export function NameForm({label, initialName, submitLabel, onSubmit, onClose}: Props) {
    const [name, setName] = useState(initialName);
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);

    async function handleSubmit(event: SubmitEvent) {
        event.preventDefault();
        setBusy(true);
        setFailed(false);

        try {
            await onSubmit(name.trim());
            onClose();
        } catch (error) {
            console.error('Could not save name', error);
            setFailed(true);
            setBusy(false);
        }
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape') {
            onClose();
        }
    }

    return (
        <form className="name-form" onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
            <input aria-label={label} placeholder={label} value={name} onChange={(event) => setName(event.target.value)} onFocus={(event) => event.target.select()} maxLength={100} required autoFocus />

            <div className="sidebar-actions">
                <button type="submit" className="new-note" disabled={busy}>{submitLabel}</button>
                <button type="button" className="new-note" disabled={busy} onClick={onClose}>Cancel</button>
            </div>

            {failed && <p role="alert">Couldn't use that name. It may be taken or not allowed.</p>}
        </form>
    );
}