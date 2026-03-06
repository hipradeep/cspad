import { contextBridge, ipcRenderer } from "electron";
contextBridge.exposeInMainWorld("electronAPI", {
  openFile: () => ipcRenderer.invoke("dialog:openFile"),
  saveFile: (content, defaultPath) => ipcRenderer.invoke("dialog:saveFile", content, defaultPath),
  onToggleTheme: (callback) => {
    ipcRenderer.on("theme:toggle", () => callback());
  }
});
