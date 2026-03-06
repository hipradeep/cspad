import { contextBridge, ipcRenderer } from "electron";
contextBridge.exposeInMainWorld("electronAPI", {
  logToMain: (msg) => ipcRenderer.send("log-to-main", msg),
  openFile: () => ipcRenderer.invoke("dialog:openFile"),
  saveFile: (content, defaultPath) => ipcRenderer.invoke("dialog:saveFile", content, defaultPath),
  onOpenSettings: (callback) => {
    ipcRenderer.send("log-to-main", "Preload: Received settings:open channel binding request from App.tsx");
    ipcRenderer.removeAllListeners("settings:open");
    ipcRenderer.on("settings:open", () => {
      ipcRenderer.send("log-to-main", "Preload: IPC settings:open fired! Forwarding to App.tsx...");
      callback();
    });
  }
});
