import { contextBridge, ipcRenderer } from 'electron';

// Explicitly expose only safe, necessary APIs to the renderer process
// This is critical for Electron security

contextBridge.exposeInMainWorld('electronAPI', {
    logToMain: (msg: string) => ipcRenderer.send('log-to-main', msg),
    openFile: () => ipcRenderer.invoke('dialog:openFile'),
    saveFile: (content: string, defaultPath?: string) => ipcRenderer.invoke('dialog:saveFile', content, defaultPath),
    onOpenSettings: (callback: () => void) => {
        ipcRenderer.send('log-to-main', 'Preload: Received settings:open channel binding request from App.tsx');
        ipcRenderer.removeAllListeners('settings:open');
        ipcRenderer.on('settings:open', () => {
            ipcRenderer.send('log-to-main', 'Preload: IPC settings:open fired! Forwarding to App.tsx...');
            callback();
        });
    }
});
