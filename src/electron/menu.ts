import { Menu } from 'electron';

const LABELS: Record<MenuAction, string> = {
    'new-note': 'New Note',
    'new-folder': 'New Folder',
    'rename': 'Rename',
    'delete': 'Delete',
};

const ACTIONS: Record<MenuTarget, MenuAction[]> = {
    root: ['new-note', 'new-folder'],
    folder: ['new-note', 'rename', 'delete'],
    note: ['rename', 'delete'],
};

export function assertValidMenuTarget(target: unknown): asserts target is MenuTarget {
    if (target !== 'root' && target !== 'folder' && target !== 'note') {
        throw new Error('Invalid menu target');
    }
}

export function showMenu(target: MenuTarget): Promise<MenuAction | null> {
    return new Promise((resolve) => {
        const menu = Menu.buildFromTemplate(ACTIONS[target].map((action) => ({
            label: LABELS[action],
            click: () => resolve(action),
        })));

        menu.popup({ callback: () => resolve(null) });
    });
}
