// CommonJS TypeScript which tsc complies to preload.cjs

import electron = require('electron');

const api: API = {
    list: () => electron.ipcRenderer.invoke('notes:list'),
    get: (ID) => electron.ipcRenderer.invoke('notes:get', ID),
    createNote: () => electron.ipcRenderer.invoke('notes:createNote'),
    save: (update) => electron.ipcRenderer.invoke('notes:save', update),
    del: (ID) => electron.ipcRenderer.invoke('notes:del', ID),

    listBooks: () => electron.ipcRenderer.invoke('books:list'),
    chooseBook: () => electron.ipcRenderer.invoke('books:choose'),
    openBook: (path) => electron.ipcRenderer.invoke('books:open', path),
    deleteBook: (path) => electron.ipcRenderer.invoke('books:delete', path),
};

electron.contextBridge.exposeInMainWorld('api', api);