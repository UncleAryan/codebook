// CommonJS TypeScript which tsc complies to preload.cjs

import electron = require('electron');

const api: API = {
    createFolder: (name) => electron.ipcRenderer.invoke('folders:create', name),
    renameFolder: (currentName, newName) => electron.ipcRenderer.invoke('folders:rename', currentName, newName),
    deleteFolder: (name) => electron.ipcRenderer.invoke('folders:delete', name),

    listNotes: () => electron.ipcRenderer.invoke('notes:list'),
    getNote: (ID) => electron.ipcRenderer.invoke('notes:get', ID),
    createNote: (folder) => electron.ipcRenderer.invoke('notes:create', folder),
    saveNote: (update) => electron.ipcRenderer.invoke('notes:save', update),
    renameNote: (ID, title) => electron.ipcRenderer.invoke('notes:rename', ID, title),
    deleteNote: (ID) => electron.ipcRenderer.invoke('notes:delete', ID),
    moveNote: (ID, folder) => electron.ipcRenderer.invoke('notes:move', ID, folder),

    listBooks: () => electron.ipcRenderer.invoke('books:list'),
    chooseBook: () => electron.ipcRenderer.invoke('books:choose'),
    openBook: (path) => electron.ipcRenderer.invoke('books:open', path),
    deleteBook: (path) => electron.ipcRenderer.invoke('books:delete', path),

    showMenu: (target) => electron.ipcRenderer.invoke('menu:show', target),
};

electron.contextBridge.exposeInMainWorld('api', api);