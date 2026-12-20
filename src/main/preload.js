'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sonara', {
  command: (text) => ipcRenderer.invoke('sonara:command', text),
  stop: () => ipcRenderer.invoke('sonara:stop'),
  hide: () => ipcRenderer.invoke('sonara:hide'),
});
