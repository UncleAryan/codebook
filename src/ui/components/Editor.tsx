import { useState, useRef, useEffect, useImperativeHandle, type ChangeEvent, type Ref } from "react";

export type EditorHandle = {
    applyTitle: (title: string) => void;
};

type Props = {
    ref: Ref<EditorHandle>;
    ID: string;
    onSaved: () => void;
}

type Status = 'loading' | 'saved' | 'not_saved' | 'saving' | 'save_failed' | 'load_failed';

const AUTOSAVE_DELAY = 500;

const STATUS_TO_LABELS: Record<Status, string> = {
    loading: 'Loading...',
    load_failed: 'Failed to load.',
    saved: 'Saved!',
    not_saved: 'Changes not saved!',
    saving: 'Saving...',
    save_failed: 'Failed to save.',
};

export function Editor({ref, ID, onSaved} : Props) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [status, setStatus] = useState<Status>('loading');

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const remainingRef = useRef<Update | null>(null);
    
    useEffect(() => {
        window.api.getNote(ID).then((note) => {
            if (!note) {
                setStatus('load_failed');
                return;
            }
            
            setTitle(note.title);
            setContent(note.content);
            setStatus('saved');
        }).catch((error) => {
            console.error('Failed to load note', error);
            setStatus('load_failed');
        });
    }, [ID]);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            const update = remainingRef.current;

            if (update) {
                remainingRef.current = null;
                window.api.saveNote(update).then(
                    () => onSaved(), 
                    (error) => console.error('Final save failed too', error),
                );
            }
        };
    }, [onSaved]);
    
    useImperativeHandle(ref, () => ({
        applyTitle(nextTitle) {
            setTitle(nextTitle);

            if (remainingRef.current) {
                remainingRef.current = { ...remainingRef.current, title: nextTitle };
            }
        },
    }), []);

    async function flush() {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        const update = remainingRef.current;
        if (!update) {
            return;
        }
        remainingRef.current = null;

        setStatus('saving');

        try {
            await window.api.saveNote(update);
        } catch(error) {
            console.error("Autosave failed", error);
            remainingRef.current ??= update;
            setStatus('save_failed');
        }
        
        // on success runs so sidebar refreshes
        onSaved();
        if (!remainingRef.current) {
            setStatus('saved');
        }
    }

    function schedule(nextTitle: string, nextContent: string) {
        remainingRef.current = {
            ID: ID,
            title: nextTitle,
            content: nextContent
        };

        setStatus('not_saved');

        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        timerRef.current = setTimeout(() => {
            void flush();
        }, AUTOSAVE_DELAY);
    }

    function handleTitleChange(event: ChangeEvent<HTMLInputElement>) {
        const nextTitle = event.target.value;
        setTitle(nextTitle);
        schedule(nextTitle, content);
    }

    function handleContentChange(event: ChangeEvent<HTMLTextAreaElement>) {
        const nextContent = event.target.value;
        setContent(nextContent);
        schedule(title, nextContent);
    }

    if (status === 'loading') {
        return <p className="editor-msg">Loading...</p>
    }

    if (status === 'load_failed') {
        return <p className="editor-msg">Couldn't open this note. Its file may be missing or damaged.</p>
    }

    return (
        <div className="note-editor">
            <div className="editor-header">
                <input className="title-input" aria-label="Note title" value={title} onChange={handleTitleChange} placeholder="Title" maxLength={100} />
                <span role="status" className={`save-status ${status}`}>{STATUS_TO_LABELS[status]}</span>
            </div>

            <textarea className="content-input" aria-label="Note text" value={content} onChange={handleContentChange} placeholder="Start writing..." />
        </div>
    );
}