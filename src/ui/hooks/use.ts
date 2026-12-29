import { useCallback, useEffect, useRef, useState } from "react";

export function use() {
    const [notes, setNotes] = useState<Summary[]>([]);
    const latestRequest = useRef(0);

    const refresh = useCallback(async () => {
        latestRequest.current++;
        const request = latestRequest.current;
        try {
            const list = await window.api.listNotes();
            if (request === latestRequest.current) {
                setNotes(list);
            }
        } catch (error) {
            console.error('Could not load list of notes', error);
        }
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    return {notes, refresh};
}