import { Menu } from 'electron';

const LABELS: Record<MenuAction, string> = {
    'new-note': 'New Note',
    'new-folder': 'New Folder',
};

const ACTIONS: Record<MenuTarget, MenuAction[]> = {
    root: ['new-note', 'new-folder'],
    folder: ['new-note'],
};

export function assertValidMenuTarget(target: unknown): asserts target is MenuTarget {
    if (target !== 'root' && target !== 'folder') {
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
