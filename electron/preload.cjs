const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lifeLinesDesktop', {
  checkForUpdates: () => ipcRenderer.invoke('lifelines:update:check'),
  onUpdateStatus: (listener) => {
    const wrappedListener = (_event, update) => listener(update);
    ipcRenderer.on('lifelines:update:status', wrappedListener);
    return () => ipcRenderer.removeListener('lifelines:update:status', wrappedListener);
  },
});
