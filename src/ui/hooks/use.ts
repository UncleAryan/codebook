import { useCallback, useEffect, useState } from "react";

export function use() {
    const [notes, setNotes] = useState<Summary[]>([]);

    const refresh = useCallback(async () => {
        const list = await window.api.list();
        setNotes(list);
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    return {notes, refresh};
}