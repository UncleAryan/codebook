import { useCallback, useEffect, useRef, useState } from "react";

export function use() {
    const [contents, setContents] = useState<BookContents>({folders: [], notes: []});
    const latestRequest = useRef(0);

    const refresh = useCallback(async () => {
        latestRequest.current++;
        const request = latestRequest.current;
        try {
            const latest = await window.api.listNotes();
            if (request === latestRequest.current) {
                setContents(latest);
            }
        } catch (error) {
            console.error('Could not load list of notes', error);
        }
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    return {...contents, refresh};
}