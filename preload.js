const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  preventClose: (bool) => ipcRenderer.send('window:prevent-close', bool),
  forceClose: () => ipcRenderer.send('window:force-close'),
  attemptClose: () => ipcRenderer.send('window:attempt-close'),
  getMousePosition: () => ipcRenderer.invoke('window:get-mouse-position'),
  getWindowBounds: () => ipcRenderer.invoke('window:get-bounds'),
  onCloseAttempted: (callback) => {
    ipcRenderer.on('window:close-attempted', callback);
    return () => ipcRenderer.removeListener('window:close-attempted', callback);
  },
});
