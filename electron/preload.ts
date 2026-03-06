import { contextBridge, ipcRenderer } from 'electron';

// Explicitly expose only safe, necessary APIs to the renderer process
// This is critical for Electron security

contextBridge.exposeInMainWorld('electronAPI', {
    openFile: () => ipcRenderer.invoke('dialog:openFile'),
    saveFile: (content: string, defaultPath?: string) => ipcRenderer.invoke('dialog:saveFile', content, defaultPath),
    onSetTheme: (callback: (theme: string) => void) => {
        ipcRenderer.removeAllListeners('theme:set');
        ipcRenderer.on('theme:set', (_event, theme) => callback(theme));
    }
});
