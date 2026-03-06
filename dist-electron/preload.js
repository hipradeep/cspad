import { contextBridge, ipcRenderer } from "electron";
contextBridge.exposeInMainWorld("electronAPI", {
  openFile: () => ipcRenderer.invoke("dialog:openFile"),
  saveFile: (content, defaultPath) => ipcRenderer.invoke("dialog:saveFile", content, defaultPath),
  onSetTheme: (callback) => {
    ipcRenderer.removeAllListeners("theme:set");
    ipcRenderer.on("theme:set", (_event, theme) => callback(theme));
  }
});
